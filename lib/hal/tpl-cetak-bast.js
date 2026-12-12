// HASIL TERJEMAHAN OTOMATIS dari cetak-bast.php (baris 91-408) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplCetakBast(V) {
  let { surat, penerimaList, items, id, namaHari, namaBulan, tglTerbilang, tahunTerbilang, tglFormatAngka, tglBawah } = V;
  let o = '';
  o += `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>`;
  o += _s(h(surat?.nomor_surat));
  o += `</title>
    <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
    <style>
        @page { size: A4 portrait; margin: 14mm 16mm; }
        body {
            font-family: "Times New Roman", Times, serif;
            font-size: 11pt;
            color: #000;
            background-color: #1e293b;
            margin: 0;
            padding: 0;
        }
        .no-print-bar {
            font-family: 'Inter', Arial, sans-serif;
            background: #0f172a;
            color: #fff;
            padding: 12px 24px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid #334155;
            position: sticky;
            top: 0;
            z-index: 100;
        }
        .btn-nav {
            padding: 8px 16px;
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
        .btn-back { background: #334155; color: #fff; }
        .btn-print { background: #0284c7; color: #fff; }

        .paper-a4 {
            width: 210mm;
            min-height: 297mm;
            background: #ffffff;
            margin: 22px auto;
            padding: 14mm 18mm;
            box-sizing: border-box;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
            line-height: 1.42;
        }

        @media print {
            body { background: #fff !important; }
            .no-print-bar { display: none !important; }
            .paper-a4 {
                width: 100% !important;
                min-height: auto !important;
                margin: 0 !important;
                padding: 0 !important;
                box-shadow: none !important;
            }
        }

        .kop-table {
            font-family: Arial, Helvetica, sans-serif;
            width: 100%;
            border-bottom: 2px solid #000;
            padding-bottom: 8px;
            margin-bottom: 16px;
            border-collapse: collapse;
        }
        .judul-surat {
            text-align: center;
            font-weight: bold;
            font-size: 12.5pt;
            text-decoration: underline;
            margin-bottom: 2px;
        }
        .nomor-surat {
            text-align: center;
            font-weight: bold;
            font-size: 11pt;
            margin-bottom: 16px;
        }

        .table-identitas-box {
            width: 78%;
            margin: 8px auto 12px auto;
            border-collapse: collapse;
            font-size: 10.5pt;
            page-break-inside: avoid;
            break-inside: avoid;
        }
        .table-identitas-box td {
            border: 1px solid #000;
            padding: 4px 10px;
            vertical-align: middle;
        }
        .table-identitas-box td.lbl { width: 34%; border-right: none; }
        .table-identitas-box td.colon { width: 4%; border-left: none; text-align: center; }
        .table-identitas-box td.val { width: 62%; }

        .table-barang {
            width: 96%;
            margin: 8px auto 14px auto;
            border-collapse: collapse;
            font-size: 10.5pt;
        }
        .table-barang th, .table-barang td {
            border: 1px solid #000;
            padding: 6px 8px;
            vertical-align: middle;
        }
        .table-barang tr {
            page-break-inside: avoid;
            break-inside: avoid;
        }
        .table-barang th {
            font-weight: bold;
            text-align: center;
        }

        .blok-penutup-ttd {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            margin-top: 8px;
        }

        .table-ttd-box {
            width: 96%;
            margin: 8px auto 0 auto;
            border-collapse: collapse;
            text-align: center;
            font-size: 10pt;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
        }
        .table-ttd-box tr {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
        }
        .table-ttd-box th, .table-ttd-box td {
            border: 1px solid #000;
            padding: 5px 6px;
            vertical-align: middle;
        }
        .table-ttd-box th { font-weight: normal; }
        .ruang-ttd-box { height: 68px; }
    </style>
</head>
<body>
    <div class="no-print-bar">
        <a href="/bast-tooling" class="btn-nav btn-back"><i class="fa-solid fa-arrow-left"></i> Kembali ke BAST Tooling</a>
        <span style="font-size: 13px;">Dokumen Siap Cetak: <strong>`;
  o += _s(h(surat?.nomor_surat));
  o += `</strong></span>
        <button onclick="window.print()" class="btn-nav btn-print"><i class="fa-solid fa-print"></i> Cetak Ulang / PDF</button>
    </div>

    <div class="paper-a4">
        <table class="kop-table">
            <tr>
                <td style="width: 11%; vertical-align: middle;">
                    <svg width="52" height="52" viewBox="0 0 100 100">
                        <polygon points="50,5 90,28 90,72 50,95 10,72 10,28" fill="#f59e0b" />
                        <polygon points="50,33 65,42 65,58 50,67 35,58 35,42" fill="#ffffff" />
                        <line x1="50" y1="5" x2="50" y2="33" stroke="#fff" stroke-width="3"/>
                        <line x1="90" y1="28" x2="65" y2="42" stroke="#fff" stroke-width="3"/>
                        <line x1="90" y1="72" x2="65" y2="58" stroke="#fff" stroke-width="3"/>
                        <line x1="50" y1="95" x2="50" y2="67" stroke="#fff" stroke-width="3"/>
                        <line x1="10" y1="72" x2="35" y2="58" stroke="#fff" stroke-width="3"/>
                        <line x1="10" y1="28" x2="35" y2="42" stroke="#fff" stroke-width="3"/>
                    </svg>
                </td>
                <td style="width: 61%; vertical-align: middle; padding-left: 6px;">
                    <div style="font-size: 14pt; font-weight: 800; letter-spacing: 0.3px;">PT. MAJUPERKASA INDONESIA</div>
                    <div style="font-size: 7.8pt; color: #333; line-height: 1.35;">
                        Jl. Raya Bentok Kampung, RT 001 RW 001, Kec. Bati-Bati, Kab. Tanah Laut<br>
                        Kalimantan Selatan, Indonesia<br>
                        Telp: 0851 0687 1555 / 0853 4886 5555, Email: info@axel-indonesia.com
                    </div>
                </td>
                <td style="width: 28%; text-align: center; border-left: 1.5px solid #000; padding-left: 10px; vertical-align: middle;">
                    <img src="/assets/img/logo-axel-roxbond.png" alt="AXEL - ROXBOND" class="logo-brand-kop" style="display: block; height: 13mm; max-width: 100%; margin: 1mm auto 1.5mm; object-fit: contain;">
                </td>
            </tr>
        </table>

        <div class="judul-surat">BERITA ACARA SERAH TERIMA<br>TOOLING MAINTENANCE</div>
        <div class="nomor-surat">`;
  o += _s(h(surat?.nomor_surat));
  o += `</div>

        <p style="text-align: justify; margin: 0 0 6px 0; text-indent: 24px;">
            Pada hari `;
  o += _s(namaHari);
  o += `, Tanggal `;
  o += _s(tglTerbilang);
  o += `, Bulan `;
  o += _s(namaBulan);
  o += `, Tahun `;
  o += _s(tahunTerbilang);
  o += ` (`;
  o += _s(tglFormatAngka);
  o += `) yang bertanda tangan di bawah ini :
        </p>

        <table class="table-identitas-box">
            <tr>
                <td class="lbl">Nama</td>
                <td class="colon">:</td>
                <td class="val">`;
  o += _s(h(surat?.pihak1_nama));
  o += `</td>
            </tr>
            <tr>
                <td class="lbl">Divisi</td>
                <td class="colon">:</td>
                <td class="val">`;
  o += _s(h(surat?.pihak1_divisi));
  o += `</td>
            </tr>
            <tr>
                <td class="lbl">Jabatan</td>
                <td class="colon">:</td>
                <td class="val">`;
  o += _s(h(surat?.pihak1_jabatan));
  o += `</td>
            </tr>
        </table>

        <p style="text-align: justify; margin: 8px 0 6px 0; text-indent: 24px;">
            Menyatakan dengan sebenarnya bahwa telah menyerahkan tooling atau alat bantu kerja untuk keperluan alat kerja di <strong>`;
  o += _s(h(surat?.area_pabrik));
  o += `</strong> kepada :
        </p>

        `;
  for (const pen of _vals(penerimaList)) {
    o += `
        <table class="table-identitas-box">
            <tr>
                <td class="lbl">Nama</td>
                <td class="colon">:</td>
                <td class="val">`;
    o += _s(h(pen?.nama_penerima));
    o += `</td>
            </tr>
            <tr>
                <td class="lbl">Divisi</td>
                <td class="colon">:</td>
                <td class="val">`;
    o += _s(h(pen?.divisi_penerima));
    o += `</td>
            </tr>
            <tr>
                <td class="lbl">Jabatan</td>
                <td class="colon">:</td>
                <td class="val">`;
    o += _s(h(pen?.jabatan_penerima));
    o += `</td>
            </tr>
        </table>
        `;
  }
  o += `

        <p style="margin: 8px 0 4px 14px;">Adapun tooling atau alat bantu kerja yang diserahkan berupa :</p>

        <table class="table-barang">
            <thead>
                <tr>
                    <th style="width: 7%;">NO.</th>
                    <th style="width: 45%;">NAMA BARANG</th>
                    <th style="width: 14%;">QTY</th>
                    <th style="width: 34%;">UNTUK</th>
                </tr>
            </thead>
            <tbody>
                `;
  var no = 1;
  for (const it of _vals(items)) {
    o += `
                <tr>
                    <td style="text-align: center;">`;
    o += _s(no ++);
    o += `</td>
                    <td>`;
    o += _s(_nl2br(h(it?.nama_barang)));
    o += `</td>
                    <td style="text-align: center;">`;
    o += _s(h(it?.qty));
    o += `</td>
                    <td>`;
    o += _s(! _empty(it?.keterangan) ? _nl2br(h(it?.keterangan)) : '-');
    o += `</td>
                </tr>
                `;
  }
  o += `
            </tbody>
        </table>

        <p style="text-align: justify; margin: 8px 0; text-indent: 24px;">
            Diharapkan dengan adanya tooling atau alat bantu kerja ini, PIC disamping pemakaian alat juga agar bisa menjaga/memelihara dan memaksimalkan perawatan mesin. Serta jika terjadi kerusakan pada alat agar segera dibuatkan Berita Acara Kerusakan, dan jika terjadi kehilangan maka tanggung jawab PIC untuk menggantinya.
        </p>

        <!-- BLOK PENUTUP & TTD: DIKETAHUI OLEH (DANU), DITERIMA OLEH (PIHAK KEDUA), DISERAHKAN OLEH (KABID/PIHAK PERTAMA) -->
        <div class="blok-penutup-ttd">
            <p style="margin: 6px 0 12px 0; text-indent: 24px;">
                Demikian berita acara ini dibuat dengan sebenarnya untuk diketahui dan dipergunakan sebagaimana mestinya.
            </p>

            <div style="text-align: right; margin: 0 14px 8px 0;">
                Bentok Kampung, `;
  o += _s(tglBawah);
  o += `
            </div>

            `;
  var jmlPenerima = _count(penerimaList);
  o += `
            <table class="table-ttd-box">
                <tr>
                    <th>Diketahui Oleh</th>
                    <th colspan="`;
  o += _s(jmlPenerima);
  o += `">Diterima Oleh</th>
                    <th>Diserahkan Oleh</th>
                </tr>
                <tr>
                    <td class="ruang-ttd-box"></td>
                    `;
  for (const pen of _vals(penerimaList)) {
    o += `
                        <td class="ruang-ttd-box"></td>
                    `;
  }
  o += `
                    <td class="ruang-ttd-box"></td>
                </tr>
                <tr>
                    <td>
                        <u>`;
  o += _s(h(surat?.diketahui_1_nama));
  o += `</u><br>
                        `;
  o += _s(h(surat?.diketahui_1_jabatan));
  o += `
                    </td>
                    `;
  for (const pen of _vals(penerimaList)) {
    o += `
                    <td>
                        <u>`;
    o += _s(h(pen?.ttd_singkat || pen?.nama_penerima));
    o += `</u><br>
                        `;
    o += _s(h(pen?.jabatan_penerima));
    o += `
                    </td>
                    `;
  }
  o += `
                    <td>
                        <u>`;
  o += _s(h(surat?.pihak1_nama));
  o += `</u><br>
                        `;
  o += _s(h(surat?.pihak1_jabatan));
  o += ` `;
  o += _s(h(surat?.pihak1_divisi));
  o += `
                    </td>
                </tr>
            </table>
        </div>
    </div>

    <script>
        window.addEventListener('load', function() {
            setTimeout(function() {
                window.print();
            }, 300);
        });
    </script>
</body>`;

  return o;
}
