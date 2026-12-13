// HASIL TERJEMAHAN OTOMATIS dari cetak-cuti.php (baris 82-446) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate } = P;

export async function tplCetakCuti(V) {
  let { dataCuti } = V;
  let o = '';
  var dc = dataCuti ?? [];
  var keperluanAktif = dc?.keperluan ?? 'Cuti/Istirahat Tahunan';
  var nama = dc?.nama ?? 'Andri Prastio';
  var noIdKaryawan = dc?.no_id_karyawan ?? (dc?.nik ?? '180401');
  var tmk = dc?.tmk ?? '2 April 2018';
  var jabatan = dc?.jabatan ?? 'Kasie Maintenance';
  var departemen = dc?.departemen ?? 'Civil & Engineering';
  var tanggalMulaiCuti = dc?.tanggal_mulai_cuti ?? '29 November 2026 s/d 5 Desember 2026 (7 Hari)';
  var noTeleponWa = dc?.no_telepon_wa ?? (dc?.no_wa ?? '082251903748');
  var email = dc?.email ?? 'andriprastio621@gmail.com';
  var alamat = dc?.alamat ?? 'Martadah Baru RT 013 RW 003 Kec. Tambang Ulang, Laut';
  var penggantiNama = dc?.pengganti_nama ?? '-';
  var penggantiId = dc?.pengganti_id ?? (dc?.pengganti_nik ?? '-');
  var penggantiJabatan = dc?.pengganti_jabatan ?? '-';
  var hakCutiPeriode = dc?.hak_cuti_periode ?? '( ............. s/d ............. )';
  var hakCutiHari = dc?.hak_cuti_hari ?? '...... 12 ....... Hari';
  var cutiSudahDiambil = dc?.cuti_sudah_diambil ?? '................ Hari';
  var cutiBelumDiambil = dc?.cuti_belum_diambil ?? '................ Hari';
  var cutiAkanDiambil = dc?.cuti_akan_diambil ?? '................ Hari';
  var sisaHakCuti = dc?.sisa_hak_cuti ?? '................ Hari';
  var keteranganCuti = dc?.keterangan ?? '';
  var diketahuiKeterangan = dc?.diketahui_keterangan ?? '(Kasie Ybs)';
  var tanggalCetak = dc?.tanggal_cetak ?? 'Bentok Kampung, 24 November 2026';
  var namaPemohon = dc?.pemohon_nama ?? nama;
  var namaDiketahui1 = dc?.diketahui_1_nama ?? '(Kabid/Kabag Ybs)';
  var namaDiketahui2 = dc?.diketahui_2_nama ?? '(Kabag HRD)';
  var namaDisetujui = dc?.disetujui_nama ?? '(Danu Tri Wibowo)';
  var daftarKeperluan = ['Cuti/Istirahat Tahunan','Cuti Hamil/ Melahirkan','Cuti Menikah','Cuti Khitanan/Baptisan','Cuti Istri Melahirkan','Cuti Kedukaan',];
  var dataPemohon = [['Nama','<strong>' + h(nama) + '</strong>'],['No. ID Karyawan',h(noIdKaryawan)],['TMK',h(tmk)],['Jabatan',h(jabatan)],['Departemen',h(departemen)],['Tanggal cuti','<strong>' + _nl2br(h(tanggalMulaiCuti)) + '</strong>'],];
  var dataKomunikasi = [['No. telepon/WA',h(noTeleponWa)],['Email',h(email)],['Alamat',h(alamat)],];
  var dataPengganti = [['Nama',h(penggantiNama)],['No. ID Karyawan',h(penggantiId)],['Jabatan',h(penggantiJabatan)],];
  var dataHrd = [['Hak cuti periode',hakCutiPeriode],['Hak cuti',hakCutiHari],['Cuti yg sudah diambil',cutiSudahDiambil],['Cuti yg belum diambil',cutiBelumDiambil],['Cuti yg akan di ambil',cutiAkanDiambil],['Sisa hak cuti',sisaHakCuti],];
  o += `
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Permohonan Cuti - `;
  o += _s(h(nama));
  o += `</title>
    <style>
        @page { size: A4 portrait; margin: 10mm 14mm; }
        * { box-sizing: border-box; }
        body {
            font-family: Cambria, "Times New Roman", Georgia, serif;
            font-size: 10pt;
            color: #000;
            background: #fff;
            margin: 0;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }
        .sheet { width: 100%; max-width: 182mm; margin: 0 auto; }
        table { border-collapse: collapse; }
        td { padding: 0; vertical-align: top; }

        /* ===== KOP SURAT ===== */
        .kop { width: 100%; border-bottom: 1.5px solid #000; }
        .kop td { vertical-align: middle; padding-bottom: 8px; }
        .kop-logo { width: 20mm; text-align: center; }
        .kop-info { font-family: Arial, Helvetica, sans-serif; line-height: 1.25; padding-left: 4px; }
        .kop-nama { font-size: 15pt; font-weight: 900; letter-spacing: .2px; }
        .kop-alamat { font-size: 6.8pt; color: #333; }
        .kop-brand {
            width: 38mm;
            font-family: Arial, Helvetica, sans-serif;
            border-left: 1.5px solid #000;
            padding-left: 10px;
            line-height: 1.05;
        }
        .brand-axel { font-size: 15pt; font-weight: 900; letter-spacing: 1px; }
        .brand-rox  { font-size: 11.5pt; font-weight: 900; }
        .brand-axel span, .brand-rox span { color: #eab308; }
        .brand-sub  { font-size: 5.8pt; font-weight: 700; letter-spacing: .3px; margin-bottom: 3px; }

        /* ===== JUDUL ===== */
        .judul {
            text-align: center;
            font-size: 16pt;
            font-weight: 700;
            text-decoration: underline;
            margin: 6px 0 14px;
        }

        /* ===== GRID 2 KOLOM SEJAJAR ===== */
        .grid { width: 100%; table-layout: fixed; }
        .grid > tbody > tr > td.kiri  { width: 50%; padding-right: 6mm; }
        .grid > tbody > tr > td.kanan { width: 50%; padding-left: 2mm; }
        .grid .judul-sec td { padding-bottom: 6px; }
        .grid .spasi td { height: 14px; }

        /* Tabel isian (label : nilai) – tinggi baris seragam */
        table.isian { width: 100%; table-layout: fixed; }
        table.isian td { line-height: 1.35; padding: 1px 0; }
        table.isian td.lbl { width: 31mm; white-space: nowrap; }
        table.isian td.tdk { width: 4mm; text-align: center; }

        /* Checklist keperluan – tinggi baris sama dengan tabel isian */
        table.cek { width: 100%; }
        table.cek td { line-height: 1.35; padding: 1px 0; }
        table.cek td.kotak { width: 9mm; text-align: center; }
        .chk {
            display: inline-block;
            width: 11px; height: 11px;
            border: 1px solid #000;
            vertical-align: -1px;
            font-size: 8pt; line-height: 10px;
            text-align: center; font-weight: 700;
        }

        /* ===== GARIS PEMISAH ===== */
        .garis { border: 0; border-top: 1.5px solid #000; margin: 10px 0 10px; }

        /* ===== HRD & KETERANGAN ===== */
        .hrd-judul { font-weight: 700; line-height: 1.35; margin: 8px 0 12px; }
        table.isian.hrd td.lbl { width: 38mm; }
        .penutup { margin-top: 24px; line-height: 1.5; }
        .penutup p { margin: 0; }
        .tgl-cetak { margin-top: 22px; }

        .ket-box {
            border: 1px solid #000;
            height: 72mm;
            padding: 5px 8px;
            display: flex;
            flex-direction: column;
        }
        .ket-judul { font-weight: 700; font-style: italic; }
        .ket-isi { flex: 1; margin-top: 6px; font-size: 9.5pt; line-height: 1.35; }
        .ket-ttd { text-align: right; padding-right: 4mm; }
        .ket-ttd .spasi-ttd { height: 16mm; }

        /* ===== TANDA TANGAN ===== */
        .ttd { width: 100%; table-layout: fixed; margin-top: 26px; text-align: center; }
        .ttd td { vertical-align: top; }
        .ttd .ruang td { height: 26mm; }

        .wajib {
            margin-top: 22px;
            font-family: Calibri, Arial, sans-serif;
            font-weight: 700;
            font-size: 8.5pt;
        }

        @media print { .no-print { display: none !important; } }

        /* Tampilan di layar: kertas putih seperti A4 (tidak berpengaruh saat print) */
        @media screen {
            .sheet {
                max-width: 210mm;
                background: #fff;
                color: #000;
                padding: 10mm 14mm;
                margin: 20px auto;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
            }
            .sheet .kop-alamat { color: #333; }
        }
    </style>
<link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css"><style>
.no-print-bar{background:#0f172a;color:#fff;padding:11px 22px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;position:sticky;top:0;z-index:100;border-bottom:3px solid #FFC800;font:600 13px Inter,Arial,sans-serif}
.no-print-bar .btn-nav{padding:8px 15px;border-radius:7px;border:none;font:600 13px Inter,Arial,sans-serif;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:7px;color:#fff}
@media print{.no-print-bar{display:none!important}}
</style>
</head>
<body onload="window.print()">
<div class="no-print-bar">
  <a href="/surat-cuti" class="btn-nav" style="background:#334155" onclick="if(history.length>1&&document.referrer){history.back();return false}"><i class="fa-solid fa-arrow-left"></i> Kembali</a>
  <span>Formulir Permohonan Cuti</span>
  <button onclick="window.print()" class="btn-nav" style="background:#0284c7"><i class="fa-solid fa-print"></i> Cetak / PDF</button>
</div>
    <div class="sheet">

        <!-- ================= KOP SURAT ================= -->
        <table class="kop">
            <tr>
                <td class="kop-logo">
                    <svg width="50" height="50" viewBox="0 0 100 100">
                        <polygon points="50,5 90,28 90,72 50,95 10,72 10,28" fill="#f5b400" />
                        <polygon points="50,33 65,42 65,58 50,67 35,58 35,42" fill="#ffffff" />
                        <line x1="50" y1="5"  x2="50" y2="33" stroke="#ffffff" stroke-width="3" />
                        <line x1="90" y1="28" x2="65" y2="42" stroke="#ffffff" stroke-width="3" />
                        <line x1="90" y1="72" x2="65" y2="58" stroke="#ffffff" stroke-width="3" />
                        <line x1="50" y1="95" x2="50" y2="67" stroke="#ffffff" stroke-width="3" />
                        <line x1="10" y1="72" x2="35" y2="58" stroke="#ffffff" stroke-width="3" />
                        <line x1="10" y1="28" x2="35" y2="42" stroke="#ffffff" stroke-width="3" />
                    </svg>
                </td>
                <td class="kop-info">
                    <div class="kop-nama">PT. MAJUPERKASA INDONESIA</div>
                    <div class="kop-alamat">
                        Jl. Raya Bentok Kampung, RT 001 RW 001, Kec. Bati-Bati, Kab. Tanah Laut<br>
                        Kalimantan Selatan, Indonesia<br>
                        Telp: 0851 0687 1555 / 0853 4886 5555, Email: info@axel-indonesia.com
                    </div>
                </td>
                <td class="kop-brand">
                    <img src="/assets/img/logo-axel-roxbond.png" alt="AXEL - ROXBOND" class="logo-brand-kop" style="display: block; height: 13mm; max-width: 100%; margin: 1mm auto 1.5mm; object-fit: contain;">
                </td>
            </tr>
        </table>

        <div class="judul">Permohonan Cuti</div>

        <!-- ================= BAGIAN ATAS (SEJAJAR PER BARIS) ================= -->
        <table class="grid">
            <tbody>
                <!-- Baris 1: judul -->
                <tr class="judul-sec">
                    <td class="kiri">Yang Mengajukan</td>
                    <td class="kanan">Keperluan :</td>
                </tr>
                <!-- Baris 2: data pemohon | checklist keperluan -->
                <tr>
                    <td class="kiri">
                        <table class="isian">
                            `;
  for (const row of _vals(dataPemohon)) {
    o += `
                            <tr>
                                <td class="lbl">`;
    o += _s(row?.[0]);
    o += `</td>
                                <td class="tdk">:</td>
                                <td>`;
    o += _s(row?.[1]);
    o += `</td>
                            </tr>
                            `;
  }
  o += `
                        </table>
                    </td>
                    <td class="kanan">
                        <table class="cek">
                            `;
  for (const itemKep of _vals(daftarKeperluan)) {
    var isChecked = (_trim(keperluanAktif) === _trim(itemKep));
    o += `
                            <tr>
                                <td class="kotak"><span class="chk">`;
    o += _s(isChecked ? '&#10003;' : '');
    o += `</span></td>
                                <td>`;
    o += _s(h(itemKep));
    o += `</td>
                            </tr>
                            `;
  }
  o += `
                        </table>
                    </td>
                </tr>

                <tr class="spasi"><td></td><td></td></tr>

                <!-- Baris 3: judul -->
                <tr class="judul-sec">
                    <td class="kiri">Selama tidak ada di tempat, komunikasi melalui<strong>*</strong> :</td>
                    <td class="kanan">Yang menggantikan tugas sementara :</td>
                </tr>
                <!-- Baris 4: komunikasi | pengganti -->
                <tr>
                    <td class="kiri">
                        <table class="isian">
                            `;
  for (const row of _vals(dataKomunikasi)) {
    o += `
                            <tr>
                                <td class="lbl">`;
    o += _s(row?.[0]);
    o += `</td>
                                <td class="tdk">:</td>
                                <td>`;
    o += _s(row?.[1]);
    o += `</td>
                            </tr>
                            `;
  }
  o += `
                        </table>
                    </td>
                    <td class="kanan">
                        <table class="isian">
                            `;
  for (const row of _vals(dataPengganti)) {
    o += `
                            <tr>
                                <td class="lbl">`;
    o += _s(row?.[0]);
    o += `</td>
                                <td class="tdk">:</td>
                                <td>`;
    o += _s(row?.[1]);
    o += `</td>
                            </tr>
                            `;
  }
  o += `
                        </table>
                    </td>
                </tr>
            </tbody>
        </table>

        <hr class="garis">

        <!-- ================= HRD (KIRI) & KETERANGAN (KANAN) ================= -->
        <table class="grid">
            <tbody>
                <tr>
                    <td class="kiri">
                        <div class="hrd-judul">Diisi oleh HRD<br>Catatan</div>
                        <table class="isian hrd">
                            `;
  for (const row of _vals(dataHrd)) {
    o += `
                            <tr>
                                <td class="lbl">`;
    o += _s(row?.[0]);
    o += `</td>
                                <td class="tdk">:</td>
                                <td style="white-space:nowrap;">`;
    o += _s(h(row?.[1]));
    o += `</td>
                            </tr>
                            `;
  }
  o += `
                        </table>

                        <div class="penutup">
                            <p>Demikian surat permohonan cuti kerja / Ijin tidak masuk ini saya buat.</p>
                            <p>Atas perhatiannya saya ucapkan terima kasih.</p>
                        </div>
                        <div class="tgl-cetak">`;
  o += _s(h(tanggalCetak));
  o += `</div>
                    </td>
                    <td class="kanan">
                        <div class="ket-box">
                            <div class="ket-judul">KETERANGAN* :</div>
                            <div class="ket-isi">`;
  o += _s(_nl2br(h(keteranganCuti)));
  o += `</div>
                            <div class="ket-ttd">
                                Diketahui :
                                <div class="spasi-ttd"></div>
                                `;
  o += _s(h(diketahuiKeterangan));
  o += `
                            </div>
                        </div>
                    </td>
                </tr>
            </tbody>
        </table>

        <!-- ================= TANDA TANGAN ================= -->
        <table class="ttd">
            <tr>
                <td>Pemohon,</td>
                <td colspan="2">Diketahui,</td>
                <td>Disetujui,</td>
            </tr>
            <tr class="ruang"><td></td><td></td><td></td><td></td></tr>
            <tr>
                <td>( <u>`;
  o += _s(h(namaPemohon));
  o += `</u> )</td>
                <td>`;
  o += _s(h(namaDiketahui1));
  o += `</td>
                <td>`;
  o += _s(h(namaDiketahui2));
  o += `</td>
                <td>`;
  o += _s(h(namaDisetujui));
  o += `</td>
            </tr>
        </table>

        <div class="wajib">*wajib diisi</div>
    </div>
</body>`;

  return o;
}
