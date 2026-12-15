// FORM PERMINTAAN PERBAIKAN MESIN & TOOLING (FPP) — ditarik otomatis dari Produksi, termasuk yang tanda tangannya belum lengkap.
// Data dibaca langsung dari Produksi setiap halaman dibuka, sehingga tanda tangan baru otomatis ikut ter-update.
import { h, BULAN_KAPITAL, htmlRes, alihkan } from '@/lib/php';
import { halaman, kepala } from '@/lib/kerangka';
import { sesiAdmin } from '@/lib/fungsi';
import { sekarangWita } from '@/lib/format';
import { produksiTersambung, fppProduksi } from '@/lib/clients/production';

export const dynamic = 'force-dynamic';
const nl = (s) => h(s ?? '').replace(/\r?\n/g, '<br>');
const tglWita = (iso) => (iso ? new Date(Date.parse(iso) + 8 * 3600000).toISOString().slice(0, 10) : '');
const dmy = (iso) => { const t = tglWita(iso); return t ? t.split('-').reverse().join('/') : ''; };
const jamWita = (iso) => (iso ? new Date(Date.parse(iso) + 8 * 3600000).toISOString().slice(11, 16).replace(':', '.') : '');
const sudah = (s) => !!s.signedAt;
const lewat = (f) => (f.signatures || []).filter((s) => !sudah(s));

async function ambil(bulan, tahun) {
  const akhir = String(new Date(Date.UTC(tahun, parseInt(bulan, 10), 0)).getUTCDate()).padStart(2, '0');
  const d = await fppProduksi(`${tahun}-${bulan}-01`, `${tahun}-${bulan}-${akhir}`);
  return [...(d.fpp ?? [])].sort((a, b) => String(a.tanggal).localeCompare(String(b.tanggal)));
}

export async function GET(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const g = Object.fromEntries(new URL(req.url).searchParams);
  const now = sekarangWita();
  const bulan = String((String(g.bulan ?? '').replace(/\D/g, '') || now.tanggal.slice(5, 7))).padStart(2, '0');
  const tahun = parseInt(String(g.tahun ?? '').replace(/\D/g, '') || now.tahun, 10);
  let data = [], galat = '';
  if (!produksiTersambung()) galat = 'Sambungan ke aplikasi Produksi belum diatur.';
  else { try { data = await ambil(bulan, tahun); } catch (e) { galat = e.message; } }

  if (g.cetak) {
    const f = data.find((x) => x.id === g.cetak);
    if (!f) return htmlRes('<meta charset="utf-8"><body style="font-family:sans-serif;padding:30px">FPP tidak ditemukan pada periode ini.</body>');
    return htmlRes(cetak(f));
  }

  // Filter tanda tangan: lengkap | belum | belum:<peran>
  const ttd = String(g.ttd ?? '');
  const peranAda = [...new Set(data.flatMap((f) => (f.signatures || []).map((s) => [s.peran, s.jabatan])).map((x) => x.join('|')))].map((x) => x.split('|'));
  if (ttd === 'lengkap') data = data.filter((f) => !lewat(f).length);
  else if (ttd === 'belum') data = data.filter((f) => lewat(f).length);
  else if (ttd.startsWith('belum:')) data = data.filter((f) => lewat(f).some((s) => s.peran === ttd.slice(6)));
  const jenis = ['Mesin', 'Tooling'].includes(g.jenis) ? g.jenis : '';
  if (jenis) data = data.filter((f) => String(f.jenis) === jenis);
  const q = String(g.q ?? '').trim().toLowerCase();
  if (q) data = data.filter((f) => [f.fppNo, f.mesin, f.pemohon, f.bagian, f.uraianKerusakan, f.permintaan].join(' ').toLowerCase().includes(q));

  const opsiBulan = Object.entries(BULAN_KAPITAL).map(([k, n]) => `<option value="${k}" ${bulan === k ? 'selected' : ''}>${n}</option>`).join('');
  let opsiTahun = ''; for (let y = now.tahun; y >= 2024; y--) opsiTahun += `<option value="${y}" ${tahun === y ? 'selected' : ''}>${y}</option>`;
  const opsiTtd = [['', 'Semua status tanda tangan'], ['lengkap', 'Tanda tangan LENGKAP'], ['belum', 'Belum lengkap']]
    .concat((data.length ? peranAda : [['kabid_peminta', 'Kabid Peminta'], ['kabid_penerima', 'Kabid Penerima'], ['management', 'Management']]).filter(([p]) => p !== 'pemohon').map(([p, j]) => ['belum:' + p, 'Belum TTD: ' + j]))
    .map(([v, l]) => `<option value="${h(v)}" ${ttd === v ? 'selected' : ''}>${h(l)}</option>`).join('');
  const ikon = (s) => `<span title="${h(s.label)}${sudah(s) ? ' — ' + h(s.namaPejabat || s.nama || '') + ' · ' + h(s.tanggal || '') : ' — belum'}" style="display:inline-flex;align-items:center;gap:4px;margin:1px 4px 1px 0;padding:2px 7px;border-radius:99px;font-size:10.5px;font-weight:700;background:${sudah(s) ? 'rgba(16,185,129,.18)' : 'rgba(148,163,184,.2)'};color:${sudah(s) ? '#10b981' : '#94a3b8'}"><i class="fa-solid ${sudah(s) ? 'fa-circle-check' : 'fa-circle'}"></i>${h(s.jabatan || s.peran)}</span>`;
  const baris = data.length ? data.map((f, i) => {
    const kurang = lewat(f).length;
    return `<tr>
      <td style="text-align:center">${i + 1}</td><td style="text-align:center">${dmy(f.tanggal)}</td>
      <td style="text-align:center">${h(f.fppNo || '-')}</td>
      <td><b>${h(f.mesin)}</b><div style="font-size:10px;color:var(--text-muted)">${h(f.jenis)} · ${h(f.line || '')}</div></td>
      <td>${nl(f.permintaan)}</td><td>${nl(f.uraianKerusakan)}</td><td>${nl(f.tindakanPerbaikan)}</td>
      <td>${h(f.pemohon)}<div style="font-size:10px;color:var(--text-muted)">${h(f.bagian)}</div></td>
      <td>${(f.signatures || []).map(ikon).join('')}<div style="font-size:10.5px;margin-top:3px;font-weight:700;color:${kurang ? '#f59e0b' : '#10b981'}">${kurang ? 'Menunggu ' + kurang + ' TTD' : 'Lengkap'}</div></td>
      <td style="text-align:center"><a href="/laporan-2-fpp?bulan=${bulan}&tahun=${tahun}&cetak=${encodeURIComponent(f.id)}" target="_blank" class="btn-action" style="padding:6px 10px;font-size:12px"><i class="fa-solid fa-print"></i> Cetak</a></td></tr>`;
  }).join('') : `<tr><td colspan="10" style="text-align:center;padding:30px">${galat ? 'Data dari Produksi belum bisa dibaca: ' + h(galat) : 'Tidak ada FPP untuk filter ini.'}</td></tr>`;
  const nLengkap = data.filter((f) => !lewat(f).length).length;

  const isi = `${kepala(sesi, 'Form Permintaan Perbaikan (FPP)')}
<div class="content-body">
  <div class="filter-box panel" style="margin-bottom:25px;padding:20px">
    <form method="GET" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0">
      <select name="bulan" class="form-control" style="width:auto">${opsiBulan}</select>
      <select name="tahun" class="form-control" style="width:auto">${opsiTahun}</select>
      <select name="jenis" class="form-control" style="width:auto"><option value="">Mesin &amp; Tooling</option><option ${jenis === 'Mesin' ? 'selected' : ''}>Mesin</option><option ${jenis === 'Tooling' ? 'selected' : ''}>Tooling</option></select>
      <select name="ttd" class="form-control" style="width:auto">${opsiTtd}</select>
      <input type="text" name="q" class="form-control" style="width:200px" placeholder="🔍 Cari mesin / pemohon / uraian..." value="${h(g.q ?? '')}">
      <button type="submit" class="btn-action"><i class="fa-solid fa-filter"></i> Filter</button>
    </form>
  </div>
  <div class="panel">
    <h2 style="font-size:16px;color:#fff;margin:0 0 6px"><i class="fa-solid fa-file-signature" style="color:var(--sky)"></i> FPP ${BULAN_KAPITAL[bulan] || ''} ${tahun} <small style="font-weight:400;opacity:.7">(${data.length} form · ${nLengkap} lengkap · ${data.length - nLengkap} menunggu tanda tangan)</small></h2>
    <div style="font-size:12px;color:var(--text-muted);margin-bottom:12px">Data diambil langsung dari Produksi setiap halaman dibuka, jadi tanda tangan yang baru masuk di Produksi otomatis ikut ter-update di sini dan di hasil cetak.</div>
    <div style="overflow-x:auto"><table class="table-mantis" data-paginasi="mati"><thead><tr>
      <th>No.</th><th>Tanggal</th><th>No. FPP</th><th>Mesin / Tooling</th><th>Permintaan</th><th>Uraian Kerusakan</th><th>Tindakan Perbaikan</th><th>Pemohon</th><th>Tanda Tangan</th><th>Cetak</th>
    </tr></thead><tbody>${baris}</tbody></table></div>
  </div>
</div>`;
  return htmlRes(await halaman({ req, sesi, judul: 'Form Permintaan Perbaikan (FPP)', head: '<link rel="stylesheet" href="/assets/css/hal/laporan.css?v=1">', isi }));
}

// Surat cetak FPP (A4). Kolom tanda tangan: nama + tanggal bila sudah, kosong bila belum.
function cetak(f) {
  const sg = (f.signatures || []).map((s) => `<td class="tt"><div class="lb">${h(s.label)}</div><div class="ruang">${sudah(s) ? `<div class="sah">✔ Ditandatangani digital</div>` : ''}</div>
    <div class="nm">${h((sudah(s) ? (s.namaPejabat || s.nama) : (s.peran === 'pemohon' ? s.nama : '')) || '')}</div><div class="jb">${h(s.jabatan || '')}</div><div class="tg">${sudah(s) ? 'Tgl: ' + h(s.tanggal || dmy(s.signedAt)) : 'Tgl: ........'}</div></td>`).join('');
  const rw = (k, v) => `<tr><th>${k}</th><td>${v}</td></tr>`;
  return `<!doctype html><html><head><meta charset="utf-8"><title>FPP ${h(f.fppNo || f.mesin)}</title><style>
@page{size:A4;margin:12mm}body{font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#000;margin:0}
.kop{display:flex;justify-content:space-between;align-items:center;border:2px solid #000;padding:8px 12px}.kop h1{font-size:16px;margin:0;text-align:center;flex:1}.kop small{font-size:10px}
table.d{width:100%;border-collapse:collapse;margin-top:8px}table.d th,table.d td{border:1px solid #000;padding:6px 8px;vertical-align:top;text-align:left}table.d th{width:28%;background:#f2f2f2}
table.t{width:100%;border-collapse:collapse;margin-top:12px;table-layout:fixed}table.t td{border:1px solid #000;text-align:center;vertical-align:top;padding:6px}
.ruang{height:70px;display:flex;align-items:center;justify-content:center}.sah{color:#047857;font-size:10px;font-weight:700}.lb{font-weight:700;font-size:11px;min-height:28px}.nm{font-weight:700;border-top:1px solid #000;padding-top:4px}.jb,.tg{font-size:10.5px}
.noprint{padding:10px;text-align:center}@media print{.noprint{display:none}}</style></head><body>
<div class="noprint"><button onclick="window.print()" style="padding:8px 18px;font-weight:700">Cetak</button></div>
<div class="kop"><small>PT. MAJUPERKASA INDONESIA<br>BATA RINGAN AXEL</small><h1>FORM PERMINTAAN PERBAIKAN<br>MESIN &amp; TOOLING</h1><small>No. FPP: <b>${h(f.fppNo || '-')}</b><br>Tgl: ${dmy(f.tanggal)}</small></div>
<table class="d">
${rw('Tanggal / Jam', h(f.tanggalText || dmy(f.tanggal) + ' ' + jamWita(f.tanggal)))}${rw('Dari → Ditujukan', h((f.dari || '-') + ' → ' + (f.ditujukan || '-')))}
${rw('Pemohon / Bagian', h((f.pemohon || '-') + ' / ' + (f.bagian || '-')))}${rw('Jenis', h(f.jenis) + ' — ' + h(f.jenisPermintaan || ''))}
${rw('Mesin / Tooling', h(f.mesin) + (f.area ? ' (' + h(f.area) + ')' : '') + (f.line ? ' · ' + h(f.line) : ''))}${rw('Qty / Prioritas', h(f.qty ?? '-') + ' / ' + h(f.prioritas || '-'))}
${rw('Permintaan', nl(f.permintaan))}${rw('Uraian Kerusakan', nl(f.uraianKerusakan))}${rw('Tindakan Perbaikan', nl(f.tindakanPerbaikan))}${rw('Tindakan Pencegahan', nl(f.tindakanPencegahan))}
${rw('Estimasi Selesai', f.estimasiSelesai ? dmy(f.estimasiSelesai) + ' ' + jamWita(f.estimasiSelesai) : '-')}${rw('Keterangan', nl(f.keterangan))}
</table>
<table class="t"><tr>${sg}</tr></table>
</body></html>`;
}
