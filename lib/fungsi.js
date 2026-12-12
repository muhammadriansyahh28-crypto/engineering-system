// =====================================================================
// FUNGSI BERSAMA HASIL TERJEMAHAN PHP
// (includes/arsip.php, includes/pdo-log.php, includes/fungsi-umum.php, includes/lokasi.php)
// =====================================================================
import { q, q1, qp, qp1, qpNilai } from './db';
import { ambilSesi } from './auth';
import { lineBaku } from './format';
import { h, dmy } from './php';

export { lineBaku, namaPabrik } from './format';

// ---------- Sesi untuk halaman HTML ----------
export async function sesiAdmin() {
  const s = await ambilSesi();
  if (!s || s.role === 'teknisi') return null;
  return s;
}
export const namaPengguna = (s) => s?.nama_lengkap || s?.username || '-';

// ---------- Filter line (sqlFilterLine) ----------
export function sqlFilterLine(line, alias = 'r', aliasMesin = 'm') {
  const l = lineBaku(line);
  if (l === '') return ['', []];
  let varian = [l];
  if (l === 'LINE 1') varian = ['LINE 1', 'LINE 01', 'LINE1'];
  if (l === 'LINE 2') varian = ['LINE 2', 'LINE 02', 'LINE2'];
  const t = varian.map(() => '?').join(',');
  return [` AND (TRIM(${alias}.line_perbaikan) IN (${t}) OR ((COALESCE(${alias}.line_perbaikan,'') = '') AND TRIM(${aliasMesin}.lokasi_line) IN (${t})))`, [...varian, ...varian]];
}
export const sqlHanyaMesin = (a = 'm') => ` AND COALESCE(${a}.jenis,'MESIN') = 'MESIN'`;
export const sqlKelompok = (a, kel) => (kel === 'lokasi' ? ` AND ${a}.jenis = 'LOKASI'` : sqlHanyaMesin(a));

export function labelLineKop(line) {
  const l = lineBaku(line);
  return l === 'LINE 1' ? 'LINE 01' : l === 'LINE 2' ? 'LINE 02' : l === '' ? 'SEMUA LINE' : l;
}

export async function daftarTeknisi(tambah = '') {
  const r = await q("SELECT COALESCE(NULLIF(TRIM(nama_pendek),''), split_part(TRIM(nama_karyawan),' ',1)) AS nm FROM karyawan_mpi WHERE status_aktif = 'Aktif' ORDER BY nm");
  const daftar = [...new Set(r.map((x) => x.nm))];
  if (tambah !== '' && !daftar.includes(tambah)) daftar.unshift(tambah);
  return daftar;
}

export async function cariAtauBuatLokasi(nama) {
  nama = Array.from(String(nama).replace(/\s+/g, ' ').trim()).slice(0, 100).join('');
  if (nama === '') return 0;
  const ada = await qpNilai("SELECT id_mesin FROM mesin WHERE jenis = 'LOKASI' AND LOWER(nama_unit) = LOWER(?) LIMIT 1", [nama]);
  if (ada) return Number(ada);
  const r = await qp1("INSERT INTO mesin (nama_unit, type_mesin, lokasi_line, lokasi, jenis) VALUES (?, '-', '', '', 'LOKASI') RETURNING id_mesin", [nama]);
  return Number(r.id_mesin);
}

// ---------- Tempat sampah & riwayat perubahan (arsip.php) ----------
export function labelBaris(r) {
  for (const k of ['no_pr', 'nomor_surat', 'nama_unit', 'nama_sparepart', 'trouble', 'jenis_pekerjaan', 'nama_magang', 'nama_karyawan', 'kegiatan', 'uraian_pekerjaan', 'tujuan', 'tujuan_alamat']) {
    if (r[k]) {
      let t = String(r[k]);
      for (const kt of ['tanggal_mulai', 'tanggal_ijin', 'tanggal', 'tanggal_terlambat', 'tanggal_surat']) { if (r[kt]) { t += ' · ' + dmy(r[kt]); break; } }
      return Array.from(t).slice(0, 200).join('');
    }
  }
  return 'Data #' + (Object.values(r)[0] ?? '?');
}

/** Simpan salinan baris ke tempat sampah sebelum dihapus */
export async function arsipHapus(sesi, tabel, pk, id, anak = {}, label = null) {
  try {
    const row = await q1(`SELECT * FROM ${tabel} WHERE ${pk} = $1`, [id]);
    if (!row) return false;
    const dt = { row, anak: {} };
    for (const [tb, fk] of Object.entries(anak)) dt.anak[tb] = { fk, baris: await q(`SELECT * FROM ${tb} WHERE ${fk} = $1`, [id]) };
    await qp('INSERT INTO tempat_sampah (tabel, kolom_pk, id_data, label, data_json, dihapus_oleh) VALUES (?,?,?,?,?,?)',
      [tabel, pk, String(id), label || labelBaris(row), JSON.stringify(dt), namaPengguna(sesi)]);
    return true;
  } catch { return false; }
}

/** UPDATE dengan pencatatan nilai sebelum -> sesudah (pengganti MantisStmt) */
export async function updateTercatat(sesi, tabel, pk, id, sqlUpdate, params) {
  let sebelum = null;
  try { sebelum = await q1(`SELECT * FROM ${tabel} WHERE ${pk} = $1`, [id]); } catch { /* lewati */ }
  const hasil = await qp(sqlUpdate, params);
  if (sebelum) {
    try {
      const sesudah = await q1(`SELECT * FROM ${tabel} WHERE ${pk} = $1`, [id]);
      const beda = {};
      for (const [k, v] of Object.entries(sesudah || {})) {
        if (['created_at', 'updated_at'].includes(k)) continue;
        const lama = sebelum[k] ?? null;
        if (String(lama ?? '') !== String(v ?? '')) beda[k] = [lama, v];
      }
      if (Object.keys(beda).length) {
        await qp('INSERT INTO log_perubahan (tabel, id_data, label, perubahan_json, diubah_oleh) VALUES (?,?,?,?,?)',
          [tabel, String(id), labelBaris(sesudah), JSON.stringify(beda), namaPengguna(sesi)]);
      }
    } catch { /* lewati */ }
  }
  return hasil;
}

// ---------- Kop cetak gaya lembar kerja (kopExcel) ----------
export function kopExcelCss() {
  return `<style>
  table.kop-xl{width:100%;border-collapse:collapse;font-family:Calibri,Arial,sans-serif;color:#000;table-layout:fixed;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  table.kop-xl td{border:0;padding:0;background:#fff!important}
  table.kop-xl td.xl-logo{width:13%;border:1.5px solid #000;border-right:1.5px solid #000;text-align:center;vertical-align:middle;padding:6px 4px}
  table.kop-xl td.xl-logo img{width:62%;max-width:62px;height:auto;display:block;margin:0 auto}
  table.kop-xl td.xl-judul{border:1.5px solid #000;border-left:0;text-align:center;vertical-align:middle;font-weight:800;font-size:15pt;padding:8px 10px;line-height:1.25}
  table.kop-xl td.xl-judul small{display:block;font-size:8.5pt;font-weight:600;margin-top:3px}
  table.kop-xl td.xl-lbl{width:12%;font-size:8pt;padding:3px 6px;white-space:nowrap;border-top:1px solid #000;border-bottom:1px solid #000;border-left:1px solid #000;border-right:1px solid #000}
  table.kop-xl td.xl-val{width:17%;font-size:8pt;padding:3px 6px;white-space:nowrap;border-top:1px solid #000;border-bottom:1px solid #000;border-right:1.5px solid #000}
  table.kop-xl tr.xl-d:first-child td.xl-lbl, table.kop-xl tr.xl-d:first-child td.xl-val{border-top:1.5px solid #000}
  table.kop-xl tr.xl-d:last-child td.xl-lbl, table.kop-xl tr.xl-d:last-child td.xl-val{border-bottom:1.5px solid #000}
  table.kop-xl td.xl-bawah{border:1.5px solid #000;border-top:0;font-weight:800;text-align:center;font-size:17pt;padding:6px 8px}
  table.kop-xl td.xl-bawah.kiri{text-align:left;font-size:10pt;padding:5px 8px}
  </style>`;
}
export function kopExcel(judul, dok = [], barisBawah = [], subjudul = '') {
  const n = Math.max(1, dok.length);
  let s = kopExcelCss() + '<table class="kop-xl"><colgroup><col style="width:13%"><col><col style="width:12%"><col style="width:17%"></colgroup>';
  for (let i = 0; i < n; i++) {
    s += '<tr class="xl-d">';
    if (i === 0) s += `<td class="xl-logo" rowspan="${n}"><img src="/assets/img/logo-heksagon.png" alt="Logo"></td><td class="xl-judul" rowspan="${n}">${h(judul)}${subjudul !== '' ? '<small>' + h(subjudul) + '</small>' : ''}</td>`;
    const d = dok[i] || ['', ''];
    s += `<td class="xl-lbl">${h(d[0])}</td><td class="xl-val">${d[0] !== '' ? ': ' : ''}${h(d[1])}</td></tr>`;
  }
  for (const b of barisBawah) s += `<tr><td class="xl-bawah${b.kiri ? ' kiri' : ''}" colspan="4">${b.html}</td></tr>`;
  return s + '</table>';
}

// ---------- Kop Opsi B (biru tua & kuning) ----------
export function kopOpsiBCss() {
  return `<style>
        .kopb{width:100%;margin:0 0 6px;font-family:Inter,Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;color:#111827}
        .kopb .kb-atas{display:flex;align-items:center;gap:14px;padding-bottom:7px}
        .kopb .kb-atas img{width:56mm!important;max-width:56mm!important;height:auto!important;flex:0 0 56mm;margin:0!important;display:block}
        .kopb .kb-atas{width:100%;padding:6px 10px 8px}.kopb .kb-pt{min-width:0;flex:1 1 auto}
        .kopb .kb-pt{flex:1;border-left:3px solid #f7d030;padding-left:12px}
        .kopb .kb-pt b{display:block;font-size:14pt;color:#172033}
        .kopb .kb-pt span{font-size:7.5pt;color:#4b5563;line-height:1.5}
        .kopb table.kb-dok{border:1.5px solid #172033;border-collapse:collapse;font-size:7.5pt;min-width:56mm;width:auto!important}
        .kopb table.kb-dok td{border:1px solid #172033!important;padding:2px 7px!important;color:#172033!important;background:#fff!important}
        .kopb table.kb-dok td:first-child{font-weight:700;background:#172033!important;color:#fff!important}
        .kopb .kb-bar{background:#172033;color:#fff;display:flex;justify-content:space-between;align-items:center;padding:7px 13px;border-bottom:4px solid #f7d030}
        .kopb .kb-bar b{font-size:12pt;letter-spacing:.4px}.kopb .kb-bar span{font-size:9pt;font-weight:700;color:#f7d030}
        .paper-sheet .form-table .data-header th,.paper-sheet .form-table thead th{background:#172033;color:#fff;border-color:#172033;border-bottom:3px solid #f7d030;-webkit-print-color-adjust:exact;print-color-adjust:exact}
        @media print{
          .kopb .kb-atas{gap:10px;padding:4px 6px 6px}
          .kopb .kb-atas img{width:44mm!important;max-width:44mm!important;flex-basis:44mm}
          .kopb .kb-pt{padding-left:9px;border-left-width:2.5px}
          .kopb .kb-pt b{font-size:11pt;white-space:nowrap}
          .kopb .kb-pt span{font-size:6.2pt;line-height:1.45}
          .kopb table.kb-dok{font-size:6.3pt!important;min-width:44mm}
          .kopb table.kb-dok td{padding:1.5px 5px!important;white-space:nowrap;font-size:6.3pt!important;line-height:1.25!important;height:auto!important}
          .kopb .kb-bar{padding:6px 11px;border-bottom-width:3px}
          .kopb .kb-bar b{font-size:10pt}.kopb .kb-bar span{font-size:8pt}
        }
        @media print{
          *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
          .table-mantis th,.table-workshop th,.dt-table th,.form-table .data-header th,.form-table th{background:#172033!important;color:#fff!important;border-color:#172033!important;border-bottom:3px solid #f7d030!important}
        }
        </style>`;
}
export function kopOpsiB(judul, kanan = '', dok = []) {
  let s = kopOpsiBCss() + '<div class="kopb"><div class="kb-atas"><img src="/assets/img/logo-axel-roxbond-horizontal.png" alt="AXEL - ROXBOND">'
    + '<div class="kb-pt"><b>PT. MAJUPERKASA INDONESIA</b><span>Jl. Raya Bentok Kampung, RT 001 RW 001, Kec. Bati-Bati, Kab. Tanah Laut, Kalimantan Selatan<br>Divisi Engineering &amp; Sipil · Telp: 0851 0687 1555 / 0853 4886 5555</span></div>';
  if (dok.length) { s += '<table class="kb-dok">'; for (const d of dok) s += `<tr><td>${h(d[0])}</td><td>${h(d[1])}</td></tr>`; s += '</table>'; }
  return s + `</div><div class="kb-bar"><b>${h(judul)}</b><span>${h(kanan)}</span></div></div>`;
}
export const kopLaporanCetak = (judul, subjudul = '') => '<div class="kop-laporan-cetak">' + kopOpsiB(judul, String(subjudul).toUpperCase(), []) + '</div>';

/** Durasi menit Start -> Finish (lewat tengah malam = +1 hari) */
export function hitungDurasiMenit(tglMulai, wktMulai, tglSelesai, wktSelesai) {
  if (!tglMulai || !wktMulai || !wktSelesai) return 0;
  const a = new Date(`${tglMulai}T${wktMulai}Z`).getTime();
  let b = new Date(`${tglSelesai || tglMulai}T${wktSelesai}Z`).getTime();
  if (isNaN(a) || isNaN(b)) return 0;
  if (b < a) b += 86400000;
  return Math.round((b - a) / 60000);
}


// ---------- Surat Keterlambatan: nama kolom database <-> nama yang dipakai halaman ----------
// (Versi PHP menyimpan ke nama kolom yang tidak ada, sehingga tanggal/jam/alasan hilang. Di sini dipetakan dengan benar.)
export function aliasTelat(r) {
  if (!r) return r;
  return { ...r, tanggal_terlambat: r.tanggal_telat, jam_masuk: r.jam_tiba, alasan: r.alasan_telat,
    status_persetujuan: r.keputusan_masuk === 'Disetujui Masuk Kerja' ? '' : r.keputusan_masuk };
}
