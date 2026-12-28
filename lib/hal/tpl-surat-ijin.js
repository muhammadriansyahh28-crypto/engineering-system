// HASIL TERJEMAHAN OTOMATIS dari surat-ijin-keluar.php (baris 156-1006) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplSuratIjin(V) {
  let { sesi, sidebarHtml, editData, editPengikut, karyawanList, riwayat, pk, cols } = V;
  let o = '';
  o += `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Surat Ijin Keluar / Pulang - MANTIS</title>
    <link rel="stylesheet" href="/assets/vendor/inter/inter.css">
    <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
    <link rel="stylesheet" href="/assets/css/style.css?v=20261129d">
    <link rel="stylesheet" href="/assets/css/mantis-tema.css?v=20261129d">
    <style>
        /* LAYOUT TOGGLE: 1 LAYAR PENUH vs 2 LAYAR (SPLIT SCREEN) DENGAN ANIMASI GESER */
        .split-ik-wrapper {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 0px;
            gap: 0px;
            align-items: start;
            margin: 0 auto 24px auto;
            max-width: 980px;
            transition: all 0.35s cubic-bezier(0.25, 0.8, 0.25, 1);
        }
        .split-ik-wrapper.preview-active {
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
        .split-ik-wrapper.preview-active .preview-sticky-box {
            opacity: 1;
            transform: translateX(0);
            pointer-events: auto;
            max-height: none;
            padding: 12px;
            border-width: 1px;
        }

        @media (max-width: 1200px) {
            .split-ik-wrapper.preview-active {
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
            line-height: 1.42;
            padding: 12mm 15mm;
            border-radius: 2px;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.5);
            box-sizing: border-box;
            transform-origin: top left;
        }

        .pv-kop-full {
            width: 100%;
            border-bottom: 2px solid #000;
            padding-bottom: 7px;
            margin-bottom: 12px;
            border-collapse: collapse;
        }
        .pv-ik-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
            font-size: 10pt;
        }
        .pv-ik-table td {
            padding: 5px 6px;
            vertical-align: top;
        }
        .pv-pengikut-box {
            border: 1.2px solid #000;
            margin-bottom: 12px;
        }
        .pv-pengikut-head {
            background: #f1f5f9;
            font-weight: bold;
            font-size: 9.4pt;
            padding: 5px 8px;
            border-bottom: 1.2px solid #000;
        }
        .pv-pengikut-tbl {
            width: 100%;
            border-collapse: collapse;
            font-size: 9.2pt;
        }
        .pv-pengikut-tbl th, .pv-pengikut-tbl td {
            border: 1px solid #cbd5e1;
            padding: 4px 7px;
            text-align: left;
        }
        .pv-pengikut-tbl th {
            background: #f8fafc;
            font-weight: bold;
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
            font-size: 9pt;
        }
        .pv-ttd-space {
            height: 58px;
        }
            .pilih-jenis { display: inline-flex; gap: 6px; padding: 4px; border-radius: 12px; background: rgba(255,200,0,.08); border: 1px solid rgba(255,200,0,.25); margin-bottom: 14px; }
        .pilih-jenis button { border: 0; background: transparent; color: var(--text-muted); font: 700 12.5px Inter, Arial; padding: 8px 16px; border-radius: 9px; cursor: pointer; }
        .pilih-jenis button.on { background: linear-gradient(135deg,#FFC800,#B38600); color: #fff; }
        html.tema-terang .pilih-jenis { background: #f0f9ff; border-color: #FFE88A; }
        html.tema-terang .pilih-jenis button { color: #475569; } html.tema-terang .pilih-jenis button.on { color: #fff; }
    </style>
</head>
<body>
    `;
  o += await sidebarHtml();
  o += `
    <div class="main-content">
        <header>
            <h1>Surat Ijin Keluar / Pulang</h1>
            `;
  o += htmlHeaderUser(sesi);
  o += `
        </header>

        <div class="content-body">
            <!-- WRAPPER YANG BISA DIGESER 1 LAYAR <-> 2 LAYAR -->
            <div class="split-ik-wrapper" id="splitIkWrapper">
                <!-- LAYAR 1 (KIRI): FORM INPUT SURAT IJIN KELUAR / PULANG -->
                <div class="panel" style="margin: 0;">
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 16px;">
                        <h2 style="font-size: 16px; color: #fff; margin: 0;">
                            <i class="fa-solid fa-person-walking-arrow-right" style="color: var(--sky);"></i>
                            `;
  o += _s(editData ? 'Edit Surat Ijin Keluar / Pulang' : 'Buat Surat Ijin Keluar / Pulang');
  o += `
                        </h2>

                        <div style="display: flex; align-items: center; gap: 8px;">
                            <a href="/cetak-ijin-keluar?kosong=1" target="_blank" class="btn-toggle-preview" style="text-decoration:none"><i class="fa-solid fa-print"></i> <span>Cetak Formulir Kosong</span></a>
                            <button type="button" id="btnTogglePreview" class="btn-toggle-preview" onclick="toggleLivePreviewIk()">
                                <i class="fa-solid fa-columns"></i> <span>Tampilkan Live Preview</span>
                            </button>

                            `;
  if (editData) {
    o += `
                                <a href="/surat-ijin-keluar" class="btn-action" style="padding: 7px 12px; font-size: 12px; background: #334155;">
                                    <i class="fa-solid fa-xmark"></i> Batal Edit
                                </a>
                            `;
  }
  o += `
                        </div>
                    </div>

                    `;
  var edTgl = editData ? (editData?.tanggal_ijin ?? (editData?.tanggal ?? (editData?.tanggal_surat ?? _date('Y-m-d')))) : _date('Y-m-d');
  var edJamMulai = editData ? (editData?.jam_keluar ?? (editData?.jam_mulai ?? (editData?.jam ?? ''))) : _date('H:i') + ' WITA';
  var edJamSelesai = editData ? (editData?.jam_selesai ?? '') : '';
  var edTransport = editData ? (editData?.transport ?? (editData?.transportasi ?? '')) : '';
  var edTujuan = editData ? (editData?.tujuan ?? (editData?.alamat_tujuan ?? '')) : '';
  var edKeperluan = editData ? (editData?.keperluan ?? (editData?.keterangan ?? '')) : '';
  var edDitugaskan = editData ? (editData?.penugasan_oleh ?? (editData?.ditugaskan_oleh ?? (editData?.disetujui_oleh ?? ''))) : 'Khoirul Witoyo';
  if (_trim(String(edDitugaskan)) === '-') var edDitugaskan = '';
  var edHrd = editData ? (editData?.hrd_nama ?? '') : '';
  var edKabid = editData ? (editData?.kabid_nama ?? 'Khoirul Witoyo') : 'Khoirul Witoyo';
  var edSatpam = editData ? (editData?.nama_satpam ?? (editData?.satpam_nama ?? (editData?.satpam ?? ''))) : '';
  o += `

                    <form method="POST" action="">
                        <input type="hidden" name="edit_id" value="`;
  o += _s(editData ? _int(editData?.[pk]) : 0);
  o += `">
                        `;
  var modeMagang = editData && ((editData?.jenis_pemohon ?? 'Karyawan') === 'Magang');
  var edNamaMg = editData?.nama_magang ?? '';
  var edAsal = editData?.asal_instansi ?? '';
  var edBagianMg = editData ? (editData?.bagian_magang ?? '') : 'Engineering & Sipil';
  var edTglSelesai = editData?.tanggal_selesai ?? '';
  o += `
                        <input type="hidden" name="jenis_pemohon" id="jenisPemohon" value="`;
  o += _s(modeMagang ? 'Magang' : 'Karyawan');
  o += `">
                        <div class="pilih-jenis">
                            <button type="button" data-jenis="Karyawan" class="`;
  o += _s(modeMagang ? '' : 'on');
  o += `" onclick="setJenis('Karyawan')"><i class="fa-solid fa-id-badge"></i> Karyawan</button>
                            <button type="button" data-jenis="Magang" class="`;
  o += _s(modeMagang ? 'on' : '');
  o += `" onclick="setJenis('Magang')"><i class="fa-solid fa-user-graduate"></i> Anak Magang</button>
                        </div>

                        <div id="blokKaryawan" style="margin-bottom: 12px;">
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--sky); margin-bottom: 5px;">Nama Karyawan (Pemohon Utama)</label>
                            <select name="id_karyawan" id="selectKaryawanIk" class="form-control" required onchange="renderLiveIk()">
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
                        <div id="blokMagang" style="display: grid; grid-template-columns: 1.4fr 1.4fr 1fr; gap: 12px; margin-bottom: 12px;">
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--sky); margin-bottom: 5px;">Nama Lengkap Anak Magang</label>
                                <input type="text" name="nama_magang" id="namaMagangIk" class="form-control" value="`;
  o += _s(h(edNamaMg));
  o += `" placeholder="Nama peserta magang" oninput="renderLiveIk()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--sky); margin-bottom: 5px;">Asal Sekolah / Kampus</label>
                                <input type="text" name="asal_instansi" id="asalIk" class="form-control" value="`;
  o += _s(h(edAsal));
  o += `" placeholder="Contoh: SMKN 1 Pelaihari / Universitas Lambung Mangkurat" oninput="renderLiveIk()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Bagian / Penempatan <span style="font-weight:400">(opsional)</span></label>
                                <input type="text" name="bagian_magang" id="bagianMgIk" class="form-control" value="`;
  o += _s(h(edBagianMg));
  o += `" oninput="renderLiveIk()">
                            </div>
                        </div>
                        <div id="barisTanggalIk" style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 12px;">
                            <div>
                                <label id="lblTglIk" style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Tanggal</label>
                                <input type="date" name="tanggal_ijin" id="tglIjinIk" class="form-control" value="`;
  o += _s(h(edTgl));
  o += `" required oninput="renderLiveIk()" onchange="renderLiveIk()">
                            </div>
                            <div id="kolTglSelesai">
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--sky); margin-bottom: 5px;">Tanggal Selesai</label>
                                <input type="date" name="tanggal_selesai" id="tglSelesaiIk" class="form-control" value="`;
  o += _s(h(edTglSelesai));
  o += `" oninput="renderLiveIk()" onchange="renderLiveIk()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Jam Mulai <span id="optJamIk" style="font-weight:400"></span></label>
                                <input type="text" name="jam_mulai" id="jamMulaiIk" data-default="`;
  o += _s(h(_date('H:i') + ' WITA'));
  o += `" class="form-control" value="`;
  o += _s(h(edJamMulai));
  o += `" placeholder="Contoh: 08:30 WITA" required oninput="renderLiveIk()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Jam Selesai <span style="font-weight:400">(opsional)</span></label>
                                <input type="text" name="jam_selesai" id="jamSelesaiIk" class="form-control" value="`;
  o += _s(h(edJamSelesai));
  o += `" placeholder="Contoh: 11:00 WITA / Selesai" oninput="renderLiveIk()">
                            </div>
                        </div>

                        <!-- TAMBAH ORANG / REKAN IKUT SERTA -->
                        <div style="background: rgba(255,200,0, 0.08); border: 1px dashed rgba(255,200,0, 0.35); border-radius: 10px; padding: 11px 14px; margin-bottom: 14px;">
                            <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px;">
                                <span style="font-size: 12px; font-weight: 650; color: #FFC800;">
                                    <i class="fa-solid fa-user-plus"></i> Rekan / Orang Tambahan yang Ikut (Opsional)
                                </span>
                                <button type="button" onclick="tambahBarisOrang()" class="btn-action" style="padding: 5px 11px; font-size: 11.5px; background: #B38600;">
                                    <i class="fa-solid fa-plus"></i> Tambah Orang
                                </button>
                            </div>
                            <div id="wadahPengikut" style="display: flex; flex-direction: column; gap: 8px; margin-top: 8px;">
                                `;
  for (const pg of _vals(editPengikut)) {
    o += `
                                    <div class="baris-orang" style="display: flex; gap: 8px; align-items: center;">
                                        <select name="pengikut_id[]" class="form-control select-pengikut-ik" required onchange="renderLiveIk()">
                                            <option value="">-- Pilih Karyawan Tambahan --</option>
                                            `;
    for (const k of _vals(karyawanList)) {
      o += `
                                                <option value="`;
      o += _s(k?.id_karyawan);
      o += `"
                                                    `;
      o += _s((pg?.id_karyawan == k?.id_karyawan) ? 'selected' : '');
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
                                        <button type="button" onclick="this.closest('.baris-orang').remove(); renderLiveIk();" style="background: rgba(239,68,68,0.18); color: #ef4444; border: 1px solid rgba(239,68,68,0.4); padding: 9px 12px; border-radius: 8px; cursor: pointer;">
                                            <i class="fa-solid fa-xmark"></i>
                                        </button>
                                    </div>
                                `;
  }
  o += `
                            </div>
                        </div>

                        <div style="display: grid; grid-template-columns: 1fr 1.2fr 1.4fr; gap: 12px; margin-bottom: 14px;">
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Transport</label>
                                <input type="text" name="transport" id="transportIk" class="form-control" value="`;
  o += _s(h(edTransport));
  o += `" placeholder="Motor Pribadi / Mobil Kantor" required oninput="renderLiveIk()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Tujuan</label>
                                <input type="text" name="tujuan" id="tujuanIk" class="form-control" value="`;
  o += _s(h(edTujuan));
  o += `" placeholder="Banjarmasin / Bati-Bati" required oninput="renderLiveIk()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Keperluan</label>
                                <input type="text" name="keperluan" id="keperluanIk" class="form-control" value="`;
  o += _s(h(edKeperluan));
  o += `" placeholder="Pembelian sparepart / Urusan keluarga" required oninput="renderLiveIk()">
                            </div>
                        </div>

                        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 18px;">
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">
                                    Disetujui / Ditugaskan Oleh <span style="color: #fbbf24; font-weight: 500;">(opsional)</span>
                                </label>
                                <div style="display: flex; gap: 6px;">
                                    <input type="text" name="ditugaskan_oleh" id="ditugaskanIk" class="form-control" list="listDitugaskanIk" value="`;
  o += _s(h(edDitugaskan));
  o += `" placeholder="Kosong = -" oninput="renderLiveIk()" style="flex: 1; min-width: 0;">
                                    <button type="button" onclick="kosongkanDitugaskan()" title="Kosongkan (tercetak -)" style="background: rgba(239,68,68,0.16); color: #f87171; border: 1px solid rgba(239,68,68,0.35); border-radius: 8px; padding: 0 10px; cursor: pointer;">
                                        <i class="fa-solid fa-xmark"></i>
                                    </button>
                                </div>
                                <datalist id="listDitugaskanIk">
                                    <option value="Khoirul Witoyo">
                                </datalist>
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Disetujui (HRD)</label>
                                <input type="text" name="hrd_nama" id="hrdIk" class="form-control" value="`;
  o += _s(h(edHrd));
  o += `" placeholder="Nama HRD..." oninput="renderLiveIk()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Diketahui (Kabid)</label>
                                <input type="text" name="kabid_nama" id="kabidIk" class="form-control" value="`;
  o += _s(h(edKabid));
  o += `" oninput="renderLiveIk()">
                            </div>
                            <div>
                                <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Satpam</label>
                                <input type="text" name="satpam_nama" id="satpamIk" class="form-control" value="`;
  o += _s(h(edSatpam));
  o += `" placeholder="Nama Satpam pos..." oninput="renderLiveIk()">
                            </div>
                        </div>

                        <button type="submit" class="btn-action" style="width: 100%; justify-content: center; padding: 13px;">
                            <i class="fa-solid fa-file-circle-check"></i> `;
  o += _s(editData ? 'Simpan Perubahan &amp; Cetak Surat Ijin' : 'Simpan &amp; Cetak Surat Ijin Keluar / Pulang');
  o += `
                        </button>
                    </form>
                </div>

                <!-- LAYAR 2 (KANAN): LIVE PREVIEW SURAT IJIN KELUAR / PULANG (SKALA A4) -->
                <div class="preview-sticky-box" id="previewStickyBoxIk">
                    <div class="preview-toolbar">
                        <div style="font-size: 13px; font-weight: 700; color: #e2e8f0;">
                            <i class="fa-solid fa-eye" style="color: #FFC800;"></i> Live Preview Surat Ijin Keluar (Skala A4)
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <span id="badgeOrangIk" style="font-size: 11px; color: #FFC800; background: rgba(255,200,0, 0.12); border: 1px solid rgba(255,200,0, 0.3); padding: 3px 8px; border-radius: 6px;">
                                1 Orang
                            </span>
                            <button type="button" onclick="toggleLivePreviewIk(false)" style="background: rgba(239, 68, 68, 0.16); border: 1px solid rgba(239, 68, 68, 0.35); color: #f87171; padding: 4px 8px; border-radius: 6px; font-size: 11px; cursor: pointer;" title="Tutup Live Preview">
                                <i class="fa-solid fa-xmark"></i> Tutup
                            </button>
                        </div>
                    </div>

                    <div class="preview-scroll-area" id="previewScrollAreaIk">
                        <div class="a4-scale-stage" id="a4ScaleStageIk">
                            <div class="a4-paper-sheet" id="sheetIkDoc">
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
                                    SURAT IJIN KELUAR / PULANG
                                </div>

                                <p style="margin: 0 0 10px 0;">
                                    Dengan ini diberikan ijin meninggalkan lingkungan perusahaan kepada :
                                </p>

                                <table class="pv-ik-table">
                                    <tr>
                                        <td style="width: 30%; white-space: nowrap;" id="pvIkLblNama">Nama Karyawan</td>
                                        <td style="width: 3%;">:</td>
                                        <td style="width: 67%; font-weight: bold;" id="pvIkNama">-</td>
                                    </tr>
                                    <tr>
                                        <td style="white-space: nowrap;" id="pvIkLblNik">No. ID / NIK</td>
                                        <td>:</td>
                                        <td id="pvIkNik">-</td>
                                    </tr>
                                    <tr>
                                        <td style="white-space: nowrap;" id="pvIkLblJab">Jabatan / Departemen</td>
                                        <td>:</td>
                                        <td id="pvIkJabDept">-</td>
                                    </tr>
                                    <tr>
                                        <td style="white-space: nowrap;" id="pvIkLblTgl">Hari / Tanggal</td>
                                        <td>:</td>
                                        <td id="pvIkTanggal">-</td>
                                    </tr>
                                    <tr id="pvIkRowJam">
                                        <td style="white-space: nowrap;">Jam Keluar</td>
                                        <td>:</td>
                                        <td style="font-weight: bold;" id="pvIkJam">-</td>
                                    </tr>
                                    <tr>
                                        <td style="white-space: nowrap;">Transportasi</td>
                                        <td>:</td>
                                        <td id="pvIkTransport">-</td>
                                    </tr>
                                    <tr>
                                        <td style="white-space: nowrap;">Tujuan</td>
                                        <td>:</td>
                                        <td style="font-weight: bold;" id="pvIkTujuan">-</td>
                                    </tr>
                                    <tr>
                                        <td style="white-space: nowrap;">Keperluan</td>
                                        <td>:</td>
                                        <td id="pvIkKeperluan">-</td>
                                    </tr>
                                    <tr>
                                        <td style="white-space: nowrap;">Disetujui / ditugaskan oleh</td>
                                        <td>:</td>
                                        <td id="pvIkDitugaskanRow">-</td>
                                    </tr>
                                </table>

                                <!-- TABEL REKAN TAMBAHAN (MUNCUL OTOMATIS JIKA ADA REKAN IKUT) -->
                                <div class="pv-pengikut-box" id="pvIkPengikutBox" style="display: none;">
                                    <div class="pv-pengikut-head">Rekan / Karyawan Tambahan yang Ikut :</div>
                                    <table class="pv-pengikut-tbl">
                                        <thead>
                                            <tr>
                                                <th style="width: 35px; text-align: center;">No</th>
                                                <th style="width: 110px;">NIK</th>
                                                <th>Nama Karyawan</th>
                                                <th>Jabatan / Departemen</th>
                                            </tr>
                                        </thead>
                                        <tbody id="pvIkPengikutBody"></tbody>
                                    </table>
                                </div>

                                <p style="margin: 8px 0 12px 0; text-align: justify;">
                                    Demikian Surat Ijin Keluar / Pulang ini dibuat untuk dipergunakan sebagaimana mestinya dan diserahkan kepada petugas Pos Security sebelum meninggalkan area perusahaan.
                                </p>

                                <div style="text-align: right; margin-bottom: 8px;" id="pvIkTglBawah">
                                    Bentok Kampung, 24 November 2026
                                </div>

                                <!-- KOLOM TANDA TANGAN 5 KOLOM BERGARIS PENUH -->
                                <table class="pv-grid-ttd">
                                    <tr>
                                        <th style="width: 20%;">Pemohon,</th>
                                        <th style="width: 20%;">Ditugaskan /<br>Disetujui Oleh,</th>
                                        <th style="width: 20%;">Diketahui,<br>Kabid / Kabag</th>
                                        <th style="width: 20%;">Disetujui,<br>Kabag HRD</th>
                                        <th style="width: 20%;">Petugas,<br>Satpam</th>
                                    </tr>
                                    <tr>
                                        <td class="pv-ttd-space"></td>
                                        <td></td>
                                        <td></td>
                                        <td></td>
                                        <td></td>
                                    </tr>
                                    <tr>
                                        <td id="pvIkTtdPemohon">( ...................... )</td>
                                        <td id="pvIkTtdDitugaskan">( Khoirul Witoyo )</td>
                                        <td id="pvIkTtdKabid">( Khoirul Witoyo )</td>
                                        <td id="pvIkTtdHrd">( Kabag HRD )</td>
                                        <td id="pvIkTtdSatpam">( Satpam )</td>
                                    </tr>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- RIWAYAT SURAT IJIN KELUAR / PULANG -->
            <div class="panel" style="max-width: 1080px; margin: 0 auto;">
                <h2 style="font-size: 16px; color: #fff; margin-bottom: 14px;">
                    <i class="fa-solid fa-list" style="color: var(--sky);"></i> Riwayat Surat Ijin Keluar / Pulang
                </h2>
                <div style="overflow-x: auto;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Tanggal / Jam</th>
                                <th>Nama Karyawan</th>
                                <th>Transport</th>
                                <th>Tujuan</th>
                                <th>Keperluan</th>
                                <th style="text-align: center; width: 175px; white-space: nowrap;">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            `;
  if (_count(riwayat) > 0) {
    o += `
                                `;
    for (const r of _vals(riwayat)) {
      var tglR = r?.tanggal_ijin ?? (r?.tanggal ?? (r?.tanggal_surat ?? _date('Y-m-d')));
      var jmMulaiR = r?.jam_keluar ?? (r?.jam_mulai ?? (r?.jam ?? '-'));
      var jmSelesaiR = r?.jam_selesai ?? '';
      var teksJam = jmMulaiR + ( ! _empty(jmSelesaiR) ? ' s/d ' + jmSelesaiR : '');
      var pengikutR = ! _empty(r?.pengikut_json) ? _jsondecode(r?.pengikut_json,true) : [];
      var rMagang = ((r?.jenis_pemohon ?? 'Karyawan') === 'Magang');
      var namaR = rMagang ? (r?.nama_magang ?? '-') : (r?.nama_karyawan ?? '-');
      var subR = rMagang ? 'Magang · ' + (r?.asal_instansi ?? '-') : (r?.jabatan ?? '');
      var rentangR = (rMagang &&  ! _empty(r?.tanggal_selesai) && r?.tanggal_selesai !== tglR) ? ' – ' + _date('d/m/Y',_strtotime(r?.tanggal_selesai)) : '';
      o += `
                                <tr>
                                    <td style="white-space: nowrap;">`;
      o += _s(_date('d/m/Y',_strtotime(tglR)) + rentangR);
      if (_trim(teksJam) !== '' && _trim(teksJam) !== '-') {
        o += `<br><small style="color: var(--sky);">`;
        o += _s(h(teksJam));
        o += `</small>`;
      }
      o += `</td>
                                    <td style="font-weight: 600; color: #fff;">
                                        `;
      o += _s(h(namaR));
      o += ` <span style="color: `;
      o += _s(rMagang ? '#fbbf24' : 'var(--text-muted)');
      o += `; font-size: 11px; font-weight: 400;">(`;
      o += _s(h(subR));
      o += `)</span>
                                        `;
      if (! _empty(pengikutR)) {
        o += `
                                            <div style="font-size: 11px; color: #FFC800; font-weight: 500; margin-top: 2px;">
                                                + `;
        o += _s(_count(pengikutR));
        o += ` rekan: `;
        o += _s(h(_implode(', ',_column(pengikutR,'nama_karyawan'))));
        o += `
                                            </div>
                                        `;
      }
      o += `
                                    </td>
                                    <td>`;
      o += _s(h(r?.transport ?? (r?.transportasi ?? '-')));
      o += `</td>
                                    <td>`;
      o += _s(h(r?.tujuan ?? '-'));
      o += `</td>
                                    <td>`;
      o += _s(h(r?.keperluan ?? '-'));
      o += `</td>
                                    <td style="text-align: center; white-space: nowrap;">
                                        <div style="display: inline-flex; align-items: center; gap: 5px; flex-wrap: nowrap;">
                                            <a href="/cetak-ijin-keluar?id=`;
      o += _s(r?.[pk]);
      o += `" class="btn-action"
                                               style="height: 30px; padding: 0 10px; font-size: 11px; border-radius: 6px; display: inline-flex; align-items: center; gap: 4px;"
                                               title="Cetak Surat Ijin Keluar / Pulang">
                                                <i class="fa-solid fa-print"></i> Cetak
                                            </a>

                                            <span style="width: 1px; height: 18px; background: rgba(148, 163, 184, 0.25); margin: 0 2px;"></span>

                                            <a href="/surat-ijin-keluar?edit=`;
      o += _s(r?.[pk]);
      o += `"
                                               style="width: 30px; height: 30px; background: rgba(245, 158, 11, 0.16); border: 1px solid rgba(245, 158, 11, 0.35); color: #f59e0b; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px;"
                                               title="Edit Surat Ijin">
                                                <i class="fa-solid fa-pen-to-square"></i>
                                            </a>
                                            <a href="/surat-ijin-keluar?hapus=1&id=`;
      o += _s(r?.[pk]);
      o += `"
                                               onclick="return confirm('Hapus riwayat Surat Ijin Keluar / Pulang ini?');"
                                               style="width: 30px; height: 30px; background: rgba(239, 68, 68, 0.16); border: 1px solid rgba(239, 68, 68, 0.35); color: #ef4444; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px;"
                                               title="Hapus Surat Ijin">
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
                                <tr><td colspan="6" style="text-align: center; padding: 24px;">Belum ada data Surat Ijin Keluar / Pulang.</td></tr>
                            `;
  }
  o += `
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <template id="tplOrangTambahan">
        <div class="baris-orang" style="display: flex; gap: 8px; align-items: center;">
            <select name="pengikut_id[]" class="form-control select-pengikut-ik" required onchange="renderLiveIk()">
                <option value="">-- Pilih Karyawan Tambahan --</option>
                `;
  for (const k of _vals(karyawanList)) {
    o += `
                    <option value="`;
    o += _s(k?.id_karyawan);
    o += `"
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
            <button type="button" onclick="this.closest('.baris-orang').remove(); renderLiveIk();" style="background: rgba(239,68,68,0.18); color: #ef4444; border: 1px solid rgba(239,68,68,0.4); padding: 9px 12px; border-radius: 8px; cursor: pointer;" title="Hapus orang ini">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>
    </template>

    <script>
        function tambahBarisOrang() {
            const tpl = document.getElementById('tplOrangTambahan');
            const wadah = document.getElementById('wadahPengikut');
            wadah.appendChild(tpl.content.cloneNode(true));
            renderLiveIk();
        }

        // Kosongkan kolom Disetujui / Ditugaskan Oleh (akan tercetak strip "-")
        function kosongkanDitugaskan() {
            document.getElementById('ditugaskanIk').value = '';
            renderLiveIk();
        }

        function adjustA4PreviewScaleIk() {
            const wrapper = document.getElementById('splitIkWrapper');
            if (!wrapper.classList.contains('preview-active')) return;

            const scrollArea = document.getElementById('previewScrollAreaIk');
            const stage = document.getElementById('a4ScaleStageIk');
            const sheet = document.getElementById('sheetIkDoc');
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

        function toggleLivePreviewIk(forceState = null) {
            const wrapper = document.getElementById('splitIkWrapper');
            const btn = document.getElementById('btnTogglePreview');
            const isCurrentlyActive = wrapper.classList.contains('preview-active');
            const nextState = (forceState !== null) ? forceState : !isCurrentlyActive;

            if (nextState) {
                wrapper.classList.add('preview-active');
                btn.classList.add('active');
                btn.innerHTML = '<i class="fa-solid fa-eye-slash"></i> <span>Sembunyikan Live Preview</span>';
                renderLiveIk();
                setTimeout(adjustA4PreviewScaleIk, 60);
                setTimeout(adjustA4PreviewScaleIk, 360);
                localStorage.setItem('mantis_ik_live_preview', '1');
            } else {
                wrapper.classList.remove('preview-active');
                btn.classList.remove('active');
                btn.innerHTML = '<i class="fa-solid fa-columns"></i> <span>Tampilkan Live Preview</span>';
                localStorage.setItem('mantis_ik_live_preview', '0');
            }
        }

        function escapeHtml(str) {
            return String(str || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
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

        function setJenis(jenis) {
            const magang = jenis === 'Magang';
            document.getElementById('jenisPemohon').value = jenis;
            document.querySelectorAll('.pilih-jenis button').forEach(b => b.classList.toggle('on', b.dataset.jenis === jenis));
            document.getElementById('blokKaryawan').style.display = magang ? 'none' : 'block';
            document.getElementById('blokMagang').style.display = magang ? 'grid' : 'none';
            document.getElementById('kolTglSelesai').style.display = magang ? 'block' : 'none';
            const sel = document.getElementById('selectKaryawanIk'); sel.disabled = magang; sel.required = !magang;
            ['namaMagangIk', 'asalIk', 'bagianMgIk'].forEach(id => document.getElementById(id).disabled = !magang);
            document.getElementById('namaMagangIk').required = magang; document.getElementById('asalIk').required = magang;
            const tSel = document.getElementById('tglSelesaiIk'); tSel.disabled = !magang; tSel.required = magang;
            const jam = document.getElementById('jamMulaiIk'); jam.required = !magang;
            document.getElementById('optJamIk').textContent = magang ? '(opsional)' : '';
            document.getElementById('lblTglIk').textContent = magang ? 'Tanggal Mulai' : 'Tanggal';
            if (magang && jam.value === jam.dataset.default) jam.value = '';
            if (!magang && jam.value.trim() === '') jam.value = jam.dataset.default;
            document.getElementById('barisTanggalIk').style.gridTemplateColumns = magang ? '1fr 1fr 1fr 1fr' : '1fr 1fr 1fr';
            renderLiveIk();
        }

        function renderLiveIk() {
            const sel = document.getElementById('selectKaryawanIk');
            const opt = sel.options[sel.selectedIndex];
            const hasKar = opt && opt.value;

            const magang  = document.getElementById('jenisPemohon').value === 'Magang';
            const namaMg  = document.getElementById('namaMagangIk').value.trim();
            const asalMg  = document.getElementById('asalIk').value.trim();
            const bagianMg = document.getElementById('bagianMgIk').value.trim();
            const nama    = magang ? (namaMg || '-') : (hasKar ? (opt.dataset.nama || '-') : '-');
            const nik     = magang ? (asalMg || '-') : (hasKar ? (opt.dataset.nik || '-') : '-');
            const jabatan = hasKar ? (opt.dataset.jabatan || '-') : '-';
            const dept    = hasKar ? (opt.dataset.dept || '-') : '-';
            const adaPemohon = magang ? !!namaMg : hasKar;
            document.getElementById('pvIkLblNama').textContent = magang ? 'Nama Peserta Magang' : 'Nama Karyawan';
            document.getElementById('pvIkLblNik').textContent  = magang ? 'Asal Sekolah / Kampus' : 'No. ID / NIK';
            document.getElementById('pvIkLblJab').textContent  = magang ? 'Bagian / Penempatan' : 'Jabatan / Departemen';
            document.getElementById('pvIkLblTgl').textContent  = magang ? 'Hari / Tanggal Magang' : 'Hari / Tanggal';

            const tglIjin     = document.getElementById('tglIjinIk').value;
            const jamMulai    = document.getElementById('jamMulaiIk').value.trim();
            const jamSelesai  = document.getElementById('jamSelesaiIk').value.trim();
            const transport   = document.getElementById('transportIk').value.trim() || '-';
            const tujuan      = document.getElementById('tujuanIk').value.trim() || '-';
            const keperluan   = document.getElementById('keperluanIk').value.trim() || '-';

            // Opsional: jika kosong tampil strip "-"
            const ditugaskan  = document.getElementById('ditugaskanIk').value.trim() || '-';
            const hrdNama     = document.getElementById('hrdIk').value.trim() || 'Kabag HRD';
            const kabidNama   = document.getElementById('kabidIk').value.trim() || 'Khoirul Witoyo';
            const satpamNama  = document.getElementById('satpamIk').value.trim() || 'Satpam';

            document.getElementById('pvIkNama').textContent = nama;
            document.getElementById('pvIkNik').textContent = nik;
            document.getElementById('pvIkJabDept').textContent = magang ? (bagianMg || '-') : (hasKar ? \`\${jabatan} / \${dept}\` : '-');
            const tglSel = document.getElementById('tglSelesaiIk').value;
            document.getElementById('pvIkTanggal').textContent = (magang && tglSel && tglSel > tglIjin) ? \`\${formatTglIndoHari(tglIjin)} s/d \${formatTglIndoHari(tglSel)}\` : formatTglIndoHari(tglIjin);
            document.getElementById('pvIkRowJam').style.display = (magang && !jamMulai && !jamSelesai) ? 'none' : '';

            const jamGabung = jamMulai ? (jamSelesai ? \`\${jamMulai} s/d \${jamSelesai}\` : jamMulai) : '-';
            document.getElementById('pvIkJam').textContent = jamGabung;
            document.getElementById('pvIkTransport').textContent = transport;
            document.getElementById('pvIkTujuan').textContent = tujuan;
            document.getElementById('pvIkKeperluan').textContent = keperluan;
            document.getElementById('pvIkDitugaskanRow').textContent = ditugaskan;

            // Cek rekan tambahan yang ikut
            const selectPengikut = document.querySelectorAll('.select-pengikut-ik');
            const listPengikut = [];
            selectPengikut.forEach(s => {
                const o = s.options[s.selectedIndex];
                if (o && o.value && (!hasKar || o.value !== opt.value)) {
                    listPengikut.push({
                        nik: o.dataset.nik || '-',
                        nama: o.dataset.nama || '-',
                        jabDept: \`\${o.dataset.jabatan || '-'} / \${o.dataset.dept || '-'}\`
                    });
                }
            });

            const boxPengikut = document.getElementById('pvIkPengikutBox');
            const bodyPengikut = document.getElementById('pvIkPengikutBody');
            if (listPengikut.length > 0) {
                boxPengikut.style.display = 'block';
                bodyPengikut.innerHTML = listPengikut.map((p, idx) => \`
                    <tr>
                        <td style="text-align: center;">\${idx + 1}</td>
                        <td>\${escapeHtml(p.nik)}</td>
                        <td style="font-weight: bold;">\${escapeHtml(p.nama)}</td>
                        <td>\${escapeHtml(p.jabDept)}</td>
                    </tr>
                \`).join('');
            } else {
                boxPengikut.style.display = 'none';
                bodyPengikut.innerHTML = '';
            }

            document.getElementById('badgeOrangIk').textContent = \`\${1 + listPengikut.length} Orang\`;
            document.getElementById('pvIkTglBawah').textContent = \`Bentok Kampung, \${formatTglIndo(tglIjin)}\`;

            document.getElementById('pvIkTtdPemohon').textContent = \`( \${adaPemohon ? nama : '......................'} )\`;
            document.getElementById('pvIkTtdDitugaskan').textContent = (ditugaskan === '-') ? '-' : \`( \${ditugaskan} )\`;
            document.getElementById('pvIkTtdKabid').textContent = \`( \${kabidNama} )\`;
            document.getElementById('pvIkTtdHrd').textContent = \`( \${hrdNama} )\`;
            document.getElementById('pvIkTtdSatpam').textContent = \`( \${satpamNama} )\`;

            adjustA4PreviewScaleIk();
        }

        window.addEventListener('resize', adjustA4PreviewScaleIk);

        window.addEventListener('DOMContentLoaded', function() {
            setJenis(document.getElementById('jenisPemohon').value);
            const savedPref = localStorage.getItem('mantis_ik_live_preview');
            if (savedPref === '1') {
                toggleLivePreviewIk(true);
            }
        });
    </script>

    `;
  o += NOTIF_MODAL;
  o += `
<script>window.addEventListener('load', function () { mantisPratinjauPasang({ wadah: 'previewScrollAreaIk', form: 'form[method="POST"]', url: '/cetak-ijin-keluar?preview=1', render: 'renderLiveIk' }); });</script>
</body>`;

  return o;
}
