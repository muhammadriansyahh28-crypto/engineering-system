// =====================================================================
// UPLOAD EXCEL MULTI-SHEET & DETEKSI BARIS ABU-ABU (terjemahan upload-kerusakan.php)
// =====================================================================
import { unzipSync, strFromU8 } from 'fflate';
import { q, qp, qp1 } from '@/lib/db';
import { bacaPost, htmlRes, alihkan } from '@/lib/php';
import { halaman, kepala } from '@/lib/kerangka';
import { sesiAdmin } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// ---------- Pembaca XML sederhana ----------
const ent = (s) => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&amp;/g, '&');
const atr = (tag, nama) => { const m = tag.match(new RegExp('(?:^|\\s)' + nama + '="([^"]*)"')); return m ? ent(m[1]) : null; };
const teksT = (xml) => [...xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => ent(m[1])).join('');

function excelColToIndex(h) { let i = 0; for (const c of h.toUpperCase()) i = i * 26 + (c.charCodeAt(0) - 64); return i - 1; }

function parseExcelDate(val) {
  val = String(val ?? '').trim();
  if (val === '' || val.includes('#')) return null;
  if (/^-?\d+(\.\d+)?$/.test(val) && parseFloat(val) > 20000) return new Date((Math.floor(parseFloat(val)) - 25569) * 86400000).toISOString().slice(0, 10);
  const c = val.replace(/\//g, '-');
  let m, y, mo, d;
  if ((m = c.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) [y, mo, d] = [+m[1], +m[2], +m[3]];
  else if ((m = c.match(/^(\d{1,2})-(\d{1,2})-(\d{2,4})/))) { [d, mo, y] = [+m[1], +m[2], +m[3]]; if (y < 100) y += 2000; }
  else { const t = Date.parse(val); if (isNaN(t)) return null; const x = new Date(t); [y, mo, d] = [x.getFullYear(), x.getMonth() + 1, x.getDate()]; }
  if (!(mo >= 1 && mo <= 12 && d >= 1 && d <= 31) || y < 2020) return null;
  return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
function parseExcelTime(val, def = '08:00:00') {
  val = String(val ?? '').trim();
  if (val === '' || val.includes('#')) return def;
  if (/^-?\d+(\.\d+)?$/.test(val)) {
    const f = parseFloat(val), frac = f - Math.floor(f), det = Math.round(frac * 86400);
    return `${String(Math.floor(det / 3600) % 24).padStart(2, '0')}:${String(Math.floor((det % 3600) / 60)).padStart(2, '0')}:00`;
  }
  if (val.includes(':')) { const p = val.split(':'); return `${String(parseInt(p[0], 10) || 0).padStart(2, '0')}:${String(parseInt(p[1] ?? 0, 10) || 0).padStart(2, '0')}:00`; }
  return def;
}

/** Baca semua sheet + deteksi baris abu-abu murni (dari kolom A/B) */
function bacaXlsx(buf) {
  let zip;
  try { zip = unzipSync(buf); } catch { return false; }
  const ambil = (n) => (zip[n] ? strFromU8(zip[n]) : null);

  // 1. Gaya: fill abu-abu
  const abuStyle = new Set();
  const styles = ambil('xl/styles.xml');
  if (styles) {
    const fillsBlok = (styles.match(/<fills[^>]*>([\s\S]*?)<\/fills>/) || [])[1] || '';
    const fills = [...fillsBlok.matchAll(/<fill>([\s\S]*?)<\/fill>|<fill\/>/g)].map((m) => m[1] || '');
    const isAbu = fills.map((f) => {
      const pf = f.match(/<patternFill([^>]*)>([\s\S]*?)<\/patternFill>/);
      if (!pf || atr(pf[1], 'patternType') !== 'solid') return false;
      const fg = pf[2].match(/<fgColor([^>]*)\/?>/); if (!fg) return false;
      const rgb = (atr(fg[1], 'rgb') || '').toUpperCase(), theme = atr(fg[1], 'theme') || '', tint = parseFloat(atr(fg[1], 'tint') || 0);
      if (theme === '0' && tint < -0.05) return true;
      if (theme === '1' && tint > 0.05 && tint < 0.95) return true;
      if (rgb.length === 8 && !['FFFFFFFF', '00000000', 'FF000000'].includes(rgb)) { const r = rgb.slice(2, 4), g = rgb.slice(4, 6), b = rgb.slice(6, 8); if (r === g && g === b) return true; }
      return false;
    });
    const xfsBlok = (styles.match(/<cellXfs[^>]*>([\s\S]*?)<\/cellXfs>/) || [])[1] || '';
    [...xfsBlok.matchAll(/<xf\b([^>]*?)(?:\/>|>[\s\S]*?<\/xf>)/g)].forEach((m, i) => { if (isAbu[parseInt(atr(m[1], 'fillId') || 0, 10)]) abuStyle.add(i); });
  }
  // 2. Shared strings
  const ss = []; const ssXml = ambil('xl/sharedStrings.xml');
  if (ssXml) for (const m of ssXml.matchAll(/<si>([\s\S]*?)<\/si>|<si\/>/g)) ss.push(m[1] ? teksT(m[1]) : '');
  // 3. Relasi
  const rels = {}; const relXml = ambil('xl/_rels/workbook.xml.rels') || '';
  for (const m of relXml.matchAll(/<Relationship\b([^>]*)\/?>/g)) { let t = atr(m[1], 'Target') || ''; if (t.startsWith('/')) t = t.replace(/^\/+/, ''); else if (!t.startsWith('xl/')) t = 'xl/' + t; rels[atr(m[1], 'Id')] = t; }
  // 4. Sheet
  const hasil = {}; const wb = ambil('xl/workbook.xml') || '';
  for (const m of wb.matchAll(/<sheet\b([^>]*)\/?>/g)) {
    const nama = atr(m[1], 'name'), rid = atr(m[1], 'r:id'); const isi = rels[rid] ? ambil(rels[rid]) : null;
    if (!isi) continue;
    const rows = [];
    for (const rm of isi.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
      const cells = {}; let abu = false;
      for (const cm of rm[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const ref = atr(cm[1], 'r') || ''; const huruf = (ref.match(/^[A-Z]+/) || [])[0];
        const col = huruf ? excelColToIndex(huruf) : Object.keys(cells).length;
        if ((col === 0 || col === 1) && abuStyle.has(parseInt(atr(cm[1], 's') || 0, 10))) abu = true;
        const t = atr(cm[1], 't') || '', badan = cm[2] || '';
        const v = (badan.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
        cells[col] = t === 's' ? ss[parseInt(v, 10)] ?? '' : t === 'inlineStr' ? teksT(badan) : v !== undefined ? ent(v) : '';
      }
      if (Object.keys(cells).length) rows.push({ cells, abu });
    }
    hasil[nama] = rows;
  }
  return hasil;
}

export async function GET(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  return htmlRes(await tampil(req, sesi, '', '', []));
}

export async function POST(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const { post, files } = await bacaPost(req);
  let pesan = '', error = '';
  const log = [];
  const file = files.file_laporan?.[0];
  if (!file || !file.size) error = 'Gagal mengunggah file.';
  else if (!/\.xlsx$/i.test(file.name)) error = 'Harap unggah file berformat Excel asli (.xlsx) agar warna abu-abu penanda dokumen terbaca otomatis.';
  else {
    const semua = bacaXlsx(new Uint8Array(await file.arrayBuffer()));
    if (!semua || !Object.keys(semua).length) error = 'Gagal membuka file Excel (.xlsx). Pastikan file tidak rusak.';
    else {
      if (post.reset_lama !== undefined) await q('TRUNCATE TABLE riwayat_perbaikan RESTART IDENTITY');
      const cacheMesin = new Map();
      const idMesin = async (nama, line) => {
        if (cacheMesin.has(nama)) return cacheMesin.get(nama);
        let r = await qp1('SELECT id_mesin FROM mesin WHERE nama_unit = ? ORDER BY id_mesin LIMIT 1', [nama]);
        if (!r) r = await qp1("INSERT INTO mesin (nama_unit, type_mesin, lokasi) VALUES (?, 'Standard', ?) RETURNING id_mesin", [nama, line]);
        cacheMesin.set(nama, r.id_mesin); return r.id_mesin;
      };
      let total = 0, totalDoc = 0, sheetDiproses = 0;
      for (const [namaSheet, rows] of Object.entries(semua)) {
        if (!/daily report/i.test(namaSheet)) continue;
        const line = /line 02|line 2/i.test(namaSheet) ? 'Line 02' : 'Line 01';
        const antre = []; let jml = 0, jmlDoc = 0;
        for (const { cells, abu } of rows) {
          const k0 = String(cells[0] ?? '').trim(), lok = String(cells[1] ?? '').trim();
          if (k0 === '' && lok === '') continue;
          if (k0.toLowerCase() === 'tanggal' || lok.toLowerCase() === 'location') continue;
          if (/laporan|bulan/i.test(k0)) continue;
          const tgl = parseExcelDate(k0);
          if (!tgl || lok === '') continue;
          const id = await idMesin(lok, line);
          const tr = String(cells[2] ?? '-').trim(), ac = String(cells[3] ?? 'Perbaikan rutin').trim(), sp = String(cells[4] ?? 'TIDAK ADA').trim();
          let st = String(cells[9] ?? '').trim(); if (st === '' || st.toLowerCase() === 'status') st = 'Perbaikan';
          const tk = String(cells[10] ?? 'Tim Teknik').trim(), rm = String(cells[12] ?? '-').trim();
          antre.push([id, line, tgl, tr === '' ? '-' : tr, ac === '' ? 'Perbaikan' : ac, sp === '' ? 'TIDAK ADA' : sp, parseExcelTime(cells[5], '08:00:00'),
            parseExcelDate(cells[6]) ?? tgl, parseExcelTime(cells[7], '17:00:00'), st, tk === '' ? 'Tim Teknik' : tk, rm === '' ? '-' : rm, abu ? 1 : 0]);
          jml++; if (abu) jmlDoc++;
        }
        for (let i = 0; i < antre.length; i += 200) {
          const pot = antre.slice(i, i + 200);
          await qp('INSERT INTO riwayat_perbaikan (id_mesin, line_perbaikan, tanggal_mulai, trouble, action, spare_part, waktu_mulai, tanggal_selesai, waktu_selesai, status, technician, keterangan, ada_berkas_dokumen) VALUES '
            + pot.map(() => '(' + Array(13).fill('?').join(',') + ')').join(','), pot.flat());
        }
        total += jml; totalDoc += jmlDoc;
        if (jml > 0) {
          sheetDiproses++;
          log.push(`<strong>${namaSheet.replace(/</g, '&lt;')}</strong> (${line}): <span style='color:#10b981;'>${jml} data</span>${jmlDoc > 0 ? ` | <span style='color:#fbbf24; font-weight:600;'><i class='fa-solid fa-file-circle-check'></i> ${jmlDoc} baris abu-abu (berdokumen)</span>` : ''}`);
        }
      }
      if (total > 0) {
        pesan = `Sukses! Berhasil membaca <strong>${sheetDiproses} sheet</strong> dan memasukkan <strong>${total} data</strong> (terdeteksi akurat <strong>${totalDoc} baris abu-abu</strong> yang memiliki berkas dokumen).`;
        await catatLog(sesi, { aksi: 'UPLOAD', keterangan: `Upload Excel kerusakan: ${total} data dari ${sheetDiproses} sheet${post.reset_lama !== undefined ? ' (data lama dibersihkan)' : ''}`, modul: 'Upload Laporan Kerusakan', halaman: 'upload-kerusakan' });
      } else error = 'Tidak ada data laporan valid yang ditemukan di dalam file Excel.';
    }
  }
  return htmlRes(await tampil(req, sesi, pesan, error, log));
}

async function tampil(req, sesi, pesan, error, log) {
  const isi = `${kepala(sesi, 'Upload Otomatis Excel Multi-Sheet & Deteksi Dokumen')}
<div class="content-body"><div class="panel" style="max-width: 780px; margin: 0 auto; padding: 40px;">
  <div style="text-align: center; font-size: 52px; color: #10b981; margin-bottom: 15px;"><i class="fa-solid fa-file-excel"></i></div>
  <h2 style="font-size: 19px; color: #fff; margin-bottom: 8px; text-align: center;">Import Semua Sheet Excel (.xlsx) &amp; Sinkronisasi Dokumen</h2>
  <p style="color: var(--text-muted); font-size: 13px; margin-bottom: 25px; text-align: center; line-height: 1.6;">Sistem otomatis membaca semua sheet <b>Daily Report</b>, mendeteksi <b>Line 01 / Line 02</b>, serta hanya menandai baris berwarna <b>abu-abu murni</b> (mengabaikan warna kuning/lainnya) sebagai data yang <b>Memiliki Berkas Dokumen Resmi</b>.</p>
  ${pesan ? `<div style="background: rgba(16, 185, 129, 0.15); border: 1px solid #10b981; color: #10b981; padding: 15px; border-radius: 10px; margin-bottom: 20px; font-size: 13px;"><i class="fa-solid fa-circle-check"></i> ${pesan}
    ${log.length ? `<div style="margin-top: 12px; padding-top: 10px; border-top: 1px dashed rgba(16, 185, 129, 0.4); color: #e2e8f0; font-size: 12px; max-height: 220px; overflow-y: auto;"><div style="font-weight: 700; margin-bottom: 6px; color: #fff;">Rincian Sheet &amp; Deteksi Baris Abu-Abu:</div><ul style="margin: 0; padding-left: 18px; line-height: 1.7;">${log.map((l) => `<li>${l}</li>`).join('')}</ul></div>` : ''}</div>` : ''}
  ${error ? `<div style="background: rgba(239, 68, 68, 0.15); border: 1px solid #ef4444; color: #ef4444; padding: 14px; border-radius: 10px; margin-bottom: 20px; font-size: 13px; font-weight: 600;"><i class="fa-solid fa-circle-xmark"></i> ${error}</div>` : ''}
  <form action="" method="POST" enctype="multipart/form-data">
    <div style="border: 2px dashed var(--card-border); padding: 30px; border-radius: 12px; margin-bottom: 20px; background: rgba(11, 15, 25, 0.45); text-align: center;">
      <label style="display: block; font-size: 13px; font-weight: 600; color: #fff; margin-bottom: 10px;">Pilih File Master Excel (.xlsx)</label>
      <input type="file" name="file_laporan" accept=".xlsx" required style="color: var(--text-muted); font-size: 13px;">
    </div>
    <div style="background: rgba(16, 23, 38, 0.6); padding: 14px 18px; border-radius: 10px; border: 1px solid var(--card-border); margin-bottom: 25px;">
      <label style="display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: #f8fafc; cursor: pointer;"><input type="checkbox" name="reset_lama" value="1" checked style="width: 16px; height: 16px; accent-color: #ef4444;"><span>Bersihkan data lama sebelum import (Wajib dicentang agar hasil deteksi warna abu-abu terbaru menggantikan yang lama)</span></label>
    </div>
    <div style="display: flex; gap: 15px; justify-content: center;">
      <a href="/laporan" class="btn-action" style="background: rgba(16, 23, 38, 0.85); border: 1px solid var(--card-border);"><i class="fa-solid fa-arrow-left"></i> Kembali ke Laporan</a>
      <button type="submit" class="btn-action" style="background: linear-gradient(135deg, #059669, #10b981); padding: 12px 24px;"><i class="fa-solid fa-bolt"></i> Upload &amp; Sinkronkan Semua Sheet</button>
    </div>
  </form>
</div></div>`;
  return halaman({ req, sesi, judul: 'Upload Massal Excel & Sinkronisasi Dokumen', isi });
}
