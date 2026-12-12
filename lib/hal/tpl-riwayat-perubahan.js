// HASIL TERJEMAHAN OTOMATIS dari riwayat-perubahan.php (baris 22-47) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, jsHex, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplRiwayatPerubahan(V) {
  let { sesi, sidebarHtml, judulHalaman, ada, dari, sampai, fTabel, cari, daftar, nama, namaKolom } = V;
  let o = '';
  o += `<!DOCTYPE html>
<html lang="id"><head>`;
  o += kepalaHalaman(typeof judulHalaman === "undefined" ? "" : judulHalaman);
  o += `</head>
<body>
`;
  o += await sidebarHtml();
  o += `
<div class="main-content">
    <header><div><h1 style="margin:0">Riwayat Perubahan Data</h1><span style="font-size:12px;color:var(--text-muted)">Nilai sebelum &rarr; sesudah setiap kali data diubah, siapa dan kapan</span></div>`;
  o += htmlHeaderUser(sesi);
  o += `</header>
    <div class="content-body">
    `;
  if (_empty(ada)) {
    o += `<div class="panel" style="color:#fde68a"><i class="fa-solid fa-circle-info"></i> Jalankan <b>update_database_fitur_lanjutan.sql</b> di phpMyAdmin terlebih dahulu.</div>`;
  } else {
    o += `
        <div class="panel" style="margin-bottom:16px"><form method="GET" class="flt">
            <div><label>Dari</label><input type="date" name="dari" class="form-control" value="`;
    o += _s(dari);
    o += `"></div>
            <div><label>Sampai</label><input type="date" name="sampai" class="form-control" value="`;
    o += _s(sampai);
    o += `"></div>
            <div><label>Jenis data</label><select name="tabel" class="form-control"><option value="">Semua</option>`;
    for (const [k, n] of _entries(nama)) {
      o += `<option value="`;
      o += _s(k);
      o += `" `;
      o += _s(fTabel === k ? 'selected' : '');
      o += `>`;
      o += _s(n);
      o += `</option>`;
    }
    o += `</select></div>
            <div><label>Cari</label><input type="text" name="cari" class="form-control" value="`;
    o += _s(h(cari));
    o += `" placeholder="nama / data / pengguna"></div>
            <button class="btn-action" type="submit"><i class="fa-solid fa-filter"></i> Tampilkan</button></form></div>
        <div class="panel" style="overflow-x:auto"><table class="tb"><thead><tr><th>Waktu</th><th>Jenis</th><th>Data</th><th>Perubahan (sebelum → sesudah)</th><th>Oleh</th></tr></thead><tbody>
        `;
    if (_empty(daftar)) {
      o += `<tr><td colspan="5" style="text-align:center;padding:30px;color:var(--text-muted)"><i class="fa-solid fa-pen-ruler" style="font-size:28px;color:#FFC800;display:block;margin-bottom:8px"></i>Belum ada perubahan data pada periode ini.</td></tr>`;
    }
    o += `
        `;
    for (const r of _vals(daftar)) {
      var b = _jsondecode(r?.perubahan_json,true) || [];
      o += `
            <tr><td style="white-space:nowrap">`;
      o += _s(_date('d/m/Y H:i',_strtotime(r?.diubah_pada)));
      o += `</td><td><span class="bdg">`;
      o += _s(h(nama?.[r?.tabel] ?? r?.tabel));
      o += `</span></td><td style="max-width:260px">`;
      o += _s(h(r?.label));
      o += `</td>
            <td class="selisih">`;
      for (const [k, v] of _entries(b)) {
        o += `<div><b>`;
        o += _s(h(namaKolom?.[k] ?? k));
        o += `:</b> <span class="lama">`;
        o += _s(h(String((v?.[0] ?? '(kosong)'))) || '(kosong)');
        o += `</span> → <span class="baru">`;
        o += _s(h(String((v?.[1] ?? '(kosong)'))) || '(kosong)');
        o += `</span></div>`;
      }
      o += `</td>
            <td>`;
      o += _s(h(r?.diubah_oleh));
      o += `</td></tr>
        `;
    }
    o += `</tbody></table></div>
    `;
  }
  o += `
    </div>
</div>
`;
  o += NOTIF_MODAL;
  o += `
</body></html>`;

  return o;
}
