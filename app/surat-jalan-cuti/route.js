// SURAT JALAN CUTI (terjemahan surat-jalan-cuti.php)
import { q, qp, qp1 } from '@/lib/db';
import { bacaPost, htmlRes, alihkan } from '@/lib/php';
import { sidebarLengkap, selesaikan } from '@/lib/kerangka';
import { sesiAdmin, arsipHapus, updateTercatat } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { tplSuratJalanCuti } from '@/lib/hal/tpl-surat-jalan-cuti';

export const dynamic = 'force-dynamic';
const MODUL = { modul: 'Surat Jalan Cuti', halaman: 'surat-jalan-cuti' };
export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const g = Object.fromEntries(new URL(req.url).searchParams);
  const { post } = isPost ? await bacaPost(req) : { post: {} };

  if (isPost && g.hapus && g.id && post.konfirmasi_hapus) {
    const id = parseInt(g.id, 10);
    await arsipHapus(sesi, 'surat_jalan_cuti', 'id_sjc', id);
    await qp('DELETE FROM surat_jalan_cuti WHERE id_sjc = ?', [id]);
    await catatLog(sesi, { aksi: 'HAPUS', keterangan: 'Hapus surat jalan cuti', idData: id, ...MODUL });
    return alihkan(req, '/surat-jalan-cuti');
  }
  const editData = g.edit ? await qp1('SELECT * FROM surat_jalan_cuti WHERE id_sjc = ?', [parseInt(g.edit, 10) || 0]) : null;

  if (isPost) {
    const editId = parseInt(post.edit_id || 0, 10);
    const t = (k, d = '') => String(post[k] ?? d).trim();
    const nilai = [parseInt(post.id_karyawan || 0, 10), post.tanggal_surat, post.tanggal_mulai, post.tanggal_selesai, post.tanggal_kembali];
    if (editId > 0) {
      await updateTercatat(sesi, 'surat_jalan_cuti', 'id_sjc', editId, 'UPDATE surat_jalan_cuti SET id_karyawan = ?, tanggal_surat = ?, tanggal_mulai = ?, tanggal_selesai = ?, tanggal_kembali = ?, tujuan_cuti = ?, kabid_nama = ?, hrd_nama = ? WHERE id_sjc = ?',
        [...nilai, t('tujuan_cuti'), t('kabid_nama', 'Khoirul Witoyo'), t('hrd_nama'), editId]);
      await catatLog(sesi, { aksi: 'UBAH', keterangan: 'Edit surat jalan cuti', idData: editId, ...MODUL });
      return alihkan(req, `/cetak-surat-jalan-cuti?id=${editId}`);
    }
    const r = await qp1('INSERT INTO surat_jalan_cuti (id_karyawan, tanggal_surat, tanggal_mulai, tanggal_selesai, tanggal_kembali, tujuan_cuti, kabid_nama, hrd_nama) VALUES (?,?,?,?,?,?,?,?) RETURNING id_sjc',
      [...nilai, t('tujuan_cuti') !== '' ? t('tujuan_cuti') : '-', t('kabid_nama', 'Khoirul Witoyo'), t('hrd_nama')]);
    await catatLog(sesi, { aksi: 'TAMBAH', keterangan: 'Surat jalan cuti baru', idData: r.id_sjc, ...MODUL });
    return alihkan(req, `/cetak-surat-jalan-cuti?id=${r.id_sjc}`);
  }

  const karyawanList = await qp("SELECT * FROM karyawan_mpi WHERE status_aktif = 'Aktif' OR id_karyawan = ? ORDER BY nama_karyawan ASC", [parseInt(editData?.id_karyawan ?? 0, 10)]);
  const riwayat = await q('SELECT s.*, k.nama_karyawan, k.nik, k.jabatan, k.departemen FROM surat_jalan_cuti s JOIN karyawan_mpi k ON s.id_karyawan = k.id_karyawan ORDER BY s.id_sjc DESC');
  return htmlRes(selesaikan(await tplSuratJalanCuti({ sesi, sidebarHtml: () => sidebarLengkap(req), editData, karyawanList, riwayat }), sesi));
}
