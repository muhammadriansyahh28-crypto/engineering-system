// HASIL TERJEMAHAN OTOMATIS dari tempat-sampah.php (baris 33-62) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, jsHex, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplTempatSampah(V) {
  let { sesi, sidebarHtml, judulHalaman, ada, pesan, galat, fTabel, daftar, nama, jenis } = V;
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
    <header><div><h1 style="margin:0">Tempat Sampah</h1><span style="font-size:12px;color:var(--text-muted)">Data yang dihapus disimpan 30 hari di sini dan bisa dipulihkan</span></div>`;
  o += htmlHeaderUser(sesi);
  o += `</header>
    <div class="content-body">
    `;
  if (_empty(ada)) {
    o += `<div class="panel" style="color:#fde68a"><i class="fa-solid fa-circle-info"></i> Jalankan <b>update_database_fitur_lanjutan.sql</b> di phpMyAdmin terlebih dahulu.</div>`;
  } else {
    o += `
        `;
    if (pesan) {
      o += `<div class="panel" style="color:#34d399;padding:12px 18px;margin-bottom:14px"><i class="fa-solid fa-circle-check"></i> `;
      o += _s(h(pesan));
      o += `</div>`;
    }
    o += `
        `;
    if (galat) {
      o += `<div class="panel" style="color:#fca5a5;padding:12px 18px;margin-bottom:14px"><i class="fa-solid fa-triangle-exclamation"></i> `;
      o += _s(h(galat));
      o += `</div>`;
    }
    o += `
        <div class="panel flt" style="margin-bottom:16px;justify-content:space-between">
            <form method="GET" class="flt" style="margin:0"><div><label>Jenis data</label><select name="tabel" class="form-control" onchange="this.form.submit()"><option value="">Semua jenis</option>`;
    for (const j of _vals(jenis)) {
      o += `<option value="`;
      o += _s(h(j));
      o += `" `;
      o += _s(fTabel === j ? 'selected' : '');
      o += `>`;
      o += _s(h(nama?.[j] ?? j));
      o += `</option>`;
    }
    o += `</select></div></form>
            <span style="font-size:12px;color:var(--text-muted)">`;
    o += _s(_count(daftar));
    o += ` item · otomatis dibersihkan setelah 30 hari</span>
        </div>
        <div class="panel" style="overflow-x:auto">
            <table class="tb"><thead><tr><th>Dihapus</th><th>Jenis</th><th>Data</th><th>Oleh</th><th>Sisa</th><th>Aksi</th></tr></thead><tbody>
            `;
    if (_empty(daftar)) {
      o += `<tr><td colspan="6" style="text-align:center;padding:30px;color:var(--text-muted)"><i class="fa-solid fa-trash-can-arrow-up" style="font-size:28px;color:#FFC800;display:block;margin-bottom:8px"></i>Tempat sampah kosong. Data yang dihapus akan muncul di sini.</td></tr>`;
    }
    o += `
            `;
    for (const r of _vals(daftar)) {
      var sisa = 30 - _int(Math.floor((_strtotime("now") - _strtotime(r?.dihapus_pada)) / 86400));
      o += `
                <tr><td>`;
      o += _s(_date('d/m/Y H:i',_strtotime(r?.dihapus_pada)));
      o += `</td><td><span class="bdg">`;
      o += _s(h(nama?.[r?.tabel] ?? r?.tabel));
      o += `</span></td>
                <td style="max-width:420px">`;
      o += _s(h(r?.label));
      o += `</td><td>`;
      o += _s(h(r?.dihapus_oleh));
      o += `</td>
                <td><span class="bdg `;
      o += _s(sisa <= 5 ? 'h' : 'o');
      o += `">`;
      o += _s(Math.max(0,sisa));
      o += ` hari</span></td>
                <td style="white-space:nowrap"><form method="POST" style="display:inline"><button class="btn-sm" name="pulihkan" value="`;
      o += _s(_int(r?.id_arsip));
      o += `"><i class="fa-solid fa-rotate-left"></i> Pulihkan</button></form>
                <form method="POST" style="display:inline" onsubmit="return confirm('Hapus permanen? Tidak bisa dikembalikan lagi.')"><button class="btn-sm merah" name="hapus_permanen" value="`;
      o += _s(_int(r?.id_arsip));
      o += `"><i class="fa-solid fa-xmark"></i></button></form></td></tr>
            `;
    }
    o += `</tbody></table>
        </div>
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
