# PRD: AmanahKu v0.5
**Jaga amanah, tumbuh mandiri** (Web App dan PWA keluarga)

| Field | Nilai |
|---|---|
| Versi dokumen | 0.5 |
| Nama sebelumnya | LayarSehat |
| Tanggal | 22 Desember 2026 |
| Status | Draft untuk ditinjau |
| Pemilik | Hanan |
| Platform | Web app responsif, di-host di jaringan rumah (LAN) |

Butir bertanda **(Usulan)** adalah keputusan yang disarankan dan masih bisa Anda ubah.

---

## 0. Perubahan

**v0.5:** styling memakai Radix UI, sehingga frontend diganti dari Vue ke React.

**v0.4:** stack diganti ke Laravel (PHP) + Inertia + Vue, tanpa menulis halaman Blade; jadwal sholat diambil dari tabel yang diimpor.

### Tambahan di v0.3

Nama baru **(Usulan)**, task ibadah harian (sholat 5 waktu dan mengaji), planner agenda dengan capaian hasil, level akses tiga tingkat, tampilan desktop dan mobile, serta PWA sejak MVP. Nama belum dicek ketersediaan merek atau domainnya.

## 1. Perubahan dari v0.1

| Topik | v0.1 | v0.2 |
|---|---|---|
| Platform | Android native | Web app di LAN |
| Kontrol | Blokir aplikasi di perangkat | Kuota berbasis kesepakatan dan timer; blokir jaringan opsional |
| Usia | 10–12 dan 13–17 | **(Usulan)** 10–12 dulu |
| Model bisnis | Freemium | **(Usulan)** Ditunda, semua fitur terbuka |
| Persetujuan ortu | Aplikasi ortu di P1 | Dashboard ortu web, P0 |
| Kontrak keluarga | P1 | Versi ringan, P0 |
| Offline-first | Ya | Terbatas lewat PWA (§5.4) |
| Hadiah waktu layar | Bawaan | **(Usulan)** Tidak ada di katalog awal |

## 2. Ringkasan Produk

AmanahKu membantu keluarga menyepakati aturan gadget, membiasakan tanggung jawab lewat task, memberi poin yang ditukar hadiah nyata, dan melatih anak menyusun planner sendiri.

**Siklus inti:** ortu buat task → anak kerjakan → ortu verifikasi → poin masuk → anak tukar hadiah → ortu penuhi.

### 2.1 Batasan penting versi web

Web app **tidak bisa** memblokir aplikasi lain, membaca durasi pemakaian aplikasi, atau mencegah uninstall. Karena itu:

- Waktu layar dicatat lewat timer yang dijalankan anak ("Mulai Main" / "Selesai") dan bisa dikoreksi ortu.
- Pengingat hanya pasti muncul saat halaman AmanahKu terbuka (atau lewat notifikasi push, §5.4).
- Data waktu layar adalah laporan mandiri, bukan pengukuran perangkat.
- Aplikasi tidak bisa dipakai di luar Wi-Fi rumah.

Ini cukup untuk menguji apakah task, reward, dan planner benar-benar mengubah kebiasaan sebelum berinvestasi di aplikasi Android.

## 3. Tujuan dan Metrik

Minggu pertama adalah **baseline**: hanya mencatat, tanpa kuota.

| Tujuan | Cara ukur | Target setelah 8 minggu |
|---|---|---|
| Task dijalankan | task disetujui ÷ task terjadwal per minggu | ≥ 70% |
| Anak merencanakan sendiri | hari dengan planner berisi ≥ 3 blok, dibuat anak | ≥ 3 hari/minggu |
| Hadiah terpenuhi | penukaran berstatus `fulfilled` | ≥ 1 per anak per minggu |
| Layar hiburan turun | menit tercatat vs baseline (indikatif) | turun ≥ 20% |
| Terasa adil | survei 1 pertanyaan, skala 1–5, tiap Minggu, anak dan ortu | ≥ 4,0 |
| Ortu konsisten | persetujuan diproses < 24 jam | ≥ 90% |

**Bukan tujuan:** spyware, pelacakan lokasi, iklan, akses publik lewat internet, dan pembayaran.

## 4. Pengguna dan Level Akses

| Aksi | Ortu Utama | Wali | Anak |
|---|---|---|---|
| Kelola akun, peran, backup | Ya | Tidak | Tidak |
| Ubah aturan, jadwal sholat, kesepakatan | Ya | Menyetujui saja | Melihat, menyetujui kesepakatan |
| Buat task dan hadiah | Ya | Ya | Mengusulkan (P1) |
| Centang task, sholat, mengaji | Koreksi | Koreksi | Miliknya |
| Verifikasi task dan penukaran | Ya | Ya | Tidak |
| Buat agenda dan isi capaian | Memberi komentar | Memberi komentar | Penuh, miliknya |
| Koreksi poin (wajib beri alasan) | Ya | Tidak | Tidak |
| Baca refleksi | Skor saja | Skor saja | Penuh |

"Ortu" di dokumen ini mencakup Ortu Utama dan Wali, sesuai tabel di atas. Batas: 1 Ortu Utama, 1–3 Wali, 4 anak. Keputusan persetujuan pertama yang berlaku dan tercatat namanya. Hak akses selalu diperiksa di server.

## 5. Fitur dan Kriteria Penerimaan

### P0 (MVP)

| ID | Fitur | Kriteria penerimaan |
|---|---|---|
| F01 | Setup keluarga | Pemasang pertama membuat akun ortu; halaman setup terkunci setelahnya |
| F02 | Login | Ortu: username + kata sandi. Anak: pilih profil + PIN 6 digit. Terkunci 5 menit setelah 5 kali gagal |
| F03 | Kesepakatan keluarga | Menampilkan aturan aktif; ortu dan anak menyetujui dengan PIN masing-masing; perubahan membuat versi baru |
| F04 | Task berulang | Harian atau hari tertentu; instance harian tidak pernah ganda |
| F05 | Selesai dan verifikasi | Status `todo → pending → approved/rejected`; poin masuk sekali saja |
| F06 | Toko hadiah | Ortu atur nama, harga poin, aktif/nonaktif |
| F07 | Penukaran | Poin ditahan saat diminta; dikembalikan bila ditolak; saldo tidak bisa negatif |
| F08 | Planner harian | Blok waktu tidak boleh tumpang tindih; bisa dari template; tombol naik/turun atau isian jam (drag & drop menyusul) |
| F09 | Kuota dan timer | Sisa kuota dihitung server; muat ulang halaman tidak mereset timer |
| F10 | Dashboard anak | Task hari ini, saldo, sisa kuota, planner |
| F11 | Dashboard ortu | Antrean persetujuan 1 ketukan, ringkasan 7 hari |

### P1
Refleksi malam, streak dengan 1 hari pengampunan per minggu, usulan task dan hadiah dari anak, permintaan tambahan waktu, foto bukti, Kotak Ide Bosan, rapor mingguan.

### P2
Mode fokus, badge, planner mingguan, blokir jaringan lewat DNS, mode remaja, aplikasi Android.

### 5.1 Fitur tambahan P0

| ID | Fitur | Kriteria penerimaan |
|---|---|---|
| F12 | Sholat 5 waktu | Subuh, Dzuhur, Ashar, Maghrib, Isya tampil dengan jamnya; bisa dicentang setelah masuk waktu |
| F13 | Mengaji | Catat Iqra/Al-Qur'an, jilid atau surah, halaman atau ayat; ada target harian |
| F14 | Agenda anak | Judul, kategori, jam, target (angka + satuan); bisa berulang |
| F15 | Capaian hasil | Isi realisasi dan catatan; persentase dihitung otomatis |
| F16 | Level akses | Tiga peran sesuai §4 |
| F17 | Responsif dan PWA | Nyaman di HP dan desktop; bisa dipasang ke layar utama |

### 5.2 Task ibadah

- **Jadwal sholat** diimpor dari file CSV berisi jadwal resmi Kementerian Agama untuk kota keluarga, sehingga tidak perlu internet saat dipakai. Ortu bisa mengoreksi menit per waktu dan diingatkan sebelum jadwal habis.
- **Status sholat:** `belum`, `sudah`, `qadha`, `berhalangan`. Berjamaah dicatat sebagai tanda tambahan.
- **Berhalangan** (termasuk haid atau sakit) tidak perlu alasan, tidak memutus streak, dan tidak mengurangi persentase.
- **Tanpa hukuman poin.** Poin ibadah bisa dimatikan ortu; bawaannya apresiasi berupa tanda bintang, agar ibadah tidak terasa sebagai transaksi **(Usulan)**.
- **Mengaji:** anak mencatat bacaan, ortu atau guru ngaji (lewat akun Wali) bisa memberi paraf dan catatan. Posisi terakhir tampil otomatis di hari berikutnya.
- Kejujuran dibangun lewat obrolan, bukan bukti foto.

### 5.3 Planner agenda dan capaian

Alur: **rencanakan → kerjakan → isi hasil → lihat capaian**.

| Contoh agenda | Target | Hasil | Capaian |
|---|---|---|---|
| Membaca buku | 20 halaman | 15 halaman | 75% |
| Olahraga | 30 menit | 30 menit | 100% |
| Belajar matematika | 10 soal | 8 soal | 80% |

- Status: `direncanakan`, `selesai`, `sebagian`, `dilewati`.
- Capaian item = hasil ÷ target, maksimal 100%. Tanpa target angka: selesai 100%, sebagian 50%, dilewati 0%.
- Capaian harian = rata-rata item yang harinya sudah berakhir atau sudah diisi.
- Ringkasan mingguan: grafik per kategori, hari terbaik, streak, dan satu kalimat refleksi anak.
- Poin diberikan karena membuat rencana dan mengisi hasil, bukan karena angka tinggi, supaya anak tidak mengecilkan target atau membesarkan hasil.
- F14 memperluas F08: aturan blok waktu tidak tumpang tindih tetap berlaku.

### 5.4 Responsif dan PWA

| Layar | Tata letak |
|---|---|
| Mobile (< 768 px) | Navigasi bawah: Hari Ini, Planner, Ibadah, Hadiah; satu kolom; tombol minimal 44 px |
| Tablet (768–1023 px) | Sidebar ringkas, dua kolom |
| Desktop (≥ 1024 px) | Sidebar penuh, dashboard berkolom, tabel laporan |

Ortu memakai navigasi: Persetujuan, Ringkasan, Kelola, Pengaturan.

**PWA (P0):**
- Web app manifest, ikon, mode `standalone`, dan service worker.
- Wajib HTTPS dengan sertifikat Caddy yang sudah dipercaya di perangkat. Di iPhone, pasang lewat "Tambahkan ke Layar Utama".
- Offline: halaman dan data hari ini tetap terbaca. Centang sholat dan task masuk antrean, lalu dikirim saat tersambung ke Wi-Fi rumah. Waktu kejadian divalidasi server.
- Penukaran poin dan persetujuan wajib online.
- Data tersimpan di perangkat dihapus saat logout.

**Notifikasi (P1):** pengingat sholat dan agenda saat aplikasi tertutup memakai Web Push, yang membutuhkan server dan perangkat tersambung internet. Tanpa internet, pengingat hanya muncul saat aplikasi terbuka.

## 6. Aturan Bisnis

1. Zona waktu keluarga disimpan di pengaturan, bawaan `Asia/Jakarta`. Semua waktu disimpan UTC.
2. Saldo = jumlah seluruh baris `point_ledger`. Baris tidak pernah diubah atau dihapus.
3. Penukaran: kurangi poin saat diminta, dalam satu transaksi database dengan penguncian baris anak. Penolakan menambah baris pengembalian.
4. Task yang belum dikerjakan kedaluwarsa pukul 23.59. Tidak ada pengurangan poin sebagai hukuman.
5. Task `pending` tetap bisa disetujui esok harinya.
6. Timer yang lupa dimatikan berhenti otomatis saat kuota habis dan ditandai untuk ditinjau ortu.
7. Poin perencana: sekali per hari untuk planner ≥ 3 blok.
8. **(Usulan)** Ekonomi awal: task rutin 5 poin, tugas rumah 10 poin, target sekitar 200 poin per minggu. Hadiah kecil 50–100 poin, besar 500+. Tinjau setelah 2 minggu.

## 7. Teknologi yang Disarankan

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Bahasa server | **PHP 8.4** | Didukung Laravel 13 |
| Framework | **Laravel 13** | Auth, validasi, antrean, dan jadwal sudah tersedia |
| Tampilan | **Inertia 3 + React 19** | Terasa seperti SPA, tanpa membuat API terpisah dan tanpa halaman Blade |
| Starter kit | React starter kit resmi (`laravel new amanahku --react`) | Login dan layout sudah jadi |
| Styling | Tailwind CSS 4 + **Radix UI** (lewat shadcn/ui) | Komponen aksesibel, bawaan starter kit |
| Database | **PostgreSQL 18** | Transaksi kuat untuk ledger poin |
| ORM dan migrasi | Eloquent + Laravel Migrations | Bawaan |
| Validasi dan akses | Form Request + Policy | Peran `owner`, `guardian`, `child` |
| Autentikasi | Sesi database (Fortify dari starter kit, disesuaikan) | Login username + PIN; registrasi publik dimatikan |
| Pembaruan langsung | Polling Inertia 15 detik | Cukup untuk satu keluarga |
| Jadwal | Laravel Scheduler | Buat task harian, tutup timer, backup |
| PWA | Manifest + service worker (`vite-plugin-pwa`); antrean di IndexedDB | Bisa dipasang di HP |
| Push (P1) | `laravel-notification-channels/webpush` | Pengingat sholat dan agenda |
| Pengujian | Pest | Logika poin dan hak akses |
| Deploy | Docker Compose + Caddy | HTTPS lokal |

**Catatan:**
- Inertia tetap memakai satu file `app.blade.php` sebagai kerangka HTML. File ini sudah disediakan dan hampir tidak perlu disentuh. Semua halaman ditulis sebagai file `.tsx`.
- Bagian tampilan memakai React dengan TypeScript, jadi tetap perlu sedikit JavaScript. Node.js dipakai untuk build aset.
- Livewire tidak dipilih karena halamannya ditulis dengan Blade.
- Komponen Radix yang dipakai: Dialog (konfirmasi), Tabs (Ibadah dan Planner), Checkbox (sholat dan task), Progress (capaian), Dropdown Menu, Select, dan Tooltip.
- Proyek baru shadcn/ui kini bawaannya Base UI. Jika menambah komponen atau menginisialisasi ulang, pastikan pilihan tetap Radix (`-b radix`).
- Untuk pengembangan di laptop, Laravel Herd paling praktis.

## 8. Arsitektur Jaringan Lokal

```
HP / tablet / laptop keluarga
          │  Wi-Fi rumah (HTTPS)
          ▼
   Caddy :443  ──►  PHP-FPM (Laravel)  ──►  PostgreSQL :5432
                    Scheduler      ──►  (hanya jaringan internal Docker)
```

- **Server:** laptop, PC bekas, atau mini PC yang selalu menyala. Minimal **(Usulan)** 4 GB RAM.
- **Alamat tetap:** reservasi DHCP di router. Akses lewat `https://amanahku.local` atau IP server. Uji nama `.local` di perangkat anak.
- **HTTPS:** pasang sertifikat root Caddy di setiap perangkat. Tanpa HTTPS, beberapa fitur browser (service worker, notifikasi) tidak berjalan.
- **Keamanan:** jangan lakukan port forwarding. Port database tidak dibuka ke LAN. Server memakai akun yang tidak diketahui anak.
- **Internet:** aplikasi inti harus berjalan tanpa internet. Simpan font dan aset secara lokal.

### 8.1 Blokir jaringan (P2, opsional)
AdGuard Home di server yang sama dapat memblokir domain hiburan per perangkat sesuai jadwal. Keterbatasannya: tidak memblokir game offline, bisa dilewati dengan data seluler, DNS pribadi, atau VPN, dan hanya berlaku di rumah.

## 9. Database

### 9.1 Tabel

| Tabel | Kolom penting |
|---|---|
| `families` | id, name, timezone |
| `users` | id, family_id, role, name, username, secret_hash, birth_year, failed_attempts, locked_until, active |
| `sessions` | id, user_id, token_hash, expires_at |
| `tasks` | id, family_id, title, points, weekdays[], requires_approval, active |
| `task_assignments` | task_id, child_id |
| `task_instances` | id, task_id, child_id, date, status, points_snapshot, decided_by, decided_at |
| `rewards` | id, family_id, title, cost_points, active |
| `redemptions` | id, reward_id, child_id, cost_snapshot, status, decided_by |
| `point_ledger` | id, child_id, amount, source, ref_id, note, created_by, created_at |
| `planners` | id, child_id, date |
| `planner_blocks` | id, planner_id, start_time, end_time, activity, category, done |
| `screen_rules` | id, child_id, day_type, quota_minutes |
| `screen_sessions` | id, child_id, started_at, ended_at, needs_review |
| `agreements` | id, family_id, version, content_json |
| `agreement_signatures` | agreement_id, user_id, signed_at |
| `audit_logs` | id, user_id, action, entity, entity_id, created_at |

| `prayer_settings` | family_id, city, offsets |
| `prayer_times` | family_id, date, subuh, dzuhur, ashar, maghrib, isya |
| `prayer_logs` | id, child_id, date, prayer, status, congregation, logged_at |
| `quran_logs` | id, child_id, date, type, position_from, position_to, note, signed_by |
| `agenda_results` | block_id, actual_value, status, note, filled_at |
| `push_subscriptions` | id, user_id, endpoint, keys |

Kolom tambahan `planner_blocks`: `target_value`, `target_unit`, `recurrence`. Nilai `users.role`: `owner`, `guardian`, `child`.

### 9.2 Batasan inti

```sql
-- Instance task tidak boleh ganda
ALTER TABLE task_instances
  ADD CONSTRAINT uq_task_day UNIQUE (task_id, child_id, date);

-- Satu catatan per waktu sholat per hari
ALTER TABLE prayer_logs
  ADD CONSTRAINT uq_prayer UNIQUE (child_id, date, prayer);

-- Satu kejadian hanya menghasilkan satu mutasi poin
ALTER TABLE point_ledger
  ADD CONSTRAINT uq_ledger_ref UNIQUE (source, ref_id);

-- Hanya satu timer aktif per anak
CREATE UNIQUE INDEX uq_active_session
  ON screen_sessions (child_id) WHERE ended_at IS NULL;

ALTER TABLE rewards
  ADD CONSTRAINT ck_cost CHECK (cost_points > 0);
```

Nilai `source`: `task`, `planner`, `redeem`, `refund`, `adjustment`. Untuk `adjustment`, `ref_id` berisi ID unik baru.

## 10. Route Utama

Ditulis di `routes/web.php` dengan sesi dan proteksi CSRF Laravel. Sinkronisasi offline memakai route yang membalas JSON.

| Method | Endpoint | Akses |
|---|---|---|
| POST | `/setup` | sekali saja |
| POST | `/auth/login`, `/auth/logout` | semua |
| GET/POST/PATCH | `/tasks` | ortu |
| GET | `/me/today` | anak |
| POST | `/task-instances/:id/submit` | anak pemilik |
| POST | `/task-instances/:id/decision` | ortu |
| GET/POST/PATCH | `/rewards` | baca: semua; ubah: ortu |
| POST | `/redemptions` | anak |
| POST | `/redemptions/:id/decision`, `/fulfill` | ortu |
| GET/PUT | `/planners/:date` | anak |
| POST | `/screen/start`, `/screen/stop` | anak |
| GET | `/prayers/:date` | anak, ortu |
| PUT | `/prayers/:date/:prayer` | anak; ortu untuk koreksi |
| GET/POST | `/quran-logs` | anak; ortu memberi paraf |
| PUT | `/agenda/:blockId/result` | anak pemilik |
| GET | `/reports/weekly` | ortu, atau anak untuk datanya |

Semua endpoint memeriksa peran **dan** kepemilikan data di server. ID anak diambil dari sesi, bukan dari kiriman browser.

## 11. Halaman

- **Anak:** Login, Hari Ini, Ibadah, Capaian, Planner, Toko Hadiah, Riwayat Poin.
- **Ortu:** Persetujuan, Ringkasan, Task, Ibadah, Hadiah, Aturan dan Kesepakatan, Keluarga.
- **Desain:** utamakan layar HP, warna biru muda, hijau, kuning; bahasa sederhana; tanpa infinite scroll.

## 12. Kebutuhan Non-Fungsional

| Aspek | Target |
|---|---|
| Performa | Halaman utama < 2 detik di Wi-Fi rumah |
| Keamanan | Pembatasan percobaan login, proteksi CSRF, validasi input di server, rahasia di `.env`, `APP_DEBUG=false` |
| Privasi | Data hanya di server rumah; tanpa analitik pihak ketiga |
| Backup | `pg_dump` harian lewat Scheduler, simpan 14 hari, salinan ke media lain; uji pemulihan sebelum dipakai |
| Pemulihan | Perintah CLI di server untuk reset kata sandi ortu |
| Aksesibilitas | Kontras cukup, teks bisa diperbesar, tombol besar |

**Regulasi:** untuk pemakaian pribadi keluarga, kewajiban hukum jauh berbeda dari layanan publik. Sebelum aplikasi dibagikan ke keluarga lain atau dibuka ke internet, tinjau UU PDP dan PP Tunas bersama konsultan hukum.

## 13. Struktur Proyek

```
amanahku/
├─ app/
│  ├─ Http/          # Controllers, Requests, Middleware
│  ├─ Models/
│  ├─ Policies/      # hak akses per peran
│  └─ Services/      # PointService, TaskService, PrayerService
├─ database/         # migrations, seeders
├─ resources/js/
│  ├─ pages/         # child/, parent/ (.tsx)
│  ├─ components/
│  └─ layouts/
├─ routes/           # web.php, console.php
├─ tests/
├─ docker-compose.yml
└─ Caddyfile
```

## 14. Roadmap

| Tahap | Isi | Selesai bila |
|---|---|---|
| 0. Persiapan | Ngobrol dengan anak, pilih 5 task dan 5 hadiah, siapkan server | Disepakati dan server bisa diakses dari HP |
| 1. Fondasi | Docker, database, login, peran | Ortu dan anak bisa login lewat HTTPS |
| 2. Siklus inti | Task, verifikasi, ledger, hadiah | Satu siklus penuh lolos uji |
| 3. Planner, ibadah, PWA | Planner, timer, dashboard, kesepakatan | Seluruh F01–F17 lolos |
| 4. Uji keluarga | 1 minggu baseline + 8 minggu pakai | Metrik §3 dievaluasi |
| 5. Keputusan | Lanjut P1/P2 atau Android | Berdasarkan hasil uji |

## 15. Pengujian Wajib

- Tombol "setujui" ditekan dua kali atau oleh dua ortu: poin hanya masuk sekali.
- Dua penukaran bersamaan: saldo tidak negatif.
- Anak A tidak bisa melihat atau mengubah data anak B.
- Anak tidak bisa memanggil endpoint ortu.
- Pergantian hari sesuai zona waktu keluarga.
- Server mati lalu hidup: timer dan data tetap benar.
- Backup berhasil dipulihkan.
- Jadwal sholat cocok dengan jadwal resmi setempat.
- Status berhalangan tidak memutus streak.
- Centang offline tidak ganda setelah sinkron.
- Wali tidak bisa mengakses fungsi khusus Ortu Utama.
- Instalasi PWA dan tata letak diuji di Android, iPhone (bila ada), dan desktop.

## 16. Risiko

| Risiko | Mitigasi |
|---|---|
| Anak tidak menjalankan timer | Masukkan ke kesepakatan; angka timer tidak menambah atau memotong poin |
| Ortu lambat memverifikasi | Auto-approve untuk task rutin |
| Server mati | Hidup otomatis (`restart: unless-stopped`), backup harian |
| Anak bosan setelah beberapa minggu | Perbarui hadiah bersama tiap bulan |
| Cakupan membengkak | P1 tidak dikerjakan sebelum siklus inti dipakai nyata |

## 17. Pertanyaan Terbuka

1. Berapa anak dan berapa usianya?
2. Perangkat apa yang dipakai anak, dan apa yang tersedia sebagai server?
3. Siapa yang membangun, dan bahasa apa yang sudah dikuasai?
4. Apakah timer mandiri cukup, atau blokir jaringan dibutuhkan sejak awal?
