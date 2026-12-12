// HASIL TERJEMAHAN OTOMATIS dari cetak-surat-jalan-cuti.php (baris 50-147) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate } = P;

export async function tplCetakSJC(V) {
  let { d, tglCutiTeks, liburSj } = V;
  let o = '';
  o += `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Surat Jalan Cuti - `;
  o += _s(h(d?.nama_karyawan));
  o += `</title>
    <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
    <style>
        @page { size: A4 portrait; margin: 10mm 15mm; }
        body { font-family: Arial, Helvetica, sans-serif; font-size: 9.5pt; color: #000; background: #1e293b; margin: 0; padding: 0; }
        .no-print-bar { background: #0f172a; color: #fff; padding: 11px 22px; display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; z-index: 100; }
        .btn-nav { padding: 8px 15px; border-radius: 7px; border: none; font-size: 13px; font-weight: 600; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; gap: 7px; }
        .paper-a4 { width: 210mm; min-height: 297mm; background: #fff; margin: 18px auto; padding: 10mm 15mm; box-sizing: border-box; box-shadow: 0 10px 30px rgba(0,0,0,0.45); line-height: 1.38; }
        @media print {
            body { background: #fff !important; }
            .no-print-bar { display: none !important; }
            .paper-a4 { width: 100% !important; min-height: auto !important; margin: 0 !important; padding: 0 !important; box-shadow: none !important; }
        }
        .box-rangkap { border: 1px solid #000; padding: 10px 14px; }
        .kop-full { width: 100%; border-bottom: 2px solid #000; padding-bottom: 5px; margin-bottom: 8px; border-collapse: collapse; }
        .kop-full td { vertical-align: middle; padding-bottom: 5px; }
        .tbl-form { width: 100%; border-collapse: collapse; margin: 4px 0; }
        .tbl-form td { padding: 2.5px 4px; vertical-align: top; }
        .tbl-ttd { width: 100%; border-collapse: collapse; text-align: center; margin-top: 6px; }
        .tbl-ttd td { vertical-align: top; padding: 2px; }
        .cut-line { border-top: 1.5px dashed #444; margin: 14px 0; text-align: center; font-size: 8pt; color: #555; }
    </style>
</head>
<body>
    <div class="no-print-bar">
        <a href="/surat-jalan-cuti" class="btn-nav" style="background:#334155; color:#fff;"><i class="fa-solid fa-arrow-left"></i> Kembali</a>
        <span>Surat Jalan Cuti (2 Rangkap): <strong>`;
  o += _s(h(d?.nama_karyawan));
  o += `</strong></span>
        <button onclick="window.print()" class="btn-nav" style="background:#0284c7; color:#fff;"><i class="fa-solid fa-print"></i> Cetak / PDF</button>
    </div>

    <div class="paper-a4">
        `;
  var rangkapList = ['DISERAHKAN KE HRD BESERTA SURAT CUTI','PEGANGAN UNTUK PEMOHON'];
  for (const [idx, keteranganRangkap] of _entries(rangkapList)) {
    o += `
            <div class="box-rangkap">
                <table class="kop-full">
                    <tr>
                        <td style="width: 11%;"><svg width="44" height="44" viewBox="0 0 100 100"><polygon points="50,5 90,28 90,72 50,95 10,72 10,28" fill="#f59e0b"/><polygon points="50,33 65,42 65,58 50,67 35,58 35,42" fill="#fff"/></svg></td>
                        <td style="width: 61%;">
                            <div style="font-size: 12.5pt; font-weight: 800;">PT. MAJUPERKASA INDONESIA</div>
                            <div style="font-size: 7.2pt;">Jl. Raya Bentok Kampung, RT 001 RW 001, Kec. Bati-Bati, Kab. Tanah Laut<br>Kalimantan Selatan, Indonesia | Telp: 0851 0687 1555 / 0853 4886 5555</div>
                        </td>
                        <td style="width: 28%; text-align: center; border-left: 1.5px solid #000;">
                            <img src="/assets/img/logo-axel-roxbond.png" alt="AXEL - ROXBOND" class="logo-brand-kop" style="display: block; height: 13mm; max-width: 100%; margin: 1mm auto 1.5mm; object-fit: contain;">
                        </td>
                    </tr>
                </table>

                <div style="text-align: center; font-weight: bold; font-size: 12pt; text-decoration: underline; margin-bottom: 8px;">SURAT JALAN CUTI</div>

                <table class="tbl-form">
                    <tr><td style="width: 30%;">NAMA</td><td style="width: 2%;">:</td><td><strong>`;
    o += _s(h(d?.nama_karyawan));
    o += `</strong></td></tr>
                    <tr><td>NIK</td><td>:</td><td>`;
    o += _s(h(d?.nik));
    o += `</td></tr>
                    <tr><td>JABATAN</td><td>:</td><td>`;
    o += _s(h(d?.jabatan));
    o += `</td></tr>
                    <tr><td>BAGIAN</td><td>:</td><td>`;
    o += _s(h(d?.departemen));
    o += `</td></tr>
                    <tr><td>TANGGAL CUTI</td><td>:</td><td><strong>`;
    o += _s(h(tglCutiTeks));
    o += `</strong></td></tr>
                    <tr><td>ALAMAT/TUJUAN SAAT CUTI</td><td>:</td><td>`;
    o += _s(h(d?.tujuan_cuti ?? ''));
    o += `</td></tr>
                    <tr><td>KETERANGAN</td><td>:</td><td>Pada tanggal <strong>.......................................</strong> harus Kembali masuk kerja, jika tidak masuk sesuai pengajuan cuti akan dikenakan sanksi.</td></tr>
                </table>

                <p style="margin: 8px 0 2px 0;">Demikian surat jalan ini dibuat untuk digunakan sebagaimana mestinya.</p>
                <div style="text-align: right; margin-bottom: 4px;">Bentok Kampung, `;
    o += _s(tglIndo(d?.tanggal_surat));
    o += `</div>

                <table class="tbl-ttd">
                    <tr><td style="width: 33%;">Pemohon,</td><td style="width: 34%;">Diketahui,</td><td style="width: 33%;">Disetujui,</td></tr>
                    <tr><td style="height: 46px;"></td><td></td><td></td></tr>
                    <tr>
                        <td>( <u>`;
    o += _s(h(d?.nama_karyawan));
    o += `</u> )</td>
                        <td>( `;
    o += _s(h(d?.kabid_nama || 'Kabid/Kabag Ybs'));
    o += ` )</td>
                        <td>( `;
    o += _s(h(d?.hrd_nama || 'Kabag HRD'));
    o += ` )</td>
                    </tr>
                </table>

                <div style="margin-top: 6px; font-weight: bold; font-size: 8.5pt; text-align: right;">`;
    o += _s(keteranganRangkap);
    o += `</div>
            </div>

            `;
    if (idx === 0) {
      o += `
                <div class="cut-line">✂ ---------------------------------------- POTONG DI SINI ---------------------------------------- ✂</div>
            `;
    }
    o += `
        `;
  }
  o += `
    </div>

    <script>
        window.addEventListener('load', function() {
            if (!window.location.search.includes('embed=1')) {
                setTimeout(function() { window.print(); }, 300);
            }
        });
    </script>
</body>`;

  return o;
}
