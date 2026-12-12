// Pencarian global Ctrl+K (pengganti api-cari.php)
import { NextResponse } from 'next/server';
import { ambilSesi } from '@/lib/auth';
import { q } from '@/lib/db';
import { lineBaku, tglPendek } from '@/lib/format';

const MENU = [['Dashboard Utama', '/dashboard-utama', 'fa-house'], ['Tampilan Awal & Grafik Kerusakan', '/kerusakan', 'fa-chart-pie'], ['Riwayat Permesinan', '/riwayat-mesin', 'fa-industry'],
  ['Laporan Kerusakan Mesin', '/laporan', 'fa-file-lines'], ['Downtime', '/downtime', 'fa-stopwatch'], ['KPI MTTR / MTBF / Pareto', '/kpi-kerusakan', 'fa-gauge-high'],
  ['Unggah & Gabungkan PDF', '/permintaan-barang', 'fa-file-import'], ['Rekapan Permintaan & Beli Barang', '/permintaan-barang?tab=rekapan', 'fa-table-list'],
  ['Laporan Pekerjaan Workshop', '/laporan-workshop', 'fa-screwdriver-wrench'], ['BAST Tooling', '/bast-tooling', 'fa-file-signature'],
  ['Data Karyawan', '/data-karyawan', 'fa-users'], ['Formulir Permohonan Cuti', '/surat-cuti', 'fa-calendar-check'], ['Surat Jalan Cuti', '/surat-jalan-cuti', 'fa-plane-departure'],
  ['Surat Ijin Keluar / Pulang (Karyawan & Magang)', '/surat-ijin-keluar', 'fa-person-walking-arrow-right'], ['Surat Keterlambatan', '/surat-keterlambatan', 'fa-clock'],
  ['Monitoring Sparepart', '/monitoring-sparepart', 'fa-microchip'], ['Log Aktivitas', '/log-aktivitas', 'fa-clock-rotate-left'], ['Riwayat Perubahan Data', '/riwayat-perubahan', 'fa-pen-ruler'],
  ['Tempat Sampah', '/tempat-sampah', 'fa-trash-can-arrow-up'], ['Cadangan Data (Backup)', '/cadangan-data', 'fa-database'], ['Hari Libur (Tanggal Merah)', '/hari-libur', 'fa-calendar-xmark'], ['Ganti Password', '/ganti-password', 'fa-key']];

export async function GET(req) {
  if (!(await ambilSesi())) return NextResponse.json({ hasil: [] }, { status: 401 });
  const kata = (req.nextUrl.searchParams.get('q') || '').trim();
  if (kata.length < 2) return NextResponse.json({ hasil: [] });
  const like = '%' + kata.replace(/[\\%_]/g, (c) => '\\' + c) + '%';
  let h = [];
  const tambah = (grup, ikon, judul, ket, url) => h.push({ grup, ikon, judul, ket, url });
  const kecil = kata.toLowerCase();
  for (const m of MENU) if (m[0].toLowerCase().includes(kecil)) tambah('Menu', m[2], m[0], 'Buka halaman', m[1]);
  h = h.slice(0, 5);
  const ambil = async (sql, fn) => { try { (await q(sql, [like])).forEach(fn); } catch { /* lewati */ } };
  const blnThn = (t) => `bulan=${String(t).slice(5, 7)}&tahun=${String(t).slice(0, 4)}`;

  await ambil("SELECT id_mesin, nama_unit, lokasi_line FROM mesin WHERE COALESCE(jenis,'MESIN')='MESIN' AND (nama_unit ILIKE $1 OR type_mesin ILIKE $1) ORDER BY nama_unit LIMIT 6",
    (r) => tambah('Mesin', 'fa-gear', r.nama_unit, lineBaku(r.lokasi_line) + ' · buka riwayat mesin', '/riwayat-mesin?jenis=semua&id=' + r.id_mesin));
  await ambil("SELECT nama_sparepart, spesifikasi, (tanggal_expired - CURRENT_DATE) sisa FROM monitoring_sparepart WHERE status_pakai = 'Aktif' AND (nama_sparepart ILIKE $1 OR spesifikasi ILIKE $1) ORDER BY tanggal_expired LIMIT 6",
    (r) => tambah('Sparepart', 'fa-microchip', r.nama_sparepart, ((r.spesifikasi && r.spesifikasi !== '-' ? r.spesifikasi + ' · ' : '') + (r.sisa < 0 ? 'lewat ' + Math.abs(r.sisa) + ' hari' : 'sisa ' + r.sisa + ' hari')).trim(), '/monitoring-sparepart?q=' + encodeURIComponent(kata)));
  await ambil('SELECT nama_karyawan, nama_pendek, jabatan FROM karyawan_mpi WHERE nama_karyawan ILIKE $1 OR nama_pendek ILIKE $1 OR nik ILIKE $1 ORDER BY nama_karyawan LIMIT 4',
    (r) => tambah('Karyawan', 'fa-user', r.nama_karyawan, ((r.nama_pendek ? `"${r.nama_pendek}" · ` : '') + r.jabatan).trim(), '/data-karyawan'));
  await ambil('SELECT d.no_pr, d.jenis, d.tanggal, b.kode_barang, b.nama_barang FROM pr_barang b JOIN pr_dokumen d ON d.id_pr = b.id_pr WHERE d.no_pr ILIKE $1 OR b.kode_barang ILIKE $1 OR b.nama_barang ILIKE $1 OR b.proyek ILIKE $1 ORDER BY d.tanggal DESC LIMIT 6',
    (r) => tambah('Permintaan Barang', 'fa-cart-flatbed', r.nama_barang, `${r.no_pr} · ${r.kode_barang} · ${tglPendek(r.tanggal)} · ${r.jenis === 'BELI' ? 'Beli' : 'Kirim'}`, `/permintaan-barang?tab=rekapan&${blnThn(r.tanggal)}&cari=${encodeURIComponent(kata)}`));
  await ambil('SELECT r.tanggal_mulai, r.trouble, r.status, m.nama_unit FROM riwayat_perbaikan r JOIN mesin m ON m.id_mesin = r.id_mesin WHERE r.trouble ILIKE $1 OR r.action ILIKE $1 OR m.nama_unit ILIKE $1 OR r.technician ILIKE $1 ORDER BY r.tanggal_mulai DESC LIMIT 6',
    (r) => tambah('Kerusakan', 'fa-wrench', r.nama_unit + (String(r.trouble || '').trim() ? ' — ' + r.trouble : ''), `${tglPendek(r.tanggal_mulai)} · ${r.status ?? ''}`, '/laporan?' + blnThn(r.tanggal_mulai)));
  return NextResponse.json({ hasil: h });
}
