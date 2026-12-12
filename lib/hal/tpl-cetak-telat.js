// HASIL TERJEMAHAN OTOMATIS dari cetak-keterlambatan.php (baris 41-269) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplCetakTelat(V) {
  let { d, tglTerlambat, jamMasuk, alasan, namaSatpam, statusSetuju } = V;
  let o = '';
  o += `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Surat Keterlambatan Masuk Kerja - `;
  o += _s(h(d?.nama_karyawan));
  o += `</title>
    <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
    <style>
        @page {
            size: A4 portrait;
            margin: 10mm 14mm;
        }
        body {
            font-family: Arial, Helvetica, sans-serif;
            font-size: 9.5pt;
            color: #000;
            background: #1e293b;
            margin: 0;
            padding: 0;
        }
        .no-print-bar {
            background: #0f172a;
            color: #fff;
            padding: 11px 22px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            position: sticky;
            top: 0;
            z-index: 100;
        }
        .btn-nav {
            padding: 8px 15px;
            border-radius: 7px;
            border: none;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 7px;
        }
        /* Kanvas A4 Portrait: slip rapat di bagian atas agar separuh kertas bawah bisa dipakai lagi */
        .paper-a4-portrait {
            width: 210mm;
            min-height: 297mm;
            background: #fff;
            margin: 18px auto;
            padding: 10mm 14mm;
            box-sizing: border-box;
            box-shadow: 0 10px 30px rgba(0,0,0,0.45);
            display: block;
        }
        .box-slip {
            width: 100%;
            border: 1.2px solid #000;
            padding: 10px 14px;
            box-sizing: border-box;
            line-height: 1.4;
        }
        .kop-slip {
            width: 100%;
            border-bottom: 1.8px solid #000;
            padding-bottom: 6px;
            margin-bottom: 10px;
            border-collapse: collapse;
        }
        .tbl-detail {
            width: 100%;
            border-collapse: collapse;
            margin: 4px 0 8px 0;
        }
        .tbl-detail td {
            padding: 2.5px 4px;
            vertical-align: top;
        }
        .tbl-ttd {
            width: 100%;
            border-collapse: collapse;
            text-align: center;
            margin-top: 6px;
        }
        .tbl-ttd td {
            vertical-align: top;
            padding: 2px;
        }
        .coret {
            text-decoration: line-through;
            color: #666;
        }
        .cut-guide {
            margin-top: 14px;
            border-top: 1px dashed #666;
            text-align: center;
            font-size: 7.5pt;
            color: #666;
            padding-top: 3px;
        }
        @media print {
            body {
                background: #fff !important;
            }
            .no-print-bar {
                display: none !important;
            }
            .paper-a4-portrait {
                width: 100% !important;
                min-height: auto !important;
                margin: 0 !important;
                padding: 0 !important;
                box-shadow: none !important;
            }
        }
    </style>
</head>
<body>
    <div class="no-print-bar">
        <a href="/surat-keterlambatan" class="btn-nav" style="background:#334155; color:#fff;"><i class="fa-solid fa-arrow-left"></i> Kembali</a>
        <span>Pratinjau Cetak Surat Keterlambatan (A4 Portrait - Bagian Atas): <strong>`;
  o += _s(h(d?.nama_karyawan));
  o += `</strong></span>
        <button onclick="window.print()" class="btn-nav" style="background:#0284c7; color:#fff;"><i class="fa-solid fa-print"></i> Cetak / PDF</button>
    </div>

    <div class="paper-a4-portrait">
        <div class="box-slip">
            <!-- KOP PERUSAHAAN -->
            <table class="kop-slip">
                <tr>
                    <td style="width: 11%; text-align: center;">
                        <svg width="44" height="44" viewBox="0 0 100 100">
                            <polygon points="50,5 90,28 90,72 50,95 10,72 10,28" fill="#f59e0b"/>
                            <polygon points="50,33 65,42 65,58 50,67 35,58 35,42" fill="#fff"/>
                        </svg>
                    </td>
                    <td style="width: 61%;">
                        <div style="font-size: 12.5pt; font-weight: 800;">PT. MAJUPERKASA INDONESIA</div>
                        <div style="font-size: 7.2pt; line-height: 1.3;">
                            Jl. Raya Bentok Kampung, RT 001 RW 001, Kec. Bati-Bati, Kab. Tanah Laut<br>
                            Kalimantan Selatan, Indonesia<br>
                            Telp: 0851 0687 1555 / 0853 4886 5555, Email: info@axel-indonesia.com
                        </div>
                    </td>
                    <td style="width: 28%; text-align: center; border-left: 1.5px solid #000; padding-left: 6px;">
                        <img src="/assets/img/logo-axel-roxbond.png" alt="AXEL - ROXBOND" class="logo-brand-kop" style="display: block; height: 13mm; max-width: 100%; margin: 1mm auto 1.5mm; object-fit: contain;">
                    </td>
                </tr>
            </table>

            <!-- JUDUL SESUAI FORMAT ASLI -->
            <div style="text-align: center; font-weight: bold; font-size: 11pt; text-decoration: underline; margin-bottom: 10px;">
                SURAT KETERLAMBATAN MASUK KERJA KARYAWAN
            </div>

            <!-- DETAIL SESUAI FORMAT ASLI -->
            <table class="tbl-detail">
                <tr>
                    <td style="width: 38%;">Nama Karyawan</td>
                    <td style="width: 2%;">:</td>
                    <td><strong>`;
  o += _s(h(d?.nama_karyawan));
  o += `</strong> (`;
  o += _s(h(d?.departemen));
  o += `)</td>
                </tr>
                <tr>
                    <td>Hari / Tanggal / Jam</td>
                    <td>:</td>
                    <td>`;
  o += _s(hariIndo(tglTerlambat));
  o += `, `;
  o += _s(tglIndo(tglTerlambat));
  o += ` / `;
  o += _s(h(jamMasuk));
  o += `</td>
                </tr>
                <tr>
                    <td>Alasan keterlambatan masuk kerja</td>
                    <td>:</td>
                    <td>`;
  o += _s(h(alasan));
  o += `</td>
                </tr>
                <tr>
                    <td>Nama Satpam yang bertugas</td>
                    <td>:</td>
                    <td>`;
  o += _s(h(namaSatpam));
  o += `</td>
                </tr>
                <tr>
                    <td>
                        Di setujui/ tidak disetujui karyawan masuk kerja<br>
                        <span style="font-size: 7.5pt; font-weight: normal;">(harap di isi oleh Ka Pabrik/adm.kantor)</span>
                    </td>
                    <td>:</td>
                    <td>
                        `;
  if (_strpos(statusSetuju,'tidak') !== false || _strpos(statusSetuju,'tolak') !== false) {
    o += `
                            <span class="coret">Disetujui</span> / <strong>Tidak Disetujui</strong>
                        `;
  } else if (statusSetuju === 'disetujui' || statusSetuju === 'setuju') {
    o += `
                            <strong>Disetujui</strong> / <span class="coret">Tidak Disetujui</span>
                        `;
  } else {
    o += `
                            <strong>Disetujui / Tidak Disetujui</strong>
                        `;
  }
  o += `
                    </td>
                </tr>
            </table>

            <!-- TANGGAL & TANDA TANGAN SESUAI FORMAT ASLI -->
            <div style="text-align: right; margin: 6px 8px 6px 0;">
                Bentok Kampung, `;
  o += _s(tglIndo(tglTerlambat));
  o += `
            </div>

            <table class="tbl-ttd">
                <tr>
                    <td style="width: 25%;">Disetujui,</td>
                    <td style="width: 25%;">Diketahui,</td>
                    <td style="width: 25%;">Satpam</td>
                    <td style="width: 25%;">Pemohon</td>
                </tr>
                <tr>
                    <td style="height: 46px;"></td>
                    <td></td>
                    <td></td>
                    <td></td>
                </tr>
                <tr>
                    <td>( adm.kantor )</td>
                    <td>( ka.pabrik )</td>
                    <td>( .................. )</td>
                    <td>( <u>`;
  o += _s(h(d?.nama_karyawan));
  o += `</u> )</td>
                </tr>
            </table>
        </div>

        <!-- GARIS PANDUAN POTONG AGAR SISA KERTAS BAWAH BISA DIPAKAI LAGI -->
        <div class="cut-guide">✂ ---------------------------------------- POTONG DI SINI (SISA KERTAS BAWAH DAPAT DIGUNAKAN KEMBALI) ---------------------------------------- ✂</div>
    </div>

    <script>
        window.addEventListener('load', function() {
            setTimeout(function() { window.print(); }, 300);
        });
    </script>
</body>`;

  return o;
}
