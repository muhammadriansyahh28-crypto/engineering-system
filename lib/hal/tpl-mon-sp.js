// HASIL TERJEMAHAN OTOMATIS dari monitoring-sparepart.php (baris 215-734) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, jsHex, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplMonSp(V) {
  let { _GET = {}, namaPabrik, sesi, sidebarHtml, filterLine, daftarPabrik, allSpMesin, jmlDataLama, listSparepart, qCari, listCocok, semua, perHal, totBaris, totHal, hal, listTampil, qsPg, cntTotal, cntH2, cntH7, cntAman, prPerKode, judulArea, kodeBarangDariSp } = V;
  let o = '';
  o += `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Monitoring Sparepart - MANTIS</title>
    <link rel="stylesheet" href="/assets/vendor/inter/inter.css">
    <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
    <link rel="stylesheet" href="/assets/css/style.css?v=20261129d">
    <link rel="stylesheet" href="/assets/css/mantis-tema.css?v=20261129d">
    <style>
        .sp-tabs { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 20px; }
        .sp-tab {
            padding: 9px 16px; border-radius: 10px; font-size: 13px; font-weight: 600;
            text-decoration: none; color: #94a3b8; background: rgba(16, 23, 38, 0.8);
            border: 1px solid var(--card-border); transition: all 0.15s ease;
            display: inline-flex; align-items: center; gap: 7px;
        }
        .sp-tab:hover { color: #fff; border-color: var(--sky); }
        .sp-tab.active { background: linear-gradient(135deg, #FFC800, #B38600); color: #fff; border-color: transparent; }

        .sp-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px; margin-bottom: 22px; }
        .sp-card {
            background: rgba(16, 23, 38, 0.8); border: 1px solid var(--card-border);
            border-radius: 14px; padding: 18px 20px;
        }
        .sp-card-label { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 6px; }
        .sp-card-val { font-size: 26px; font-weight: 700; color: #fff; }

        .badge-h2 {
            background: rgba(239, 68, 68, 0.18); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.45);
            padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; gap: 5px;
        }
        .badge-h7 {
            background: rgba(245, 158, 11, 0.18); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.45);
            padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; gap: 5px;
        }
        .badge-aman {
            background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.35);
            padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; display: inline-flex; align-items: center; gap: 5px;
        }
        .progress-track { width: 100%; height: 7px; background: rgba(148, 163, 184, 0.18); border-radius: 99px; overflow: hidden; margin-top: 6px; }
        .progress-fill { height: 100%; border-radius: 99px; }

        .sp-modal-ov {
            position: fixed; inset: 0; background: rgba(5, 10, 20, 0.78); backdrop-filter: blur(6px);
            display: none; align-items: center; justify-content: center; z-index: 9999; padding: 16px;
        }
        .sp-modal-ov.active { display: flex; }
        .sp-modal-box {
            width: 100%; max-width: 500px; background: linear-gradient(180deg, #131c31 0%, #0b1120 100%);
            border: 1px solid rgba(255,200,0, 0.32); border-radius: 16px; padding: 24px; color: #f8fafc;
        }
        .table-sp { width: 100%; border-collapse: collapse; font-size: 13px; }
        .table-sp th, .table-sp td { padding: 12px 13px; border-bottom: 1px solid var(--card-border); text-align: left; }
        .table-sp th { color: var(--sky); background: rgba(11, 15, 25, 0.65); font-weight: 700; }

        .info-unit-kosong { font-size: 11px; color: #fbbf24; margin-top: 5px; display: none; }
        .pr-chip { display: inline-block; padding: 3px 9px; border-radius: 6px; font-size: 10.5px; font-weight: 700; white-space: nowrap; }
        .pr-biru { background: rgba(255,200,0,.15); color: #FFD940; border: 1px solid rgba(255,200,0,.35); }
        .pr-merah { background: rgba(239,68,68,.15); color: #fca5a5; border: 1px solid rgba(239,68,68,.4); }
        .pr-abu { background: rgba(148,163,184,.12); color: #94a3b8; border: 1px solid rgba(148,163,184,.3); }
    </style>
</head>
<body>
    `;
  o += await sidebarHtml();
  o += `
    <div class="main-content">
        <header>
            <h1>Monitoring Umur Sparepart — `;
  o += _s(h(judulArea));
  o += `</h1>
            `;
  o += htmlHeaderUser(sesi);
  o += `
        </header>

        <div class="content-body">
            `;
  if (jmlDataLama > 0) {
    o += `
            <!-- INFO DATA LAMA (masih memakai daftar mesin Riwayat Kerusakan) -->
            <div style="background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.4); border-radius: 12px; padding: 12px 16px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; font-size: 12.5px; color: #fde68a;">
                <div>
                    <i class="fa-solid fa-circle-info"></i>
                    Ada <strong>`;
    o += _s(jmlDataLama);
    o += ` data sparepart lama</strong> yang masih memakai daftar mesin dari Riwayat Kerusakan Mesin, sehingga tidak ditampilkan di sini.
                </div>
                <button type="button" onclick="konfirmasiHapusDataLama()" style="background: rgba(245, 158, 11, 0.2); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.5); border-radius: 8px; padding: 6px 12px; font-size: 12px; font-weight: 600; cursor: pointer;">
                    <i class="fa-solid fa-trash"></i> Hapus Data Lama
                </button>
            </div>
            `;
  }
  o += `

            <!-- TAB NAVIGASI 3 PABRIK -->
            <div class="sp-bar" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 18px;">
                <div class="sp-tabs" style="margin-bottom: 0;">
                    <a href="/monitoring-sparepart" class="sp-tab `;
  o += _s(filterLine === '' ? 'active' : '');
  o += `"><i class="fa-solid fa-layer-group"></i> Semua Pabrik</a>
                    <a href="/monitoring-sparepart?line=LINE+1" class="sp-tab `;
  o += _s(filterLine === 'LINE 1' ? 'active' : '');
  o += `"><i class="fa-solid fa-industry"></i> Line 1</a>
                    <a href="/monitoring-sparepart?line=LINE+2" class="sp-tab `;
  o += _s(filterLine === 'LINE 2' ? 'active' : '');
  o += `"><i class="fa-solid fa-industry"></i> Line 2</a>
                    <a href="/monitoring-sparepart?line=PABRIK+MORTAR" class="sp-tab `;
  o += _s(filterLine === 'PABRIK MORTAR' ? 'active' : '');
  o += `"><i class="fa-solid fa-trowel-bricks"></i> Pabrik Mortar</a>
                </div>
                <a href="/monitoring-sparepart?export=xls`;
  o += _s(filterLine !== '' ? '&line=' + encodeURIComponent(filterLine) : '');
  o += `" class="btn-action" style="text-decoration:none;background:linear-gradient(135deg,#10b981,#059669)"><i class="fa-solid fa-file-excel"></i> Excel `;
  o += _s(filterLine === '' ? 'Semua Pabrik' : h(namaPabrik(filterLine)));
  o += `</a>
                <button type="button" onclick="bukaModalTambahSp()" class="btn-action" style="cursor: pointer;">
                    <i class="fa-solid fa-plus"></i> Tambah Sparepart Mesin
                </button>
            </div>

            <!-- KARTU RINGKASAN PERINGATAN -->
            <div class="sp-stats">
                <div class="sp-card">
                    <div class="sp-card-label">Total Sparepart Terpantau</div>
                    <div class="sp-card-val">`;
  o += _s(cntTotal);
  o += ` Item</div>
                </div>
                <div class="sp-card" style="border-color: rgba(239, 68, 68, 0.4);">
                    <div class="sp-card-label" style="color: #f87171;"><i class="fa-solid fa-bell"></i> Peringatan 2 (H-2 / Habis Umur)</div>
                    <div class="sp-card-val" style="color: #ef4444;">`;
  o += _s(cntH2);
  o += ` Item</div>
                </div>
                <div class="sp-card" style="border-color: rgba(245, 158, 11, 0.4);">
                    <div class="sp-card-label" style="color: #fbbf24;"><i class="fa-solid fa-triangle-exclamation"></i> Peringatan 1 (H-7 / Seminggu)</div>
                    <div class="sp-card-val" style="color: #f59e0b;">`;
  o += _s(cntH7);
  o += ` Item</div>
                </div>
                <div class="sp-card" style="border-color: rgba(16, 185, 129, 0.35);">
                    <div class="sp-card-label" style="color: #34d399;"><i class="fa-solid fa-shield-check"></i> Kondisi Aman (&gt; 7 Hari)</div>
                    <div class="sp-card-val" style="color: #10b981;">`;
  o += _s(cntAman);
  o += ` Item</div>
                </div>
            </div>

            <!-- TABEL DAFTAR MESIN & UMUR SPAREPART -->
            <div class="panel">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; flex-wrap: wrap; gap: 10px;">
                    <h2 style="font-size: 16px; color: #fff; margin: 0;"><i class="fa-solid fa-gears" style="color: var(--sky);"></i> Daftar Masa Pakai Sparepart Per Mesin</h2>
                    <input type="text" id="cariSpInput" class="form-control" style="width: 240px;" placeholder="🔍 Cari mesin / sparepart..." onkeyup="cariSpServer(event)" value="`;
  o += _s(h(_GET?.q ?? ''));
  o += `">
                </div>

                <div style="overflow-x: auto;">
                    <table class="table-sp" id="tabelMonitoringSp" data-paginasi="mati">
                        <thead>
                            <tr>
                                <th>No</th>
                                <th>Pabrik / Line</th>
                                <th>Unit Mesin</th>
                                <th>Nama Sparepart</th>
                                <th>Tgl Pasang</th>
                                <th>Umur Max</th>
                                <th>Batas Expired</th>
                                <th style="width: 185px;">Sisa Umur &amp; Status</th>
                                <th style="min-width: 170px;">Permintaan Barang (PR)</th>
                                <th style="text-align: center;">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            `;
  if (_count(listSparepart) > 0) {
    o += `
                                `;
    var no = (hal - 1) * perHal + 1;
    for (const sp of _vals(listTampil)) {
      var sisa = _int(sp?.sisa_hari);
      var umurMax = Math.max(1,_int(sp?.umur_max_hari));
      var terpakai = Math.max(0,umurMax - Math.max(0,sisa));
      var persen = Math.min(100,_round((terpakai / umurMax) * 100));
      var barColor, teksSisa, badgeHtml;
      if (sisa <= 2) { barColor = '#ef4444'; teksSisa = (sisa < 0) ? 'Lewat ' + Math.abs(sisa) + ' Hari!' : (sisa === 0 ? 'Habis Hari Ini!' : 'Sisa ' + sisa + ' Hari (H-2)'); badgeHtml = '<span class="badge-h2"><i class="fa-solid fa-bell"></i> Peringatan 2: ' + teksSisa + '</span>'; }
      else if (sisa <= 7) { barColor = '#f59e0b'; badgeHtml = '<span class="badge-h7"><i class="fa-solid fa-triangle-exclamation"></i> Peringatan 1: Sisa ' + sisa + ' Hari</span>'; }
      else { barColor = '#10b981'; badgeHtml = '<span class="badge-aman"><i class="fa-solid fa-circle-check"></i> Aman (Sisa ' + sisa + ' Hari)</span>'; }
      o += `
                                <tr>
                                    <td>`;
      o += _s(no ++);
      o += `</td>
                                    <td><span style="padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; background: rgba(255,200,0,0.15); color: #FFD940;">`;
      o += _s(h(sp?.lokasi_line));
      o += `</span></td>
                                    <td style="font-weight: 700; color: #fff;">`;
      o += _s(h(sp?.nama_unit));
      o += `</td>
                                    <td>
                                        <div style="font-weight: 600; color: #e2e8f0;">`;
      o += _s(h(sp?.nama_sparepart));
      o += `</div>
                                        `;
      if (! _empty(sp?.spesifikasi) && sp?.spesifikasi !== '-') {
        o += `
                                            <div style="font-size: 11px; color: var(--text-muted);">`;
        o += _s(h(sp?.spesifikasi));
        o += `</div>
                                        `;
      }
      o += `
                                    </td>
                                    <td>`;
      o += _s(_date('d/m/Y',_strtotime(sp?.tanggal_pasang)));
      o += `</td>
                                    <td><strong>`;
      o += _s(umurMax);
      o += `</strong> Hari</td>
                                    <td>`;
      o += _s(_date('d/m/Y',_strtotime(sp?.tanggal_expired)));
      o += `</td>
                                    <td>
                                        `;
      o += _s(badgeHtml);
      o += `
                                        <div class="progress-track">
                                            <div class="progress-fill" style="width: `;
      o += _s(persen);
      o += `%; background: `;
      o += _s(barColor);
      o += `;"></div>
                                        </div>
                                    </td>
                                    <td>
                                        `;
      var kd = kodeBarangDariSp(sp?.spesifikasi ?? '');
      var riw = kd !== '' ? (prPerKode?.[kd] ?? []) : [];
      if (kd === '') {
        o += `
                                            <span style="color: var(--text-muted); font-size: 11px;" title="Isi kode barang (SP.xxxxx) pada kolom Spesifikasi agar tersambung ke PR">— tanpa kode</span>
                                        `;
      } else if (_empty(riw)) {
        o += `
                                            <span class="pr-chip `;
        o += _s(sisa <= 7 ? 'pr-merah' : 'pr-abu');
        o += `" title="`;
        o += _s(h(kd));
        o += `"><i class="fa-solid `;
        o += _s(sisa <= 7 ? 'fa-circle-exclamation' : 'fa-minus');
        o += `"></i> Belum pernah diminta</span>
                                        `;
      } else {
        var t = riw?.[0];
        var sudahBaru = _strtotime(t?.tanggal) >= _strtotime(sp?.tanggal_pasang);
        var tip = _implode('\n',_map((x) => _date('d/m/Y',_strtotime(x?.tanggal)) + ' · ' + _rtrim(_rtrim(nf(_float(x?.qty),2,',',''),'0'),',') + ' ' + x?.satuan + ' · ' + x?.jenis + ' · ' + x?.proyek,_slice(riw,0,6)));
        o += `
                                            <span class="pr-chip `;
        o += _s(sudahBaru ? 'pr-biru' : 'pr-abu');
        o += `" title="`;
        o += _s(h(tip));
        o += `"><i class="fa-solid fa-cart-flatbed"></i> `;
        o += _s(sudahBaru ? 'Sudah diminta' : 'Terakhir diminta');
        o += ` `;
        o += _s(_date('d/m',_strtotime(t?.tanggal)));
        o += `</span>
                                            <div style="font-size: 10.5px; color: var(--text-muted); margin-top: 3px;">`;
        o += _s(_rtrim(_rtrim(nf(_float(t?.qty),2,',',''),'0'),','));
        o += ` `;
        o += _s(h(t?.satuan));
        o += ` · `;
        o += _s(t?.jenis === 'BELI' ? 'Beli' : 'Kirim');
        o += ` · `;
        o += _s(_count(riw));
        o += `× tercatat</div>
                                        `;
      }
      o += `
                                    </td>
                                    <td style="text-align: center; white-space: nowrap;">
                                        <button type="button" onclick='bukaModalGantiSp(`;
      o += _s(_int(sp?.id_sparepart));
      o += `, `;
      o += _s(js(sp?.nama_unit + ' - ' + sp?.nama_sparepart));
      o += `)'
                                            style="background: rgba(16, 185, 129, 0.18); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.4); border-radius: 6px; padding: 5px 9px; font-size: 11px; font-weight: 600; cursor: pointer;" title="Reset Umur karena Sparepart Sudah Diganti Baru">
                                            <i class="fa-solid fa-rotate"></i> Ganti Baru
                                        </button>
                                        <button type="button" onclick='bukaModalEditSp(`;
      o += _s(jsHex(sp));
      o += `)'
                                            style="background: rgba(255,200,0, 0.18); color: var(--sky); border: 1px solid rgba(255,200,0, 0.35); border-radius: 6px; padding: 5px 8px; font-size: 11px; cursor: pointer;" title="Edit Data">
                                            <i class="fa-solid fa-pen"></i>
                                        </button>
                                        <button type="button" onclick='konfirmasiHapusSp(`;
      o += _s(_int(sp?.id_sparepart));
      o += `, `;
      o += _s(jsHex(sp?.nama_sparepart));
      o += `)'
                                            style="background: rgba(239, 68, 68, 0.18); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.35); border-radius: 6px; padding: 5px 8px; font-size: 11px; cursor: pointer;" title="Hapus">
                                            <i class="fa-solid fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                                `;
    }
    o += `
                            `;
  } else {
    o += `
                                <tr><td colspan="10" style="text-align: center; padding: 28px; color: var(--text-muted);">Belum ada data monitoring sparepart pada area ini. Klik <strong>+ Tambah Sparepart Mesin</strong> untuk mulai memantau.</td></tr>
                            `;
  }
  o += `
                        </tbody>
                    </table>
                </div>
                `;
  if (!semua && totHal > 1) {
    o += `
                <div class="mantis-pager no-print">
                    <span>Halaman <b>`;
    o += _s(hal);
    o += `</b> dari <b>`;
    o += _s(totHal);
    o += `</b> · <b>`;
    o += _s(totBaris);
    o += `</b> sparepart</span>
                    <span class="mantis-pager-aksi">
                        `;
    if (hal > 1) {
      o += `<a class="btn-pg" href="/monitoring-sparepart?`;
      o += _s(qsPg);
      o += `&hal=`;
      o += _s(hal - 1);
      o += `">‹ Sebelumnya</a>`;
    } else {
      o += `<span class="btn-pg off">‹ Sebelumnya</span>`;
    }
    o += `
                        `;
    for (let i = Math.max(1,hal - 2); i <= Math.min(totHal,hal + 2); i ++) {
      o += `<a class="btn-pg `;
      o += _s(i === hal ? 'on' : '');
      o += `" href="/monitoring-sparepart?`;
      o += _s(qsPg);
      o += `&hal=`;
      o += _s(i);
      o += `">`;
      o += _s(i);
      o += `</a>`;
    }
    o += `
                        `;
    if (hal < totHal) {
      o += `<a class="btn-pg" href="/monitoring-sparepart?`;
      o += _s(qsPg);
      o += `&hal=`;
      o += _s(hal + 1);
      o += `">Berikutnya ›</a>`;
    } else {
      o += `<span class="btn-pg off">Berikutnya ›</span>`;
    }
    o += `
                    </span>
                </div>
                `;
  }
  o += `
            </div>
        </div>
    </div>

    <!-- MODAL TAMBAH SPAREPART MESIN -->
    <div id="modalTambahSp" class="sp-modal-ov">
        <div class="sp-modal-box">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 1px solid rgba(148,163,184,0.2); padding-bottom: 10px;">
                <h3 style="margin: 0; font-size: 16px; color: #fff;"><i class="fa-solid fa-plus-circle" style="color: var(--sky);"></i> Tambah Pemantauan Sparepart</h3>
                <button type="button" onclick="tutupModalSp('modalTambahSp')" style="background: none; border: none; color: #94a3b8; font-size: 18px; cursor: pointer;"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <form method="POST">
                <input type="hidden" name="aksi_tambah_sp" value="1">
                <div style="margin-bottom: 12px;">
                    <label style="display: block; font-size: 11.5px; color: var(--sky); font-weight: 600; margin-bottom: 5px;">Pilih Pabrik (Line) *</label>
                    <select name="lokasi_line" id="addLineSp" class="form-control" required onchange="isiDropdownUnit('add')">
                        `;
  for (const p of _vals(daftarPabrik)) {
    o += `
                            <option value="`;
    o += _s(p);
    o += `" `;
    o += _s((filterLine === p) ? 'selected' : '');
    o += `>`;
    o += _s(p);
    o += `</option>
                        `;
  }
  o += `
                    </select>
                </div>
                <div style="margin-bottom: 12px;">
                    <label style="display: block; font-size: 11.5px; color: #cbd5e1; font-weight: 600; margin-bottom: 5px;">Pilih Unit Mesin *</label>
                    <select name="id_sp_mesin" id="addMesinSp" class="form-control" required onchange="cekUnitBaru('add')"></select>
                    <div class="info-unit-kosong" id="addInfoKosong"><i class="fa-solid fa-circle-info"></i> Belum ada unit mesin di line ini. Ketik nama unit mesin baru di bawah.</div>
                    <div id="addBoxUnitBaru" style="display: none; margin-top: 8px;">
                        <input type="text" name="nama_unit_baru" id="addUnitBaru" class="form-control" placeholder="Ketik nama unit mesin baru, contoh: AUTOCLAVE NO 01" style="text-transform: uppercase;">
                    </div>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
                    <div>
                        <label style="display: block; font-size: 11.5px; color: #cbd5e1; font-weight: 600; margin-bottom: 5px;">Nama Sparepart *</label>
                        <input type="text" name="nama_sparepart" class="form-control" placeholder="Contoh: V-Belt / Bearing 6309" required>
                    </div>
                    <div>
                        <label style="display: block; font-size: 11.5px; color: #cbd5e1; font-weight: 600; margin-bottom: 5px;">Spesifikasi / Kode</label>
                        <input type="text" name="spesifikasi" class="form-control" placeholder="Opsional">
                    </div>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px;">
                    <div>
                        <label style="display: block; font-size: 11.5px; color: #cbd5e1; font-weight: 600; margin-bottom: 5px;">Tanggal Pasang *</label>
                        <input type="date" name="tanggal_pasang" class="form-control" value="`;
  o += _s(_date('Y-m-d'));
  o += `" required>
                    </div>
                    <div>
                        <label style="display: block; font-size: 11.5px; color: #fbbf24; font-weight: 600; margin-bottom: 5px;">Umur Max Pemakaian (Hari) *</label>
                        <input type="number" name="umur_max_hari" class="form-control" min="1" placeholder="Contoh: 90" required>
                    </div>
                </div>
                <div style="margin-bottom: 18px;">
                    <label style="display: block; font-size: 11.5px; color: #cbd5e1; font-weight: 600; margin-bottom: 5px;">Catatan</label>
                    <input type="text" name="catatan" class="form-control" placeholder="Keterangan tambahan (opsional)">
                </div>
                <div style="display: flex; justify-content: flex-end; gap: 10px;">
                    <button type="button" onclick="tutupModalSp('modalTambahSp')" style="padding: 9px 15px; border-radius: 8px; background: #334155; color: #cbd5e1; border: none; cursor: pointer;">Batal</button>
                    <button type="submit" class="btn-action" style="cursor: pointer;"><i class="fa-solid fa-floppy-disk"></i> Simpan</button>
                </div>
            </form>
        </div>
    </div>

    <!-- MODAL EDIT SPAREPART -->
    <div id="modalEditSp" class="sp-modal-ov">
        <div class="sp-modal-box">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 1px solid rgba(148,163,184,0.2); padding-bottom: 10px;">
                <h3 style="margin: 0; font-size: 16px; color: #fbbf24;"><i class="fa-solid fa-pen-to-square"></i> Edit Data Sparepart</h3>
                <button type="button" onclick="tutupModalSp('modalEditSp')" style="background: none; border: none; color: #94a3b8; font-size: 18px; cursor: pointer;"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <form method="POST">
                <input type="hidden" name="aksi_edit_sp" value="1">
                <input type="hidden" name="id_sparepart" id="editIdSp">
                <div style="margin-bottom: 12px;">
                    <label style="display: block; font-size: 11.5px; color: var(--sky); font-weight: 600; margin-bottom: 5px;">Pilih Pabrik (Line) *</label>
                    <select name="lokasi_line" id="editLineSp" class="form-control" required onchange="isiDropdownUnit('edit')">
                        `;
  for (const p of _vals(daftarPabrik)) {
    o += `
                            <option value="`;
    o += _s(p);
    o += `">`;
    o += _s(p);
    o += `</option>
                        `;
  }
  o += `
                    </select>
                </div>
                <div style="margin-bottom: 12px;">
                    <label style="display: block; font-size: 11.5px; color: #cbd5e1; font-weight: 600; margin-bottom: 5px;">Pilih Unit Mesin *</label>
                    <select name="id_sp_mesin" id="editMesinSp" class="form-control" required onchange="cekUnitBaru('edit')"></select>
                    <div class="info-unit-kosong" id="editInfoKosong"><i class="fa-solid fa-circle-info"></i> Belum ada unit mesin di line ini. Ketik nama unit mesin baru di bawah.</div>
                    <div id="editBoxUnitBaru" style="display: none; margin-top: 8px;">
                        <input type="text" name="nama_unit_baru" id="editUnitBaru" class="form-control" placeholder="Ketik nama unit mesin baru" style="text-transform: uppercase;">
                    </div>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
                    <div>
                        <label style="display: block; font-size: 11.5px; color: #cbd5e1; font-weight: 600; margin-bottom: 5px;">Nama Sparepart *</label>
                        <input type="text" name="nama_sparepart" id="editNamaSp" class="form-control" required>
                    </div>
                    <div>
                        <label style="display: block; font-size: 11.5px; color: #cbd5e1; font-weight: 600; margin-bottom: 5px;">Spesifikasi / Kode</label>
                        <input type="text" name="spesifikasi" id="editSpekSp" class="form-control">
                    </div>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px;">
                    <div>
                        <label style="display: block; font-size: 11.5px; color: #cbd5e1; font-weight: 600; margin-bottom: 5px;">Tanggal Pasang *</label>
                        <input type="date" name="tanggal_pasang" id="editTglPasangSp" class="form-control" required>
                    </div>
                    <div>
                        <label style="display: block; font-size: 11.5px; color: #fbbf24; font-weight: 600; margin-bottom: 5px;">Umur Max Pemakaian (Hari) *</label>
                        <input type="number" name="umur_max_hari" id="editUmurSp" class="form-control" min="1" required>
                    </div>
                </div>
                <div style="margin-bottom: 18px;">
                    <label style="display: block; font-size: 11.5px; color: #cbd5e1; font-weight: 600; margin-bottom: 5px;">Catatan</label>
                    <input type="text" name="catatan" id="editCatatanSp" class="form-control">
                </div>
                <div style="display: flex; justify-content: flex-end; gap: 10px;">
                    <button type="button" onclick="tutupModalSp('modalEditSp')" style="padding: 9px 15px; border-radius: 8px; background: #334155; color: #cbd5e1; border: none; cursor: pointer;">Batal</button>
                    <button type="submit" class="btn-action" style="cursor: pointer;"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button>
                </div>
            </form>
        </div>
    </div>

    <!-- MODAL GANTI BARU / RESET UMUR -->
    <div id="modalGantiSp" class="sp-modal-ov">
        <div class="sp-modal-box" style="max-width: 420px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; border-bottom: 1px solid rgba(148,163,184,0.2); padding-bottom: 10px;">
                <h3 style="margin: 0; font-size: 15.5px; color: #34d399;"><i class="fa-solid fa-rotate"></i> Reset / Ganti Baru Sparepart</h3>
                <button type="button" onclick="tutupModalSp('modalGantiSp')" style="background: none; border: none; color: #94a3b8; font-size: 18px; cursor: pointer;"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <form method="POST">
                <input type="hidden" name="aksi_ganti_baru" value="1">
                <input type="hidden" name="id_sparepart" id="gantiIdSp">
                <p style="font-size: 12.5px; color: #cbd5e1; margin-bottom: 14px;">
                    Konfirmasi penggantian baru untuk komponen:<br><strong id="gantiLabelSp" style="color: #fff;"></strong>
                </p>
                <div style="margin-bottom: 18px;">
                    <label style="display: block; font-size: 11.5px; color: var(--sky); font-weight: 600; margin-bottom: 5px;">Tanggal Pasang Komponen Baru *</label>
                    <input type="date" name="tanggal_ganti_baru" class="form-control" value="`;
  o += _s(_date('Y-m-d'));
  o += `" required>
                </div>
                <div style="display: flex; justify-content: flex-end; gap: 10px;">
                    <button type="button" onclick="tutupModalSp('modalGantiSp')" style="padding: 9px 15px; border-radius: 8px; background: #334155; color: #cbd5e1; border: none; cursor: pointer;">Batal</button>
                    <button type="submit" class="btn-action" style="background: linear-gradient(135deg, #10b981, #059669); cursor: pointer;"><i class="fa-solid fa-check"></i> Konfirmasi Ganti Baru</button>
                </div>
            </form>
        </div>
    </div>

    <form id="formHapusSpGlobal" method="POST" style="display: none;">
        <input type="hidden" name="aksi_hapus_sp" value="1">
        <input type="hidden" name="id_sparepart" id="hapusIdSpInput">
    </form>

    <form id="formHapusDataLama" method="POST" style="display: none;">
        <input type="hidden" name="aksi_hapus_data_lama" value="1">
    </form>

    <script>
        // Daftar unit mesin KHUSUS monitoring sparepart (terpisah dari Riwayat Kerusakan Mesin)
        const SP_MESIN = `;
  o += _s(jsHex(allSpMesin));
  o += `;

        // Isi dropdown "Pilih Unit Mesin" sesuai line yang dipilih
        function isiDropdownUnit(prefix, idTerpilih = '') {
            const line = document.getElementById(prefix + 'LineSp').value.toUpperCase();
            const sel  = document.getElementById(prefix + 'MesinSp');
            const daftar = SP_MESIN.filter(m => (m.lokasi_line || '').toUpperCase() === line);

            sel.innerHTML = '';
            const optKosong = document.createElement('option');
            optKosong.value = '';
            optKosong.textContent = daftar.length ? '-- Pilih Unit Mesin --' : '-- Belum ada unit mesin --';
            sel.appendChild(optKosong);

            daftar.forEach(m => {
                const o = document.createElement('option');
                o.value = m.id_sp_mesin;
                o.textContent = m.nama_unit;
                sel.appendChild(o);
            });

            const optBaru = document.createElement('option');
            optBaru.value = '__BARU__';
            optBaru.textContent = '+ Tambah Unit Mesin Baru...';
            sel.appendChild(optBaru);

            if (idTerpilih && daftar.some(m => String(m.id_sp_mesin) === String(idTerpilih))) {
                sel.value = String(idTerpilih);
            } else if (!daftar.length) {
                sel.value = '__BARU__';
            } else {
                sel.value = '';
            }

            document.getElementById(prefix + 'InfoKosong').style.display = daftar.length ? 'none' : 'block';
            cekUnitBaru(prefix);
        }

        // Tampilkan kolom ketik nama unit baru jika memilih "+ Tambah Unit Mesin Baru"
        function cekUnitBaru(prefix) {
            const pilih = document.getElementById(prefix + 'MesinSp').value;
            const box   = document.getElementById(prefix + 'BoxUnitBaru');
            const inp   = document.getElementById(prefix + 'UnitBaru');
            if (pilih === '__BARU__') {
                box.style.display = 'block';
                inp.required = true;
            } else {
                box.style.display = 'none';
                inp.required = false;
                inp.value = '';
            }
        }

        function bukaModalTambahSp() {
            isiDropdownUnit('add');
            document.getElementById('modalTambahSp').classList.add('active');
        }
        function tutupModalSp(id) {
            document.getElementById(id).classList.remove('active');
        }
        function bukaModalGantiSp(id, label) {
            document.getElementById('gantiIdSp').value = id;
            document.getElementById('gantiLabelSp').textContent = label;
            document.getElementById('modalGantiSp').classList.add('active');
        }
        function bukaModalEditSp(sp) {
            document.getElementById('editIdSp').value = sp.id_sparepart;
            document.getElementById('editLineSp').value = sp.lokasi_line;
            isiDropdownUnit('edit', sp.id_sp_mesin);
            document.getElementById('editNamaSp').value = sp.nama_sparepart;
            document.getElementById('editSpekSp').value = sp.spesifikasi || '';
            document.getElementById('editTglPasangSp').value = sp.tanggal_pasang;
            document.getElementById('editUmurSp').value = sp.umur_max_hari;
            document.getElementById('editCatatanSp').value = sp.catatan || '';
            document.getElementById('modalEditSp').classList.add('active');
        }
        let tCari;
        function cariSpServer(ev) {
            clearTimeout(tCari);
            const kirim = () => { const u = new URL(location.href), v = document.getElementById('cariSpInput').value.trim(); v ? u.searchParams.set('q', v) : u.searchParams.delete('q'); u.searchParams.delete('hal'); location.href = u.toString(); };
            if (ev.key === 'Enter') return kirim();
            tCari = setTimeout(kirim, 700);
        }
        function filterTabelSp() {
            const q = document.getElementById('cariSpInput').value.toLowerCase();
            const rows = document.getElementById('tabelMonitoringSp').getElementsByTagName('tbody')[0].getElementsByTagName('tr');
            for (let i = 0; i < rows.length; i++) {
                rows[i].style.display = rows[i].innerText.toLowerCase().indexOf(q) > -1 ? '' : 'none';
            }
        }
        function konfirmasiHapusSp(id, nama) {
            const jalankan = function() {
                document.getElementById('hapusIdSpInput').value = id;
                document.getElementById('formHapusSpGlobal').submit();
            };
            const pesan = 'Apakah Anda yakin ingin menghapus data monitoring sparepart "' + nama + '"?';
            if (typeof window.tampilKonfirmasiMantis === 'function') {
                window.tampilKonfirmasiMantis(pesan, jalankan);
            } else if (confirm(pesan)) {
                jalankan();
            }
        }
        function konfirmasiHapusDataLama() {
            const jalankan = function() { document.getElementById('formHapusDataLama').submit(); };
            const pesan = 'Hapus semua data sparepart lama yang masih memakai daftar mesin Riwayat Kerusakan? Data yang dihapus tidak bisa dikembalikan.';
            if (typeof window.tampilKonfirmasiMantis === 'function') {
                window.tampilKonfirmasiMantis(pesan, jalankan, { judul: 'Hapus Data Lama', tipe: 'danger' });
            } else if (confirm(pesan)) {
                jalankan();
            }
        }
        // Jika dibuka dari klik mesin di 3D (?q=nama mesin), langsung saring tabel
        document.addEventListener('DOMContentLoaded', function () {
            const i = document.getElementById('cariSpInput'); if (i.value) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
        });
    </script>

    `;
  o += NOTIF_MODAL;
  o += `
    `;
  if (_isset(_GET?.msg)) {
    var mapMsg = {'added': 'Data monitoring sparepart berhasil ditambahkan!','updated': 'Data monitoring sparepart berhasil diperbarui!','replaced': 'Siklus pemakaian sparepart baru berhasil dimulai!','deleted': 'Data monitoring sparepart berhasil dihapus!','lama_dihapus': 'Data sparepart lama berhasil dihapus!'};
    if (_isset(mapMsg?.[_GET?.msg])) {
      o += `
    <script>
        window.addEventListener('DOMContentLoaded', function() {
            if (typeof window.tampilNotifMantis === 'function') {
                window.tampilNotifMantis('Berhasil', `;
      o += _s(js(mapMsg?.[_GET?.msg]));
      o += `, 'success');
            }
        });
    </script>
    `;
    }
  }
  o += `
</body>`;

  return o;
}
