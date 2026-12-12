// Form input workshop kini berupa pop-up di halaman Laporan Pekerjaan Workshop.
import { alihkan } from '@/lib/php';
export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  return alihkan(req, sp.has('get_aktif') ? '/laporan-workshop?' + sp.toString() : '/laporan-workshop?input=1');
}
