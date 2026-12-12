// CETAK BAST TOOLING (terjemahan cetak-bast.php) — GET ?id= atau POST ?preview=1
import { qp, qp1 } from '@/lib/db';
import { htmlRes, bacaPost, alihkan } from '@/lib/php';
import { sesiAdmin } from '@/lib/fungsi';
import { modeCetak, olahCetak } from '@/lib/pratinjau';
import { sekarangWita } from '@/lib/format';
import { nomorSurat, terbilang } from '@/lib/bast';
import { tplCetakBast } from '@/lib/hal/tpl-cetak-bast';

export const dynamic = 'force-dynamic';
export async function GET(req) { return proses(req); }
export async function POST(req) { return proses(req); }
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

async function proses(req) {
  if (!(await sesiAdmin())) return alihkan(req, '/login');
  const mode = modeCetak(req);
  let surat, penerimaList, items, id = 0;
  if (mode.pratinjau) {
    const P = (await bacaPost(req)).post;
    const tgl = P.tanggal_surat || sekarangWita().tanggal;
    const arr = (k) => [].concat(P[k] ?? []);
    const pn = arr('pihak2_nama'), pd = arr('pihak2_divisi'), pj = arr('pihak2_jabatan'), pt = arr('ttd_penerima_singkat');
    penerimaList = [];
    pn.forEach((n, i) => { n = String(n).trim(); if (n !== '') penerimaList.push({ nama_penerima: n, divisi_penerima: String(pd[i] ?? '').trim(), jabatan_penerima: String(pj[i] ?? '').trim(), ttd_singkat: String(pt[i] ?? '').trim() || n }); });
    if (!penerimaList.length) penerimaList = [{ nama_penerima: '..................', divisi_penerima: '', jabatan_penerima: '', ttd_singkat: '..................' }];
    const t = (k) => String(P[k] ?? '').trim();
    surat = { nomor_surat: nomorSurat(parseInt(P.nomor_urut || 1, 10) || 1, tgl), tanggal_surat: tgl, pihak1_nama: t('pihak1_nama'), pihak1_divisi: t('pihak1_divisi'), pihak1_jabatan: t('pihak1_jabatan'),
      area_pabrik: t('area_pabrik'), pihak2_nama: penerimaList[0].nama_penerima, pihak2_divisi: penerimaList[0].divisi_penerima, pihak2_jabatan: penerimaList[0].jabatan_penerima,
      ttd_penerima_singkat: penerimaList[0].ttd_singkat, diketahui_1_nama: t('diketahui_1_nama'), diketahui_1_jabatan: t('diketahui_1_jabatan') };
    const nb = arr('nama_barang'), qb = arr('qty'), kb = arr('keterangan_barang');
    items = []; nb.forEach((n, i) => { if (String(n).trim() !== '') items.push({ nama_barang: String(n).trim(), qty: String(qb[i] ?? '').trim(), keterangan: String(kb[i] ?? '').trim() }); });
  } else {
    const sid = new URL(req.url).searchParams.get('id');
    if (!sid) return htmlRes('ID Surat tidak ditemukan.', 404);
    id = parseInt(sid, 10) || 0;
    surat = await qp1('SELECT * FROM bast_tooling WHERE id_bast = ?', [id]);
    if (!surat) return htmlRes('Data Berita Acara tidak ditemukan.', 404);
    penerimaList = await qp('SELECT * FROM bast_tooling_penerima WHERE id_bast = ? ORDER BY id_penerima ASC', [id]);
    if (!penerimaList.length) penerimaList = [{ nama_penerima: surat.pihak2_nama, divisi_penerima: surat.pihak2_divisi, jabatan_penerima: surat.pihak2_jabatan, ttd_singkat: surat.ttd_penerima_singkat || surat.pihak2_nama }];
    items = await qp('SELECT * FROM bast_tooling_detail WHERE id_bast = ? ORDER BY id_detail ASC', [id]);
  }
  const [y, m, d] = String(surat.tanggal_surat).slice(0, 10).split('-').map(Number);
  const html = await tplCetakBast({
    surat, penerimaList, items, id, namaHari: HARI[new Date(Date.UTC(y, m - 1, d)).getUTCDay()], namaBulan: BULAN[m],
    tglTerbilang: terbilang(d), tahunTerbilang: terbilang(y), tglFormatAngka: `${String(d).padStart(2, '0')}-${String(m).padStart(2, '0')}-${y}`, tglBawah: `${d} ${BULAN[m]} ${y}`,
  });
  return htmlRes(olahCetak(html, mode));
}
