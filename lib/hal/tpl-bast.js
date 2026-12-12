// HASIL TERJEMAHAN OTOMATIS dari bast-tooling.php (baris 184-1208) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplBast(V) {
  let { sesi, sidebarHtml, pesan, errorMsg, nextUrut, lastUrut, defaultNomorSurat, riwayatBast, totalDokumenBast, daftarKaryawan, bulanRomawi } = V;
  let o = '';
  o += `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Berita Acara Serah Terima (BAST) Tooling - MANTIS</title>
    <link rel="stylesheet" href="/assets/vendor/inter/inter.css">
    <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
    <link rel="stylesheet" href="/assets/css/style.css?v=20261129d">
    <link rel="stylesheet" href="/assets/css/mantis-tema.css?v=20261129d">
    <style>
        /* TOGGLE LAYOUT: 1 LAYAR PENUH (TIDAK LIVE PREVIEW) vs 2 LAYAR (LIVE PREVIEW) */
        .split-bast-wrapper {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 0px;
            gap: 0px;
            align-items: start;
            margin: 0 auto 28px auto;
            max-width: 1020px;
            transition: all 0.35s cubic-bezier(0.25, 0.8, 0.25, 1);
        }
        .split-bast-wrapper.preview-active {
            grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
            gap: 20px;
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
        .split-bast-wrapper.preview-active .preview-sticky-box {
            opacity: 1;
            transform: translateX(0);
            pointer-events: auto;
            max-height: none;
            padding: 14px;
            border-width: 1px;
        }

        @media (max-width: 1280px) {
            .split-bast-wrapper.preview-active {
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
            padding: 6px 12px;
            border-radius: 8px;
            font-size: 11.5px;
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
            margin-bottom: 12px;
            border-bottom: 1px solid rgba(148, 163, 184, 0.18);
            gap: 8px;
            flex-wrap: wrap;
        }
        .preview-scroll-area {
            max-height: calc(100vh - 135px);
            overflow-y: auto;
            overflow-x: hidden;
            background: #1e293b;
            padding: 14px;
            border-radius: 10px;
        }
        .preview-scroll-area::-webkit-scrollbar {
            width: 7px;
        }
        .preview-scroll-area::-webkit-scrollbar-thumb {
            background: #475569;
            border-radius: 4px;
        }

        .a4-scale-stage {
            width: 100%;
            position: relative;
            overflow: hidden;
        }

        .live-paper-a4 {
            background: #ffffff;
            color: #000000;
            font-family: "Times New Roman", Times, serif;
            font-size: 9.2pt;
            line-height: 1.38;
            padding: 11mm 12mm;
            border-radius: 3px;
            box-shadow: 0 6px 22px rgba(0, 0, 0, 0.45);
            width: 210mm;
            box-sizing: border-box;
            transform-origin: top left;
        }
        .pv-kop-table {
            font-family: Arial, Helvetica, sans-serif;
            width: 100%;
            border-bottom: 2px solid #000;
            padding-bottom: 6px;
            margin-bottom: 12px;
            border-collapse: collapse;
        }
        .pv-judul-surat {
            text-align: center;
            font-weight: bold;
            font-size: 10.5pt;
            text-decoration: underline;
            margin-bottom: 2px;
        }
        .pv-nomor-surat {
            text-align: center;
            font-weight: bold;
            font-size: 9.5pt;
            margin-bottom: 12px;
        }
        .pv-identitas-box {
            width: 84%;
            margin: 6px auto 10px auto;
            border-collapse: collapse;
            font-size: 9pt;
        }
        .pv-identitas-box td {
            border: 1px solid #000;
            padding: 3px 8px;
            vertical-align: middle;
        }
        .pv-identitas-box td.lbl { width: 32%; border-right: none; }
        .pv-identitas-box td.colon { width: 4%; border-left: none; text-align: center; }
        .pv-identitas-box td.val { width: 64%; }

        .pv-table-barang {
            width: 98%;
            margin: 6px auto 10px auto;
            border-collapse: collapse;
            font-size: 8.8pt;
        }
        .pv-table-barang th, .pv-table-barang td {
            border: 1px solid #000;
            padding: 4px 6px;
            vertical-align: middle;
        }
        .pv-table-barang th {
            font-weight: bold;
            text-align: center;
            background: #f8fafc;
        }
        .pv-ttd-box {
            width: 98%;
            margin: 6px auto 0 auto;
            border-collapse: collapse;
            text-align: center;
            font-size: 8.5pt;
        }
        .pv-ttd-box th, .pv-ttd-box td {
            border: 1px solid #000;
            padding: 4px 5px;
            vertical-align: middle;
        }
        .pv-ttd-box th { font-weight: normal; }
        .pv-ruang-ttd { height: 48px; }

        /* FORM STYLES */
        .section-divider {
            font-size: 12px;
            font-weight: 700;
            color: var(--sky);
            border-bottom: 1px solid var(--card-border);
            padding-bottom: 6px;
            margin: 18px 0 12px 0;
            text-transform: uppercase;
            letter-spacing: 0.4px;
        }
        .table-bast {
            width: 100%;
            border-collapse: collapse;
            font-size: 13px;
        }
        .table-bast th, .table-bast td {
            padding: 11px 13px;
            border-bottom: 1px solid var(--card-border);
            text-align: left;
            vertical-align: middle;
        }
        .table-bast th {
            background-color: rgba(11, 15, 25, 0.7);
            color: var(--sky);
            font-weight: 700;
        }
        .table-bast td { color: var(--text-muted); }
        .penerima-card {
            background: rgba(11, 15, 25, 0.45);
            border: 1px solid var(--card-border);
            border-radius: 10px;
            padding: 10px 12px;
            margin-bottom: 9px;
            position: relative;
        }

        /* AUTOCOMPLETE NAMA KARYAWAN PIHAK KEDUA */
        .emp-suggest-wrap {
            position: relative;
        }
        .emp-suggest-list {
            position: absolute;
            top: calc(100% + 4px);
            left: 0;
            right: 0;
            background: #0f172a;
            border: 1px solid rgba(255,200,0, 0.45);
            border-radius: 8px;
            max-height: 195px;
            overflow-y: auto;
            z-index: 99;
            box-shadow: 0 10px 24px rgba(0, 0, 0, 0.5);
            display: none;
        }
        .emp-suggest-list.show {
            display: block;
        }
        .emp-suggest-item {
            padding: 7px 10px;
            cursor: pointer;
            border-bottom: 1px solid rgba(148, 163, 184, 0.12);
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 8px;
            font-size: 11.5px;
        }
        .emp-suggest-item:last-child {
            border-bottom: none;
        }
        .emp-suggest-item:hover,
        .emp-suggest-item.active {
            background: rgba(255,200,0, 0.18);
        }
        .emp-suggest-name {
            color: #f8fafc;
            font-weight: 600;
        }
        .emp-suggest-role {
            color: #FFD940;
            font-size: 10.5px;
            text-align: right;
        }

        .barang-header-grid, .row-barang {
            display: grid;
            grid-template-columns: 2.1fr 0.85fr 1.75fr auto;
            gap: 8px;
            align-items: center;
        }
        .barang-header-grid {
            font-size: 11px;
            font-weight: 650;
            color: var(--text-muted);
            margin-bottom: 6px;
        }
        @media (max-width: 768px) {
            .barang-header-grid { display: none; }
            .row-barang { grid-template-columns: 1fr; }
        }
    </style>
</head>
`;
  o += NOTIF_MODAL;
  o += `
<body>
    `;
  o += await sidebarHtml();
  o += `
    <div class="main-content">
        <header>
            <h1>Berita Acara Serah Terima (BAST) Tooling</h1>
            `;
  o += htmlHeaderUser(sesi);
  o += `
        </header>

        <div class="content-body">
            <!-- WRAPPER TOGGLE: 1 LAYAR (TIDAK LIVE PREVIEW) <-> 2 LAYAR (LIVE PREVIEW) -->
            <div class="split-bast-wrapper" id="splitBastWrapper">
                <!-- LAYAR 1 (KIRI): FORM INPUT BAST -->
                <div class="panel" style="margin: 0;">
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 14px;">
                        <h2 style="font-size: 15.5px; color: #fff; margin: 0;">
                            <i class="fa-solid fa-file-signature" style="color: var(--sky);"></i> Input Berita Acara Tooling
                        </h2>
                        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                            <span id="badgeNomorSurat" style="background: rgba(255,200,0, 0.18); border: 1px solid rgba(255,200,0, 0.45); color: #FFD940; padding: 5px 12px; border-radius: 8px; font-weight: 700; font-size: 12px;">
                                <i class="fa-solid fa-hashtag" style="font-size: 10px;"></i> `;
  o += _s(defaultNomorSurat);
  o += `
                            </span>
                            <button type="button" id="btnTogglePreview" class="btn-toggle-preview" onclick="toggleLivePreviewBast()">
                                <i class="fa-solid fa-eye"></i> <span>Live Preview</span>
                            </button>
                        </div>
                    </div>

                    `;
  if (! _empty(errorMsg)) {
    o += `
                        <div style="background-color: rgba(239, 68, 68, 0.15); border: 1px solid #ef4444; color: #fca5a5; padding: 12px 14px; border-radius: 10px; margin-bottom: 15px; font-size: 12.5px; font-weight: 600;">
                            <i class="fa-solid fa-circle-exclamation"></i> `;
    o += _s(h(errorMsg));
    o += `
                        </div>
                    `;
  }
  o += `

                    `;
  if (! _empty(pesan)) {
    o += `
                        <div style="background-color: rgba(16, 185, 129, 0.15); border: 1px solid #10b981; color: #10b981; padding: 12px 14px; border-radius: 10px; margin-bottom: 15px; font-size: 12.5px; font-weight: 600;">
                            <i class="fa-solid fa-circle-check"></i> `;
    o += _s(pesan);
    o += `
                        </div>
                    `;
  }
  o += `

                    <form method="POST" action="" onsubmit="validasiUrutSebelumSubmit()">
                        <!-- NOMOR URUT LANJUTAN & TANGGAL -->
                        <div style="display: grid; grid-template-columns: 1fr 1.1fr 1.6fr; gap: 10px; margin-bottom: 12px;">
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">
                                    No. Urut <span style="color: #fbbf24;">(Min. `;
  o += _s(nextUrut);
  o += `)</span>
                                </label>
                                <input type="number"
                                       name="nomor_urut"
                                       id="nomor_urut"
                                       class="form-control"
                                       value="`;
  o += _s(nextUrut);
  o += `"
                                       min="`;
  o += _s(nextUrut);
  o += `"
                                       data-min-urut="`;
  o += _s(nextUrut);
  o += `"
                                       required
                                       oninput="updateAllPreview()"
                                       onblur="kunciMinimalUrut()"
                                       style="color: #FFC800; font-weight: 700;">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Tanggal Serah Terima</label>
                                <input type="date" name="tanggal_surat" id="tanggal_surat" class="form-control" value="`;
  o += _s(_date('Y-m-d'));
  o += `" required oninput="updateAllPreview()" onchange="updateAllPreview()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Lokasi / Area Pabrik</label>
                                <input type="text" name="area_pabrik" id="area_pabrik" class="form-control" value="pabrik Semen Mortar PT. Maju Perkasa Indonesia" required oninput="renderLiveSurat()">
                            </div>
                        </div>

                        <!-- PIHAK PERTAMA -->
                        <div class="section-divider"><i class="fa-solid fa-user-tie"></i> Pihak Pertama (Diserahkan Oleh)</div>
                        <div style="display: grid; grid-template-columns: 1.2fr 1fr 0.8fr; gap: 10px;">
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Nama Lengkap</label>
                                <input type="text" name="pihak1_nama" id="pihak1_nama" class="form-control" value="Khoirul Witoyo" required oninput="renderLiveSurat()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Divisi</label>
                                <input type="text" name="pihak1_divisi" id="pihak1_divisi" class="form-control" value="Engineering & Civil" required oninput="renderLiveSurat()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Jabatan</label>
                                <input type="text" name="pihak1_jabatan" id="pihak1_jabatan" class="form-control" value="Kabid" required oninput="renderLiveSurat()">
                            </div>
                        </div>

                        <!-- PIHAK KEDUA -->
                        <div class="section-divider" style="display: flex; justify-content: space-between; align-items: center;">
                            <span><i class="fa-solid fa-users"></i> Pihak Kedua (Diterima Oleh)</span>
                            <button type="button" onclick="tambahBarisPenerima()" class="btn-action" style="padding: 4px 10px; font-size: 11px; background: rgba(255,200,0, 0.2); border: 1px solid #FFC800; color: #FFD940;">
                                <i class="fa-solid fa-user-plus"></i> Tambah Penerima
                            </button>
                        </div>
                        <div id="containerPenerima">
                            <div class="penerima-card">
                                <div style="display: grid; grid-template-columns: 1.2fr 1fr 1fr 1fr auto; gap: 8px; align-items: end;">
                                    <div class="emp-suggest-wrap">
                                        <label style="display: block; font-size: 10.5px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Nama Lengkap</label>
                                        <input type="text" name="pihak2_nama[]" class="form-control p2-nama-input" placeholder="Ketik nama karyawan..." autocomplete="off" required oninput="handleP2NamaInput(this)" onfocus="handleP2NamaInput(this)">
                                        <div class="emp-suggest-list"></div>
                                    </div>
                                    <div>
                                        <label style="display: block; font-size: 10.5px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Divisi</label>
                                        <input type="text" name="pihak2_divisi[]" class="form-control" value="Engineering & Civil" required oninput="renderLiveSurat()">
                                    </div>
                                    <div>
                                        <label style="display: block; font-size: 10.5px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Jabatan</label>
                                        <input type="text" name="pihak2_jabatan[]" class="form-control p2-jabatan-input" placeholder="Jabatan / manual..." required oninput="renderLiveSurat()">
                                    </div>
                                    <div>
                                        <label style="display: block; font-size: 10.5px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Nama TTD</label>
                                        <input type="text" name="ttd_penerima_singkat[]" class="form-control ttd-singkat-input" placeholder="Otomatis" oninput="renderLiveSurat()">
                                    </div>
                                    <button type="button" onclick="hapusBarisPenerima(this)" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; border: none; padding: 9px 10px; border-radius: 8px; cursor: pointer;" title="Hapus Penerima"><i class="fa-solid fa-trash"></i></button>
                                </div>
                            </div>
                        </div>

                        <!-- DAFTAR TOOLING / BARANG -->
                        <div class="section-divider" style="display: flex; justify-content: space-between; align-items: center;">
                            <span><i class="fa-solid fa-toolbox"></i> Daftar Tooling / Alat Bantu Kerja</span>
                            <button type="button" onclick="tambahBarisBarang()" class="btn-action" style="padding: 4px 10px; font-size: 11px; background: rgba(16, 185, 129, 0.2); border: 1px solid #10b981; color: #10b981;">
                                <i class="fa-solid fa-plus"></i> Tambah Item
                            </button>
                        </div>
                        <div class="barang-header-grid">
                            <div>Nama Tooling / Barang</div>
                            <div>Qty</div>
                            <div>Untuk (Kegunaan)</div>
                            <div style="width: 34px;"></div>
                        </div>
                        <div id="containerBarang">
                            <div class="row-barang" style="margin-bottom: 8px;">
                                <input type="text" name="nama_barang[]" class="form-control" placeholder='MESIN GERINDA 4" (MAKITA)' required oninput="renderLiveSurat()">
                                <input type="text" name="qty[]" class="form-control" placeholder="1 SET" value="1 SET" required oninput="renderLiveSurat()">
                                <input type="text" name="keterangan_barang[]" class="form-control" placeholder="Misal: MESIN" required oninput="renderLiveSurat()">
                                <button type="button" onclick="hapusBarisBarang(this)" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; border: none; padding: 9px 10px; border-radius: 8px; cursor: pointer;" title="Hapus Baris"><i class="fa-solid fa-trash"></i></button>
                            </div>
                        </div>

                        <!-- PEJABAT MENGETAHUI -->
                        <div class="section-divider"><i class="fa-solid fa-stamp"></i> Pejabat Mengetahui</div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 18px;">
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Diketahui Oleh (Nama)</label>
                                <input type="text" name="diketahui_1_nama" id="diketahui_1_nama" class="form-control" value="Danu Tri Wibowo" required oninput="renderLiveSurat()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Jabatan</label>
                                <input type="text" name="diketahui_1_jabatan" id="diketahui_1_jabatan" class="form-control" value="Manager Operasional" required oninput="renderLiveSurat()">
                            </div>
                        </div>

                        <button type="submit" class="btn-action" style="width: 100%; justify-content: center; padding: 13px; font-size: 13.5px;">
                            <i class="fa-solid fa-file-circle-check"></i> Simpan Berita Acara &amp; Generate Nomor
                        </button>
                    </form>
                </div>

                <!-- LAYAR 2 (KANAN): LIVE PREVIEW TAMPILAN SURAT REAL-TIME -->
                <div class="preview-sticky-box" id="previewStickyBoxBast">
                    <div class="preview-toolbar">
                        <div style="font-size: 13px; font-weight: 700; color: #e2e8f0;">
                            <i class="fa-solid fa-eye" style="color: #FFC800;"></i> Live Preview Tampilan Surat (A4)
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <span style="font-size: 11px; color: #FFC800; background: rgba(255,200,0, 0.12); border: 1px solid rgba(255,200,0, 0.3); padding: 3px 9px; border-radius: 6px;">
                                Otomatis Mengikuti Ketikan
                            </span>
                            <button type="button" onclick="toggleLivePreviewBast(false)" style="background: rgba(239, 68, 68, 0.16); border: 1px solid rgba(239, 68, 68, 0.35); color: #f87171; padding: 4px 9px; border-radius: 6px; font-size: 11px; cursor: pointer;" title="Matikan Live Preview">
                                <i class="fa-solid fa-eye-slash"></i> Tidak Live Preview
                            </button>
                        </div>
                    </div>

                    <div class="preview-scroll-area" id="previewScrollAreaBast">
                        <div class="a4-scale-stage" id="a4StageBast">
                        <div class="live-paper-a4" id="livePaperBast">
                            <!-- KOP SURAT -->
                            <table class="pv-kop-table">
                                <tr>
                                    <td style="width: 11%; vertical-align: middle;">
                                        <svg width="42" height="42" viewBox="0 0 100 100">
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
                                    <td style="width: 61%; vertical-align: middle; padding-left: 5px;">
                                        <div style="font-size: 11.5pt; font-weight: 800; letter-spacing: 0.2px;">PT. MAJUPERKASA INDONESIA</div>
                                        <div style="font-size: 6.6pt; color: #333; line-height: 1.3;">
                                            Jl. Raya Bentok Kampung, RT 001 RW 001, Kec. Bati-Bati, Kab. Tanah Laut<br>
                                            Kalimantan Selatan, Indonesia<br>
                                            Telp: 0851 0687 1555 / 0853 4886 5555, Email: info@axel-indonesia.com
                                        </div>
                                    </td>
                                    <td style="width: 28%; text-align: center; border-left: 1.5px solid #000; padding-left: 6px; vertical-align: middle;">
                                        <img src="/assets/img/logo-axel-roxbond.png" alt="AXEL - ROXBOND" class="logo-brand-kop" style="display: block; height: 13mm; max-width: 100%; margin: 1mm auto 1.5mm; object-fit: contain;">
                                    </td>
                                </tr>
                            </table>

                            <div class="pv-judul-surat">BERITA ACARA SERAH TERIMA<br>TOOLING MAINTENANCE</div>
                            <div class="pv-nomor-surat" id="pvNomorSurat">`;
  o += _s(defaultNomorSurat);
  o += `</div>

                            <p style="text-align: justify; margin: 0 0 6px 0; text-indent: 20px;" id="pvKalimatPembuka">
                                Pada hari Selasa, Tanggal Dua Puluh Empat, Bulan November, Tahun Dua Ribu Dua Puluh Enam (24-11-2026) yang bertanda tangan di bawah ini :
                            </p>

                            <!-- IDENTITAS PIHAK PERTAMA -->
                            <table class="pv-identitas-box">
                                <tr>
                                    <td class="lbl">Nama</td>
                                    <td class="colon">:</td>
                                    <td class="val" id="pvP1Nama">Khoirul Witoyo</td>
                                </tr>
                                <tr>
                                    <td class="lbl">Divisi</td>
                                    <td class="colon">:</td>
                                    <td class="val" id="pvP1Divisi">Engineering &amp; Civil</td>
                                </tr>
                                <tr>
                                    <td class="lbl">Jabatan</td>
                                    <td class="colon">:</td>
                                    <td class="val" id="pvP1Jabatan">Kabid</td>
                                </tr>
                            </table>

                            <p style="text-align: justify; margin: 6px 0; text-indent: 20px;">
                                Menyatakan dengan sebenarnya bahwa telah menyerahkan tooling atau alat bantu kerja untuk keperluan alat kerja di <strong id="pvAreaPabrik">pabrik Semen Mortar PT. Maju Perkasa Indonesia</strong> kepada :
                            </p>

                            <!-- IDENTITAS PIHAK KEDUA (DINAMIS) -->
                            <div id="pvContainerPenerima"></div>

                            <p style="margin: 6px 0 4px 10px;">Adapun tooling atau alat bantu kerja yang diserahkan berupa :</p>

                            <!-- TABEL BARANG (DINAMIS) -->
                            <table class="pv-table-barang">
                                <thead>
                                    <tr>
                                        <th style="width: 7%;">NO.</th>
                                        <th style="width: 45%;">NAMA BARANG</th>
                                        <th style="width: 14%;">QTY</th>
                                        <th style="width: 34%;">UNTUK</th>
                                    </tr>
                                </thead>
                                <tbody id="pvTbodyBarang"></tbody>
                            </table>

                            <p style="text-align: justify; margin: 6px 0; text-indent: 20px;">
                                Diharapkan dengan adanya tooling atau alat bantu kerja ini, PIC disamping pemakaian alat juga agar bisa menjaga/memelihara dan memaksimalkan perawatan mesin. Serta jika terjadi kerusakan pada alat agar segera dibuatkan Berita Acara Kerusakan, dan jika terjadi kehilangan maka tanggung jawab PIC untuk menggantinya.
                            </p>

                            <p style="margin: 5px 0 8px 0; text-indent: 20px;">
                                Demikian berita acara ini dibuat dengan sebenarnya untuk diketahui dan dipergunakan sebagaimana mestinya.
                            </p>

                            <div style="text-align: right; margin: 0 10px 6px 0;" id="pvTanggalBawah">
                                Bentok Kampung, 24 November 2026
                            </div>

                            <!-- TABEL TTD DINAMIS -->
                            <table class="pv-ttd-box" id="pvTableTtd"></table>
                        </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- RIWAYAT BERITA ACARA SERAH TERIMA -->
            <div class="panel" style="margin: 0 auto;">
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 16px;">
                    <h2 style="font-size: 16px; color: #fff; margin: 0;">
                        <i class="fa-solid fa-folder-open" style="color: var(--sky);"></i> Arsip &amp; Riwayat Berita Acara Serah Terima Tooling
                    </h2>
                    <span style="font-size: 12px; color: var(--text-muted);">
                        Total Dokumen: <strong style="color: #FFC800;">`;
  o += _s(totalDokumenBast);
  o += `</strong>
                    </span>
                </div>
                <div style="overflow-x: auto;">
                    <table class="table-bast">
                        <thead>
                            <tr>
                                <th style="width: 5%; text-align: center;">No.</th>
                                <th style="width: 22%;">Nomor Surat</th>
                                <th style="width: 11%; text-align: center;">Tanggal</th>
                                <th style="width: 22%;">Penerima (PIC)</th>
                                <th style="width: 22%;">Daftar Barang &amp; Untuk</th>
                                <th style="width: 18%; text-align: center;">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            `;
  if (_count(riwayatBast) > 0) {
    o += `
                                `;
    var no = 1;
    for (const rb of _vals(riwayatBast)) {
      // (data penerima & barang dimuat lebih dulu di route, bukan query di dalam template)
      var listNamaP = rb.__penerima ?? [];
      var tampilPenerima = ! _empty(listNamaP) ? _implode(', ',listNamaP) : rb?.pihak2_nama;
      var listBrg = rb.__barang ?? [];
      o += `
                                <tr>
                                    <td style="text-align: center; font-weight: 600;">`;
      o += _s(no ++);
      o += `</td>
                                    <td style="color: #fff; font-weight: 700;">`;
      o += _s(h(rb?.nomor_surat));
      o += `</td>
                                    <td style="text-align: center;">`;
      o += _s(_date('d/m/Y',_strtotime(rb?.tanggal_surat)));
      o += `</td>
                                    <td style="color: #fff;">`;
      o += _s(h(tampilPenerima));
      o += `</td>
                                    <td style="font-size: 12px;">
                                        `;
      if (_count(listBrg) > 0) {
        o += `
                                            `;
        for (const bItem of _vals(listBrg)) {
          o += `
                                                <div style="margin-bottom: 4px;">
                                                    <strong style="color: #e2e8f0;">`;
          o += _s(h(bItem?.nama_barang));
          o += `</strong>
                                                    <span style="color: #FFC800;">(`;
          o += _s(h(bItem?.qty));
          o += `)</span>
                                                    `;
          if (! _empty(bItem?.keterangan)) {
            o += `
                                                        <div style="color: #94a3b8; font-size: 11px;">• Untuk: `;
            o += _s(h(bItem?.keterangan));
            o += `</div>
                                                    `;
          }
          o += `
                                                </div>
                                            `;
        }
        o += `
                                        `;
      } else {
        o += `
                                            -
                                        `;
      }
      o += `
                                    </td>
                                    <td style="text-align: center;">
                                        <div style="display: flex; gap: 6px; justify-content: center;">
                                            <a href="/cetak-bast?id=`;
      o += _s(rb?.id_bast);
      o += `" class="btn-action" style="padding: 6px 10px; font-size: 11px; background: linear-gradient(135deg, #B38600, #FFC800);" title="Cetak Langsung">
                                                <i class="fa-solid fa-print"></i> Cetak
                                            </a>
                                            <a href="/edit-bast?id=`;
      o += _s(rb?.id_bast);
      o += `" style="background: rgba(245, 158, 11, 0.18); color: #fbbf24; padding: 6px 9px; border-radius: 6px; font-size: 11px; text-decoration: none;" title="Edit Data">
                                                <i class="fa-solid fa-pen"></i>
                                            </a>
                                            <a href="/bast-tooling?hapus=1&id=`;
      o += _s(rb?.id_bast);
      o += `" onclick="return confirm('Hapus berita acara `;
      o += _s(h(rb?.nomor_surat));
      o += `?');" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; padding: 6px 9px; border-radius: 6px; font-size: 11px; text-decoration: none;" title="Hapus">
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
                                <tr>
                                    <td colspan="6" style="text-align: center; padding: 25px;">Belum ada arsip Berita Acara Serah Terima Tooling.</td>
                                </tr>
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
        const DATA_KARYAWAN_BAST = `;
  o += _s(js(daftarKaryawan));
  o += `;

        function handleP2NamaInput(inputNama) {
            const card = inputNama.closest('.penerima-card');
            const inputTtd = card ? card.querySelector('.ttd-singkat-input') : null;
            if (inputTtd) {
                inputTtd.value = inputNama.value;
            }
            tampilkanSaranKaryawan(inputNama);
            renderLiveSurat();
        }

        function tampilkanSaranKaryawan(inputNama) {
            const wrap = inputNama.closest('.emp-suggest-wrap');
            const listEl = wrap ? wrap.querySelector('.emp-suggest-list') : null;
            if (!listEl) return;

            const q = inputNama.value.trim().toLowerCase();
            const matches = DATA_KARYAWAN_BAST.filter(emp => {
                if (!q) return true;
                return emp.nama.toLowerCase().includes(q) || (emp.jabatan && emp.jabatan.toLowerCase().includes(q));
            }).slice(0, 12);

            if (matches.length === 0) {
                listEl.classList.remove('show');
                listEl.innerHTML = '';
                return;
            }

            listEl.innerHTML = matches.map((emp, i) => \`
                <div class="emp-suggest-item \${i === 0 ? 'active' : ''}" data-nama="\${escapeHtml(emp.nama)}" data-jabatan="\${escapeHtml(emp.jabatan || '')}">
                    <span class="emp-suggest-name">\${escapeHtml(emp.nama)}</span>
                    <span class="emp-suggest-role">\${escapeHtml(emp.jabatan || '-')}</span>
                </div>
            \`).join('');

            listEl.querySelectorAll('.emp-suggest-item').forEach(item => {
                item.addEventListener('mousedown', function(e) {
                    e.preventDefault();
                    pilihKaryawanPenerima(inputNama, this.dataset.nama, this.dataset.jabatan);
                });
            });

            listEl.classList.add('show');
        }

        function pilihKaryawanPenerima(inputNama, nama, jabatan) {
            const card = inputNama.closest('.penerima-card');
            inputNama.value = nama;

            if (card) {
                const inputJab = card.querySelector('.p2-jabatan-input');
                const inputTtd = card.querySelector('.ttd-singkat-input');
                if (inputJab) inputJab.value = jabatan;
                if (inputTtd) inputTtd.value = nama;

                const listEl = card.querySelector('.emp-suggest-list');
                if (listEl) listEl.classList.remove('show');
            }
            renderLiveSurat();
        }

        document.addEventListener('click', function(e) {
            if (!e.target.closest('.emp-suggest-wrap')) {
                document.querySelectorAll('.emp-suggest-list.show').forEach(el => el.classList.remove('show'));
            }
        });

        function skalaA4Bast() {
            const wrapper = document.getElementById('splitBastWrapper');
            if (!wrapper.classList.contains('preview-active')) return;

            const scrollArea = document.getElementById('previewScrollAreaBast');
            const stage = document.getElementById('a4StageBast');
            const paper = document.getElementById('livePaperBast');
            if (!scrollArea || !stage || !paper) return;

            const style = getComputedStyle(scrollArea);
            const availableWidth = scrollArea.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
            const paperWidth = paper.offsetWidth || 794;
            const scale = Math.min(1, availableWidth / paperWidth);

            paper.style.transform = \`scale(\${scale})\`;
            stage.style.height = \`\${Math.ceil(paper.offsetHeight * scale)}px\`;
        }

        function toggleLivePreviewBast(forceState = null) {
            const wrapper = document.getElementById('splitBastWrapper');
            const btn = document.getElementById('btnTogglePreview');
            const isCurrentlyActive = wrapper.classList.contains('preview-active');
            const nextState = (forceState !== null) ? forceState : !isCurrentlyActive;

            if (nextState) {
                wrapper.classList.add('preview-active');
                btn.classList.add('active');
                btn.innerHTML = '<i class="fa-solid fa-eye-slash"></i> <span>Tidak Live Preview</span>';
                renderLiveSurat();
                setTimeout(skalaA4Bast, 60);
                setTimeout(skalaA4Bast, 380);
                localStorage.setItem('mantis_bast_live_preview', '1');
            } else {
                wrapper.classList.remove('preview-active');
                btn.classList.remove('active');
                btn.innerHTML = '<i class="fa-solid fa-eye"></i> <span>Live Preview</span>';
                localStorage.setItem('mantis_bast_live_preview', '0');
            }
        }

        function escapeHtml(str) {
            return String(str || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
        }

        function terbilangJs(angka) {
            angka = Math.abs(parseInt(angka, 10) || 0);
            const baca = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas"];
            if (angka < 12) return baca[angka];
            if (angka < 20) return terbilangJs(angka - 10) + " Belas";
            if (angka < 100) return (terbilangJs(Math.floor(angka / 10)) + " Puluh " + terbilangJs(angka % 10)).trim();
            if (angka < 200) return ("Seratus " + terbilangJs(angka - 100)).trim();
            if (angka < 1000) return (terbilangJs(Math.floor(angka / 100)) + " Ratus " + terbilangJs(angka % 100)).trim();
            if (angka < 2000) return ("Seribu " + terbilangJs(angka - 1000)).trim();
            if (angka < 1000000) return (terbilangJs(Math.floor(angka / 1000)) + " Ribu " + terbilangJs(angka % 1000)).trim();
            return String(angka);
        }

        function getBulanRomawiJs(bln) {
            const map = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
            return map[parseInt(bln, 10)] || 'I';
        }

        function getMinUrut() {
            const input = document.getElementById('nomor_urut');
            return parseInt(input.getAttribute('data-min-urut'), 10) || 1;
        }

        function kunciMinimalUrut() {
            const input = document.getElementById('nomor_urut');
            const minUrut = getMinUrut();
            const val = parseInt(input.value, 10);
            if (isNaN(val) || val < minUrut) {
                input.value = minUrut;
            }
            updateAllPreview();
        }

        function validasiUrutSebelumSubmit() {
            kunciMinimalUrut();
            return true;
        }

        function updateAllPreview() {
            renderLiveSurat();
        }

        function renderLiveSurat() {
            const inputUrut = document.getElementById('nomor_urut');
            const minUrut = getMinUrut();
            let urut = parseInt(inputUrut.value.trim(), 10);
            if (isNaN(urut) || urut < minUrut) urut = minUrut;
            const urutPad = String(urut).padStart(3, '0');

            const tglVal = document.getElementById('tanggal_surat').value;
            let romawi = 'XI', tahun = '2026', kalimatPembuka = '', tglBawah = '';
            if (tglVal) {
                const parts = tglVal.split('-');
                const y = parseInt(parts[0], 10);
                const m = parseInt(parts[1], 10);
                const d = parseInt(parts[2], 10);
                const dateObj = new Date(y, m - 1, d);
                const hariArr = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
                const bulanArr = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

                romawi = getBulanRomawiJs(m);
                tahun = String(y);
                const hariStr = hariArr[dateObj.getDay()] || 'Selasa';
                const bulanStr = bulanArr[m] || 'November';
                const tglAngka = String(d).padStart(2, '0') + '-' + String(m).padStart(2, '0') + '-' + y;

                kalimatPembuka = \`Pada hari \${hariStr}, Tanggal \${terbilangJs(d)}, Bulan \${bulanStr}, Tahun \${terbilangJs(y)} (\${tglAngka}) yang bertanda tangan di bawah ini :\`;
                tglBawah = \`Bentok Kampung, \${d} \${bulanStr} \${y}\`;
            }

            const noSurat = \`NO.\${urutPad}/MPI-ENG/BAST/\${romawi}/\${tahun}\`;
            document.getElementById('badgeNomorSurat').innerHTML = \`<i class="fa-solid fa-hashtag" style="font-size: 10px;"></i> \${noSurat}\`;
            document.getElementById('pvNomorSurat').textContent = noSurat;
            if (kalimatPembuka) document.getElementById('pvKalimatPembuka').textContent = kalimatPembuka;
            if (tglBawah) document.getElementById('pvTanggalBawah').textContent = tglBawah;

            const areaPabrik = document.getElementById('area_pabrik').value.trim() || 'pabrik Semen Mortar PT. Maju Perkasa Indonesia';
            const p1Nama = document.getElementById('pihak1_nama').value.trim() || '-';
            const p1Divisi = document.getElementById('pihak1_divisi').value.trim() || '-';
            const p1Jabatan = document.getElementById('pihak1_jabatan').value.trim() || '-';

            document.getElementById('pvAreaPabrik').textContent = areaPabrik;
            document.getElementById('pvP1Nama').textContent = p1Nama;
            document.getElementById('pvP1Divisi').textContent = p1Divisi;
            document.getElementById('pvP1Jabatan').textContent = p1Jabatan;

            const p2Cards = document.querySelectorAll('#containerPenerima .penerima-card');
            const penerimaData = [];
            let htmlPenerima = '';

            p2Cards.forEach(card => {
                const nm = card.querySelector('input[name="pihak2_nama[]"]').value.trim();
                const dv = card.querySelector('input[name="pihak2_divisi[]"]').value.trim();
                const jb = card.querySelector('input[name="pihak2_jabatan[]"]').value.trim();
                const td = card.querySelector('input[name="ttd_penerima_singkat[]"]').value.trim();

                const dispNama = nm || '........................................';
                const dispDivisi = dv || 'Engineering & Civil';
                const dispJabatan = jb || '....................';
                const dispTtd = td || nm || '....................';

                penerimaData.push({ nama: dispNama, jabatan: dispJabatan, ttd: dispTtd });

                htmlPenerima += \`
                    <table class="pv-identitas-box">
                        <tr>
                            <td class="lbl">Nama</td>
                            <td class="colon">:</td>
                            <td class="val">\${escapeHtml(dispNama)}</td>
                        </tr>
                        <tr>
                            <td class="lbl">Divisi</td>
                            <td class="colon">:</td>
                            <td class="val">\${escapeHtml(dispDivisi)}</td>
                        </tr>
                        <tr>
                            <td class="lbl">Jabatan</td>
                            <td class="colon">:</td>
                            <td class="val">\${escapeHtml(dispJabatan)}</td>
                        </tr>
                    </table>
                \`;
            });
            document.getElementById('pvContainerPenerima').innerHTML = htmlPenerima;

            const brgRows = document.querySelectorAll('#containerBarang .row-barang');
            let htmlBarang = '';
            brgRows.forEach((row, idx) => {
                const nb = row.querySelector('input[name="nama_barang[]"]').value.trim();
                const qt = row.querySelector('input[name="qty[]"]').value.trim();
                const kt = row.querySelector('input[name="keterangan_barang[]"]').value.trim();

                htmlBarang += \`
                    <tr>
                        <td style="text-align: center;">\${idx + 1}</td>
                        <td>\${nb ? escapeHtml(nb) : '<span style="color:#94a3b8;">(Nama barang belum diisi)</span>'}</td>
                        <td style="text-align: center;">\${escapeHtml(qt || '-')}</td>
                        <td>\${kt ? escapeHtml(kt) : '-'}</td>
                    </tr>
                \`;
            });
            document.getElementById('pvTbodyBarang').innerHTML = htmlBarang;

            const dikNama = document.getElementById('diketahui_1_nama').value.trim() || 'Danu Tri Wibowo';
            const dikJab = document.getElementById('diketahui_1_jabatan').value.trim() || 'Manager Operasional';
            const jmlPen = penerimaData.length || 1;

            let tdRuangPen = '';
            let tdNamaPen = '';
            penerimaData.forEach(p => {
                tdRuangPen += \`<td class="pv-ruang-ttd"></td>\`;
                tdNamaPen += \`<td><u>\${escapeHtml(p.ttd)}</u><br>\${escapeHtml(p.jabatan)}</td>\`;
            });

            document.getElementById('pvTableTtd').innerHTML = \`
                <tr>
                    <th>Diketahui Oleh</th>
                    <th colspan="\${jmlPen}">Diterima Oleh</th>
                    <th>Diserahkan Oleh</th>
                </tr>
                <tr>
                    <td class="pv-ruang-ttd"></td>
                    \${tdRuangPen}
                    <td class="pv-ruang-ttd"></td>
                </tr>
                <tr>
                    <td><u>\${escapeHtml(dikNama)}</u><br>\${escapeHtml(dikJab)}</td>
                    \${tdNamaPen}
                    <td><u>\${escapeHtml(p1Nama)}</u><br>\${escapeHtml(p1Jabatan)} \${escapeHtml(p1Divisi)}</td>
                </tr>
            \`;

            skalaA4Bast();
        }

        function tambahBarisPenerima() {
            const container = document.getElementById('containerPenerima');
            const div = document.createElement('div');
            div.className = 'penerima-card';
            div.innerHTML = \`
                <div style="display: grid; grid-template-columns: 1.2fr 1fr 1fr 1fr auto; gap: 8px; align-items: end;">
                    <div class="emp-suggest-wrap">
                        <label style="display: block; font-size: 10.5px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Nama Lengkap</label>
                        <input type="text" name="pihak2_nama[]" class="form-control p2-nama-input" placeholder="Ketik nama karyawan..." autocomplete="off" required oninput="handleP2NamaInput(this)" onfocus="handleP2NamaInput(this)">
                        <div class="emp-suggest-list"></div>
                    </div>
                    <div>
                        <label style="display: block; font-size: 10.5px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Divisi</label>
                        <input type="text" name="pihak2_divisi[]" class="form-control" value="Engineering & Civil" required oninput="renderLiveSurat()">
                    </div>
                    <div>
                        <label style="display: block; font-size: 10.5px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Jabatan</label>
                        <input type="text" name="pihak2_jabatan[]" class="form-control p2-jabatan-input" placeholder="Jabatan / manual..." required oninput="renderLiveSurat()">
                    </div>
                    <div>
                        <label style="display: block; font-size: 10.5px; font-weight: 650; color: var(--text-muted); margin-bottom: 4px;">Nama TTD</label>
                        <input type="text" name="ttd_penerima_singkat[]" class="form-control ttd-singkat-input" placeholder="Otomatis" oninput="renderLiveSurat()">
                    </div>
                    <button type="button" onclick="hapusBarisPenerima(this)" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; border: none; padding: 9px 10px; border-radius: 8px; cursor: pointer;" title="Hapus Penerima"><i class="fa-solid fa-trash"></i></button>
                </div>
            \`;
            container.appendChild(div);
            renderLiveSurat();
        }

        function hapusBarisPenerima(btn) {
            const cards = document.querySelectorAll('.penerima-card');
            if (cards.length > 1) {
                btn.closest('.penerima-card').remove();
                renderLiveSurat();
            } else {
                alert('Minimal harus ada 1 penerima tooling.');
            }
        }

        function tambahBarisBarang() {
            const container = document.getElementById('containerBarang');
            const div = document.createElement('div');
            div.className = 'row-barang';
            div.style.marginBottom = '8px';
            div.innerHTML = \`
                <input type="text" name="nama_barang[]" class="form-control" placeholder="Nama tooling / alat kerja..." required oninput="renderLiveSurat()">
                <input type="text" name="qty[]" class="form-control" value="1 SET" required oninput="renderLiveSurat()">
                <input type="text" name="keterangan_barang[]" class="form-control" placeholder="Misal: MESIN" required oninput="renderLiveSurat()">
                <button type="button" onclick="hapusBarisBarang(this)" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; border: none; padding: 9px 10px; border-radius: 8px; cursor: pointer;" title="Hapus Baris"><i class="fa-solid fa-trash"></i></button>
            \`;
            container.appendChild(div);
            renderLiveSurat();
        }

        function hapusBarisBarang(btn) {
            const rows = document.querySelectorAll('.row-barang');
            if (rows.length > 1) {
                btn.parentElement.remove();
                renderLiveSurat();
            } else {
                alert('Minimal harus ada 1 item tooling yang diserahkan.');
            }
        }

        window.addEventListener('resize', skalaA4Bast);

        document.addEventListener('DOMContentLoaded', function() {
            renderLiveSurat();
            const savedPref = localStorage.getItem('mantis_bast_live_preview');
            if (savedPref === '1') {
                toggleLivePreviewBast(true);
            }
        });
    </script>
<script>window.addEventListener('load', function () { window.skalaA4Bast = function () {}; mantisPratinjauPasang({ wadah: 'previewScrollAreaBast', form: 'form[method="POST"]', url: '/cetak-bast?preview=1', render: 'renderLiveSurat' }); });</script>
</body>`;

  return o;
}
