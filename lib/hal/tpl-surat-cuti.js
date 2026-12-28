// HASIL TERJEMAHAN OTOMATIS dari surat-cuti.php (baris 218-1415) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate } = P;

export async function tplSuratCuti(V) {
  let { sesi, sidebarHtml, editData, pesan, karyawanList, modeAwal, awalDaftar, editTujuanSJ, riwayat, liburCuti } = V;
  let o = '';
  o += `<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Formulir Permohonan Cuti - MANTIS</title>
    <link rel="stylesheet" href="/assets/vendor/inter/inter.css">
    <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
    <link rel="stylesheet" href="/assets/css/style.css?v=20261129d">
    <link rel="stylesheet" href="/assets/css/mantis-tema.css?v=20261129d">
    <style>
        /* LAYOUT TOGGLE: 1 LAYAR PENUH vs 2 LAYAR (SPLIT SCREEN) DENGAN ANIMASI GESER */
        .split-cuti-wrapper {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 0px;
            gap: 0px;
            align-items: start;
            margin: 0 auto 26px auto;
            max-width: 980px;
            transition: all 0.35s cubic-bezier(0.25, 0.8, 0.25, 1);
        }
        .split-cuti-wrapper.preview-active {
            grid-template-columns: minmax(0, 1.02fr) minmax(0, 0.98fr);
            gap: 18px;
            max-width: 100%;
        }

        .preview-sticky-box {
            position: sticky;
            top: 16px;
            background: #0b1120;
            border: 1px solid var(--card-border);
            border-radius: 14px;
            box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
            overflow: hidden;
            opacity: 0;
            transform: translateX(25px);
            pointer-events: none;
            max-height: 0;
            padding: 0;
            border-width: 0;
            transition: opacity 0.3s ease, transform 0.35s cubic-bezier(0.25, 0.8, 0.25, 1);
        }
        .split-cuti-wrapper.preview-active .preview-sticky-box {
            opacity: 1;
            transform: translateX(0);
            pointer-events: auto;
            max-height: none;
            padding: 12px;
            border-width: 1px;
        }

        @media (max-width: 1200px) {
            .split-cuti-wrapper.preview-active {
                grid-template-columns: 1fr;
            }
            .preview-sticky-box {
                position: static !important;
            }
        }

        .btn-toggle-preview {
            display: inline-flex;
            align-items: center;
            gap: 7px;
            padding: 7px 13px;
            border-radius: 8px;
            font-size: 12px;
            font-weight: 650;
            cursor: pointer;
            border: 1px solid rgba(255,200,0, 0.45);
            background: rgba(255,200,0, 0.14);
            color: #FFD940;
            transition: all 0.2s ease;
        }
        .btn-toggle-preview:hover {
            background: rgba(255,200,0, 0.25);
            color: #fff;
        }
        .btn-toggle-preview.active {
            background: #B38600;
            border-color: #FFC800;
            color: #ffffff;
        }

        .preview-toolbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-bottom: 10px;
            margin-bottom: 10px;
            border-bottom: 1px solid rgba(148, 163, 184, 0.18);
        }
        .preview-scroll-area {
            max-height: calc(100vh - 130px);
            overflow-y: auto;
            overflow-x: hidden;
            background: #1e293b;
            padding: 12px;
            border-radius: 10px;
        }
        .preview-scroll-area::-webkit-scrollbar {
            width: 7px;
        }
        .preview-scroll-area::-webkit-scrollbar-thumb {
            background: #475569;
            border-radius: 4px;
        }

        /* STAGE AUTO-SCALE A4 (AGAR SUSUNAN 100% SAMA DENGAN HASIL CETAK) */
        .a4-scale-stage {
            width: 100%;
            position: relative;
            overflow: hidden;
        }
        .a4-paper-sheet {
            width: 210mm;
            background: #ffffff;
            color: #000000;
            font-family: Arial, Helvetica, sans-serif;
            font-size: 10.5pt;
            line-height: 1.42;
            padding: 13mm 16mm;
            border-radius: 2px;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.5);
            box-sizing: border-box;
            transform-origin: top left;
            margin-bottom: 18px;
        }
        .a4-paper-sheet:last-child {
            margin-bottom: 0;
        }

        /* KOP SURAT RESMI (dipakai Surat Jalan) */
        .pv-kop-table {
            width: 100%;
            border-bottom: 2px solid #000;
            padding-bottom: 7px;
            margin-bottom: 14px;
            border-collapse: collapse;
        }
        .pv-doc-title {
            text-align: center;
            font-weight: 800;
            font-size: 13pt;
            text-decoration: underline;
            margin-bottom: 14px;
            letter-spacing: 0.4px;
        }
        .pv-ttd-cuti {
            width: 100%;
            border-collapse: collapse;
            text-align: center;
            font-size: 9.2pt;
            margin-top: 10px;
            table-layout: fixed;
        }
        .pv-ttd-cuti th, .pv-ttd-cuti td {
            border: 1.2px solid #000;
            padding: 5px 4px;
            vertical-align: middle;
            word-wrap: break-word;
        }
        .pv-ttd-cuti th {
            background: #f8fafc;
            font-weight: bold;
        }
        .pv-ttd-space {
            height: 54px;
        }

        /* =====================================================================
           DOKUMEN 2: SURAT JALAN CUTI (2 rangkap + garis potong)
           SAMA DENGAN HASIL CETAK PDF
           ===================================================================== */
        #pvBoxSuratJalan.a4-paper-sheet {
            padding: 10mm 14mm;
            font-family: Arial, Helvetica, sans-serif;
            font-size: 9pt;
            line-height: normal;
            color: #000;
        }
        #pvBoxSuratJalan * { box-sizing: border-box; }
        #pvBoxSuratJalan table { border-collapse: collapse; background: transparent; }
        #pvBoxSuratJalan td { padding: 0; border: none; background: transparent; color: #000; vertical-align: top; }

        #pvBoxSuratJalan .sj-copy { border: 1px solid #000; padding: 4mm 5mm 3mm; }

        #pvBoxSuratJalan .sj-kop { width: 100%; border-bottom: 1.5px solid #000; }
        #pvBoxSuratJalan .sj-kop td { vertical-align: middle; padding-bottom: 5px; }
        #pvBoxSuratJalan .sj-kop-logo { width: 15mm; text-align: center; }
        #pvBoxSuratJalan .sj-kop-info { padding-left: 4px; line-height: 1.3; }
        #pvBoxSuratJalan .sj-kop-nama { font-size: 13pt; font-weight: 800; }
        #pvBoxSuratJalan .sj-kop-alamat { font-size: 6.3pt; color: #333; }
        #pvBoxSuratJalan .sj-kop-brand { width: 42mm; border-left: 1px solid #000; text-align: center; line-height: 1.05; }
        #pvBoxSuratJalan .sj-brand-axel { font-size: 11pt; font-weight: 900; letter-spacing: 1px; }
        #pvBoxSuratJalan .sj-brand-rox  { font-size: 9.5pt; font-weight: 900; }
        #pvBoxSuratJalan .sj-brand-axel span, #pvBoxSuratJalan .sj-brand-rox span { color: #eab308; }
        #pvBoxSuratJalan .sj-brand-sub  { font-size: 5pt; font-weight: 700; margin-bottom: 3px; }

        #pvBoxSuratJalan .sj-judul { text-align: center; font-size: 11pt; font-weight: 700; text-decoration: underline; margin: 7px 0 6px; }

        #pvBoxSuratJalan .sj-isi { width: 100%; table-layout: fixed; }
        #pvBoxSuratJalan .sj-isi td { padding: 2px 0; line-height: 1.35; }
        #pvBoxSuratJalan .sj-isi td.sj-lbl { width: 57mm; white-space: nowrap; }
        #pvBoxSuratJalan .sj-isi td.sj-tdk { width: 4mm; }

        #pvBoxSuratJalan .sj-penutup { margin: 8px 0 4px; }
        #pvBoxSuratJalan .sj-tgl { text-align: right; margin-bottom: 6px; }

        #pvBoxSuratJalan .sj-ttd { width: 100%; table-layout: fixed; }
        #pvBoxSuratJalan .sj-ttd td { text-align: center; }
        #pvBoxSuratJalan .sj-ttd .sj-ruang td { height: 15mm; }
        #pvBoxSuratJalan .sj-catatan { text-align: right; font-weight: 700; font-size: 7.5pt; margin-top: 6px; }

        #pvBoxSuratJalan .sj-potong {
            display: flex; align-items: center; gap: 6px;
            margin: 4mm -6mm; color: #555; font-size: 7pt;
        }
        #pvBoxSuratJalan .sj-potong::before,
        #pvBoxSuratJalan .sj-potong::after { content: ""; flex: 1; border-top: 1px dashed #555; }

        /* =====================================================================
           DOKUMEN 1: FORMULIR PERMOHONAN CUTI
           SAMA PERSIS DENGAN FILE CETAK (cetak-cuti.php)
           Semua style di-scope ke #sheetDoc1 agar tidak bentrok dengan style.css
           ===================================================================== */
        #sheetDoc1.a4-paper-sheet {
            padding: 10mm 14mm;
            font-family: Cambria, "Times New Roman", Georgia, serif;
            font-size: 10pt;
            line-height: normal;
            color: #000;
        }
        #sheetDoc1 * { box-sizing: border-box; }
        #sheetDoc1 table { border-collapse: collapse; background: transparent; }
        #sheetDoc1 td {
            padding: 0;
            vertical-align: top;
            border: none;
            background: transparent;
            color: #000;
        }

        /* Kop surat */
        #sheetDoc1 .cf-kop { width: 100%; border-bottom: 1.5px solid #000; }
        #sheetDoc1 .cf-kop td { vertical-align: middle; padding-bottom: 8px; }
        #sheetDoc1 .cf-kop-logo { width: 20mm; text-align: center; }
        #sheetDoc1 .cf-kop-info { font-family: Arial, Helvetica, sans-serif; line-height: 1.25; padding-left: 4px; }
        #sheetDoc1 .cf-kop-nama { font-size: 15pt; font-weight: 900; letter-spacing: .2px; }
        #sheetDoc1 .cf-kop-alamat { font-size: 6.8pt; color: #333; }
        #sheetDoc1 .cf-kop-brand {
            width: 38mm;
            font-family: Arial, Helvetica, sans-serif;
            border-left: 1.5px solid #000;
            padding-left: 10px;
            line-height: 1.05;
        }
        #sheetDoc1 .cf-brand-axel { font-size: 15pt; font-weight: 900; letter-spacing: 1px; }
        #sheetDoc1 .cf-brand-rox  { font-size: 11.5pt; font-weight: 900; }
        #sheetDoc1 .cf-brand-axel span, #sheetDoc1 .cf-brand-rox span { color: #eab308; }
        #sheetDoc1 .cf-brand-sub  { font-size: 5.8pt; font-weight: 700; letter-spacing: .3px; margin-bottom: 3px; }

        /* Judul */
        #sheetDoc1 .cf-judul {
            text-align: center;
            font-size: 16pt;
            font-weight: 700;
            text-decoration: underline;
            margin: 6px 0 14px;
        }

        /* Grid 2 kolom sejajar */
        #sheetDoc1 .cf-grid { width: 100%; table-layout: fixed; }
        #sheetDoc1 .cf-grid > tbody > tr > td.cf-kiri  { width: 50%; padding-right: 6mm; }
        #sheetDoc1 .cf-grid > tbody > tr > td.cf-kanan { width: 50%; padding-left: 2mm; }
        #sheetDoc1 .cf-grid .cf-judul-sec td { padding-bottom: 6px; }
        #sheetDoc1 .cf-grid .cf-spasi td { height: 14px; }

        /* Isian label : nilai */
        #sheetDoc1 table.cf-isian { width: 100%; table-layout: fixed; }
        #sheetDoc1 table.cf-isian td { line-height: 1.35; padding: 1px 0; }
        #sheetDoc1 table.cf-isian td.cf-lbl { width: 31mm; white-space: nowrap; }
        #sheetDoc1 table.cf-isian td.cf-tdk { width: 4mm; text-align: center; }
        #sheetDoc1 table.cf-isian.cf-hrd td.cf-lbl { width: 38mm; }
        #sheetDoc1 table.cf-isian.cf-hrd td.cf-val { white-space: nowrap; }

        /* Checklist keperluan */
        #sheetDoc1 table.cf-cek { width: 100%; }
        #sheetDoc1 table.cf-cek td { line-height: 1.35; padding: 1px 0; }
        #sheetDoc1 table.cf-cek td.cf-kotak { width: 9mm; text-align: center; }
        #sheetDoc1 .cf-chk {
            display: inline-block;
            width: 11px; height: 11px;
            border: 1px solid #000;
            vertical-align: -1px;
            font-size: 8pt; line-height: 10px;
            text-align: center; font-weight: 700;
        }

        /* Garis pemisah */
        #sheetDoc1 .cf-garis { border: 0; border-top: 1.5px solid #000; margin: 10px 0; }

        /* HRD & keterangan */
        #sheetDoc1 .cf-hrd-judul { font-weight: 700; line-height: 1.35; margin: 8px 0 12px; }
        #sheetDoc1 .cf-penutup { margin-top: 24px; line-height: 1.5; }
        #sheetDoc1 .cf-penutup p { margin: 0; }
        #sheetDoc1 .cf-tgl-cetak { margin-top: 22px; }
        #sheetDoc1 .cf-ket-box {
            border: 1px solid #000;
            height: 72mm;
            padding: 5px 8px;
            display: flex;
            flex-direction: column;
        }
        #sheetDoc1 .cf-ket-judul { font-weight: 700; font-style: italic; }
        #sheetDoc1 .cf-ket-isi { flex: 1; margin-top: 6px; font-size: 9.5pt; line-height: 1.35; }
        #sheetDoc1 .cf-ket-ttd { text-align: right; padding-right: 4mm; }
        #sheetDoc1 .cf-spasi-ttd { height: 16mm; }

        /* Tanda tangan */
        #sheetDoc1 .cf-ttd { width: 100%; table-layout: fixed; margin-top: 26px; }
        #sheetDoc1 .cf-ttd td { text-align: center; vertical-align: top; }
        #sheetDoc1 .cf-ttd .cf-ruang td { height: 26mm; }

        #sheetDoc1 .cf-wajib {
            margin-top: 22px;
            font-family: Calibri, Arial, sans-serif;
            font-weight: 700;
            font-size: 8.5pt;
        }
    </style>
</head>
<body>
    `;
  o += await sidebarHtml();
  o += `
    <div class="main-content">
        <header>
            <h1>Formulir Permohonan Cuti Karyawan</h1>
            `;
  o += htmlHeaderUser(sesi);
  o += `
        </header>

        <div class="content-body">
            <!-- WRAPPER YANG BISA DIGESER 1 LAYAR <-> 2 LAYAR -->
            <div class="split-cuti-wrapper" id="splitCutiWrapper">
                <!-- LAYAR 1 (KIRI): FORM INPUT PERMOHONAN CUTI -->
                <div class="panel" style="margin: 0;">
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 15px;">
                        <h2 style="font-size: 16px; color: #fff; margin: 0;">
                            <i class="fa-solid fa-calendar-check" style="color: var(--sky);"></i> 
                            `;
  o += _s(editData ? 'Edit Formulir Permohonan Cuti' : 'Buat Formulir Permohonan Cuti');
  o += `
                        </h2>

                        <div style="display: flex; align-items: center; gap: 8px;">
                            <a href="/cetak-cuti?kosong=1" target="_blank" class="btn-toggle-preview" style="text-decoration:none"><i class="fa-solid fa-print"></i> <span>Cetak Formulir Kosong</span></a>
                            <button type="button" id="btnTogglePreview" class="btn-toggle-preview" onclick="toggleLivePreview()">
                                <i class="fa-solid fa-columns"></i> <span>Tampilkan Live Preview</span>
                            </button>

                            `;
  if (editData) {
    o += `
                                <a href="/surat-cuti" class="btn-action" style="padding: 7px 12px; font-size: 12px; background: #334155;">
                                    <i class="fa-solid fa-xmark"></i> Batal Edit
                                </a>
                            `;
  }
  o += `
                        </div>
                    </div>

                    `;
  if (! _empty(pesan)) {
    o += `
                        <div style="background: rgba(16, 185, 129, 0.15); border: 1px solid #10b981; color: #10b981; padding: 12px 15px; border-radius: 9px; margin-bottom: 16px; font-size: 13px; font-weight: 600;">
                            <i class="fa-solid fa-circle-check"></i> `;
    o += _s(pesan);
    o += `
                        </div>
                    `;
  }
  o += `

                    <form method="POST" action="">
                        <input type="hidden" name="edit_id" value="`;
  o += _s(editData ? _int(editData?.id_cuti) : 0);
  o += `">

                        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 12px; margin-bottom: 12px;">
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--sky); margin-bottom: 4px;">Pilih Nama Karyawan (Data Diri &amp; Sisa Cuti Otomatis)</label>
                                <select name="id_karyawan" id="selectKaryawan" class="form-control" required onchange="isiOtomatisKaryawan()">
                                    <option value="">-- Pilih Karyawan --</option>
                                    `;
  for (const k of _vals(karyawanList)) {
    o += `
                                        <option value="`;
    o += _s(k?.id_karyawan);
    o += `"
                                            `;
    o += _s((editData && editData?.id_karyawan == k?.id_karyawan) ? 'selected' : '');
    o += `
                                            data-nama="`;
    o += _s(h(k?.nama_karyawan));
    o += `"
                                            data-nik="`;
    o += _s(h(k?.nik));
    o += `"
                                            data-tmk="`;
    o += _s(h(k?.tmk));
    o += `"
                                            data-jabatan="`;
    o += _s(h(k?.jabatan));
    o += `"
                                            data-dept="`;
    o += _s(h(k?.departemen));
    o += `"
                                            data-wa="`;
    o += _s(h(k?.no_wa));
    o += `"
                                            data-email="`;
    o += _s(h(k?.email));
    o += `"
                                            data-alamat="`;
    o += _s(h(k?.alamat));
    o += `"
                                            data-hak="`;
    o += _s(_int(k?.hak_cuti));
    o += `"
                                            data-sudah="`;
    o += _s(_int(k?.cuti_terpakai));
    o += `">
                                            [`;
    o += _s(h(k?.nik));
    o += `] `;
    o += _s(h(k?.nama_karyawan));
    o += ` — `;
    o += _s(h(k?.jabatan));
    o += `
                                        </option>
                                    `;
  }
  o += `
                                </select>
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Tanggal Pengajuan</label>
                                <input type="date" name="tanggal_pengajuan" id="tglPengajuan" class="form-control" value="`;
  o += _s(editData ? h(editData?.tanggal_pengajuan) : _date('Y-m-d'));
  o += `" required oninput="renderLiveCuti()" onchange="renderLiveCuti()">
                            </div>
                        </div>

                        <!-- PREVIEW RINGKAS KARYAWAN -->
                        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; background: rgba(11, 15, 25, 0.55); border: 1px solid var(--card-border); padding: 10px 12px; border-radius: 10px; margin-bottom: 12px;">
                            <div><small style="color: var(--text-muted); font-size: 10px;">No. ID Karyawan</small><div id="viewNik" style="font-weight: 700; color: #fff; font-size: 12.5px;">-</div></div>
                            <div><small style="color: var(--text-muted); font-size: 10px;">Jabatan / Dept</small><div id="viewJabatan" style="font-weight: 600; color: #fff; font-size: 12.5px;">-</div></div>
                            <div><small style="color: var(--text-muted); font-size: 10px;">No. WA / Email</small><div id="viewKontak" style="font-weight: 600; color: #fff; font-size: 12px;">-</div></div>
                            <div><small style="color: var(--text-muted); font-size: 10px;">Sisa Hak Cuti</small><div id="viewCuti" style="font-weight: 700; color: #10b981; font-size: 12.5px;">-</div></div>
                        </div>

                        <div style="display: grid; grid-template-columns: 1.4fr 1fr 1fr 0.65fr; gap: 10px; margin-bottom: 12px;">
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Keperluan Cuti</label>
                                <select name="kategori_cuti" id="kategoriCuti" class="form-control" required onchange="renderLiveCuti()">
                                    `;
  var kategoriList = ['Cuti/Istirahat Tahunan','Cuti Hamil/ Melahirkan','Cuti Menikah','Cuti Khitanan/Baptisan','Cuti Istri Melahirkan','Cuti Kedukaan'];
  for (const kat of _vals(kategoriList)) {
    var selKat = (editData && editData?.kategori_cuti === kat) ? 'selected' : '';
    o += `
                                        <option value="`;
    o += _s(kat);
    o += `" `;
    o += _s(selKat);
    o += `>`;
    o += _s(kat);
    o += `</option>
                                    `;
  }
  o += `
                                </select>
                            </div>
                            <div style="grid-column: span 3;">
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--sky); margin-bottom: 6px;">Tanggal Cuti <span style="font-weight: 400; color: var(--text-muted);">— pilih salah satu cara. Minggu &amp; tanggal merah tidak dihitung.</span></label>
                                <input type="hidden" name="mode_tanggal" id="modeTanggal" value="`;
  o += _s(h(modeAwal));
  o += `">
                                <div class="pilih-mode" style="display: inline-flex; gap: 6px; padding: 4px; border-radius: 12px; background: rgba(255,200,0,.08); border: 1px solid rgba(255,200,0,.25); margin-bottom: 10px;">
                                    <button type="button" id="modeRentangBtn" onclick="setModeTanggal('rentang')" style="border: 0; padding: 8px 14px; border-radius: 9px; font: 700 12.5px Inter, Arial; cursor: pointer;"><i class="fa-solid fa-arrow-right-long"></i> Berurutan (dari s/d sampai)</button>
                                    <button type="button" id="modeDaftarBtn" onclick="setModeTanggal('daftar')" style="border: 0; padding: 8px 14px; border-radius: 9px; font: 700 12.5px Inter, Arial; cursor: pointer;"><i class="fa-solid fa-calendar-days"></i> Tidak berurutan (pilih satu per satu)</button>
                                </div>
                                <div id="areaRentang" style="display: none; gap: 10px; align-items: center; flex-wrap: wrap; font-size: 12.5px; color: var(--text-muted);">
                                    <span>Dari</span> <input type="date" id="rentangDari" class="form-control" style="width: 170px;"> <span>s/d</span> <input type="date" id="rentangSampai" class="form-control" style="width: 170px;">
                                </div>
                                <div id="areaDaftar" style="display: none;">
                                    <input type="text" name="tanggal_daftar" id="tglDaftar" class="form-control" value="`;
  o += _s(h(_implode(', ',awalDaftar)));
  o += `" placeholder="Klik untuk memilih tanggal cuti (boleh lebih dari satu)..." readonly style="cursor: pointer;">
                                </div>
                                <input type="hidden" name="tanggal_daftar_rentang" id="tglDaftarRentang" value="">
                                <input type="hidden" name="tanggal_mulai" id="tglMulai" value="`;
  o += _s(editData ? h(editData?.tanggal_mulai) : '');
  o += `">
                                <input type="hidden" name="tanggal_selesai" id="tglSelesai" value="`;
  o += _s(editData ? h(editData?.tanggal_selesai) : '');
  o += `">
                                <div id="infoDaftar" style="margin-top: 8px; font-size: 12.5px; color: #FFD940;"></div>
                                <input type="hidden" name="jumlah_hari" id="jmlHari" value="`;
  o += _s(editData ? _int(editData?.jumlah_hari) : 0);
  o += `">
                            </div>
                        </div>

                        <!-- BARIS 1: KETERANGAN & ALAMAT SELAMA CUTI -->
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px;">
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Keterangan*</label>
                                <input type="text" name="keterangan" id="inputKeterangan" class="form-control" value="`;
  o += _s(editData ? h(editData?.keterangan) : '');
  o += `" placeholder="Alasan / keterangan cuti..." required oninput="renderLiveCuti()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Alamat Selama Cuti</label>
                                <input type="text" name="tujuan_alamat" id="inputAlamat" class="form-control" value="`;
  o += _s(editData ? h(editData?.tujuan_alamat) : '');
  o += `" placeholder="Otomatis terisi dari data karyawan" oninput="renderLiveCuti()">
                            </div>
                        </div>

                        <!-- BARIS 2: PENGGANTI TUGAS -->
                        <div style="display: grid; grid-template-columns: 1.5fr 1fr 1fr; gap: 10px; margin-bottom: 12px;">
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Pengganti Tugas Sementara (Nama)</label>
                                <input type="text" name="pengganti_nama" id="penggantiNama" class="form-control" value="`;
  o += _s(editData ? h(editData?.pengganti_nama) : '');
  o += `" placeholder="........................................" oninput="renderLiveCuti()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">No. ID Pengganti</label>
                                <input type="text" name="pengganti_nik" id="penggantiNik" class="form-control" value="`;
  o += _s(editData ? h(editData?.pengganti_nik) : '');
  o += `" placeholder="........................" oninput="renderLiveCuti()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Jabatan Pengganti</label>
                                <input type="text" name="pengganti_jabatan" id="penggantiJabatan" class="form-control" value="`;
  o += _s(editData ? h(editData?.pengganti_jabatan) : '');
  o += `" placeholder=".............................." oninput="renderLiveCuti()">
                            </div>
                        </div>

                        <!-- BARIS 3: TTD PEJABAT -->
                        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 14px;">
                            <div>
                                <label style="display: block; font-size: 10.5px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Diketahui (Kasie)</label>
                                <input type="text" name="kasie_nama" id="kasieNama" class="form-control" value="`;
  o += _s(editData ? h(editData?.kasie_nama) : '');
  o += `" placeholder="Nama Kasie..." oninput="renderLiveCuti()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 10.5px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Diketahui (Kabid)</label>
                                <input type="text" name="kabid_nama" id="kabidNama" class="form-control" value="`;
  o += _s(editData ? h(editData?.kabid_nama) : 'Khoirul Witoyo');
  o += `" oninput="renderLiveCuti()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 10.5px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Disetujui (HRD)</label>
                                <input type="text" name="hrd_nama" id="hrdNama" class="form-control" value="`;
  o += _s(editData ? h(editData?.hrd_nama) : '');
  o += `" placeholder="Nama HRD..." oninput="renderLiveCuti()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 10.5px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Manager Ops</label>
                                <input type="text" name="mengetahui_ops" id="mengetahuiOps" class="form-control" value="`;
  o += _s(editData ? h(editData?.mengetahui_ops) : 'Danu Tri Wibowo');
  o += `" oninput="renderLiveCuti()">
                            </div>
                        </div>

                        <!-- PILIHAN CETAK SURAT JALAN CUTI -->
                        <div style="background: rgba(255,200,0, 0.1); border: 1px solid rgba(255,200,0, 0.35); border-radius: 10px; padding: 12px 14px; margin-bottom: 14px;">
                            <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px;">
                                <div>
                                    <div style="font-size: 12.5px; font-weight: 700; color: #FFC800; margin-bottom: 2px;">
                                        <i class="fa-solid fa-route"></i> Cetak Sekaligus Surat Jalan Cuti?
                                    </div>
                                    <div id="infoModeTanggal" style="font-size: 11px; color: #cbd5e1;">
                                        Pilih <strong>Ya</strong> agar data otomatis masuk ke Surat Jalan Cuti &amp; tercetak bersamaan (1x cetak keluar 2 surat).
                                    </div>
                                </div>
                                <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                                    <label style="display: inline-flex; align-items: center; gap: 5px; background: rgba(15, 23, 42, 0.75); border: 1px solid #FFC800; padding: 7px 11px; border-radius: 8px; cursor: pointer; font-size: 12px; font-weight: 600; color: #fff;">
                                        <input type="radio" name="cetak_surat_jalan" id="opsiSjYa" value="ya" checked onchange="updateLabelTombol()">
                                        Ya, + Surat Jalan
                                    </label>
                                    <label style="display: inline-flex; align-items: center; gap: 5px; background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(148, 163, 184, 0.35); padding: 7px 11px; border-radius: 8px; cursor: pointer; font-size: 12px; font-weight: 600; color: #cbd5e1;">
                                        <input type="radio" name="cetak_surat_jalan" id="opsiSjTidak" value="tidak" onchange="updateLabelTombol()">
                                        Tidak, Form Saja
                                    </label>
                                </div>
                            </div>

                            <div id="boxTujuanSuratJalan" style="margin-top: 10px; padding-top: 10px; border-top: 1px dashed rgba(255,200,0, 0.3);">
                                <label style="display: block; font-size: 11px; font-weight: 650; color: #FFC800; margin-bottom: 4px;">
                                    Alamat / Tujuan Saat Cuti <span style="font-weight: 400; color: #cbd5e1;">(Khusus Surat Jalan Cuti)</span>
                                </label>
                                <input type="text" name="tujuan_surat_jalan" id="inputTujuanSJ" class="form-control" value="`;
  o += _s(h(editTujuanSJ));
  o += `" placeholder="Ketik tujuan / lokasi perjalanan cuti untuk Surat Jalan Cuti..." oninput="renderLiveCuti()">
                            </div>
                        </div>

                        <button type="submit" id="btnSubmitCuti" class="btn-action" style="width: 100%; justify-content: center; padding: 13px;">
                            <i class="fa-solid fa-file-circle-check"></i> `;
  o += _s(editData ? 'Simpan Perubahan &amp; Cetak Formulir + Surat Jalan' : 'Simpan &amp; Cetak Formulir Permohonan Cuti + Surat Jalan');
  o += `
                        </button>
                    </form>
                </div>

                <!-- LAYAR 2 (KANAN): LIVE PREVIEW SURAT SKALA A4 PRESISI -->
                <div class="preview-sticky-box" id="previewStickyBox">
                    <div class="preview-toolbar">
                        <div style="font-size: 13px; font-weight: 700; color: #e2e8f0;">
                            <i class="fa-solid fa-eye" style="color: #FFC800;"></i> Live Preview Dokumen (Skala Cetak A4)
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <span id="badgePreviewMode" style="font-size: 11px; color: #FFC800; background: rgba(255,200,0, 0.12); border: 1px solid rgba(255,200,0, 0.3); padding: 3px 8px; border-radius: 6px;">
                                2 Dokumen
                            </span>
                            <button type="button" onclick="toggleLivePreview(false)" style="background: rgba(239, 68, 68, 0.16); border: 1px solid rgba(239, 68, 68, 0.35); color: #f87171; padding: 4px 8px; border-radius: 6px; font-size: 11px; cursor: pointer;" title="Tutup Live Preview">
                                <i class="fa-solid fa-xmark"></i> Tutup
                            </button>
                        </div>
                    </div>

                    <div class="preview-scroll-area" id="previewScrollArea">
                        <div class="a4-scale-stage" id="a4ScaleStage">

                            <!-- ============ DOKUMEN 1: FORMULIR PERMOHONAN CUTI (SAMA DENGAN CETAK) ============ -->
                            <div class="a4-paper-sheet" id="sheetDoc1">
                                <!-- KOP SURAT -->
                                <table class="cf-kop">
                                    <tr>
                                        <td class="cf-kop-logo">
                                            <svg width="50" height="50" viewBox="0 0 100 100">
                                                <polygon points="50,5 90,28 90,72 50,95 10,72 10,28" fill="#f5b400" />
                                                <polygon points="50,33 65,42 65,58 50,67 35,58 35,42" fill="#ffffff" />
                                                <line x1="50" y1="5"  x2="50" y2="33" stroke="#fff" stroke-width="3"/>
                                                <line x1="90" y1="28" x2="65" y2="42" stroke="#fff" stroke-width="3"/>
                                                <line x1="90" y1="72" x2="65" y2="58" stroke="#fff" stroke-width="3"/>
                                                <line x1="50" y1="95" x2="50" y2="67" stroke="#fff" stroke-width="3"/>
                                                <line x1="10" y1="72" x2="35" y2="58" stroke="#fff" stroke-width="3"/>
                                                <line x1="10" y1="28" x2="35" y2="42" stroke="#fff" stroke-width="3"/>
                                            </svg>
                                        </td>
                                        <td class="cf-kop-info">
                                            <div class="cf-kop-nama">PT. MAJUPERKASA INDONESIA</div>
                                            <div class="cf-kop-alamat">
                                                Jl. Raya Bentok Kampung, RT 001 RW 001, Kec. Bati-Bati, Kab. Tanah Laut<br>
                                                Kalimantan Selatan, Indonesia<br>
                                                Telp: 0851 0687 1555 / 0853 4886 5555, Email: info@axel-indonesia.com
                                            </div>
                                        </td>
                                        <td class="cf-kop-brand">
                                            <img src="/assets/img/logo-axel-roxbond.png" alt="AXEL - ROXBOND" class="logo-brand-kop" style="display: block; height: 13mm; max-width: 100%; margin: 1mm auto 1.5mm; object-fit: contain;">
                                        </td>
                                    </tr>
                                </table>

                                <div class="cf-judul">Permohonan Cuti</div>

                                <!-- BAGIAN ATAS (SEJAJAR PER BARIS) -->
                                <table class="cf-grid">
                                    <tbody>
                                        <tr class="cf-judul-sec">
                                            <td class="cf-kiri">Yang Mengajukan</td>
                                            <td class="cf-kanan">Keperluan :</td>
                                        </tr>
                                        <tr>
                                            <td class="cf-kiri">
                                                <table class="cf-isian">
                                                    <tr><td class="cf-lbl">Nama</td><td class="cf-tdk">:</td><td><strong id="pvCutiNama">-</strong></td></tr>
                                                    <tr><td class="cf-lbl">No. ID Karyawan</td><td class="cf-tdk">:</td><td id="pvCutiNik">-</td></tr>
                                                    <tr><td class="cf-lbl">TMK</td><td class="cf-tdk">:</td><td id="pvCutiTmk">-</td></tr>
                                                    <tr><td class="cf-lbl">Jabatan</td><td class="cf-tdk">:</td><td id="pvCutiJabatan">-</td></tr>
                                                    <tr><td class="cf-lbl">Departemen</td><td class="cf-tdk">:</td><td id="pvCutiDept">-</td></tr>
                                                    <tr><td class="cf-lbl">Tanggal mulai cuti</td><td class="cf-tdk">:</td><td><strong id="pvCutiPeriode">-</strong></td></tr>
                                                </table>
                                            </td>
                                            <td class="cf-kanan">
                                                <table class="cf-cek">
                                                    <tbody id="pvChecklistKeperluan"></tbody>
                                                </table>
                                            </td>
                                        </tr>

                                        <tr class="cf-spasi"><td></td><td></td></tr>

                                        <tr class="cf-judul-sec">
                                            <td class="cf-kiri">Selama tidak ada di tempat, komunikasi melalui<strong>*</strong> :</td>
                                            <td class="cf-kanan">Yang menggantikan tugas sementara :</td>
                                        </tr>
                                        <tr>
                                            <td class="cf-kiri">
                                                <table class="cf-isian">
                                                    <tr><td class="cf-lbl">No. telepon/WA</td><td class="cf-tdk">:</td><td id="pvCutiWa">-</td></tr>
                                                    <tr><td class="cf-lbl">Email</td><td class="cf-tdk">:</td><td id="pvCutiEmail" style="word-break: break-all;">-</td></tr>
                                                    <tr><td class="cf-lbl">Alamat</td><td class="cf-tdk">:</td><td id="pvCutiAlamat">-</td></tr>
                                                </table>
                                            </td>
                                            <td class="cf-kanan">
                                                <table class="cf-isian">
                                                    <tr><td class="cf-lbl">Nama</td><td class="cf-tdk">:</td><td id="pvPenggantiNama">-</td></tr>
                                                    <tr><td class="cf-lbl">No. ID Karyawan</td><td class="cf-tdk">:</td><td id="pvPenggantiNik">-</td></tr>
                                                    <tr><td class="cf-lbl">Jabatan</td><td class="cf-tdk">:</td><td id="pvPenggantiJab">-</td></tr>
                                                </table>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>

                                <hr class="cf-garis">

                                <!-- HRD (KIRI) & KETERANGAN (KANAN) -->
                                <table class="cf-grid">
                                    <tbody>
                                        <tr>
                                            <td class="cf-kiri">
                                                <div class="cf-hrd-judul">Diisi oleh HRD<br>Catatan</div>
                                                <table class="cf-isian cf-hrd">
                                                    <tr><td class="cf-lbl">Hak cuti periode</td><td class="cf-tdk">:</td><td class="cf-val" id="pvHakPeriode">( ............. s/d ............. )</td></tr>
                                                    <tr><td class="cf-lbl">Hak cuti</td><td class="cf-tdk">:</td><td class="cf-val" id="pvHakCuti">12 Hari</td></tr>
                                                    <tr><td class="cf-lbl">Cuti yg sudah diambil</td><td class="cf-tdk">:</td><td class="cf-val" id="pvCutiSudah">0 Hari</td></tr>
                                                    <tr><td class="cf-lbl">Cuti yg belum diambil</td><td class="cf-tdk">:</td><td class="cf-val" id="pvCutiBelum">12 Hari</td></tr>
                                                    <tr><td class="cf-lbl">Cuti yg akan di ambil</td><td class="cf-tdk">:</td><td class="cf-val" id="pvCutiAkan">1 Hari</td></tr>
                                                    <tr><td class="cf-lbl">Sisa hak cuti</td><td class="cf-tdk">:</td><td class="cf-val" id="pvSisaCuti">11 Hari</td></tr>
                                                </table>

                                                <div class="cf-penutup">
                                                    <p>Demikian surat permohonan cuti kerja / Ijin tidak masuk ini saya buat.</p>
                                                    <p>Atas perhatiannya saya ucapkan terima kasih.</p>
                                                </div>
                                                <div class="cf-tgl-cetak" id="pvTglPengajuanBawah">Bentok Kampung, ...</div>
                                            </td>
                                            <td class="cf-kanan">
                                                <div class="cf-ket-box">
                                                    <div class="cf-ket-judul">KETERANGAN* :</div>
                                                    <div class="cf-ket-isi" id="pvCutiKet"></div>
                                                    <div class="cf-ket-ttd">
                                                        Diketahui :
                                                        <div class="cf-spasi-ttd"></div>
                                                        <span id="pvKetKasie">(Kasie Ybs)</span>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>

                                <!-- TANDA TANGAN -->
                                <table class="cf-ttd">
                                    <tr>
                                        <td>Pemohon,</td>
                                        <td colspan="2">Diketahui,</td>
                                        <td>Disetujui,</td>
                                    </tr>
                                    <tr class="cf-ruang"><td></td><td></td><td></td><td></td></tr>
                                    <tr>
                                        <td id="pvTtdPemohon">( .............. )</td>
                                        <td id="pvTtdKabid">(Kabid/Kabag Ybs)</td>
                                        <td id="pvTtdHrd">(Kabag HRD)</td>
                                        <td id="pvTtdOps">(Danu Tri Wibowo)</td>
                                    </tr>
                                </table>

                                <div class="cf-wajib">*wajib diisi</div>
                            </div>

                            <!-- ============ DOKUMEN 2: SURAT JALAN CUTI (SAMA DENGAN CETAK PDF, 2 RANGKAP) ============ -->
                            <div class="a4-paper-sheet" id="pvBoxSuratJalan">
                                <div id="pvSjContainer"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- RIWAYAT PERMOHONAN CUTI -->
            <div class="panel" style="max-width: 1120px; margin: 0 auto;">
                <h2 style="font-size: 16px; color: #fff; margin-bottom: 14px;"><i class="fa-solid fa-list" style="color: var(--sky);"></i> Riwayat Permohonan Cuti</h2>
                <div style="overflow-x: auto;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Tanggal</th>
                                <th>Nama Karyawan</th>
                                <th>Keperluan</th>
                                <th>Periode Cuti</th>
                                <th style="text-align: center;">Sisa Cuti</th>
                                <th style="text-align: center; width: 235px; white-space: nowrap;">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            `;
  if (_count(riwayat) > 0) {
    o += `
                                `;
    for (const r of _vals(riwayat)) {
      o += `
                                <tr>
                                    <td style="white-space: nowrap;">`;
      o += _s(_date('d/m/Y',_strtotime(r?.tanggal_pengajuan)));
      o += `</td>
                                    <td style="font-weight: 600; color: #fff;">
                                        `;
      o += _s(h(r?.nama_karyawan));
      o += ` 
                                        <span style="color: var(--sky); font-size: 11px;">(`;
      o += _s(h(r?.nik));
      o += `)</span>
                                    </td>
                                    <td>`;
      o += _s(h(r?.kategori_cuti));
      o += `</td>
                                    <td style="white-space: nowrap;">`;
      o += _s(! _empty(r?.tanggal_daftar) ? h(teksTanggalSaja(r,liburCuti)) : _date('d/m/Y',_strtotime(r?.tanggal_mulai)) + ' s/d ' + _date('d/m/Y',_strtotime(r?.tanggal_selesai)));
      o += ` (`;
      o += _s(r?.jumlah_hari);
      o += ` hr)</td>
                                    <td style="text-align: center; font-weight: 700; color: #10b981; white-space: nowrap;">`;
      o += _s(r?.sisa_cuti_snap);
      o += ` Hari</td>
                                    <td style="text-align: center; white-space: nowrap;">
                                        <div style="display: inline-flex; align-items: center; gap: 5px; flex-wrap: nowrap;">
                                            <a href="/cetak-cuti?id=`;
      o += _s(r?.id_cuti);
      o += `" class="btn-action" 
                                               style="height: 30px; padding: 0 9px; font-size: 11px; background: #334155; border-radius: 6px; display: inline-flex; align-items: center; gap: 4px;" 
                                               title="Cetak Formulir Cuti Saja">
                                                <i class="fa-solid fa-print"></i> Form
                                            </a>
                                            <a href="/cetak-gabungan-cuti?id=`;
      o += _s(r?.id_cuti);
      o += `" class="btn-action" 
                                               style="height: 30px; padding: 0 10px; font-size: 11px; border-radius: 6px; display: inline-flex; align-items: center; gap: 4px;" 
                                               title="Cetak Formulir Cuti + Surat Jalan">
                                                <i class="fa-solid fa-print"></i> Form+SJ
                                            </a>

                                            <span style="width: 1px; height: 18px; background: rgba(148, 163, 184, 0.25); margin: 0 2px;"></span>

                                            <a href="/surat-cuti?edit=`;
      o += _s(r?.id_cuti);
      o += `" 
                                               style="width: 30px; height: 30px; background: rgba(245, 158, 11, 0.16); border: 1px solid rgba(245, 158, 11, 0.35); color: #f59e0b; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px;" 
                                               title="Edit Data Cuti">
                                                <i class="fa-solid fa-pen-to-square"></i>
                                            </a>
                                            <a href="/surat-cuti?hapus=1&id=`;
      o += _s(r?.id_cuti);
      o += `" 
                                               onclick="return confirm('Hapus riwayat permohonan cuti ini?');" 
                                               style="width: 30px; height: 30px; background: rgba(239, 68, 68, 0.16); border: 1px solid rgba(239, 68, 68, 0.35); color: #ef4444; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px;" 
                                               title="Hapus Data Cuti">
                                                <i class="fa-solid fa-trash"></i>
                                            </a>
                                        </div>
                                    </td>
                                </tr>
                                `;
    }
    o += `
                            `;
  } else {
    o += `
                                <tr><td colspan="6" style="text-align: center; padding: 24px;">Belum ada permohonan cuti.</td></tr>
                            `;
  }
  o += `
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <script>
        // AUTO-SCALE KERTAS A4 (210mm) AGAR 100% PRESISI MENGIKUTI LEBAR PANEL KANAN
        function adjustA4PreviewScale() {
            const wrapper = document.getElementById('splitCutiWrapper');
            if (!wrapper.classList.contains('preview-active')) return;

            const scrollArea = document.getElementById('previewScrollArea');
            const stage = document.getElementById('a4ScaleStage'); if (!stage) return;
            const sheets = stage.querySelectorAll('.a4-paper-sheet');
            if (!scrollArea || !sheets.length) return;

            const availableWidth = scrollArea.clientWidth - 24;
            const a4PixelWidth = sheets[0].offsetWidth || 794;
            const scale = Math.min(1, availableWidth / a4PixelWidth);

            let totalScaledHeight = 0;
            sheets.forEach((sheet, idx) => {
                if (sheet.style.display === 'none') return;
                sheet.style.transform = \`scale(\${scale})\`;
                sheet.style.transformOrigin = 'top left';
                const scaledH = sheet.offsetHeight * scale;
                const gap = (idx > 0) ? 14 : 0;
                sheet.style.position = 'absolute';
                sheet.style.top = \`\${totalScaledHeight + gap}px\`;
                sheet.style.left = '0px';
                totalScaledHeight += scaledH + gap;
            });

            stage.style.height = \`\${Math.ceil(totalScaledHeight)}px\`;
        }

        // FUNGSI TOGGLE GESER LIVE PREVIEW (1 LAYAR <-> 2 LAYAR)
        function toggleLivePreview(forceState = null) {
            const wrapper = document.getElementById('splitCutiWrapper');
            const btn = document.getElementById('btnTogglePreview');
            const isCurrentlyActive = wrapper.classList.contains('preview-active');
            const nextState = (forceState !== null) ? forceState : !isCurrentlyActive;

            if (nextState) {
                wrapper.classList.add('preview-active');
                btn.classList.add('active');
                btn.innerHTML = '<i class="fa-solid fa-eye-slash"></i> <span>Sembunyikan Live Preview</span>';
                renderLiveCuti();
                setTimeout(adjustA4PreviewScale, 60);
                setTimeout(adjustA4PreviewScale, 360);
                localStorage.setItem('mantis_cuti_live_preview', '1');
            } else {
                wrapper.classList.remove('preview-active');
                btn.classList.remove('active');
                btn.innerHTML = '<i class="fa-solid fa-columns"></i> <span>Tampilkan Live Preview</span>';
                localStorage.setItem('mantis_cuti_live_preview', '0');
            }
        }

        function escapeHtml(str) {
            return String(str || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
        }

        function formatTglIndo(ymd) {
            if (!ymd) return '...';
            const parts = ymd.split('-');
            if (parts.length !== 3) return ymd;
            const bulan = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
            const d = parseInt(parts[2], 10);
            const m = parseInt(parts[1], 10);
            const y = parts[0];
            return \`\${d} \${bulan[m] || ''} \${y}\`;
        }

        function tambahSatuHari(ymd) {
            if (!ymd) return '...';
            const parts = ymd.split('-');
            const dt = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
            dt.setDate(dt.getDate() + 1);
            const y = dt.getFullYear();
            const m = String(dt.getMonth() + 1).padStart(2, '0');
            const d = String(dt.getDate()).padStart(2, '0');
            return formatTglIndo(\`\${y}-\${m}-\${d}\`);
        }

        function isiOtomatisKaryawan(keepAlamat = false) {
            const sel = document.getElementById('selectKaryawan');
            const opt = sel.options[sel.selectedIndex];
            if (!opt || !opt.value) {
                document.getElementById('viewNik').textContent = '-';
                document.getElementById('viewJabatan').textContent = '-';
                document.getElementById('viewKontak').textContent = '-';
                document.getElementById('viewCuti').textContent = '-';
                renderLiveCuti();
                return;
            }

            document.getElementById('viewNik').textContent = opt.dataset.nik || '-';
            document.getElementById('viewJabatan').textContent = (opt.dataset.jabatan || '-') + ' / ' + (opt.dataset.dept || '-');
            document.getElementById('viewKontak').textContent = (opt.dataset.wa || '-') + ' / ' + (opt.dataset.email || '-');
            const sisa = parseInt(opt.dataset.hak || 12) - parseInt(opt.dataset.sudah || 0);
            document.getElementById('viewCuti').textContent = sisa + ' dari ' + (opt.dataset.hak || 12) + ' Hari';

            if (!keepAlamat) {
                document.getElementById('inputAlamat').value = opt.dataset.alamat || '';
                document.getElementById('inputTujuanSJ').value = '';
            }
            renderLiveCuti();
        }

        const LIBUR_CUTI = `;
  o += _s(js(liburCuti));
  o += `;
        const fmtYmd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        const hariKerjaJs = d => d.getDay() !== 0 && !LIBUR_CUTI[fmtYmd(d)];
        const NAMA_BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        let fpDaftar = null;
        function periodeTeks(tgls) {
            const g = [];
            tgls.forEach(t => {
                const u = g.length ? g[g.length - 1][1] : null; let sambung = false;
                if (u) { sambung = true; for (let x = new Date(u.getTime() + 864e5); x < t; x = new Date(x.getTime() + 864e5)) { if (hariKerjaJs(x)) { sambung = false; break; } } }
                if (sambung) g[g.length - 1][1] = t; else g.push([t, t]);
            });
            const f = d => d.getDate() + ' ' + NAMA_BLN[d.getMonth()] + ' ' + d.getFullYear();
            return g.map(([a, z]) => a.getTime() === z.getTime() ? f(a) : (a.getMonth() === z.getMonth() && a.getFullYear() === z.getFullYear() ? a.getDate() + ' – ' + f(z) : f(a) + ' – ' + f(z))).join('; ');
        }
        function hitungHariCuti() {
            const tgls = fpDaftar ? fpDaftar.selectedDates.filter(hariKerjaJs).sort((a, b) => a - b) : [];
            document.getElementById('jmlHari').value = tgls.length;
            document.getElementById('tglMulai').value = tgls.length ? fmtYmd(tgls[0]) : '';
            document.getElementById('tglSelesai').value = tgls.length ? fmtYmd(tgls[tgls.length - 1]) : '';
            document.getElementById('infoDaftar').innerHTML = tgls.length
                ? '<b>' + tgls.length + ' hari kerja</b> &nbsp;·&nbsp; ' + periodeTeks(tgls)
                : '<span style="color:#fbbf24">Belum ada tanggal dipilih.</span>';
            if (typeof cekModeSuratJalan === 'function') cekModeSuratJalan(); else renderLiveCuti();
        }
        let modeTgl = 'rentang';
        function setModeTanggal(m, tanpaHitung) {
            modeTgl = m; document.getElementById('modeTanggal').value = m;
            const r = m === 'rentang';
            document.getElementById('areaRentang').style.display = r ? 'flex' : 'none';
            document.getElementById('areaDaftar').style.display = r ? 'none' : 'block';
            [['modeRentangBtn', r], ['modeDaftarBtn', !r]].forEach(([id, on]) => { const b = document.getElementById(id); b.style.background = on ? 'linear-gradient(135deg,#FFC800,#B38600)' : 'transparent'; b.style.color = on ? '#fff' : '#94a3b8'; });
            if (!tanpaHitung) hitungHariCuti();
        }
        function tglRentangDipilih() {
            const dari = document.getElementById('rentangDari').value, sampai = document.getElementById('rentangSampai').value, hasil = [];
            if (dari && sampai && sampai >= dari) for (let x = new Date(dari + 'T00:00:00'); fmtYmd(x) <= sampai && hasil.length < 400; x = new Date(x.getTime() + 864e5)) { if (hariKerjaJs(x)) hasil.push(new Date(x.getTime())); }
            return hasil;
        }
        function hitungHariCuti() {
            const tgls = (modeTgl === 'rentang' ? tglRentangDipilih() : (fpDaftar ? fpDaftar.selectedDates.filter(hariKerjaJs) : [])).sort((a, b) => a - b);
            // Daftar yang dikirim ke server selalu di kolom tanggal_daftar (pada mode rentang diisi dari rentang)
            document.getElementById('tglDaftar').value = tgls.map(fmtYmd).join(', ');
            document.getElementById('jmlHari').value = tgls.length;
            document.getElementById('tglMulai').value = tgls.length ? fmtYmd(tgls[0]) : '';
            document.getElementById('tglSelesai').value = tgls.length ? fmtYmd(tgls[tgls.length - 1]) : '';
            let teks = '';
            if (tgls.length) {
                const f = d => d.getDate() + ' ' + NAMA_BLN[d.getMonth()] + ' ' + d.getFullYear();
                if (modeTgl === 'rentang') teks = tgls.length === 1 ? f(tgls[0]) : f(tgls[0]) + ' s/d ' + f(tgls[tgls.length - 1]);
                else teks = tgls.map(d => d.getDate() + ' ' + NAMA_BLN[d.getMonth()]).join(', ') + ' ' + tgls[tgls.length - 1].getFullYear();
            }
            document.getElementById('infoDaftar').innerHTML = tgls.length ? '<b>' + tgls.length + ' hari kerja</b> &nbsp;·&nbsp; ' + teks : '<span style="color:#fbbf24">Belum ada tanggal dipilih.</span>';
            if (typeof cekModeSuratJalan === 'function') cekModeSuratJalan(); else renderLiveCuti();
        }
        function pasangPemilihDaftar() {
            if (!window.flatpickr) return setTimeout(pasangPemilihDaftar, 150);
            const awal = document.getElementById('tglDaftar').value.split(/[,\\s]+/).filter(Boolean);
            fpDaftar = flatpickr('#tglDaftar', { locale: 'id', mode: 'multiple', dateFormat: 'Y-m-d', conjunction: ', ', altInput: true, altFormat: 'd/m/Y', allowInput: false, disableMobile: true,
                disable: [d => !hariKerjaJs(d)], defaultDate: awal, onChange: () => { if (modeTgl === 'daftar') hitungHariCuti(); } });
            if (fpDaftar.altInput) { fpDaftar.altInput.classList.add('form-control'); fpDaftar.altInput.placeholder = 'Klik untuk memilih tanggal cuti (boleh lebih dari satu)...'; }
            ['rentangDari', 'rentangSampai'].forEach(id => { const el = document.getElementById(id); if (el._flatpickr) el._flatpickr.config.onChange.push(() => hitungHariCuti()); el.addEventListener('change', () => hitungHariCuti()); });
            // Isi awal (mode edit) -> pindahkan ke rentang bila mode rentang
            const modeAwal = document.getElementById('modeTanggal').value || 'rentang';
            if (modeAwal === 'rentang' && awal.length) {
                const a = awal.slice().sort();
                const dari = document.getElementById('rentangDari'), sampai = document.getElementById('rentangSampai');
                if (dari._flatpickr) { dari._flatpickr.setDate(a[0], false); sampai._flatpickr.setDate(a[a.length - 1], false); } else { dari.value = a[0]; sampai.value = a[a.length - 1]; }
            }
            setModeTanggal(modeAwal, true); hitungHariCuti();
        }
        document.addEventListener('DOMContentLoaded', () => setTimeout(pasangPemilihDaftar, 150));
        document.querySelector('form[method="POST"]')?.addEventListener('submit', e => {
            hitungHariCuti();
            if (!document.getElementById('tglDaftar').value) { e.preventDefault(); alert('Pilih minimal satu tanggal cuti (hari kerja).'); }
        });

        function cekModeSuratJalan() {
            const tglMulai = document.getElementById('tglMulai').value;
            if (!tglMulai) {
                renderLiveCuti();
                return;
            }

            const todayStr = new Date().toISOString().split('T')[0];
            const info = document.getElementById('infoModeTanggal');

            if (tglMulai >= todayStr) {
                document.getElementById('opsiSjYa').checked = true;
                info.innerHTML = 'Tanggal cuti hari ini / akan datang: Otomatis memilih <strong>Ya</strong> (data masuk ke Surat Jalan Cuti &amp; tercetak bersamaan).';
            } else {
                document.getElementById('opsiSjTidak').checked = true;
                info.innerHTML = 'Tanggal cuti sudah lewat (susulan): Otomatis memilih <strong>Tidak</strong> (hanya mencetak Formulir Permohonan Cuti saja).';
            }
            updateLabelTombol();
        }

        function updateLabelTombol() {
            const isYa = document.getElementById('opsiSjYa').checked;
            const btn = document.getElementById('btnSubmitCuti');
            const boxSJ = document.getElementById('boxTujuanSuratJalan');
            const pvBoxSJ = document.getElementById('pvBoxSuratJalan');
            const badgeMode = document.getElementById('badgePreviewMode');
            const isEdit = `;
  o += _s(editData ? 'true' : 'false');
  o += `;

            if (isYa) {
                boxSJ.style.display = 'block';
                pvBoxSJ.style.display = 'block';
                badgeMode.textContent = '2 Dokumen';
                btn.innerHTML = isEdit
                    ? '<i class="fa-solid fa-file-circle-check"></i> Simpan Perubahan &amp; Cetak Formulir + Surat Jalan'
                    : '<i class="fa-solid fa-file-circle-check"></i> Simpan &amp; Cetak Formulir Permohonan Cuti + Surat Jalan';
            } else {
                boxSJ.style.display = 'none';
                pvBoxSJ.style.display = 'none';
                badgeMode.textContent = '1 Dokumen';
                btn.innerHTML = isEdit
                    ? '<i class="fa-solid fa-file-circle-check"></i> Simpan Perubahan &amp; Cetak Formulir Cuti Saja'
                    : '<i class="fa-solid fa-file-circle-check"></i> Simpan &amp; Cetak Formulir Permohonan Cuti Saja';
            }
            renderLiveCuti();
        }

        // Helper: isi nama pejabat dalam kurung, atau pakai jabatan default jika kosong
        function namaKurung(nama, defaultLabel) {
            return nama ? \`( \${nama} )\` : defaultLabel;
        }

        // Template 1 rangkap Surat Jalan Cuti (sama dengan hasil cetak PDF)
        function buatSuratJalan(s, catatan) {
            const e = escapeHtml;
            return \`
            <div class="sj-copy">
                <table class="sj-kop">
                    <tr>
                        <td class="sj-kop-logo">
                            <svg width="34" height="34" viewBox="0 0 100 100">
                                <polygon points="50,4 92,28 92,72 50,96 8,72 8,28" fill="#f5a300" />
                                <polygon points="50,30 68,40 68,60 50,70 32,60 32,40" fill="#ffffff" />
                            </svg>
                        </td>
                        <td class="sj-kop-info">
                            <div class="sj-kop-nama">PT. MAJUPERKASA INDONESIA</div>
                            <div class="sj-kop-alamat">
                                Jl. Raya Bentok Kampung, RT 001 RW 001, Kec. Bati-Bati, Kab. Tanah Laut<br>
                                Kalimantan Selatan, Indonesia | Telp: 0851 0687 1555 / 0853 4886 5555
                            </div>
                        </td>
                        <td class="sj-kop-brand">
                            <img src="/assets/img/logo-axel-roxbond.png" alt="AXEL - ROXBOND" class="logo-brand-kop" style="display: block; height: 13mm; max-width: 100%; margin: 1mm auto 1.5mm; object-fit: contain;">
                        </td>
                    </tr>
                </table>

                <div class="sj-judul">SURAT JALAN CUTI</div>

                <table class="sj-isi">
                    <tr><td class="sj-lbl">NAMA</td><td class="sj-tdk">:</td><td><strong>\${e(s.nama)}</strong></td></tr>
                    <tr><td class="sj-lbl">NIK</td><td class="sj-tdk">:</td><td>\${e(s.nik)}</td></tr>
                    <tr><td class="sj-lbl">JABATAN</td><td class="sj-tdk">:</td><td>\${e(s.jabatan)}</td></tr>
                    <tr><td class="sj-lbl">BAGIAN</td><td class="sj-tdk">:</td><td>\${e(s.bagian)}</td></tr>
                    <tr><td class="sj-lbl">TANGGAL CUTI</td><td class="sj-tdk">:</td><td><strong>\${e(s.periode)}</strong></td></tr>
                    <tr><td class="sj-lbl">ALAMAT/TUJUAN SAAT CUTI</td><td class="sj-tdk">:</td><td>\${e(s.tujuan)}</td></tr>
                    <tr><td class="sj-lbl">KETERANGAN</td><td class="sj-tdk">:</td>
                        <td>Pada tanggal <strong>\${e(s.kembali)}</strong> harus Kembali masuk kerja, jika tidak masuk sesuai pengajuan cuti akan dikenakan sanksi.</td></tr>
                </table>

                <div class="sj-penutup">Demikian surat jalan ini dibuat untuk digunakan sebagaimana mestinya.</div>
                <div class="sj-tgl">\${e(s.tanggal)}</div>

                <table class="sj-ttd">
                    <tr><td>Pemohon,</td><td>Diketahui,</td><td>Disetujui,</td></tr>
                    <tr class="sj-ruang"><td></td><td></td><td></td></tr>
                    <tr>
                        <td>( <u>\${e(s.pemohon)}</u> )</td>
                        <td>( \${e(s.kabid)} )</td>
                        <td>( \${e(s.hrd)} )</td>
                    </tr>
                </table>

                <div class="sj-catatan">\${e(catatan)}</div>
            </div>\`;
        }


        function renderLiveCuti() {
            const sel = document.getElementById('selectKaryawan');
            const opt = sel.options[sel.selectedIndex];
            const hasKar = opt && opt.value;
            const titik  = '..............................';

            const nama    = hasKar ? (opt.dataset.nama || '-') : titik;
            const nik     = hasKar ? (opt.dataset.nik || '-') : titik;
            const jabatan = hasKar ? (opt.dataset.jabatan || '-') : titik;
            const dept    = hasKar ? (opt.dataset.dept || '-') : titik;
            const wa      = hasKar ? (opt.dataset.wa || '-') : titik;
            const email   = hasKar ? (opt.dataset.email || '-') : titik;
            const tmk     = hasKar && opt.dataset.tmk ? formatTglIndo(opt.dataset.tmk) : (hasKar ? '-' : titik);
            const hak     = hasKar ? parseInt(opt.dataset.hak || 12, 10) : 12;
            const sudah   = hasKar ? parseInt(opt.dataset.sudah || 0, 10) : 0;

            const tglPengajuan = document.getElementById('tglPengajuan').value;
            const kategori     = document.getElementById('kategoriCuti').value;
            const tglMulai     = document.getElementById('tglMulai').value;
            const tglSelesai   = document.getElementById('tglSelesai').value;
            const jmlHari      = parseInt(document.getElementById('jmlHari').value, 10) || 1;
            const keterangan   = document.getElementById('inputKeterangan').value.trim();
            const alamatCuti   = document.getElementById('inputAlamat').value.trim() || titik;
            const tujuanSJ     = document.getElementById('inputTujuanSJ').value.trim() || '-';

            const pengNama     = document.getElementById('penggantiNama').value.trim() || '-';
            const pengNik      = document.getElementById('penggantiNik').value.trim() || '-';
            const pengJab      = document.getElementById('penggantiJabatan').value.trim() || '-';

            const kasieNama    = document.getElementById('kasieNama').value.trim();
            const kabidNama    = document.getElementById('kabidNama').value.trim();
            const hrdNama      = document.getElementById('hrdNama').value.trim();
            const opsNama      = document.getElementById('mengetahuiOps').value.trim();

            const mulaiStr   = formatTglIndo(tglMulai);
            const selesaiStr = formatTglIndo(tglSelesai);
            const periodeStr = (tglMulai && tglSelesai)
                ? \`\${mulaiStr} s/d \${selesaiStr} (\${jmlHari} Hari)\`
                : titik;

            // ===== DOKUMEN 1: FORMULIR PERMOHONAN CUTI =====
            document.getElementById('pvCutiNama').textContent    = nama;
            document.getElementById('pvCutiNik').textContent     = nik;
            document.getElementById('pvCutiTmk').textContent     = tmk;
            document.getElementById('pvCutiJabatan').textContent = jabatan;
            document.getElementById('pvCutiDept').textContent    = dept;
            document.getElementById('pvCutiPeriode').textContent = periodeStr;

            const semuaKategori = [
                'Cuti/Istirahat Tahunan',
                'Cuti Hamil/ Melahirkan',
                'Cuti Menikah',
                'Cuti Khitanan/Baptisan',
                'Cuti Istri Melahirkan',
                'Cuti Kedukaan'
            ];
            let htmlCheck = '';
            semuaKategori.forEach(item => {
                const checked = (item === kategori) ? '&#10003;' : '';
                htmlCheck += \`<tr><td class="cf-kotak"><span class="cf-chk">\${checked}</span></td><td>\${escapeHtml(item)}</td></tr>\`;
            });
            document.getElementById('pvChecklistKeperluan').innerHTML = htmlCheck;

            document.getElementById('pvCutiWa').textContent     = wa;
            document.getElementById('pvCutiEmail').textContent  = email;
            document.getElementById('pvCutiAlamat').textContent = alamatCuti;

            document.getElementById('pvPenggantiNama').textContent = pengNama;
            document.getElementById('pvPenggantiNik').textContent  = pengNik;
            document.getElementById('pvPenggantiJab').textContent  = pengJab;

            const cutiAkan  = (kategori === 'Cuti/Istirahat Tahunan') ? jmlHari : 0;
            const cutiBelum = Math.max(0, hak - sudah);
            const sisa      = Math.max(0, hak - (sudah + cutiAkan));
            document.getElementById('pvHakCuti').textContent   = \`\${hak} Hari\`;
            document.getElementById('pvCutiSudah').textContent = \`\${sudah} Hari\`;
            document.getElementById('pvCutiBelum').textContent = \`\${cutiBelum} Hari\`;
            document.getElementById('pvCutiAkan').textContent  = \`\${cutiAkan} Hari\`;
            document.getElementById('pvSisaCuti').textContent  = \`\${sisa} Hari\`;

            const tglBawahStr = \`Bentok Kampung, \${formatTglIndo(tglPengajuan)}\`;
            document.getElementById('pvTglPengajuanBawah').textContent = tglBawahStr;

            document.getElementById('pvCutiKet').textContent  = keterangan;
            document.getElementById('pvKetKasie').textContent = namaKurung(kasieNama, '(Kasie Ybs)');

            document.getElementById('pvTtdPemohon').innerHTML = hasKar
                ? \`( <u>\${escapeHtml(nama)}</u> )\`
                : '( .............. )';
            document.getElementById('pvTtdKabid').textContent = namaKurung(kabidNama, '(Kabid/Kabag Ybs)');
            document.getElementById('pvTtdHrd').textContent   = namaKurung(hrdNama, '(Kabag HRD)');
            document.getElementById('pvTtdOps').textContent   = namaKurung(opsNama, '(Danu Tri Wibowo)');

            // ===== DOKUMEN 2: SURAT JALAN CUTI (2 rangkap, sama dengan cetak PDF) =====
            const sjData = {
                nama:    hasKar ? nama : titik,
                nik:     nik,
                jabatan: jabatan,
                bagian:  dept,
                periode: (tglMulai && tglSelesai) ? \`\${mulaiStr} s/d \${selesaiStr}\` : titik,
                tujuan:  tujuanSJ !== '-' ? tujuanSJ : titik,
                kembali: tglSelesai ? tambahSatuHari(tglSelesai) : '..........',
                tanggal: tglBawahStr,
                pemohon: hasKar ? nama : '..............',
                kabid:   kabidNama || 'Kabid / Kabag',
                hrd:     hrdNama || 'Kabag HRD'
            };
            document.getElementById('pvSjContainer').innerHTML =
                buatSuratJalan(sjData, 'DISERAHKAN KE HRD BESERTA SURAT CUTI') +
                '<div class="sj-potong">&#9986; POTONG DI SINI &#9986;</div>' +
                buatSuratJalan(sjData, 'PEGANGAN UNTUK PEMOHON');

            adjustA4PreviewScale();
        }

        window.addEventListener('resize', adjustA4PreviewScale);

        window.addEventListener('DOMContentLoaded', function() {
            if (document.getElementById('selectKaryawan').value) {
                isiOtomatisKaryawan(true);
            }
            updateLabelTombol();

            const savedPref = localStorage.getItem('mantis_cuti_live_preview');
            if (savedPref === '1') {
                toggleLivePreview(true);
            }
        });
    </script>

    `;
  o += NOTIF_MODAL;
  o += `
<script>window.addEventListener('load', function () { window.adjustA4PreviewScale = function () {}; mantisPratinjauPasang({ wadah: 'previewScrollArea', form: 'form[method="POST"]', url: ['/cetak-cuti?preview=1', '/cetak-surat-jalan-cuti?preview=1'], render: 'renderLiveCuti' }); ['pvBoxSuratJalan'].forEach(function (id) { if (!document.getElementById(id)) { var s = document.createElement('div'); s.id = id; s.style.display = 'none'; document.body.appendChild(s); } }); });</script>
</body>`;

  return o;
}
