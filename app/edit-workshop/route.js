// EDIT CATATAN WORKSHOP (terjemahan edit-workshop.php)
import { qp, qp1 } from '@/lib/db';
import { bacaPost, htmlRes, alihkan } from '@/lib/php';
import { sidebarLengkap, selesaikan } from '@/lib/kerangka';
import { sesiAdmin, updateTercatat } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { sinkronisasiBulanWorkshop } from '@/lib/workshop';
import { tplEditWorkshop } from '@/lib/hal/tpl-edit-workshop';

export const dynamic = 'force-dynamic';
export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const sid = new URL(req.url).searchParams.get('id');
  if (!sid) return alihkan(req, '/laporan-workshop');
  const id = parseInt(sid, 10) || 0;
  const data = await qp1('SELECT *, tanggal::text AS tanggal FROM laporan_workshop WHERE id_workshop = ?', [id]);
  if (!data) return alihkan(req, '/laporan-workshop');
  if (isPost) {
    const { post } = await bacaPost(req);
    const kodeLama = String(data.kode_pekerjaan).trim().toUpperCase(), [yl, ml] = data.tanggal.split('-');
    const kode = String(post.kode_pekerjaan ?? '').trim().toUpperCase(), [y, m] = String(post.tanggal).split('-');
    await updateTercatat(sesi, 'laporan_workshop', 'id_workshop', id, 'UPDATE laporan_workshop SET tanggal = ?, kode_pekerjaan = ?, jenis_pekerjaan = ?, target_jam = ?, waktu_progres = ?, uraian_pekerjaan = ?, teknisi = ? WHERE id_workshop = ?',
      [post.tanggal, kode, post.jenis_pekerjaan ?? '', parseInt(post.target_jam, 10) || 0, parseInt(post.waktu_progres, 10) || 0, post.uraian_pekerjaan ?? '', post.teknisi ?? '', id]);
    await sinkronisasiBulanWorkshop(ml, yl, kodeLama);
    if (kode !== kodeLama || m !== ml || y !== yl) await sinkronisasiBulanWorkshop(m, y, kode);
    await catatLog(sesi, { aksi: 'UBAH', keterangan: `Edit workshop [${kode}]`, idData: id, modul: 'Workshop', halaman: 'edit-workshop' });
    return alihkan(req, `/laporan-workshop?bulan=${m}&tahun=${y}`);
  }
  return htmlRes(selesaikan(await tplEditWorkshop({ sesi, sidebarHtml: () => sidebarLengkap(req), data, id }), sesi));
}
