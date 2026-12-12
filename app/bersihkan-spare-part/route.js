// BERSIHKAN SPARE PART "TIDAK ADA" (terjemahan bersihkan-spare-part.php)
import { q, qNilai } from '@/lib/db';
import { h, bacaPost, htmlRes, alihkan } from '@/lib/php';
import { halaman } from '@/lib/kerangka';
import { htmlHeaderUser } from '@/lib/kerangka';
import { sesiAdmin } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';
const KONDISI = "UPPER(TRIM(spare_part)) IN ('TIDAK ADA', 'TIDAK ADA.', 'TDK ADA', 'NIHIL')";
export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  let pesan = '';
  if (isPost) {
    const { post } = await bacaPost(req);
    if (post.aksi === 'bersihkan') {
      const r = await q(`UPDATE riwayat_perbaikan SET spare_part = '' WHERE ${KONDISI} RETURNING id_perbaikan`);
      await catatLog(sesi, { aksi: 'BERSIHKAN', keterangan: `Spare Part bertulisan 'TIDAK ADA' dikosongkan: ${r.length} laporan`, modul: 'Laporan Kerusakan Mesin', halaman: 'bersihkan-spare-part' });
      pesan = `Selesai: ${r.length} laporan dibersihkan (kolom Spare Part sekarang kosong).`;
    }
  }
  const jumlah = Number(await qNilai(`SELECT COUNT(*) FROM riwayat_perbaikan WHERE ${KONDISI}`));
  const isi = `<header><div><h1 style="margin:0">Bersihkan Spare Part</h1><span style="font-size:12px;color:var(--text-muted)">Kosongkan tulisan "TIDAK ADA" pada laporan kerusakan lama</span></div>${htmlHeaderUser(sesi)}</header>
<div class="content-body"><div class="panel" style="max-width:720px;margin-top:18px;padding:22px">
  ${pesan ? `<div style="background:rgba(16,185,129,.15);border:1px solid #10b981;color:#a7f3d0;padding:10px 14px;border-radius:10px;margin-bottom:14px">${h(pesan)}</div>` : ''}
  <p style="margin-top:0">Laporan lama yang kolom <b>Spare Part</b>-nya bertulisan <b>TIDAK ADA</b>: <b style="font-size:20px">${jumlah}</b> laporan.</p>
  <p style="color:var(--text-muted);font-size:13px">Setelah dibersihkan, kolom itu menjadi kosong (sama seperti Trouble). Disarankan unduh dulu <a href="/cadangan-data">Cadangan Data</a>. Tindakan ini dicatat di Log Aktivitas.</p>
  ${jumlah > 0 ? `<form method="POST" onsubmit="return confirm('Kosongkan Spare Part bertulisan TIDAK ADA pada ${jumlah} laporan?')"><input type="hidden" name="aksi" value="bersihkan">
    <button type="submit" class="btn-action" style="cursor:pointer"><i class="fa-solid fa-broom"></i> Bersihkan ${jumlah} laporan</button></form>` : '<p style="color:#34d399;font-weight:700">Tidak ada yang perlu dibersihkan.</p>'}
</div></div>`;
  return htmlRes(await halaman({ req, sesi, judul: 'Bersihkan Spare Part', head: '<link rel="stylesheet" href="/assets/css/hal/kepala-halaman.css">', isi }));
}
