# PRD: AmanahKu v0.7
**Jaga amanah, tumbuh mandiri** (Modern Web App & PWA Keluarga — Cloudflare Pages + Supabase)

| Field | Nilai |
|---|---|
| Versi dokumen | 0.7 (Rebuild Cloud-Ready & Modern UI — Terkunci) |
| Nama sebelumnya | LayarSehat |
| Tanggal | 23 Desember 2026 |
| Status | Disetujui — siap eksekusi rebuild (belum ada kode baru ditulis) |
| Pemilik | Hanan |
| Platform | Web app responsif & PWA (Desktop-first Ortu + Mobile-first Anak) |
| Arsip versi sebelumnya | `PRD_AmanahKu_v0.5.md`, `PRD_AmanahKu_v0.6.md`, folder `legacy/` |

Butir bertanda **(Usulan)** adalah nilai awal yang dapat disesuaikan saat uji keluarga tanpa mengubah arsitektur inti.

---

## 0. Riwayat Perubahan

**v0.7 (23 Des 2026) — Rebuild tanpa Docker/WSL, Cloud-Ready & Modern Bento UI:**
- **Hapus Docker, WSL & Laravel (PHP)**: seluruh stack berpindah ke **React 19 + Vite + TypeScript** (deploy ke **Cloudflare Pages**) dan **Supabase** (PostgreSQL + Auth + RLS + Realtime + Edge Functions + `pg_cron`). Pengembangan lokal cukup menjalankan `npm run dev` di Windows.
- **Mode Pengembangan Hybrid**: aplikasi memakai lapisan *repository/adapter* sehingga UI & alur interaksi dapat diuji **100% lokal dengan data mock (`VITE_DATA_MODE=mock`)** tanpa koneksi internet/Docker, lalu beralih mulus ke **Supabase Cloud (`VITE_DATA_MODE=supabase`)** hanya lewat variabel `.env`.
- **Multi-Keluarga & Keamanan Cloud**: setiap tabel dilengkapi `family_id` dan diamankan oleh **Supabase Row Level Security (RLS)** agar siap dipakai satu keluarga maupun dibagikan ke saudara/teman.
- **Skema Autentikasi Cloud**: Ortu Utama & Wali login via **email + password (Supabase Auth)** + undangan Wali via email/link; perangkat bersama keluarga **dipasangkan sekali oleh Ortu** (atau kode keluarga unik), lalu layar login hanya menampilkan daftar profil anak keluarga tersebut + **PIN 6 digit** (verifikasi di **Edge Function** dengan lockout 5 menit per profil + perangkat dan auto-logout idle 15 menit).
- **Perombakan Total UI/UX (Modern Clean Bento Dashboard)**: gaya visual terinspirasi **Linear / Notion / Raycast ringan**, dukungan **Light/Dark mode** (default Light), **Dashboard Ortu** berbasis sidebar penuh + bento grid 2–3 kolom + tabel + grafik **Recharts** di desktop dan bottom-nav + kartu ringkas + drawer di mobile, menggunakan **Radix UI (shadcn/ui)** + **Tailwind CSS 4** + **Lucide React** + font **Plus Jakarta Sans / Inter** (dibundel lokal).
- **Upgrade Cloud-Native pada P0 (F01–F18)**:
  - **Supabase Realtime** menggantikan polling 15 detik.
  - **`pg_cron` + Edge Functions** menggantikan Laravel Scheduler.
  - **HTTPS otomatis** dari Cloudflare Pages (tanpa instalasi Root CA Caddy di Android).
  - Tetap memakai ulang data jadwal sholat [prayer_times_kab_malang_2026_2027.csv](file:///d:/proyek%20claude/proyek/docs/prayer_times_kab_malang_2026_2027.csv) dan referensi 114 surah.
- **Arsip**: proyek Laravel + Docker v0.6 dipindahkan ke folder `legacy/`.

**v0.6 (22 Des 2026):** finalisasi aturan bisnis P0 (F01–F18), streak sederhana + grace day, offline queue terisolasi per `user_id`, skema DB PostgreSQL 18 + `btree_gist`, dan pemutusan timer `23:59:59`. *(Stack saat itu masih Laravel 13 + Docker + Caddy LAN.)*

**v0.5 / v0.4 / v0.3:** peralihan Vue ke React/Radix, penambahan ibadah harian, planner agenda, dan level akses 3 tingkat.

---

## 1. Ringkasan Produk

AmanahKu membantu keluarga menyepakati aturan gadget, membiasakan tanggung jawab lewat task, memberi poin yang ditukar hadiah nyata, membangun kebiasaan ibadah harian dengan apresiasi positif (tanpa hukuman poin), dan melatih anak menyusun planner sendiri.

**Siklus inti:** ortu buat task → anak kerjakan → ortu verifikasi (atau auto-approve) → poin masuk → anak tukar hadiah → ortu penuhi.

### 1.1 Batasan penting versi web / PWA

Web app / PWA **tidak bisa** memblokir aplikasi lain, membaca durasi pemakaian aplikasi, atau mencegah uninstall. Karena itu:
- Waktu layar dicatat lewat timer mandiri ("Mulai Main" / "Selesai") dan bisa ditinjau ortu.
- Pengingat pasti muncul saat halaman AmanahKu terbuka (Web Push masuk P1).
- Data waktu layar adalah laporan mandiri, bukan pengukuran perangkat.

---

## 2. Tujuan dan Metrik

Minggu pertama adalah **baseline** (`families.baseline_until` = +7 hari sejak mulai): hanya mencatat, **tanpa batas kuota dan tanpa auto-stop timer**.

| Tujuan | Cara ukur | Target setelah 8 minggu |
|---|---|---|
| Task dijalankan | task disetujui ÷ task terjadwal per minggu | ≥ 70% |
| Anak merencanakan sendiri | hari dengan planner berisi ≥ 3 blok | ≥ 3 hari/minggu |
| Hadiah terpenuhi | penukaran berstatus `fulfilled` | ≥ 1 per anak per minggu |
| Layar hiburan turun | menit tercatat vs baseline (indikatif) | turun ≥ 20% |
| Terasa adil | survei 1 pertanyaan di luar aplikasi (skala 1–5, tiap Minggu) | ≥ 4,0 |
| Ortu konsisten | persetujuan diproses < 24 jam | ≥ 90% |

**Bukan tujuan:** spyware, pelacakan lokasi, iklan, dan pembayaran dalam aplikasi.

---

## 3. Pengguna, Multi-Keluarga & Level Akses

Setiap keluarga terisolasi penuh lewat **`family_id`** + **Supabase RLS**. Profil awal keluarga pemilik: **1–2 anak usia 10–12 tahun** menggunakan **HP/tablet Android bersama** (multi-profil).

| Aksi | Ortu Utama (`owner`) | Wali (`guardian`) | Anak (`child`) |
|---|---|---|---|
| Kelola akun, pairing perangkat, undang Wali | Ya | Tidak | Tidak |
| Ubah aturan kuota, jadwal sholat, masa baseline | Ya (langsung aktif, tercatat di `audit_logs`) | Melihat saja | Melihat |
| Buat versi baru Kesepakatan keluarga | Ya (buat & tanda tangani) | Tanda tangan | Tanda tangan |
| Buat / ubah task dan hadiah | Ya | Ya | Mengusulkan (P1) |
| Centang task, sholat, mengaji | Koreksi | Koreksi | Miliknya |
| Verifikasi task & penukaran hadiah | Ya | Ya | Tidak |
| Paraf mengaji (`quran_logs`) | Ya | Ya | Tidak |
| Tinjau sesi timer `needs_review` | Ya | Ya | Tidak |
| Buat agenda, template, dan isi capaian | Baca penuh | Baca penuh | Penuh, miliknya |
| Koreksi poin (wajib beri alasan) | Ya | Tidak | Tidak |
| Baca refleksi *(P1)* | Skor saja | Skor saja | Penuh |

- Keputusan persetujuan pertama yang berlaku dan tercatat nama pemutusnya (`decided_by`).
- Hak akses **selalu** ditegakkan di database (**Supabase RLS**) dan **Edge Functions**, bukan hanya disembunyikan di UI.

---

## 4. Arsitektur Stack & Mode Dev Hybrid

```
Browser Desktop / Mobile Android (PWA, HTTPS otomatis)
          │
          ▼
   Cloudflare Pages (React 19 + Vite + TypeScript)
          │
          ├─► VITE_DATA_MODE=mock      ──► In-memory / localStorage adapter (Dev UI lokal, 0% Docker)
          │
          └─► VITE_DATA_MODE=supabase  ──► Supabase Cloud
                                             ├─ Auth (Ortu email/password, undang Wali)
                                             ├─ Edge Functions (login PIN anak, verifikasi, sync, CSV)
                                             ├─ PostgreSQL + RLS + btree_gist
                                             ├─ Realtime (live update antrean ortu & saldo anak)
                                             └─ pg_cron (generate task harian & tutup timer 23:59:59)
```

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Frontend | **React 19 + Vite + TypeScript** | Ringan, cepat, jalan langsung di Node.js Windows tanpa Docker/WSL |
| Routing | **React Router** (SPA di Cloudflare Pages) | Navigasi cepat seperti aplikasi native |
| Styling | **Tailwind CSS 4** + **Radix UI (shadcn/ui)** | Komponen aksesibel, bersih, dan sangat fleksibel |
| Grafik & Ikon | **Recharts** + **Lucide React** | Visualisasi bento dashboard & laporan mingguan modern |
| Tipografi | **Plus Jakarta Sans / Inter** (dibundel lokal) | Tajam, ramah layar HP/desktop, tidak bergantung CDN luar |
| Tema | **Light/Dark mode** (default Light, toggle tersimpan lokal) | Nyaman dipakai siang maupun malam |
| Hosting Frontend | **Cloudflare Pages** | Gratis, cepat, CDN global, HTTPS otomatis untuk PWA |
| Backend & DB | **Supabase** (Postgres + Auth + RLS + Realtime + Edge Functions) | Tanpa kelola server/VPS/Docker, isolasi multi-keluarga kuat |
| Offline PWA | Web Manifest + Service Worker + IndexedDB queue terisolasi per `member_id` | Baca & antrean centang aman saat Wi-Fi terputus |
| Pengujian | **Vitest** + Testing Library (unit & logic) | Cepat dijalankan lokal via `npm test` |

### 4.1 Lapisan Adapter (`src/lib/data/`)
Seluruh komponen UI **tidak** memanggil Supabase secara langsung, melainkan memanggil kontrak repository:
- `authRepo`, `familyRepo`, `taskRepo`, `rewardRepo`, `plannerRepo`, `worshipRepo`, `screenRepo`, `agreementRepo`, `reportRepo`.
- `VITE_DATA_MODE=mock` → memakai implementasi `mockAdapter` lengkap dengan seed realistis (1 keluarga, 2 anak, contoh task, hadiah, jadwal sholat Kab. Malang, planner, dan histori 7 hari) agar tampilan bento dashboard & alur anak bisa langsung diuji penuh.
- `VITE_DATA_MODE=supabase` → memakai `supabaseAdapter` (client + Edge Functions + Realtime subscription).

---

## 5. Sistem Desain & Pengalaman UI/UX (Modern Clean Bento)

Arah desain: **Modern Clean Bento Dashboard** — bersih, lapang, kontras jelas, terinspirasi **Linear / Notion / Raycast ringan**.

### 5.1 Palet Warna & Gaya
- **Brand Primary**: Biru Langit (`sky-600` / `#0284c7`) — tenang & terpercaya.
- **Success / Poin Positif**: Emerald (`emerald-600` / `#059669`).
- **Warm Accent / Ibadah & Streak**: Amber (`amber-500` / `#f59e0b`).
- **Surface (Light default)**: `slate-50` canvas dengan kartu putih bersih (`border-slate-200/80`, `shadow-xs`, `rounded-2xl`).
- **Surface (Dark)**: `slate-950` canvas dengan kartu `slate-900` (`border-slate-800`).
- **Interaksi**: area sentuh minimal `44px` di mobile, micro-feedback toast (`sonner`), skeleton loading yang halus, tanpa infinite scroll.

### 5.2 Tata Letak Responsif

| Pengguna | Desktop (`≥ 1024 px`) | Tablet (`768–1023 px`) | Mobile (`< 768 px`) |
|---|---|---|---|
| **Ortu / Wali** | **Sidebar penuh** kiri (brand, navigasi grup, switcher tema, profil) + **Topbar** (pencarian/filter anak, status baseline/H-7, tombol aksi cepat) + **Bento Grid 2–3 kolom** + tabel & grafik Recharts | Sidebar ringkas (ikon) + grid 2 kolom | **Header ringkas** + **Bottom Navigation** (Beranda, Task, Ibadah, Hadiah) + **Drawer "Lainnya"** (Planner, Kesepakatan, Laporan, Keluarga, Pengaturan) + kartu ringkas |
| **Anak (10–12 th)** | Kartu terpusat `max-w-3xl` yang lega dengan navigasi samping ringkas | Grid 2 kolom ramah sentuh | **Mobile-first 1 kolom** + **Bottom Navigation** (Hari Ini, Planner, Ibadah, Hadiah), tombol besar `≥ 44px`, badge poin & streak jelas |

### 5.3 Widget Bento Utama — Dashboard Ortu (Web)
1. **KPI Strip (4 kartu)**: Task Pending (ketuk langsung ke antrean), Penukaran Aktif, Total Poin Anak Minggu Ini, Status Layar/Baseline.
2. **Antrean Persetujuan 1-Ketukan** *(realtime)*: tab cepat Task · Hadiah · Sesi Layar (`needs_review`).
3. **Grafik Tren 7 Hari (Recharts)**: bar/area chart penyelesaian task & menit layar per anak.
4. **Ringkasan Anak (Kartu Bento per anak)**: saldo poin, streak sholat & planner, progres sholat hari ini (5 titik), posisi ngaji terakhir.
5. **Banner Peringatan Cerdas**: H-7 jadwal sholat CSV akan habis + notifikasi bila masa baseline masih aktif / akan selesai.

---

## 6. Fitur dan Kriteria Penerimaan

### P0 (MVP)

| ID | Fitur | Kriteria penerimaan |
|---|---|---|
| F01 | Setup & Multi-keluarga | Ortu mendaftar via email + password, membuat keluarga (zona waktu default `Asia/Jakarta`, `baseline_until` +7 hari), dan menerima **kode pairing keluarga** unik |
| F02 | Auth Cloud & Pairing Perangkat | **Ortu/Wali**: email + password (Supabase Auth); undang Wali via email/link. **Anak**: perangkat dipasangkan sekali oleh Ortu (atau kode keluarga) → layar login hanya menampilkan daftar profil anak keluarga tersebut + **PIN 6 digit** (diverifikasi Edge Function, lockout 5 menit per `(member_id, device_id)`, auto-logout idle **15 menit** untuk profil anak) |
| F03 | Kesepakatan keluarga | Versi aktif aturan; perubahan membuat versi baru. Ortu konfirmasi dengan **kata sandi akun**; anak konfirmasi dengan **PIN 6 digit** |
| F04 | Task berulang | Harian atau hari tertentu (`weekdays[]`); opsi `requires_approval` (default `true`; jika `false`, langsung `approved` dengan `auto_approved = true`); instance harian tidak pernah ganda |
| F05 | Selesai & verifikasi | Status `todo → pending → approved/rejected`. Jika `rejected`, anak dapat mengerjakan ulang & submit lagi di baris yang sama pada hari yang sama. Poin masuk **tepat sekali** saat `approved` |
| F06 | Toko hadiah | Ortu atur nama, harga poin (> 0), aktif/nonaktif |
| F07 | Penukaran | Poin ditahan saat diminta dalam transaksi DB (RPC/Edge Function + row lock); ditolak mengembalikan poin (`refund`) + alasan; dipenuhi mencatat `fulfilled_at` & `fulfilled_by`; saldo tidak pernah negatif |
| F08 | Planner harian & template | Blok waktu tidak boleh tumpang tindih (validasi UI + constraint PostgreSQL `EXCLUDE USING gist`); mendukung template & pengulangan `weekdays[]` |
| F09 | Kuota & timer layar | Selama `today <= baseline_until`, timer mencatat tanpa batas kuota & tanpa auto-stop. Pasca-baseline, sisa kuota dihitung server; melewati `23:59:59` otomatis diputus (`needs_review = true`) |
| F10 | Dashboard anak | Saldo poin, timer layar, task hari ini, progres sholat/ngaji, streak sholat & planner |
| F11 | Dashboard ortu (Web Bento + Mobile) | KPI strip, antrean 1-ketukan realtime, grafik Recharts 7 hari, kartu ringkasan per anak, peringatan H-7 CSV |
| F12 | Sholat 5 waktu | Jadwal resmi dari CSV Kemenag; status `belum`, `sudah`, `qadha`, `berhalangan` (+ tanda berjamaah); **murni apresiasi bintang (tanpa poin)** |
| F13 | Mengaji terstruktur | Mode `iqra` (jilid 1–6, halaman) atau `quran` (surah 1–114, ayat); posisi terakhir otomatis tampil di hari berikutnya; paraf ortu/Wali |
| F14 | Agenda anak | Judul, kategori, jam mulai/selesai, target angka + satuan, pengulangan `weekdays[]` |
| F15 | Capaian hasil | Realisasi & status tunggal di `agenda_results` (`direncanakan`, `selesai`, `sebagian`, `dilewati`); persentase otomatis (maks. 100%) |
| F16 | Level akses & RLS | Peran `owner`, `guardian`, `child` ditegakkan di RLS Supabase & Edge Functions |
| F17 | Responsif & PWA | Nyaman di desktop & HP Android; manifest, ikon, `standalone`, service worker, dan **antrean offline IndexedDB terisolasi per `member_id`** |
| F18 | Streak sederhana | Dua streak terpisah per anak (**Sholat** & **Planner**), masing-masing **1 *grace day*/minggu** (Senin–Minggu); `berhalangan` tidak memutus streak |

### P1 (Pasca-MVP)
Refleksi malam & skor harian (`reflections`), Web Push notification (`push_subscriptions`), usulan task & hadiah dari anak, permintaan tambahan waktu, foto bukti, Kotak Ide Bosan, rapor mingguan lanjutan.

### P2 (Jangka Panjang)
Mode fokus, badge, planner mingguan, blokir DNS opsional, mode remaja (13+), aplikasi Android native.

---

### 6.1 Aturan Bisnis Inti
1. Zona waktu disimpan di `families.timezone` (bawaan `Asia/Jakarta`). Timestamp disimpan `TIMESTAMPTZ` (UTC); tanggal kalender (`date`) memakai tanggal lokal keluarga.
2. Saldo = `SUM(amount)` dari `point_ledger` (*append-only*, tidak pernah diubah/dihapus).
3. Ibadah P0 **tidak** menghasilkan poin dan tidak memiliki saklar poin ibadah (`point_ledger.source` hanya: `task`, `planner`, `redeem`, `refund`, `adjustment`).
4. Task belum disubmit kedaluwarsa pukul `23:59:59` tanggal lokal; tidak ada hukuman pengurangan poin. Task `pending` tetap bisa diverifikasi esok hari.
5. Timer aktif melewati `23:59:59` otomatis diputus server di `23:59:59` (`needs_review = true`) dengan 3 opsi tinjauan ortu: Terima, Koreksi (wajib catatan), atau Hapus.
6. Bonus perencana: sekali per hari per anak untuk planner dengan ≥ 3 blok (`source = 'planner'`, `ref_id = planner.id`).
7. **Streak**:
   - **Sholat**: hari memenuhi bila 5 waktu berstatus `sudah`, `qadha`, atau `berhalangan`.
   - **Planner**: hari memenuhi bila ≥ 3 blok & seluruh status hasil diisi.
   - **Grace day**: 1 hari pengampunan per minggu kalender (Senin–Minggu).
8. **Offline perangkat bersama**: hanya centang sholat & submit task yang diantrekan di IndexedDB (dipisah per `member_id`); penukaran poin & persetujuan wajib online; dialog peringatan muncul saat logout jika antrean belum terkirim; idempotency via `client_uuid`; **keputusan ortu selalu menang saat konflik**.
9. **Ekonomi awal (Usulan)**: task rutin 5 poin, tugas rumah 10 poin (~200 poin/minggu), hadiah kecil 50–100 poin, besar 500+.

---

## 7. Skema Database (Supabase PostgreSQL)

Ekstensi wajib: `CREATE EXTENSION IF NOT EXISTS btree_gist;`

| Tabel | Kolom utama |
|---|---|
| `families` | id, name, timezone, pairing_code (unik), baseline_until (`DATE`), created_at |
| `family_members` | id, family_id, auth_user_id (nullable untuk anak), role (`owner`/`guardian`/`child`), name, pin_hash (nullable, untuk anak), birth_year, active |
| `member_invitations` | id, family_id, email, role (`guardian`), token, expires_at, accepted_at |
| `login_attempts` | id, member_id, device_id, failed_attempts, locked_until, updated_at |
| `tasks` | id, family_id, title, points, weekdays (`SMALLINT[]`), requires_approval, active |
| `task_assignments` | task_id, member_id |
| `task_instances` | id, family_id, task_id, member_id, date, status, points_snapshot, auto_approved, submitted_at, rejection_reason, decided_by, decided_at, client_uuid (unik nullable), occurred_at_client |
| `rewards` | id, family_id, title, cost_points (`CHECK > 0`), active |
| `redemptions` | id, family_id, reward_id, member_id, cost_snapshot, status, rejection_reason, decided_by, decided_at, fulfilled_by, fulfilled_at |
| `point_ledger` | id, family_id, member_id, amount, source, ref_id, note, created_by, created_at (`UNIQUE(source, ref_id)`) |
| `planners` | id, family_id, member_id, date (`UNIQUE(member_id, date)`) |
| `planner_templates` | id, family_id, member_id, title, category, start_time, end_time, target_value, target_unit, weekdays, active |
| `planner_blocks` | id, planner_id, template_id, start_time, end_time, activity, category, target_value, target_unit (`EXCLUDE USING gist` anti-overlap) |
| `agenda_results` | block_id (PK), status, actual_value, note, filled_at |
| `screen_rules` | id, family_id, member_id, day_type (`weekday`/`weekend`), quota_minutes |
| `screen_sessions` | id, family_id, member_id, date, started_at, ended_at, needs_review, review_note, reviewed_by, reviewed_at (`UNIQUE` partial `WHERE ended_at IS NULL`) |
| `agreements` | id, family_id, version, content_json, created_by, created_at |
| `agreement_signatures` | agreement_id, member_id, signed_at |
| `prayer_settings` | family_id (PK), city, offsets (`JSONB`) |
| `prayer_times` | family_id, date, subuh, dzuhur, ashar, maghrib, isya (`UNIQUE(family_id, date)`) |
| `prayer_logs` | id, family_id, member_id, date, prayer, status, congregation, logged_at, updated_by, client_uuid, occurred_at_client (`UNIQUE(member_id, date, prayer)`) |
| `surahs` | number (`1–114`, PK), name_latin, total_ayahs |
| `quran_logs` | id, family_id, member_id, date, mode (`iqra`/`quran`), volume_or_surah, start_pos, end_pos, note, signed_by, signed_at |
| `audit_logs` | id, family_id, member_id, action, entity, entity_id, meta_json, created_at |

**Catatan keamanan PIN anak di Supabase:**
- `pin_hash` **tidak** pernah diekspos ke client (dibatasi kolom/view atau hanya diakses via Edge Function dengan `service_role`).
- Saat PIN anak valid, Edge Function menerbitkan token sesi bertanda tangan (JWT short-lived / custom claim `family_id`, `member_id`, `role='child'`) untuk digunakan oleh RLS.
- SQL migrasi disimpan di `supabase/migrations/` agar bisa dijalankan langsung di SQL Editor Supabase Cloud atau pipeline deploy.

---

## 8. Struktur Proyek Baru

```
amanahku-web/                  # Proyek baru React 19 + Vite + TypeScript (Cloudflare Pages)
├─ public/
│  ├─ manifest.webmanifest
│  ├─ sw.js
│  └─ icons/
├─ src/
│  ├─ components/
│  │  ├─ ui/                   # shadcn/ui (Radix)
│  │  ├─ bento/                # KpiCard, ChildSummaryCard, ApprovalQueue, WeeklyChart
│  │  └─ layout/               # ParentShell (sidebar+bottom-nav), ChildShell, ThemeToggle
│  ├─ lib/
│  │  ├─ data/                 # Contract + mockAdapter + supabaseAdapter
│  │  ├─ offline/              # IndexedDB queue per member_id
│  │  └─ domain/               # Streak, achievement, CSV parser helpers
│  ├─ pages/
│  │  ├─ auth/                 # Login ortu, pair device, pilih profil anak + PIN
│  │  ├─ parent/               # Dashboard Bento, Tasks, Rewards, Prayers, Planners, Reports, Family
│  │  └─ child/                # Today, Planner, Ibadah, Rewards, History, Agreements
│  └─ App.tsx
├─ supabase/
│  ├─ migrations/              # SQL schema, RLS policies, RPC functions, pg_cron
│  └─ functions/               # child-pin-login, sync-batch, redeem-reward, close-expired-sessions
├─ docs/                       # CSV Kab. Malang & checklist keluarga (dipakai ulang)
└─ legacy/                     # Arsip proyek Laravel + Docker v0.6
```

---

## 9. Roadmap Rebuild

| Tahap | Isi | Selesai bila |
|---|---|---|
| 1. Fondasi UI & Mock | Setup `amanahku-web/` (React 19 + Vite + TS + Tailwind 4 + Radix + Recharts + Lucide), sistem desain Bento + Light/Dark mode, `ParentShell` & `ChildShell`, dan `mockAdapter` lengkap | Seluruh halaman Ortu (web & mobile) & Anak bisa dicoba lancar lewat `npm run dev` |
| 2. Fitur Interaktif P0 (Mock) | Semua alur F01–F18 jalan di mode mock: task, verifikasi, ledger, toko hadiah, planner anti-overlap, ibadah (muat CSV Kab. Malang + 114 surah), streak + grace day, timer baseline, kesepakatan, grafik mingguan, PWA offline queue | UI/UX disetujui nyaman di desktop & HP |
| 3. Integrasi Supabase | Buat project Supabase Cloud (free tier), jalankan `supabase/migrations/` (tabel, RLS, `btree_gist`, RPC), deploy Edge Functions (PIN login, redeem lock, sync), aktifkan Realtime & `pg_cron` | `VITE_DATA_MODE=supabase` lulus uji multi-user & isolasi RLS |
| 4. Deploy Cloudflare Pages | Hubungkan repo ke Cloudflare Pages (`npm run build`, output `dist/`), set env vars, uji install PWA di Android | Aplikasi aktif via HTTPS di domain `*.pages.dev` |
| 5. Uji Keluarga | 1 minggu baseline + 8 minggu pemakaian nyata | Evaluasi metrik §2 |

---

## 10. Pengujian Wajib

- Verifikasi isolasi **RLS multi-keluarga**: Keluarga A tidak bisa membaca/menulis data Keluarga B.
- Anak A tidak bisa membaca atau mengubah data Anak B, maupun memanggil mutasi Ortu/Wali.
- Persetujuan ganda pada task yang sama: poin hanya masuk **sekali**.
- Dua penukaran bersamaan: saldo tidak pernah negatif (transaksi Postgres + row lock).
- Lockout 5 menit per `(member_id, device_id)` tidak mengunci profil anak lain di perangkat yang sama.
- Auto-logout idle 15 menit khusus profil anak.
- Blok `planner_blocks` tumpang tindih ditolak oleh UI **dan** constraint `EXCLUDE USING gist`.
- Ibadah P0 tidak pernah menambah baris di `point_ledger`; status `berhalangan` tidak memutus streak.
- Streak sholat & planner menghitung 1 *grace day*/minggu dengan benar.
- Timer melewati `23:59:59` otomatis diputus (`needs_review = true`).
- Antrean offline IndexedDB terisolasi per `member_id`, menampilkan peringatan saat logout, idempoten via `client_uuid`, dan *parent-wins* saat konflik.
- Tampilan Dashboard Ortu rapi di **desktop (`1280px+`)**, **tablet (`768px`)**, dan **mobile (`390px`)**, baik Light maupun Dark mode.

---

## 11. Risiko dan Mitigasi

| Risiko | Mitigasi |
|---|---|
| Supabase Free Tier pause setelah 7 hari tanpa trafik | Aktivitas rutin keluarga & `pg_cron` menjaga project tetap aktif; backup skema & ekspor berkala |
| Data PIN anak bocor ke client | Simpan `pin_hash` hanya di kolom/skema terlindung & verifikasi eksklusif lewat Edge Function |
| Anak tidak menjalankan timer | Masukkan ke Kesepakatan Keluarga; durasi timer tidak memotong poin |
| Perubahan offline tertimpa saat ganti profil | Antrean terisolasi per `member_id` + dialog peringatan logout |
| Cakupan membengkak | Refleksi & Web Push tetap di P1 sampai siklus P0 dipakai nyata |
