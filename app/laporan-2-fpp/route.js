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

const ROMAWI = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
/** Nomor FPP otomatis: NNN/FPP/<DARI>/<BULAN ROMAWI>/<TAHUN>. Urutan mulai 001 lagi setiap awal bulan (berdasarkan tanggal permintaan). */
function beriNomor(daftar) {
  const cnt = {};
  for (const f of [...daftar].sort((x, y) => String(x.tanggal).localeCompare(String(y.tanggal)) || String(x.id).localeCompare(String(y.id)))) {
    const t = tglWita(f.tanggal), k = t.slice(0, 7);
    cnt[k] = (cnt[k] || 0) + 1;
    f.nomor = String(cnt[k]).padStart(3, '0') + '/FPP/' + (f.dari || '-') + '/' + ROMAWI[parseInt(t.slice(5, 7), 10)] + '/' + t.slice(0, 4);
  }
  return daftar;
}
async function ambil(bulan, tahun) {
  const akhir = String(new Date(Date.UTC(tahun, parseInt(bulan, 10), 0)).getUTCDate()).padStart(2, '0');
  const d = await fppProduksi(`${tahun}-${bulan}-01`, `${tahun}-${bulan}-${akhir}`);
  return beriNomor([...(d.fpp ?? [])].sort((a, b) => String(a.tanggal).localeCompare(String(b.tanggal))));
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
  const ikon = (s) => `<span title="${h(s.label)}${sudah(s) ? ' — ' + h(s.namaPejabat || s.nama || '') + ' · ' + h(s.tanggal || '') : ' — belum'}" style="display:flex;align-items:center;gap:5px;padding:3px 8px;border-radius:8px;font-size:11.5px;font-weight:700;line-height:1.2;background:${sudah(s) ? 'rgba(16,185,129,.16)' : 'rgba(148,163,184,.18)'};color:${sudah(s) ? '#059669' : '#64748b'}"><i class="fa-solid ${sudah(s) ? 'fa-circle-check' : 'fa-circle-minus'}"></i>${h(s.jabatan || s.peran)}</span>`;
  const bar = (lb, v) => (v ? `<div style="margin-bottom:5px"><span style="display:block;font-size:10.5px;font-weight:800;letter-spacing:.3px;color:#9a7400;text-transform:uppercase">${lb}</span>${nl(v)}</div>` : '');
  const baris = data.length ? data.map((f, i) => {
    const kurang = lewat(f).length;
    return `<tr>
      <td style="text-align:center;font-weight:700">${i + 1}</td>
      <td style="white-space:nowrap"><b>${dmy(f.tanggal)}</b><div style="font-size:11.5px;color:var(--text-muted);margin-top:3px">${h(f.nomor)}</div></td>
      <td><b style="font-size:14px">${h(f.mesin)}</b><div style="font-size:11.5px;color:var(--text-muted);margin-top:2px">${h(f.jenis)} · ${h(f.line || '')}</div><div style="font-size:11.5px;margin-top:6px">${h(f.pemohon || '-')}<br><span style="color:var(--text-muted)">${h(f.bagian || '')}</span></div></td>
      <td style="min-width:300px;line-height:1.45">${bar('Permintaan', f.permintaan)}${bar('Penyebab / uraian kerusakan', f.uraianKerusakan)}${bar('Tindakan perbaikan', f.tindakanPerbaikan)}${bar('Tindakan pencegahan', f.tindakanPencegahan)}</td>
      <td style="min-width:180px"><div style="display:flex;flex-direction:column;gap:4px">${(f.signatures || []).map(ikon).join('')}</div><div style="font-size:12px;margin-top:6px;font-weight:800;color:${kurang ? '#d97706' : '#059669'}">${kurang ? 'Menunggu ' + kurang + ' tanda tangan' : 'Tanda tangan lengkap'}</div></td>
      <td style="text-align:center"><a href="/laporan-2-fpp?bulan=${bulan}&tahun=${tahun}&cetak=${encodeURIComponent(f.id)}" target="_blank" class="btn-action" style="padding:8px 14px;font-size:13px"><i class="fa-solid fa-print"></i> Cetak</a></td></tr>`;
  }).join('') : `<tr><td colspan="6" style="text-align:center;padding:30px">${galat ? 'Data dari Produksi belum bisa dibaca: ' + h(galat) : 'Tidak ada FPP untuk filter ini.'}</td></tr>`;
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
    <div style="overflow-x:auto"><table class="table-mantis" data-paginasi="mati" style="width:100%"><thead><tr><th style="background:#FFF4C2;color:#5c4400;font-weight:800;font-size:12.5px;padding:12px 10px;text-align:left;">No.</th><th style="background:#FFF4C2;color:#5c4400;font-weight:800;font-size:12.5px;padding:12px 10px;text-align:left;">Tanggal / No. FPP</th><th style="background:#FFF4C2;color:#5c4400;font-weight:800;font-size:12.5px;padding:12px 10px;text-align:left;">Mesin / Pemohon</th><th style="background:#FFF4C2;color:#5c4400;font-weight:800;font-size:12.5px;padding:12px 10px;text-align:left;">Rincian Permintaan</th><th style="background:#FFF4C2;color:#5c4400;font-weight:800;font-size:12.5px;padding:12px 10px;text-align:left;">Tanda Tangan</th><th style="background:#FFF4C2;color:#5c4400;font-weight:800;font-size:12.5px;padding:12px 10px;text-align:left;">Cetak</th></tr></thead><tbody>${baris}</tbody></table></div>
  </div>
</div>`;
  return htmlRes(await halaman({ req, sesi, judul: 'Form Permintaan Perbaikan (FPP)', head: '<link rel="stylesheet" href="/assets/css/hal/laporan.css?v=1">', isi }));
}

// Surat cetak FPP — tata letak MENIRU persis form FR-ENG-PS05-01 (A4 mendatar). Isi dari Produksi; tanda tangan terisi bila sudah.
const LOGO = '<img src="/assets/img/logo-axel-fpp.png" alt="AXEL" style="height:62px;width:auto">';
function cetak(f) {
  const KODE = ['PRODQ', 'ENG', 'FG', 'MS', 'HET', 'LOG', 'HRGA', 'MORTAR'];
  const daftar = (pil) => KODE.map((k) => (k === String(pil || '').toUpperCase() ? '<b><u>' + k + '</u></b>' : k)).join('/');
  const kt = (peran) => (f.signatures || []).find((x) => x.peran === peran) || {};
  const ttd = (peran, label, bawah) => { const s = kt(peran), ok = sudah(s); return `<td><div class="lb">${label}</div><div class="ruang">${ok ? '<div class="sah">✔ ditandatangani digital<br><b>' + h(s.namaPejabat || s.nama || '') + '</b><br>' + h(s.tanggal || dmy(s.signedAt)) + '</div>' : (peran === 'pemohon' && s.nama ? '<div class="sah" style="color:#000"><b>' + h(s.nama) + '</b></div>' : '')}</div><i>${bawah}</i></td>`; };
  const jp = String(f.jenisPermintaan || '').toLowerCase();
  const kotak = (on) => '<span class="kt">' + (on ? '✔' : '') + '</span>';
  const noFpp = h(f.nomor || f.fppNo || '');
  return `<!doctype html><html><head><meta charset="utf-8"><title>FPP ${h(f.fppNo || f.mesin)}</title><style>
@page{size:A4 landscape;margin:8mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;font-size:13.5px;color:#000;margin:0}.frame{border:2px solid #000;height:732px;display:flex;flex-direction:column;padding:0}.grow{flex:1;display:flex;flex-direction:column}.grow table.mt{flex:1;height:100%}
table{border-collapse:collapse}
.hd{width:100%;border:0;border-bottom:1px solid #000}.hd td{border:1px solid #000;vertical-align:middle}
.hd .lg{width:13%;text-align:center;height:72px}.hd .jd{text-align:center;font-weight:800;font-size:19px;letter-spacing:.5px}
.hd .dk{width:17%;padding:0}.dk table{width:100%}.dk td{border:0;border-bottom:1px solid #000;font-size:11px;padding:0 4px;line-height:1.4}.dk tr:last-child td{border-bottom:0}
.nm{display:flex;justify-content:space-between;padding:14px 10px 0 18px}.nm .pt{line-height:1.4}.nm .no{width:60%;padding-top:2px}
.ket{display:flex;justify-content:space-between;padding:6px 18px 0 22px}.ket td{padding:3px 6px 3px 0;vertical-align:top}.gr{display:inline-block;width:380px;border-bottom:1px solid #000;font-weight:700;min-height:14px}
.cb{display:flex;gap:90px;align-items:flex-start;padding-top:6px;margin-right:30px}.kt{display:inline-block;width:18px;height:18px;border:1px solid #000;text-align:center;line-height:16px;font-weight:800;vertical-align:middle;margin-right:14px}
.dr{padding:2px 22px 10px;line-height:1.7}.dr div span{display:inline-block;width:80px}
table.mt{width:calc(100% - 20px);margin:0 10px;border:1px solid #000;table-layout:fixed}table.mt th{border:1px solid #000;padding:8px 2px;font-weight:800;font-size:14px}table.mt td{border-left:1px solid #000;border-right:1px solid #000;padding:8px;vertical-align:top}
.tt{width:100%;text-align:center;margin-top:10px}.tt td{width:25%;vertical-align:top}.lb{margin-bottom:4px}.ruang{height:78px;display:flex;align-items:center;justify-content:center}.sah{font-size:11px;color:#047857;line-height:1.35}
.cat{width:62%;border:1px solid #000;height:74px;padding:4px 6px;margin:6px 0 0 10px;font-weight:700}
.note{font-size:12px;margin:6px 0 4px 10px;line-height:1.45}
.noprint{padding:8px;text-align:center}@media print{.noprint{display:none}}</style></head><body>
<div class="noprint"><button onclick="window.print()" style="padding:8px 18px;font-weight:700">Cetak</button> <small>(kertas A4, mendatar / landscape)</small></div>
<div class="frame"><table class="hd"><tr><td class="lg">${LOGO}</td><td class="jd">FORM PERMINTAAN PERBAIKAN MESIN &amp; TOOLING</td><td class="dk"><table>
<tr><td>No. Dok.</td><td>: FR-ENG-PS05-01</td></tr><tr><td>Tgl. Pembuatan</td><td>: 18-Mei-22</td></tr><tr><td>Revisi</td><td>: 03</td></tr><tr><td>Tgl. Revisi</td><td>: 08-Okt-2024</td></tr><tr><td>Halaman</td><td>: 1 dari 1</td></tr></table></td></tr></table>
<div class="nm"><div class="pt"><b>PT. MAJUPERKASA INDONESIA</b><br>Jl. Raya Bentok Kampung, Kec Bati-Bati</div><div class="no">No. ${noFpp}</div></div>
<div class="ket"><table>
 <tr><td>Tanggal Permintaan</td><td>:</td><td><span class="gr">${f.tanggalText ? h(f.tanggalText) : dmy(f.tanggal)}</span></td></tr>
 <tr><td>Estimasi Selesai</td><td>:</td><td><span class="gr">${f.estimasiSelesai ? dmy(f.estimasiSelesai) + ' ' + jamWita(f.estimasiSelesai) + ' WITA' : ''}</span></td></tr>
 <tr><td colspan="3">(Dari Peminta)</td></tr></table>
 <div class="cb"><div>${kotak(jp.startsWith('perbaikan'))}Perbaikan</div><div>${kotak(jp.startsWith('pembuatan'))}Pembuatan</div></div></div>
<div class="dr"><div><span>Dari</span>: ${daftar(f.dari)}</div><div><span>Ditujukan</span>: ${daftar(f.ditujukan)}</div></div>
<div class="grow"><table class="mt"><colgroup><col style="width:4%"><col style="width:20%"><col style="width:5%"><col style="width:16%"><col style="width:18%"><col style="width:19%"><col></colgroup>
 <thead><tr><th>No.</th><th>PERMINTAAN</th><th>QTY</th><th>PENYEBAB MASALAH</th><th>TINDAKAN PERBAIKAN</th><th>TINDAKAN PENCEGAHAN</th><th>KETERANGAN</th></tr></thead>
 <tbody><tr><td style="text-align:center">1</td><td><b>${h(f.mesin)}</b><br>${nl(f.permintaan)}</td><td style="text-align:center">${h(f.qty ?? '')}</td><td>${nl(f.uraianKerusakan)}</td><td>${nl(f.tindakanPerbaikan)}</td><td>${nl(f.tindakanPencegahan)}</td><td>${nl(f.keterangan)}</td></tr></tbody></table></div>
<table class="tt"><tr>${ttd('pemohon', 'Dibuat Oleh,', '(Operator / User)')}${ttd('kabid_peminta', 'Disetujui Oleh,', '(Kabid Peminta)')}${ttd('kabid_penerima', 'Diterima Oleh,', '(Kabid Penerima)')}${ttd('management', 'Diketahui,', '(Management)')}</tr></table>
<div class="cat">Catatan :</div>
<div class="note">Note :<br>Pada kolom Permintaan, Penyebab Masalah dan Qty diisi oleh User<br>Pada kolom Tindakan Perbaikan &amp; Tindakan Pencegahan diisi oleh Tim Engineering-Maintenance</div></div>
</body></html>`;
}
