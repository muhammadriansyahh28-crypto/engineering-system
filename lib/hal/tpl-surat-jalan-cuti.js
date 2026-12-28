// HASIL TERJEMAHAN OTOMATIS dari surat-jalan-cuti.php (baris 100-690) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplSuratJalanCuti(V) {
  let { sesi, sidebarHtml, editData, karyawanList, riwayat } = V;
  let o = '';
  o += `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Surat Jalan Cuti - MANTIS</title>
    <link rel="stylesheet" href="/assets/vendor/inter/inter.css">
    <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
    <link rel="stylesheet" href="/assets/css/style.css?v=20261129d">
    <link rel="stylesheet" href="/assets/css/mantis-tema.css?v=20261129d">
    <style>
        /* LAYOUT TOGGLE: 1 LAYAR PENUH vs 2 LAYAR (SPLIT SCREEN) DENGAN ANIMASI GESER */
        .split-sj-wrapper {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 0px;
            gap: 0px;
            align-items: start;
            margin: 0 auto 24px auto;
            max-width: 980px;
            transition: all 0.35s cubic-bezier(0.25, 0.8, 0.25, 1);
        }
        .split-sj-wrapper.preview-active {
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
        .split-sj-wrapper.preview-active .preview-sticky-box {
            opacity: 1;
            transform: translateX(0);
            pointer-events: auto;
            max-height: none;
            padding: 12px;
            border-width: 1px;
        }

        @media (max-width: 1200px) {
            .split-sj-wrapper.preview-active {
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

        /* STAGE AUTO-SCALE A4 (2 RANGKAP DALAM 1 HALAMAN A4) */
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
            font-size: 9.8pt;
            line-height: 1.38;
            padding: 9mm 13mm;
            border-radius: 2px;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.5);
            box-sizing: border-box;
            transform-origin: top left;
        }

        .pv-kop-full {
            width: 100%;
            border-bottom: 1.8px solid #000;
            padding-bottom: 6px;
            margin-bottom: 8px;
            border-collapse: collapse;
        }
        .pv-sj-table {
            width: 95%;
            margin: 8px auto 10px auto;
            border-collapse: collapse;
            font-size: 9.8pt;
        }
        .pv-sj-table td {
            padding: 3.5px 5px;
            vertical-align: top;
        }
        .pv-grid-ttd {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
            text-align: center;
            margin-top: 8px;
        }
        .pv-grid-ttd th, .pv-grid-ttd td {
            border: 1.2px solid #000;
            padding: 4px 4px;
            vertical-align: middle;
        }
        .pv-grid-ttd th {
            background-color: #f1f5f9;
            font-weight: bold;
            font-size: 9pt;
        }
        .pv-ttd-space {
            height: 46px;
        }
        .pv-cut-line {
            border-top: 1.5px dashed #64748b;
            margin: 14px 0;
            position: relative;
            text-align: center;
        }
        .pv-cut-line span {
            background: #fff;
            padding: 0 8px;
            font-size: 8pt;
            color: #475569;
            position: relative;
            top: -8px;
        }
    </style>
</head>
<body>
    `;
  o += await sidebarHtml();
  o += `
    <div class="main-content">
        <header>
            <h1>Surat Jalan Cuti Karyawan</h1>
            `;
  o += htmlHeaderUser(sesi);
  o += `
        </header>

        <div class="content-body">
            <!-- WRAPPER YANG BISA DIGESER 1 LAYAR <-> 2 LAYAR -->
            <div class="split-sj-wrapper" id="splitSjWrapper">
                <!-- LAYAR 1 (KIRI): FORM INPUT SURAT JALAN CUTI -->
                <div class="panel" style="margin: 0;">
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 16px;">
                        <h2 style="font-size: 16px; color: #fff; margin: 0;">
                            <i class="fa-solid fa-plane-departure" style="color: var(--sky);"></i>
                            `;
  o += _s(editData ? 'Edit Surat Jalan Cuti (2 Rangkap)' : 'Buat Surat Jalan Cuti (Otomatis 2 Rangkap)');
  o += `
                        </h2>

                        <div style="display: flex; align-items: center; gap: 8px;">
                            <a href="/cetak-surat-jalan-cuti?kosong=1" target="_blank" class="btn-toggle-preview" style="text-decoration:none"><i class="fa-solid fa-print"></i> <span>Cetak Formulir Kosong</span></a>
                            <button type="button" id="btnTogglePreview" class="btn-toggle-preview" onclick="toggleLivePreviewSj()">
                                <i class="fa-solid fa-columns"></i> <span>Tampilkan Live Preview</span>
                            </button>

                            `;
  if (editData) {
    o += `
                                <a href="/surat-jalan-cuti" class="btn-action" style="padding: 7px 12px; font-size: 12px; background: #334155;">
                                    <i class="fa-solid fa-xmark"></i> Batal Edit
                                </a>
                            `;
  }
  o += `
                        </div>
                    </div>

                    <form method="POST" action="">
                        <input type="hidden" name="edit_id" value="`;
  o += _s(editData ? _int(editData?.id_sjc) : 0);
  o += `">

                        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 15px; margin-bottom: 14px;">
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--sky); margin-bottom: 5px;">Pilih Nama Karyawan</label>
                                <select name="id_karyawan" id="selectKaryawanSj" class="form-control" required onchange="renderLiveSj()">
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
                                            data-jabatan="`;
    o += _s(h(k?.jabatan));
    o += `"
                                            data-dept="`;
    o += _s(h(k?.departemen));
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
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Tanggal Surat</label>
                                <input type="date" name="tanggal_surat" id="tglSuratSj" class="form-control" value="`;
  o += _s(editData ? h(editData?.tanggal_surat) : _date('Y-m-d'));
  o += `" required oninput="renderLiveSj()" onchange="renderLiveSj()">
                            </div>
                        </div>

                        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; margin-bottom: 14px;">
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Tanggal Mulai Cuti</label>
                                <input type="date" name="tanggal_mulai" id="tglMulaiSj" class="form-control" value="`;
  o += _s(editData ? h(editData?.tanggal_mulai) : '');
  o += `" required oninput="renderLiveSj()" onchange="renderLiveSj()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Sampai Tanggal</label>
                                <input type="date" name="tanggal_selesai" id="tglSelesaiSj" class="form-control" value="`;
  o += _s(editData ? h(editData?.tanggal_selesai) : '');
  o += `" required oninput="hitungKembaliKerja()" onchange="hitungKembaliKerja()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: #f59e0b; margin-bottom: 5px;">Wajib Kembali Masuk Kerja</label>
                                <input type="date" name="tanggal_kembali" id="tglKembaliSj" class="form-control" value="`;
  o += _s(editData ? h(editData?.tanggal_kembali) : '');
  o += `" required oninput="renderLiveSj()" onchange="renderLiveSj()">
                            </div>
                        </div>

                        <div style="display: grid; grid-template-columns: 1.6fr 1fr 1fr; gap: 14px; margin-bottom: 18px;">
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Alamat / Tujuan Saat Cuti</label>
                                <input type="text" name="tujuan_cuti" id="tujuanCutiSj" class="form-control" value="`;
  o += _s(editData ? h(editData?.tujuan_cuti) : '');
  o += `" placeholder="Ketik tujuan / lokasi saat cuti..." required oninput="renderLiveSj()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Diketahui (Kabid/Kabag)</label>
                                <input type="text" name="kabid_nama" id="kabidNamaSj" class="form-control" value="`;
  o += _s(editData ? h(editData?.kabid_nama) : 'Khoirul Witoyo');
  o += `" oninput="renderLiveSj()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Disetujui (Kabag HRD)</label>
                                <input type="text" name="hrd_nama" id="hrdNamaSj" class="form-control" value="`;
  o += _s(editData ? h(editData?.hrd_nama) : '');
  o += `" placeholder="Nama Kabag HRD..." oninput="renderLiveSj()">
                            </div>
                        </div>

                        <button type="submit" class="btn-action" style="width: 100%; justify-content: center; padding: 13px;">
                            <i class="fa-solid fa-file-circle-check"></i> `;
  o += _s(editData ? 'Simpan Perubahan &amp; Cetak Surat Jalan Cuti' : 'Simpan &amp; Cetak Surat Jalan Cuti (2 Rangkap)');
  o += `
                        </button>
                    </form>
                </div>

                <!-- LAYAR 2 (KANAN): LIVE PREVIEW SURAT JALAN CUTI (2 RANGKAP A4) -->
                <div class="preview-sticky-box" id="previewStickyBoxSj">
                    <div class="preview-toolbar">
                        <div style="font-size: 13px; font-weight: 700; color: #e2e8f0;">
                            <i class="fa-solid fa-eye" style="color: #FFC800;"></i> Live Preview Surat Jalan Cuti (Skala A4)
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <span style="font-size: 11px; color: #FFC800; background: rgba(255,200,0, 0.12); border: 1px solid rgba(255,200,0, 0.3); padding: 3px 8px; border-radius: 6px;">
                                2 Rangkap
                            </span>
                            <button type="button" onclick="toggleLivePreviewSj(false)" style="background: rgba(239, 68, 68, 0.16); border: 1px solid rgba(239, 68, 68, 0.35); color: #f87171; padding: 4px 8px; border-radius: 6px; font-size: 11px; cursor: pointer;" title="Tutup Live Preview">
                                <i class="fa-solid fa-xmark"></i> Tutup
                            </button>
                        </div>
                    </div>

                    <div class="preview-scroll-area" id="previewScrollAreaSj">
                        <div class="a4-scale-stage" id="a4ScaleStageSj">
                            <div class="a4-paper-sheet" id="sheetSjDoc">
                                <!-- RANGKAP 1 (ARSIP HRD / POS SECURITY) -->
                                <div id="rangkap1Container"></div>

                                <div class="pv-cut-line">
                                    <span>✂ Potong di sini (Rangkap 1: Arsip HRD / Security — Rangkap 2: Pegangan Karyawan)</span>
                                </div>

                                <!-- RANGKAP 2 (PEGANGAN KARYAWAN) -->
                                <div id="rangkap2Container"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- RIWAYAT SURAT JALAN CUTI -->
            <div class="panel" style="max-width: 1080px; margin: 0 auto;">
                <h2 style="font-size: 16px; color: #fff; margin-bottom: 14px;"><i class="fa-solid fa-list" style="color: var(--sky);"></i> Riwayat Surat Jalan Cuti</h2>
                <div style="overflow-x: auto;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Nama Karyawan</th>
                                <th>NIK / Bagian</th>
                                <th>Tanggal Cuti</th>
                                <th>Wajib Masuk Kerja</th>
                                <th>Tujuan</th>
                                <th style="text-align: center; width: 175px; white-space: nowrap;">Aksi</th>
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
                                    <td style="font-weight: 600; color: #fff;">`;
      o += _s(h(r?.nama_karyawan));
      o += `</td>
                                    <td>`;
      o += _s(h(r?.nik));
      o += ` — `;
      o += _s(h(r?.departemen));
      o += `</td>
                                    <td style="white-space: nowrap;">`;
      o += _s(_date('d/m/Y',_strtotime(r?.tanggal_mulai)));
      o += ` s/d `;
      o += _s(_date('d/m/Y',_strtotime(r?.tanggal_selesai)));
      o += `</td>
                                    <td style="font-weight: 700; color: #f59e0b; white-space: nowrap;">`;
      o += _s(_date('d/m/Y',_strtotime(r?.tanggal_kembali)));
      o += `</td>
                                    <td>`;
      o += _s(h(r?.tujuan_cuti || '-'));
      o += `</td>
                                    <td style="text-align: center; white-space: nowrap;">
                                        <div style="display: inline-flex; align-items: center; gap: 5px; flex-wrap: nowrap;">
                                            <a href="/cetak-surat-jalan-cuti?id=`;
      o += _s(r?.id_sjc);
      o += `" class="btn-action"
                                               style="height: 30px; padding: 0 10px; font-size: 11px; border-radius: 6px; display: inline-flex; align-items: center; gap: 4px;"
                                               title="Cetak Surat Jalan Cuti">
                                                <i class="fa-solid fa-print"></i> Cetak
                                            </a>

                                            <span style="width: 1px; height: 18px; background: rgba(148, 163, 184, 0.25); margin: 0 2px;"></span>

                                            <a href="/surat-jalan-cuti?edit=`;
      o += _s(r?.id_sjc);
      o += `"
                                               style="width: 30px; height: 30px; background: rgba(245, 158, 11, 0.16); border: 1px solid rgba(245, 158, 11, 0.35); color: #f59e0b; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px;"
                                               title="Edit Surat Jalan Cuti">
                                                <i class="fa-solid fa-pen-to-square"></i>
                                            </a>
                                            <a href="/surat-jalan-cuti?hapus=1&id=`;
      o += _s(r?.id_sjc);
      o += `"
                                               onclick="return confirm('Hapus surat jalan cuti ini?');"
                                               style="width: 30px; height: 30px; background: rgba(239, 68, 68, 0.16); border: 1px solid rgba(239, 68, 68, 0.35); color: #ef4444; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px;"
                                               title="Hapus Surat Jalan Cuti">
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
                                <tr><td colspan="6" style="text-align: center; padding: 24px;">Belum ada data Surat Jalan Cuti.</td></tr>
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
        function adjustA4PreviewScaleSj() {
            const wrapper = document.getElementById('splitSjWrapper');
            if (!wrapper.classList.contains('preview-active')) return;

            const scrollArea = document.getElementById('previewScrollAreaSj');
            const stage = document.getElementById('a4ScaleStageSj');
            const sheet = document.getElementById('sheetSjDoc');
            if (!scrollArea || !sheet) return;

            const availableWidth = scrollArea.clientWidth - 24;
            const a4PixelWidth = sheet.offsetWidth || 794;
            const scale = Math.min(1, availableWidth / a4PixelWidth);

            sheet.style.transform = \`scale(\${scale})\`;
            sheet.style.transformOrigin = 'top left';
            sheet.style.position = 'absolute';
            sheet.style.top = '0px';
            sheet.style.left = '0px';

            stage.style.height = \`\${Math.ceil(sheet.offsetHeight * scale)}px\`;
        }

        function toggleLivePreviewSj(forceState = null) {
            const wrapper = document.getElementById('splitSjWrapper');
            const btn = document.getElementById('btnTogglePreview');
            const isCurrentlyActive = wrapper.classList.contains('preview-active');
            const nextState = (forceState !== null) ? forceState : !isCurrentlyActive;

            if (nextState) {
                wrapper.classList.add('preview-active');
                btn.classList.add('active');
                btn.innerHTML = '<i class="fa-solid fa-eye-slash"></i> <span>Sembunyikan Live Preview</span>';
                renderLiveSj();
                setTimeout(adjustA4PreviewScaleSj, 60);
                setTimeout(adjustA4PreviewScaleSj, 360);
                localStorage.setItem('mantis_sjc_live_preview', '1');
            } else {
                wrapper.classList.remove('preview-active');
                btn.classList.remove('active');
                btn.innerHTML = '<i class="fa-solid fa-columns"></i> <span>Tampilkan Live Preview</span>';
                localStorage.setItem('mantis_sjc_live_preview', '0');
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
            if (!ymd) return '-';
            const parts = ymd.split('-');
            if (parts.length !== 3) return ymd;
            const bulan = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
            const d = parseInt(parts[2], 10);
            const m = parseInt(parts[1], 10);
            const y = parts[0];
            return \`\${d} \${bulan[m] || ''} \${y}\`;
        }

        function hitungKembaliKerja() {
            const s = document.getElementById('tglSelesaiSj').value;
            if (s) {
                const parts = s.split('-');
                const dt = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
                dt.setDate(dt.getDate() + 1);
                const y = dt.getFullYear();
                const m = String(dt.getMonth() + 1).padStart(2, '0');
                const d = String(dt.getDate()).padStart(2, '0');
                document.getElementById('tglKembaliSj').value = \`\${y}-\${m}-\${d}\`;
            }
            renderLiveSj();
        }

        function buatTemplateSuratJalan(labelRangkap) {
            const sel = document.getElementById('selectKaryawanSj');
            const opt = sel.options[sel.selectedIndex];
            const hasKar = opt && opt.value;

            const nama    = hasKar ? (opt.dataset.nama || '-') : '-';
            const nik     = hasKar ? (opt.dataset.nik || '-') : '-';
            const jabatan = hasKar ? (opt.dataset.jabatan || '-') : '-';
            const dept    = hasKar ? (opt.dataset.dept || '-') : '-';

            const tglSurat   = document.getElementById('tglSuratSj').value;
            const tglMulai   = document.getElementById('tglMulaiSj').value;
            const tglSelesai = document.getElementById('tglSelesaiSj').value;
            const tglKembali = document.getElementById('tglKembaliSj').value;
            const tujuan     = document.getElementById('tujuanCutiSj').value.trim() || '-';
            const kabidNama  = document.getElementById('kabidNamaSj').value.trim() || 'Khoirul Witoyo';
            const hrdNama    = document.getElementById('hrdNamaSj').value.trim() || 'Kabag HRD';

            let periodeStr = '-';
            if (tglMulai && tglSelesai) {
                const diff = Math.round((new Date(tglSelesai) - new Date(tglMulai)) / (1000 * 60 * 60 * 24)) + 1;
                const hariTxt = diff > 0 ? \` (\${diff} Hari)\` : '';
                periodeStr = \`\${formatTglIndo(tglMulai)} s/d \${formatTglIndo(tglSelesai)}\${hariTxt}\`;
            }

            const kembaliStr = tglKembali ? formatTglIndo(tglKembali) : '-';
            const tglBawah   = \`Bentok Kampung, \${formatTglIndo(tglSurat)}\`;
            const namaTtd    = hasKar ? escapeHtml(nama) : '......................';

            return \`
                <div>
                    <table class="pv-kop-full">
                        <tr>
                            <td style="width: 11%; text-align: center;">
                                <svg width="44" height="44" viewBox="0 0 100 100">
                                    <polygon points="50,5 90,28 90,72 50,95 10,72 10,28" fill="#f59e0b"/>
                                    <polygon points="50,33 65,42 65,58 50,67 35,58 35,42" fill="#fff"/>
                                </svg>
                            </td>
                            <td style="width: 59%;">
                                <div style="font-size: 13pt; font-weight: 800; letter-spacing: 0.2px; white-space: nowrap;">PT. MAJUPERKASA INDONESIA</div>
                                <div style="font-size: 7pt; color: #222; line-height: 1.3;">
                                    Jl. Raya Bentok Kampung, RT 001 RW 001, Kec. Bati-Bati, Kab. Tanah Laut<br>
                                    Kalimantan Selatan, Indonesia — Telp: 0851 0687 1555 / 0853 4886 5555
                                </div>
                            </td>
                            <td style="width: 30%; text-align: center; border-left: 1.5px solid #000; padding-left: 6px;">
                                <img src="/assets/img/logo-axel-roxbond.png" alt="AXEL - ROXBOND" class="logo-brand-kop" style="display: block; height: 13mm; max-width: 100%; margin: 1mm auto 1.5mm; object-fit: contain;">
                            </td>
                        </tr>
                    </table>

                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                        <span style="font-size: 7.5pt; font-weight: bold; border: 1px solid #000; padding: 1px 6px;">\${escapeHtml(labelRangkap)}</span>
                        <span style="font-size: 12.5pt; font-weight: 800; text-decoration: underline;">SURAT JALAN CUTI KARYAWAN</span>
                        <span style="width: 85px;"></span>
                    </div>

                    <p style="margin: 4px 0 6px 0; font-size: 9.5pt;">
                        Dengan ini menerangkan bahwa karyawan PT. Majuperkasa Indonesia di bawah ini :
                    </p>

                    <table class="pv-sj-table">
                        <tr>
                            <td style="width: 31%; white-space: nowrap;">Nama Karyawan</td>
                            <td style="width: 3%;">:</td>
                            <td style="width: 66%; font-weight: bold;">\${escapeHtml(nama)}</td>
                        </tr>
                        <tr>
                            <td style="white-space: nowrap;">No. ID / NIK</td>
                            <td>:</td>
                            <td>\${escapeHtml(nik)}</td>
                        </tr>
                        <tr>
                            <td style="white-space: nowrap;">Jabatan / Departemen</td>
                            <td>:</td>
                            <td>\${hasKar ? escapeHtml(jabatan + ' / ' + dept) : '-'}</td>
                        </tr>
                        <tr>
                            <td style="white-space: nowrap;">Tanggal Cuti</td>
                            <td>:</td>
                            <td><strong>\${escapeHtml(periodeStr)}</strong></td>
                        </tr>
                        <tr>
                            <td style="white-space: nowrap;">Wajib Kembali Kerja</td>
                            <td>:</td>
                            <td><strong>\${escapeHtml(kembaliStr)}</strong></td>
                        </tr>
                        <tr>
                            <td style="white-space: nowrap;">Alamat / Tujuan Cuti</td>
                            <td>:</td>
                            <td><strong>\${escapeHtml(tujuan)}</strong></td>
                        </tr>
                    </table>

                    <p style="margin: 6px 0 8px 0; font-size: 9.3pt;">
                        Diberikan izin melaksanakan cuti sesuai jadwal tersebut di atas. Demikian Surat Jalan Cuti ini dibuat untuk dipergunakan sebagaimana mestinya.
                    </p>

                    <div style="text-align: right; font-size: 9.3pt; margin-bottom: 5px;">
                        \${escapeHtml(tglBawah)}
                    </div>

                    <table class="pv-grid-ttd">
                        <tr>
                            <th style="width: 33.3%;">Yang Bersangkutan</th>
                            <th style="width: 33.3%;">Diketahui,<br>Kabid / Kabag</th>
                            <th style="width: 33.3%;">Disetujui,<br>Kabag HRD</th>
                        </tr>
                        <tr>
                            <td class="pv-ttd-space"></td>
                            <td class="pv-ttd-space"></td>
                            <td class="pv-ttd-space"></td>
                        </tr>
                        <tr>
                            <td>( \${namaTtd} )</td>
                            <td>( \${escapeHtml(kabidNama)} )</td>
                            <td>( \${escapeHtml(hrdNama)} )</td>
                        </tr>
                    </table>
                </div>
            \`;
        }

        function renderLiveSj() {
            document.getElementById('rangkap1Container').innerHTML = buatTemplateSuratJalan('RANGKAP 1 : HRD / SECURITY');
            document.getElementById('rangkap2Container').innerHTML = buatTemplateSuratJalan('RANGKAP 2 : KARYAWAN');
            adjustA4PreviewScaleSj();
        }

        window.addEventListener('resize', adjustA4PreviewScaleSj);

        window.addEventListener('DOMContentLoaded', function() {
            renderLiveSj();
            const savedPref = localStorage.getItem('mantis_sjc_live_preview');
            if (savedPref === '1') {
                toggleLivePreviewSj(true);
            }
        });
    </script>

    `;
  o += NOTIF_MODAL;
  o += `
<script>window.addEventListener('load', function () { mantisPratinjauPasang({ wadah: 'previewScrollAreaSj', form: 'form[method="POST"]', url: '/cetak-surat-jalan-cuti?preview=1', render: 'renderLiveSj' }); });</script>
</body>`;

  return o;
}
