# DIGITAL-ENGINEERING: versi JavaScript (Next.js + Neon) untuk Vercel

Ini DIGITAL-ENGINEERING (sebelumnya bernama MANTIS) versi baru yang ditulis ulang dari PHP ke **JavaScript (Next.js)**. Database-nya pindah dari MySQL ke **Neon Postgres**.
Tampilan (CSS, logo, ikon, dan 3D pabrik) tetap sama dengan versi PHP.

## Status pemindahan

| Tahap | Modul | Status |
|---|---|---|
| 1 | Login Admin & Teknisi, Dashboard Utama + 3D pabrik, Ganti Password, sidebar, tema, pencarian Ctrl+K | ✅ Selesai |
| 2 | **Kerusakan Mesin**: Tampilan Awal & Grafik (+ tambah/edit/hapus mesin), Laporan Kerusakan (input pop-up, centang berkas, edit, hapus, ekspor Excel per bulan & multi-sheet, cetak PDF), Riwayat Permesinan, Downtime (+ analisa penyebab/pencegahan, ekspor), KPI MTTR/MTBF/Pareto, Upload Excel multi-sheet (deteksi baris abu-abu), Master Mesin, Bersihkan Spare Part | ✅ Selesai |
| 3 | **Administrasi & Cuti**: Data Karyawan (tambah/edit/nonaktifkan), Formulir Permohonan Cuti (+ live preview, hitung hari kerja, sisa cuti), Surat Jalan Cuti, cetak gabungan cuti + surat jalan, Surat Ijin Keluar/Pulang (karyawan & magang, pengikut), Surat Keterlambatan, Berita Acara Tooling (BAST, banyak penerima & barang), Hari Libur, cetak massal | ✅ Selesai |
| 4 | **Permintaan Barang (PR)**: unggah & gabungkan PDF Accurate, rekapan per bulan, ubah baris, ekspor Excel, cetak PDF, hapus per PR / per bulan | ✅ Selesai |
| 5 | **Workshop**: Tampilan Awal & Grafik, Laporan Pekerjaan (input pop-up, edit, hapus, ekspor Excel), akumulasi jam & status otomatis | ✅ Selesai |
| 6 | **Halaman HP Teknisi** (mengikuti PHP v17): Beranda dua tombol besar (Pekerjaan Baru / Pekerjaan Lanjutan), Pekerjaan Baru (kode otomatis, pilih tanggal), Pekerjaan Lanjutan (tambah jam + SIMPAN, otomatis Selesai saat target tercapai, BATAL), Riwayat per kode + detail rekam jejak harian, hapus pekerjaan (≤ 24 jam) | ✅ Selesai |
| 7 | **Monitoring Sparepart** (tambah/edit/ganti baru/hapus, peringatan H-7/H-2, sambungan ke PR, Excel), **Log Aktivitas**, **Riwayat Perubahan**, **Tempat Sampah** (pulihkan 30 hari), **Cadangan Data** (.sql), **Upload Foto Laporan via AI**, **Alamat HP** | ✅ Selesai |

**Semua menu sudah dipindah ke JavaScript.** XAMPP sudah tidak diperlukan lagi.

### Tampilan AXEL (mengikuti PHP v21_Redesign_AXEL)
- Warna utama kuning AXEL (#FFC800) di semua halaman admin; halaman cetak & halaman HP teknisi tetap seperti sebelumnya (hanya foto header teknisi diganti).
- Login baru bergaya AXEL (foto pabrik + kartu login), tetap ada pilihan **Teknisi Workshop (PIN)**.
- Ruang kerja: satu sidebar AXEL (logo, menu akordeon, foto pabrik), baris sapaan di atas, tab kerja.
- Dashboard: banner, 4 kartu statistik dengan grafik mini, Grafik Kerusakan (7 hari / 30 hari / 3 bulan / 1 tahun), Aktivitas Terbaru, Quick Access.
- Tema bawaan **terang** bila akun belum pernah memilih tema.

### Ruang kerja (tab kerja) & login teknisi
- Setelah login, Admin masuk ke **Ruang Kerja** (`/app`): kolom ikon modul di kiri, panel submenu dengan foto pabrik, dan **tab kerja** di atas. Setiap menu terbuka sebagai tab; isian form tidak hilang saat pindah tab, titik kuning = ada isian belum disimpan, Ctrl + klik = buka tab baru. Di layar HP/tablet (lebar < 900 px) otomatis memakai tampilan biasa.
- **Teknisi Workshop** login dari HP cukup dengan **PIN** (bawaan `1111`, bisa diganti lewat `TEKNISI_PIN`). Yang masuk adalah karyawan aktif berjabatan *Kasie Workshop* di Data Karyawan. Cara lama (nama + NIK) sudah dihapus.

> **Catatan perbaikan Tahap 3:** di versi PHP, `surat-keterlambatan.php` menyimpan ke kolom yang tidak ada di tabel `surat_keterlambatan`, sehingga tanggal/jam/alasan tidak tersimpan (terlihat di data lama berisi `0000-00-00` dan `-`). Di versi JavaScript sudah disimpan ke kolom yang benar (`tanggal_telat`, `jam_tiba`, `alasan_telat`, `keputusan_masuk`). Data lama yang sudah kosong tidak bisa dipulihkan otomatis.

Data yang dihapus otomatis masuk **Tempat Sampah**, dan setiap perubahan dicatat di **Riwayat Perubahan** & **Log Aktivitas** (sama seperti versi PHP).

Menu yang belum dipindah tetap tampil di sidebar dan membuka halaman "sedang dipindahkan".

---

## Langkah 1: Buat database di Neon dan isi datanya

1. Daftar di **https://neon.tech**, lalu klik **Create project**. Pilih region **Asia Pacific (Singapore)** agar paling dekat dengan Banjarmasin.
2. Buka **SQL Editor** di Neon.
3. Buka file **`mantis-neon.sql`** (dikirim terpisah dari ZIP ini), salin seluruh isinya, tempel di SQL Editor, lalu klik **Run**.
   File ini membuat 22 tabel, memasukkan semua data dari `db_mantis`, dan mengatur zona waktu ke WITA.
4. Klik **Connect** di dashboard Neon, lalu salin *connection string* yang **pooled** (alamatnya ada kata `-pooler`):
   `postgresql://neondb_owner:xxxx@ep-xxxx-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`

> **Penting:** file `mantis-neon.sql` berisi data karyawan (NIK) dan password ber-hash.
> Jangan diunggah ke GitHub publik.

## Langkah 2: Unggah kode ke GitHub

1. Buat repository baru di GitHub. Sebaiknya **Private**.
2. Unggah isi folder ini **tanpa** folder `node_modules` dan `.next`. File `.gitignore` sudah mengaturnya.

## Langkah 3: Deploy di Vercel

1. Masuk ke **https://vercel.com** dengan akun GitHub, klik **Add New → Project**, lalu pilih repository tadi.
2. Framework akan terdeteksi otomatis sebagai **Next.js**.
3. Buka **Environment Variables** dan isi dua variabel ini:

| Nama | Isi |
|---|---|
| `DATABASE_URL` | connection string Neon dari Langkah 1 |
| `SESSION_SECRET` | teks acak minimal 32 karakter, misalnya hasil dari https://generate-secret.vercel.app/32 |
| `PRODUCTION_API_URL` | (opsional) `https://sistemproduksi-axel.vercel.app`, sambungan ke sistem Produksi |
| `PRODUCTION_API_KEY` | (opsional) kunci API dari admin Produksi. Tanpa dua isian ini, tabel pembanding Produksi di Laporan Downtime tidak tampil |

4. Klik **Deploy**. Setelah selesai, situs bisa dibuka di `https://nama-proyek.vercel.app`.

Login memakai akun Admin yang sama seperti di XAMPP (username `Engineering` + password masing-masing).
Teknisi login dengan nama karyawan dan NIK.

## Menjalankan di komputer sendiri (TANPA XAMPP)

Versi JavaScript **tidak memakai XAMPP** (tidak butuh Apache, PHP, maupun MySQL). Yang dibutuhkan:

| Dulu (PHP) | Sekarang (JavaScript) |
|---|---|
| XAMPP: Apache + PHP | **Node.js** versi 20 atau lebih baru (https://nodejs.org, pilih LTS) |
| MySQL + phpMyAdmin | **Neon** (database online; bisa dipakai juga saat uji di komputer) |
| Folder `C:\xampp\htdocs\...` | Folder proyek bebas di mana saja, mis. `D:\digital-engineering` |
| Buka `localhost/...` | Buka `http://localhost:3000` |

### Cara paling mudah: klik 2x `MULAI.bat`

Di dalam folder `digital-engineering` ada file **MULAI.bat**. Klik 2x, maka otomatis:
1. mengecek Node.js sudah terpasang,
2. mengambil `.env.local` dari folder versi sebelumnya (`D:\DIGITAL-ENGINEERING-...\digital-engineering`) bila belum ada,
3. menjalankan `npm install` (hanya pertama kali),
4. menjalankan aplikasi dan membuka browser ke `http://localhost:3000`.

Jendela hitam yang muncul jangan ditutup selama aplikasi dipakai.

### Cara manual (lewat CMD)

Langkahnya:
1. Install **Node.js LTS**, lalu cek di CMD: `node -v`
2. Ekstrak ZIP ke folder mana saja (bukan harus di htdocs).
3. Buka CMD di folder itu, lalu jalankan:
```bash
npm install                  # sekali saja, mengunduh folder node_modules
copy .env.example .env.local # lalu isi DATABASE_URL (Neon) dan SESSION_SECRET
npm run dev                  # buka http://localhost:3000
```

## Folder yang diperlukan

```
digital-engineering/
├── app/            -> semua halaman & API (pengganti file .php)
├── components/     -> sidebar & header (pengganti sidebar.php, header-user.php)
├── lib/            -> koneksi database, sesi login, fungsi bersama (pengganti config/ & includes/)
├── public/         -> assets (css, js, gambar, font) + file 3D pabrik
├── scripts/        -> konversi data MySQL -> Neon
├── database/       -> struktur tabel Postgres (schema.sql)
├── middleware.js   -> penjaga login
├── next.config.mjs, package.json, package-lock.json, jsconfig.json
├── .env.example    -> contoh pengaturan (salin jadi .env.local)
└── README.md
```
Folder yang **dibuat otomatis** dan tidak perlu disalin/diunggah: `node_modules/` (dari `npm install`) dan `.next/` (dari `npm run dev`/`build`).
File `.env.local` berisi sandi database: jangan dibagikan dan jangan diunggah ke GitHub (di Vercel diisi lewat Environment Variables).

Nama sistem diatur di `lib/nama.js`.

## Memindahkan data terbaru dari XAMPP lagi

Jika data di XAMPP bertambah sebelum pindah total:
1. Ekspor ulang `db_mantis` dari phpMyAdmin (format SQL).
2. Jalankan: `node scripts/konversi-mysql.mjs db_mantis.sql mantis-neon.sql`
3. Di Neon, hapus tabel lama atau buat *branch*/database baru, lalu jalankan `mantis-neon.sql` di SQL Editor.

## Peta file: PHP ke JavaScript

| PHP lama | JavaScript baru |
|---|---|
| `config/database.php` | `lib/db.js` (koneksi), `lib/log.js` (log aktivitas) |
| `$_SESSION` + cek login di tiap file | `lib/session.js`, `lib/auth.js`, `middleware.js` |
| `includes/fungsi-umum.php` | `lib/format.js`, `lib/pengingat.js` |
| `includes/teknisi.php` | `lib/teknisi.js` |
| `login.php` | `app/(auth)/login/` |
| `sidebar.php`, `header-user.php` | `components/Sidebar.jsx`, `components/Kepala.jsx` |
| `dashboard-utama.php` | `app/(admin)/dashboard-utama/page.jsx` |
| `index.php` (grafik kerusakan) | `app/kerusakan/route.js` (alamat baru: `/kerusakan`) |
| `laporan.php`, `edit-kerusakan.php`, `riwayat-mesin.php`, `downtime.php`, `kpi-kerusakan.php`, `upload-kerusakan.php`, `mesin.php`, `bersihkan-spare-part.php` | `app/<nama-halaman>/route.js` |
| `includes/arsip.php`, `pdo-log.php`, `lokasi.php` | `lib/fungsi.js` |
| CSS/JS khusus tiap halaman | `public/assets/css/hal/`, `lib/hal/` |
| `ganti-password.php` | `app/(admin)/ganti-password/` |
| `api-cari.php`, `api-tema.php`, `api-mesin-3d.php` | `app/api/cari`, `app/api/tema`, `app/api/mesin-3d` |
| `assets/`, `pabrik-3d*.html` | `public/` |

### Perbedaan penulisan SQL MySQL dan Postgres (untuk modul berikutnya)

| MySQL | Postgres |
|---|---|
| `?` | `$1, $2, ...` |
| `DATEDIFF(a, CURDATE())` | `(a - CURRENT_DATE)` |
| `CURDATE() - INTERVAL 14 DAY` | `CURRENT_DATE - 14` |
| `MONTH(x)`, `YEAR(x)` | `EXTRACT(MONTH FROM x)`, `EXTRACT(YEAR FROM x)` |
| `LIKE` (tidak peka huruf besar/kecil) | `ILIKE` |
| `` `nama_kolom` `` | `nama_kolom` (tanpa backtick) |
| `lastInsertId()` | `INSERT ... RETURNING id_xxx` |


## Catatan perbaikan Tahap 4–7

- **Upload Foto Laporan via AI** di versi PHP memakai model `gemini-1.5-flash` yang sudah dihentikan Google. Versi ini memakai `gemini-2.5-flash` (bisa diganti lewat variabel `GEMINI_MODEL` di `.env.local` / Vercel).
- **Cadangan Data** sekarang menghasilkan berkas `.sql` untuk PostgreSQL/Neon. Cara memulihkan: Neon → SQL Editor → (bila database kosong jalankan `database/schema.sql` dulu) → jalankan isi berkas cadangan.
- **Alamat HP**: saat sudah di Vercel, alamat untuk HP teknisi sama dengan alamat website. Saat dijalankan di komputer sendiri, halaman ini menampilkan alamat IP WiFi/LAN komputer (port 3000).

## Sambungan ke sistem lain (API antar sistem)

Setiap sistem memiliki datanya sendiri. Sistem lain tidak pernah membaca database ini langsung, dan sistem ini tidak membaca database sistem lain: pertukaran data hanya lewat API `/api/v1/*` berkunci (`x-api-key`).

- **Membaca dari Produksi**: `lib/clients/production.js` (batas tunggu 5 detik, kunci dari `PRODUCTION_API_KEY`). Hanya dipanggil dari kode server, tidak pernah dari browser.
  Dipakai di **Laporan Downtime** (`app/downtime/route.js`): tabel pembanding "Laporan mesin berhenti dari Produksi (Line 1)" di bawah tabel Engineering. Tabel ini tidak dijumlah dengan data Engineering dan tidak ikut Excel / cetak.
  Daftar endpoint dan field: `docs/API.md` di repo Produksi.
- **Membuka data Engineering untuk sistem lain** (nanti): buat `app/api/v1/<resource>/route.js`, periksa `x-api-key` terhadap `INTERNAL_API_KEYS` (pasangan `nama:kunci` dipisah koma, bandingkan dengan `crypto.timingSafeEqual`), jawab `{ ok, data, error }`, dan tulis di `docs/API.md`. `middleware.js` sudah melewatkan `/api/v1/*` dari pemeriksaan login.
- Kunci dibuat dengan `openssl rand -hex 32`, satu kunci per sistem pemanggil, disimpan hanya di Vercel Environment Variables (Production + Preview) dan `.env.local`.
