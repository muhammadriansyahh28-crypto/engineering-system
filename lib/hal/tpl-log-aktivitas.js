// HASIL TERJEMAHAN OTOMATIS dari log-aktivitas.php (baris 65-190) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, jsHex, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplLogAktivitas(V) {
  let { sesi, sidebarHtml, dari, sampai, fUser, fModul, fAksi, fCari, tabelAda, logs, daftarUser, daftarModul, daftarAksi, ringkas, warnaAksi } = V;
  let o = '';
  o += `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Log Aktivitas - MANTIS</title>
    <link rel="stylesheet" href="/assets/vendor/inter/inter.css">
    <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
    <link rel="stylesheet" href="/assets/css/style.css?v=20261129d">
    <link rel="stylesheet" href="/assets/css/mantis-tema.css?v=20261129d">
    <style>
        .log-kartu { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px; margin-bottom: 20px; }
        .log-k { background: rgba(16,23,38,0.8); border: 1px solid var(--card-border); border-radius: 14px; padding: 16px 18px; }
        .log-k .lbl { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 6px; }
        .log-k .val { font-size: 24px; font-weight: 700; color: #fff; }
        .filter-log { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end; }
        .filter-log label { display: block; font-size: 11px; font-weight: 650; color: var(--sky); margin-bottom: 4px; }
        .tabel-log { width: 100%; border-collapse: collapse; font-size: 12.5px; }
        .tabel-log th { text-align: left; padding: 10px 12px; color: var(--sky); background: rgba(11,15,25,0.7); border-bottom: 1px solid var(--card-border); position: sticky; top: 0; }
        .tabel-log td { padding: 9px 12px; border-bottom: 1px solid rgba(148,163,184,0.12); color: #e2e8f0; vertical-align: top; }
        .badge-aksi { display: inline-block; padding: 3px 9px; border-radius: 6px; font-size: 10.5px; font-weight: 700; white-space: nowrap; }
        .ket-log { color: #94a3b8; font-size: 11.5px; max-width: 520px; word-break: break-word; }
    </style>
</head>
<body>
    `;
  o += await sidebarHtml();
  o += `
    <div class="main-content">
        <header>
            <div>
                <h1 style="margin: 0;">Log Aktivitas Sistem</h1>
                <span style="font-size: 12px; color: var(--text-muted);">Catatan otomatis: siapa menambah, mengubah, menghapus data &amp; kapan</span>
            </div>
            `;
  o += htmlHeaderUser(sesi);
  o += `
        </header>

        <div class="content-body">
            `;
  if (_empty(tabelAda)) {
    o += `
                <div class="panel" style="border-color: rgba(245,158,11,0.45); color: #fde68a;">
                    <i class="fa-solid fa-circle-info"></i> Tabel <strong>log_aktivitas</strong> belum ada.
                    Jalankan file <strong>update_database_fitur_baru.sql</strong> di phpMyAdmin terlebih dahulu.
                </div>
            `;
  } else {
    o += `

            <div class="log-kartu">
                <div class="log-k"><div class="lbl">Total Aktivitas</div><div class="val">`;
    o += _s(nf(ringkas?.total));
    o += `</div></div>
                <div class="log-k"><div class="lbl" style="color:#fbbf24;">Data Diubah</div><div class="val" style="color:#fbbf24;">`;
    o += _s(nf(ringkas?.ubah));
    o += `</div></div>
                <div class="log-k"><div class="lbl" style="color:#f87171;">Data Dihapus / Dinonaktifkan</div><div class="val" style="color:#f87171;">`;
    o += _s(nf(ringkas?.hapus));
    o += `</div></div>
                <div class="log-k"><div class="lbl" style="color:#f87171;">Login Gagal</div><div class="val" style="color:#f87171;">`;
    o += _s(nf(ringkas?.login_gagal));
    o += `</div></div>
            </div>

            <div class="panel" style="margin-bottom: 18px;">
                <form method="GET" class="filter-log">
                    <div><label>Dari Tanggal</label><input type="date" name="dari" class="form-control" value="`;
    o += _s(h(dari));
    o += `"></div>
                    <div><label>Sampai Tanggal</label><input type="date" name="sampai" class="form-control" value="`;
    o += _s(h(sampai));
    o += `"></div>
                    <div>
                        <label>User</label>
                        <select name="user" class="form-control">
                            <option value="">-- Semua User --</option>
                            `;
    for (const x of _vals(daftarUser)) {
      o += `<option value="`;
      o += _s(h(x));
      o += `" `;
      o += _s(fUser === x ? 'selected' : '');
      o += `>`;
      o += _s(h(x));
      o += `</option>`;
    }
    o += `
                        </select>
                    </div>
                    <div>
                        <label>Modul</label>
                        <select name="modul" class="form-control">
                            <option value="">-- Semua Modul --</option>
                            `;
    for (const x of _vals(daftarModul)) {
      o += `<option value="`;
      o += _s(h(x));
      o += `" `;
      o += _s(fModul === x ? 'selected' : '');
      o += `>`;
      o += _s(h(x));
      o += `</option>`;
    }
    o += `
                        </select>
                    </div>
                    <div>
                        <label>Aksi</label>
                        <select name="aksi" class="form-control">
                            <option value="">-- Semua Aksi --</option>
                            `;
    for (const x of _vals(daftarAksi)) {
      o += `<option value="`;
      o += _s(h(x));
      o += `" `;
      o += _s(fAksi === x ? 'selected' : '');
      o += `>`;
      o += _s(h(x));
      o += `</option>`;
    }
    o += `
                        </select>
                    </div>
                    <div><label>Cari Isi / ID</label><input type="text" name="cari" class="form-control" value="`;
    o += _s(h(fCari));
    o += `" placeholder="contoh: Ballmill"></div>
                    <div style="display: flex; gap: 8px;">
                        <button type="submit" class="btn-action"><i class="fa-solid fa-filter"></i> Terapkan</button>
                        <a href="/log-aktivitas" class="btn-action" style="background: rgba(148,163,184,0.15); border: 1px solid var(--card-border);">Reset</a>
                    </div>
                </form>
            </div>

            <div class="panel">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
                    <h2 style="font-size: 15.5px; color: #fff; margin: 0;"><i class="fa-solid fa-clock-rotate-left" style="color: var(--sky);"></i> Riwayat Aktivitas</h2>
                    <span style="font-size: 12px; color: var(--text-muted);">Menampilkan `;
    o += _s(_count(logs));
    o += ` aktivitas terbaru`;
    o += _s(_count(logs) >= 500 ? ' (maks. 500, persempit filter)' : '');
    o += `</span>
                </div>
                <div style="overflow: auto; max-height: 70vh;">
                    <table class="tabel-log">
                        <thead>
                            <tr>
                                <th style="width: 140px;">Waktu</th>
                                <th>User</th>
                                <th>Aksi</th>
                                <th>Modul</th>
                                <th>ID Data</th>
                                <th>Ringkasan Data</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            `;
    if (_empty(logs)) {
      o += `
                                <tr><td colspan="7" style="text-align: center; padding: 28px; color: var(--text-muted);">Belum ada aktivitas pada filter ini.</td></tr>
                            `;
    }
    o += `
                            `;
    for (const lg of _vals(logs)) {
      var [wTeks, wBg] = warnaAksi(lg?.aksi);
      o += `
                            <tr>
                                <td style="white-space: nowrap; color: #94a3b8;">`;
      o += _s(_date('d/m/Y H:i:s',_strtotime(lg?.waktu)));
      o += `</td>
                                <td style="font-weight: 600;">`;
      o += _s(h(lg?.nama_user));
      o += `<div style="font-size: 10.5px; color: #64748b;">`;
      o += _s(h(lg?.ip_address));
      o += `</div></td>
                                <td><span class="badge-aksi" style="color: `;
      o += _s(wTeks);
      o += `; background: `;
      o += _s(wBg);
      o += `; border: 1px solid `;
      o += _s(wTeks);
      o += `55;">`;
      o += _s(h(lg?.aksi));
      o += `</span></td>
                                <td>`;
      o += _s(h(lg?.modul));
      o += `</td>
                                <td style="color: #FFD940;">`;
      o += _s(h(lg?.id_data ?? '-'));
      o += `</td>
                                <td class="ket-log">`;
      o += _s(h(lg?.keterangan || '-'));
      o += `</td>
                                <td style="font-size: 11px; color: `;
      o += _s(lg?.status === 'Berhasil' ? '#10b981' : (lg?.status === 'Gagal' ? '#f87171' : '#fbbf24'));
      o += `;">`;
      o += _s(h(lg?.status));
      o += `</td>
                            </tr>
                            `;
    }
    o += `
                        </tbody>
                    </table>
                </div>
            </div>
            `;
  }
  o += `
        </div>
    </div>
    `;
  o += NOTIF_MODAL;
  o += `
</body>
</html>`;

  return o;
}
