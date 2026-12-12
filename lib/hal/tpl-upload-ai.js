// HASIL TERJEMAHAN OTOMATIS dari upload-gambar-ai.php (baris 129-204) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, jsHex, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplUploadAI(V) {
  let { sesi, sidebarHtml, arr_bulan, pesan, error } = V;
  let o = '';
  o += `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Upload Foto Laporan Kerusakan via AI - MANTIS</title>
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
            <h1>Upload Foto Laporan Kerusakan (AI Gemini Vision)</h1>
            `;
  o += htmlHeaderUser(sesi);
  o += `
        </header>
        <div class="content-body">
            <div class="panel" style="max-width: 750px; margin: 0 auto; padding: 40px;">
                <div style="text-align: center; font-size: 50px; color: #a855f7; margin-bottom: 20px;"><i class="fa-solid fa-wand-magic-sparkles"></i></div>
                <h2 style="font-size: 18px; color: #fff; margin-bottom: 10px; text-align: center;">Baca Foto Lembaran Laporan Kerusakan Otomatis</h2>
                <p style="color: var(--text-muted); font-size: 13px; margin-bottom: 25px; text-align: center;">Unggah foto atau scan lembaran laporan kerusakan Anda. AI akan membaca tabel secara visual dan memasukkannya ke sistem.</p>
                
                `;
  if (! _empty(pesan)) {
    o += `
                    <div style="background: rgba(16, 185, 129, 0.15); border: 1px solid #10b981; color: #10b981; padding: 12px; border-radius: 10px; margin-bottom: 20px; font-size: 13px; font-weight: 600;"><i class="fa-solid fa-circle-check"></i> `;
    o += _s(pesan);
    o += `</div>
                `;
  }
  o += `
                `;
  if (! _empty(error)) {
    o += `
                    <div style="background: rgba(239, 68, 68, 0.15); border: 1px solid #ef4444; color: #ef4444; padding: 12px; border-radius: 10px; margin-bottom: 20px; font-size: 13px; font-weight: 600;"><i class="fa-solid fa-circle-xmark"></i> `;
    o += _s(error);
    o += `</div>
                `;
  }
  o += `

                <form action="" method="POST" enctype="multipart/form-data">
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Gemini API Key</label>
                        <input type="text" name="api_key" class="form-control" value="" placeholder="Tempel API key di sini (jangan disimpan di kode)" autocomplete="off" required style="font-family: monospace;">
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Line Pabrik</label>
                            <select name="pilih_line" class="form-control" required>
                                <option value="Line 01">PABRIK LINE 1</option>
                                <option value="Line 02">PABRIK LINE 2</option>
                            </select>
                        </div>
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Target Bulan</label>
                            <select name="pilih_bulan" class="form-control" required>
                                `;
  for (const [key, nama] of _entries(arr_bulan)) {
    o += `
                                    <option value="`;
    o += _s(key);
    o += `" `;
    o += _s((key == '10') ? 'selected' : '');
    o += `>`;
    o += _s(nama);
    o += `</option>
                                `;
  }
  o += `
                            </select>
                        </div>
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Target Tahun</label>
                            <select name="pilih_tahun" class="form-control" required>
                                `;
  for (let y = _date('Y'); y >= 2024; y --) {
    o += `
                                    <option value="`;
    o += _s(y);
    o += `" `;
    o += _s((y == 2026) ? 'selected' : '');
    o += `>`;
    o += _s(y);
    o += `</option>
                                `;
  }
  o += `
                            </select>
                        </div>
                    </div>

                    <div style="border: 2px dashed var(--card-border); padding: 30px; border-radius: 12px; margin-bottom: 20px; background: rgba(11, 15, 25, 0.4); text-align: center;">
                        <input type="file" name="file_gambar" accept="image/*" required style="color: var(--text-muted); font-size: 13px;">
                    </div>

                    <div style="display: flex; gap: 15px; justify-content: center;">
                        <a href="/laporan" class="btn-action" style="background: rgba(16, 23, 38, 0.85); border: 1px solid var(--card-border);"><i class="fa-solid fa-arrow-left"></i> Kembali ke Laporan</a>
                        <button type="submit" class="btn-action" style="background: linear-gradient(135deg, #a855f7, #6366f1);"><i class="fa-solid fa-wand-magic-sparkles"></i> Proses Foto dengan AI Vision</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</body>`;

  return o;
}
