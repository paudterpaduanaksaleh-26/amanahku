# PRD: AmanahKu v0.6
**Jaga amanah, tumbuh mandiri** (Web App dan PWA keluarga)

| Field | Nilai |
|---|---|
| Versi dokumen | 0.6 (Siap Eksekusi — Terkunci) |
| Nama sebelumnya | LayarSehat |
| Tanggal | 22 Desember 2026 |
| Status | Terkunci setelah review & `/grill-me` (belum ada kode ditulis) |
| Pemilik | Hanan |
| Platform | Web app responsif & PWA, di-host di jaringan rumah (LAN) |
| Arsip versi sebelumnya | `PRD_AmanahKu_v0.5.md` |

Butir bertanda **(Usulan)** adalah nilai awal yang dapat disesuaikan saat uji keluarga tanpa mengubah arsitektur inti.

---

## 0. Riwayat Perubahan

**v0.6 (22 Des 2026) — Finalisasi teknis & penutupan celah v0.5:**
- Mengunci profil awal: **1–2 anak usia 10–12 tahun**, perangkat **HP/tablet Android dipakai bersama keluarga** (multi-profil).
- Menyelaraskan **P0 vs P1**:
  - **Masuk P0**: streak sederhana (terpisah untuk sholat & planner, masing-masing 1 *grace day*/minggu).
  - **Ibadah P0**: murni apresiasi bintang (tanpa poin & tanpa saklar poin ibadah).
  - **Dipindah penuh ke P1**: refleksi malam & skor harian (dihapus dari ringkasan mingguan P0), Web Push & tabel `push_subscriptions`.
  - **Tetap P2**: AdGuard Home DNS & mode remaja.
- Menutup inkonsistensi autentikasi: Ortu memakai **kata sandi yang sama** untuk konfirmasi Kesepakatan (F03), tidak ada kolom PIN terpisah; sesi memakai skema standar **Laravel 13 database sessions**; lockout 5 menit per kombinasi **`(username/profil + IP/perangkat)`**; auto-logout idle **15 menit** untuk profil anak di perangkat bersama.
- Menegaskan peran Wali: perubahan aturan & jadwal sholat oleh Ortu Utama **langsung aktif** (tercatat di `audit_logs`); Wali fokus verifikasi task/penukaran, paraf mengaji, dan tanda tangan Kesepakatan.
- Menyempurnakan PWA offline perangkat bersama: antrean terisolasi per `user_id` di IndexedDB, peringatan saat logout jika antrean belum terkirim, idempotency `client_uuid`, validasi waktu server, dan aturan konflik **keputusan ortu selalu menang**.
- Memperbaiki skema database (§9): kolom audit `task_instances` & `redemptions`, `baseline_until` di `families`, `quran_logs` terstruktur + tabel referensi `surahs`, standar CSV Kemenag + peringatan H-7, penghapusan duplikasi `planner_blocks.done` (single source of truth di `agenda_results.status`), tabel `planner_templates`, constraint PostgreSQL `EXCLUDE USING gist` anti-overlap, serta aturan pemutusan timer lintas tengah malam (`23:59:59`).
- Menetapkan arsitektur LAN & operasional: **IP statis (reservasi DHCP)** sebagai alamat utama (`amanahku.local` opsional), backup `pg_dump` via sidecar/container DB (`postgresql-client-18`), **Docker Compose penuh** (dev & server rumah), serta **Runbook Persiapan Environment Windows** (§14.1) sesuai kondisi aktual laptop pengembang.
- Memperbarui catatan shadcn/ui agar flag Radix CLI diverifikasi saat scaffolding.

**v0.5:** styling memakai Radix UI, frontend diganti dari Vue ke React.

**v0.4:** stack diganti ke Laravel (PHP) + Inertia + Vue, tanpa menulis halaman Blade; jadwal sholat diambil dari tabel yang diimpor.

**v0.3:** nama baru **(Usulan)**, task ibadah harian (sholat 5 waktu dan mengaji), planner agenda dengan capaian hasil, level akses tiga tingkat, tampilan desktop dan mobile, serta PWA sejak MVP. Nama belum dicek ketersediaan merek atau domainnya.

## 1. Perubahan dari v0.1 ke v0.2 (Referensi Historis)

| Topik | v0.1 | v0.2+ |
|---|---|---|
| Platform | Android native | Web app di LAN |
| Kontrol | Blokir aplikasi di perangkat | Kuota berbasis kesepakatan dan timer; blokir jaringan opsional (P2) |
| Usia | 10–12 dan 13–17 | 10–12 dulu (dikunci di v0.6) |
| Model bisnis | Freemium | Ditunda, semua fitur terbuka |
| Persetujuan ortu | Aplikasi ortu di P1 | Dashboard ortu web, P0 |
| Kontrak keluarga | P1 | Versi ringan, P0 |
| Offline-first | Ya | Terbatas lewat PWA (§5.4) |
| Hadiah waktu layar | Bawaan | **(Usulan)** Tidak ada di katalog awal |

---

## 2. Ringkasan Produk

AmanahKu membantu keluarga menyepakati aturan gadget, membiasakan tanggung jawab lewat task, memberi poin yang ditukar hadiah nyata, membangun kebiasaan ibadah harian dengan apresiasi positif, dan melatih anak menyusun planner sendiri.

**Siklus inti:** ortu buat task → anak kerjakan → ortu verifikasi (atau auto-approve untuk task rutin) → poin masuk → anak tukar hadiah → ortu penuhi.

### 2.1 Batasan penting versi web

Web app **tidak bisa** memblokir aplikasi lain, membaca durasi pemakaian aplikasi, atau mencegah uninstall. Karena itu:
- Waktu layar dicatat lewat timer yang dijalankan anak ("Mulai Main" / "Selesai") dan bisa dikoreksi ortu.
- Pengingat hanya pasti muncul saat halaman AmanahKu terbuka (Web Push masuk P1).
- Data waktu layar adalah laporan mandiri, bukan pengukuran perangkat.
- Aplikasi tidak bisa dipakai di luar Wi-Fi rumah (kecuali baca & antrean terbatas PWA, §5.4).

Ini cukup untuk menguji apakah task, reward, ibadah, dan planner benar-benar mengubah kebiasaan sebelum berinvestasi di aplikasi Android.

---

## 3. Tujuan dan Metrik

Minggu pertama adalah **baseline** (`families.baseline_until` disetel 7 hari sejak mulai): hanya mencatat, **tanpa batas kuota dan tanpa auto-stop timer**.

| Tujuan | Cara ukur | Target setelah 8 minggu |
|---|---|---|
| Task dijalankan | task disetujui ÷ task terjadwal per minggu | ≥ 70% |
| Anak merencanakan sendiri | hari dengan planner berisi ≥ 3 blok, dibuat anak | ≥ 3 hari/minggu |
| Hadiah terpenuhi | penukaran berstatus `fulfilled` | ≥ 1 per anak per minggu |
| Layar hiburan turun | menit tercatat vs baseline (indikatif) | turun ≥ 20% |
| Terasa adil | survei manual 1 pertanyaan di luar aplikasi (skala 1–5, tiap Minggu) | ≥ 4,0 |
| Ortu konsisten | persetujuan diproses < 24 jam | ≥ 90% |

**Bukan tujuan:** spyware, pelacakan lokasi, iklan, akses publik lewat internet, dan pembayaran.

---

## 4. Pengguna dan Level Akses

Profil awal keluarga: **1–2 anak usia 10–12 tahun** menggunakan **HP/tablet Android bersama** (multi-profil). Batas sistem tetap mendukung hingga 1 Ortu Utama, 1–3 Wali, dan 4 anak.

| Aksi | Ortu Utama (`owner`) | Wali (`guardian`) | Anak (`child`) |
|---|---|---|---|
| Kelola akun, peran, backup | Ya | Tidak | Tidak |
| Ubah aturan kuota, jadwal sholat, masa baseline | Ya (langsung aktif, tercatat di `audit_logs`) | Melihat saja | Melihat |
| Kelola versi baru Kesepakatan keluarga | Ya (buat & tanda tangani) | Tanda tangan | Tanda tangan |
| Buat / ubah task dan hadiah | Ya | Ya | Mengusulkan (P1) |
| Centang task, sholat, mengaji | Koreksi | Koreksi | Miliknya |
| Verifikasi task dan penukaran hadiah | Ya | Ya | Tidak |
| Paraf mengaji (`quran_logs`) | Ya | Ya | Tidak |
| Tinjau sesi timer `needs_review` | Ya | Ya | Tidak |
| Buat agenda, template, dan isi capaian | Memberi komentar (baca penuh) | Memberi komentar (baca penuh) | Penuh, miliknya |
| Koreksi poin (wajib beri alasan) | Ya | Tidak | Tidak |
| Baca refleksi *(P1)* | Skor saja | Skor saja | Penuh |

- "Ortu" di dokumen ini mencakup Ortu Utama dan Wali sesuai tabel di atas.
- Keputusan persetujuan pertama yang berlaku dan tercatat nama pemutusnya (`decided_by`).
- Hak akses **dan** kepemilikan data selalu diperiksa di server (Policy + query scope).

---

## 5. Fitur dan Kriteria Penerimaan

### P0 (MVP)

| ID | Fitur | Kriteria penerimaan |
|---|---|---|
| F01 | Setup keluarga | Pemasang pertama membuat akun Ortu Utama (`owner`), nama keluarga, zona waktu (bawaan `Asia/Jakarta`), dan `baseline_until` (+7 hari); halaman `/setup` terkunci permanen setelahnya |
| F02 | Login & keamanan perangkat bersama | Daftar profil anak tampil di layar login LAN tanpa kata sandi. **Ortu**: `username + kata sandi`. **Anak**: pilih profil + `PIN 6 digit`. Lockout 5 menit per kombinasi **`(identifier + IP/perangkat)`** setelah 5 gagal. Sesi profil anak **auto-logout setelah idle 15 menit** |
| F03 | Kesepakatan keluarga | Menampilkan aturan aktif; perubahan membuat versi baru. Ortu mengonfirmasi dengan **kata sandi akun yang sama**; anak mengonfirmasi dengan **PIN 6 digit masing-masing** |
| F04 | Task berulang | Harian atau hari tertentu (`weekdays[]`); opsi `requires_approval` (default `true`; jika `false`, langsung `approved` dengan `auto_approved = true`); instance harian tidak pernah ganda |
| F05 | Selesai dan verifikasi | Status `todo → pending → approved/rejected`. Jika `rejected`, anak dapat mengerjakan ulang & submit lagi di baris yang sama pada hari yang sama (`submitted_at` diperbarui, `rejection_reason` disimpan). Poin masuk **tepat sekali** saat `approved` |
| F06 | Toko hadiah | Ortu atur nama, harga poin (> 0), aktif/nonaktif |
| F07 | Penukaran | Poin ditahan saat diminta dalam transaksi DB + row lock anak; ditolak mengembalikan poin (`refund`) + `rejection_reason`; dipenuhi mencatat `fulfilled_at` & `fulfilled_by`; saldo tidak pernah negatif |
| F08 | Planner harian & template | Blok waktu tidak boleh tumpang tindih (divalidasi di aplikasi **dan** constraint DB); mendukung template (`planner_templates`) & pengulangan `weekdays[]`; tombol naik/turun atau isian jam (drag & drop menyusul) |
| F09 | Kuota dan timer | Saat `today <= baseline_until`, timer hanya mencatat tanpa batas kuota & tanpa auto-stop. Setelah masa baseline, sisa kuota dihitung server; reload tidak mereset timer; melewati `23:59` otomatis diputus di `23:59:59` (`needs_review = true`) |
| F10 | Dashboard anak | Task hari ini, saldo poin, sisa kuota (atau label "Masa Baseline"), planner & capaian, status sholat/ngaji, dan **streak sholat & planner** |
| F11 | Dashboard ortu | Antrean persetujuan 1 ketukan (task, penukaran, timer `needs_review`), ringkasan 7 hari, peringatan H-7 bila CSV jadwal sholat akan habis |
| F12 | Sholat 5 waktu | Subuh, Dzuhur, Ashar, Maghrib, Isya tampil dengan jamnya; bisa dicentang setelah masuk waktu |
| F13 | Mengaji | Catat `iqra` (jilid 1–6, halaman) atau `quran` (surah 1–114, ayat) terstruktur; posisi terakhir tampil otomatis di hari berikutnya; ada target harian; ortu/Wali memberi paraf |
| F14 | Agenda anak | Judul, kategori, jam, target (angka + satuan), dan pengulangan `weekdays[]` |
| F15 | Capaian hasil | Isi realisasi, status, dan catatan; persentase dihitung otomatis dari `agenda_results` (tanpa kolom `done` duplikat) |
| F16 | Level akses | Tiga peran (`owner`, `guardian`, `child`) sesuai §4 |
| F17 | Responsif dan PWA | Nyaman di HP/tablet Android dan desktop; manifest, ikon, `standalone`, service worker, & antrean offline terisolasi per `user_id` (§5.4) |
| F18 | Streak sederhana | Dua streak terpisah per anak: **Streak Sholat** dan **Streak Planner**, masing-masing memiliki **1 *grace day* per minggu** (Senin–Minggu), dihitung otomatis oleh server (§5.3) |

### P1 (Setelah siklus inti dipakai nyata)
Refleksi malam & skor harian (beserta tabel `reflections`), Web Push notification (beserta tabel `push_subscriptions`), usulan task & hadiah dari anak, permintaan tambahan waktu, foto bukti, Kotak Ide Bosan, rapor mingguan lanjutan.

### P2 (Opsional jangka panjang)
Mode fokus, badge, planner mingguan, blokir jaringan lewat DNS (AdGuard Home), mode remaja (13+), aplikasi Android native.

---

### 5.2 Task Ibadah (P0)

- **Jadwal sholat (CSV Kemenag)**: diimpor dari file CSV resmi Kementerian Agama untuk kota keluarga, sehingga berjalan tanpa internet.
  - **Spesifikasi format CSV standar**: encoding UTF-8, pemisah koma `,`, header wajib: `date,subuh,dzuhur,ashar,maghrib,isya` (format tanggal `YYYY-MM-DD`, waktu lokal keluarga `HH:MM` 24 jam).
  - Ortu Utama dapat mengoreksi offset menit per waktu (`offsets` JSON).
  - Dashboard ortu menampilkan **peringatan H-7** apabila tanggal jadwal sholat terakhir tersisa ≤ 7 hari lagi.
- **Status sholat**: `belum`, `sudah`, `qadha`, `berhalangan`. Tanda `congregation` (berjamaah) opsional.
- **`berhalangan`** (mis. haid atau sakit): tidak perlu alasan, tidak mengurangi persentase, dan tidak memutus streak.
- **Murni apresiasi bintang (tanpa poin)**: di P0 ibadah **tidak** menghasilkan poin dan tidak ada saklar poin ibadah, agar ibadah tidak terasa sebagai transaksi. Tidak ada baris `prayer`/`quran` di `point_ledger`.
- **Mengaji terstruktur (`quran_logs`)**:
  - `mode = iqra`: `volume_or_surah` berisi jilid `1–6`, `start_pos` & `end_pos` berisi nomor halaman.
  - `mode = quran`: `volume_or_surah` berisi nomor surah `1–114` (merujuk tabel statis `surahs`), `start_pos` & `end_pos` berisi nomor ayat.
  - Posisi terakhir ditampilkan otomatis pada catatan hari berikutnya; ortu/Wali memberi paraf (`signed_by`, `signed_at`).
- Kejujuran dibangun lewat obrolan keluarga, bukan foto bukti.

### 5.3 Planner Agenda, Capaian, & Streak (P0)

Alur: **rencanakan → kerjakan → isi hasil → lihat capaian**.

| Contoh agenda | Target | Hasil | Capaian |
|---|---|---|---|
| Membaca buku | 20 halaman | 15 halaman | 75% |
| Olahraga | 30 menit | 30 menit | 100% |
| Belajar matematika | 10 soal | 8 soal | 80% |

- **Status tunggal** (di `agenda_results.status`, tidak ada kolom `planner_blocks.done`): `direncanakan` (default / belum diisi), `selesai`, `sebagian`, `dilewati`.
- Capaian item = `min(actual_value / target_value, 100%)`. Tanpa target angka: `selesai` = 100%, `sebagian` = 50%, `dilewati` = 0%, `direncanakan` = belum dihitung.
- Capaian harian = rata-rata item yang harinya sudah berakhir atau hasilnya sudah diisi.
- **Ringkasan mingguan P0**: grafik capaian per kategori, hari terbaik, **streak sholat & streak planner** (tanpa kolom refleksi malam; refleksi masuk P1).
- Poin perencana (§6.7) diberikan karena membuat rencana ≥ 3 blok dan mengisi hasil (bukan berdasarkan skor tinggi), supaya anak tidak mengecilkan target atau membesarkan hasil.
- **Aturan Streak Sederhana (F18)**:
  - **Streak Sholat**: hari dihitung *memenuhi* bila **kelima waktu sholat** berstatus `sudah`, `qadha`, atau `berhalangan`.
  - **Streak Planner**: hari dihitung *memenuhi* bila planner berisi **≥ 3 blok** dan seluruh blok yang harinya berakhir telah diisi statusnya (`selesai`/`sebagian`/`dilewati`).
  - **Grace Day**: setiap streak memiliki jatah **1 hari pengampunan per minggu kalender** (Senin–Minggu, zona waktu keluarga) yang otomatis terpakai bila ada 1 hari bolong sehingga angka streak tidak tereset. Hari bolong kedua pada minggu yang sama mereset streak ke `0`. Hari berjalan yang belum berakhir tidak memutus streak.

### 5.4 Responsif dan PWA (Perangkat Android Bersama)

| Layar | Tata letak |
|---|---|
| Mobile (< 768 px) | Navigasi bawah: Hari Ini, Planner, Ibadah, Hadiah; satu kolom; tombol minimal 44 px |
| Tablet (768–1023 px) | Sidebar ringkas, dua kolom |
| Desktop (≥ 1024 px) | Sidebar penuh, dashboard berkolom, tabel laporan |

Ortu memakai navigasi: Persetujuan, Ringkasan, Kelola, Pengaturan.

**PWA (P0):**
- Web app manifest, ikon, mode `standalone`, dan service worker (`vite-plugin-pwa`).
- Wajib HTTPS dengan sertifikat root Caddy yang dipercaya di perangkat Android (§8.1).
- **Offline read**: shell aplikasi dan data hari ini tetap terbaca saat Wi-Fi terputus sementara.
- **Offline write terisolasi per `user_id` (perangkat bersama)**:
  - Hanya centang **sholat** dan submit **task** yang masuk antrean IndexedDB; penukaran poin, persetujuan ortu, dan perubahan pengaturan **wajib online**.
  - Setiap item antrean wajib diberi tag `user_id` dan `client_uuid` unik (UUID v4) serta `occurred_at_client` (hanya untuk log audit).
  - Antrean hanya ditampilkan dan dikirim ketika sesi aktif milik `user_id` terkait (tidak pernah terlihat atau terkirim silang oleh profil anak lain).
  - Saat pengguna menekan **Logout / Ganti Profil**, bila masih ada item antrean belum terkirim milik user tersebut, aplikasi menampilkan **dialog peringatan** (opsi: "Tetap di sini & tunggu Wi-Fi" atau "Logout & simpan antrean untuk login berikutnya"). Tidak ada penghapusan diam-diam.
  - **Validasi & konflik server**: saat sinkron, validasi jendela waktu tetap memakai waktu server (zona waktu keluarga); bila server mendeteksi duplikat `client_uuid`, permintaan diabaikan secara idempoten (HTTP 200). Apabila ortu sudah mengoreksi/memutuskan status baris tersebut di server saat anak offline, **keputusan ortu selalu menang** dan UI menampilkan pemberitahuan singkat kepada anak.
  - Data cache tampilan profil dihapus saat logout (hanya antrean tulis yang belum terkirim yang tetap disimpan terisolasi per `user_id` bila user memilih tetap logout).

---

## 6. Aturan Bisnis

1. Zona waktu keluarga disimpan di `families.timezone` (bawaan `Asia/Jakarta`). Seluruh timestamp disimpan sebagai **UTC** (`TIMESTAMPTZ`), sedangkan kolom tanggal kalender (`date`) memakai tanggal lokal keluarga.
2. Saldo poin = `SUM(amount)` dari seluruh baris `point_ledger` anak tersebut. Baris `point_ledger` bersifat *append-only* (tidak pernah diubah atau dihapus).
3. Penukaran hadiah: kurangi poin saat diminta (`source = 'redeem'`), dalam **satu transaksi database** dengan `SELECT ... FOR UPDATE` pada baris anak (`users`). Penolakan menambah baris pengembalian (`source = 'refund'`, `ref_id = redemption.id`).
4. Task yang belum disubmit kedaluwarsa pukul `23:59:59` tanggal lokal keluarga. Tidak ada pengurangan poin sebagai hukuman.
5. Task `pending` tetap bisa disetujui/ditolak pada hari berikutnya.
6. **Baseline & Timer Layar**:
   - Selama `tanggal_lokal <= families.baseline_until`, timer hanya mencatat sesi tanpa batas kuota dan tanpa auto-stop.
   - Setelah masa baseline, timer yang lupa dimatikan berhenti otomatis saat kuota harian habis dan ditandai `needs_review = true`.
   - Timer yang masih aktif saat melewati **`23:59:59`** (ganti hari zona waktu keluarga) **otomatis diputus server pada `23:59:59`** dengan `needs_review = true` (tidak berlanjut otomatis ke hari berikutnya).
   - Ortu memproses sesi `needs_review` dengan 3 pilihan: **Terima durasi**, **Koreksi `ended_at` (wajib catatan)**, atau **Hapus sesi** (tercatat di `audit_logs`).
7. Poin perencana: sekali per hari per anak untuk planner dengan ≥ 3 blok (`source = 'planner'`, `ref_id = planner.id`).
8. **(Usulan)** Ekonomi awal: task rutin 5 poin, tugas rumah 10 poin, target ~200 poin/minggu. Hadiah kecil 50–100 poin, besar 500+. Tinjau setelah 2 minggu.
9. Lockout login: 5 percobaan gagal berturut-turut pada pasangan `(identifier, IP)` mengunci login pasangan tersebut selama 5 menit.
10. Auto-logout perangkat bersama: sesi dengan peran `child` otomatis berakhir setelah **15 menit** tidak ada interaksi.

---

## 7. Teknologi

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Bahasa server | **PHP 8.4** | Didukung penuh Laravel 13 |
| Framework | **Laravel 13** | Auth, validasi, antrean, Scheduler bawaan |
| Tampilan | **Inertia 3 + React 19 (TypeScript)** | SPA-like tanpa API terpisah & tanpa menulis halaman Blade |
| Starter kit | React starter kit resmi (`laravel new amanahku --react`) | Login & layout siap pakai |
| Styling | Tailwind CSS 4 + **Radix UI** (via shadcn/ui) | Komponen aksesibel |
| Database | **PostgreSQL 18** (+ ekstensi `btree_gist`) | Transaksi kuat & constraint `EXCLUDE USING gist` |
| ORM & migrasi | Eloquent + Laravel Migrations | Bawaan |
| Validasi & akses | Form Request + Policy | Peran `owner`, `guardian`, `child` |
| Autentikasi | Sesi database standar Laravel 13 + Fortify (disesuaikan) | Login username/password ortu + profil/PIN anak; registrasi publik mati |
| Pembaruan langsung | Polling Inertia 15 detik | Cukup untuk satu keluarga |
| Jadwal | Laravel Scheduler | Generate task harian, tutup timer `23:59`, cek H-7 CSV |
| PWA | Manifest + service worker (`vite-plugin-pwa`); IndexedDB | Installable & antrean offline terisolasi |
| Pengujian | Pest | Logika poin, hak akses, streak, & sinkron offline |
| Deploy & Dev | **Docker Compose + Caddy** | Seragam di laptop dev & server rumah + HTTPS lokal |

**Catatan teknis:**
- Inertia tetap memakai satu kerangka `app.blade.php` bawaan (tidak perlu diubah-ubah). Seluruh halaman ditulis `.tsx`.
- **shadcn/ui**: rilis baru shadcn/ui memakai **Base UI** sebagai default (bukan Radix). Saat inisialisasi atau menambah komponen, **verifikasi flag pemilihan Radix pada CLI shadcn versi terpasang** (jangan berasumsi flag `-b radix` tanpa mengecek `--help`).
- Komponen Radix yang dipakai: Dialog (konfirmasi & peringatan logout offline), Tabs (Ibadah & Planner), Checkbox (sholat & task), Progress (capaian), Dropdown Menu, Select, dan Tooltip.
- Font & aset statis wajib di-bundle lokal agar tidak bergantung internet.

---

## 8. Arsitektur Jaringan Lokal & Operasional

```
HP / tablet Android bersama (+ desktop opsional)
          │  Wi-Fi rumah (HTTPS, IP statis DHCP)
          ▼
   Caddy :443  ──►  PHP-FPM (Laravel 13)  ──►  PostgreSQL 18 :5432
                    Scheduler              │    (jaringan internal Docker)
                                           └──  Backup sidecar (pg_dump)
```

- **Server rumah:** laptop, PC bekas, atau mini PC selalu menyala (`restart: unless-stopped`), minimal **(Usulan)** 4 GB RAM.
- **Alamat utama:** **reservasi IP statis di router (DHCP reservation)**, misalnya `https://192.168.1.50`. Nama `amanahku.local` (mDNS) bersifat **opsional** karena dukungan mDNS tidak konsisten di semua versi Android.
- **HTTPS & Root CA Caddy:** sertifikat root internal Caddy wajib dipasang & dipercaya di setiap perangkat Android agar PWA, service worker, dan penyimpanan offline berfungsi.
- **Keamanan LAN:** dilarang port forwarding ke internet; port PostgreSQL (`5432`) **tidak** dipublikasikan ke LAN; kredensial server/OS hanya diketahui ortu.
- **Internet:** aplikasi inti (termasuk jadwal sholat, font, ikon) berjalan 100% tanpa internet.

### 8.1 Panduan singkat pasang Root CA Caddy di Android
1. Unduh file `root.crt` dari volume Caddy melalui URL internal sementara (atau salin lewat kabel USB).
2. Di Android: **Settings → Security & Privacy → More security settings → Encryption & credentials → Install a certificate → CA certificate → Install anyway** → pilih `root.crt`.
3. Buka URL IP statis AmanahKu di Chrome Android → pastikan ikon gembok/HTTPS tidak menampilkan peringatan → **Menu ⋮ → Add to Home screen / Install app**.

---

## 9. Database (PostgreSQL 18)

Ekstensi wajib: `CREATE EXTENSION IF NOT EXISTS btree_gist;`

### 9.1 Tabel P0

| Tabel | Kolom penting |
|---|---|
| `families` | id, name, timezone, baseline_until (`DATE`, nullable), created_at |
| `users` | id, family_id, role (`owner`/`guardian`/`child`), name, username (nullable utk anak), secret_hash (password ortu / PIN 6 digit anak), birth_year, active |
| `sessions` | **Skema standar Laravel 13**: `id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity` |
| `login_attempts` | id, identifier, ip_address, failed_attempts, locked_until, updated_at |
| `tasks` | id, family_id, title, points, weekdays (`SMALLINT[]`), requires_approval (`BOOLEAN`), active |
| `task_assignments` | task_id, child_id |
| `task_instances` | id, task_id, child_id, date, status (`todo`/`pending`/`approved`/`rejected`), points_snapshot, auto_approved, submitted_at, rejection_reason, decided_by, decided_at, client_uuid (nullable unique), occurred_at_client |
| `rewards` | id, family_id, title, cost_points, active |
| `redemptions` | id, reward_id, child_id, cost_snapshot, status (`pending`/`approved`/`rejected`/`fulfilled`), rejection_reason, decided_by, decided_at, fulfilled_by, fulfilled_at, created_at |
| `point_ledger` | id, child_id, amount, source (`task`/`planner`/`redeem`/`refund`/`adjustment`), ref_id, note, created_by, created_at |
| `planners` | id, child_id, date |
| `planner_templates` | id, child_id, title, category, start_time, end_time, target_value, target_unit, weekdays (`SMALLINT[]`), active |
| `planner_blocks` | id, planner_id, template_id (nullable), start_time (`TIME`), end_time (`TIME`), activity, category, target_value, target_unit, recurrence (`SMALLINT[]`, nullable) |
| `agenda_results` | block_id (PK/FK), status (`direncanakan`/`selesai`/`sebagian`/`dilewati`), actual_value, note, filled_at |
| `screen_rules` | id, child_id, day_type (`weekday`/`weekend`), quota_minutes |
| `screen_sessions` | id, child_id, date, started_at, ended_at (nullable), needs_review (`BOOLEAN`), review_note, reviewed_by, reviewed_at |
| `agreements` | id, family_id, version, content_json, created_by, created_at |
| `agreement_signatures` | agreement_id, user_id, signed_at |
| `prayer_settings` | family_id, city, offsets (`JSONB`) |
| `prayer_times` | family_id, date, subuh, dzuhur, ashar, maghrib, isya |
| `prayer_logs` | id, child_id, date, prayer (`subuh`/`dzuhur`/`ashar`/`maghrib`/`isya`), status (`belum`/`sudah`/`qadha`/`berhalangan`), congregation (`BOOLEAN`), logged_at, updated_by, client_uuid (nullable unique), occurred_at_client |
| `surahs` | number (`1–114`, PK), name_latin, total_ayahs *(tabel referensi statis via seeder)* |
| `quran_logs` | id, child_id, date, mode (`iqra`/`quran`), volume_or_surah (`SMALLINT`), start_pos (`SMALLINT`), end_pos (`SMALLINT`), note, signed_by, signed_at |
| `audit_logs` | id, user_id, action, entity, entity_id, meta_json, created_at |

*(Tabel `reflections` dan `push_subscriptions` **tidak** dibuat di P0; dicadangkan untuk P1.)*

### 9.2 Batasan inti (Constraints)

```sql
-- Wajib untuk EXCLUDE USING gist
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Instance task tidak boleh ganda per hari
ALTER TABLE task_instances
  ADD CONSTRAINT uq_task_day UNIQUE (task_id, child_id, date);

-- Satu catatan per waktu sholat per hari
ALTER TABLE prayer_logs
  ADD CONSTRAINT uq_prayer UNIQUE (child_id, date, prayer);

-- Satu kejadian hanya menghasilkan satu mutasi poin
ALTER TABLE point_ledger
  ADD CONSTRAINT uq_ledger_ref UNIQUE (source, ref_id);

-- Satu planner per anak per hari
ALTER TABLE planners
  ADD CONSTRAINT uq_planner_day UNIQUE (child_id, date);

-- Blok waktu planner tidak boleh tumpang tindih
ALTER TABLE planner_blocks
  ADD CONSTRAINT ck_block_time CHECK (end_time > start_time),
  ADD CONSTRAINT ex_planner_no_overlap
    EXCLUDE USING gist (
      planner_id WITH =,
      int4range(
        (EXTRACT(EPOCH FROM start_time))::int,
        (EXTRACT(EPOCH FROM end_time))::int,
        '[)'
      ) WITH &&
    );

-- Hanya satu timer aktif per anak
CREATE UNIQUE INDEX uq_active_session
  ON screen_sessions (child_id) WHERE ended_at IS NULL;

-- Harga hadiah positif
ALTER TABLE rewards
  ADD CONSTRAINT ck_cost CHECK (cost_points > 0);

-- Validasi rentang login_attempts per kombinasi identifier + IP
ALTER TABLE login_attempts
  ADD CONSTRAINT uq_attempt_key UNIQUE (identifier, ip_address);
```

Catatan `point_ledger`:
- Nilai `source`: `task`, `planner`, `redeem`, `refund`, `adjustment` (tanpa `prayer`/`quran`).
- Untuk `adjustment`, `ref_id` berisi UUID unik baru.
- Untuk `planner`, `ref_id` berisi `planner.id`.

---

## 10. Route Utama

Seluruh route ditulis di `routes/web.php` (Inertia + sesi + CSRF Laravel). Route JSON khusus dipakai untuk sinkronisasi offline & daftar profil LAN.

| Method | Endpoint | Akses |
|---|---|---|
| GET/POST | `/setup` | Sekali saja (terkunci setelah keluarga dibuat) |
| GET | `/profiles` | LAN publik (hanya nama & avatar profil anak aktif, tanpa data sensitif) |
| POST | `/auth/login`, `/auth/logout` | Semua (lockout per `identifier + IP`) |
| GET | `/me/today` | Anak (termasuk ringkasan streak & status baseline) |
| GET/POST/PATCH | `/tasks` | Ortu (`owner`, `guardian`) |
| POST | `/task-instances/:id/submit` | Anak pemilik (mendukung `client_uuid`) |
| POST | `/task-instances/:id/decision` | Ortu |
| GET/POST/PATCH | `/rewards` | Baca: semua; ubah: ortu |
| POST | `/redemptions` | Anak (wajib online) |
| POST | `/redemptions/:id/decision`, `/fulfill` | Ortu (wajib online) |
| GET/PUT | `/planners/:date` | Anak pemilik (baca: ortu) |
| GET/POST/PATCH/DELETE | `/planner-templates` | Anak pemilik |
| PUT | `/agenda/:blockId/result` | Anak pemilik |
| POST | `/screen/start`, `/screen/stop` | Anak pemilik |
| POST | `/screen-sessions/:id/review` | Ortu (`accept` / `adjust` + catatan / `delete`) |
| GET | `/prayers/:date` | Anak pemilik, ortu |
| PUT | `/prayers/:date/:prayer` | Anak pemilik; ortu untuk koreksi |
| POST | `/prayer-times/import` | Ortu Utama (CSV Kemenag) |
| PATCH | `/prayer-settings` | Ortu Utama |
| GET/POST | `/quran-logs` | Anak pemilik |
| POST | `/quran-logs/:id/sign` | Ortu (paraf) |
| GET/POST | `/agreements` | Baca: semua; buat versi baru: Ortu Utama |
| POST | `/agreements/:id/sign` | Semua (ortu konfirmasi password, anak konfirmasi PIN) |
| POST | `/sync` | Anak pemilik (batch idempoten antrean offline `client_uuid`; parent-wins) |
| GET | `/reports/weekly` | Ortu, atau anak untuk datanya sendiri |
| GET/PATCH | `/settings/family`, `/settings/users` | Ortu Utama |
| POST | `/points/adjust` | Ortu Utama (wajib alasan) |

Semua endpoint memeriksa **peran dan kepemilikan data** di server. ID anak diambil dari sesi, bukan dari payload browser.

---

## 11. Halaman

- **Anak:** Login (pilih profil + PIN), Hari Ini (saldo, kuota/baseline, task, streak), Ibadah (sholat & ngaji), Planner & Template, Capaian & Ringkasan Mingguan, Toko Hadiah, Riwayat Poin, Kesepakatan.
- **Ortu:** Persetujuan (task, penukaran, sesi `needs_review`), Ringkasan (7 hari + peringatan H-7 CSV), Task, Ibadah (impor CSV Kemenag, offset, paraf ngaji), Hadiah, Aturan & Kesepakatan, Keluarga & Audit Log.
- **Desain:** utamakan layar HP/tablet Android, warna biru muda, hijau, kuning; bahasa sederhana untuk anak 10–12 tahun; tanpa infinite scroll.

---

## 12. Kebutuhan Non-Fungsional

| Aspek | Target |
|---|---|
| Performa | Halaman utama < 2 detik di Wi-Fi rumah |
| Keamanan | Lockout 5 menit per `(identifier + IP)`, idle auto-logout 15 menit untuk anak, CSRF, validasi server, rahasia di `.env`, `APP_DEBUG=false` |
| Privasi | Data hanya di server rumah; tanpa analitik pihak ketiga |
| Backup | Container/sidecar DB dengan **`postgresql-client-18`** menjalankan `pg_dump` harian lewat jadwal, retensi **14 hari**, plus salinan berkala ke media eksternal (USB/drive lain); wajib **uji restore** sebelum dipakai nyata |
| Pemulihan | Perintah CLI `php artisan amanahku:reset-password` di server untuk reset kata sandi Ortu Utama |
| Aksesibilitas | Kontras cukup, teks bisa diperbesar, tombol minimal 44 px |

**Regulasi:** untuk pemakaian pribadi keluarga, kewajiban hukum berbeda dari layanan publik. Sebelum aplikasi dibagikan ke keluarga lain atau dibuka ke internet, tinjau UU PDP dan PP Tunas bersama konsultan hukum.

---

## 13. Struktur Proyek

```
amanahku/
├─ app/
│  ├─ Console/Commands/  # GenerateDailyTasks, CloseExpiredSessions, ResetOwnerPassword
│  ├─ Http/              # Controllers, Requests, Middleware (ChildIdleTimeout)
│  ├─ Models/
│  ├─ Policies/          # hak akses owner / guardian / child
│  └─ Services/          # PointService, TaskService, PrayerService, StreakService, SyncService
├─ database/
│  ├─ migrations/
│  └─ seeders/           # SurahSeeder (114 surah)
├─ resources/js/
│  ├─ pages/             # auth/, child/, parent/ (.tsx)
│  ├─ components/
│  ├─ lib/offline/       # IndexedDB queue terisolasi per user_id
│  └─ layouts/
├─ routes/               # web.php, console.php
├─ tests/                # Pest
├─ docker/               # php/, caddy/, backup/
├─ docker-compose.yml
└─ Caddyfile
```

---

## 14. Roadmap

| Tahap | Isi | Selesai bila |
|---|---|---|
| 0. Persiapan | Ngobrol dengan anak (5 task & 5 hadiah), tentukan kota & siapkan CSV Kemenag, siapkan environment dev Windows (§14.1) & server LAN + reservasi IP DHCP | Disepakati, Docker berjalan, & CSV siap |
| 1. Fondasi | Docker Compose, Caddy HTTPS, PostgreSQL 18 + `btree_gist`, auth, lockout `(id+IP)`, idle 15 menit, peran, setup awal | Ortu & anak login lewat HTTPS di Android (Root CA terpasang) |
| 2. Siklus inti | Task, auto-approve, verifikasi, ledger, hadiah, penukaran, `audit_logs` | Satu siklus penuh lolos uji Pest & manual |
| 3. Planner, ibadah, streak, PWA | `planner_templates`, `agenda_results`, `prayer_times` CSV + H-7, `quran_logs` + `surahs`, streak + grace day, timer baseline & `23:59`, Kesepakatan, PWA offline | Seluruh F01–F18 lolos uji |
| 4. Uji keluarga | 1 minggu baseline + 8 minggu pakai | Metrik §3 dievaluasi |
| 5. Keputusan | Lanjut P1 (refleksi, Web Push), P2 (AdGuard Home), atau Android | Berdasarkan hasil uji |

### 14.1 Runbook Persiapan Environment Windows (Pengembangan)

Kondisi laptop saat PRD v0.6 dikunci (22 Des 2026):
- **Sudah terpasang**: Node.js `v24.21.0`, npm `12.2.3`, Git `2.56.1.windows.2` (di `C:\Program Files\Git\cmd\git.exe`, **belum masuk `PATH`**).
- **Belum terpasang**: Docker Desktop, PHP, Composer, PostgreSQL, Laravel Herd, Caddy.

Langkah persiapan sebelum mulai menulis kode:
1. Tambahkan `C:\Program Files\Git\cmd` ke **User PATH** Windows lalu verifikasi `git --version` di terminal baru.
2. Pasang **Docker Desktop for Windows** (aktifkan backend **WSL 2**) → verifikasi `docker --version` dan `docker compose version`.
3. Seluruh runtime (**PHP 8.4**, **Composer**, **PostgreSQL 18**, **Caddy**, **pg_dump sidecar**) dijalankan **di dalam container Docker Compose** sehingga tidak perlu menginstal PHP/Postgres/Caddy secara terpisah di Windows.
4. *(Opsional untuk frontend tooling lokal)*: Node `v24.21.0` & npm sudah siap; `vite build` dapat dijalankan di host atau di dalam container Node.
5. Saat scaffolding `laravel new amanahku --react` (dijalankan via container Composer atau image resmi) dan setup shadcn/ui, **cek `--help` CLI shadcn** terlebih dahulu untuk memastikan flag pemasangan berbasis **Radix UI** (karena default rilis baru shadcn adalah Base UI).
6. Di server rumah (mini PC/laptop bekas): pasang Docker + Docker Compose, atur **reservasi IP statis DHCP** di router, salin `.env` produksi (`APP_DEBUG=false`), jalankan `docker compose up -d`, dan pasang `root.crt` Caddy di HP/tablet Android (§8.1).

---

## 15. Pengujian Wajib (Pest & Manual)

- Tombol "setujui" ditekan dua kali atau oleh dua ortu bersamaan: poin hanya masuk **sekali**.
- Dua penukaran bersamaan: saldo tidak pernah negatif (`SELECT ... FOR UPDATE`).
- Task ditolak lalu dikerjakan & disubmit ulang di hari yang sama: status kembali `pending`, poin hanya masuk sekali saat disetujui.
- Anak A tidak bisa melihat atau mengubah data anak B; anak tidak bisa memanggil endpoint ortu.
- Wali tidak bisa mengakses fungsi khusus Ortu Utama (kelola akun, ubah aturan/jadwal sholat, koreksi poin, backup).
- Lockout 5 menit berlaku per `(identifier + IP)`: 5× salah PIN pada profil Anak A **tidak** mengunci profil Anak B dari perangkat lain.
- Sesi anak otomatis logout setelah idle 15 menit.
- Pergantian hari sesuai `families.timezone` (`Asia/Jakarta`).
- Masa baseline (`today <= baseline_until`): timer tidak auto-stop dan tidak dibatasi kuota.
- Timer aktif melewati `23:59:59`: otomatis diputus server di `23:59:59` dengan `needs_review = true`, lalu dapat diterima/dikoreksi/dihapus ortu.
- Constraint `EXCLUDE USING gist` menolak blok `planner_blocks` yang tumpang tindih bahkan pada request bersamaan.
- Jadwal sholat hasil impor CSV Kemenag cocok dengan jadwal resmi setempat, dan peringatan H-7 muncul di dashboard ortu saat sisa ≤ 7 hari.
- Perhitungan **Streak Sholat** (lolos untuk `sudah`/`qadha`/`berhalangan`) & **Streak Planner** (≥ 3 blok + hasil diisi) termasuk **1 *grace day*/minggu** dan reset pada hari bolong kedua.
- Ibadah P0 tidak pernah menulis baris ke `point_ledger`.
- **PWA offline perangkat bersama**: centang offline Anak A terisolasi dari Anak B; dialog peringatan muncul saat logout dengan antrean belum terkirim; sinkron ulang dengan `client_uuid` sama tidak ganda; koreksi ortu menang saat konflik.
- Server mati lalu hidup kembali: timer dan data tetap benar.
- Backup `pg_dump` dari sidecar (`postgresql-client-18`) berhasil di-restore ke database uji.
- Instalasi PWA, Root CA Caddy, dan tata letak diuji di HP/tablet Android dan desktop.

---

## 16. Risiko dan Mitigasi

| Risiko | Mitigasi |
|---|---|
| Anak tidak menjalankan timer | Masukkan ke kesepakatan; angka timer tidak menambah atau memotong poin |
| Ortu lambat memverifikasi | Aktifkan `requires_approval = false` (auto-approve) untuk task rutin |
| Anak salah tekan PIN di tablet bersama | Lockout per `(identifier + IP)` & edukasi profil masing-masing |
| Centang offline tertimpa / hilang saat ganti profil | Antrean terisolasi per `user_id` + dialog peringatan saat logout |
| Jadwal sholat habis tanpa sadar | Peringatan H-7 di dashboard ortu |
| Server mati | `restart: unless-stopped`, backup harian sidecar `pg_dump` + salinan eksternal |
| Anak bosan setelah beberapa minggu | Perbarui hadiah bersama tiap bulan |
| Cakupan membengkak | P1 (refleksi, Web Push) & P2 (AdGuard) tidak disentuh sebelum siklus inti dipakai nyata |

---

## 17. Keputusan Terkunci & Checklist Tahap 0

**Seluruh pertanyaan terbuka v0.5 telah terjawab dan dikunci:**
- **Jumlah & usia anak:** 1–2 anak usia 10–12 tahun.
- **Perangkat anak:** HP/tablet Android dipakai bersama keluarga (multi-profil).
- **Server & dev:** Docker Compose penuh (dev & server rumah mini PC/laptop bekas), IP statis DHCP.
- **Cakupan MVP:** timer mandiri + P0 ketat + streak sederhana; tanpa refleksi/Web Push/AdGuard di P0.
- **Pengembang:** dibangun dengan bantuan AI agent (runbook Windows/Docker/Caddy disertakan di §14.1).

**Checklist operasional sebelum masuk Tahap 1 (kode):**
1. Siapkan nama kota dan unduh/konversi **file CSV jadwal sholat Kemenag** 1 tahun sesuai format §5.2 (`date,subuh,dzuhur,ashar,maghrib,isya`).
2. Obrolan awal dengan anak: sepakati **5 task awal**, **5 hadiah awal**, kuota harian pasca-baseline, dan aturan timer.
3. Tentukan unit **mini PC / laptop bekas** server rumah & buat **reservasi IP statis DHCP** di router.
4. Selesaikan instalasi **Git ke `PATH` + Docker Desktop (WSL 2)** di laptop pengembang (§14.1).
