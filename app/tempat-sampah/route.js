// TEMPAT SAMPAH (terjemahan tempat-sampah.php) — data terhapus disimpan 30 hari
import { qp } from '@/lib/db';
import { htmlRes, alihkan, bacaPost } from '@/lib/php';
import { sidebarLengkap, selesaikan } from '@/lib/kerangka';
import { sesiAdmin } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { NAMA_TABEL, arsipPulihkan, arsipBersih } from '@/lib/arsip';
import { tplTempatSampah } from '@/lib/hal/tpl-tempat-sampah';

export const dynamic = 'force-dynamic';
export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }
const MODUL = { modul: 'Tempat Sampah', halaman: 'tempat-sampah' };

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  let pesan = '', galat = '';
  if (isPost) {
    const { post } = await bacaPost(req);
    if (post.pulihkan !== undefined) {
      const id = parseInt(post.pulihkan, 10) || 0;
      const [ok, m] = await arsipPulihkan(id);
      if (ok) { await catatLog(sesi, { aksi: 'PULIHKAN', keterangan: 'Memulihkan dari Tempat Sampah #' + id, ...MODUL }); pesan = m; } else galat = m;
    } else if (post.hapus_permanen !== undefined) {
      await qp('DELETE FROM tempat_sampah WHERE id_arsip = ?', [parseInt(post.hapus_permanen, 10) || 0]);
      pesan = 'Dihapus permanen dari Tempat Sampah.';
    } else if (post.kosongkan_lama !== undefined) {
      await arsipBersih(30); pesan = 'Isi yang lebih dari 30 hari sudah dibersihkan.';
    }
  }
  await arsipBersih(30);
  const fTabel = new URL(req.url).searchParams.get('tabel') ?? '';
  let sql = 'SELECT * FROM tempat_sampah WHERE dipulihkan = 0'; const p = [];
  if (fTabel) { sql += ' AND tabel = ?'; p.push(fTabel); }
  const daftar = await qp(sql + ' ORDER BY dihapus_pada DESC LIMIT 500', p);
  const jenis = (await qp('SELECT DISTINCT tabel FROM tempat_sampah WHERE dipulihkan = 0')).map((r) => r.tabel);
  const html = await tplTempatSampah({ sesi, sidebarHtml: () => sidebarLengkap(req), judulHalaman: 'Tempat Sampah', ada: true, pesan, galat, fTabel, daftar, nama: NAMA_TABEL, jenis });
  return htmlRes(selesaikan(html, sesi));
}
