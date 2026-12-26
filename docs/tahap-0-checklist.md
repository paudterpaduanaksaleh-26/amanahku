# Checklist Tahap 0 — AmanahKu v0.6

Dokumen kerja sebelum masuk ke Tahap 1 (scaffolding Docker Compose, Caddy, PostgreSQL 18, Laravel 13 + Inertia React).

---

## 1. Environment Laptop Pengembangan (Sudah Dicek Otomatis)

Status aktual per **22 Desember 2026**:
- [x] **Node.js `v24.21.0`** & **npm `12.2.3`** terpasang.
- [x] **Git `2.56.1.windows.2`** terpasang di `C:\Program Files\Git\cmd` dan **sudah ada di Machine `PATH`** (cukup buka terminal baru / restart IDE agar dikenali).
- [x] **Hardware siap Docker/WSL 2**: Windows 10 Pro `10.0.19045`, RAM **14.9 GB**, Virtualization BIOS **Enabled (`True`)**, disk `C:` kosong **131.5 GB**, `D:` kosong **73.9 GB**.
- [x] **Install WSL 2** — aktif (`Default Version: 2`).
- [x] **Install Docker Desktop for Windows** — terpasang & berjalan (`Docker 29.10.2`, `Docker Compose v5.8.1`, Linux containers).
- [x] **Driver VGA teratasi** — `AMD Radeon(TM) Vega 8 Graphics` naik ke `31.0.21927.4000`, status `OK`.

---

## 2. Jadwal Sholat Resmi Kemenag (CSV 1 Tahun)

- Kota / Kabupaten keluarga: **Singosari, Kabupaten Malang, Jawa Timur** (ID Bimas Islam / myQuran: `1614` — `KAB. MALANG`)
- Zona waktu: `Asia/Jakarta` (WIB)
- Sumber data resmi: https://bimasislam.kemenag.go.id/jadwalshalat (diambil via mirror API myQuran v2 sumber Kemenag)
- Format wajib sesuai **PRD v0.6 §5.2**:
  - Encoding: **UTF-8 (tanpa BOM)**
  - Pemisah: **koma (`,`)**
  - Header wajib: `date,subuh,dzuhur,ashar,maghrib,isya`
  - Format tanggal: `YYYY-MM-DD`, waktu: `HH:MM` (24 jam)
- Template contoh tersedia di [prayer_times_template.csv](./prayer_times_template.csv).
- [x] File CSV 22 Des 2026 – 31 Des 2027 (375 hari) sudah disimpan di [prayer_times_kab_malang_2026_2027.csv](./prayer_times_kab_malang_2026_2027.csv).
- [ ] Minimal 3 tanggal dicocokkan ulang dengan situs resmi Bimas Islam Kemenag untuk Kabupaten Malang (dan cek selisih 1 menit lokal Singosari bila perlu via offset).

---

## 3. Kesepakatan Awal Bersama Anak (1–2 Anak, Usia 10–12 Tahun)

### 3.1 Profil Keluarga
- Nama Ortu Utama (`owner`): `__________________`
- Wali (`guardian`, opsional): `__________________`
- Anak 1 (nama & tahun lahir): `__________________`
- Anak 2 (nama & tahun lahir, opsional): `__________________`

### 3.2 Draft 5 Task Awal *(usulan — sesuaikan bersama anak)*
Target ekonomi awal: ~200 poin/minggu (task rutin 5 poin, tugas rumah 10 poin).

| # | Nama Task | Poin | Jadwal (`weekdays`) | Verifikasi |
|---|---|---:|---|---|
| 1 | Merapikan tempat tidur setelah bangun | 5 | Setiap hari | Auto-approve (`false`) |
| 2 | Menyiapkan buku & seragam sekolah malam hari | 5 | Sen–Jum | Auto-approve (`false`) |
| 3 | Membereskan piring/gelas setelah makan | 5 | Setiap hari | Auto-approve (`false`) |
| 4 | Menyapu / membantu tugas rumah pilihan | 10 | Setiap hari | Perlu ortu (`true`) |
| 5 | Belajar / mengulang pelajaran 30 menit | 10 | Sen–Sab | Perlu ortu (`true`) |

- [ ] 5 task awal sudah disepakati bersama anak.

### 3.3 Draft 5 Hadiah Awal *(usulan — tanpa hadiah waktu layar)*

| # | Nama Hadiah | Harga Poin | Catatan |
|---|---|---:|---|
| 1 | Pilih menu makan malam favorit | 50 | Mingguan |
| 2 | Es krim / camilan pilihan akhir pekan | 80 | Mingguan |
| 3 | Main board game / aktivitas bareng ortu 1 jam | 100 | Mingguan |
| 4 | Buku cerita / komik / alat tulis pilihan | 250 | 2 mingguan |
| 5 | Jalan-jalan kecil / aktivitas spesial pilihan | 500 | Bulanan |

- [ ] 5 hadiah awal sudah disepakati bersama anak.

### 3.4 Aturan Waktu Layar & Baseline
- Minggu pertama (**7 hari pertama**): **mode baseline** (hanya mencatat, tanpa batas kuota & tanpa auto-stop timer).
- Kuota harian pasca-baseline:
  - Hari sekolah (`weekday`): `____ menit/hari` *(usulan: 60 menit)*
  - Akhir pekan (`weekend`): `____ menit/hari` *(usulan: 90 menit)*
- [ ] Aturan timer ("Mulai Main" / "Selesai") disepakati bersama anak.

---

## 4. Server Rumah (LAN) & Reservasi IP Statis DHCP

- [ ] Tentukan unit server selalu menyala (mini PC / PC bekas / laptop bekas, minimal 4 GB RAM).
  - Unit pilihan: `__________________`
  - OS server: `__________________` *(disarankan Linux Ubuntu Server + Docker)*
- [ ] Sambungkan server ke router rumah (utamakan kabel LAN / Ethernet).
- [ ] Buat **DHCP Reservation** di halaman admin router agar server selalu mendapat IP tetap.
  - IP statis pilihan: `192.168.___.___`
  - Nama opsional mDNS: `amanahku.local`
- [ ] Pastikan perangkat Android bersama keluarga bisa menjangkau IP tersebut melalui Wi-Fi rumah.
