// "Perlu Tindakan" di Dashboard Utama (pengganti daftarPengingat di fungsi-umum.php)
import { q, qNilai } from './db';
import { sekarangWita, tglPendek } from './format';

const hariSejak = (waktu) => Math.floor((Date.now() - new Date(String(waktu).replace(' ', 'T') + '+08:00').getTime()) / 86400000);

export async function daftarPengingat() {
  const p = [];
  const tambah = (lvl, ikon, judul, ket, url) => p.push({ lvl, ikon, judul, ket, url });
  const { tahun, bulan } = sekarangWita();
  const coba = async (fn) => { try { await fn(); } catch { /* lewati */ } };

  await coba(async () => {
    const n = await qNilai("SELECT COUNT(*)::int FROM monitoring_sparepart WHERE status_pakai = 'Aktif' AND id_sp_mesin IS NOT NULL AND (tanggal_expired - CURRENT_DATE) <= 2");
    if (n > 0) tambah(3, 'fa-bell', `${n} sparepart habis umur / H-2`, 'Segera ganti atau buat permintaan barang', '/monitoring-sparepart');
  });
  await coba(async () => {
    const cek = [tahun, ...(bulan >= 11 ? [tahun + 1] : [])];
    for (const th of cek) {
      const n = await qNilai('SELECT COUNT(*)::int FROM hari_libur WHERE EXTRACT(YEAR FROM tanggal) = $1', [th]);
      if (n === 0) tambah(2, 'fa-calendar-xmark', `Hari libur ${th} belum diisi`, 'Isi tanggal merah & cuti bersama agar hitungan cuti benar', '/hari-libur?tahun=' + th);
    }
  });
  await coba(async () => {
    const bk = await qNilai("SELECT MAX(waktu) FROM log_aktivitas WHERE aksi = 'BACKUP'");
    const hr = bk ? hariSejak(bk) : null;
    if (hr === null) tambah(3, 'fa-database', 'Belum ada cadangan data', 'Unduh cadangan sekarang agar data aman', '/cadangan-data');
    else if (hr > 3) tambah(hr > 7 ? 3 : 2, 'fa-database', `Cadangan data terakhir ${hr} hari lalu`, 'Unduh cadangan baru', '/cadangan-data');
  });
  await coba(async () => {
    const u = await qNilai('SELECT MAX(created_at) FROM pr_dokumen');
    if (u) { const h = hariSejak(u); if (h > 3) tambah(2, 'fa-cart-flatbed', `PR belum diunggah ${h} hari`, `Unggahan terakhir ${tglPendek(u)} — unggah PDF Accurate terbaru`, '/permintaan-barang'); }
  });
  await coba(async () => {
    const n = await qNilai('SELECT COUNT(*)::int FROM riwayat_perbaikan WHERE ada_berkas_dokumen = 0 AND tanggal_mulai < CURRENT_DATE - 14 AND tanggal_mulai >= CURRENT_DATE - 120');
    if (n > 0) tambah(1, 'fa-folder-open', `${n} kerusakan belum ada berkas > 14 hari`, 'Centang bila berkas sudah datang (120 hari terakhir)', `/laporan?berkas=belum&bulan=${String(bulan).padStart(2, '0')}&tahun=${tahun}`);
  });
  await coba(async () => {
    const r = await q(`SELECT k1.nama_karyawan a, k2.nama_karyawan b, k1.departemen d,
                              GREATEST(c1.tanggal_mulai, c2.tanggal_mulai) mulai, LEAST(c1.tanggal_selesai, c2.tanggal_selesai) selesai
                         FROM permohonan_cuti c1
                         JOIN permohonan_cuti c2 ON c1.id_cuti < c2.id_cuti AND c1.id_karyawan <> c2.id_karyawan
                              AND c1.tanggal_mulai <= c2.tanggal_selesai AND c2.tanggal_mulai <= c1.tanggal_selesai
                         JOIN karyawan_mpi k1 ON k1.id_karyawan = c1.id_karyawan
                         JOIN karyawan_mpi k2 ON k2.id_karyawan = c2.id_karyawan AND k2.departemen = k1.departemen
                        WHERE c1.tanggal_selesai >= CURRENT_DATE AND c2.tanggal_selesai >= CURRENT_DATE LIMIT 3`);
    for (const x of r) tambah(2, 'fa-people-arrows', `Cuti bentrok: ${x.a} & ${x.b}`, `${x.d} · ${tglPendek(x.mulai).slice(0, 5)} – ${tglPendek(x.selesai).slice(0, 5)}`, '/surat-cuti');
  });
  return p.sort((a, b) => b.lvl - a.lvl);
}
