// HASIL TERJEMAHAN OTOMATIS dari cetak-permintaan-barang.php (baris 33-113) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplCetakPR(V) {
  let { arrBulan, bulan, tahun, jenis, cari, baris, spanTgl, spanPr, jmlKirim, jmlBeli, labelJenis, fQty } = V;
  let o = '';
  o += `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<title>Rekap Permintaan `;
  o += _s(labelJenis);
  o += ` Engineering — `;
  o += _s(arrBulan?.[bulan] + ' ' + tahun);
  o += `</title>
<link rel="stylesheet" href="/assets/vendor/inter/inter.css">
<style>
    @page { size: A4 landscape; margin: 6mm 7mm 7mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { margin: 0; font-family: Inter, Arial, sans-serif; color: #111827; background: #e5e7eb; }
    .kertas { width: 279mm; min-height: 190mm; margin: 14px auto; background: #fff; padding: 9mm; box-shadow: 0 6px 24px rgba(0,0,0,.18); }
    /* ---- KOP OPSI B ---- */
    .atas { display: flex; align-items: center; gap: 16px; padding-bottom: 4px; }
    .atas img { width: 44mm; }
    .atas .pt { flex: 1; border-left: 3px solid #f7d030; padding-left: 14px; }
    .atas .pt b { font-size: 15pt; color: #0f2a4a; display: block; }
    .atas .pt span { font-size: 8pt; color: #4b5563; line-height: 1.5; }
    .dok { border: 1.5px solid #0f2a4a; font-size: 8pt; border-collapse: collapse; min-width: 58mm; }
    .dok td { border: 1px solid #0f2a4a; padding: 2.5px 7px; color: #0f2a4a; }
    .dok td:first-child { font-weight: 700; background: #0f2a4a; color: #fff; }
    .bar { background: #0f2a4a; color: #fff; display: flex; justify-content: space-between; align-items: center; padding: 8px 14px; border-bottom: 4px solid #f7d030; }
    .bar b { font-size: 13pt; letter-spacing: .4px; }
    .bar span { font-size: 9.5pt; font-weight: 700; color: #f7d030; }
    .ringkas { display: flex; gap: 18px; font-size: 8.5pt; color: #0f2a4a; margin: 9px 0 0; padding-left: 9px; border-left: 4px solid #f7d030; font-weight: 700; }
    /* ---- TABEL ---- */
    table.data { width: 100%; border-collapse: collapse; font-size: 7.5pt; line-height: 1.2; margin-top: 5px; }
    table.data th { background: #0f2a4a; color: #fff; padding: 3px 3px; font-size: 7pt; border: 1px solid #0f2a4a; border-bottom: 3px solid #f7d030; text-align: center; }
    table.data td { border: 1px solid #c7d0dc; padding: 2px 3px; vertical-align: middle; }
    table.data tbody tr:nth-child(even) td { background: #f1f4f9; }
    table.data td.c { text-align: center; }
    table.data td.v { text-align: center; font-weight: 800; color: #0f2a4a; font-size: 8.5pt; }
    table.data td.nama { font-weight: 600; }
    table.data td.tgl, table.data td.pr { background: #fff !important; font-weight: 700; color: #0f2a4a; }
    thead { display: table-header-group; }
    /* Jangan "avoid" pada tr: sel Tanggal/No. PR yang di-merge (rowspan) ikut tak boleh terpotong sehingga loncat ke halaman baru dan meninggalkan ruang kosong. */
    tr, table.data td { break-inside: auto; page-break-inside: auto; }
    .kosong { text-align: center; padding: 28px; color: #6b7280; }
    .ttd { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 10px; font-size: 8pt; text-align: center; page-break-inside: avoid; }
    .ttd .garis { margin-top: 34px; border-top: 1px solid #111; padding-top: 3px; font-weight: 700; }
    .alat { text-align: center; margin: 12px; }
    .alat button { background: #0f2a4a; color: #fff; border: 0; border-bottom: 3px solid #f7d030; padding: 9px 18px; border-radius: 8px; font: 700 13px Inter, Arial; cursor: pointer; }
    @media print { body { background: #fff; } .kertas { box-shadow: none; margin: 0; width: auto; min-height: 0; padding: 0; } .bar { padding: 4px 9px; } .ringkas { margin-top: 5px; } .alat { display: none; } }
</style>
<link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css"><style>
.no-print-bar{background:#0f172a;color:#fff;padding:11px 22px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;position:sticky;top:0;z-index:100;border-bottom:3px solid #FFC800;font:600 13px Inter,Arial,sans-serif}
.no-print-bar .btn-nav{padding:8px 15px;border-radius:7px;border:none;font:600 13px Inter,Arial,sans-serif;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:7px;color:#fff}
@media print{.no-print-bar{display:none!important}}
</style>
</head>
<body onload="setTimeout(() => window.print(), 400)">
<div class="no-print-bar">
  <a href="/permintaan-barang" class="btn-nav" style="background:#334155" onclick="if(history.length>1&&document.referrer){history.back();return false}"><i class="fa-solid fa-arrow-left"></i> Kembali</a>
  <span>Permintaan Barang</span>
  <button onclick="window.print()" class="btn-nav" style="background:#0284c7"><i class="fa-solid fa-print"></i> Cetak / PDF</button>
</div>
<div class="kertas">
    <div class="atas">
        <img src="`;
  o += _s('/assets/img/logo-axel-roxbond-horizontal.png');
  o += `" alt="AXEL - ROXBOND">
        <div class="pt"><b>PT. MAJUPERKASA INDONESIA</b>
            <span>Jl. Raya Bentok Kampung, RT 001 RW 001, Kec. Bati-Bati, Kab. Tanah Laut, Kalimantan Selatan<br>Divisi Engineering &amp; Sipil · Telp: 0851 0687 1555 / 0853 4886 5555</span></div>
    </div>
    <div class="bar"><b>DATA INPUT PERMINTAAN `;
  o += _s(labelJenis);
  o += ` ENGINEERING</b><span>BULAN `;
  o += _s(arrBulan?.[bulan] + ' ' + tahun);
  o += `</span></div>
    <div class="ringkas"><span>`;
  o += _s(_count(spanPr));
  o += ` DOKUMEN PR</span><span>KIRIM: `;
  o += _s(jmlKirim);
  o += `</span><span>BELI: `;
  o += _s(jmlBeli);
  o += `</span><span>`;
  o += _s(_count(baris));
  o += ` BARIS BARANG</span></div>

    <table class="data">
        <thead><tr><th style="width:6.5%">Tanggal</th><th style="width:3.5%">Beli</th><th style="width:3.5%">Kirim</th><th style="width:2.5%">No</th><th style="width:27%">Nama Barang</th><th style="width:7.5%">Kode</th><th style="width:4%">Qty</th><th style="width:4.5%">Satuan</th><th>Proyek</th><th style="width:11%">No. PR</th><th style="width:6%">USER</th></tr></thead>
        <tbody>
        `;
  if (_empty(baris)) {
    o += `<tr><td colspan="11" class="kosong">Belum ada data pada periode ini.</td></tr>`;
  }
  o += `
        `;
  var tglSebelum = null;
  var prSebelum = null;
  for (const r of _vals(baris)) {
    var prBaru = r?.id_pr !== prSebelum;
    o += `
            <tr>
                `;
    if (r?.tanggal !== tglSebelum) {
      var tglSebelum = r?.tanggal;
      o += `<td class="c tgl" rowspan="`;
      o += _s(spanTgl?.[r?.tanggal]);
      o += `">`;
      o += _s(_date('d/m/Y',_strtotime(r?.tanggal)));
      o += `</td>`;
    }
    o += `
                `;
    if (prBaru) {
      o += `
                    <td class="v" rowspan="`;
      o += _s(spanPr?.[r?.id_pr]);
      o += `">`;
      o += _s(r?.jenis === 'BELI' ? 'V' : '');
      o += `</td>
                    <td class="v" rowspan="`;
      o += _s(spanPr?.[r?.id_pr]);
      o += `">`;
      o += _s(r?.jenis === 'KIRIM' ? 'V' : '');
      o += `</td>
                `;
    }
    o += `
                <td class="c">`;
    o += _s(_int(r?.urut));
    o += `</td>
                <td class="nama">`;
    o += _s(h(r?.nama_barang));
    o += `</td>
                <td class="c">`;
    o += _s(h(r?.kode_barang));
    o += `</td>
                <td class="c">`;
    o += _s(fQty(r?.qty));
    o += `</td>
                <td class="c">`;
    o += _s(h(r?.satuan));
    o += `</td>
                <td>`;
    o += _s(h(r?.proyek));
    o += `</td>
                `;
    if (prBaru) {
      var prSebelum = r?.id_pr;
      o += `<td class="c pr" rowspan="`;
      o += _s(spanPr?.[r?.id_pr]);
      o += `">`;
      o += _s(h(r?.no_pr));
      o += `</td>`;
    }
    o += `
                <td>`;
    o += _s(h(r?.user_peminta));
    o += `</td>
            </tr>
        `;
  }
  o += `
        </tbody>
    </table>

</div>
</body>
</html>`;

  return o;
}
