// SURAT KETERLAMBATAN MASUK KERJA (terjemahan surat-keterlambatan.php)
import { q, qp, qp1 } from '@/lib/db';
import { bacaPost, htmlRes, alihkan } from '@/lib/php';
import { sidebarLengkap, selesaikan } from '@/lib/kerangka';
import { sesiAdmin, arsipHapus, updateTercatat, aliasTelat } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { tplSuratTelat } from '@/lib/hal/tpl-surat-telat';

export const dynamic = 'force-dynamic';
const MODUL = { modul: 'Surat Keterlambatan', halaman: 'surat-keterlambatan' };
const PK = 'id_telat';
const COLS = ['id_telat', 'id_karyawan', 'tanggal_telat', 'jam_tiba', 'alasan_telat', 'nama_satpam', 'keputusan_masuk', 'adm_kantor', 'ka_pabrik'];
export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const g = Object.fromEntries(new URL(req.url).searchParams);
  const { post } = isPost ? await bacaPost(req) : { post: {} };

  if (isPost && g.hapus && g.id && post.konfirmasi_hapus) {
    const id = parseInt(g.id, 10);
    await arsipHapus(sesi, 'surat_keterlambatan', PK, id);
    await qp('DELETE FROM surat_keterlambatan WHERE id_telat = ?', [id]);
    await catatLog(sesi, { aksi: 'HAPUS', keterangan: 'Hapus surat keterlambatan', idData: id, ...MODUL });
    return alihkan(req, '/surat-keterlambatan');
  }
  const editData = g.edit ? aliasTelat(await qp1('SELECT * FROM surat_keterlambatan WHERE id_telat = ?', [parseInt(g.edit, 10) || 0])) : null;

  if (isPost) {
    const editId = parseInt(post.edit_id || 0, 10);
    const tgl = /^\d{4}-\d{2}-\d{2}$/.test(post.tanggal_terlambat || '') ? post.tanggal_terlambat : null;
    const status = String(post.status_persetujuan ?? '').trim();
    const nilai = [parseInt(post.id_karyawan || 0, 10), tgl, String(post.jam_masuk ?? '').trim(), String(post.alasan ?? '').trim(), String(post.nama_satpam ?? '').trim(), status === '' ? 'Disetujui Masuk Kerja' : status];
    if (editId > 0) {
      await updateTercatat(sesi, 'surat_keterlambatan', PK, editId, 'UPDATE surat_keterlambatan SET id_karyawan = ?, tanggal_telat = ?, jam_tiba = ?, alasan_telat = ?, nama_satpam = ?, keputusan_masuk = ? WHERE id_telat = ?', [...nilai, editId]);
      await catatLog(sesi, { aksi: 'UBAH', keterangan: 'Edit surat keterlambatan', idData: editId, ...MODUL });
      return alihkan(req, `/cetak-keterlambatan?id=${editId}`);
    }
    const r = await qp1('INSERT INTO surat_keterlambatan (id_karyawan, tanggal_telat, jam_tiba, alasan_telat, nama_satpam, keputusan_masuk) VALUES (?,?,?,?,?,?) RETURNING id_telat', nilai);
    await catatLog(sesi, { aksi: 'TAMBAH', keterangan: 'Surat keterlambatan baru', idData: r.id_telat, ...MODUL });
    return alihkan(req, `/cetak-keterlambatan?id=${r.id_telat}`);
  }

  const karyawanList = await qp("SELECT * FROM karyawan_mpi WHERE status_aktif = 'Aktif' OR id_karyawan = ? ORDER BY nama_karyawan ASC", [parseInt(editData?.id_karyawan ?? 0, 10) || 0]);
  const riwayat = (await q('SELECT s.*, k.nama_karyawan, k.nik, k.jabatan, k.departemen FROM surat_keterlambatan s JOIN karyawan_mpi k ON s.id_karyawan = k.id_karyawan ORDER BY s.id_telat DESC')).map(aliasTelat);
  return htmlRes(selesaikan(await tplSuratTelat({ sesi, sidebarHtml: () => sidebarLengkap(req), editData, karyawanList, riwayat, pk: PK, cols: COLS }), sesi));
}
