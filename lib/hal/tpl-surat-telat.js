// HASIL TERJEMAHAN OTOMATIS dari surat-keterlambatan.php (baris 107-693) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplSuratTelat(V) {
  let { sesi, sidebarHtml, editData, karyawanList, riwayat, pk, cols } = V;
  let o = '';
  o += `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Surat Keterlambatan - MANTIS</title>
    <link rel="stylesheet" href="/assets/vendor/inter/inter.css">
    <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
    <link rel="stylesheet" href="/assets/css/style.css?v=20261129d">
    <link rel="stylesheet" href="/assets/css/mantis-tema.css?v=20261129d">
    <style>
        /* LAYOUT TOGGLE: 1 LAYAR PENUH vs 2 LAYAR (SPLIT SCREEN) DENGAN ANIMASI GESER */
        .split-tl-wrapper {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 0px;
            gap: 0px;
            align-items: start;
            margin: 0 auto 24px auto;
            max-width: 980px;
            transition: all 0.35s cubic-bezier(0.25, 0.8, 0.25, 1);
        }
        .split-tl-wrapper.preview-active {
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
        .split-tl-wrapper.preview-active .preview-sticky-box {
            opacity: 1;
            transform: translateX(0);
            pointer-events: auto;
            max-height: none;
            padding: 12px;
            border-width: 1px;
        }

        @media (max-width: 1200px) {
            .split-tl-wrapper.preview-active {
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

        /* STAGE AUTO-SCALE A4 */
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
            font-size: 10pt;
            line-height: 1.45;
            padding: 13mm 16mm;
            border-radius: 2px;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.5);
            box-sizing: border-box;
            transform-origin: top left;
        }

        .pv-kop-full {
            width: 100%;
            border-bottom: 2px solid #000;
            padding-bottom: 7px;
            margin-bottom: 14px;
            border-collapse: collapse;
        }
        .pv-tl-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 14px;
            font-size: 10pt;
        }
        .pv-tl-table td {
            padding: 5.5px 6px;
            vertical-align: top;
        }
        .pv-status-box {
            border: 1.2px solid #000;
            padding: 10px 12px;
            margin: 12px 0 14px 0;
            background: #f8fafc;
        }
        .pv-grid-ttd {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
            text-align: center;
            margin-top: 14px;
        }
        .pv-grid-ttd th, .pv-grid-ttd td {
            border: 1.2px solid #000;
            padding: 5px 4px;
            vertical-align: middle;
        }
        .pv-grid-ttd th {
            background-color: #f1f5f9;
            font-weight: bold;
            font-size: 9.2pt;
        }
        .pv-ttd-space {
            height: 60px;
        }
    </style>
</head>
<body>
    `;
  o += await sidebarHtml();
  o += `
    <div class="main-content">
        <header>
            <h1>Surat Keterlambatan Masuk Kerja</h1>
            `;
  o += htmlHeaderUser(sesi);
  o += `
        </header>

        <div class="content-body">
            <!-- WRAPPER YANG BISA DIGESER 1 LAYAR <-> 2 LAYAR -->
            <div class="split-tl-wrapper" id="splitTlWrapper">
                <!-- LAYAR 1 (KIRI): FORM INPUT SURAT KETERLAMBATAN -->
                <div class="panel" style="margin: 0;">
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 16px;">
                        <h2 style="font-size: 16px; color: #fff; margin: 0;">
                            <i class="fa-solid fa-clock" style="color: var(--sky);"></i>
                            `;
  o += _s(editData ? 'Edit Surat Keterlambatan Masuk Kerja' : 'Buat Surat Keterlambatan Masuk Kerja');
  o += `
                        </h2>

                        <div style="display: flex; align-items: center; gap: 8px;">
                            <a href="/cetak-keterlambatan?kosong=1" target="_blank" class="btn-toggle-preview" style="text-decoration:none"><i class="fa-solid fa-print"></i> <span>Cetak Formulir Kosong</span></a>
                            <button type="button" id="btnTogglePreview" class="btn-toggle-preview" onclick="toggleLivePreviewTl()">
                                <i class="fa-solid fa-columns"></i> <span>Tampilkan Live Preview</span>
                            </button>

                            `;
  if (editData) {
    o += `
                                <a href="/surat-keterlambatan" class="btn-action" style="padding: 7px 12px; font-size: 12px; background: #334155;">
                                    <i class="fa-solid fa-xmark"></i> Batal Edit
                                </a>
                            `;
  }
  o += `
                        </div>
                    </div>

                    `;
  var edTgl = editData ? (editData?.tanggal_terlambat ?? (editData?.tanggal ?? (editData?.tanggal_surat ?? _date('Y-m-d')))) : _date('Y-m-d');
  var edJam = editData ? (editData?.jam_masuk ?? (editData?.jam_datang ?? (editData?.jam ?? ''))) : 'Pukul ' + _date('H:i') + ' WITA';
  var edAlasan = editData ? (editData?.alasan ?? (editData?.keterangan ?? '')) : '';
  var edSatpam = editData ? (editData?.nama_satpam ?? (editData?.satpam ?? '')) : '';
  var edStatus = editData ? (editData?.status_persetujuan ?? (editData?.status ?? '')) : '';
  o += `

                    <form method="POST" action="">
                        <input type="hidden" name="edit_id" value="`;
  o += _s(editData ? _int(editData?.[pk]) : 0);
  o += `">

                        <div style="display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 14px; margin-bottom: 14px;">
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--sky); margin-bottom: 5px;">Nama Karyawan</label>
                                <select name="id_karyawan" id="selectKaryawanTl" class="form-control" required onchange="renderLiveTl()">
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
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Tanggal</label>
                                <input type="date" name="tanggal_terlambat" id="tglTerlambatTl" class="form-control" value="`;
  o += _s(h(edTgl));
  o += `" required oninput="renderLiveTl()" onchange="renderLiveTl()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Jam Datang</label>
                                <input type="text" name="jam_masuk" id="jamMasukTl" class="form-control" value="`;
  o += _s(h(edJam));
  o += `" placeholder="Contoh: Pukul 08:30 WITA" required oninput="renderLiveTl()">
                            </div>
                        </div>

                        <div style="display: grid; grid-template-columns: 1.5fr 1fr 1fr; gap: 14px; margin-bottom: 18px;">
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Alasan Keterlambatan Masuk Kerja</label>
                                <input type="text" name="alasan" id="alasanTl" class="form-control" value="`;
  o += _s(h(edAlasan));
  o += `" placeholder="Alasan keterlambatan..." required oninput="renderLiveTl()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Nama Satpam yang Bertugas (Opsional)</label>
                                <input type="text" name="nama_satpam" id="satpamTl" class="form-control" value="`;
  o += _s(h(edSatpam));
  o += `" placeholder="Kosongkan untuk diisi manual..." oninput="renderLiveTl()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Status Masuk Kerja (Ka Pabrik/Adm)</label>
                                <select name="status_persetujuan" id="statusTl" class="form-control" onchange="renderLiveTl()">
                                    <option value="" `;
  o += _s((edStatus === '') ? 'selected' : '');
  o += `>-- Isi Manual Saat Cetak --</option>
                                    <option value="Disetujui" `;
  o += _s((_strcasecmp(edStatus,'Disetujui') === 0) ? 'selected' : '');
  o += `>Disetujui</option>
                                    <option value="Tidak Disetujui" `;
  o += _s((_strcasecmp(edStatus,'Tidak Disetujui') === 0) ? 'selected' : '');
  o += `>Tidak Disetujui</option>
                                </select>
                            </div>
                        </div>

                        <button type="submit" class="btn-action" style="width: 100%; justify-content: center; padding: 13px;">
                            <i class="fa-solid fa-file-circle-check"></i> `;
  o += _s(editData ? 'Simpan Perubahan &amp; Cetak Surat Keterlambatan' : 'Simpan &amp; Cetak Surat Keterlambatan');
  o += `
                        </button>
                    </form>
                </div>

                <!-- LAYAR 2 (KANAN): LIVE PREVIEW SURAT KETERLAMBATAN (SKALA A4) -->
                <div class="preview-sticky-box" id="previewStickyBoxTl">
                    <div class="preview-toolbar">
                        <div style="font-size: 13px; font-weight: 700; color: #e2e8f0;">
                            <i class="fa-solid fa-eye" style="color: #FFC800;"></i> Live Preview Surat Keterlambatan (Skala A4)
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <span id="badgeStatusTl" style="font-size: 11px; color: #FFC800; background: rgba(255,200,0, 0.12); border: 1px solid rgba(255,200,0, 0.3); padding: 3px 8px; border-radius: 6px;">
                                Status: Manual
                            </span>
                            <button type="button" onclick="toggleLivePreviewTl(false)" style="background: rgba(239, 68, 68, 0.16); border: 1px solid rgba(239, 68, 68, 0.35); color: #f87171; padding: 4px 8px; border-radius: 6px; font-size: 11px; cursor: pointer;" title="Tutup Live Preview">
                                <i class="fa-solid fa-xmark"></i> Tutup
                            </button>
                        </div>
                    </div>

                    <div class="preview-scroll-area" id="previewScrollAreaTl">
                        <div class="a4-scale-stage" id="a4ScaleStageTl">
                            <div class="a4-paper-sheet" id="sheetTlDoc">
                                <!-- KOP SURAT -->
                                <table class="pv-kop-full">
                                    <tr>
                                        <td style="width: 12%; text-align: center;">
                                            <svg width="52" height="52" viewBox="0 0 100 100">
                                                <polygon points="50,5 90,28 90,72 50,95 10,72 10,28" fill="#f59e0b"/>
                                                <polygon points="50,33 65,42 65,58 50,67 35,58 35,42" fill="#fff"/>
                                            </svg>
                                        </td>
                                        <td style="width: 58%;">
                                            <div style="font-size: 14pt; font-weight: 800; letter-spacing: 0.2px; white-space: nowrap;">PT. MAJUPERKASA INDONESIA</div>
                                            <div style="font-size: 7.3pt; color: #222; line-height: 1.32;">
                                                Jl. Raya Bentok Kampung, RT 001 RW 001, Kec. Bati-Bati, Kab. Tanah Laut<br>
                                                Kalimantan Selatan, Indonesia<br>
                                                Telp: 0851 0687 1555 / 0853 4886 5555, Email: info@axel-indonesia.com
                                            </div>
                                        </td>
                                        <td style="width: 30%; text-align: center; border-left: 1.5px solid #000; padding-left: 6px;">
                                            <img src="/assets/img/logo-axel-roxbond.png" alt="AXEL - ROXBOND" class="logo-brand-kop" style="display: block; height: 13mm; max-width: 100%; margin: 1mm auto 1.5mm; object-fit: contain;">
                                        </td>
                                    </tr>
                                </table>

                                <div style="text-align: center; font-size: 13.5pt; font-weight: 800; text-decoration: underline; margin: 4px 0 14px 0;">
                                    SURAT KETERLAMBATAN MASUK KERJA
                                </div>

                                <p style="margin: 0 0 10px 0;">
                                    Yang bertanda tangan di bawah ini menerangkan bahwa karyawan PT. Majuperkasa Indonesia :
                                </p>

                                <table class="pv-tl-table">
                                    <tr>
                                        <td style="width: 34%; white-space: nowrap;">Nama Karyawan</td>
                                        <td style="width: 3%;">:</td>
                                        <td style="width: 63%; font-weight: bold;" id="pvTlNama">-</td>
                                    </tr>
                                    <tr>
                                        <td style="white-space: nowrap;">No. ID / NIK</td>
                                        <td>:</td>
                                        <td id="pvTlNik">-</td>
                                    </tr>
                                    <tr>
                                        <td style="white-space: nowrap;">Jabatan / Departemen</td>
                                        <td>:</td>
                                        <td id="pvTlJabDept">-</td>
                                    </tr>
                                    <tr>
                                        <td style="white-space: nowrap;">Hari / Tanggal</td>
                                        <td>:</td>
                                        <td id="pvTlTanggal">-</td>
                                    </tr>
                                    <tr>
                                        <td style="white-space: nowrap;">Jam Datang / Masuk</td>
                                        <td>:</td>
                                        <td style="font-weight: bold;" id="pvTlJam">-</td>
                                    </tr>
                                    <tr>
                                        <td style="white-space: nowrap;">Alasan Keterlambatan</td>
                                        <td>:</td>
                                        <td style="font-weight: bold;" id="pvTlAlasan">-</td>
                                    </tr>
                                </table>

                                <div class="pv-status-box">
                                    <div style="font-weight: bold; font-size: 9.5pt; margin-bottom: 6px;">
                                        Keputusan / Status Masuk Kerja (Ka. Pabrik / Adm) :
                                    </div>
                                    <div style="display: flex; gap: 28px; font-size: 9.8pt;">
                                        <span id="pvTlOptSetuju">[ &nbsp; ] Disetujui Masuk Kerja</span>
                                        <span id="pvTlOptTolak">[ &nbsp; ] Tidak Disetujui Masuk Kerja</span>
                                    </div>
                                </div>

                                <p style="margin: 8px 0 12px 0; text-align: justify;">
                                    Demikian Surat Keterlambatan Masuk Kerja ini dibuat dengan sebenar-benarnya untuk dipergunakan sebagaimana mestinya.
                                </p>

                                <div style="text-align: right; margin-bottom: 8px;" id="pvTlTglBawah">
                                    Bentok Kampung, 24 November 2026
                                </div>

                                <!-- KOLOM TANDA TANGAN -->
                                <table class="pv-grid-ttd">
                                    <tr>
                                        <th style="width: 25%;">Karyawan Ybs,</th>
                                        <th style="width: 25%;">Petugas Pos,<br>Satpam</th>
                                        <th style="width: 25%;">Diketahui,<br>Kabid / Kabag</th>
                                        <th style="width: 25%;">Disetujui,<br>Ka. Pabrik / Adm</th>
                                    </tr>
                                    <tr>
                                        <td class="pv-ttd-space"></td>
                                        <td></td>
                                        <td></td>
                                        <td></td>
                                    </tr>
                                    <tr>
                                        <td id="pvTlTtdKaryawan">( ...................... )</td>
                                        <td id="pvTlTtdSatpam">( ...................... )</td>
                                        <td id="pvTlTtdKabid">( Khoirul Witoyo )</td>
                                        <td id="pvTlTtdPimpinan">( Ka. Pabrik / Adm )</td>
                                    </tr>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- RIWAYAT SURAT KETERLAMBATAN -->
            <div class="panel" style="max-width: 1080px; margin: 0 auto;">
                <h2 style="font-size: 16px; color: #fff; margin-bottom: 14px;"><i class="fa-solid fa-list" style="color: var(--sky);"></i> Riwayat Surat Keterlambatan</h2>
                <div style="overflow-x: auto;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Tanggal / Jam</th>
                                <th>Nama Karyawan</th>
                                <th>Alasan Keterlambatan</th>
                                <th>Status</th>
                                <th style="text-align: center; width: 175px; white-space: nowrap;">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            `;
  if (_count(riwayat) > 0) {
    o += `
                                `;
    for (const r of _vals(riwayat)) {
      var tglR = r?.tanggal_terlambat ?? (r?.tanggal ?? (r?.tanggal_surat ?? _date('Y-m-d')));
      var jamR = r?.jam_masuk ?? (r?.jam_datang ?? (r?.jam ?? '-'));
      var alasanR = r?.alasan ?? (r?.keterangan ?? '-');
      var stR = r?.status_persetujuan ?? (r?.status ?? '');
      o += `
                                <tr>
                                    <td style="white-space: nowrap;">`;
      o += _s(_date('d/m/Y',_strtotime(tglR)));
      o += `<br><small style="color: var(--sky);">`;
      o += _s(h(jamR));
      o += `</small></td>
                                    <td style="font-weight: 600; color: #fff;">`;
      o += _s(h(r?.nama_karyawan));
      o += ` <span style="color: var(--text-muted); font-size: 11px; font-weight: 400;">(`;
      o += _s(h(r?.jabatan));
      o += `)</span></td>
                                    <td>`;
      o += _s(h(alasanR));
      o += `</td>
                                    <td>`;
      o += _s(! _empty(stR) ? h(stR) : '<span style="color: var(--text-muted); font-size: 11px;">Manual</span>');
      o += `</td>
                                    <td style="text-align: center; white-space: nowrap;">
                                        <div style="display: inline-flex; align-items: center; gap: 5px; flex-wrap: nowrap;">
                                            <a href="/cetak-keterlambatan?id=`;
      o += _s(r?.[pk]);
      o += `" class="btn-action"
                                               style="height: 30px; padding: 0 10px; font-size: 11px; border-radius: 6px; display: inline-flex; align-items: center; gap: 4px;"
                                               title="Cetak Surat Keterlambatan">
                                                <i class="fa-solid fa-print"></i> Cetak
                                            </a>

                                            <span style="width: 1px; height: 18px; background: rgba(148, 163, 184, 0.25); margin: 0 2px;"></span>

                                            <a href="/surat-keterlambatan?edit=`;
      o += _s(r?.[pk]);
      o += `"
                                               style="width: 30px; height: 30px; background: rgba(245, 158, 11, 0.16); border: 1px solid rgba(245, 158, 11, 0.35); color: #f59e0b; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px;"
                                               title="Edit Surat Keterlambatan">
                                                <i class="fa-solid fa-pen-to-square"></i>
                                            </a>
                                            <a href="/surat-keterlambatan?hapus=1&id=`;
      o += _s(r?.[pk]);
      o += `"
                                               onclick="return confirm('Hapus riwayat Surat Keterlambatan ini?');"
                                               style="width: 30px; height: 30px; background: rgba(239, 68, 68, 0.16); border: 1px solid rgba(239, 68, 68, 0.35); color: #ef4444; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px;"
                                               title="Hapus Surat Keterlambatan">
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
                                <tr><td colspan="5" style="text-align: center; padding: 24px;">Belum ada data Surat Keterlambatan.</td></tr>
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
        function adjustA4PreviewScaleTl() {
            const wrapper = document.getElementById('splitTlWrapper');
            if (!wrapper.classList.contains('preview-active')) return;

            const scrollArea = document.getElementById('previewScrollAreaTl');
            const stage = document.getElementById('a4ScaleStageTl');
            const sheet = document.getElementById('sheetTlDoc');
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

        function toggleLivePreviewTl(forceState = null) {
            const wrapper = document.getElementById('splitTlWrapper');
            const btn = document.getElementById('btnTogglePreview');
            const isCurrentlyActive = wrapper.classList.contains('preview-active');
            const nextState = (forceState !== null) ? forceState : !isCurrentlyActive;

            if (nextState) {
                wrapper.classList.add('preview-active');
                btn.classList.add('active');
                btn.innerHTML = '<i class="fa-solid fa-eye-slash"></i> <span>Sembunyikan Live Preview</span>';
                renderLiveTl();
                setTimeout(adjustA4PreviewScaleTl, 60);
                setTimeout(adjustA4PreviewScaleTl, 360);
                localStorage.setItem('mantis_tl_live_preview', '1');
            } else {
                wrapper.classList.remove('preview-active');
                btn.classList.remove('active');
                btn.innerHTML = '<i class="fa-solid fa-columns"></i> <span>Tampilkan Live Preview</span>';
                localStorage.setItem('mantis_tl_live_preview', '0');
            }
        }

        function formatTglIndoHari(ymd) {
            if (!ymd) return '-';
            const parts = ymd.split('-');
            if (parts.length !== 3) return ymd;
            const hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
            const bulan = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
            const dt = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
            const namaHari = hari[dt.getDay()] || '';
            const d = parseInt(parts[2], 10);
            const m = parseInt(parts[1], 10);
            return \`\${namaHari}, \${d} \${bulan[m] || ''} \${parts[0]}\`;
        }

        function formatTglIndo(ymd) {
            if (!ymd) return '-';
            const parts = ymd.split('-');
            if (parts.length !== 3) return ymd;
            const bulan = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
            return \`\${parseInt(parts[2], 10)} \${bulan[parseInt(parts[1], 10)] || ''} \${parts[0]}\`;
        }

        function renderLiveTl() {
            const sel = document.getElementById('selectKaryawanTl');
            const opt = sel.options[sel.selectedIndex];
            const hasKar = opt && opt.value;

            const nama    = hasKar ? (opt.dataset.nama || '-') : '-';
            const nik     = hasKar ? (opt.dataset.nik || '-') : '-';
            const jabatan = hasKar ? (opt.dataset.jabatan || '-') : '-';
            const dept    = hasKar ? (opt.dataset.dept || '-') : '-';

            const tglTl   = document.getElementById('tglTerlambatTl').value;
            const jamTl   = document.getElementById('jamMasukTl').value.trim() || '-';
            const alasan  = document.getElementById('alasanTl').value.trim() || '-';
            const satpam  = document.getElementById('satpamTl').value.trim();
            const status  = document.getElementById('statusTl').value;

            document.getElementById('pvTlNama').textContent = nama;
            document.getElementById('pvTlNik').textContent = nik;
            document.getElementById('pvTlJabDept').textContent = hasKar ? \`\${jabatan} / \${dept}\` : '-';
            document.getElementById('pvTlTanggal').textContent = formatTglIndoHari(tglTl);
            document.getElementById('pvTlJam').textContent = jamTl;
            document.getElementById('pvTlAlasan').textContent = alasan;

            const optSetuju = document.getElementById('pvTlOptSetuju');
            const optTolak  = document.getElementById('pvTlOptTolak');
            const badge     = document.getElementById('badgeStatusTl');

            if (status === 'Disetujui') {
                optSetuju.innerHTML = '<strong>[ ✓ ] Disetujui Masuk Kerja</strong>';
                optTolak.innerHTML  = '[ &nbsp; ] Tidak Disetujui Masuk Kerja';
                badge.textContent   = 'Status: Disetujui';
            } else if (status === 'Tidak Disetujui') {
                optSetuju.innerHTML = '[ &nbsp; ] Disetujui Masuk Kerja';
                optTolak.innerHTML  = '<strong>[ ✓ ] Tidak Disetujui Masuk Kerja</strong>';
                badge.textContent   = 'Status: Tidak Disetujui';
            } else {
                optSetuju.innerHTML = '[ &nbsp; ] Disetujui Masuk Kerja';
                optTolak.innerHTML  = '[ &nbsp; ] Tidak Disetujui Masuk Kerja';
                badge.textContent   = 'Status: Manual';
            }

            document.getElementById('pvTlTglBawah').textContent = \`Bentok Kampung, \${formatTglIndo(tglTl)}\`;
            document.getElementById('pvTlTtdKaryawan').textContent = \`( \${hasKar ? nama : '......................'} )\`;
            document.getElementById('pvTlTtdSatpam').textContent = \`( \${satpam ? satpam : '......................'} )\`;

            adjustA4PreviewScaleTl();
        }

        window.addEventListener('resize', adjustA4PreviewScaleTl);

        window.addEventListener('DOMContentLoaded', function() {
            renderLiveTl();
            const savedPref = localStorage.getItem('mantis_tl_live_preview');
            if (savedPref === '1') {
                toggleLivePreviewTl(true);
            }
        });
    </script>

    `;
  o += NOTIF_MODAL;
  o += `
<script>window.addEventListener('load', function () { mantisPratinjauPasang({ wadah: 'previewScrollAreaTl', form: 'form[method="POST"]', url: '/cetak-keterlambatan?preview=1', render: 'renderLiveTl' }); });</script>
</body>`;

  return o;
}
