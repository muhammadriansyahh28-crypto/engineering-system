// FORM PERMINTAAN PERBAIKAN MESIN & TOOLING (FPP) — ditarik otomatis dari Produksi, termasuk yang tanda tangannya belum lengkap.
// Data dibaca langsung dari Produksi setiap halaman dibuka, sehingga tanda tangan baru otomatis ikut ter-update.
import { h, BULAN_KAPITAL, htmlRes, alihkan } from '@/lib/php';
import { halaman, kepala } from '@/lib/kerangka';
import { sesiAdmin } from '@/lib/fungsi';
import { sekarangWita } from '@/lib/format';
import { produksiTersambung, fppProduksi } from '@/lib/clients/production';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;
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
    return htmlRes(cetak(f, g.ttd === 'basah' ? 'basah' : 'digital', `/laporan-2-fpp?bulan=${bulan}&tahun=${tahun}&cetak=${encodeURIComponent(f.id)}`));
  }

  // Filter tanda tangan: lengkap | belum | belum:<peran>
  const ttd = String(g.ttd ?? '');
  if (ttd === 'lengkap') data = data.filter((f) => !lewat(f).length);
  else if (ttd) data = data.filter((f) => (f.signatures || []).some((s) => s.peran === ttd && sudah(s)));   // yang SUDAH tanda tangan pada peran itu
  const jenis = ['Mesin', 'Tooling'].includes(g.jenis) ? g.jenis : '';
  if (jenis) data = data.filter((f) => String(f.jenis) === jenis);
  const q = String(g.q ?? '').trim().toLowerCase();
  if (q) data = data.filter((f) => [f.fppNo, f.mesin, f.pemohon, f.bagian, f.uraianKerusakan, f.permintaan].join(' ').toLowerCase().includes(q));

  const opsiBulan = Object.entries(BULAN_KAPITAL).map(([k, n]) => `<option value="${k}" ${bulan === k ? 'selected' : ''}>${n}</option>`).join('');
  let opsiTahun = ''; for (let y = now.tahun; y >= 2024; y--) opsiTahun += `<option value="${y}" ${tahun === y ? 'selected' : ''}>${y}</option>`;
  const opsiTtd = [['', 'Semua status tanda tangan'], ['pemohon', 'Operator'], ['kabid_peminta', 'Kabid Produksi'], ['kabid_penerima', 'Kabid Engineering'], ['management', 'Management'], ['lengkap', 'Lengkap']]
    .map(([v, l]) => `<option value="${h(v)}" ${ttd === v ? 'selected' : ''}>${h(l)}</option>`).join('');
  const INISIAL = { pemohon: 'OP', kabid_peminta: 'KP', kabid_penerima: 'KE', management: 'MG' };
  const bulat = (s) => `<span title="${h(s.label || s.jabatan || s.peran)}${sudah(s) ? ' — ' + h(s.namaPejabat || s.nama || '') + ' · ' + h(s.tanggal || '') : ' — belum'}" style="width:34px;height:34px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;background:${sudah(s) ? 'rgba(16,185,129,.2)' : 'rgba(148,163,184,.22)'};color:${sudah(s) ? '#10b981' : '#94a3b8'}">${h(INISIAL[s.peran] || String(s.jabatan || s.peran).slice(0, 2).toUpperCase())}</span>`;
  const rantai = (arr) => arr.map((s, i) => (i ? `<span style="width:18px;height:3px;border-radius:2px;background:${sudah(arr[i - 1]) && sudah(s) ? '#10b981' : 'rgba(148,163,184,.45)'}"></span>` : '') + bulat(s)).join('');
  const baris = data.length ? data.map((f, i) => {
    const sg = f.signatures || [], jml = sg.filter(sudah).length;
    return `<tr>
      <td style="text-align:center;font-weight:700">${i + 1}</td>
      <td style="text-align:center"><a href="/laporan-2-fpp?bulan=${bulan}&tahun=${tahun}&cetak=${encodeURIComponent(f.id)}" target="_blank" title="Cetak FPP" style="display:inline-flex;align-items:center;justify-content:center;width:38px;height:34px;border:1px solid rgba(148,163,184,.55);border-radius:8px;color:inherit;text-decoration:none"><i class="fa-solid fa-print"></i></a></td>
      <td style="white-space:nowrap"><b>${dmy(f.tanggal)}</b><div style="font-size:12px;color:var(--text-muted);margin-top:2px">${h(f.nomor)}</div></td>
      <td><b>${h(f.mesin)}</b><div style="font-size:12px;color:var(--text-muted);margin-top:2px">${h([f.line, f.pemohon || f.bagian].filter(Boolean).join(' · '))}</div></td>
      <td><div style="display:flex;align-items:center;gap:0">${rantai(sg)}</div><div style="font-size:12px;margin-top:5px;color:${jml === sg.length && sg.length ? '#10b981' : '#d97706'}">${jml}/${sg.length} ditandatangani</div></td></tr>`;
  }).join('') : `<tr><td colspan="5" style="text-align:center;padding:30px">${galat ? 'Data dari Produksi belum bisa dibaca: ' + h(galat) : 'Tidak ada FPP untuk filter ini.'}</td></tr>`;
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
    <div style="overflow-x:auto"><table class="table-mantis tb-all" id="tabelLaporan" data-paginasi="mati" style="width:100%;min-width:0"><thead><tr><th style="background:#FFFBEA !important;color:#9a6b00 !important;text-align:center;width:4%">No.</th><th style="background:#FFFBEA !important;color:#9a6b00 !important;text-align:center;width:7%">Cetak</th><th style="background:#FFFBEA !important;color:#9a6b00 !important;width:18%">Tanggal / No. FPP</th><th style="background:#FFFBEA !important;color:#9a6b00 !important;">Mesin / Pemohon</th><th style="background:#FFFBEA !important;color:#9a6b00 !important;width:28%">Tanda tangan</th></tr></thead><tbody>${baris}</tbody></table></div>
  </div>
</div>`;
  return htmlRes(await halaman({ req, sesi, judul: 'Form Permintaan Perbaikan (FPP)', head: '<link rel="stylesheet" href="/assets/css/hal/laporan.css?v=1">', isi }));
}

// Surat cetak FPP — tata letak MENIRU persis form FR-ENG-PS05-01 (A4 mendatar). Isi dari Produksi; tanda tangan terisi bila sudah.
const LOGO = '<img src="/assets/img/logo-axel-fpp.png" alt="AXEL" style="height:62px;width:auto">';
function cetak(f, mode = 'digital', urlDasar = '') {
  const KODE = ['PRODQ', 'ENG', 'FG', 'MS', 'HET', 'LOG', 'HRGA', 'MORTAR'];
  const daftar = (pil) => KODE.map((k) => (k === String(pil || '').toUpperCase() ? '<b><u>' + k + '</u></b>' : k)).join('/');
  const kt = (peran) => (f.signatures || []).find((x) => x.peran === peran) || {};
  const GAMBAR = { kabid_peminta: '/assets/img/ttd-kabid-peminta.png', kabid_penerima: '/assets/img/ttd-kabid-penerima.png' };
  const ttd = (peran, label, bawah) => {
    const s = kt(peran), ok = sudah(s), img = GAMBAR[peran];
    // Digital: gambar tanda tangan tercetak bila peran itu sudah menandatangani di Produksi. Basah: ruang dikosongkan untuk dicoret manual.
    const isi = ok && mode === 'digital' ? (img ? '<img src="' + img + '" alt="tanda tangan" class="ttdimg' + (peran === 'kabid_peminta' ? ' pm' : '') + '">' : '<div class="sah">✔ ditandatangani digital</div>') : '';
    const nama = ok ? (s.namaPejabat || s.nama) : (peran === 'pemohon' ? s.nama : '');
    return `<td><div class="lb">${label}</div><div class="ruang">${isi}</div><div style="font-weight:700;height:17px">${h(nama || '')}</div><div style="font-size:10.5px;height:14px">${ok ? h(s.tanggal || dmy(s.signedAt)) : ''}</div><i>${bawah}</i></td>`;
  };
  const jp = String(f.jenisPermintaan || '').toLowerCase();
  const kotak = (on) => '<span class="kt">' + (on ? '✔' : '') + '</span>';
  const noFpp = h(f.nomor || f.fppNo || '');
  return `<!doctype html><html><head><meta charset="utf-8"><title>FPP ${h(f.fppNo || f.mesin)}</title><style>
@page{size:A4 landscape;margin:8mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;font-size:13.5px;color:#000;margin:0}.frame{border:2px solid #000;height:732px;display:flex;flex-direction:column;padding:0}.grow{flex:1;display:flex;flex-direction:column}.grow table.mt{flex:1;height:100%}
table{border-collapse:collapse}
.hd{width:100%;border:0;border-bottom:1px solid #000}.hd td{border:1px solid #000;vertical-align:middle}
.hd .lg{width:13%;text-align:center;height:72px}.hd .jd{text-align:center;font-weight:800;font-size:19px;letter-spacing:.5px}
.hd .dk{width:22%;padding:0}.dk table{width:100%}.dk td{white-space:nowrap;border:0;border-bottom:1px solid #000;font-size:11px;padding:0 4px;line-height:1.4}.dk tr:last-child td{border-bottom:0}
.nm{display:flex;justify-content:space-between;padding:14px 10px 0 18px}.nm .pt{line-height:1.4}.nm .no{width:60%;padding-top:2px}
.ket{display:flex;justify-content:space-between;padding:6px 18px 0 22px}.ket td{padding:3px 6px 3px 0;vertical-align:top}.gr{display:inline-block;width:380px;border-bottom:1px solid #000;font-weight:700;min-height:14px}
.cb{display:flex;gap:90px;align-items:flex-start;padding-top:6px;margin-right:30px}.kt{display:inline-block;width:18px;height:18px;border:1px solid #000;text-align:center;line-height:16px;font-weight:800;vertical-align:middle;margin-right:14px}
.dr{padding:2px 22px 10px;line-height:1.7}.dr div span{display:inline-block;width:80px}
table.mt{width:calc(100% - 20px);margin:0 10px;border:1px solid #000;table-layout:fixed}table.mt th{border:1px solid #000;padding:8px 2px;font-weight:800;font-size:12.5px}table.mt td{border-left:1px solid #000;border-right:1px solid #000;padding:8px;vertical-align:top}
.tt{width:100%;text-align:center;margin-top:10px}.tt td{width:25%;vertical-align:top}.lb{margin-bottom:4px}.ttdimg{max-height:70px;max-width:150px}.ttdimg.pm{max-height:none;max-width:none;height:94px;margin:-8px 0}.ttdimg{mix-blend-mode:multiply;filter:contrast(1.7) brightness(1.12)}.ruang{height:78px;display:flex;align-items:center;justify-content:center}.sah{font-size:11px;color:#047857;line-height:1.35}
.cat{width:62%;border:1px solid #000;height:74px;padding:4px 6px;margin:6px 0 0 10px;font-weight:700}
.note{font-size:12px;margin:6px 0 4px 10px;line-height:1.45}
.noprint{padding:10px;text-align:center}.noprint{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap}.noprint .tb{display:inline-flex;align-items:center;gap:6px;padding:9px 18px;border-radius:10px;font:700 14px Arial;text-decoration:none;cursor:pointer;border:1px solid #cbd5e1;color:#1f2937;background:#fff}.noprint .utama{background:#FFC800;border-color:#E0AC00;color:#111}.noprint .abu{background:#f3f4f6}.noprint .lbl{font:700 13px Arial;margin-left:14px;color:#374151}.noprint .seg{display:inline-flex;border:1px solid #cbd5e1;border-radius:10px;overflow:hidden}.noprint .seg a{padding:9px 16px;font:700 13px Arial;text-decoration:none;color:#374151;background:#fff}.noprint .seg a+a{border-left:1px solid #cbd5e1}.noprint .seg a.on{background:#FFC800;color:#111}.noprint small{color:#6b7280}@media screen{body{background:#cbd5e1}.noprint{background:#fff;position:sticky;top:0;z-index:5;box-shadow:0 1px 4px rgba(0,0,0,.15)}.sheet{width:1062px;margin:16px auto 30px;background:#fff;padding:0;box-shadow:0 4px 18px rgba(0,0,0,.25)}}@media print{.noprint{display:none}.sheet{width:auto;padding:0}}</style></head><body>
<div class="noprint"><a href="${urlDasar.split('&cetak')[0]}" class="tb abu"><i>←</i> Kembali</a><button onclick="window.print()" class="tb utama">🖨 Cetak</button><span class="lbl">Tanda tangan:</span><span class="seg"><a href="${urlDasar}&ttd=digital" class="${mode === 'digital' ? 'on' : ''}">✍ Digital (gambar)</a><a href="${urlDasar}&ttd=basah" class="${mode === 'basah' ? 'on' : ''}">🖋 Basah (kosong)</a></span><small>kertas A4, mendatar</small></div>
<div class="sheet"><div class="frame"><table class="hd"><tr><td class="lg">${LOGO}</td><td class="jd">FORM PERMINTAAN PERBAIKAN MESIN &amp; TOOLING</td><td class="dk"><table>
<tr><td>No. Dok.</td><td>: FR-ENG-PS05-01</td></tr><tr><td>Tgl. Pembuatan</td><td>: 18-Mei-22</td></tr><tr><td>Revisi</td><td>: 03</td></tr><tr><td>Tgl. Revisi</td><td>: 08-Okt-2024</td></tr><tr><td>Halaman</td><td>: 1 dari 1</td></tr></table></td></tr></table>
<div class="nm"><div class="pt"><b>PT. MAJUPERKASA INDONESIA</b><br>Jl. Raya Bentok Kampung, Kec Bati-Bati</div><div class="no">No. ${noFpp}</div></div>
<div class="ket"><table>
 <tr><td>Tanggal Permintaan</td><td>:</td><td><span class="gr">${f.tanggalText ? h(f.tanggalText) : dmy(f.tanggal)}</span></td></tr>
 <tr><td>Estimasi Selesai</td><td>:</td><td><span class="gr">${f.estimasiSelesai ? dmy(f.estimasiSelesai) + ' ' + jamWita(f.estimasiSelesai) + ' WITA' : ''}</span></td></tr>
 <tr><td colspan="3">(Dari Peminta)</td></tr>
 <tr><td style="padding-top:10px">Dari</td><td style="padding-top:10px">:</td><td style="padding-top:10px">${daftar(f.dari)}</td></tr>
 <tr><td>Ditujukan</td><td>:</td><td>${daftar(f.ditujukan)}</td></tr></table>
 <div class="cb"><div>${kotak(jp.startsWith('perbaikan'))}Perbaikan</div><div>${kotak(jp.startsWith('pembuatan'))}Pembuatan</div></div></div>
<div style="height:8px"></div>
<div class="grow"><table class="mt"><colgroup><col style="width:4%"><col style="width:20%"><col style="width:5%"><col style="width:16%"><col style="width:18%"><col style="width:19%"><col></colgroup>
 <thead><tr><th>No.</th><th>PERMINTAAN</th><th>QTY</th><th>PENYEBAB MASALAH</th><th>TINDAKAN PERBAIKAN</th><th>TINDAKAN PENCEGAHAN</th><th>KETERANGAN</th></tr></thead>
 <tbody><tr><td style="text-align:center">1</td><td><b>${h(f.mesin)}</b><br>${nl(f.permintaan)}</td><td style="text-align:center">${h(f.qty ?? '')}</td><td>${nl(f.uraianKerusakan)}</td><td>${nl(f.tindakanPerbaikan)}</td><td>${nl(f.tindakanPencegahan)}</td><td>${nl(f.keterangan)}</td></tr></tbody></table></div>
<table class="tt"><tr>${ttd('pemohon', 'Dibuat Oleh,', '(Operator / User)')}${ttd('kabid_peminta', 'Disetujui Oleh,', '(Kabid Peminta)')}${ttd('kabid_penerima', 'Diterima Oleh,', '(Kabid Penerima)')}${ttd('management', 'Diketahui,', '(Management)')}</tr></table>
<div class="cat">Catatan :</div>
<div class="note">Note :<br>Pada kolom Permintaan, Penyebab Masalah dan Qty diisi oleh User<br>Pada kolom Tindakan Perbaikan &amp; Tindakan Pencegahan diisi oleh Tim Engineering-Maintenance</div></div></div>
</body></html>`;
}
