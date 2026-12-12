// DASHBOARD WORKSHOP (terjemahan dashboard-workshop.php)
import { qp } from '@/lib/db';
import { htmlRes, alihkan, BULAN_NAMA } from '@/lib/php';
import { sidebarLengkap, selesaikan } from '@/lib/kerangka';
import { sesiAdmin } from '@/lib/fungsi';
import { sekarangWita } from '@/lib/format';
import { ambilWorkshopBulan } from '@/lib/workshop';
import { tplDashWorkshop } from '@/lib/hal/tpl-dash-workshop';

export const dynamic = 'force-dynamic';
export async function GET(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const sp = new URL(req.url).searchParams, now = sekarangWita();
  const filter_bulan = sp.has('bulan') ? String(sp.get('bulan')).padStart(2, '0') : String(now.bulan).padStart(2, '0');
  let filter_tahun = sp.has('tahun') ? String(sp.get('tahun')) : String(now.tahun);
  let daftarTahun = (await qp('SELECT DISTINCT EXTRACT(YEAR FROM tanggal)::int AS thn FROM laporan_workshop WHERE tanggal IS NOT NULL ORDER BY thn DESC')).map((r) => String(r.thn));
  if (!daftarTahun.length) daftarTahun = [String(now.tahun)];
  if (!sp.has('tahun') && !daftarTahun.includes(filter_tahun)) filter_tahun = daftarTahun[0];
  const dataWorkshop = await ambilWorkshopBulan(filter_bulan, filter_tahun);
  let totalJamBulanIni = 0; const rekapKodeS = {};
  for (const r of dataWorkshop) {
    totalJamBulanIni += parseInt(r.waktu_progres, 10) || 0;
    let kode = String(r.kode_pekerjaan ?? '').trim().toUpperCase(); if (!kode) kode = 'ITEM_' + r.id_workshop;
    rekapKodeS[kode] = { kode, jenis: r.jenis_pekerjaan, target: +r.target_jam || 0, akumulasi: +r.akumulasi_jam || 0, status: String(r.keterangan ?? '').trim(), teknisi: r.teknisi ?? '-', tgl_update: r.tanggal };
  }
  let totalSelesai = 0, totalProses = 0; const daftarProses = [], chartLabelsKode = [], chartDataTarget = [], chartDataRealisasi = [];
  for (const it of Object.values(rekapKodeS)) {
    if (it.status.toLowerCase() === 'selesai') totalSelesai++; else { totalProses++; daftarProses.push(it); }
    chartLabelsKode.push(it.kode); chartDataTarget.push(it.target); chartDataRealisasi.push(it.akumulasi);
  }
  const html = await tplDashWorkshop({ sesi, sidebarHtml: () => sidebarLengkap(req), arr_bulan: BULAN_NAMA, filter_bulan, filter_tahun, daftarTahun, dataWorkshop, totalJamBulanIni, rekapKodeS,
    totalPekerjaan: Object.keys(rekapKodeS).length, totalSelesai, totalProses, daftarProses, chartLabelsKode, chartDataTarget, chartDataRealisasi, labelBulanText: BULAN_NAMA[filter_bulan] ?? '' });
  return htmlRes(selesaikan(html, sesi));
}
