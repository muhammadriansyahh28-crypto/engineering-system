// CETAK SURAT JALAN CUTI (terjemahan cetak-surat-jalan-cuti.php) — GET ?id= atau POST ?preview=1
import { htmlRes, bacaPost, alihkan } from '@/lib/php';
import { sesiAdmin } from '@/lib/fungsi';
import { modeCetak, olahCetak } from '@/lib/pratinjau';
import { dSjcDariId, dSjcDariPost, htmlCetakSJC } from '@/lib/cetak-cuti';

export const dynamic = 'force-dynamic';
export async function GET(req) { return proses(req); }
export async function POST(req) { return proses(req); }

async function proses(req) {
  if (!(await sesiAdmin())) return alihkan(req, '/login');
  const mode = modeCetak(req);
  let d;
  if (mode.pratinjau) {
    const { post } = await bacaPost(req);
    if ((post.cetak_surat_jalan ?? 'ya') !== 'ya') return htmlRes('<div style="font:14px Arial;padding:40px;text-align:center;color:#64748b">Surat Jalan Cuti tidak dicetak (pilihan: Tidak, Form Saja).</div>');
    d = await dSjcDariPost(post);
  } else {
    const id = new URL(req.url).searchParams.get('id');
    if (!id) return htmlRes('ID Surat Jalan Cuti tidak ditemukan.', 404);
    d = await dSjcDariId(parseInt(id, 10) || 0);
    if (!d) return htmlRes('Data Surat Jalan Cuti tidak ditemukan.', 404);
  }
  return htmlRes(olahCetak(await htmlCetakSJC(d), mode));
}
