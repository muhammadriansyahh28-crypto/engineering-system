// HASIL TERJEMAHAN OTOMATIS dari laporan-workshop.php (baris 241-827) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplLapWorkshop(V) {
  let { _GET = {}, sesi, sidebarHtml, arr_bulan, bulan, tahun, laporan, totalJamWorkshop, totalPekerjaan, totalSelesai, totalProses, namaBulanAktif, galatInput, daftarTeknisi } = V;
  let o = '';
  o += `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Laporan Pekerjaan Workshop - MANTIS</title>
    <link rel="stylesheet" href="/assets/vendor/inter/inter.css">
    <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
    <link rel="stylesheet" href="/assets/css/style.css?v=20261129d">
    <link rel="stylesheet" href="/assets/css/mantis-tema.css?v=20261129d">
    <style>
        .summary-workshop-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 18px;
            margin-bottom: 22px;
        }
        @media (max-width: 900px) {
            .summary-workshop-grid { grid-template-columns: repeat(2, 1fr); }
        }
        .sw-card {
            background: rgba(16, 23, 38, 0.78);
            border: 1px solid var(--card-border);
            border-radius: 14px;
            padding: 18px 22px;
            box-shadow: 0 8px 22px rgba(0, 0, 0, 0.25);
        }
        .sw-label {
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.5px;
            color: var(--text-muted);
            text-transform: uppercase;
            margin-bottom: 6px;
        }
        .sw-value {
            font-size: 24px;
            font-weight: 700;
            color: #ffffff;
        }
        .table-workshop {
            width: 100%;
            border-collapse: collapse;
            font-size: 12.5px;
            border: 1px solid var(--card-border);
        }
        .table-workshop th, .table-workshop td {
            border: 1px solid var(--card-border);
            padding: 10px 12px;
            vertical-align: middle;
        }
        .table-workshop th {
            background-color: rgba(11, 15, 25, 0.75);
            color: var(--sky);
            font-weight: 700;
            text-align: center;
        }
        .table-workshop td {
            color: var(--text-muted);
        }
        .table-workshop td.main-text {
            color: #ffffff;
            font-weight: 600;
        }
        .badge-status-selesai {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 6px;
            font-size: 11px;
            font-weight: 700;
            background: rgba(16, 185, 129, 0.2);
            color: #10b981;
            border: 1px solid #10b981;
        }
        .badge-status-proses {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 6px;
            font-size: 11px;
            font-weight: 700;
            background: rgba(255,200,0, 0.18);
            color: #FFD940;
            border: 1px solid rgba(255,200,0, 0.45);
        }

        /* ===== TOMBOL AKSI (SERAGAM DENGAN HALAMAN LAIN) ===== */
        .aksi-wrap {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            flex-wrap: nowrap;
        }
        .btn-aksi-ikon {
            width: 30px;
            height: 30px;
            border-radius: 6px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            text-decoration: none;
            cursor: pointer;
            transition: all 0.15s ease;
        }
        .btn-aksi-ikon:hover {
            filter: brightness(1.25);
            transform: translateY(-1px);
        }
        .btn-aksi-edit {
            background: rgba(245, 158, 11, 0.16);
            border: 1px solid rgba(245, 158, 11, 0.35);
            color: #f59e0b;
        }
        .btn-aksi-hapus {
            background: rgba(239, 68, 68, 0.16);
            border: 1px solid rgba(239, 68, 68, 0.35);
            color: #ef4444;
        }

        .print-kop-container { display: none; }

        @media print {
            @page { size: A4 landscape !important; margin: 5mm !important; }
            body {
                background: #fff !important;
                color: #000 !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            sidebar, header, .summary-workshop-grid, .filter-box, .user-profile, .btn-action, .app-sidebar, .aksi-kolom, .screen-title {
                display: none !important;
            }
            .main-content, .content-body, .panel {
                margin: 0 !important;
                padding: 0 !important;
                width: 100% !important;
                box-shadow: none !important;
                background: #fff !important;
                overflow: visible !important;
            }
            div[style*="overflow-x"] { overflow-x: visible !important; }
            .print-kop-container { display: block !important; width: 100% !important; margin-bottom: 6px !important; }
            .print-kop-table { width: 100% !important; border-collapse: collapse !important; border: 2px solid #000 !important; }
            .print-kop-table td { border: 1px solid #000 !important; padding: 3px 6px !important; color: #000 !important; }
            .table-workshop { width: 100% !important; font-size: 8pt !important; border: 1px solid #000 !important; }
            .table-workshop th, .table-workshop td { border: 1px solid #000 !important; color: #000 !important; padding: 4px 6px !important; }
            .table-workshop th { background: #B38600 !important; color: #fff !important; }
            .table-workshop td.main-text { color: #000 !important; }
            .badge-status-selesai, .badge-status-proses { background: none !important; border: none !important; color: #000 !important; padding: 0 !important; }
        }

        .modal-lap-ov { display: none; position: fixed; inset: 0; background: rgba(2, 6, 15, .72); z-index: 9000; align-items: flex-start; justify-content: center; padding: 5vh 16px 16px; overflow-y: auto; }
        .modal-lap-ov.buka { display: flex; }
        .modal-lap-box { width: 100%; max-width: 720px; background: var(--card-bg, #0f1a2e); border: 1px solid #FFC800; border-radius: 16px; padding: 20px 22px; box-shadow: 0 18px 50px rgba(0,0,0,.6); }
        .modal-lap-box .fi-judul { font-size: 16px; color: #fff; margin-bottom: 12px; }
        .modal-lap-box .form-control { padding: 9px 10px; font-size: 13px; }
        .fi-aksi { display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; flex-wrap: wrap; }
        .fi-hijau { background: linear-gradient(135deg, #059669, #10b981) !important; }
        .fi-abu { background: rgba(148,163,184,.2) !important; color: #cbd5e1 !important; }
        @media print { .modal-lap-ov { display: none !important; } }
    </style>
</head>
<body>
    `;
  var jenisSaran = V.jenisSaran ?? {};  // disiapkan di route (daftar baku + 60 hari terakhir)
  o += `
    <datalist id="listJenisKerja">`;
  for (const j of _vals(jenisSaran)) {
    o += `<option value="`;
    o += _s(h(j));
    o += `">`;
  }
  o += `</datalist>
    `;
  o += await sidebarHtml();
  o += `
    <div class="main-content">
        <header>
            <h1>Laporan Pekerjaan Workshop</h1>
            `;
  o += htmlHeaderUser(sesi);
  o += `
        </header>

        <div class="content-body">
            <!-- 4 KARTU RINGKASAN BAGIAN ATAS -->
            <div class="summary-workshop-grid">
                <div class="sw-card">
                    <div class="sw-label">TOTAL PEKERJAAN</div>
                    <div class="sw-value">`;
  o += _s(totalPekerjaan);
  o += ` Pekerjaan</div>
                </div>
                <div class="sw-card">
                    <div class="sw-label">TOTAL JAM KERJA</div>
                    <div class="sw-value" style="color: var(--sky);">`;
  o += _s(totalJamWorkshop);
  o += ` Jam</div>
                </div>
                <div class="sw-card">
                    <div class="sw-label">LAPORAN SELESAI</div>
                    <div class="sw-value" style="color: #10b981;">`;
  o += _s(totalSelesai);
  o += ` Selesai</div>
                </div>
                <div class="sw-card">
                    <div class="sw-label">MASIH PROSES</div>
                    <div class="sw-value" style="color: #fbbf24;">`;
  o += _s(totalProses);
  o += ` Proses</div>
                </div>
            </div>

            <!-- BAR FILTER & TOMBOL AKSI -->
            <div class="filter-box panel" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 22px; flex-wrap: wrap; gap: 15px; padding: 18px 22px;">
                <form method="GET" style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin: 0;">
                    <select name="bulan" class="form-control" style="width: auto;">
                        `;
  for (const [key, nama] of _entries(arr_bulan)) {
    var keyFormat = _pad(String(key),2,'0',STR_PAD_LEFT);
    o += `
                            <option value="`;
    o += _s(keyFormat);
    o += `" `;
    o += _s((bulan == keyFormat) ? 'selected' : '');
    o += `>`;
    o += _s(nama);
    o += `</option>
                        `;
  }
  o += `
                    </select>
                    <select name="tahun" class="form-control" style="width: auto;">
                        `;
  for (let y = _date('Y'); y >= 2024; y --) {
    o += `
                            <option value="`;
    o += _s(y);
    o += `" `;
    o += _s((tahun == y) ? 'selected' : '');
    o += `>`;
    o += _s(y);
    o += `</option>
                        `;
  }
  o += `
                    </select>
                    <button type="submit" class="btn-action"><i class="fa-solid fa-filter"></i> Filter</button>
                </form>

                <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
                    <a href="/laporan-workshop?export=excel&bulan=`;
  o += _s(bulan);
  o += `&tahun=`;
  o += _s(tahun);
  o += `" class="btn-action" style="background: linear-gradient(135deg, #059669, #10b981);">
                        <i class="fa-solid fa-file-excel"></i> Ekspor Excel
                    </a>
                    <button onclick="window.print()" class="btn-action" style="background: linear-gradient(135deg, #dc2626, #ef4444);">
                        <i class="fa-solid fa-file-pdf"></i> Cetak PDF
                    </button>
                    <button type="button" id="btnTempel" class="btn-action" style="background: linear-gradient(135deg, #7c3aed, #a855f7);"><i class="fa-solid fa-paste"></i> Tempel Pesan Teknisi</button>
                    <button type="button" id="btnInputLap" class="btn-action" style="background: linear-gradient(135deg, #ea580c, #f97316);"><i class="fa-solid fa-plus"></i> Input Laporan</button>
                </div>
            </div>

            <!-- PANEL TABEL CATATAN PEKERJAAN WORKSHOP -->
            <div class="panel">
                <div class="print-kop-container">
                    `;
  o += _s(kopOpsiB('CATATAN PEKERJAAN WORKSHOP','BULAN ' + namaBulanAktif + ' ' + tahun,[]));
  o += `
                </div>

                <h2 class="screen-title" style="font-size: 15.5px; color: #fff; margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
                    <i class="fa-solid fa-calendar-check" style="color: var(--sky);"></i> CATATAN PEKERJAAN WORKSHOP - BULAN `;
  o += _s(namaBulanAktif);
  o += ` `;
  o += _s(tahun);
  o += `
                </h2>

                <div style="overflow-x: auto;">
                    <table class="table-workshop">
                        <thead>
                            <tr>
                                <th rowspan="2" style="width: 4%;">No.</th>
                                <th rowspan="2" style="width: 10%;">Hari / Tanggal</th>
                                <th colspan="2" style="width: 11%;">Status</th>
                                <th rowspan="2" style="width: 18%;">Jenis Pekerjaan</th>
                                <th rowspan="2" style="width: 7%;">Target (Jam)</th>
                                <th colspan="3" style="width: 18%;">Progres</th>
                                <th rowspan="2" style="width: 14%;">Uraian Pengerjaan</th>
                                <th rowspan="2" style="width: 9%;">Keterangan</th>
                                <th rowspan="2" style="width: 10%;">Teknisi</th>
                                <th rowspan="2" class="aksi-kolom" style="width: 7%; white-space: nowrap;">Aksi</th>
                            </tr>
                            <tr>
                                <th>Baru</th>
                                <th>Lanjutan</th>
                                <th>Waktu (Jam)</th>
                                <th>Akumulasi</th>
                                <th>Selisih</th>
                            </tr>
                        </thead>
                        <tbody>
                            `;
  if (_count(laporan) > 0) {
    o += `
                                `;
    var no = 1;
    for (const row of _vals(laporan)) {
      var isBaru = (_strcasecmp(_trim(row?.status_pekerjaan),'Baru') === 0);
      var isLanjut = (_strcasecmp(_trim(row?.status_pekerjaan),'Lanjutan') === 0);
      var target = _int(row?.target_jam);
      var waktu = _int(row?.waktu_progres);
      var akum = _int(row?.akumulasi_jam);
      var selisih = (akum > target) ? '+' + (akum - target) : '-';
      var isSelesai = (target > 0 && akum >= target);
      var labelPekerjaan = '[' + row?.kode_pekerjaan + '] ' + row?.jenis_pekerjaan;
      o += `
                                <tr>
                                    <td style="text-align: center; font-weight: 600;">`;
      o += _s(no ++);
      o += `</td>
                                    <td style="text-align: center;">`;
      o += _s(_date('d/m/Y',_strtotime(row?.tanggal)));
      o += `</td>
                                    <td style="text-align: center; font-weight: 700; color: #fff;">`;
      o += _s(isBaru ? 'P' : '');
      o += `</td>
                                    <td style="text-align: center; font-weight: 700; color: #fff;">`;
      o += _s(isLanjut ? 'P' : '');
      o += `</td>
                                    <td class="main-text">
                                        [`;
      o += _s(h(row?.kode_pekerjaan));
      o += `] `;
      o += _s(h(row?.jenis_pekerjaan));
      o += `
                                    </td>
                                    <td style="text-align: center;">`;
      o += _s(target);
      o += `</td>
                                    <td style="text-align: center;">`;
      o += _s(waktu);
      o += `</td>
                                    <td style="text-align: center; font-weight: 700; color: ${akum > target ? '#ef4444' : '#fff'};">`;
      o += _s(akum);
      o += `</td>
                                    <td style="text-align: center;${akum > target ? ' font-weight:800; color:#ef4444;' : ''}">`;
      o += _s(selisih);
      o += `</td>
                                    <td>`;
      o += _s(_nl2br(h(row?.uraian_pekerjaan)));
      o += `</td>
                                    <td style="text-align: center;">
                                        `;
      if (isSelesai) {
        o += `
                                            <span class="badge-status-selesai">Selesai</span>
                                        `;
      } else {
        o += `
                                            <span class="badge-status-proses">Proses</span>
                                        `;
      }
      o += `
                                    </td>
                                    <td style="text-align: center; font-weight: 600;">`;
      o += _s(h(row?.teknisi ?? ''));
      o += `</td>
                                    <td class="aksi-kolom" style="text-align: center; white-space: nowrap;">
                                        <div class="aksi-wrap">
                                            <a href="/edit-workshop?id=`;
      o += _s(_int(row?.id_workshop));
      o += `"
                                               class="btn-aksi-ikon btn-aksi-edit"
                                               title="Edit Catatan Workshop">
                                                <i class="fa-solid fa-pen-to-square"></i>
                                            </a>
                                            <a href="/laporan-workshop?hapus=1&id=`;
      o += _s(_int(row?.id_workshop));
      o += `&bulan=`;
      o += _s(bulan);
      o += `&tahun=`;
      o += _s(tahun);
      o += `"
                                               class="btn-aksi-ikon btn-aksi-hapus"
                                               data-label="`;
      o += _s(h(labelPekerjaan));
      o += `"
                                               data-tanggal="`;
      o += _s(_date('d/m/Y',_strtotime(row?.tanggal)));
      o += `"
                                               onclick="return konfirmasiHapusWorkshop(this);"
                                               title="Hapus Catatan Workshop">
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
                                    <td colspan="13" style="text-align: center; padding: 30px;">
                                        Belum ada catatan pekerjaan workshop pada bulan `;
    o += _s(namaBulanAktif);
    o += ` `;
    o += _s(tahun);
    o += `.
                                    </td>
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


    <div class="modal-lap-ov" id="modalLap" aria-hidden="true">
      <div class="modal-lap-box">
        <h2 class="fi-judul"><i class="fa-solid fa-gears" style="color: var(--sky);"></i> Input Laporan Pekerjaan Workshop</h2>
        `;
  if (! _empty(galatInput)) {
    o += `<div style="background:rgba(239,68,68,.15);border:1px solid #ef4444;color:#fca5a5;padding:10px;border-radius:10px;margin-bottom:12px;font-size:13px;">`;
    o += _s(galatInput);
    o += `</div>`;
  }
  o += `
<form action="/laporan-workshop" method="POST" id="formWorkshop">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 18px;">
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Tanggal Pekerjaan</label>
                            <input type="date" name="tanggal" id="tanggal" class="form-control" value="`;
  o += _s(_date('Y-m-d'));
  o += `" required onchange="handleTanggalChange()">
                        </div>
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Status Pekerjaan</label>
                            <select name="status_pekerjaan" id="status_pekerjaan" class="form-control" required onchange="handleStatusChange()">
                                <option value="Baru">Baru</option>
                                <option value="Lanjutan">Lanjutan (Sambungan)</option>
                            </select>
                        </div>
                    </div>

                    <div id="wrapperLanjutan" style="display: none; margin-bottom: 18px; background: rgba(255,200,0, 0.08); border: 1px solid var(--card-border); padding: 15px; border-radius: 10px;">
                        <label style="display: block; font-size: 11px; font-weight: 650; color: var(--sky); margin-bottom: 5px;">Pilih Pekerjaan Lanjutan yang Belum Selesai pada Bulan Terpilih</label>
                        <select id="pilihLanjutan" class="form-control" onchange="isiOtomatisLanjutan()">
                            <option value="">-- Pilih Kode & Jenis Pekerjaan Bulan Ini --</option>
                        </select>
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 20px; margin-bottom: 18px;">
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Kode Pekerjaan</label>
                            <input type="text" name="kode_pekerjaan" id="kode_pekerjaan" class="form-control" placeholder="Contoh: S1" required>
                        </div>
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Judul / Jenis Pekerjaan</label>
                            <input type="text" name="jenis_pekerjaan" id="jenis_pekerjaan" class="form-control" list="listJenisKerja" autocomplete="off" placeholder="Pilih dari saran atau ketik bebas, mis: Perbaikan las tangki solar U/DA8731LH" required>
                        </div>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 18px;">
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Target Selesai (Total Jam)</label>
                            <input type="number" name="target_jam" id="target_jam" class="form-control" placeholder="24" required oninput="cekStatusOtomatisLive()">
                        </div>
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Jam Kerja Hari Ini (Progres)</label>
                            <input type="number" name="waktu_progres" id="waktu_progres" class="form-control" placeholder="8" required oninput="cekStatusOtomatisLive()">
                            <small id="infoAkumulasiLive" style="color: var(--sky); font-size: 10px;">*Otomatis berubah ke Selesai jika total jam mencapai target.</small>
                        </div>
                    </div>
                    <div style="margin-bottom: 18px;">
                        <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Uraian Pengerjaan Detail</label>
                        <div id="chipUraian" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:7px"><span style="font-size:11px;color:var(--text-muted);align-self:center">Pilihan cepat:</span></div>
                        <textarea name="uraian_pekerjaan" id="uraian_pekerjaan" class="form-control" rows="2" placeholder="Pilih chip di atas atau ketik bebas..." required></textarea>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 4px;">
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Status Target (Otomatis Sesuai Jam)</label>
                            <input type="text" id="status_otomatis_view" class="form-control" value="Otomatis (Proses / Selesai)" readonly style="background: rgba(15, 23, 42, 0.7); color: #FFC800; font-weight: 600;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Nama Teknisi</label>
                            <input type="text" name="teknisi" id="teknisi" class="form-control" placeholder="Nama teknisi" required>
                        </div>
                    </div>
                    <div class="fi-aksi">
<button type="submit" class="btn-action" style="padding:10px 18px"><i class="fa-solid fa-floppy-disk"></i> Simpan &amp; Tutup</button>
<button type="submit" name="lanjut" value="1" class="btn-action fi-hijau" style="padding:10px 18px"><i class="fa-solid fa-plus"></i> Simpan &amp; Tambah Lagi</button>
<button type="button" class="btn-action fi-abu" style="padding:10px 18px" id="btnBatalLap">Batal</button>
</div>
                </form>
      </div>
    </div>

    `;
  o += NOTIF_MODAL;
  o += `

    <script>
        // Konfirmasi hapus memakai modal MANTIS (sama seperti halaman lain)
        function konfirmasiHapusWorkshop(link) {
            const url     = link.getAttribute('href');
            const label   = link.getAttribute('data-label') || 'catatan ini';
            const tanggal = link.getAttribute('data-tanggal') || '';
            const pesan   = 'Apakah Anda yakin ingin menghapus catatan pekerjaan "' + label + '"' +
                            (tanggal ? ' tanggal ' + tanggal : '') +
                            '? Akumulasi jam pekerjaan ini akan dihitung ulang otomatis.';

            if (typeof window.tampilKonfirmasiMantis === 'function') {
                window.tampilKonfirmasiMantis(pesan, function () {
                    window.kirimAksiPost(url);
                }, {
                    judul: 'Konfirmasi Hapus Catatan Workshop',
                    tipe: 'danger'
                });
                return false;
            }
            // Cadangan jika modal MANTIS belum tersedia
            if (confirm(pesan)) window.kirimAksiPost(url);
            return false;
        }
    </script>

    <script>
let listPekerjaanAktif = [];
        let jamSebelumnyaTerpilih = 0;

        function handleTanggalChange() {
            let status = document.getElementById('status_pekerjaan').value;
            if (status === 'Lanjutan') {
                document.getElementById('kode_pekerjaan').value = '';
                document.getElementById('jenis_pekerjaan').value = '';
                document.getElementById('target_jam').value = '';
                jamSebelumnyaTerpilih = 0;
                fetchDataAktif();
            }
        }

        // ===== Pilihan cepat Uraian: menyusun kalimat baku dari chip; tetap bebas diketik =====
        (function () {
            const ALAT = [['mesin las', 'Mesin Las'], ['mesin bubut', 'Mesin Bubut'], ['mesin frais', 'Mesin Frais'], ['gerinda', 'Gerinda'], ['mesin bor', 'Mesin Bor'], ['blender (potong)', 'Potong / Blender']];
            const AKSI = [['pembongkaran', 'Pembongkaran'], ['perakitan', 'Perakitan'], ['pemasangan', 'Pemasangan']];
            const box = document.getElementById('chipUraian'), ta = document.getElementById('uraian_pekerjaan'); if (!box || !ta) return;
            const pilih = new Set(); let terakhirOtomatis = '';
            const gabung = a => a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' dan ' + a[a.length - 1];
            function susun() {
                const aksi = AKSI.filter(x => pilih.has(x[0])).map(x => x[0]), alat = ALAT.filter(x => pilih.has(x[0])).map(x => x[0]);
                if (!aksi.length && !alat.length) return '';
                return 'Proses ' + (aksi.length ? gabung(aksi) : 'pengerjaan') + (alat.length ? ' dengan ' + gabung(alat) : '');
            }
            [...AKSI, ...ALAT].forEach(([k, l]) => {
                const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.dataset.k = k;
                b.style.cssText = 'border:1px solid var(--card-border);background:rgba(255,200,0,.08);color:#FFD940;border-radius:99px;padding:4px 12px;font-size:12px;font-weight:600;cursor:pointer';
                b.addEventListener('click', () => {
                    const bebas = ta.value.trim() !== '' && ta.value !== terakhirOtomatis;
                    if (bebas) { ta.value = ta.value.replace(/[\\s,.]+$/, '') + ', ' + l.toLowerCase(); terakhirOtomatis = ''; return; }
                    pilih.has(k) ? pilih.delete(k) : pilih.add(k);
                    b.style.background = pilih.has(k) ? 'rgba(255,200,0,.35)' : 'rgba(255,200,0,.08)'; b.style.color = pilih.has(k) ? '#fff' : '#FFD940';
                    ta.value = terakhirOtomatis = susun();
                });
                box.appendChild(b);
            });
        })();
        function aturSaranJenis() {
            const j = document.getElementById('jenis_pekerjaan'), st = document.getElementById('status_pekerjaan').value;
            if (st === 'Lanjutan') j.removeAttribute('list'); else j.setAttribute('list', 'listJenisKerja');
        }
        function handleStatusChange() {
            aturSaranJenis();
            let status = document.getElementById('status_pekerjaan').value;
            let wrapper = document.getElementById('wrapperLanjutan');
            if (status === 'Lanjutan') {
                wrapper.style.display = 'block';
                fetchDataAktif();
            } else {
                wrapper.style.display = 'none';
                jamSebelumnyaTerpilih = 0;
                document.getElementById('kode_pekerjaan').value = '';
                document.getElementById('jenis_pekerjaan').value = '';
                document.getElementById('target_jam').value = '';
                cekStatusOtomatisLive();
            }
        }

        function fetchDataAktif() {
            let tgl = document.getElementById('tanggal').value;
            let select = document.getElementById('pilihLanjutan');
            select.innerHTML = '<option value="">Memuat daftar Kode S bulan ini...</option>';

            fetch('/laporan-workshop?get_aktif=1&tanggal=' + encodeURIComponent(tgl))
                .then(res => res.json())
                .then(data => {
                    listPekerjaanAktif = data;
                    if (data.length === 0) {
                        select.innerHTML = '<option value="">-- Tidak ada Kode S berstatus Proses pada bulan ini --</option>';
                    } else {
                        select.innerHTML = '<option value="">-- Pilih Kode & Jenis Pekerjaan Bulan Ini (' + data.length + ' tersedia) --</option>';
                        data.forEach(item => {
                            let opt = document.createElement('option');
                            opt.value = item.id_workshop;
                            opt.textContent = \`[\${item.kode_pekerjaan}] \${item.jenis_pekerjaan} (Akumulasi: \${item.akumulasi_jam}/\${item.target_jam} Jam)\`;
                            select.appendChild(opt);
                        });
                    }
                });
        }

        function isiOtomatisLanjutan() {
            let id = document.getElementById('pilihLanjutan').value;
            let selected = listPekerjaanAktif.find(x => x.id_workshop == id);
            if (selected) {
                document.getElementById('kode_pekerjaan').value = selected.kode_pekerjaan;
                document.getElementById('jenis_pekerjaan').value = selected.jenis_pekerjaan;
                document.getElementById('target_jam').value = selected.target_jam;
                jamSebelumnyaTerpilih = parseInt(selected.akumulasi_jam || 0);
                if (selected.teknisi) {
                    document.getElementById('teknisi').value = selected.teknisi;
                }
                cekStatusOtomatisLive();
            }
        }

        function cekStatusOtomatisLive() {
            let target = parseInt(document.getElementById('target_jam').value || 0);
            let progres = parseInt(document.getElementById('waktu_progres').value || 0);
            let total = jamSebelumnyaTerpilih + progres;
            let boxStatus = document.getElementById('status_otomatis_view');
            let info = document.getElementById('infoAkumulasiLive');

            if (target > 0) {
                if (total >= target) {
                    boxStatus.value = \`Selesai (\${total} / \${target} Jam)\`;
                    boxStatus.style.color = '#10b981';
                } else {
                    boxStatus.value = \`Proses (\${total} / \${target} Jam)\`;
                    boxStatus.style.color = '#fbbf24';
                }
                info.textContent = \`*Total akumulasi akan menjadi \${total} dari \${target} Jam.\`;
            }
        }

        (function () {
            const ov = document.getElementById('modalLap');
            function buka() { ov.classList.add('buka'); ov.setAttribute('aria-hidden', 'false'); const t = document.getElementById('kode_pekerjaan'); if (t) setTimeout(() => t.focus(), 50); }
            function tutup() { ov.classList.remove('buka'); ov.setAttribute('aria-hidden', 'true'); }
            document.getElementById('btnInputLap').addEventListener('click', buka);
            document.getElementById('btnBatalLap').addEventListener('click', tutup);
            ov.addEventListener('mousedown', e => { if (e.target === ov) tutup(); });
            document.addEventListener('keydown', e => { if (e.key === 'Escape') tutup(); });
            window.addEventListener('DOMContentLoaded', function () {
                const u = new URL(window.location.href);
                if (u.searchParams.get('msg') === 'tersimpan') {
                    if (window.tampilNotifMantis) tampilNotifMantis('Data berhasil disimpan', 'Catatan workshop tersimpan. Akumulasi jam dihitung otomatis.', 'success');
                    u.searchParams.delete('msg'); u.searchParams.delete('buka');
                    window.history.replaceState({}, '', u.toString());
                }
                if (`;
  o += _s(((_isset(_GET?.buka) && _GET?.buka === '1' && (_GET?.msg ?? '') === 'tersimpan') || _isset(_GET?.input)) ? 'true' : 'false');
  o += ` || `;
  o += _s(! _empty(galatInput) ? 'true' : 'false');
  o += `) buka();
            });
        })();
    </script>

    `;
  if (_isset(_GET?.msg) && _GET?.msg === 'dihapus') {
    o += `
    <script>
        window.addEventListener('DOMContentLoaded', function () {
            if (typeof window.tampilNotifMantis === 'function') {
                window.tampilNotifMantis('Berhasil', 'Catatan pekerjaan workshop berhasil dihapus dan akumulasi jam sudah dihitung ulang.', 'success');
            }
            // Bersihkan ?msg= dari alamat agar notifikasi tidak muncul lagi saat refresh
            if (window.history && window.history.replaceState) {
                const u = new URL(window.location.href);
                u.searchParams.delete('msg');
                window.history.replaceState({}, '', u.toString());
            }
        });
    </script>
    `;
  }
  o += `
<div id="tpOv" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;align-items:center;justify-content:center;padding:16px">
<div style="background:#fff;color:#1f2937;border-radius:18px;max-width:760px;width:100%;max-height:92vh;overflow:auto;padding:22px">
<h2 style="margin:0 0 4px;font-size:18px"><i class="fa-solid fa-paste" style="color:#a855f7"></i> Tempel Pesan Teknisi</h2>
<p style="margin:0 0 10px;font-size:13px;color:#64748b">Tempel catatan WhatsApp dari teknisi. Sistem membaca tanggal, kode, jenis, target, waktu, dan status otomatis. Akumulasi dihitung ulang dari data yang sudah ada.</p>
<textarea id="tpTeks" rows="9" style="width:100%;border:1px solid #cbd5e1;border-radius:10px;padding:10px;font:13px monospace" placeholder="*CATATAN PEKERJAAN WORKSHOP*&#10;Selasa, 22 Desember 2026&#10;1.(T22) pengerjaan ..."></textarea>
<div style="display:flex;gap:8px;margin:8px 0;flex-wrap:wrap;align-items:center"><input id="tpTek" placeholder="Nama teknisi (wajib)" style="flex:1;min-width:200px;border:1px solid #cbd5e1;border-radius:10px;padding:10px">
<button type="button" id="tpBaca" class="btn-action">Baca Pesan</button></div>
<div id="tpHasil" style="font-size:13px"></div>
<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button type="button" id="tpTutup" class="btn-action" style="background:#64748b">Tutup</button><button type="button" id="tpSimpan" class="btn-action" style="display:none;background:linear-gradient(135deg,#059669,#10b981)"><i class="fa-solid fa-floppy-disk"></i> Simpan Semua</button></div>
</div></div>
<script>(function(){
var ov=document.getElementById('tpOv'),$=function(i){return document.getElementById(i)};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function kirim(aksi){var fd=new FormData();fd.append('aksi',aksi);fd.append('pesan',$('tpTeks').value);fd.append('teknisi',$('tpTek').value);return fetch('/laporan-workshop',{method:'POST',body:fd}).then(function(r){return r.json()})}
$('btnTempel').onclick=function(){ov.style.display='flex'};
$('tpTutup').onclick=function(){ov.style.display='none'};
$('tpBaca').onclick=function(){
  $('tpHasil').innerHTML='Membaca...';
  kirim('tempel_pratinjau').then(function(d){
    var h='';(d.catatan||[]).forEach(function(c){h+='<div style="color:#b91c1c;margin:4px 0">'+esc(c)+'</div>'});
    if(d.tanggal)h+='<div style="margin:4px 0"><b>Tanggal:</b> '+esc(d.tanggal.split('-').reverse().join('/'))+'</div>';
    var siap=0;
    (d.items||[]).forEach(function(it){
      var bad=it.masalah.length>0,ada=it.ada;if(!bad&&!ada)siap++;
      h+='<div style="border:1px solid '+(bad?'#fca5a5':ada?'#fcd34d':'#86efac')+';border-radius:10px;padding:8px 10px;margin:6px 0"><b>['+esc(it.kode)+'] '+esc(it.jenis)+'</b> · '+esc(it.status||'?')
        +'<br>Target '+it.target+' jam · hari ini '+it.waktu+' jam<br><span style="color:#64748b">'+esc(it.uraian)+'</span>'
        +(bad?'<br><span style="color:#b91c1c">Perlu diperiksa: '+esc(it.masalah.join(', '))+' (baris ini dilewati)</span>':'')
        +(ada?'<br><span style="color:#b45309">Sudah ada di tanggal ini, dilewati.</span>':'')+'</div>'});
    $('tpHasil').innerHTML=h;$('tpSimpan').style.display=siap?'':'none';$('tpSimpan').textContent='Simpan '+siap+' pekerjaan';
  }).catch(function(){$('tpHasil').innerHTML='<span style="color:#b91c1c">Gagal membaca. Coba lagi.</span>'});
};
$('tpSimpan').onclick=function(){
  if(!$('tpTek').value.trim()){alert('Isi nama teknisi dulu.');return}
  $('tpSimpan').disabled=true;
  kirim('tempel_simpan').then(function(d){
    if(!d.ok){alert(d.pesan);$('tpSimpan').disabled=false;return}
    location.href='/laporan-workshop?bulan='+d.bulan+'&tahun='+d.tahun+'&msg=tersimpan';
  }).catch(function(){alert('Gagal menyimpan.');$('tpSimpan').disabled=false});
};
})();</script>
</body>`;

  return o;
}
