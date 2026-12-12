// =====================================================================
// LEMBAR RIWAYAT PERMESINAN (terjemahan riwayat-mesin.php)
// =====================================================================
import { q, qp, qp1 } from '@/lib/db';
import { h, jam5, dmy, htmlRes, alihkan } from '@/lib/php';
import { halaman, kepala } from '@/lib/kerangka';
import { sesiAdmin, sqlKelompok, kopExcel, lineBaku, namaPabrik } from '@/lib/fungsi';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const g = Object.fromEntries(new URL(req.url).searchParams);
  let idMesin = parseInt(g.id || 0, 10) || 0;
  const jenis = g.jenis ?? 'berkas';
  let kel = g.kel === 'lokasi' ? 'lokasi' : 'mesin';
  if (idMesin > 0) {
    const jx = await qp1("SELECT COALESCE(jenis,'MESIN') AS j FROM mesin WHERE id_mesin = ?", [idMesin]);
    if (jx) kel = jx.j === 'LOKASI' ? 'lokasi' : 'mesin';
  }
  const semuaMesin = await q('SELECT * FROM mesin WHERE 1=1' + sqlKelompok('mesin', kel) + ' ORDER BY nama_unit ASC');
  const jmlDok = Object.fromEntries((await q('SELECT id_mesin, COUNT(*)::int AS n FROM riwayat_perbaikan WHERE ada_berkas_dokumen = 1 GROUP BY id_mesin')).map((r) => [r.id_mesin, r.n]));
  if (idMesin <= 0 && semuaMesin.length) {
    const first = (await q('SELECT r.id_mesin FROM riwayat_perbaikan r JOIN mesin m ON m.id_mesin = r.id_mesin WHERE r.ada_berkas_dokumen = 1' + sqlKelompok('m', kel) + ' LIMIT 1'))[0];
    idMesin = first ? Number(first.id_mesin) : Number(semuaMesin[0].id_mesin);
  }
  const mesin = (await qp1('SELECT * FROM mesin WHERE id_mesin = ?', [idMesin])) || { id_mesin: 0, nama_unit: 'Belum Ada Data Mesin', type_mesin: 'Standard', lokasi: '-' };
  let sql = 'SELECT * FROM riwayat_perbaikan WHERE id_mesin = ?';
  if (jenis === 'berkas') sql += ' AND ada_berkas_dokumen = 1';
  sql += ' ORDER BY tanggal_mulai ASC, waktu_mulai ASC NULLS FIRST';
  const data = await qp(sql, [idMesin]);
  const lineDisplay = namaPabrik(mesin.lokasi ? mesin.lokasi : data[0]?.line_perbaikan ?? 'Line 01');

  // ---------- Ekspor Excel FR-ENG-PS05-05 ----------
  if (g.export === 'excel') {
    let o = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><style>'
      + 'table { border-collapse: collapse; width: 100%; font-family: Arial, sans-serif; font-size: 9pt; } th, td { border: 1px solid #000; padding: 5px; vertical-align: middle; } .center { text-align: center; } .bold { font-weight: bold; }'
      + '</style></head><body><table>'
      + `<tr><td colspan="2" rowspan="4" class="center bold">PT. MAJUPERKASA INDONESIA</td><td colspan="2" rowspan="4" class="center bold" style="font-size:12pt;">RIWAYAT MESIN ${jenis === 'berkas' ? '(BERKAS DOKUMEN RESMI)' : ''}</td><td class="bold">No. Dok.</td><td>: FR-ENG-PS05-05</td></tr>`
      + '<tr><td class="bold">Tgl. Pembuatan</td><td>: 18-Mei-22</td></tr><tr><td class="bold">Revisi</td><td>: 00</td></tr><tr><td class="bold">Halaman</td><td>: 1 dari 1</td></tr>'
      + `<tr><td colspan="6" class="bold">Nama unit : ${h(mesin.nama_unit)} (Line : ${h(lineDisplay)})</td></tr><tr><td colspan="6" class="bold">Type mesin : ${h(mesin.type_mesin ?? 'Standard')}</td></tr>`
      + '<tr style="background:#f2f2f2;" class="center bold"><th>NO</th><th>Tanggal</th><th colspan="2">Jenis Perbaikan (Trouble & Action)</th><th>Waktu</th><th>Keterangan</th></tr>';
    data.forEach((r, i) => {
      const jp = String(r.trouble ?? '').trim() !== '' && r.trouble !== '-' ? r.trouble + ' - ' + r.action : r.action;
      o += `<tr><td class="center">${i + 1}</td><td class="center">${dmy(r.tanggal_mulai)}</td><td colspan="2">${h(jp)}</td><td class="center">${jam5(r.waktu_mulai)} - ${jam5(r.waktu_selesai)}</td><td>${h(r.keterangan ?? '-')}</td></tr>`;
    });
    o += '</table></body></html>';
    return new Response(o, { headers: { 'Content-Type': 'application/vnd.ms-excel; charset=utf-8', 'Content-Disposition': `attachment; filename=Riwayat_Mesin_${String(mesin.nama_unit).replace(/[^A-Za-z0-9-]/g, '_')}.xls` } });
  }

  const tombolKel = (k, ikon, label, aktifCss) => `<a href="/riwayat-mesin?kel=${k}&jenis=${encodeURIComponent(jenis)}" style="padding:7px 14px;border-radius:8px;font-size:12.5px;font-weight:700;text-decoration:none;${kel === k ? aktifCss : 'background:rgba(148,163,184,.15);color:#94a3b8;'}"><i class="fa-solid ${ikon}"></i> ${label}</a>`;
  let barisData = '';
  const total = Math.max(18, data.length);
  for (let i = 0; i < total; i++) {
    const r = data[i];
    if (r) {
      const tr = String(r.trouble ?? '').trim(), ac = String(r.action ?? '').trim();
      const jp = tr !== '' && tr !== '-' ? tr + ' — ' + ac : ac;
      let ket = String(r.keterangan ?? '').trim(); if (ket === '' || ket === '-') ket = 'Teknisi: ' + (r.technician ?? '-');
      barisData += `<tr class="data-row"><td style="text-align: center;">${i + 1}</td><td style="text-align: center;">${dmy(r.tanggal_mulai)}</td><td>${h(jp)}</td><td style="text-align: center;">${jam5(r.waktu_mulai)} - ${jam5(r.waktu_selesai)}</td><td>${h(ket)}</td></tr>`;
    } else barisData += `<tr class="data-row"><td style="text-align: center;">${i + 1}</td><td></td><td></td><td></td><td></td></tr>`;
  }

  const isi = `${kepala(sesi, 'Lembar Riwayat Permesinan')}
<div class="content-body">
  <div class="top-toolbar" style="max-width: 1050px; margin: 0 auto 18px auto;">
    <div class="toolbar-group"><a href="/laporan" class="btn-pill"><i class="fa-solid fa-arrow-left"></i> Kembali</a></div>
    <div class="toolbar-group">
      <a href="/riwayat-mesin?id=${idMesin}&jenis=semua" class="btn-pill ${jenis === 'semua' ? 'active-blue' : ''}"><i class="fa-solid fa-list"></i> Semua Riwayat</a>
      <a href="/riwayat-mesin?id=${idMesin}&jenis=berkas" class="btn-pill ${jenis === 'berkas' ? 'active-blue' : ''}"><i class="fa-solid fa-folder-open"></i> Khusus Berkas Dokumen</a>
    </div>
    <div class="toolbar-group">
      <a href="/riwayat-mesin?id=${idMesin}&jenis=${encodeURIComponent(jenis)}&export=excel" class="btn-pill btn-green"><i class="fa-solid fa-file-excel"></i> Ekspor Excel</a>
      <button onclick="window.print()" class="btn-pill btn-sky"><i class="fa-solid fa-print"></i> Cetak PDF</button>
    </div>
  </div>
  <div class="machine-selector-bar" style="max-width: 1050px; margin: 0 auto 18px auto; background: rgba(16, 23, 38, 0.7); padding: 12px 18px; border-radius: 10px; border: 1px solid var(--card-border); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
    <div style="display:flex;gap:6px;margin-right:6px;">${tombolKel('mesin', 'fa-gear', 'Per Mesin', 'background:#FFC800;color:#fff;')}${tombolKel('lokasi', 'fa-location-dot', 'Per Lokasi', 'background:#f59e0b;color:#1a1200;')}</div>
    <form method="GET" id="formMesinCari" style="display: flex; align-items: center; gap: 10px; margin: 0; flex-wrap: wrap;" autocomplete="off">
      <input type="hidden" name="kel" value="${kel}"><input type="hidden" name="jenis" value="${h(jenis)}"><input type="hidden" name="id" id="idMesinCari" value="${idMesin}">
      <label style="font-size: 12px; font-weight: 600; color: var(--sky);"><i class="fa-solid ${kel === 'lokasi' ? 'fa-location-dot' : 'fa-industry'}"></i> Cari / Pilih ${kel === 'lokasi' ? 'Lokasi' : 'Mesin'}:</label>
      <input type="text" id="mesinCari" list="daftarMesinCari" class="form-control" style="width: 340px; font-size: 12.5px;" placeholder="${kel === 'lokasi' ? 'Ketik nama lokasi, mis. jalan pabrik...' : 'Ketik nama mesin, mis. ballmill...'}"
        value="${h((mesin.nama_unit ?? '') + (mesin.lokasi_line && kel === 'mesin' ? ' — ' + lineBaku(mesin.lokasi_line) : ''))}" onfocus="this.select()">
      <datalist id="daftarMesinCari">${semuaMesin.map((m) => { const n = jmlDok[m.id_mesin] || 0; return `<option value="${h(m.nama_unit + (kel === 'mesin' ? ' — ' + lineBaku(m.lokasi_line) : ''))}" data-id="${Number(m.id_mesin)}">${n > 0 ? `${n} berkas` : ''}</option>`; }).join('')}</datalist>
      <span id="infoMesinCari" style="font-size: 11.5px; color: var(--text-muted);">Ketik lalu pilih dari daftar — halaman langsung pindah ke mesin itu.</span>
    </form>
    <div style="font-size: 12px; color: var(--text-muted);">Total tercatat: <strong style="color: #fff;">${data.length}</strong> riwayat ${jenis === 'berkas' ? '(dari kotak centang Ada Berkas di Laporan Per Bulan)' : ''}</div>
  </div>
  <div class="paper-sheet">
    <table class="form-table">
      <tr><td colspan="4" style="padding: 0; border: 0;">${kopExcel('RIWAYAT MESIN', [['No. Dok.', 'FR-ENG-P05-55'], ['Tgl. Pembuatan', '18-Mei-22'], ['Revisi', '00'], ['Halaman', '1 dari 1']], [], jenis === 'berkas' ? '(Berkas Dokumen Resmi)' : '')}</td></tr>
      <tr class="info-row"><td colspan="4">${kel === 'lokasi' ? 'Nama lokasi : ' + h(mesin.nama_unit) : 'Nama unit : ' + h(mesin.nama_unit) + ' (' + h(lineDisplay) + ')'}</td></tr>
      <tr class="info-row"><td colspan="4">${kel === 'lokasi' ? 'Jenis : Lokasi / Area' : 'Type mesin : ' + h(mesin.type_mesin ?? 'Standard')}</td></tr>
    </table>
    <table class="form-table" style="border-top: none;">
      <thead><tr class="data-header"><th style="width: 6%;">NO</th><th style="width: 14%;">Tanggal</th><th style="width: 44%;">Jenis Perbaikan (Trouble & Action)</th><th style="width: 16%;">Waktu</th><th style="width: 20%;">Keterangan</th></tr></thead>
      <tbody>${barisData}</tbody>
    </table>
  </div>
</div>`;
  const akhir = `<script>
  (function () {
    const inp = document.getElementById('mesinCari'), idEl = document.getElementById('idMesinCari'), info = document.getElementById('infoMesinCari'), form = document.getElementById('formMesinCari');
    if (!inp) return;
    const opsi = [...document.querySelectorAll('#daftarMesinCari option')];
    const norm = t => t.trim().toLowerCase();
    function cari() {
      const v = norm(inp.value); if (!v) return null;
      let o = opsi.find(x => norm(x.value) === v);
      if (!o) { const k = opsi.filter(x => norm(x.value).includes(v)); if (k.length === 1) o = k[0]; else info.textContent = k.length > 1 ? k.length + ' mesin cocok — pilih salah satu dari daftar.' : 'Mesin tidak ditemukan.'; }
      return o;
    }
    function pindah(o) { if (!o || o.dataset.id === idEl.value) return; idEl.value = o.dataset.id; form.submit(); }
    inp.addEventListener('input', () => { const o = opsi.find(x => norm(x.value) === norm(inp.value)); if (o) pindah(o); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); pindah(cari()); } });
    inp.addEventListener('change', () => pindah(cari()));
  })();
  </script>`;
  return htmlRes(await halaman({ req, sesi, judul: 'Lembar Riwayat Permesinan', head: '<link rel="stylesheet" href="/assets/css/hal/riwayat-mesin.css?v=1">', isi, akhir }));
}
