// =====================================================================
// KERUSAKAN MESIN — TAMPILAN AWAL & GRAFIK (terjemahan index.php)
// =====================================================================
import { q, qp, qpNilai } from '@/lib/db';
import { h, js, nf, BULAN_NAMA, bacaPost, htmlRes, alihkan } from '@/lib/php';
import { halaman, kepala } from '@/lib/kerangka';
import { sesiAdmin, sqlKelompok, arsipHapus, updateTercatat, namaPabrik } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { sekarangWita } from '@/lib/format';
import { scriptKerusakan } from '@/lib/hal/kerusakan-script';

export const dynamic = 'force-dynamic';
const MODUL = { modul: 'Master Mesin', halaman: 'kerusakan' };

export async function POST(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const { post } = await bacaPost(req);
  const lineDari = () => (post.lokasi_line === '__LAINNYA__' ? (post.lokasi_line_baru || '').trim() : (post.lokasi_line || '').trim());

  if (post.aksi_tambah_mesin !== undefined) {
    const nama = (post.nama_unit || '').trim(), type = (post.type_mesin || '').trim() || '-', line = lineDari();
    if (nama !== '' && line !== '') {
      await qp('INSERT INTO mesin (nama_unit, type_mesin, lokasi_line, lokasi) VALUES (?, ?, ?, ?)', [nama, type, line, line]);
      await catatLog(sesi, { aksi: 'TAMBAH', keterangan: `Tambah mesin: ${nama} (${line})`, ...MODUL });
      return alihkan(req, '/kerusakan?msg=mesin_added');
    }
    return htmlRes(await tampil(req, sesi, 'Nama Unit Mesin dan Pabrik wajib diisi!', 'danger'));
  }
  if (post.aksi_edit_mesin !== undefined) {
    const id = parseInt(post.id_mesin || 0, 10), nama = (post.nama_unit || '').trim(), type = (post.type_mesin || '').trim() || '-', line = lineDari();
    if (id > 0 && nama !== '' && line !== '') {
      await updateTercatat(sesi, 'mesin', 'id_mesin', id, 'UPDATE mesin SET nama_unit = ?, type_mesin = ?, lokasi_line = ?, lokasi = ? WHERE id_mesin = ?', [nama, type, line, line, id]);
      await catatLog(sesi, { aksi: 'UBAH', keterangan: `Edit mesin: ${nama} (${line})`, idData: id, ...MODUL });
      return alihkan(req, '/kerusakan?msg=mesin_updated');
    }
    return htmlRes(await tampil(req, sesi, 'Nama Unit Mesin dan Pabrik wajib diisi!', 'danger'));
  }
  if (post.aksi_hapus_mesin !== undefined) {
    const id = parseInt(post.id_mesin || 0, 10);
    if (id > 0) {
      const jml = Number(await qpNilai('SELECT COUNT(*) FROM riwayat_perbaikan WHERE id_mesin = ?', [id]));
      if (jml > 0) return alihkan(req, '/kerusakan?msg=mesin_used&jml=' + jml);
      await arsipHapus(sesi, 'mesin', 'id_mesin', id);
      await qp('DELETE FROM mesin WHERE id_mesin = ?', [id]);
      await catatLog(sesi, { aksi: 'HAPUS', keterangan: 'Hapus mesin', idData: id, ...MODUL });
      return alihkan(req, '/kerusakan?msg=mesin_deleted');
    }
  }
  return alihkan(req, '/kerusakan');
}

export async function GET(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  return htmlRes(await tampil(req, sesi, '', ''));
}

// Kondisi line (kondisiLineSql)
function kondisiLine(lineVal, params) {
  if (lineVal === '') return '';
  if (lineVal === 'LINE 1' || lineVal === 'Line 01') { params.push('LINE 1', 'Line 01', 'LINE 1'); return ' AND (r.line_perbaikan IN (?, ?) OR m.lokasi_line = ?)'; }
  if (lineVal === 'LINE 2' || lineVal === 'Line 02') { params.push('LINE 2', 'Line 02', 'LINE 2'); return ' AND (r.line_perbaikan IN (?, ?) OR m.lokasi_line = ?)'; }
  params.push(lineVal, lineVal); return ' AND (r.line_perbaikan = ? OR m.lokasi_line = ?)';
}
function kondisiStatus(statusVal, params) {
  if (statusVal === '') return '';
  params.push(statusVal.trim().toLowerCase()); return ' AND LOWER(TRIM(r.status)) = ?';
}

async function tampil(req, sesi, notifPesan, notifTipe) {
  const g = Object.fromEntries(new URL(req.url).searchParams);
  const now = sekarangWita();

  if (g.msg === 'mesin_added') { notifPesan = 'Unit mesin baru berhasil ditambahkan ke daftar master mesin!'; notifTipe = 'success'; }
  else if (g.msg === 'mesin_updated') { notifPesan = 'Data unit mesin berhasil diperbarui!'; notifTipe = 'success'; }
  else if (g.msg === 'mesin_deleted') { notifPesan = 'Unit mesin berhasil dihapus dari master mesin!'; notifTipe = 'success'; }
  else if (g.msg === 'mesin_used') { notifPesan = `Unit mesin tidak dapat dihapus karena masih memiliki ${parseInt(g.jml || 0, 10)} riwayat laporan kerusakan. Silakan edit saja namanya jika diperlukan.`; notifTipe = 'danger'; }

  let alertSp = [];
  try {
    alertSp = await q(`SELECT sp.*, m.nama_unit, (sp.tanggal_expired - CURRENT_DATE) AS sisa_hari FROM monitoring_sparepart sp JOIN sp_mesin m ON sp.id_sp_mesin = m.id_sp_mesin
                        WHERE sp.status_pakai = 'Aktif' AND (sp.tanggal_expired - CURRENT_DATE) <= 7 ORDER BY sisa_hari ASC`);
  } catch { /* lewati */ }

  const filterBulan = g.bulan !== undefined ? (g.bulan === 'all' || g.bulan === '' ? 'all' : String(g.bulan).padStart(2, '0')) : now.tanggal.slice(5, 7);
  let filterTahun;
  if (g.tahun !== undefined) {
    const raw = String(g.tahun).trim();
    if (raw === '' || ['all', 'semua tahun'].includes(raw.toLowerCase())) filterTahun = 'all';
    else filterTahun = raw.replace(/[^0-9]/g, '') || 'all';
  } else filterTahun = String(now.tahun);
  const filterLine = g.line !== undefined ? String(g.line) : '';
  const kel = filterLine.trim().toUpperCase() === 'UMUM' ? 'lokasi' : 'mesin';
  const filterStatus = g.status !== undefined ? String(g.status) : '';

  const dbYears = (await q('SELECT DISTINCT EXTRACT(YEAR FROM tanggal_mulai)::int AS thn FROM riwayat_perbaikan WHERE tanggal_mulai IS NOT NULL')).map((r) => r.thn);
  const daftarTahun = []; for (let y = 2035; y >= 2020; y--) daftarTahun.push(y);
  for (const dy of dbYears) if (dy > 0 && !daftarTahun.includes(dy)) daftarTahun.push(dy);
  daftarTahun.sort((a, b) => b - a);

  const daftarLine = ['LINE 1', 'LINE 2', 'PABRIK MORTAR'];
  for (const r of await q("SELECT DISTINCT lokasi_line FROM mesin WHERE COALESCE(jenis,'MESIN')='MESIN' AND lokasi_line IS NOT NULL AND lokasi_line != '' ORDER BY lokasi_line ASC")) if (!daftarLine.includes(r.lokasi_line)) daftarLine.push(r.lokasi_line);
  const semuaMesin = await q("SELECT * FROM mesin WHERE COALESCE(jenis,'MESIN')='MESIN' ORDER BY lokasi_line ASC, nama_unit ASC");
  const totalMesin = semuaMesin.length;

  const filterUmum = (params, pakaiBulan = true) => {
    let s = '';
    if (pakaiBulan && filterBulan !== 'all') { s += ' AND EXTRACT(MONTH FROM r.tanggal_mulai) = ?'; params.push(parseInt(filterBulan, 10)); }
    if (filterTahun !== 'all') { s += ' AND EXTRACT(YEAR FROM r.tanggal_mulai) = ?'; params.push(parseInt(filterTahun, 10)); }
    s += sqlKelompok('m', kel);
    s += kel === 'lokasi' ? '' : kondisiLine(filterLine, params);
    s += kondisiStatus(filterStatus, params);
    return s;
  };
  const pK = []; const totalKasus = Number(await qpNilai('SELECT COUNT(*) FROM riwayat_perbaikan r LEFT JOIN mesin m ON r.id_mesin = m.id_mesin WHERE 1=1' + filterUmum(pK), pK));
  const pT = []; const top5 = await qp('SELECT m.nama_unit, COUNT(r.id_perbaikan)::int AS total_rusak FROM riwayat_perbaikan r JOIN mesin m ON r.id_mesin = m.id_mesin WHERE 1=1' + filterUmum(pT) + ' GROUP BY r.id_mesin, m.nama_unit ORDER BY total_rusak DESC LIMIT 5', pT);
  const pR = []; const tren = await qp('SELECT EXTRACT(MONTH FROM r.tanggal_mulai)::int AS bln, COUNT(*)::int AS jml FROM riwayat_perbaikan r LEFT JOIN mesin m ON r.id_mesin = m.id_mesin WHERE 1=1' + filterUmum(pR, false) + ' GROUP BY EXTRACT(MONTH FROM r.tanggal_mulai)', pR);
  const trenValues = Array(12).fill(0); for (const t of tren) if (t.bln >= 1 && t.bln <= 12) trenValues[t.bln - 1] = t.jml;

  const labelBulan = filterBulan === 'all' ? 'Semua Bulan' : BULAN_NAMA[filterBulan] || '';
  const labelTahun = filterTahun === 'all' ? 'Semua Tahun' : filterTahun;
  const labelLine = kel === 'lokasi' ? 'PABRIK UMUM (Lokasi / Area)' : filterLine === '' ? 'Semua Pabrik' : namaPabrik(filterLine);
  const labelStatus = filterStatus === '' ? 'Semua Status' : filterStatus;
  const inputTahun = filterTahun === 'all' ? '' : filterTahun;
  const sl = (a, b) => (a === b ? 'selected' : '');
  const lblStyle = 'display: block; font-size: 11.5px; font-weight: 650; margin-bottom: 6px;';
  const opsiLine = daftarLine.map((ln) => `<option value="${h(ln)}">${h(namaPabrik(ln))}</option>`).join('');
  const tutupBtn = (fn) => `<button type="button" onclick="${fn}()" style="background: transparent; border: none; color: #94a3b8; font-size: 18px; cursor: pointer;"><i class="fa-solid fa-xmark"></i></button>`;
  const batalBtn = (fn) => `<button type="button" onclick="${fn}()" style="padding: 10px 16px; border-radius: 9px; background: rgba(51, 65, 85, 0.7); color: #cbd5e1; border: 1px solid rgba(148, 163, 184, 0.25); font-size: 13px; font-weight: 600; cursor: pointer;">Batal</button>`;
  const judulModal = 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 1px solid rgba(148, 163, 184, 0.16); padding-bottom: 12px;';

  const isi = `${kepala(sesi, 'Dashboard Tampilan Awal & Grafik')}
<div class="content-body">
  <div class="stats-grid">
    <div class="stat-card" style="display: flex; justify-content: space-between; align-items: center; gap: 12px;">
      <div><div class="stat-label">TOTAL UNIT MESIN</div><div class="stat-value">${nf(totalMesin)} Unit</div></div>
      <div style="display: flex; flex-direction: column; gap: 7px;">
        <button type="button" onclick="bukaModalMesin()" class="btn-tambah-mesin" title="Tambah Unit Mesin Baru Secara Manual"><i class="fa-solid fa-plus"></i> Tambah Mesin</button>
        <button type="button" onclick="bukaModalKelolaMesin()" class="btn-edit-mesin-card" title="Edit atau Hapus Data Mesin yang Sudah Ada"><i class="fa-solid fa-pen-to-square"></i> Edit / Hapus Mesin</button>
      </div>
    </div>
    <div class="stat-card"><div class="stat-label">KERUSAKAN (${h((labelBulan + ' ' + labelTahun).toUpperCase())})</div><div class="stat-value">${nf(totalKasus)} Kasus</div></div>
    <div class="stat-card"><div class="stat-label">STATUS SISTEM</div><div class="stat-value" style="color: #10b981; font-size: 22px; display: flex; align-items: center; gap: 8px; margin-top: 4px;"><i class="fa-solid fa-circle-check"></i> Normal / Aktif</div></div>
  </div>

  <div class="filter-bar">
    <form method="GET" action="/kerusakan" class="filter-controls" style="margin: 0;">
      <div class="filter-group"><label><i class="fa-regular fa-calendar"></i> Pilih Bulan</label>
        <select name="bulan" class="form-control" style="width: 145px; font-size: 13px;"><option value="all" ${sl(filterBulan, 'all')}>-- Semua Bulan --</option>
        ${Object.entries(BULAN_NAMA).map(([k, n]) => `<option value="${k}" ${sl(filterBulan, k)}>${n}</option>`).join('')}</select></div>
      <div class="filter-group"><label><i class="fa-solid fa-calendar-days"></i> Pilih / Ketik Tahun</label>
        <input type="text" name="tahun" id="inputTahunFilter" list="listTahunMantis" class="form-control" value="${h(inputTahun)}" placeholder="Semua Tahun / Ketik..." autocomplete="off" onfocus="this.select()" style="width: 145px; font-size: 13px;">
        <datalist id="listTahunMantis"><option value="Semua Tahun">${daftarTahun.map((t) => `<option value="${t}">`).join('')}</datalist></div>
      <div class="filter-group"><label><i class="fa-solid fa-industry"></i> Pabrik</label>
        <select name="line" class="form-control" style="width: 185px; font-size: 13px;"><option value="" ${sl(filterLine, '')}>-- Semua Pabrik --</option>
        ${daftarLine.map((ln) => `<option value="${h(ln)}" ${sl(filterLine, ln)}>${h(namaPabrik(ln))}</option>`).join('')}
        <option value="UMUM" ${kel === 'lokasi' ? 'selected' : ''}>PABRIK UMUM (Lokasi / Area)</option></select></div>
      <div class="filter-group"><label><i class="fa-solid fa-list-check"></i> Status</label>
        <select name="status" class="form-control" style="width: 235px; font-size: 13px;"><option value="" ${sl(filterStatus, '')}>-- Semua Status --</option>
        ${['Preventive', 'Perbaikan', 'Pergantian', 'Mengganggu Produksi', 'Tidak Mengganggu Produksi'].map((s) => `<option value="${s}" ${sl(filterStatus, s)}>${s}</option>`).join('')}</select></div>
      <div class="filter-group" style="justify-content: flex-end; padding-top: 16px;"><div style="display: flex; gap: 8px;">
        <button type="submit" class="btn-action" style="padding: 9px 15px; cursor: pointer;"><i class="fa-solid fa-filter"></i> Terapkan</button>
        <a href="/kerusakan?bulan=all&tahun=all&line=&status=" class="btn-action" style="background: rgba(148, 163, 184, 0.15); border: 1px solid var(--card-border); padding: 9px 13px;" title="Tampilkan Semua Data">Reset</a>
      </div></div>
    </form>
    <div style="font-size: 12px; color: var(--text-muted); text-align: right;">Filter Aktif:<br><strong style="color: #fff;">${h(labelLine)}</strong> • <span style="color: #f59e0b;">${h(labelStatus)}</span> • <span style="color: var(--sky);">${h(labelBulan + ' ' + labelTahun)}</span></div>
  </div>

  <div class="charts-grid">
    <div class="chart-panel">
      <div class="chart-header"><div class="chart-title"><i class="fa-solid fa-chart-column"></i> Top 5 ${kel === 'lokasi' ? 'Lokasi' : 'Mesin'} Sering Rusak</div>
        <span class="chart-badge">${h(labelLine)} • ${h(labelStatus)} • ${h(labelBulan + ' ' + labelTahun)}</span></div>
      ${top5.length ? '<div class="chart-canvas-wrapper"><canvas id="topMesinChart"></canvas></div>'
    : '<div style="height: 290px; display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--text-muted); font-size: 13px; text-align: center;"><i class="fa-solid fa-folder-open" style="font-size: 36px; margin-bottom: 10px; opacity: 0.5;"></i>Tidak ada data kerusakan mesin pada periode, bagian pabrik, &amp; status ini.</div>'}
    </div>
    <div class="chart-panel">
      <div class="chart-header"><div class="chart-title"><i class="fa-solid fa-chart-line"></i> Tren Kerusakan Per Bulan</div><span class="chart-badge">${h(labelLine)} • ${h(labelStatus)} • Tahun ${h(labelTahun)}</span></div>
      <div class="chart-canvas-wrapper"><canvas id="trenBulananChart"></canvas></div>
    </div>
  </div>
</div>`;

  const modal = `
<div id="modalTambahMesin" class="modal-mesin-overlay" role="dialog" aria-modal="true"><div class="modal-mesin-box">
  <div style="${judulModal}"><h3 style="margin: 0; font-size: 16px; font-weight: 700; color: #fff; display: flex; align-items: center; gap: 8px;"><i class="fa-solid fa-gears" style="color: #FFC800;"></i> Tambah Unit Mesin Baru</h3>${tutupBtn('tutupModalMesin')}</div>
  <form method="POST" action="/kerusakan"><input type="hidden" name="aksi_tambah_mesin" value="1">
    <div style="margin-bottom: 14px;"><label style="${lblStyle} color: #FFC800;">Pabrik *</label>
      <select name="lokasi_line" id="pilihLineMesin" class="form-control" required onchange="cekLineBaru()"><option value="">-- Pilih Lokasi Pabrik --</option>${opsiLine}<option value="__LAINNYA__">+ Tambah Lokasi / Line Baru...</option></select></div>
    <div id="boxLineBaru" style="display: none; margin-bottom: 14px;"><label style="${lblStyle} color: #f59e0b;">Nama Lokasi / Line Baru *</label><input type="text" name="lokasi_line_baru" id="inputLineBaru" class="form-control" placeholder="Contoh: WORKSHOP / UTILITY"></div>
    <div style="margin-bottom: 14px;"><label style="${lblStyle} color: #cbd5e1;">Nama Unit Mesin *</label><input type="text" name="nama_unit" class="form-control" placeholder="Contoh: BALLMILL KAPUR / CONVEYOR 03" required style="text-transform: uppercase;"></div>
    <div style="margin-bottom: 20px;"><label style="${lblStyle} color: #cbd5e1;">Tipe / Spesifikasi Mesin (Opsional)</label><input type="text" name="type_mesin" class="form-control" placeholder="Kosongkan atau isi tipe/kapasitas mesin..."></div>
    <div style="display: flex; gap: 10px; justify-content: flex-end;">${batalBtn('tutupModalMesin')}<button type="submit" class="btn-tambah-mesin" style="padding: 10px 18px; font-size: 13px;"><i class="fa-solid fa-floppy-disk"></i> Simpan Mesin</button></div>
  </form>
</div></div>

<div id="modalKelolaMesin" class="modal-mesin-overlay" role="dialog" aria-modal="true"><div class="modal-kelola-box">
  <div style="${judulModal.replace('16px', '14px')}"><h3 style="margin: 0; font-size: 16px; font-weight: 700; color: #fff; display: flex; align-items: center; gap: 8px;"><i class="fa-solid fa-pen-to-square" style="color: #fbbf24;"></i> Kelola, Edit &amp; Hapus Unit Mesin (${totalMesin} Unit)</h3>${tutupBtn('tutupModalKelolaMesin')}</div>
  <div style="display: flex; gap: 10px; margin-bottom: 12px; flex-wrap: wrap;">
    <input type="text" id="cariMesinInput" class="form-control" placeholder="🔍 Ketik nama mesin yang ingin diedit/hapus..." onkeyup="filterTabelKelolaMesin()" style="flex: 1; min-width: 220px; font-size: 13px;">
    <select id="filterLineKelola" class="form-control" onchange="filterTabelKelolaMesin()" style="width: 190px; font-size: 13px;"><option value="">-- Semua Pabrik --</option>${daftarLine.map((ln) => `<option value="${h(ln.toUpperCase())}">${h(namaPabrik(ln))}</option>`).join('')}</select>
  </div>
  <div style="overflow-y: auto; border: 1px solid rgba(148, 163, 184, 0.18); border-radius: 10px; flex: 1;">
    <table class="tabel-kelola-mesin" id="tabelKelolaMesin"><thead><tr><th style="width: 45px;">No</th><th style="width: 145px;">Bagian / Line</th><th>Nama Unit Mesin</th><th style="width: 150px;">Tipe / Spesifikasi</th><th style="width: 135px; text-align: center;">Aksi</th></tr></thead>
    <tbody>${semuaMesin.map((m, i) => `<tr data-line="${h(String(m.lokasi_line ?? '').toUpperCase())}"><td>${i + 1}</td>
      <td><span style="padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; background: rgba(255,200,0, 0.14); color: #FFD940;">${h(namaPabrik(m.lokasi_line ?? ''))}</span></td>
      <td style="font-weight: 600; color: #fff;">${h(m.nama_unit)}</td><td style="color: #94a3b8;">${h(m.type_mesin ?? '-')}</td>
      <td style="text-align: center;"><div style="display: inline-flex; gap: 6px;">
        <button type="button" onclick='bukaModalEditMesin(${Number(m.id_mesin)}, ${h(js(m.nama_unit ?? ''))}, ${h(js(m.type_mesin ?? '-'))}, ${h(js(m.lokasi_line ?? ''))})' style="background: rgba(245, 158, 11, 0.18); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.4); border-radius: 6px; padding: 5px 9px; font-size: 11.5px; font-weight: 600; cursor: pointer;" title="Edit Mesin Ini"><i class="fa-solid fa-pen"></i> Edit</button>
        <button type="button" onclick='konfirmasiHapusMesin(${Number(m.id_mesin)}, ${h(js(m.nama_unit ?? ''))})' style="background: rgba(239, 68, 68, 0.18); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.4); border-radius: 6px; padding: 5px 8px; font-size: 11.5px; cursor: pointer;" title="Hapus Mesin Ini"><i class="fa-solid fa-trash"></i></button>
      </div></td></tr>`).join('')}</tbody></table>
  </div>
</div></div>

<form id="formHapusMesinGlobal" method="POST" action="/kerusakan" style="display: none;"><input type="hidden" name="aksi_hapus_mesin" value="1"><input type="hidden" name="id_mesin" id="hapusIdMesinInput"></form>

<div id="modalFormEditMesin" class="modal-mesin-overlay" role="dialog" aria-modal="true" style="z-index: 10000;"><div class="modal-mesin-box">
  <div style="${judulModal}"><h3 style="margin: 0; font-size: 16px; font-weight: 700; color: #fbbf24; display: flex; align-items: center; gap: 8px;"><i class="fa-solid fa-pen-to-square"></i> Edit Data Unit Mesin</h3>${tutupBtn('tutupModalEditMesin')}</div>
  <form method="POST" action="/kerusakan"><input type="hidden" name="aksi_edit_mesin" value="1"><input type="hidden" name="id_mesin" id="editIdMesin">
    <div style="margin-bottom: 14px;"><label style="${lblStyle} color: #FFC800;">Pabrik *</label>
      <select name="lokasi_line" id="editPilihLineMesin" class="form-control" required onchange="cekEditLineBaru()"><option value="">-- Pilih Lokasi Pabrik --</option>${opsiLine}<option value="__LAINNYA__">+ Tambah Lokasi / Line Baru...</option></select></div>
    <div id="boxEditLineBaru" style="display: none; margin-bottom: 14px;"><label style="${lblStyle} color: #f59e0b;">Nama Lokasi / Line Baru *</label><input type="text" name="lokasi_line_baru" id="inputEditLineBaru" class="form-control" placeholder="Contoh: WORKSHOP / UTILITY"></div>
    <div style="margin-bottom: 14px;"><label style="${lblStyle} color: #cbd5e1;">Nama Unit Mesin *</label><input type="text" name="nama_unit" id="editNamaUnit" class="form-control" required style="text-transform: uppercase;"></div>
    <div style="margin-bottom: 20px;"><label style="${lblStyle} color: #cbd5e1;">Tipe / Spesifikasi Mesin (Opsional)</label><input type="text" name="type_mesin" id="editTypeMesin" class="form-control"></div>
    <div style="display: flex; gap: 10px; justify-content: flex-end;">${batalBtn('tutupModalEditMesin')}<button type="submit" class="btn-tambah-mesin" style="padding: 10px 18px; font-size: 13px; background: linear-gradient(135deg, #f59e0b, #d97706);"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button></div>
  </form>
</div></div>`;

  let notif = '';
  if (notifPesan) {
    notif = `<script>window.addEventListener('DOMContentLoaded', function () { if (typeof window.tampilNotifMantis === 'function') window.tampilNotifMantis(${js(notifTipe === 'success' ? 'Berhasil' : 'Perhatian')}, ${js(notifPesan)}, ${js(notifTipe)}); });</script>`;
  } else if (alertSp.length) {
    const t = alertSp[0], s = Number(t.sisa_hari);
    const ket = s < 0 ? `lewat ${Math.abs(s)} hari` : s === 0 ? 'habis hari ini' : `sisa ${s} hari`;
    const teks = `Terdapat ${alertSp.length} sparepart mendekati batas umur maksimal. Prioritas tertinggi: ${t.nama_sparepart} pada mesin ${t.nama_unit} (${t.lokasi_line}) — ${ket}.`;
    notif = `<script>window.addEventListener('DOMContentLoaded', function () { if (!sessionStorage.getItem('mantis_sp_alert_shown') && typeof window.tampilNotifMantis === 'function') { sessionStorage.setItem('mantis_sp_alert_shown', '1'); window.tampilNotifMantis('Peringatan Umur Sparepart', ${js(teks)}, 'danger'); } });</script>`;
  }

  return halaman({
    req, sesi, judul: 'Dashboard Tampilan Awal & Grafik',
    head: '<script src="/assets/vendor/chartjs/chart.umd.min.js"></script><link rel="stylesheet" href="/assets/css/hal/kerusakan.css?v=1">',
    isi,
    akhir: modal + scriptKerusakan({ topLabels: top5.map((r) => r.nama_unit), topValues: top5.map((r) => r.total_rusak), trenValues }) + notif,
  });
}
