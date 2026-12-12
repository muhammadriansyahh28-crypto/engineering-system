// EDIT BAST TOOLING (terjemahan edit-bast.php)
import { qp, qp1 } from '@/lib/db';
import { bacaPost, htmlRes, alihkan } from '@/lib/php';
import { sidebarLengkap, selesaikan } from '@/lib/kerangka';
import { sesiAdmin, updateTercatat } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { nomorSurat, simpanAnakBast, nilaiUtamaBast } from '@/lib/bast';
import { tplEditBast } from '@/lib/hal/tpl-edit-bast';

export const dynamic = 'force-dynamic';
export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const sid = new URL(req.url).searchParams.get('id');
  if (!sid) return alihkan(req, '/bast-tooling');
  const id = parseInt(sid, 10) || 0;
  const surat = await qp1('SELECT * FROM bast_tooling WHERE id_bast = ?', [id]);
  if (!surat) return alihkan(req, '/bast-tooling');

  if (isPost) {
    const { post } = await bacaPost(req);
    const u = nilaiUtamaBast(post);
    await updateTercatat(sesi, 'bast_tooling', 'id_bast', id, `UPDATE bast_tooling SET nomor_surat = ?, tanggal_surat = ?, pihak1_nama = ?, pihak1_divisi = ?, pihak1_jabatan = ?, area_pabrik = ?,
        pihak2_nama = ?, pihak2_divisi = ?, pihak2_jabatan = ?, diketahui_1_nama = ?, diketahui_1_jabatan = ?, diketahui_2_nama = '', diketahui_2_jabatan = '', ttd_penerima_singkat = ? WHERE id_bast = ?`,
      [nomorSurat(surat.nomor_urut, post.tanggal_surat), post.tanggal_surat, u.pihak1_nama, u.pihak1_divisi, u.pihak1_jabatan, u.area_pabrik, u.pihak2_nama, u.pihak2_divisi, u.pihak2_jabatan,
        u.diketahui_1_nama, u.diketahui_1_jabatan, u.ttd_penerima_singkat, id]);
    await qp('DELETE FROM bast_tooling_penerima WHERE id_bast = ?', [id]);
    await qp('DELETE FROM bast_tooling_detail WHERE id_bast = ?', [id]);
    await simpanAnakBast(id, post);
    await catatLog(sesi, { aksi: 'UBAH', keterangan: `Edit BAST: ${surat.nomor_surat}`, idData: id, modul: 'BAST Tooling', halaman: 'edit-bast' });
    return alihkan(req, '/bast-tooling');
  }
  let penerimaList = await qp('SELECT * FROM bast_tooling_penerima WHERE id_bast = ? ORDER BY id_penerima ASC', [id]);
  if (!penerimaList.length) penerimaList = [{ nama_penerima: surat.pihak2_nama, divisi_penerima: surat.pihak2_divisi, jabatan_penerima: surat.pihak2_jabatan, ttd_singkat: surat.ttd_penerima_singkat }];
  let barangExisting = await qp('SELECT * FROM bast_tooling_detail WHERE id_bast = ? ORDER BY id_detail ASC', [id]);
  if (!barangExisting.length) barangExisting = [{ nama_barang: '', qty: '1 SET', keterangan: '' }];
  return htmlRes(selesaikan(await tplEditBast({ sesi, sidebarHtml: () => sidebarLengkap(req), surat, penerimaList, barangExisting, id }), sesi));
}
