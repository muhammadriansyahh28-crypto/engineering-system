// =====================================================================
// LAPORAN DOWNTIME KERUSAKAN MESIN (terjemahan downtime.php)
// =====================================================================
import { q, qp } from '@/lib/db';
import { h, js, qs, dmy, jam5, BULAN_NAMA, bacaPost, htmlRes, alihkan } from '@/lib/php';
import { halaman, kepala } from '@/lib/kerangka';
import { sesiAdmin, updateTercatat, kopLaporanCetak, namaPabrik } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { sekarangWita } from '@/lib/format';
import { hitungDurasiMenit } from '@/lib/fungsi';
import { produksiTersambung, downtimeProduksi } from '@/lib/clients/production';

export const dynamic = 'force-dynamic';
const nl2br = (s) => h(s).replace(/\r?\n/g, '<br>\n');

export async function POST(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const { post } = await bacaPost(req);
  const now = sekarangWita();
  if (post.aksi_update_analisa !== undefined) {
    const id = parseInt(post.id_perbaikan || 0, 10);
    if (id > 0) {
      await updateTercatat(sesi, 'riwayat_perbaikan', 'id_perbaikan', id, 'UPDATE riwayat_perbaikan SET penyebab_masalah = ?, tindakan_pencegahan = ? WHERE id_perbaikan = ?',
        [(post.penyebab_masalah || '').trim(), (post.tindakan_pencegahan || '').trim(), id]);
      await catatLog(sesi, { aksi: 'UBAH', keterangan: 'Isi analisa downtime (penyebab & pencegahan)', idData: id, modul: 'Downtime', halaman: 'downtime' });
    }
    return alihkan(req, '/downtime?' + qs({ bulan: post.filter_bulan ?? now.tanggal.slice(5, 7), tahun: post.filter_tahun ?? now.tahun, line: post.filter_line ?? '', msg: 'updated' }));
  }
  return alihkan(req, '/downtime');
}

export async function GET(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const g = Object.fromEntries(new URL(req.url).searchParams);
  const now = sekarangWita();

  let filterBulan = g.bulan !== undefined ? String(g.bulan).padStart(2, '0') : now.tanggal.slice(5, 7);
  if (!BULAN_NAMA[filterBulan]) filterBulan = now.tanggal.slice(5, 7);
  let filterTahun = g.tahun !== undefined ? String(g.tahun) : String(now.tahun);
  const filterLine = g.line !== undefined ? String(g.line) : '';

  let daftarTahun = (await q('SELECT DISTINCT EXTRACT(YEAR FROM tanggal_mulai)::int AS thn FROM riwayat_perbaikan WHERE tanggal_mulai IS NOT NULL ORDER BY thn DESC')).map((r) => String(r.thn));
  if (!daftarTahun.length) daftarTahun = [String(now.tahun)];
  if (g.tahun === undefined && !daftarTahun.includes(filterTahun)) filterTahun = daftarTahun[0];

  const daftarLine = ['LINE 1', 'LINE 2', 'PABRIK MORTAR'];
  for (const r of await q("SELECT DISTINCT lokasi_line FROM mesin WHERE COALESCE(jenis,'MESIN')='MESIN' AND lokasi_line IS NOT NULL AND lokasi_line != '' ORDER BY lokasi_line ASC")) if (!daftarLine.includes(r.lokasi_line)) daftarLine.push(r.lokasi_line);

  let sql = 'SELECT r.*, m.nama_unit, m.lokasi_line FROM riwayat_perbaikan r LEFT JOIN mesin m ON r.id_mesin = m.id_mesin WHERE EXTRACT(MONTH FROM r.tanggal_mulai) = ? AND EXTRACT(YEAR FROM r.tanggal_mulai) = ?';
  const params = [parseInt(filterBulan, 10), parseInt(filterTahun, 10) || 0];
  if (filterLine !== '') {
    if (filterLine === 'LINE 1' || filterLine === 'Line 01') sql += " AND (r.line_perbaikan IN ('LINE 1', 'Line 01') OR m.lokasi_line = 'LINE 1')";
    else if (filterLine === 'LINE 2' || filterLine === 'Line 02') sql += " AND (r.line_perbaikan IN ('LINE 2', 'Line 02') OR m.lokasi_line = 'LINE 2')";
    else { sql += ' AND (r.line_perbaikan = ? OR m.lokasi_line = ?)'; params.push(filterLine, filterLine); }
  }
  sql += ' ORDER BY r.tanggal_mulai ASC, r.waktu_mulai ASC NULLS FIRST';
  const semua = await qp(sql, params);

  const ganggu = [], tidak = [];
  let menitGanggu = 0, menitTidak = 0;
  for (const r of semua) {
    const st = String(r.status ?? '').trim().toLowerCase();
    r.durasi_menit = hitungDurasiMenit(r.tanggal_mulai, r.waktu_mulai, r.tanggal_selesai, r.waktu_selesai);
    if (st === 'tidak mengganggu produksi') { tidak.push(r); menitTidak += r.durasi_menit; }
    else if (st === 'mengganggu produksi') { ganggu.push(r); menitGanggu += r.durasi_menit; }
  }
  const namaBulanUpper = BULAN_NAMA[filterBulan].toUpperCase();
  const labelLineJudul = filterLine !== '' ? ` (${filterLine.toUpperCase()})` : '';
  const kolom = ['Tanggal', 'Location', 'Trouble', 'Tindakan Perbaikan', 'Start', 'Finish', 'TOTAL', 'Penyebab Masalah', 'Tindakan Pencegahan', 'Technician'];

  // ---------- Ekspor Excel ----------
  if (g.export === 'excel') {
    const th = 'background-color:#8A6800; color:#FFFFFF; font-weight:bold; text-align:center; vertical-align:middle; border:1pt solid #000000; padding:7px 6px; font-size:10pt;';
    const tdC = 'border:1pt solid #000000; text-align:center; vertical-align:middle; padding:6px 6px; font-size:10pt;';
    const tdL = 'border:1pt solid #000000; text-align:left; vertical-align:middle; padding:6px 8px; font-size:10pt;';
    const tdLoc = 'border:1pt solid #000000; text-align:center; vertical-align:middle; font-weight:bold; padding:6px 8px; font-size:10pt;';
    const tdF = 'border:1pt solid #000000; background-color:#FFFFFF; font-weight:bold; vertical-align:middle; padding:7px 8px; font-size:10pt;';
    const judulSt = 'border:none; background-color:#FFFFFF; font-size:14pt; font-weight:bold; text-align:center; vertical-align:middle; padding:10px 0 8px 0; color:#000000;';
    const blok = (judul, data, ganjilBiru, total, target, teksKosong, totalLabel) => {
      let s = `<tr height="34"><td colspan="10" style="${judulSt}">${judul} BULAN ${namaBulanUpper}${h(labelLineJudul)} ${h(filterTahun)}</td></tr><tr height="30">${kolom.map((k) => `<th bgcolor="#8A6800" style="${th}">${k}</th>`).join('')}</tr>`;
      if (data.length) data.forEach((r, i) => {
        const bg = (i % 2 === (ganjilBiru ? 1 : 0)) ? '#D9E1F2' : '#FFFFFF';
        s += `<tr height="26" bgcolor="${bg}"><td style="${tdC} background-color:${bg};">${dmy(r.tanggal_mulai)}</td><td style="${tdLoc} background-color:${bg};">${h(r.nama_unit ?? '-')}</td>`
          + `<td style="${tdL} background-color:${bg};">${nl2br(r.trouble ?? '')}</td><td style="${tdL} background-color:${bg};">${nl2br(r.action ?? '-')}</td>`
          + `<td style="${tdC} background-color:${bg};">${jam5(r.waktu_mulai)}</td><td style="${tdC} background-color:${bg};">${jam5(r.waktu_selesai)}</td>`
          + `<td style="${tdC} font-weight:bold; background-color:${bg};">${r.durasi_menit}</td><td style="${tdL} background-color:${bg};">${nl2br(r.penyebab_masalah ?? '')}</td>`
          + `<td style="${tdL} background-color:${bg};">${nl2br(r.tindakan_pencegahan ?? '')}</td><td style="${tdC} background-color:${bg};">${h(r.technician ?? '-')}</td></tr>`;
      });
      else s += `<tr height="38" bgcolor="#FFFFFF"><td colspan="10" style="${tdC} color:#475569;">Tidak ada data kerusakan berstatus <b>${teksKosong}</b> pada bulan ${BULAN_NAMA[filterBulan]} ${h(filterTahun)}.</td></tr>`;
      s += `<tr height="32" bgcolor="#FFFFFF"><td colspan="2" style="${tdF}"></td><td colspan="2" style="${tdF} text-align:left;">${totalLabel}</td><td colspan="2" style="${tdF}"></td>`
        + `<td style="${tdF} text-align:center; font-size:11pt; color:${total > target ? '#DC2626' : '#000000'};">${total}</td><td style="${tdF}"></td><td style="${tdF} text-align:center;">TARGET = ${target} MENIT</td><td style="${tdF}"></td></tr>`;
      return s;
    };
    const o = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="UTF-8"><style>@page { margin: 0.4in; mso-page-orientation: landscape; } body { font-family: Arial, Calibri, sans-serif; font-size: 10pt; color: #000000; background: #FFFFFF; } table { border-collapse: collapse; table-layout: fixed; } br { mso-data-placement: same-cell; }</style></head><body>
<table width="1080">${[88, 145, 130, 175, 58, 58, 68, 135, 145, 98].map((w) => `<col width="${w}">`).join('')}
${blok('DOWNTIME MENGGANGGU PRODUKSI', ganggu, false, menitGanggu, 400, 'Mengganggu Produksi', 'TOTAL DOWNTIME MENGGANGGU PRODUKSI')}
<tr height="18"><td colspan="10" style="border:none;"></td></tr>
${blok('DOWNTIME TIDAK MENGGANGGU PRODUKSI', tidak, true, menitTidak, 300, 'Tidak Mengganggu Produksi', 'TOTAL DOWNTIME TIDAK MENGGANGGU PRODUKSI')}
</table></body></html>`;
    const nama = `Downtime_Mesin_${BULAN_NAMA[filterBulan]}_${filterTahun}${filterLine ? '_' + filterLine.replace(/ /g, '_') : ''}.xls`;
    return new Response(o, { headers: { 'Content-Type': 'application/vnd.ms-excel; charset=utf-8', 'Content-Disposition': `attachment; filename="${nama}"`, Pragma: 'no-cache', Expires: '0' } });
  }

  // ---------- Tampilan ----------
  const tabel = (judul, data, ganjilBiru, total, target, teksKosong, totalLabel) => `
  <div class="downtime-sheet">
    <div class="sheet-title">${judul} BULAN ${namaBulanUpper}${h(labelLineJudul)} ${h(filterTahun)}</div>
    <table class="dt-table">
      <thead><tr><th style="width: 90px;">Tanggal</th><th style="width: 125px;">Location</th><th>Trouble</th><th>Tindakan Perbaikan</th><th style="width: 58px;">Start</th><th style="width: 58px;">Finish</th><th style="width: 68px;">TOTAL</th><th>Penyebab Masalah</th><th>Tindakan Pencegahan</th><th style="width: 110px;">Technician</th></tr></thead>
      <tbody>${data.length ? data.map((r, i) => `<tr class="${i % 2 === (ganjilBiru ? 1 : 0) ? 'alt-blue' : 'alt-white'}">
        <td style="text-align: center;">${dmy(r.tanggal_mulai)}</td><td style="text-align: center; font-weight: 600;">${h(r.nama_unit ?? '-')}</td>
        <td>${nl2br(r.trouble ?? '')}</td><td>${nl2br(r.action ?? '-')}</td><td style="text-align: center;">${jam5(r.waktu_mulai)}</td><td style="text-align: center;">${jam5(r.waktu_selesai)}</td>
        <td style="text-align: center; font-weight: 700;">${r.durasi_menit}</td>
        <td>${nl2br(r.penyebab_masalah ?? '')}<div class="no-print"><button type="button" class="btn-edit-cell" onclick='bukaModalAnalisa(${Number(r.id_perbaikan)}, ${h(js(r.nama_unit ?? ''))}, ${h(js(r.penyebab_masalah ?? ''))}, ${h(js(r.tindakan_pencegahan ?? ''))})'><i class="fa-solid fa-pen"></i> Isi / Edit</button></div></td>
        <td>${nl2br(r.tindakan_pencegahan ?? '')}</td><td style="text-align: center;">${h(r.technician ?? '-')}</td></tr>`).join('')
    : `<tr><td colspan="10" style="text-align: center; padding: 18px; color: #64748b;">Tidak ada data kerusakan berstatus <strong>${teksKosong}</strong> pada bulan ${BULAN_NAMA[filterBulan]} ${h(filterTahun)}.</td></tr>`}</tbody>
      <tfoot><tr><td colspan="2"></td><td colspan="2" style="text-transform: uppercase;">${totalLabel}</td><td colspan="2"></td>
        <td style="text-align: center; font-size: 13.5px; color: ${total > target ? '#dc2626' : '#000000'};">${total}</td><td></td><td style="text-align: center;">TARGET = ${target} MENIT</td><td></td></tr></tfoot>
    </table>
  </div>`;

  // ---------- Pembanding: laporan mesin berhenti dari sistem Produksi (Line 1, API v1) ----------
  // Hanya untuk dibandingkan, tidak dijumlah dengan tabel di atas dan tidak ikut Excel / cetak.
  let panelProduksi = '';
  const lineSatu = filterLine === '' || filterLine === 'LINE 1' || filterLine === 'Line 01';
  if (lineSatu && produksiTersambung()) {
    const thn = parseInt(filterTahun, 10) || now.tahun;
    const dari = `${thn}-${filterBulan}-01`;
    const sampai = `${thn}-${filterBulan}-${String(new Date(Date.UTC(thn, parseInt(filterBulan, 10), 0)).getUTCDate()).padStart(2, '0')}`;
    const jamWita = (iso) => (iso ? new Date(iso).toLocaleTimeString('id-ID', { timeZone: 'Asia/Makassar', hour: '2-digit', minute: '2-digit', hour12: false }).replace('.', ':') : '-');
    const tglWita = (iso) => dmy(new Date(Date.parse(iso) + 8 * 3600000).toISOString());
    const HASIL = { perbaikan: 'Perbaikan', inspeksi: 'Hanya dicek', bukan_mesin: 'Bukan masalah mesin' };
    const FPP = { menunggu: 'Menunggu persetujuan', disetujui_kabid: 'Disetujui Kabid', diterima_engineering: 'Diterima Engineering' };
    const angka = (n) => String(Math.round(Number(n || 0) * 10) / 10).replace('.', ',');
    const judulP = `LAPORAN MESIN BERHENTI DARI PRODUKSI (LINE 1) BULAN ${namaBulanUpper} ${h(filterTahun)}`;
    try {
      const { events } = await downtimeProduksi(dari, sampai);
      const totalP = events.reduce((n, e) => n + Number(e.downtimeMin || 0), 0);
      panelProduksi = `
  <div class="downtime-sheet no-print">
    <div class="sheet-title">${judulP}</div>
    <p style="margin: 0 0 8px; font-size: 12.5px; color: #64748b;">Dicatat operator lewat aplikasi Laporan Downtime Produksi. Downtime dihitung sejak mulai ditangani sampai mesin jalan lagi, jam istirahat produksi sudah dikurangi. Hanya pembanding: tidak dijumlah dengan tabel di atas.</p>
    <table class="dt-table">
      <thead><tr><th style="width: 90px;">Tanggal</th><th style="width: 140px;">Mesin</th><th style="width: 70px;">Berhenti</th><th style="width: 80px;">Ditangani</th><th style="width: 70px;">Jalan lagi</th><th style="width: 80px;">Downtime (menit)</th><th style="width: 90px;">Tunggu teknisi (menit)</th><th>Hasil cek</th><th>Form perbaikan</th></tr></thead>
      <tbody>${events.length ? events.map((e, i) => `<tr class="${i % 2 ? 'alt-blue' : 'alt-white'}">
        <td style="text-align: center;">${tglWita(e.stoppedAt)}</td><td style="text-align: center; font-weight: 600;">${h(e.machine)}</td>
        <td style="text-align: center;">${jamWita(e.stoppedAt)}</td><td style="text-align: center;">${jamWita(e.handlingAt)}</td>
        <td style="text-align: center;">${e.openNow ? '<strong style="color: #dc2626;">Masih berhenti</strong>' : jamWita(e.resumedAt)}</td>
        <td style="text-align: center; font-weight: 700;">${angka(e.downtimeMin)}</td><td style="text-align: center;">${angka(e.waitMin)}</td>
        <td>${h(HASIL[e.outcome] || 'Belum ditangani')}${e.counted ? '' : ' (tidak dihitung)'}</td><td>${h(FPP[e.fppStatus] || '-')}</td></tr>`).join('')
    : `<tr><td colspan="9" style="text-align: center; padding: 18px; color: #64748b;">Tidak ada laporan mesin berhenti dari Produksi pada bulan ${BULAN_NAMA[filterBulan]} ${h(filterTahun)}.</td></tr>`}</tbody>
      <tfoot><tr><td colspan="5" style="text-transform: uppercase;">Total downtime laporan Produksi (${events.length} kejadian)</td><td style="text-align: center; font-size: 13.5px;">${angka(totalP)}</td><td colspan="3"></td></tr></tfoot>
    </table>
  </div>`;
    } catch (err) {
      panelProduksi = `
  <div class="downtime-sheet no-print">
    <div class="sheet-title">${judulP}</div>
    <p style="margin: 0; padding: 14px; font-size: 13px; color: #64748b; text-align: center;">Data dari Produksi belum bisa dibaca: ${h(err.message)} Coba muat ulang halaman.</p>
  </div>`;
    }
  }

  const isi = `${kepala(sesi, 'Laporan Downtime Kerusakan Mesin')}
<div class="content-body">
  ${kopLaporanCetak('LAPORAN DOWNTIME KERUSAKAN MESIN', 'Bulan ' + BULAN_NAMA[filterBulan] + ' ' + filterTahun + (filterLine !== '' ? ' — ' + filterLine : ''))}
  <div class="filter-bar">
    <form method="GET" action="/downtime" class="filter-controls" style="margin: 0;">
      <div class="filter-group"><label><i class="fa-regular fa-calendar"></i> Pilih Bulan</label>
        <select name="bulan" class="form-control" style="width: 155px; font-size: 13px;">${Object.entries(BULAN_NAMA).map(([k, n]) => `<option value="${k}" ${filterBulan === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="filter-group"><label><i class="fa-solid fa-calendar-days"></i> Pilih Tahun</label>
        <select name="tahun" class="form-control" style="width: 120px; font-size: 13px;">${daftarTahun.map((t) => `<option value="${t}" ${String(filterTahun) === String(t) ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="filter-group"><label><i class="fa-solid fa-industry"></i> Pabrik</label>
        <select name="line" class="form-control" style="width: 195px; font-size: 13px;"><option value="" ${filterLine === '' ? 'selected' : ''}>-- Semua Pabrik --</option>
        ${daftarLine.map((ln) => `<option value="${h(ln)}" ${filterLine === ln ? 'selected' : ''}>${h(namaPabrik(ln))}</option>`).join('')}</select></div>
      <button type="submit" class="btn-action" style="padding: 9px 16px; cursor: pointer;"><i class="fa-solid fa-filter"></i> Tampilkan</button>
    </form>
    <div class="export-buttons">
      <a href="/downtime?${qs({ bulan: filterBulan, tahun: filterTahun, line: filterLine, export: 'excel' })}" class="btn-excel"><i class="fa-solid fa-file-excel"></i> Download Excel</a>
      <button type="button" onclick="window.print()" class="btn-pdf"><i class="fa-solid fa-file-pdf"></i> Download PDF</button>
    </div>
  </div>
  ${tabel('DOWNTIME MENGGANGGU PRODUKSI', ganggu, false, menitGanggu, 400, 'Mengganggu Produksi', 'TOTAL DOWNTIME MENGGANGGU PRODUKSI')}
  ${tabel('DOWNTIME TIDAK MENGGANGGU PRODUKSI', tidak, true, menitTidak, 300, 'Tidak Mengganggu Produksi', 'TOTAL DOWNTIME TIDAK MENGGANGGU PRODUKSI')}
  ${panelProduksi}
</div>`;

  const akhir = `
<div id="modalAnalisa" class="modal-analisa-overlay"><div class="modal-analisa-box">
  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; border-bottom: 1px solid rgba(148,163,184,0.2); padding-bottom: 10px;">
    <h3 style="margin: 0; font-size: 15.5px; color: #FFC800;"><i class="fa-solid fa-clipboard-check"></i> Analisa Downtime (<span id="analisaNamaMesin"></span>)</h3>
    <button type="button" onclick="tutupModalAnalisa()" style="background: none; border: none; color: #94a3b8; font-size: 18px; cursor: pointer;"><i class="fa-solid fa-xmark"></i></button>
  </div>
  <form method="POST" action="/downtime">
    <input type="hidden" name="aksi_update_analisa" value="1"><input type="hidden" name="id_perbaikan" id="analisaIdPerbaikan">
    <input type="hidden" name="filter_bulan" value="${h(filterBulan)}"><input type="hidden" name="filter_tahun" value="${h(filterTahun)}"><input type="hidden" name="filter_line" value="${h(filterLine)}">
    <div style="margin-bottom: 14px;"><label style="display: block; font-size: 12px; font-weight: 600; color: #cbd5e1; margin-bottom: 6px;">Penyebab Masalah</label><textarea name="penyebab_masalah" id="analisaPenyebab" class="form-control" rows="3" placeholder="Tuliskan akar penyebab kerusakan..."></textarea></div>
    <div style="margin-bottom: 18px;"><label style="display: block; font-size: 12px; font-weight: 600; color: #cbd5e1; margin-bottom: 6px;">Tindakan Pencegahan</label><textarea name="tindakan_pencegahan" id="analisaPencegahan" class="form-control" rows="3" placeholder="Tuliskan langkah pencegahan agar tidak terulang..."></textarea></div>
    <div style="display: flex; justify-content: flex-end; gap: 10px;">
      <button type="button" onclick="tutupModalAnalisa()" style="padding: 9px 15px; border-radius: 8px; background: #334155; color: #e2e8f0; border: none; cursor: pointer;">Batal</button>
      <button type="submit" class="btn-action" style="padding: 9px 16px; cursor: pointer;"><i class="fa-solid fa-floppy-disk"></i> Simpan Analisa</button>
    </div>
  </form>
</div></div>
<script>
  const modalAnalisa = document.getElementById('modalAnalisa');
  function bukaModalAnalisa(id, namaMesin, penyebab, pencegahan) {
    document.getElementById('analisaIdPerbaikan').value = id; document.getElementById('analisaNamaMesin').textContent = namaMesin;
    document.getElementById('analisaPenyebab').value = penyebab; document.getElementById('analisaPencegahan').value = pencegahan; modalAnalisa.classList.add('active');
  }
  function tutupModalAnalisa() { modalAnalisa.classList.remove('active'); }
  modalAnalisa.addEventListener('click', function (e) { if (e.target === modalAnalisa) tutupModalAnalisa(); });
</script>
${g.msg === 'updated' ? `<script>window.addEventListener('DOMContentLoaded', function () { if (typeof window.tampilNotifMantis === 'function') window.tampilNotifMantis('Berhasil', 'Penyebab Masalah dan Tindakan Pencegahan berhasil disimpan!', 'success'); });</script>` : ''}`;
  return htmlRes(await halaman({ req, sesi, judul: 'Laporan Downtime Mesin', head: '<link rel="stylesheet" href="/assets/css/hal/downtime.css?v=1">', isi, akhir }));
}
