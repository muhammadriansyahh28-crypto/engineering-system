// =====================================================================
// LAPORAN KERUSAKAN MESIN 2 — data ditarik OTOMATIS dari aplikasi Produksi (hanya-baca)
// Tabel & hasil cetak mengikuti halaman "Laporan Kerusakan Mesin" (/laporan).
// Start = saat tim Engineering mulai menangani (handlingAt), bukan saat mesin berhenti.
// =====================================================================
import { h, dmy, BULAN_KAPITAL, htmlRes, alihkan } from '@/lib/php';
import { halaman, kepala } from '@/lib/kerangka';
import { sesiAdmin, kopExcel } from '@/lib/fungsi';
import { sekarangWita } from '@/lib/format';
import { produksiTersambung, downtimeProduksi, barisLaporan } from '@/lib/clients/production';

export const dynamic = 'force-dynamic';

const jamWita = (iso) => (iso ? new Date(iso).toLocaleTimeString('id-ID', { timeZone: 'Asia/Makassar', hour: '2-digit', minute: '2-digit', hour12: false }).replace('.', ':') : '');
const tglWita = (iso) => (iso ? dmy(new Date(Date.parse(iso) + 8 * 3600000).toISOString()) : '');
const nl = (s) => h(s ?? '').replace(/\r?\n/g, '<br>');

function kelasStatus(st) {
  const s = String(st ?? '').toLowerCase();
  return s.includes('preventive') || s.includes('tidak') ? 'st-garis' : s.includes('ganggu') ? 'st-kuning' : 'st-navy'; // Perbaikan/Perawatan/Pasang Baru = navy
}

async function ambil(bulan, tahun) {
  const akhir = String(new Date(Date.UTC(tahun, parseInt(bulan, 10), 0)).getUTCDate()).padStart(2, '0');
  const { events } = await downtimeProduksi(`${tahun}-${bulan}-01`, `${tahun}-${bulan}-${akhir}`);
  return [...events].sort((a, b) => String(a.stoppedAt).localeCompare(String(b.stoppedAt))).map((e) => {
    const r = barisLaporan(e);
    return {
      tanggal: tglWita(e.stoppedAt), mesin: e.machine ?? '', line: e.line ?? e.lineName ?? '',
      trouble: r.trouble, action: r.action, sparePart: r.sparePart,
      start: jamWita(e.handlingAt ?? e.stoppedAt), finish: e.openNow ? '' : jamWita(e.resumedAt), masihBerhenti: !!e.openNow,
      status: r.status, teknisi: r.teknisi, remarks: r.remarks,
    };
  });
}

export async function GET(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const g = Object.fromEntries(new URL(req.url).searchParams);
  const now = sekarangWita();
  const bulan = String((String(g.bulan ?? '').replace(/\D/g, '') || now.tanggal.slice(5, 7))).padStart(2, '0');
  const tahun = parseInt(String(g.tahun ?? '').replace(/\D/g, '') || now.tahun, 10);
  const namaBulan = BULAN_KAPITAL[bulan] || 'BULAN';

  let data = [], galat = '';
  if (!produksiTersambung()) galat = 'Sambungan ke aplikasi Produksi belum diatur.';
  else { try { data = await ambil(bulan, tahun); } catch (e) { galat = e.message; } }

  const qCari = String(g.q ?? '').trim().toLowerCase();
  if (qCari) data = data.filter((r) => [r.mesin, r.trouble, r.action, r.sparePart, r.teknisi, r.remarks, r.status].join(' ').toLowerCase().includes(qCari));

  if (g.export === 'excel') return eksporExcel(data, namaBulan, bulan, tahun);

  const opsiBulan = Object.entries(BULAN_KAPITAL).map(([k, n]) => `<option value="${k}" ${bulan === k ? 'selected' : ''}>${n}</option>`).join('');
  let opsiTahun = ''; for (let y = now.tahun; y >= 2024; y--) opsiTahun += `<option value="${y}" ${tahun === y ? 'selected' : ''}>${y}</option>`;

  const baris = data.length ? data.map((r, i) => `<tr class="${i % 2 ? 'alt' : ''}">
        <td style="text-align:center;font-weight:600;">${i + 1}</td>
        <td style="text-align:center;">${r.tanggal}</td>
        <td class="main-text">${h(r.mesin)}${r.line ? `<div class="ln-sub" style="font-size:10px;color:var(--text-muted);font-weight:normal;">${h(r.line)}</div>` : ''}</td>
        <td>${nl(r.trouble)}</td><td>${nl(r.action)}</td><td>${nl(r.sparePart)}</td>
        <td style="text-align:center;">${r.start}</td>
        <td style="text-align:center;">${r.masihBerhenti ? '<b style="color:#dc2626">Masih berhenti</b>' : r.finish}</td>
        <td style="text-align:center;">${r.status ? `<span class="pill-st ${kelasStatus(r.status)}">${h(r.status)}</span>` : ''}</td>
        <td>${h(r.teknisi)}</td><td>${nl(r.remarks)}</td></tr>`).join('')
    : `<tr><td colspan="11" style="text-align:center;padding:30px;">${galat ? 'Data dari Produksi belum bisa dibaca: ' + h(galat) + ' Coba muat ulang halaman.' : 'Tidak ada laporan kerusakan dari Produksi untuk periode ini.'}</td></tr>`;

  const isi = `${kepala(sesi, 'Laporan Kerusakan Mesin 2')}
<div class="content-body">
  <div class="filter-box panel" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:25px;flex-wrap:wrap;gap:15px;padding:20px;">
    <form method="GET" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:0;">
      <select name="bulan" class="form-control" style="width:auto;">${opsiBulan}</select>
      <select name="tahun" class="form-control" style="width:auto;">${opsiTahun}</select>
      <input type="text" name="q" class="form-control" style="width:200px;" placeholder="🔍 Cari mesin / trouble / teknisi..." value="${h(g.q ?? '')}">
      <button type="submit" class="btn-action"><i class="fa-solid fa-filter"></i> Filter</button>
    </form>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
      <a href="/laporan-2?bulan=${bulan}&tahun=${tahun}&export=excel" class="btn-action" style="background:linear-gradient(135deg,#059669,#10b981);"><i class="fa-solid fa-file-excel"></i> Ekspor Excel</a>
      <button onclick="window.print()" class="btn-action" style="background:linear-gradient(135deg,#dc2626,#ef4444);"><i class="fa-solid fa-file-pdf"></i> Cetak PDF</button>
    </div>
  </div>
  <div class="panel no-print" style="margin-bottom:14px;padding:12px 16px;font-size:13px;background:rgba(255,200,0,.10);border:1px solid #FFC800;border-radius:10px;">
    <i class="fa-solid fa-link" style="color:#B38600"></i> Data ditarik <b>otomatis</b> dari aplikasi Produksi setiap halaman dibuka (hanya-baca, tidak perlu input manual). Jam <b>Start</b> = saat tim Engineering mulai menangani kerusakan.
  </div>
  <div class="panel app-card-view">
    <div class="print-kop-container">${kopExcel('LAPORAN KERUSAKAN PRODUKSI SEMUA LINE', [['No. Dok.', 'FR-ENG-PS05-04'], ['Tgl. Pembuatan', '18-Mei-22'], ['Revisi', '1'], ['Halaman', '1 dari 1']], [{ html: 'BULAN ' + h(namaBulan + ' ' + tahun) }])}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:15px;flex-wrap:wrap;gap:10px;">
      <h2 style="font-size:16px;color:#fff;margin:0;"><i class="fa-solid fa-file-lines" style="color:var(--sky);"></i> Rekapitulasi Bulan ${namaBulan} ${tahun} <small style="font-weight:400;opacity:.7">(${data.length} laporan dari Produksi)</small></h2>
    </div>
    <div style="overflow-x:auto;">
      <table class="table-mantis tb-all" id="tabelLaporan" data-paginasi="mati">
        <thead><tr>
          <th style="width:3%;text-align:center;">No.</th><th style="width:7%;">Tanggal</th><th style="width:11%;">Location (Mesin)</th><th style="width:14%;">Trouble</th>
          <th style="width:25%;">Action</th><th style="width:8%;">Spare Part</th><th style="width:5%;">Start</th><th style="width:5%;">Finish</th>
          <th style="width:8%;">Status</th><th style="width:9%;">Nama Teknisi</th><th style="width:8%;">Remarks</th>
        </tr></thead>
        <tbody>${baris}</tbody>
      </table>
    </div>
    <div class="ket-status">Keterangan status:
      <span class="pill-st st-navy">Perbaikan / Pergantian</span>
      <span class="pill-st st-kuning">Mengganggu Produksi</span>
      <span class="pill-st st-garis">Preventive / Tidak Mengganggu</span>
    </div>
  </div>
</div>`;
  return htmlRes(await halaman({ req, sesi, judul: 'Laporan Kerusakan Mesin 2', head: '<link rel="stylesheet" href="/assets/css/hal/laporan.css?v=1">', isi }));
}

function eksporExcel(data, namaBulan, bulan, tahun) {
  let o = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><style>'
    + 'table{border-collapse:collapse;width:100%;font-family:Arial,sans-serif;font-size:8pt}th,td{border:1px solid windowtext;padding:4px 5px;vertical-align:middle}'
    + '.t{font-size:11pt;font-weight:bold;text-align:center}.s{background:#F2F2F2;font-size:9.5pt;font-weight:bold;text-align:center}.hd{background:#B38600;color:#fff;font-weight:bold;text-align:center}.c{text-align:center}'
    + '</style></head><body><table><tr><td colspan="2" rowspan="4" align="center" style="font-weight:bold">MAJUPERKASA</td><td colspan="6" rowspan="4" class="t">LAPORAN KERUSAKAN PRODUKSI SEMUA LINE</td>'
    + '<td style="font-weight:bold">No. Dok.</td><td colspan="2">: FR-ENG-PS05-04</td></tr><tr><td style="font-weight:bold">Tgl. Pembuatan</td><td colspan="2">: 18 Mei 22</td></tr>'
    + '<tr><td style="font-weight:bold">Revisi</td><td colspan="2">: 1</td></tr><tr><td style="font-weight:bold">Halaman</td><td colspan="2">: 1 dari 1</td></tr>'
    + `<tr><td colspan="11" class="s">BULAN ${namaBulan} ${tahun}</td></tr>`
    + '<tr class="hd"><th>No.</th><th>Tanggal</th><th>Location</th><th>Trouble</th><th>Action</th><th>Spare Part</th><th>Start</th><th>Finish</th><th>Status</th><th>Nama Teknisi</th><th>Remarks</th></tr>';
  data.forEach((r, i) => {
    o += `<tr><td class="c">${i + 1}</td><td class="c">${r.tanggal}</td><td style="font-weight:bold">${h(r.mesin)}</td><td>${h(r.trouble)}</td><td>${h(r.action)}</td><td>${h(r.sparePart)}</td>`
      + `<td class="c">${r.start}</td><td class="c">${r.masihBerhenti ? 'Masih berhenti' : r.finish}</td><td class="c" style="font-weight:bold">${h(r.status)}</td><td>${h(r.teknisi)}</td><td>${h(r.remarks)}</td></tr>`;
  });
  o += '</table></body></html>';
  return new Response(o, { headers: { 'Content-Type': 'application/vnd.ms-excel; charset=utf-8', 'Content-Disposition': `attachment; filename=Laporan_Kerusakan_Produksi_${bulan}_${tahun}.xls` } });
}
