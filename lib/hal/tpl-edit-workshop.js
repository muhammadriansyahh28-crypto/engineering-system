// HASIL TERJEMAHAN OTOMATIS dari edit-workshop.php (baris 72-142) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplEditWorkshop(V) {
  let { sesi, sidebarHtml, data, id } = V;
  let o = '';
  o += `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Edit Catatan Workshop - MANTIS</title>
    <link rel="stylesheet" href="/assets/vendor/inter/inter.css">
    <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
    <link rel="stylesheet" href="/assets/css/style.css?v=20261129d">
    <link rel="stylesheet" href="/assets/css/mantis-tema.css?v=20261129d">
</head>
<body>
    `;
  o += await sidebarHtml();
  o += `
    <div class="main-content">
        <header>
            <h1>Edit Catatan Pekerjaan Workshop</h1>
            `;
  o += htmlHeaderUser(sesi);
  o += `
        </header>
        <div class="content-body">
            <div class="panel" style="max-width: 800px; margin: 0 auto;">
                <h2 style="font-size: 18px; margin-bottom: 18px; color: #fff;">
                    <i class="fa-solid fa-pen-to-square" style="color: var(--sky);"></i> Edit Data [`;
  o += _s(h(data?.kode_pekerjaan));
  o += `] (Status & Akumulasi Dihitung Otomatis)
                </h2>
                <form action="" method="POST">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 18px;">
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Tanggal Pekerjaan</label>
                            <input type="date" name="tanggal" class="form-control" value="`;
  o += _s(h(data?.tanggal));
  o += `" required>
                        </div>
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Kode Pekerjaan</label>
                            <input type="text" name="kode_pekerjaan" class="form-control" value="`;
  o += _s(h(data?.kode_pekerjaan));
  o += `" required>
                        </div>
                    </div>

                    <div style="margin-bottom: 18px;">
                        <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Judul / Jenis Pekerjaan</label>
                        <input type="text" name="jenis_pekerjaan" class="form-control" value="`;
  o += _s(h(data?.jenis_pekerjaan));
  o += `" required>
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 18px;">
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Target Selesai (Total Jam)</label>
                            <input type="number" name="target_jam" class="form-control" value="`;
  o += _s(_int(data?.target_jam));
  o += `" required>
                        </div>
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Jam Kerja Hari Ini (Progres)</label>
                            <input type="number" name="waktu_progres" class="form-control" value="`;
  o += _s(_int(data?.waktu_progres));
  o += `" required>
                            <small style="color: var(--sky); font-size: 10px;">*Jika akumulasi mencapai target, status otomatis menjadi Selesai.</small>
                        </div>
                    </div>

                    <div style="margin-bottom: 18px;">
                        <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Uraian Pengerjaan Detail</label>
                        <textarea name="uraian_pekerjaan" class="form-control" rows="3" required>`;
  o += _s(h(data?.uraian_pekerjaan));
  o += `</textarea>
                    </div>

                    <div style="margin-bottom: 24px;">
                        <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Nama Teknisi</label>
                        <input type="text" name="teknisi" class="form-control" value="`;
  o += _s(h(data?.teknisi));
  o += `" required>
                    </div>

                    <div style="display: flex; gap: 12px;">
                        <a href="/laporan-workshop?bulan=`;
  o += _s(_date('m',_strtotime(data?.tanggal)));
  o += `&tahun=`;
  o += _s(_date('Y',_strtotime(data?.tanggal)));
  o += `" class="btn-action" style="background: rgba(148, 163, 184, 0.2); flex: 1; justify-content: center;">Batal</a>
                        <button type="submit" class="btn-action" style="flex: 2; justify-content: center;"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan & Hitung Ulang</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</body>`;

  return o;
}
