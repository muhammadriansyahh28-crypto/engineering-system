// Fungsi format bersama (pengganti includes/fungsi-umum.php)
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function pecah(tgl) {
  if (!tgl || String(tgl).startsWith('0000-00-00')) return null;
  const m = String(tgl).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
}
export function tglIndo(tgl) {
  const p = pecah(tgl);
  return p ? `${p.d} ${BULAN[p.m - 1]} ${p.y}` : '-';
}
export function hariIndo(tgl) {
  const p = pecah(tgl);
  return p ? HARI[new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay()] : '-';
}
export function namaBulan(n) { return BULAN[n - 1] ?? ''; }

/** Tanggal & jam sekarang di WITA (Asia/Makassar), bebas dari zona waktu server */
export function sekarangWita() {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Makassar', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const o = Object.fromEntries(f.formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { tanggal: `${o.year}-${o.month}-${o.day}`, jam: `${o.hour}:${o.minute}:${o.second}`, tahun: +o.year, bulan: +o.month };
}
export function angka(n, desimal = 0) {
  return Number(n || 0).toLocaleString('id-ID', { minimumFractionDigits: desimal, maximumFractionDigits: desimal });
}

// Nama line pabrik yang seragam (pengganti lineBaku / namaPabrik di PHP)
export function lineBaku(v) {
  const u = String(v ?? '').trim().toUpperCase();
  if (['LINE 1', 'LINE 01', 'LINE1'].includes(u)) return 'LINE 1';
  if (['LINE 2', 'LINE 02', 'LINE2'].includes(u)) return 'LINE 2';
  if (u.includes('MORTAR')) return 'PABRIK MORTAR';
  return u;
}
export function namaPabrik(v) {
  const b = lineBaku(v);
  if (b === '') return '-';
  if (b === 'LINE 1' || b === 'LINE 2') return 'PABRIK ' + b;
  if (b === 'UMUM') return 'PABRIK UMUM';
  return b;
}
/** '2026-12-08' -> '08/12/2026' */
export function tglPendek(tgl) {
  const m = String(tgl || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '-';
}
