// CETAK / PDF REKAP PERMINTAAN KIRIM & BELI BARANG (terjemahan cetak-permintaan-barang.php)
import { htmlRes, alihkan, BULAN_KAPITAL } from '@/lib/php';
import { sesiAdmin } from '@/lib/fungsi';
import { filterPR, ambilBarisPR, hitungSpan, jumlahJenis, fQty } from '@/lib/pr';
import { tplCetakPR } from '@/lib/hal/tpl-cetak-pr';

export const dynamic = 'force-dynamic';
export async function GET(req) {
  if (!(await sesiAdmin())) return alihkan(req, '/login');
  const f = filterPR(new URL(req.url).searchParams);
  const baris = await ambilBarisPR(f);
  const { spanTgl, spanPr } = hitungSpan(baris);
  const labelJenis = f.jenis === 'KIRIM' ? 'KIRIM BARANG' : f.jenis === 'BELI' ? 'BELI BARANG' : 'KIRIM & BELI BARANG';
  return htmlRes(await tplCetakPR({ arrBulan: BULAN_KAPITAL, ...f, baris, spanTgl, spanPr, jmlKirim: jumlahJenis(baris, 'KIRIM'), jmlBeli: jumlahJenis(baris, 'BELI'), labelJenis, fQty }));
}
