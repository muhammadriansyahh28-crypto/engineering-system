// SURAT IJIN KELUAR / PULANG — KARYAWAN & MAGANG (terjemahan surat-ijin-keluar.php)
import { q, qp, qp1 } from '@/lib/db';
import { bacaPost, htmlRes, alihkan } from '@/lib/php';
import { sidebarLengkap, selesaikan } from '@/lib/kerangka';
import { sesiAdmin, arsipHapus, updateTercatat } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { tplSuratIjin } from '@/lib/hal/tpl-surat-ijin';

export const dynamic = 'force-dynamic';
const MODUL = { modul: 'Surat Ijin Keluar', halaman: 'surat-ijin-keluar' };
const PK = 'id_ijin';
const COLS = ['id_ijin', 'id_karyawan', 'tanggal_ijin', 'jam_keluar', 'transport', 'tujuan', 'keperluan', 'penugasan_oleh', 'hrd_nama', 'kabid_nama', 'nama_satpam', 'jam_selesai', 'pengikut_json', 'jenis_pemohon', 'nama_magang', 'asal_instansi', 'bagian_magang', 'tanggal_selesai'];
const sub = (s, n) => Array.from(String(s ?? '').trim()).slice(0, n).join('');

export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const g = Object.fromEntries(new URL(req.url).searchParams);
  const { post } = isPost ? await bacaPost(req) : { post: {} };

  if (isPost && g.hapus && g.id && post.konfirmasi_hapus) {
    const id = parseInt(g.id, 10);
    await arsipHapus(sesi, 'surat_ijin_keluar', PK, id);
    await qp('DELETE FROM surat_ijin_keluar WHERE id_ijin = ?', [id]);
    await catatLog(sesi, { aksi: 'HAPUS', keterangan: 'Hapus surat ijin keluar', idData: id, ...MODUL });
    return alihkan(req, '/surat-ijin-keluar');
  }
  let editData = null, editPengikut = [];
  if (g.edit) {
    editData = await qp1('SELECT * FROM surat_ijin_keluar WHERE id_ijin = ?', [parseInt(g.edit, 10) || 0]);
    if (editData?.pengikut_json) { try { editPengikut = JSON.parse(editData.pengikut_json) || []; } catch { editPengikut = []; } }
  }

  if (isPost) {
    const editId = parseInt(post.edit_id || 0, 10);
    const magang = post.jenis_pemohon === 'Magang';
    const idKaryawan = magang ? null : parseInt(post.id_karyawan || 0, 10);
    const tglIjin = post.tanggal_ijin;
    const tglSelesai = magang && post.tanggal_selesai && post.tanggal_selesai >= tglIjin ? post.tanggal_selesai : null;
    let ditugaskan = String(post.ditugaskan_oleh ?? '').trim(); if (ditugaskan === '') ditugaskan = '-';
    const pengikut = [];
    for (const pid0 of [].concat(post.pengikut_id ?? [])) {
      const pid = parseInt(pid0, 10);
      if (pid > 0 && (idKaryawan === null || pid !== idKaryawan)) {
        const r = await qp1('SELECT id_karyawan, nik, nama_karyawan, jabatan, departemen FROM karyawan_mpi WHERE id_karyawan = ?', [pid]);
        if (r) pengikut.push(r);
      }
    }
    const nilai = {
      id_karyawan: idKaryawan, jenis_pemohon: magang ? 'Magang' : 'Karyawan', nama_magang: magang ? sub(post.nama_magang, 150) : null, asal_instansi: magang ? sub(post.asal_instansi, 150) : null,
      bagian_magang: magang ? sub(post.bagian_magang, 100) : null, tanggal_selesai: tglSelesai, tanggal_ijin: tglIjin, jam_keluar: String(post.jam_mulai ?? '').trim(), jam_selesai: String(post.jam_selesai ?? '').trim(),
      transport: String(post.transport ?? '').trim(), tujuan: String(post.tujuan ?? '').trim(), keperluan: String(post.keperluan ?? '').trim(), penugasan_oleh: ditugaskan,
      hrd_nama: String(post.hrd_nama ?? '').trim(), kabid_nama: String(post.kabid_nama ?? 'Khoirul Witoyo').trim(), nama_satpam: String(post.satpam_nama ?? '').trim(),
      pengikut_json: pengikut.length ? JSON.stringify(pengikut) : null,
    };
    const k = Object.keys(nilai), v = Object.values(nilai);
    const label = magang ? nilai.nama_magang : (await qp1('SELECT nama_karyawan FROM karyawan_mpi WHERE id_karyawan = ?', [idKaryawan]))?.nama_karyawan ?? '';
    if (editId > 0) {
      await updateTercatat(sesi, 'surat_ijin_keluar', PK, editId, `UPDATE surat_ijin_keluar SET ${k.map((x) => x + ' = ?').join(', ')} WHERE id_ijin = ?`, [...v, editId]);
      await catatLog(sesi, { aksi: 'UBAH', keterangan: `Edit surat ijin keluar: ${label}`, idData: editId, ...MODUL });
      return alihkan(req, `/cetak-ijin-keluar?id=${editId}`);
    }
    const r = await qp1(`INSERT INTO surat_ijin_keluar (${k.join(', ')}) VALUES (${k.map(() => '?').join(', ')}) RETURNING id_ijin`, v);
    await catatLog(sesi, { aksi: 'TAMBAH', keterangan: `Surat ijin keluar baru: ${label}`, idData: r.id_ijin, ...MODUL });
    return alihkan(req, `/cetak-ijin-keluar?id=${r.id_ijin}`);
  }

  const karyawanList = await qp("SELECT * FROM karyawan_mpi WHERE status_aktif = 'Aktif' OR id_karyawan = ? ORDER BY nama_karyawan ASC", [parseInt(editData?.id_karyawan ?? 0, 10) || 0]);
  const riwayat = await q('SELECT s.*, k.nama_karyawan, k.nik, k.jabatan, k.departemen FROM surat_ijin_keluar s LEFT JOIN karyawan_mpi k ON s.id_karyawan = k.id_karyawan ORDER BY s.id_ijin DESC');
  return htmlRes(selesaikan(await tplSuratIjin({ sesi, sidebarHtml: () => sidebarLengkap(req), editData, editPengikut, karyawanList, riwayat, pk: PK, cols: COLS }), sesi));
}
