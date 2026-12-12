// =====================================================================
// KONEKSI DATABASE (pengganti config/database.php)
// - Di Vercel/Neon : memakai driver HTTP Neon (cepat untuk serverless)
// - Di komputer    : bisa memakai Postgres biasa (pg) untuk uji coba
// Tanggal & jam dikembalikan sebagai TEKS (mis. '2026-12-08'), sama seperti PHP,
// supaya tidak bergeser zona waktu.
// =====================================================================
import { neon, types as neonTypes } from '@neondatabase/serverless';

const TEKS = (v) => v;
const OID_TANGGAL = [1082, 1083, 1114, 1184]; // date, time, timestamp, timestamptz
const OID_ANGKA = [1700, 20];                 // numeric, bigint -> angka biasa

function buatTipe(t) {
  return {
    getTypeParser(oid, format) {
      if (OID_TANGGAL.includes(oid)) return TEKS;
      if (OID_ANGKA.includes(oid)) return (v) => (v === null ? null : Number(v));
      return t.getTypeParser(oid, format);
    },
  };
}

// Jaring pengaman: bila tetap ada objek Date, ubah ke teks 'YYYY-MM-DD' / 'YYYY-MM-DD HH:MM:SS'
const d2 = (n) => String(n).padStart(2, '0');
function teksTanggal(d) {
  const t = `${d.getFullYear()}-${d2(d.getMonth() + 1)}-${d2(d.getDate())}`;
  const j = `${d2(d.getHours())}:${d2(d.getMinutes())}:${d2(d.getSeconds())}`;
  return j === '00:00:00' ? t : `${t} ${j}`;
}
function rapikan(rows) {
  if (!Array.isArray(rows)) return rows;
  for (const r of rows) for (const k in r) if (r[k] instanceof Date) r[k] = teksTanggal(r[k]);
  return rows;
}

let jalankan;
async function siapkan() {
  if (jalankan) return jalankan;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL belum diisi (lihat README).');
  if (/neon\.tech/.test(url) && !process.env.PAKAI_PG) {
    // Catatan: driver Neon HANYA memakai pengurai tipe yang dikirim per query (opsi ke-3),
    // opsi 'types' di neon(url, ...) diabaikan. Tanpa ini tanggal menjadi objek Date dan tidak tampil.
    const sql = neon(url);
    const tipe = buatTipe(neonTypes);
    jalankan = async (teks, param) => rapikan(await sql.query(teks, param, { types: tipe }));
  } else {
    // Postgres biasa (lokal)
    const { default: pg } = await import('pg');
    const { Pool, types: pgTypes } = pg;
    const pool = new Pool({ connectionString: url, max: 3, options: '-c timezone=Asia/Makassar' });
    const tipe = buatTipe(pgTypes);
    jalankan = async (teks, param) => rapikan((await pool.query({ text: teks, values: param, types: tipe })).rows);
  }
  return jalankan;
}

/** Jalankan query, hasil = array baris. Parameter memakai $1, $2, ... */
export async function q(teks, param = []) {
  return (await siapkan())(teks, param);
}
/** Ambil satu baris (atau null) */
export async function q1(teks, param = []) {
  const r = await q(teks, param);
  return r[0] ?? null;
}
/** Ambil satu nilai (kolom pertama baris pertama) */
export async function qNilai(teks, param = []) {
  const r = await q1(teks, param);
  return r ? Object.values(r)[0] : null;
}

/** Ubah placeholder gaya PHP (?) menjadi $1, $2, ... (di luar tanda kutip) */
export function ph(sql) {
  let n = 0, out = '', kutip = false;
  for (const c of sql) {
    if (c === "'") kutip = !kutip;
    out += c === '?' && !kutip ? '$' + ++n : c;
  }
  return out;
}
/** Versi q/q1/qNilai yang menerima placeholder ? */
export const qp = (sql, p = []) => q(ph(sql), p);
export const qp1 = (sql, p = []) => q1(ph(sql), p);
export const qpNilai = (sql, p = []) => qNilai(ph(sql), p);
