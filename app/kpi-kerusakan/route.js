// =====================================================================
// KPI MAINTENANCE — MTTR, MTBF & DOWNTIME (terjemahan kpi-kerusakan.php)
// =====================================================================
import { q, qp } from '@/lib/db';
import { h, nf, BULAN_NAMA, htmlRes, alihkan } from '@/lib/php';
import { halaman, htmlHeaderUser } from '@/lib/kerangka';
import { sesiAdmin, hitungDurasiMenit, namaPabrik } from '@/lib/fungsi';
import { sekarangWita } from '@/lib/format';
import { scriptKpi } from '@/lib/hal/kpi-script';

export const dynamic = 'force-dynamic';
const nfId = (n, d) => nf(n, d, ',', '.');
const fJam = (v, d = 1) => (v === null ? '-' : nfId(v, d) + ' jam');
const bulat = (v, d) => Math.round(v * 10 ** d) / 10 ** d;

async function ambilData(tahun, bulan, line) {
  let sql = 'SELECT r.*, m.nama_unit, m.lokasi_line, m.jenis AS jenis_obj FROM riwayat_perbaikan r LEFT JOIN mesin m ON r.id_mesin = m.id_mesin WHERE EXTRACT(YEAR FROM r.tanggal_mulai) = ?';
  const p = [parseInt(tahun, 10)];
  if (bulan !== 'all') { sql += ' AND EXTRACT(MONTH FROM r.tanggal_mulai) = ?'; p.push(parseInt(bulan, 10)); }
  if (line === 'LINE 1') sql += " AND (r.line_perbaikan IN ('LINE 1','Line 01') OR m.lokasi_line = 'LINE 1')";
  else if (line === 'LINE 2') sql += " AND (r.line_perbaikan IN ('LINE 2','Line 02') OR m.lokasi_line = 'LINE 2')";
  else if (line !== '') { sql += ' AND (r.line_perbaikan = ? OR m.lokasi_line = ?)'; p.push(line, line); }
  return qp(sql, p);
}
// Jumlah hari operasi (bulan/tahun berjalan dihitung sampai hari ini)
function hariPeriode(tahun, bulan, hariIni) {
  let awal, akhir;
  if (bulan === 'all') { awal = `${tahun}-01-01`; akhir = `${tahun}-12-31`; }
  else { awal = `${tahun}-${bulan}-01`; const t = new Date(Date.UTC(+tahun, +bulan, 0)); akhir = t.toISOString().slice(0, 10); }
  if (awal > hariIni) return 0;
  if (akhir > hariIni) akhir = hariIni;
  return Math.round((Date.parse(akhir) - Date.parse(awal)) / 86400000) + 1;
}
function hitungKpi(rows, jamOperasi) {
  const k = { kerusakan: 0, preventive: 0, menit_perbaikan: 0, menit_downtime: 0, mengganggu: 0 };
  for (const r of rows) {
    const st = String(r.status ?? '').trim().toLowerCase();
    const m = hitungDurasiMenit(r.tanggal_mulai, r.waktu_mulai, r.tanggal_selesai, r.waktu_selesai);
    if (st === 'preventive') { k.preventive++; continue; }
    k.kerusakan++; k.menit_perbaikan += m;
    if (st === 'mengganggu produksi') { k.menit_downtime += m; k.mengganggu++; }
  }
  k.jam_operasi = jamOperasi;
  k.jam_downtime = k.menit_downtime / 60;
  k.mttr = k.kerusakan > 0 ? k.menit_perbaikan / 60 / k.kerusakan : null;
  k.mtbf = k.kerusakan > 0 && jamOperasi > 0 ? Math.max(0, jamOperasi - k.jam_downtime) / k.kerusakan : null;
  k.availability = jamOperasi > 0 ? Math.max(0, ((jamOperasi - k.jam_downtime) / jamOperasi) * 100) : null;
  return k;
}

export async function GET(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const g = Object.fromEntries(new URL(req.url).searchParams);
  const now = sekarangWita();
  const fTahun = String(g.tahun ?? now.tahun).replace(/[^0-9]/g, '') || String(now.tahun);
  let fBulan = String(g.bulan ?? now.tanggal.slice(5, 7));
  if (fBulan !== 'all') { fBulan = fBulan.padStart(2, '0'); if (!BULAN_NAMA[fBulan]) fBulan = now.tanggal.slice(5, 7); }
  const fLine = String(g.line ?? '').trim();
  let jamHari = parseFloat(g.jam ?? 24); if (!(jamHari > 0 && jamHari <= 24)) jamHari = 24;

  const daftarTahun = (await q('SELECT DISTINCT EXTRACT(YEAR FROM tanggal_mulai)::int AS t FROM riwayat_perbaikan WHERE tanggal_mulai IS NOT NULL ORDER BY 1 DESC')).map((r) => r.t);
  if (!daftarTahun.includes(now.tahun)) daftarTahun.unshift(now.tahun);
  const daftarLine = ['LINE 1', 'LINE 2', 'PABRIK MORTAR'];
  for (const r of await q("SELECT DISTINCT lokasi_line FROM mesin WHERE COALESCE(jenis,'MESIN')='MESIN' AND lokasi_line IS NOT NULL AND lokasi_line != '' ORDER BY 1")) if (!daftarLine.includes(r.lokasi_line)) daftarLine.push(r.lokasi_line);

  const rows = await ambilData(fTahun, fBulan, fLine);
  const jamOperasi = hariPeriode(fTahun, fBulan, now.tanggal) * jamHari;
  const kpi = hitungKpi(rows, jamOperasi);

  const perMesin = new Map();
  for (const r of rows) { if (r.jenis_obj === 'LOKASI') continue; const nm = r.nama_unit || 'Tanpa Nama Mesin'; if (!perMesin.has(nm)) perMesin.set(nm, []); perMesin.get(nm).push(r); }
  const tabelMesin = [];
  for (const [nm, list] of perMesin) {
    const x = hitungKpi(list, jamOperasi);
    if (x.kerusakan === 0 && x.preventive === 0) continue;
    x.nama = nm; x.line = list[0].lokasi_line || (list[0].line_perbaikan ?? '-');
    tabelMesin.push(x);
  }
  tabelMesin.sort((a, b) => b.menit_downtime - a.menit_downtime || b.kerusakan - a.kerusakan);

  const paretoSrc = tabelMesin.filter((m) => m.kerusakan > 0).sort((a, b) => b.kerusakan - a.kerusakan || b.menit_downtime - a.menit_downtime);
  const totalKerusakan = paretoSrc.reduce((s, m) => s + m.kerusakan, 0);
  let kum = 0;
  const pareto = paretoSrc.slice(0, 10).map((m, i) => { kum += m.kerusakan; return { no: i + 1, nama: m.nama, line: m.line, kasus: m.kerusakan, jam: bulat(m.jam_downtime, 1), kum: totalKerusakan > 0 ? bulat((kum / totalKerusakan) * 100, 1) : 0 }; });

  const perStatusObj = {};
  for (const r of rows) { const s = String(r.status ?? '').trim() || 'Tanpa Status'; perStatusObj[s] = (perStatusObj[s] || 0) + 1; }
  const perStatus = Object.fromEntries(Object.entries(perStatusObj).sort((a, b) => b[1] - a[1]));

  const rowsTahun = fBulan === 'all' ? rows : await ambilData(fTahun, 'all', fLine);
  const tren = [];
  for (let b = 1; b <= 12; b++) {
    const kb = String(b).padStart(2, '0');
    const t = hitungKpi(rowsTahun.filter((r) => parseInt(String(r.tanggal_mulai).slice(5, 7), 10) === b), hariPeriode(fTahun, kb, now.tanggal) * jamHari);
    tren.push({ kasus: t.kerusakan, downtime: bulat(t.jam_downtime, 2), mttr: t.mttr === null ? null : bulat(t.mttr, 2), mtbf: t.mtbf === null ? null : bulat(t.mtbf, 1) });
  }
  const topMesin = tabelMesin.filter((m) => m.menit_downtime > 0).slice(0, 10).map((m) => ({ nama: m.nama, jam: bulat(m.jam_downtime, 2) }));
  const labelPeriode = (fBulan === 'all' ? 'Tahun ' + fTahun : BULAN_NAMA[fBulan] + ' ' + fTahun) + (fLine !== '' ? ' — ' + namaPabrik(fLine) : ' — Semua Pabrik');
  const dicetak = `${now.tanggal.slice(8, 10)}/${now.tanggal.slice(5, 7)}/${now.tanggal.slice(0, 4)} ${now.jam.slice(0, 5)}`;
  const koma = (v) => String(v).replace('.', ',');

  const isi = `<header><div><h1 style="margin: 0;">KPI Maintenance — MTTR, MTBF &amp; Downtime</h1><span style="font-size: 12px; color: var(--text-muted);">Dihitung otomatis dari data Laporan Kerusakan Mesin</span></div>${htmlHeaderUser(sesi)}</header>
<div class="content-body">
  <div class="judul-cetak">
    <div style="float: right; width: 62mm;"><img src="/assets/img/logo-axel-roxbond-horizontal.png" alt="AXEL - ROXBOND" class="logo-brand-laporan" style="display: block; width: 60mm; max-width: 100%; height: auto; margin: 2px auto 3px;"></div>
    <h1>KPI Maintenance — ${h(labelPeriode)}</h1>
    <div>PT. Majuperkasa Indonesia · Divisi Engineering &amp; Sipil · Dicetak ${dicetak}</div>
  </div>
  <div class="panel no-print" style="margin-bottom: 18px;">
    <form method="GET" class="kpi-filter">
      <div><label>Bulan</label><select name="bulan" class="form-control"><option value="all" ${fBulan === 'all' ? 'selected' : ''}>-- 1 Tahun Penuh --</option>${Object.entries(BULAN_NAMA).map(([k, n]) => `<option value="${k}" ${fBulan === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div><label>Tahun</label><select name="tahun" class="form-control">${daftarTahun.map((t) => `<option value="${t}" ${String(t) === fTahun ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <div><label>Pabrik</label><select name="line" class="form-control"><option value="">-- Semua Pabrik --</option>${daftarLine.map((l) => `<option value="${h(l)}" ${fLine === l ? 'selected' : ''}>${h(namaPabrik(l))}</option>`).join('')}</select></div>
      <div><label>Jam Operasi / Hari</label><input type="number" name="jam" class="form-control" min="1" max="24" step="0.5" value="${h(jamHari)}" style="width: 110px;"></div>
      <div style="display: flex; gap: 8px;">
        <button type="submit" class="btn-action"><i class="fa-solid fa-filter"></i> Terapkan</button>
        <button type="button" class="btn-action" onclick="window.print()" style="background: linear-gradient(135deg, #7c3aed, #a855f7);"><i class="fa-solid fa-person-chalkboard"></i> Cetak / PDF Presentasi</button>
      </div>
    </form>
  </div>
  <div class="kpi-kartu">
    <div class="kk"><div class="lbl">Jumlah Kerusakan</div><div class="val">${kpi.kerusakan}</div><div class="sub">${kpi.mengganggu} mengganggu produksi</div></div>
    <div class="kk"><div class="lbl">Total Downtime Produksi</div><div class="val" style="color:#f87171;">${nfId(kpi.jam_downtime, 1)} jam</div><div class="sub">${nfId(kpi.menit_downtime, 0)} menit</div></div>
    <div class="kk"><div class="lbl">MTTR</div><div class="val" style="color:#fbbf24;">${fJam(kpi.mttr, 2)}</div><div class="sub">Rata-rata waktu perbaikan</div></div>
    <div class="kk"><div class="lbl">MTBF</div><div class="val" style="color:#34d399;">${fJam(kpi.mtbf, 1)}</div><div class="sub">Rata-rata jarak antar kerusakan</div></div>
    <div class="kk"><div class="lbl">Availability</div><div class="val" style="color:#FFC800;">${kpi.availability === null ? '-' : nfId(kpi.availability, 2) + '%'}</div><div class="sub">Dari ${nfId(jamOperasi, 0)} jam operasi</div></div>
    <div class="kk"><div class="lbl">Preventive</div><div class="val" style="color:#c084fc;">${kpi.preventive}</div><div class="sub">Pekerjaan pencegahan</div></div>
  </div>
  <div class="kpi-grid2">
    <div class="kpi-panel"><h3><i class="fa-solid fa-chart-line" style="color: var(--sky);"></i> Tren Bulanan ${h(fTahun)} — Kerusakan &amp; Downtime</h3><div class="kpi-chart"><canvas id="chartTren"></canvas></div></div>
    <div class="kpi-panel"><h3><i class="fa-solid fa-stopwatch" style="color: #fbbf24;"></i> Tren MTTR &amp; MTBF ${h(fTahun)}</h3><div class="kpi-chart"><canvas id="chartMttr"></canvas></div></div>
  </div>
  <div class="kpi-grid2 halaman-baru">
    <div class="kpi-panel"><h3><i class="fa-solid fa-ranking-star" style="color: #f87171;"></i> Top 10 Mesin — Downtime Produksi (${h(labelPeriode)})</h3><div class="kpi-chart"><canvas id="chartTop"></canvas></div></div>
    <div class="kpi-panel"><h3><i class="fa-solid fa-chart-pie" style="color: #c084fc;"></i> Komposisi Status Laporan</h3><div class="kpi-chart"><canvas id="chartStatus"></canvas></div></div>
  </div>
  <div class="kpi-panel" style="margin-bottom: 18px;">
    <h3><i class="fa-solid fa-chart-column" style="color: #fbbf24;"></i> Pareto — 10 Mesin Paling Sering Rusak (${h(labelPeriode)})</h3>
    ${!pareto.length ? '<div style="padding: 24px; text-align: center; color: var(--text-muted);"><i class="fa-solid fa-chart-column" style="font-size: 28px; color: #FFC800; display: block; margin-bottom: 8px;"></i>Belum ada kerusakan pada periode ini.</div>'
    : `<div style="display: grid; grid-template-columns: 1.4fr 1fr; gap: 18px; align-items: start;" class="pareto-grid">
      <div class="kpi-chart"><canvas id="chartPareto"></canvas></div>
      <div style="overflow-x: auto;"><table class="tabel-kpi" style="width: 100%;" data-paginasi="mati"><thead><tr><th>#</th><th>Mesin</th><th>Kasus</th><th>Downtime</th><th>Kum.</th></tr></thead>
        <tbody>${pareto.map((p) => `<tr><td>${p.no}</td><td><b>${h(p.nama)}</b><div style="font-size: 10.5px; color: var(--text-muted);">${h(p.line)}</div></td><td>${p.kasus}</td><td>${koma(p.jam)} jam</td><td>${koma(p.kum)}%</td></tr>`).join('')}</tbody></table></div>
    </div>
    <div style="font-size: 11.5px; color: var(--text-muted); margin-top: 8px;">Garis kuning = persentase kumulatif dari total ${totalKerusakan} kerusakan. Mesin di kiri adalah prioritas perbaikan atau penggantian. Pilih "Semua bulan" pada filter untuk melihat satu tahun penuh.</div>`}
  </div>
  <div class="kpi-panel" style="margin-bottom: 18px;">
    <h3><i class="fa-solid fa-table" style="color: var(--sky);"></i> KPI per Mesin — ${h(labelPeriode)}</h3>
    <div style="overflow-x: auto;"><table class="tabel-kpi">
      <thead><tr><th>No</th><th>Mesin</th><th>Line</th><th style="text-align:right;">Kerusakan</th><th style="text-align:right;">Downtime Produksi</th><th style="text-align:right;">MTTR</th><th style="text-align:right;">MTBF</th><th style="text-align:right;">Availability</th><th style="text-align:right;">Preventive</th></tr></thead>
      <tbody>${!tabelMesin.length ? '<tr><td colspan="9" style="text-align:center; padding: 24px; color: var(--text-muted);">Belum ada data kerusakan pada periode ini.</td></tr>' : ''}
      ${tabelMesin.map((m, i) => `<tr><td>${i + 1}</td><td style="font-weight: 600;">${h(m.nama)}</td><td>${h(m.line)}</td><td class="num">${m.kerusakan}</td><td class="num" style="color:#f87171;">${nfId(m.jam_downtime, 2)} jam</td><td class="num">${fJam(m.mttr, 2)}</td><td class="num">${fJam(m.mtbf, 1)}</td><td class="num">${m.availability === null ? '-' : nfId(m.availability, 2) + '%'}</td><td class="num">${m.preventive}</td></tr>`).join('')}</tbody>
    </table></div>
  </div>
  <div class="kpi-panel definisi"><b>Cara hitung:</b>
    <b>Kerusakan</b> = semua laporan selain status <i>Preventive</i>.
    <b>Downtime Produksi</b> = durasi laporan berstatus <i>Mengganggu Produksi</i> (mulai → selesai).
    <b>MTTR</b> = total durasi perbaikan ÷ jumlah kerusakan.
    <b>MTBF</b> = (jam operasi − downtime produksi) ÷ jumlah kerusakan.
    <b>Availability</b> = (jam operasi − downtime produksi) ÷ jam operasi.
    <b>Jam operasi</b> = jumlah hari periode (bulan/tahun berjalan dihitung sampai hari ini) × ${h(jamHari)} jam/hari.
  </div>
</div>`;
  return htmlRes(await halaman({
    req, sesi, judul: 'KPI Maintenance (MTTR / MTBF)',
    head: '<script src="/assets/vendor/chartjs/chart.umd.min.js"></script><link rel="stylesheet" href="/assets/css/hal/kpi-kerusakan.css?v=1">',
    isi, akhir: scriptKpi({ tren, topMesin, perStatus, pareto }),
  }));
}
