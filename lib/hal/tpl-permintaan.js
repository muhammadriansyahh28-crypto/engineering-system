// HASIL TERJEMAHAN OTOMATIS dari permintaan-barang.php (baris 182-777) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplPermintaan(V) {
  let { sesi, sidebarHtml, mode, tabelAda, pesan, infoBulan, unggahTerakhir, arrBulan, bulan, tahun, jenis, cari, qsFilter, jmlPrBulan, jmlBrgBulan, jmlPr, jmlKirim, jmlBeli, totalBaris, baris, spanTgl, spanPr, jmlHal, halKe, qsHal, fQty, daftarIdPr } = V;
  let o = '';
  o += `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>`;
  o += _s(mode === 'rekapan' ? 'Rekapan Permintaan &amp; Beli Barang' : 'Unggah &amp; Gabungkan PDF');
  o += ` - MANTIS</title>
    <link rel="stylesheet" href="/assets/vendor/inter/inter.css">
    <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
    <link rel="stylesheet" href="/assets/css/style.css?v=20261129d">
    <link rel="stylesheet" href="/assets/css/mantis-tema.css?v=20261129d">
    <style>
        .btn-pg { display: inline-block; min-width: 32px; text-align: center; padding: 6px 11px; border-radius: 8px; border: 1px solid var(--card-border); background: rgba(255,200,0,.08); color: #FFD940; font-size: 12px; font-weight: 700; text-decoration: none; }
        .btn-pg.on { background: linear-gradient(135deg,#FFC800,#B38600); color: #fff; border-color: transparent; } .btn-pg.off { opacity: .4; }
        .pr-kartu { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-bottom: 18px; }
        .pr-k { background: rgba(16, 23, 38, 0.8); border: 1px solid var(--card-border); border-radius: 14px; padding: 15px 18px; }
        .pr-k .lbl { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; }
        .pr-k .val { font-size: 24px; font-weight: 800; color: #fff; margin-top: 4px; }
        .pr-filter { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end; justify-content: space-between; }
        .pr-filter form { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end; margin: 0; }
        .pr-filter label { display: block; font-size: 11px; font-weight: 650; color: var(--sky); margin-bottom: 4px; }
        .unggah { display: block; border: 2px dashed rgba(255,200,0, 0.35); border-radius: 14px; padding: 22px; text-align: center; background: rgba(255,200,0, 0.05); cursor: pointer; transition: .2s; }
        .unggah:hover, .unggah.seret { border-color: #FFC800; background: rgba(255,200,0, 0.1); }
        .unggah i.besar { font-size: 34px; color: #FFC800; display: block; }
        .unggah b { display: block; color: #fff; font-size: 15px; margin: 8px 0 4px; }
        .unggah span { font-size: 12.5px; color: var(--text-muted); }
        .proses-baca { display: none; margin-top: 14px; font-size: 13px; color: #FFD940; }
        .proses-baca .batang { height: 6px; border-radius: 9px; background: rgba(148, 163, 184, 0.2); margin-top: 8px; overflow: hidden; }
        .proses-baca .batang i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #FFC800, #FFC800); transition: width .2s; }
        #panelPratinjau { display: none; margin-top: 18px; }
        .tabel-pr { width: 100%; border-collapse: collapse; font-size: 12.5px; }
        .tabel-pr th { background: rgba(11, 15, 25, 0.75); color: var(--sky); padding: 9px 8px; border: 1px solid var(--card-border); text-align: center; white-space: nowrap; }
        .tabel-pr td { padding: 7px 8px; border: 1px solid var(--card-border); color: #e2e8f0; vertical-align: middle; }
        .tabel-pr td.c { text-align: center; }
        .tabel-pr td.nama { color: #fff; font-weight: 600; }
        .tabel-pr input.mini { width: 100%; min-width: 140px; background: rgba(11, 15, 25, 0.6); border: 1px solid var(--card-border); color: #fff; border-radius: 6px; padding: 5px 7px; font-size: 12px; font-family: inherit; }
        .tabel-pr tr.sudah-ada td { opacity: 0.45; }
        .cek { font-weight: 800; color: #FFC800; }
        .lencana { display: inline-block; padding: 2px 8px; border-radius: 5px; font-size: 10.5px; font-weight: 700; }
        .l-baru { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.4); }
        .l-ada { background: rgba(148, 163, 184, 0.15); color: #94a3b8; border: 1px solid rgba(148, 163, 184, 0.4); }
        .l-kirim { background: rgba(255,200,0, 0.15); color: #FFD940; border: 1px solid rgba(255,200,0, 0.4); }
        .l-beli { background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.4); }
        .aksi-pr { display: inline-flex; gap: 5px; }
        .aksi-pr a, .aksi-pr button { width: 28px; height: 28px; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; cursor: pointer; text-decoration: none; }
        .a-edit { background: rgba(245, 158, 11, 0.16); border: 1px solid rgba(245, 158, 11, 0.35); color: #f59e0b; }
        .a-hapus { background: rgba(239, 68, 68, 0.16); border: 1px solid rgba(239, 68, 68, 0.35); color: #ef4444; }
        .modal-pr-ov { position: fixed; inset: 0; background: rgba(2, 6, 23, 0.72); display: none; align-items: center; justify-content: center; z-index: 2000; padding: 16px; }
        .modal-pr-box { background: #101726; border: 1px solid rgba(255,200,0, 0.35); border-radius: 16px; width: 100%; max-width: 520px; padding: 22px; }
        .modal-pr-box h3 { margin: 0 0 4px; color: #fff; font-size: 16px; }
        .modal-pr-box label { display: block; font-size: 11.5px; font-weight: 650; color: var(--text-muted); margin: 12px 0 5px; }
        .ringkas-pratinjau { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; justify-content: space-between; margin-bottom: 12px; }
        .info-rekap { display: flex; gap: 14px; align-items: flex-start; padding: 14px 18px; margin-bottom: 18px; border-radius: 14px; background: rgba(255,200,0, 0.08); border: 1px solid rgba(255,200,0, 0.3); color: #e2e8f0; font-size: 13.5px; line-height: 1.55; }
        .info-rekap > i { font-size: 22px; color: #FFC800; margin-top: 2px; }
        .info-rekap b { color: #fff; }
        .info-rekap .sub-info { font-size: 12px; color: var(--text-muted); margin-top: 4px; }
        .tab-pr { display: flex; gap: 8px; margin-bottom: 16px; border-bottom: 1px solid var(--card-border); padding-bottom: 12px; flex-wrap: wrap; }
        .tab-pr button { background: rgba(148, 163, 184, 0.1); border: 1px solid var(--card-border); color: var(--text-muted); padding: 9px 16px; border-radius: 10px; font-weight: 600; cursor: pointer; font-family: inherit; font-size: 13px; }
        .tab-pr button.aktif { background: linear-gradient(135deg, #FFC800, #B38600); color: #fff; border-color: transparent; }
        .btn-abu { background: rgba(148, 163, 184, 0.15) !important; border: 1px solid var(--card-border) !important; }
        .baris-gabung { display: flex; gap: 14px; align-items: flex-end; flex-wrap: wrap; margin-top: 14px; }
        .cek-langsung { display: flex; gap: 8px; align-items: center; font-size: 13px; color: #e2e8f0; cursor: pointer; padding-bottom: 10px; }
        .atur-gabung { display: inline-flex; gap: 4px; }
        .atur-gabung button { width: 28px; height: 28px; border-radius: 6px; border: 1px solid var(--card-border); background: rgba(255,200,0, 0.12); color: #FFD940; cursor: pointer; }
        .atur-gabung button.hps { background: rgba(239, 68, 68, 0.14); color: #ef4444; border-color: rgba(239, 68, 68, 0.35); }
        .atur-gabung button:disabled { opacity: .35; cursor: default; }
        html.tema-terang .info-rekap { background: #f0f9ff !important; border-color: #FFE88A !important; color: #1e293b !important; }
        html.tema-terang .info-rekap b { color: #0f172a !important; }
        html.tema-terang .cek-langsung { color: #1e293b !important; }
        @media screen and (max-width: 720px) { .pr-kartu { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        html.tema-terang .pr-k, html.tema-terang .modal-pr-box { background: #fff !important; }
        html.tema-terang .pr-k .val, html.tema-terang .unggah b, html.tema-terang .modal-pr-box h3, html.tema-terang .tabel-pr td.nama { color: #0f172a !important; }
        html.tema-terang .tabel-pr th { background: #FFFBEA !important; color: #8A6800 !important; border-color: #E8EAF0 !important; }
        html.tema-terang .tabel-pr td { color: #1e293b !important; border-color: #e5eef7 !important; }
        html.tema-terang .tabel-pr input.mini { background: #f8fbfe !important; color: #0f172a !important; border-color: #cfdeee !important; }
        html.tema-terang .cek { color: #B38600 !important; }
    </style>
</head>
<body>
    `;
  o += await sidebarHtml();
  o += `
    <div class="main-content">
        <header>
            <div>
                <h1 style="margin: 0;">`;
  o += _s(mode === 'rekapan' ? 'Rekapan Permintaan &amp; Beli Barang' : 'Unggah &amp; Gabungkan PDF');
  o += `</h1>
                <span style="font-size: 12px; color: var(--text-muted);">`;
  o += _s(mode === 'rekapan' ? 'Hasil rekap dari PDF Permintaan Barang Accurate yang sudah diunggah' : 'Gabungkan PDF, periksa hasil bacaan, lalu simpan — datanya masuk ke Rekapan Permintaan &amp; Beli Barang');
  o += `</span>
            </div>
            `;
  o += htmlHeaderUser(sesi);
  o += `
        </header>

        <div class="content-body">
            `;
  if (! tabelAda) {
    o += `
                <div class="panel" style="border-color: rgba(245,158,11,0.45); color: #fde68a;">
                    <i class="fa-solid fa-circle-info"></i> Tabel Permintaan Barang belum ada. Jalankan file
                    <strong>update_database_permintaan_barang.sql</strong> di phpMyAdmin terlebih dahulu.
                </div>
            `;
  } else {
    o += `

            `;
    if (pesan) {
      o += `
                <div class="panel" style="border-color: rgba(16,185,129,0.45); color: #34d399; padding: 12px 18px; margin-bottom: 16px;"><i class="fa-solid fa-circle-check"></i> `;
      o += _s(h(pesan));
      o += `</div>
            `;
    }
    o += `

            `;
    if (mode === 'unggah') {
      o += `
            <!-- ===== INFO REKAP BULAN INI ===== -->
            <div class="info-rekap">
                <i class="fa-solid fa-calendar-check"></i>
                <div>
                    `;
      if (infoBulan?.awal) {
        o += `
                        Rekap <b>`;
        o += _s(arrBulan?.[bulan] + ' ' + tahun);
        o += `</b> sudah berisi PR tanggal
                        <b>`;
        o += _s(_date('d/m/Y',_strtotime(infoBulan?.awal)));
        o += `</b> s/d <b>`;
        o += _s(_date('d/m/Y',_strtotime(infoBulan?.akhir)));
        o += `</b>.
                        Unggahan berikutnya cukup PDF mulai tanggal <b>`;
        o += _s(_date('d/m/Y',_strtotime(infoBulan?.akhir + ' +1 day')));
        o += `</b> — PR yang sudah ada otomatis dilewati.
                    `;
      } else {
        o += `
                        Rekap <b>`;
        o += _s(arrBulan?.[bulan] + ' ' + tahun);
        o += `</b> masih kosong.
                    `;
      }
      o += `
                    <div class="sub-info">Input boleh kapan saja (tiap beberapa hari). Setiap PR otomatis masuk ke bulan sesuai <b>tanggal PR</b>-nya, bukan tanggal saat diunggah.
                    `;
      if (unggahTerakhir) {
        o += ` · Unggahan terakhir: `;
        o += _s(_date('d/m/Y H:i',_strtotime(unggahTerakhir?.created_at)));
        o += ` WITA`;
        o += _s(unggahTerakhir?.diinput_oleh ? ' oleh ' + h(unggahTerakhir?.diinput_oleh) : '');
      }
      o += `</div>
                </div>
            </div>

            <!-- ===== UNGGAH PDF ACCURATE / GABUNGKAN PDF ===== -->
            <div class="panel" style="margin-bottom: 18px;">
                <div class="tab-pr">
                    <button type="button" class="aktif" data-tab="tabUnggah"><i class="fa-solid fa-file-import"></i> Unggah PDF</button>
                    <button type="button" data-tab="tabGabung"><i class="fa-solid fa-object-group"></i> Gabungkan PDF</button>
                </div>
                <div id="tabUnggah">
                <h2 style="font-size: 15px; color: #fff; margin: 0 0 12px;"><i class="fa-solid fa-file-import" style="color: var(--sky);"></i> Unggah PDF Permintaan Barang dari Accurate</h2>
                <label class="unggah" id="zonaUnggah">
                    <input type="file" id="filePdf" accept="application/pdf" multiple style="display: none;">
                    <i class="fa-solid fa-file-pdf besar"></i>
                    <b>Klik atau seret file PDF ke sini</b>
                    <span>Boleh PDF gabungan (banyak halaman) atau beberapa file sekaligus — "Permintaan Barang" &amp; "Permintaan Beli Barang"</span>
                </label>
                <div class="proses-baca" id="prosesBaca"><span id="teksProses">Membaca PDF...</span><div class="batang"><i id="batangProses"></i></div></div>

                <div id="panelPratinjau">
                    <div class="ringkas-pratinjau">
                        <div id="ringkasPratinjau" style="font-size: 13px; color: var(--text-muted);"></div>
                        <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
                            <input type="text" id="userSemua" class="form-control" placeholder="Isi kolom USER untuk semua baris..." style="width: 260px;">
                            <button type="button" class="btn-action" id="tombolIsiUser" style="background: rgba(255,200,0,0.15); border: 1px solid var(--card-border);"><i class="fa-solid fa-fill-drip"></i> Terapkan</button>
                        </div>
                    </div>
                    <div style="overflow-x: auto;">
                        <table class="tabel-pr" id="tabelPratinjau">
                            <thead><tr><th>Status</th><th>Tanggal</th><th>Jenis</th><th>No. PR</th><th>No</th><th>Kode</th><th>Nama Barang</th><th>Qty</th><th>Satuan</th><th style="min-width: 230px;">Proyek (bisa diubah)</th><th>USER</th></tr></thead>
                            <tbody></tbody>
                        </table>
                    </div>
                    <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 14px; flex-wrap: wrap;">
                        <button type="button" class="btn-action" id="tombolBatal" style="background: rgba(148,163,184,0.15); border: 1px solid var(--card-border);"><i class="fa-solid fa-xmark"></i> Batal</button>
                        <button type="button" class="btn-action" id="tombolSimpan"><i class="fa-solid fa-floppy-disk"></i> Simpan ke Rekap</button>
                    </div>
                </div>
                </div>

                <!-- ===== TAB GABUNGKAN PDF ===== -->
                <div id="tabGabung" style="display: none;">
                    <h2 style="font-size: 15px; color: #fff; margin: 0 0 6px;"><i class="fa-solid fa-object-group" style="color: var(--sky);"></i> Gabungkan Beberapa PDF Menjadi 1 File</h2>
                    <p style="font-size: 12.5px; color: var(--text-muted); margin: 0 0 12px;">Pilih PDF dari Accurate, atur urutannya, lalu gabungkan. Semua diproses di komputer ini — file tidak dikirim ke mana pun.</p>
                    <label class="unggah" id="zonaGabung">
                        <input type="file" id="fileGabung" accept="application/pdf" multiple style="display: none;">
                        <i class="fa-solid fa-copy besar"></i>
                        <b>Klik atau seret beberapa file PDF ke sini</b>
                        <span>Bisa ditambah berkali-kali — urutan bisa diatur sebelum digabung</span>
                    </label>
                    <div id="panelGabung" style="display: none; margin-top: 16px;">
                        <div class="ringkas-pratinjau">
                            <div id="ringkasGabung" style="font-size: 13px; color: var(--text-muted);"></div>
                            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                                <button type="button" class="btn-action btn-abu" id="urutTanggal"><i class="fa-solid fa-arrow-down-1-9"></i> Urutkan Tanggal &amp; No. PR</button>
                                <button type="button" class="btn-action btn-abu" id="urutNama"><i class="fa-solid fa-arrow-down-a-z"></i> Urutkan Nama File</button>
                                <button type="button" class="btn-action btn-abu" id="kosongkanGabung"><i class="fa-solid fa-trash-can"></i> Kosongkan</button>
                            </div>
                        </div>
                        <div style="overflow-x: auto;">
                            <table class="tabel-pr" id="tabelGabung" data-paginasi="mati">
                                <thead><tr><th>Urutan</th><th>Nama File</th><th>No. PR</th><th>Jenis</th><th>Tanggal PR</th><th>Halaman</th><th>Atur</th></tr></thead>
                                <tbody></tbody>
                            </table>
                        </div>
                        <div class="baris-gabung">
                            <div style="flex: 1; min-width: 240px;">
                                <label style="display:block; font-size: 11px; font-weight: 650; color: var(--sky); margin-bottom: 4px;">Nama file hasil gabungan</label>
                                <input type="text" id="namaGabung" class="form-control" value="Gabungan_PR.pdf">
                            </div>
                            <div style="display:flex;flex-direction:column;gap:4px;font-size:13px">
                                <label class="cek-langsung" style="margin:0"><input type="radio" name="tujuanGabung" value="unggah" checked> <b>Unggah</b> — hasil gabungan langsung masuk ke Unggah PDF (dibaca untuk rekap)</label>
                                <label class="cek-langsung" style="margin:0"><input type="radio" name="tujuanGabung" value="unduh"> <b>Download</b> — hasil gabungan otomatis terunduh ke komputer</label>
                            </div>
                            <button type="button" class="btn-action" id="tombolGabung"><i class="fa-solid fa-object-group"></i> Gabungkan PDF</button>
                        </div>
                    </div>
                </div>
            </div>

            `;
    }
    
    o += `
            `;
    if (mode === 'rekapan') {
      o += `
            <!-- ===== RINGKASAN ===== -->
            <div class="pr-kartu">
                <div class="pr-k"><div class="lbl">Dokumen PR</div><div class="val">`;
      o += _s(jmlPr);
      o += `</div></div>
                <div class="pr-k"><div class="lbl" style="color:#FFD940;">Kirim Barang (Gudang)</div><div class="val" style="color:#FFC800;">`;
      o += _s(jmlKirim);
      o += `</div></div>
                <div class="pr-k"><div class="lbl" style="color:#fbbf24;">Beli Barang</div><div class="val" style="color:#fbbf24;">`;
      o += _s(jmlBeli);
      o += `</div></div>
                <div class="pr-k"><div class="lbl">Total Baris Barang</div><div class="val">`;
      o += _s(totalBaris);
      o += `</div></div>
            </div>

            <!-- ===== FILTER & EKSPOR ===== -->
            <div class="panel pr-filter" style="margin-bottom: 18px;">
                <form method="GET">
                    <input type="hidden" name="tab" value="rekapan">
                    <div><label>Bulan</label><select name="bulan" class="form-control">`;
      for (const [k, n] of _entries(arrBulan)) {
        o += `<option value="`;
        o += _s(k);
        o += `" `;
        o += _s(String(k) === bulan ? 'selected' : '');
        o += `>`;
        o += _s(n);
        o += `</option>`;
      }
      o += `</select></div>
                    <div><label>Tahun</label><select name="tahun" class="form-control">`;
      for (let y = _int(_date('Y')); y >= 2024; y --) {
        o += `<option value="`;
        o += _s(y);
        o += `" `;
        o += _s(String(y) === String(tahun) ? 'selected' : '');
        o += `>`;
        o += _s(y);
        o += `</option>`;
      }
      o += `</select></div>
                    <div><label>Jenis</label><select name="jenis" class="form-control"><option value="">Kirim &amp; Beli</option><option value="KIRIM" `;
      o += _s(jenis === 'KIRIM' ? 'selected' : '');
      o += `>Kirim Barang</option><option value="BELI" `;
      o += _s(jenis === 'BELI' ? 'selected' : '');
      o += `>Beli Barang</option></select></div>
                    <div><label>Cari (kode, barang, proyek, No. PR)</label><input type="text" name="cari" class="form-control" value="`;
      o += _s(h(cari));
      o += `" placeholder="contoh: SP.00290 / GENSET"></div>
                    <button type="submit" class="btn-action"><i class="fa-solid fa-filter"></i> Tampilkan</button>
                </form>
                <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                    <a href="/cetak-permintaan-barang?`;
      o += _s(qsFilter);
      o += `" target="_blank" class="btn-action" style="background: linear-gradient(135deg, #172033, #8A6800); border-bottom: 3px solid #f7d030;"><i class="fa-solid fa-print"></i> Cetak / PDF</a>
                    <a href="/permintaan-barang?`;
      o += _s(qsFilter);
      o += `&export=excel" class="btn-action" style="background: linear-gradient(135deg, #059669, #10b981);"><i class="fa-solid fa-file-excel"></i> Ekspor Excel</a>
                    `;
      if (jmlPrBulan > 0) {
        o += `
                    <button type="button" class="btn-action" style="background: linear-gradient(135deg, #b91c1c, #ef4444);" onclick="bukaHapusBulan()">
                        <i class="fa-solid fa-calendar-xmark"></i> Hapus 1 Bulan</button>
                    `;
      }
      o += `
                </div>
            </div>

            <!-- ===== TABEL REKAP (sama seperti format Excel) ===== -->
            <div class="panel">
                <h2 style="font-size: 15px; color: #fff; margin: 0 0 12px;"><i class="fa-solid fa-table-list" style="color: var(--sky);"></i> Data Permintaan Kirim &amp; Beli Barang — `;
      o += _s(arrBulan?.[bulan] + ' ' + tahun);
      o += `</h2>
                <div style="overflow-x: auto;">
                    <table class="tabel-pr" data-paginasi="mati">
                        <thead><tr><th>Tanggal</th><th>Beli<br>Barang</th><th>Kirim<br>Barang</th><th>No</th><th>Nama Barang</th><th>Kode</th><th>Qty</th><th>Satuan</th><th>Proyek</th><th>No. Permintaan Barang</th><th>USER</th><th>Aksi</th></tr></thead>
                        <tbody>
                        `;
      if (_empty(baris)) {
        o += `
                            <tr><td colspan="12" class="c" style="padding: 28px; color: var(--text-muted);">Belum ada data pada bulan ini. Unggah PDF dari Accurate di atas.</td></tr>
                        `;
      }
      o += `
                        `;
      var tglSebelum = null;
      var prSebelum = null;
      for (const r of _vals(baris)) {
        var prBaru = r?.id_pr !== prSebelum;
        o += `
                            <tr>
                                `;
        if (r?.tanggal !== tglSebelum) {
          var tglSebelum = r?.tanggal;
          o += `
                                    <td class="c" rowspan="`;
          o += _s(spanTgl?.[r?.tanggal]);
          o += `">`;
          o += _s(_date('d/m/Y',_strtotime(r?.tanggal)));
          o += `</td>
                                `;
        }
        o += `
                                `;
        if (prBaru) {
          o += `
                                    <td class="c cek" rowspan="`;
          o += _s(spanPr?.[r?.id_pr]);
          o += `">`;
          o += _s(r?.jenis === 'BELI' ? 'V' : '');
          o += `</td>
                                    <td class="c cek" rowspan="`;
          o += _s(spanPr?.[r?.id_pr]);
          o += `">`;
          o += _s(r?.jenis === 'KIRIM' ? 'V' : '');
          o += `</td>
                                `;
        }
        o += `
                                <td class="c">`;
        o += _s(_int(r?.urut));
        o += `</td>
                                <td class="nama">`;
        o += _s(h(r?.nama_barang));
        o += `</td>
                                <td class="c">`;
        o += _s(h(r?.kode_barang));
        o += `</td>
                                <td class="c">`;
        o += _s(fQty(r?.qty));
        o += `</td>
                                <td class="c">`;
        o += _s(h(r?.satuan));
        o += `</td>
                                <td>`;
        o += _s(h(r?.proyek));
        o += `</td>
                                `;
        if (prBaru) {
          var prSebelum = r?.id_pr;
          o += `
                                    <td class="c" rowspan="`;
          o += _s(spanPr?.[r?.id_pr]);
          o += `">
                                        <b>`;
          o += _s(h(r?.no_pr));
          o += `</b><br>
                                        <span class="lencana `;
          o += _s(r?.jenis === 'BELI' ? 'l-beli' : 'l-kirim');
          o += `">`;
          o += _s(r?.jenis === 'BELI' ? 'BELI' : 'KIRIM');
          o += `</span>
                                    </td>
                                `;
        }
        o += `
                                <td>`;
        o += _s(h(r?.user_peminta));
        o += `</td>
                                <td class="c">
                                    <span class="aksi-pr">
                                        <button type="button" class="a-edit" title="Ubah proyek / user / qty"
                                            data-item='`;
        o += _s(h(JSON.stringify({id: r?.id_item, nama: r?.nama_barang, proyek: r?.proyek, user: r?.user_peminta, qty: _float(r?.qty), satuan: r?.satuan})));
        o += `'
                                            onclick="bukaEdit(this)"><i class="fa-solid fa-pen"></i></button>
                                        `;
        if (prBaru) {
          o += `
                                        <a href="/permintaan-barang?`;
          o += _s(qsFilter);
          o += `&hapus=1&id=`;
          o += _s(_int(r?.id_pr));
          o += `" class="a-hapus" title="Hapus PR ini"
                                           onclick="return confirm('Hapus dokumen `;
          o += _s(h(r?.no_pr));
          o += ` beserta semua barangnya dari rekap?');"><i class="fa-solid fa-trash"></i></a>
                                        `;
        }
        o += `
                                    </span>
                                </td>
                            </tr>
                        `;
      }
      o += `
                        </tbody>
                    </table>
                </div>
                `;
      if (jmlHal > 1) {
        o += `
                <div class="mantis-pager no-print">
                    <span>Halaman <b>`;
        o += _s(halKe);
        o += `</b> dari <b>`;
        o += _s(jmlHal);
        o += `</b> · <b>`;
        o += _s(_count(daftarIdPr));
        o += `</b> dokumen PR</span>
                    <span class="mantis-pager-aksi">
                        `;
        if (halKe > 1) {
          o += `<a class="btn-pg" href="/permintaan-barang?`;
          o += _s(qsHal);
          o += `&hal=`;
          o += _s(halKe - 1);
          o += `">‹ Sebelumnya</a>`;
        } else {
          o += `<span class="btn-pg off">‹ Sebelumnya</span>`;
        }
        o += `
                        `;
        for (let i = Math.max(1,halKe - 2); i <= Math.min(jmlHal,halKe + 2); i ++) {
          o += `<a class="btn-pg `;
          o += _s(i === halKe ? 'on' : '');
          o += `" href="/permintaan-barang?`;
          o += _s(qsHal);
          o += `&hal=`;
          o += _s(i);
          o += `">`;
          o += _s(i);
          o += `</a>`;
        }
        o += `
                        `;
        if (halKe < jmlHal) {
          o += `<a class="btn-pg" href="/permintaan-barang?`;
          o += _s(qsHal);
          o += `&hal=`;
          o += _s(halKe + 1);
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
            `;
    }
    
    o += `
            `;
  }
  o += `
        </div>
    </div>

    <!-- ===== MODAL UBAH BARIS ===== -->
    <div class="modal-pr-ov" id="modalEdit">
        <form method="POST" class="modal-pr-box">
            <h3><i class="fa-solid fa-pen" style="color:#f59e0b;"></i> Ubah Data Barang</h3>
            <div id="editNama" style="font-size: 12.5px; color: var(--text-muted);"></div>
            <input type="hidden" name="aksi_edit_item" value="1">
            <input type="hidden" name="id_item" id="editId">
            <label>Proyek</label><input type="text" name="proyek" id="editProyek" class="form-control">
            <label>USER</label><input type="text" name="user_peminta" id="editUser" class="form-control">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <div><label>Qty</label><input type="text" name="qty" id="editQty" class="form-control"></div>
                <div><label>Satuan</label><input type="text" name="satuan" id="editSatuan" class="form-control"></div>
            </div>
            <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px;">
                <button type="button" class="btn-action" onclick="tutupEdit()" style="background: rgba(148,163,184,0.15); border: 1px solid var(--card-border);">Batal</button>
                <button type="submit" class="btn-action"><i class="fa-solid fa-floppy-disk"></i> Simpan</button>
            </div>
        </form>
    </div>

    `;
  o += NOTIF_MODAL;
  o += `
    <script src="/assets/vendor/pdfjs/pdf.min.js"></script>
    <script src="/assets/vendor/pdf-lib/pdf-lib.min.js"></script>
    <script src="/assets/js/pr-accurate.js?v=20261129d"></script>
    <script>
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/vendor/pdfjs/pdf.worker.min.js';
    const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const fmtTgl = iso => iso ? iso.split('-').reverse().join('/') : '-';
    let hasilBaca = [];

    // ---------- Ubah baris ----------
    function bukaEdit(btn) {
        const d = JSON.parse(btn.dataset.item);
        document.getElementById('editId').value = d.id;
        document.getElementById('editNama').textContent = d.nama;
        document.getElementById('editProyek').value = d.proyek || '';
        document.getElementById('editUser').value = d.user || '';
        document.getElementById('editQty').value = d.qty;
        document.getElementById('editSatuan').value = d.satuan || '';
        document.getElementById('modalEdit').style.display = 'flex';
    }
    function tutupEdit() { document.getElementById('modalEdit').style.display = 'none'; }

    // ---------- Unggah & baca PDF ----------
    const zona = document.getElementById('zonaUnggah'), input = document.getElementById('filePdf');
    if (zona) {
        ['dragover', 'dragenter'].forEach(ev => zona.addEventListener(ev, e => { e.preventDefault(); zona.classList.add('seret'); }));
        ['dragleave', 'drop'].forEach(ev => zona.addEventListener(ev, e => { e.preventDefault(); zona.classList.remove('seret'); }));
        zona.addEventListener('drop', e => { if (e.dataTransfer.files.length) baca([...e.dataTransfer.files]); });
        input.addEventListener('change', () => { if (input.files.length) baca([...input.files]); });
    }

    async function baca(files) {
        files = files.filter(f => /\\.pdf$/i.test(f.name) || f.type === 'application/pdf');
        if (!files.length) return;
        const kotak = document.getElementById('prosesBaca'), teks = document.getElementById('teksProses'), batang = document.getElementById('batangProses');
        kotak.style.display = 'block';
        hasilBaca = [];
        try {
            for (let i = 0; i < files.length; i++) {
                const dok = await PRAccurate.bacaPdf(files[i], (p, n, nama) => {
                    teks.textContent = \`Membaca \${nama} — halaman \${p} dari \${n} (file \${i + 1}/\${files.length})\`;
                    batang.style.width = Math.round(((i + p / n) / files.length) * 100) + '%';
                });
                hasilBaca.push(...dok);
            }
        } catch (e) {
            kotak.style.display = 'none';
            alert('PDF tidak bisa dibaca: ' + e.message);
            return;
        }
        // Gabungkan PR yang sama dari beberapa file
        const unik = {}; hasilBaca.forEach(d => { if (!unik[d.no_pr]) unik[d.no_pr] = d; });
        hasilBaca = Object.values(unik).sort((a, b) => (a.tanggal + a.no_pr).localeCompare(b.tanggal + b.no_pr));
        teks.textContent = 'Memeriksa PR yang sudah pernah disimpan...';
        let ada = [];
        try {
            const r = await fetch('/api-permintaan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ aksi: 'cek', nomor: hasilBaca.map(d => d.no_pr) }) });
            ada = (await r.json()).ada || [];
        } catch (e) {}
        hasilBaca.forEach(d => d.sudahAda = ada.includes(d.no_pr));
        kotak.style.display = 'none';
        tampilPratinjau();
    }

    const NAMA_BULAN = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    // PR baru dikelompokkan ke bulan sesuai TANGGAL PR (bukan tanggal unggah)
    function hitungPerBulan() {
        const per = {};
        hasilBaca.filter(d => !d.sudahAda && d.tanggal).forEach(d => { const k = d.tanggal.slice(0, 7); per[k] = (per[k] || 0) + 1; });
        return per;
    }
    function ringkasPerBulan() {
        const per = hitungPerBulan(), kunci = Object.keys(per).sort();
        if (!kunci.length) return '';
        return '<div style="margin-top:6px"><i class="fa-solid fa-calendar-days" style="color:#FFC800"></i> Akan masuk ke rekap: ' +
            kunci.map(k => { const [y, m] = k.split('-'); return \`<b>\${NAMA_BULAN[+m]} \${y}</b> (\${per[k]} PR)\`; }).join(', ') + '</div>';
    }

    function tampilPratinjau() {
        const tb = document.querySelector('#tabelPratinjau tbody');
        let html = '', jmlBarang = 0, jmlBaru = 0;
        hasilBaca.forEach((d, di) => {
            if (!d.sudahAda) jmlBaru++;
            d.barang.forEach((b, bi) => {
                jmlBarang++;
                html += \`<tr class="\${d.sudahAda ? 'sudah-ada' : ''}">\`;
                if (bi === 0) {
                    const rs = d.barang.length;
                    html += \`<td class="c" rowspan="\${rs}">\${d.sudahAda ? '<span class="lencana l-ada">Sudah ada</span>' : '<span class="lencana l-baru">Baru</span>'}</td>\`
                          + \`<td class="c" rowspan="\${rs}">\${fmtTgl(d.tanggal)}</td>\`
                          + \`<td class="c" rowspan="\${rs}"><span class="lencana \${d.jenis === 'BELI' ? 'l-beli' : 'l-kirim'}">\${d.jenis}</span></td>\`
                          + \`<td class="c" rowspan="\${rs}"><b>\${esc(d.no_pr)}</b></td>\`;
                }
                html += \`<td class="c">\${bi + 1}</td><td class="c">\${esc(b.kode)}</td><td class="nama">\${esc(b.nama)}</td>\`
                      + \`<td class="c">\${b.qty.toLocaleString('id-ID')}</td><td class="c">\${esc(b.satuan)}</td>\`
                      + \`<td><input class="mini" data-d="\${di}" data-b="\${bi}" data-f="proyek" value="\${esc(b.proyek)}" \${d.sudahAda ? 'disabled' : ''}></td>\`
                      + \`<td><input class="mini" style="min-width:110px" data-d="\${di}" data-b="\${bi}" data-f="user" value="\${esc(b.user || '')}" \${d.sudahAda ? 'disabled' : ''}></td></tr>\`;
            });
        });
        tb.innerHTML = html || '<tr><td colspan="11" class="c" style="padding:20px">Tidak ditemukan dokumen Permintaan Barang Accurate di PDF ini.</td></tr>';
        document.getElementById('ringkasPratinjau').innerHTML =
            \`Terbaca <b>\${hasilBaca.length}</b> dokumen PR · <b>\${jmlBarang}</b> barang · <b style="color:#34d399">\${jmlBaru} baru</b>\` +
            (hasilBaca.length - jmlBaru ? \` · <b>\${hasilBaca.length - jmlBaru}</b> sudah ada (akan dilewati)\` : '') +
            \` — periksa kolom <b>Proyek</b> sebelum disimpan.\` + ringkasPerBulan();
        document.getElementById('panelPratinjau').style.display = 'block';
        document.getElementById('tombolSimpan').disabled = jmlBaru === 0;
        tb.querySelectorAll('input.mini').forEach(inp => inp.addEventListener('input', () => {
            hasilBaca[inp.dataset.d].barang[inp.dataset.b][inp.dataset.f] = inp.value;
        }));
        document.getElementById('panelPratinjau').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    document.getElementById('tombolIsiUser')?.addEventListener('click', () => {
        const v = document.getElementById('userSemua').value.trim();
        hasilBaca.forEach(d => { if (!d.sudahAda) d.barang.forEach(b => b.user = v); });
        tampilPratinjau();
    });
    document.getElementById('tombolBatal')?.addEventListener('click', () => {
        hasilBaca = []; document.getElementById('panelPratinjau').style.display = 'none'; input.value = '';
    });
    document.getElementById('tombolSimpan')?.addEventListener('click', async () => {
        const btn = document.getElementById('tombolSimpan');
        const kirim = hasilBaca.filter(d => !d.sudahAda);
        if (!kirim.length) return;
        btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';
        try {
            const r = await fetch('/api-permintaan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ aksi: 'simpan', dokumen: kirim }) });
            const j = await r.json();
            if (!r.ok || j.error) throw new Error(j.error || 'Gagal menyimpan');
            // Buka bulan yang paling banyak menerima PR baru
            const per = hitungPerBulan();
            const terbanyak = (Object.keys(per).sort((a, b) => per[b] - per[a])[0] || '').split('-');
            const tujuan = \`/permintaan-barang?tab=rekapan&bulan=\${terbanyak[1] || ''}&tahun=\${terbanyak[0] || ''}\`;
            const isi = \`\${j.baru} dokumen PR (\${j.barang} barang) berhasil disimpan\` + (j.dilewati ? \`, \${j.dilewati} dilewati karena sudah ada.\` : '.');
            if (window.tampilNotifMantis) { window.tampilNotifMantis('Berhasil', isi, 'success'); setTimeout(() => location.href = tujuan, 1400); }
            else { alert(isi); location.href = tujuan; }
        } catch (e) {
            alert(e.message);
            btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan ke Rekap';
        }
    });

    // ===================== TAB =====================
    document.querySelectorAll('.tab-pr button').forEach(b => b.addEventListener('click', () => {
        document.querySelectorAll('.tab-pr button').forEach(x => x.classList.toggle('aktif', x === b));
        ['tabUnggah', 'tabGabung'].forEach(id => document.getElementById(id).style.display = (id === b.dataset.tab ? 'block' : 'none'));
    }));

    if (new URLSearchParams(location.search).get('tab') === 'gabung') {
        document.querySelector('.tab-pr button[data-tab="tabGabung"]')?.click();
    }

    // ===================== GABUNGKAN PDF =====================
    let daftarGabung = [];
    const zonaG = document.getElementById('zonaGabung'), inputG = document.getElementById('fileGabung');
    if (zonaG) {
        ['dragover', 'dragenter'].forEach(ev => zonaG.addEventListener(ev, e => { e.preventDefault(); zonaG.classList.add('seret'); }));
        ['dragleave', 'drop'].forEach(ev => zonaG.addEventListener(ev, e => { e.preventDefault(); zonaG.classList.remove('seret'); }));
        zonaG.addEventListener('drop', e => tambahGabung([...e.dataTransfer.files]));
        inputG.addEventListener('change', () => { tambahGabung([...inputG.files]); inputG.value = ''; });
    }
    // Baca info tiap PDF dari SEMUA halaman: jumlah PR, jenis, rentang tanggal
    async function infoPdf(file) {
        const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
        const nomor = new Set(), tanggal = [], jenis = new Set();
        for (let p = 1; p <= pdf.numPages; p++) {
            const t = (await (await pdf.getPage(p)).getTextContent()).items.map(i => i.str).join(' ');
            const no = (t.match(/PR\\.\\d{4}\\.\\d{2}\\.\\d+/) || [''])[0];
            if (!no) continue;
            nomor.add(no);
            jenis.add(/Permintaan\\s+Beli\\s+Barang/i.test(t) ? 'BELI' : 'KIRIM');
            const tg = PRAccurate.tglKeIso((t.match(/Tanggal\\s*:?\\s*(\\d{1,2}\\s+[A-Za-z]{3}\\s+\\d{4})/) || ['', ''])[1]);
            if (tg) tanggal.push(tg);
        }
        tanggal.sort();
        const no = [...nomor].sort();
        return {
            no: no.length > 1 ? \`\${no.length} PR (\${no[0].slice(-5)} – \${no[no.length - 1].slice(-5)})\` : (no[0] || '-'),
            noUrut: no[0] || '',
            tgl: tanggal[0] || '', tglAkhir: tanggal[tanggal.length - 1] || '',
            jenis: jenis.size > 1 ? 'KIRIM & BELI' : ([...jenis][0] || '-'),
            halaman: pdf.numPages
        };
    }
    async function tambahGabung(files) {
        files = files.filter(f => /\\.pdf$/i.test(f.name) || f.type === 'application/pdf');
        if (!files.length) return;
        document.getElementById('panelGabung').style.display = 'block';
        for (const f of files) {
            const item = { file: f, no: '…', tgl: '', jenis: '…', halaman: '…' };
            daftarGabung.push(item); tampilGabung();
            try { Object.assign(item, await infoPdf(f)); } catch (e) { item.no = '(tidak terbaca)'; item.jenis = '-'; item.halaman = '?'; }
            tampilGabung();
        }
        sarankanNama();
    }
    function tampilGabung() {
        const tb = document.querySelector('#tabelGabung tbody');
        tb.innerHTML = daftarGabung.map((g, i) => \`<tr>
            <td class="c"><b>\${i + 1}</b></td><td class="nama">\${esc(g.file.name)}</td><td class="c">\${esc(g.no || '-')}</td>
            <td class="c">\${g.jenis === 'BELI' || g.jenis === 'KIRIM' ? \`<span class="lencana \${g.jenis === 'BELI' ? 'l-beli' : 'l-kirim'}">\${g.jenis}</span>\` : esc(g.jenis)}</td>
            <td class="c">\${fmtTgl(g.tgl)}\${g.tglAkhir && g.tglAkhir !== g.tgl ? ' – ' + fmtTgl(g.tglAkhir) : ''}</td><td class="c">\${g.halaman}</td>
            <td class="c"><span class="atur-gabung">
                <button type="button" title="Naik" onclick="geserGabung(\${i},-1)" \${i === 0 ? 'disabled' : ''}><i class="fa-solid fa-arrow-up"></i></button>
                <button type="button" title="Turun" onclick="geserGabung(\${i},1)" \${i === daftarGabung.length - 1 ? 'disabled' : ''}><i class="fa-solid fa-arrow-down"></i></button>
                <button type="button" class="hps" title="Keluarkan" onclick="hapusGabung(\${i})"><i class="fa-solid fa-xmark"></i></button>
            </span></td></tr>\`).join('');
        const hal = daftarGabung.reduce((a, g) => a + (+g.halaman || 0), 0);
        document.getElementById('ringkasGabung').innerHTML = \`<b>\${daftarGabung.length}</b> file · <b>\${hal}</b> halaman siap digabung\`;
        document.getElementById('panelGabung').style.display = daftarGabung.length ? 'block' : 'none';
    }
    window.geserGabung = (i, arah) => { const j = i + arah; [daftarGabung[i], daftarGabung[j]] = [daftarGabung[j], daftarGabung[i]]; tampilGabung(); };
    window.hapusGabung = i => { daftarGabung.splice(i, 1); tampilGabung(); sarankanNama(); };
    document.getElementById('urutTanggal')?.addEventListener('click', () => { daftarGabung.sort((a, b) => ((a.tgl || '9') + a.noUrut).localeCompare((b.tgl || '9') + b.noUrut)); tampilGabung(); });
    document.getElementById('urutNama')?.addEventListener('click', () => { daftarGabung.sort((a, b) => a.file.name.localeCompare(b.file.name, 'id', { numeric: true })); tampilGabung(); });
    document.getElementById('kosongkanGabung')?.addEventListener('click', () => { daftarGabung = []; tampilGabung(); });

    // Nama otomatis seperti "19 - 23 NOV 2026.pdf"
    function sarankanNama() {
        const tgl = daftarGabung.flatMap(g => [g.tgl, g.tglAkhir]).filter(Boolean).sort();
        if (!tgl.length) return;
        const BLN = ['', 'JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
        const [y1, m1, d1] = tgl[0].split('-'), [y2, m2, d2] = tgl[tgl.length - 1].split('-');
        const nama = (m1 === m2 && y1 === y2)
            ? (d1 === d2 ? \`\${+d1} \${BLN[+m1]} \${y1}\` : \`\${+d1} - \${+d2} \${BLN[+m1]} \${y1}\`)
            : \`\${+d1} \${BLN[+m1]} - \${+d2} \${BLN[+m2]} \${y2}\`;
        document.getElementById('namaGabung').value = nama + '.pdf';
    }

    document.getElementById('tombolGabung')?.addEventListener('click', async () => {
        if (!daftarGabung.length) return;
        const btn = document.getElementById('tombolGabung');
        btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menggabungkan...';
        try {
            const hasil = await PDFLib.PDFDocument.create();
            for (const g of daftarGabung) {
                const src = await PDFLib.PDFDocument.load(await g.file.arrayBuffer(), { ignoreEncryption: true });
                const hal = await hasil.copyPages(src, src.getPageIndices());
                hal.forEach(h => hasil.addPage(h));
            }
            const bytes = await hasil.save();
            let nama = (document.getElementById('namaGabung').value.trim() || 'Gabungan_PR') .replace(/[\\\\/:*?"<>|]/g, '-');
            if (!/\\.pdf$/i.test(nama)) nama += '.pdf';
            const fileHasil = new File([bytes], nama, { type: 'application/pdf' });
            if (document.querySelector('input[name=tujuanGabung]:checked').value === 'unggah') {
                document.querySelector('.tab-pr button[data-tab="tabUnggah"]').click();
                await baca([fileHasil]);
            } else {
                const a = document.createElement('a');
                a.href = URL.createObjectURL(fileHasil); a.download = nama; document.body.appendChild(a); a.click();
                setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
                if (window.tampilNotifMantis) window.tampilNotifMantis('Berhasil', \`\${daftarGabung.length} file digabung dan diunduh: \${nama}.\`, 'success');
            }
        } catch (e) {
            alert('Gagal menggabungkan PDF: ' + e.message);
        } finally {
            btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-object-group"></i> Gabungkan PDF';
        }
    });
    </script>

    <!-- ===== MODAL HAPUS 1 BULAN: harus mengetik nama bulan ===== -->
    <div class="modal-pr-ov" id="modalHapusBulan">
        <form method="POST" action="/permintaan-barang?bulan=`;
  o += _s(bulan);
  o += `&tahun=`;
  o += _s(tahun);
  o += `&hapus_bulan=1" class="modal-pr-box" autocomplete="off">
            <h3 style="color:#fca5a5"><i class="fa-solid fa-triangle-exclamation"></i> Hapus seluruh rekap bulan ini?</h3>
            <p style="font-size:13px;color:var(--text-muted);line-height:1.6;margin:8px 0 4px">
                Akan menghapus <b style="color:#fff">`;
  o += _s(_int(jmlPrBulan));
  o += ` PR (`;
  o += _s(_int(jmlBrgBulan));
  o += ` barang)</b> pada <b style="color:#fff">`;
  o += _s(arrBulan?.[bulan] + ' ' + tahun);
  o += `</b>.
                Data masuk ke <b>Tempat Sampah</b> selama 30 hari dan masih bisa dipulihkan.</p>
            <label>Untuk melanjutkan, ketik: <b style="color:#fbbf24">`;
  o += _s(_upper(arrBulan?.[bulan] + ' ' + tahun));
  o += `</b></label>
            <input type="text" name="ketik_bulan" id="ketikBulan" class="form-control" placeholder="`;
  o += _s(_upper(arrBulan?.[bulan] + ' ' + tahun));
  o += `">
            <input type="hidden" name="konfirmasi_hapus" value="1">
            <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px">
                <button type="button" class="btn-action" onclick="document.getElementById('modalHapusBulan').style.display='none'" style="background:rgba(148,163,184,.15);border:1px solid var(--card-border)">Batal</button>
                <button type="submit" class="btn-action" id="btnYaHapusBulan" disabled style="background:linear-gradient(135deg,#b91c1c,#ef4444);opacity:.5"><i class="fa-solid fa-trash"></i> Hapus</button>
            </div>
        </form>
    </div>
    <script>
    const KATA_HAPUS = `;
  o += _s(js(_upper(arrBulan?.[bulan] + ' ' + tahun)));
  o += `;
    function bukaHapusBulan() { document.getElementById('modalHapusBulan').style.display = 'flex'; const i = document.getElementById('ketikBulan'); i.value = ''; i.focus(); }
    document.getElementById('ketikBulan')?.addEventListener('input', e => {
        const ok = e.target.value.trim().toUpperCase() === KATA_HAPUS, b = document.getElementById('btnYaHapusBulan');
        b.disabled = !ok; b.style.opacity = ok ? 1 : .5;
    });
    </script>
</body>
</html>`;

  return o;
}
