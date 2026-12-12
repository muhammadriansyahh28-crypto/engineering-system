// Fungsi bersama Rekap Permintaan Barang (PR)
import { qp } from './db';
import { sekarangWita } from './format';
import { nf } from './php';

export function filterPR(sp) {
  const now = sekarangWita();
  let bulan = String(sp.get('bulan') ?? '').replace(/\D/g, '') || String(now.bulan);
  bulan = bulan.padStart(2, '0');
  if (!(+bulan >= 1 && +bulan <= 12)) bulan = String(now.bulan).padStart(2, '0');
  const tahun = String(sp.get('tahun') ?? '').replace(/\D/g, '') || String(now.tahun);
  const jenis = ['KIRIM', 'BELI'].includes(sp.get('jenis')) ? sp.get('jenis') : '';
  const cari = String(sp.get('cari') ?? '').trim();
  return { bulan, tahun, jenis, cari };
}

export async function ambilBarisPR({ bulan, tahun, jenis, cari }) {
  let sql = `SELECT d.id_pr, d.no_pr, d.jenis, d.tanggal, d.tgl_disetujui, d.catatan,
                    b.id_item, b.urut, b.kode_barang, b.nama_barang, b.keterangan, b.qty, b.satuan, b.proyek, b.user_peminta
             FROM pr_dokumen d JOIN pr_barang b ON b.id_pr = d.id_pr
             WHERE EXTRACT(YEAR FROM d.tanggal) = ? AND EXTRACT(MONTH FROM d.tanggal) = ?`;
  const p = [+tahun, +bulan];
  if (jenis) { sql += ' AND d.jenis = ?'; p.push(jenis); }
  if (cari) {
    sql += ' AND (d.no_pr ILIKE ? OR b.kode_barang ILIKE ? OR b.nama_barang ILIKE ? OR b.proyek ILIKE ? OR b.user_peminta ILIKE ?)';
    for (let i = 0; i < 5; i++) p.push(`%${cari}%`);
  }
  sql += ' ORDER BY d.tanggal ASC, d.no_pr ASC, b.urut ASC';
  const rows = await qp(sql, p);
  for (const r of rows) r.tanggal = String(r.tanggal).slice(0, 10);
  return rows;
}

export function hitungSpan(baris) {
  const spanTgl = {}, spanPr = {};
  for (const r of baris) { spanTgl[r.tanggal] = (spanTgl[r.tanggal] ?? 0) + 1; spanPr[r.id_pr] = (spanPr[r.id_pr] ?? 0) + 1; }
  return { spanTgl, spanPr };
}
export const jumlahJenis = (baris, j) => new Set(baris.filter((r) => r.jenis === j).map((r) => r.id_pr)).size;
export function fQty(q) { q = parseFloat(q) || 0; return Math.floor(q) === q ? nf(q, 0, ',', '.') : nf(q, 2, ',', '.'); }
