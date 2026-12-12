// CETAK FORMULIR PERMOHONAN CUTI (terjemahan cetak-cuti.php) — GET ?id= atau POST ?preview=1
import { htmlRes, bacaPost, alihkan } from '@/lib/php';
import { sesiAdmin } from '@/lib/fungsi';
import { modeCetak, olahCetak } from '@/lib/pratinjau';
import { rcDariId, rcDariPost, htmlCetakCuti } from '@/lib/cetak-cuti';

export const dynamic = 'force-dynamic';
export async function GET(req) { return proses(req); }
export async function POST(req) { return proses(req); }

async function proses(req) {
  if (!(await sesiAdmin())) return alihkan(req, '/login');
  const mode = modeCetak(req);
  let rc;
  if (mode.pratinjau) rc = await rcDariPost((await bacaPost(req)).post);
  else {
    rc = await rcDariId(parseInt(new URL(req.url).searchParams.get('id') || 0, 10) || 0);
    if (!rc) return htmlRes('Data permohonan cuti tidak ditemukan.', 404);
  }
  return htmlRes(olahCetak(await htmlCetakCuti(rc), mode));
}
