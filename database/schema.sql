-- =====================================================================
-- STRUKTUR DATABASE DIGITAL-ENGINEERING UNTUK NEON POSTGRES
-- (hasil konversi dari db_mantis MySQL/MariaDB phpMyAdmin)
-- =====================================================================
SET client_encoding = 'UTF8';

CREATE TABLE IF NOT EXISTS users (
  id_user      SERIAL PRIMARY KEY,
  nama_lengkap VARCHAR(100) NOT NULL,
  username     VARCHAR(50)  NOT NULL,
  password     VARCHAR(255) NOT NULL,
  role         VARCHAR(20)  NOT NULL DEFAULT 'Admin' CHECK (role IN ('Admin')),
  tema         VARCHAR(10)  NOT NULL DEFAULT 'gelap' CHECK (tema IN ('gelap','terang'))
);

CREATE TABLE IF NOT EXISTS karyawan_mpi (
  id_karyawan   SERIAL PRIMARY KEY,
  nik           VARCHAR(50)  NOT NULL,
  nama_karyawan VARCHAR(120) NOT NULL,
  nama_pendek   VARCHAR(50),
  tmk           DATE,
  jabatan       VARCHAR(100) NOT NULL,
  departemen    VARCHAR(100) NOT NULL,
  no_wa         VARCHAR(30)  DEFAULT '',
  email         VARCHAR(100) DEFAULT '',
  alamat        TEXT,
  hak_cuti      INT NOT NULL DEFAULT 12,
  cuti_terpakai INT NOT NULL DEFAULT 0,
  status_aktif  VARCHAR(10) NOT NULL DEFAULT 'Aktif' CHECK (status_aktif IN ('Aktif','Nonaktif'))
);

CREATE TABLE IF NOT EXISTS mesin (
  id_mesin    SERIAL PRIMARY KEY,
  nama_unit   VARCHAR(100) NOT NULL,
  type_mesin  VARCHAR(50),
  lokasi_line VARCHAR(100),
  lokasi      VARCHAR(100),
  jenis       VARCHAR(10) NOT NULL DEFAULT 'MESIN'
);

CREATE TABLE IF NOT EXISTS riwayat_perbaikan (
  id_perbaikan        SERIAL PRIMARY KEY,
  id_mesin            INT NOT NULL REFERENCES mesin(id_mesin),
  line_perbaikan      VARCHAR(100),
  tanggal_mulai       DATE NOT NULL,
  tanggal_selesai     DATE NOT NULL,
  waktu_mulai         TIME,
  waktu_selesai       TIME,
  trouble             TEXT NOT NULL,
  action              TEXT NOT NULL,
  spare_part          VARCHAR(255),
  status              VARCHAR(100),
  technician          VARCHAR(100) NOT NULL,
  keterangan          VARCHAR(100),
  ada_berkas_dokumen  SMALLINT NOT NULL DEFAULT 0,
  penyebab_masalah    TEXT,
  tindakan_pencegahan TEXT,
  masuk_downtime      SMALLINT NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_rp_mesin   ON riwayat_perbaikan(id_mesin);
CREATE INDEX IF NOT EXISTS idx_rp_tanggal ON riwayat_perbaikan(tanggal_mulai);

CREATE TABLE IF NOT EXISTS sp_mesin (
  id_sp_mesin SERIAL PRIMARY KEY,
  lokasi_line VARCHAR(50)  NOT NULL,
  nama_unit   VARCHAR(150) NOT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT now(),
  CONSTRAINT uq_sp_mesin UNIQUE (lokasi_line, nama_unit)
);

CREATE TABLE IF NOT EXISTS monitoring_sparepart (
  id_sparepart    SERIAL PRIMARY KEY,
  id_mesin        INT NOT NULL,
  id_sp_mesin     INT,
  lokasi_line     VARCHAR(50)  NOT NULL,
  nama_sparepart  VARCHAR(150) NOT NULL,
  spesifikasi     VARCHAR(150),
  tanggal_pasang  DATE NOT NULL,
  umur_max_hari   INT  NOT NULL,
  tanggal_expired DATE NOT NULL,
  status_pakai    VARCHAR(10) DEFAULT 'Aktif' CHECK (status_pakai IN ('Aktif','Diganti')),
  catatan         TEXT,
  created_at      TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_sp_id_sp_mesin ON monitoring_sparepart(id_sp_mesin);
CREATE INDEX IF NOT EXISTS idx_sp_status_exp  ON monitoring_sparepart(status_pakai, tanggal_expired);

CREATE TABLE IF NOT EXISTS laporan_workshop (
  id_workshop      SERIAL PRIMARY KEY,
  tanggal          DATE NOT NULL,
  status_pekerjaan VARCHAR(10) DEFAULT 'Baru' CHECK (status_pekerjaan IN ('Baru','Lanjutan')),
  kode_pekerjaan   VARCHAR(50) NOT NULL,
  jenis_pekerjaan  TEXT NOT NULL,
  target_jam       INT DEFAULT 0,
  waktu_progres    INT DEFAULT 0,
  akumulasi_jam    INT DEFAULT 0,
  uraian_pekerjaan TEXT NOT NULL,
  keterangan       VARCHAR(100) DEFAULT 'Proses',
  teknisi          VARCHAR(100) NOT NULL,
  id_pembuat       INT,
  dibuat_pada      TIMESTAMP
);

CREATE TABLE IF NOT EXISTS log_ketukan_workshop (
  id_log         SERIAL PRIMARY KEY,
  id_workshop    INT,
  kode_pekerjaan VARCHAR(50) NOT NULL,
  tanggal        DATE NOT NULL,
  aksi           VARCHAR(12) NOT NULL,
  jam            INT NOT NULL DEFAULT 0,
  baris_baru     SMALLINT NOT NULL DEFAULT 0,
  target_lama    INT,
  id_pembuat     INT,
  dibuat_pada    TIMESTAMP NOT NULL,
  dibatalkan     SMALLINT NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS k1_lkw ON log_ketukan_workshop(id_pembuat, tanggal);
CREATE INDEX IF NOT EXISTS k2_lkw ON log_ketukan_workshop(kode_pekerjaan);

CREATE TABLE IF NOT EXISTS bast_tooling (
  id_bast              SERIAL PRIMARY KEY,
  nomor_urut           INT NOT NULL,
  nomor_surat          VARCHAR(100) NOT NULL,
  tanggal_surat        DATE NOT NULL,
  pihak1_nama          VARCHAR(100) NOT NULL,
  pihak1_divisi        VARCHAR(100) NOT NULL,
  pihak1_jabatan       VARCHAR(100) NOT NULL,
  area_pabrik          VARCHAR(150) NOT NULL,
  pihak2_nama          VARCHAR(100) NOT NULL,
  pihak2_divisi        VARCHAR(100) NOT NULL,
  pihak2_jabatan       VARCHAR(100) NOT NULL,
  diketahui_1_nama     VARCHAR(100) DEFAULT 'Danu Tri Wibowo',
  diketahui_1_jabatan  VARCHAR(100) DEFAULT 'Manager Operasional',
  diketahui_2_nama     VARCHAR(100) DEFAULT 'Elsiana Manggau',
  diketahui_2_jabatan  VARCHAR(100) DEFAULT 'Kabid Mortar',
  ttd_penerima_singkat VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS bast_tooling_detail (
  id_detail   SERIAL PRIMARY KEY,
  id_bast     INT NOT NULL REFERENCES bast_tooling(id_bast) ON DELETE CASCADE,
  nama_barang TEXT NOT NULL,
  qty         VARCHAR(50) NOT NULL,
  keterangan  VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS bast_tooling_penerima (
  id_penerima      SERIAL PRIMARY KEY,
  id_bast          INT NOT NULL REFERENCES bast_tooling(id_bast) ON DELETE CASCADE,
  nama_penerima    VARCHAR(100) NOT NULL,
  divisi_penerima  VARCHAR(100) NOT NULL,
  jabatan_penerima VARCHAR(100) NOT NULL,
  ttd_singkat      VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS hari_libur (
  tanggal     DATE PRIMARY KEY,
  keterangan  VARCHAR(150) NOT NULL,
  dibuat_pada TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS permohonan_cuti (
  id_cuti           SERIAL PRIMARY KEY,
  id_karyawan       INT NOT NULL REFERENCES karyawan_mpi(id_karyawan),
  tanggal_pengajuan DATE NOT NULL,
  kategori_cuti     VARCHAR(100) NOT NULL,
  tanggal_mulai     DATE NOT NULL,
  tanggal_selesai   DATE NOT NULL,
  jumlah_hari       INT NOT NULL DEFAULT 1,
  tujuan_alamat     TEXT,
  keterangan        TEXT,
  pengganti_nama    VARCHAR(120) DEFAULT '',
  pengganti_nik     VARCHAR(50)  DEFAULT '',
  pengganti_jabatan VARCHAR(100) DEFAULT '',
  kasie_nama        VARCHAR(100) DEFAULT '',
  kabid_nama        VARCHAR(100) DEFAULT 'Khoirul Witoyo',
  hrd_nama          VARCHAR(100) DEFAULT '',
  mengetahui_ops    VARCHAR(100) DEFAULT 'Danu Tri Wibowo',
  hak_cuti_snap     INT NOT NULL DEFAULT 12,
  cuti_sudah_snap   INT NOT NULL DEFAULT 0,
  cuti_akan_snap    INT NOT NULL DEFAULT 0,
  sisa_cuti_snap    INT NOT NULL DEFAULT 12,
  tanggal_daftar    TEXT,
  mode_tanggal      VARCHAR(10)
);
CREATE INDEX IF NOT EXISTS idx_cuti_karyawan ON permohonan_cuti(id_karyawan);

CREATE TABLE IF NOT EXISTS surat_jalan_cuti (
  id_sjc          SERIAL PRIMARY KEY,
  id_cuti         INT,
  id_karyawan     INT NOT NULL REFERENCES karyawan_mpi(id_karyawan),
  tanggal_surat   DATE NOT NULL,
  tanggal_mulai   DATE NOT NULL,
  tanggal_selesai DATE NOT NULL,
  tanggal_kembali DATE NOT NULL,
  tujuan_cuti     TEXT NOT NULL,
  kabid_nama      VARCHAR(100) DEFAULT 'Khoirul Witoyo',
  hrd_nama        VARCHAR(100) DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_sjc_id_cuti ON surat_jalan_cuti(id_cuti);

CREATE TABLE IF NOT EXISTS surat_ijin_keluar (
  id_ijin         SERIAL PRIMARY KEY,
  id_karyawan     INT REFERENCES karyawan_mpi(id_karyawan),
  tanggal_ijin    DATE NOT NULL,
  jam_keluar      VARCHAR(25) NOT NULL DEFAULT '',
  transport       VARCHAR(100) NOT NULL,
  tujuan          TEXT NOT NULL,
  keperluan       TEXT NOT NULL,
  penugasan_oleh  VARCHAR(100) DEFAULT 'Khoirul Witoyo',
  hrd_nama        VARCHAR(100) DEFAULT '',
  kabid_nama      VARCHAR(100) DEFAULT 'Khoirul Witoyo',
  nama_satpam     VARCHAR(100) DEFAULT '',
  jam_selesai     VARCHAR(50),
  pengikut_json   TEXT,
  jenis_pemohon   VARCHAR(10) NOT NULL DEFAULT 'Karyawan' CHECK (jenis_pemohon IN ('Karyawan','Magang')),
  nama_magang     VARCHAR(150),
  asal_instansi   VARCHAR(150),
  bagian_magang   VARCHAR(100),
  tanggal_selesai DATE
);

CREATE TABLE IF NOT EXISTS surat_keterlambatan (
  id_telat        SERIAL PRIMARY KEY,
  id_karyawan     INT NOT NULL REFERENCES karyawan_mpi(id_karyawan),
  tanggal_telat   DATE,            -- di MySQL NOT NULL, tetapi ada data '0000-00-00' (diubah jadi kosong)
  jam_tiba        VARCHAR(25) NOT NULL,
  alasan_telat    TEXT NOT NULL,
  nama_satpam     VARCHAR(100) NOT NULL,
  keputusan_masuk VARCHAR(100) NOT NULL DEFAULT 'Disetujui Masuk Kerja',
  adm_kantor      VARCHAR(100) DEFAULT '',
  ka_pabrik       VARCHAR(100) DEFAULT ''
);

CREATE TABLE IF NOT EXISTS pr_dokumen (
  id_pr         SERIAL PRIMARY KEY,
  no_pr         VARCHAR(40) NOT NULL UNIQUE,
  jenis         VARCHAR(10) NOT NULL CHECK (jenis IN ('KIRIM','BELI')),
  tanggal       DATE NOT NULL,
  tgl_disetujui TIMESTAMP,
  catatan       TEXT,
  sumber_file   VARCHAR(255),
  diinput_oleh  VARCHAR(100),
  created_at    TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_pr_tanggal ON pr_dokumen(tanggal);

CREATE TABLE IF NOT EXISTS pr_barang (
  id_item      SERIAL PRIMARY KEY,
  id_pr        INT NOT NULL REFERENCES pr_dokumen(id_pr) ON DELETE CASCADE,
  urut         INT NOT NULL DEFAULT 1,
  kode_barang  VARCHAR(30)  NOT NULL,
  nama_barang  VARCHAR(255) NOT NULL,
  keterangan   TEXT,
  qty          NUMERIC(12,2) NOT NULL DEFAULT 0,
  satuan       VARCHAR(15),
  tgl_diminta  DATE,
  proyek       VARCHAR(255),
  user_peminta VARCHAR(100)
);
CREATE INDEX IF NOT EXISTS idx_pri_kode ON pr_barang(kode_barang);
CREATE INDEX IF NOT EXISTS idx_pri_pr   ON pr_barang(id_pr);

CREATE TABLE IF NOT EXISTS login_gagal (
  id_gagal SERIAL PRIMARY KEY,
  ip       VARCHAR(45) NOT NULL,
  username VARCHAR(100),
  waktu    TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_lg_ip   ON login_gagal(ip, waktu);
CREATE INDEX IF NOT EXISTS idx_lg_user ON login_gagal(username, waktu);

CREATE TABLE IF NOT EXISTS log_aktivitas (
  id_log     SERIAL PRIMARY KEY,
  waktu      TIMESTAMP NOT NULL DEFAULT now(),
  id_user    INT,
  nama_user  VARCHAR(100) NOT NULL,
  aksi       VARCHAR(40)  NOT NULL,
  modul      VARCHAR(100) NOT NULL,
  halaman    VARCHAR(100) NOT NULL,
  id_data    VARCHAR(50),
  keterangan TEXT,
  status     VARCHAR(20) NOT NULL DEFAULT 'Berhasil',
  ip_address VARCHAR(45)
);
CREATE INDEX IF NOT EXISTS idx_log_waktu ON log_aktivitas(waktu);
CREATE INDEX IF NOT EXISTS idx_log_aksi  ON log_aktivitas(aksi);
CREATE INDEX IF NOT EXISTS idx_log_modul ON log_aktivitas(modul);

CREATE TABLE IF NOT EXISTS log_perubahan (
  id_perubahan   SERIAL PRIMARY KEY,
  tabel          VARCHAR(60) NOT NULL,
  id_data        VARCHAR(40) NOT NULL,
  label          VARCHAR(255),
  perubahan_json TEXT NOT NULL,
  diubah_oleh    VARCHAR(100),
  diubah_pada    TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_lp_waktu ON log_perubahan(diubah_pada);
CREATE INDEX IF NOT EXISTS idx_lp_data  ON log_perubahan(tabel, id_data);

CREATE TABLE IF NOT EXISTS tempat_sampah (
  id_arsip        SERIAL PRIMARY KEY,
  tabel           VARCHAR(60) NOT NULL,
  kolom_pk        VARCHAR(60) NOT NULL,
  id_data         VARCHAR(40) NOT NULL,
  label           VARCHAR(255),
  data_json       TEXT NOT NULL,
  dihapus_oleh    VARCHAR(100),
  dihapus_pada    TIMESTAMP NOT NULL DEFAULT now(),
  dipulihkan      SMALLINT NOT NULL DEFAULT 0,
  dipulihkan_pada TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_ts_waktu ON tempat_sampah(dihapus_pada);
CREATE INDEX IF NOT EXISTS idx_ts_tabel ON tempat_sampah(tabel);
