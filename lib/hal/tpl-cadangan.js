// HASIL TERJEMAHAN OTOMATIS dari cadangan-data.php (baris 46-78) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, jsHex, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplCadangan(V) {
  let { sesi, sidebarHtml, judulHalaman, riwayat, terakhir, hari, jmlTabel } = V;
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
    <header><div><h1 style="margin:0">Cadangan Data</h1><span style="font-size:12px;color:var(--text-muted)">Unduh salinan seluruh data MANTIS ke komputermu dalam satu klik</span></div>`;
  o += htmlHeaderUser(sesi);
  o += `</header>
    <div class="content-body">
        <div class="panel" style="margin-bottom:16px;border-color:`;
  o += _s((hari === null || hari > 3) ? 'rgba(239,68,68,.5)' : 'rgba(16,185,129,.45)');
  o += `">
            <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;justify-content:space-between">
                <div><div style="font-size:12px;color:var(--text-muted);text-transform:uppercase;font-weight:700">Cadangan terakhir</div>
                    <div style="font-size:22px;font-weight:800;color:#fff;margin-top:4px">`;
  o += _s(terakhir ? _date('d/m/Y H:i',_strtotime(terakhir)) + ' WITA' : 'Belum pernah');
  o += `</div>
                    <div style="font-size:12.5px;margin-top:2px;color:`;
  o += _s((hari === null || hari > 3) ? '#fca5a5' : '#6ee7b7');
  o += `">`;
  o += _s(hari === null ? 'Segera buat cadangan pertama.' : (hari === 0 ? 'Hari ini — aman.' : `${hari} hari yang lalu` + (hari > 3 ? ' — sebaiknya buat cadangan baru.' : '.')));
  o += `</div></div>
                <form method="POST"><input type="hidden" name="aksi" value="unduh"><button class="btn-action" type="submit" style="padding:14px 22px;font-size:14px"><i class="fa-solid fa-download"></i> Unduh Cadangan Sekarang</button></form>
            </div>
        </div>
        <div class="panel" style="margin-bottom:16px;font-size:13px;line-height:1.75;color:#cbd5e1">
            <b style="color:#fff">Cara memakai</b>
            <ol style="margin:8px 0 0 18px;padding:0">
                <li>Klik <b>Unduh Cadangan Sekarang</b>. Berkas <code>digital-engineering-tanggal_jam.sql</code> (`;
  o += _s(jmlTabel);
  o += ` tabel) tersimpan di komputermu.</li>
                <li>Pindahkan berkas itu ke <b>tempat aman</b> (flashdisk atau folder khusus). Isinya data karyawan dan data pabrik — jangan dikirim lewat chat atau email.</li>
                <li>Lakukan <b>setiap akhir hari kerja</b> selama masa uji coba, dan simpan beberapa hari terakhir.</li>
            </ol>
            <div style="margin-top:10px"><b style="color:#fff">Cara memulihkan</b> (kalau data hilang atau sistem pindah server): buka <b>Neon</b> → <b>SQL Editor</b>, jalankan dulu <code>database/schema.sql</code> (bila database masih kosong), lalu tempel & jalankan isi berkas cadangan. Ini <b>menimpa</b> data yang ada di database itu, jadi unduh cadangan kondisi sekarang dulu.</div>
        </div>
        <div class="panel" style="overflow-x:auto"><b style="color:#fff;font-size:13px">Riwayat unduhan terakhir</b>
            <table class="tb" style="margin-top:8px" data-paginasi="mati"><thead><tr><th>Waktu</th><th>Oleh</th><th>Keterangan</th></tr></thead><tbody>
            `;
  if (_empty(riwayat)) {
    o += `<tr><td colspan="3" style="text-align:center;padding:24px;color:var(--text-muted)">Belum ada cadangan yang diunduh.</td></tr>`;
  }
  o += `
            `;
  for (const r of _vals(riwayat)) {
    o += `<tr><td>`;
    o += _s(_date('d/m/Y H:i',_strtotime(r?.waktu)));
    o += `</td><td>`;
    o += _s(h(r?.nama_user));
    o += `</td><td>`;
    o += _s(h(r?.keterangan));
    o += `</td></tr>`;
  }
  o += `
            </tbody></table></div>
    </div>
</div>
`;
  o += NOTIF_MODAL;
  o += `
</body></html>`;

  return o;
}
