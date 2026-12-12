// CETAK GABUNGAN: FORMULIR CUTI + SURAT JALAN CUTI (terjemahan cetak-gabungan-cuti.php)
import { qp, qp1 } from '@/lib/db';
import { h, htmlRes, alihkan } from '@/lib/php';
import { sesiAdmin } from '@/lib/fungsi';
import { tambahHari } from '@/lib/cuti-hari';
import { rcDariId, htmlCetakCuti, dSjcDariId, htmlCetakSJC, ambilIsiCetak } from '@/lib/cetak-cuti';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  if (!(await sesiAdmin())) return alihkan(req, '/login');
  const sp = new URL(req.url).searchParams;
  const idCuti = parseInt(sp.get('id') ?? sp.get('id_cuti') ?? 0, 10) || 0;
  if (idCuti <= 0) return htmlRes('ID Permohonan Cuti tidak ditemukan.', 404);
  const d = await qp1(`SELECT c.*, k.nik, k.nama_karyawan, k.tmk, k.jabatan, k.departemen, k.no_wa, k.email, k.alamat AS alamat_karyawan
                         FROM permohonan_cuti c JOIN karyawan_mpi k ON c.id_karyawan = k.id_karyawan WHERE c.id_cuti = ?`, [idCuti]);
  if (!d) return htmlRes('Data permohonan cuti tidak ditemukan.', 404);

  // 1. Cari Surat Jalan Cuti yang terhubung
  let idSj = parseInt(sp.get('id_sj') || 0, 10) || 0, sj = null;
  if (idSj > 0) sj = await qp1('SELECT * FROM surat_jalan_cuti WHERE id_sjc = ? LIMIT 1', [idSj]);
  if (!sj) sj = await qp1('SELECT * FROM surat_jalan_cuti WHERE id_cuti = ? ORDER BY id_sjc DESC LIMIT 1', [idCuti]);
  if (!sj) sj = await qp1('SELECT * FROM surat_jalan_cuti WHERE id_karyawan = ? AND tanggal_mulai = ? ORDER BY id_sjc DESC LIMIT 1', [d.id_karyawan, d.tanggal_mulai]);
  // 2. Belum ada? buat otomatis
  if (!sj) {
    const r = await qp1('INSERT INTO surat_jalan_cuti (id_cuti, id_karyawan, tanggal_surat, tanggal_mulai, tanggal_selesai, tanggal_kembali, tujuan_cuti, kabid_nama, hrd_nama) VALUES (?,?,?,?,?,?,?,?,?) RETURNING id_sjc',
      [idCuti, d.id_karyawan, d.tanggal_pengajuan, d.tanggal_mulai, d.tanggal_selesai, tambahHari(d.tanggal_selesai, 1), d.tujuan_alamat ? d.tujuan_alamat : d.alamat_karyawan ?? '-', d.kabid_nama ?? 'Khoirul Witoyo', d.hrd_nama ?? '']);
    idSj = Number(r.id_sjc);
  } else idSj = Number(sj.id_sjc);

  // 3. Halaman 1 (Formulir) + Halaman 2 (Surat Jalan 2 rangkap)
  const [styleCuti, bodyCuti] = ambilIsiCetak(await htmlCetakCuti(await rcDariId(idCuti)));
  const dSj = idSj > 0 ? await dSjcDariId(idSj) : null;
  const [styleSj, bodySj] = dSj ? ambilIsiCetak(await htmlCetakSJC(dSj)) : ['', ''];
  return htmlRes(`<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Cetak Form Cuti & Surat Jalan - ${h(d.nama_karyawan)}</title>
    <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
    <style>
        ${styleCuti}
        ${styleSj}
        .page-break-sj { page-break-before: always !important; break-before: page !important; }
        @media print { body { background: #fff !important; } .no-print-bar { display: none !important; } .page-break-sj { page-break-before: always !important; break-before: page !important; } }
    </style>
</head>
<body>
    <div class="no-print-bar">
        <a href="/surat-cuti" class="btn-nav" style="background:#334155; color:#fff;"><i class="fa-solid fa-arrow-left"></i> Kembali</a>
        <span>Cetak Gabungan (2 Lembar: Formulir Cuti + Surat Jalan): <strong>${h(d.nama_karyawan)}</strong></span>
        <button onclick="window.print()" class="btn-nav" style="background:#0284c7; color:#fff;"><i class="fa-solid fa-print"></i> Cetak / PDF (2 Halaman)</button>
    </div>
    <div class="blok-cuti">${bodyCuti}</div>
    ${bodySj ? `<div class="blok-sj page-break-sj">${bodySj}</div>` : ''}
    <script>window.addEventListener('load', function() { setTimeout(function() { window.print(); }, 350); });</script>
</body>
</html>`);
}
