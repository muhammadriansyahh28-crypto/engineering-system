// =====================================================================
// PENGGANTI FUNGSI BAWAAN PHP (dipakai halaman hasil terjemahan template)
// Perilakunya dibuat semirip mungkin dengan PHP.
// =====================================================================
import { sekarangWita } from './format';
export { h, js, jsHex, qs, nf, sub } from './php';

export const _int = (v) => { if (v === true) return 1; if (v === null || v === undefined || v === false) return 0; const n = parseInt(String(v).trim(), 10); return isNaN(n) ? 0 : n; };
export const _float = (v) => { const n = parseFloat(String(v ?? '').trim()); return isNaN(n) ? 0 : n; };
export const _lower = (s) => String(s ?? '').toLowerCase();
export const _upper = (s) => String(s ?? '').toUpperCase();
export const _trim = (s, ch) => (ch ? String(s ?? '').replace(new RegExp(`^[${ch.replace(/[\]\\^-]/g, '\\$&')}]+|[${ch.replace(/[\]\\^-]/g, '\\$&')}]+$`, 'g'), '') : String(s ?? '').trim());
export const _ltrim = (s) => String(s ?? '').replace(/^\s+/, '');
export const _rtrim = (s) => String(s ?? '').replace(/\s+$/, '');
export const _count = (a) => (Array.isArray(a) ? a.length : a && typeof a === 'object' ? Object.keys(a).length : 0);
export const _empty = (v) => v === undefined || v === null || v === false || v === '' || v === 0 || v === '0' || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && v !== null && !Object.keys(v).length);
export const _isset = (...v) => v.every((x) => x !== undefined && x !== null);
export const _implode = (sep, arr) => (Array.isArray(sep) ? sep.join(arr ?? '') : _vals(arr).join(sep));
export const _explode = (sep, s) => String(s ?? '').split(sep);
export const _in = (x, arr) => _vals(arr).some((y) => y == x); // eslint-disable-line eqeqeq
export const _substr = (s, a, n) => { s = String(s ?? ''); if (a < 0) a = Math.max(0, s.length + a); return n === undefined ? s.slice(a) : n < 0 ? s.slice(a, s.length + n) : s.slice(a, a + n); };
export const _nl2br = (s) => String(s ?? '').replace(/\r\n|\r|\n/g, (m) => '<br />' + m);
export const _ucwords = (s) => String(s ?? '').replace(/(^|\s)(\S)/g, (_, a, b) => a + b.toUpperCase());
export const _ucfirst = (s) => { s = String(s ?? ''); return s.charAt(0).toUpperCase() + s.slice(1); };
export const _repeat = (s, n) => String(s).repeat(Math.max(0, n));
export const _pad = (s, n, c = ' ', kiri = 1) => (kiri === 0 ? String(s).padStart(n, c) : String(s).padEnd(n, c));
export const STR_PAD_LEFT = 0;
export const _round = (v, d = 0) => Math.round(Number(v) * 10 ** d) / 10 ** d;
export const _len = (s) => Array.from(String(s ?? '')).length;
export const _stripos = (h, n) => { const i = String(h ?? '').toLowerCase().indexOf(String(n).toLowerCase()); return i < 0 ? false : i; };
export const _strpos = (h, n) => { const i = String(h ?? '').indexOf(String(n)); return i < 0 ? false : i; };
export const _contains = (h, n) => String(h ?? '').includes(n);
export const _replace = (a, b, s) => { let r = String(s ?? ''); const A = Array.isArray(a) ? a : [a]; A.forEach((x, i) => { r = r.split(x).join(Array.isArray(b) ? b[i] ?? '' : b); }); return r; };
export const _vals = (a) => (Array.isArray(a) ? a : a && typeof a === 'object' ? Object.values(a) : []);
export const _values = _vals;
export const _keys = (a) => (Array.isArray(a) ? a.map((_, i) => i) : Object.keys(a || {}));
export const _entries = (a) => (Array.isArray(a) ? a.map((v, i) => [i, v]) : Object.entries(a || {}));
export const _map = (fn, a) => _vals(a).map(fn);
export const _filter = (a, fn = Boolean) => _vals(a).filter(fn);
export const _merge = (...a) => (a.every(Array.isArray) ? [].concat(...a) : Object.assign({}, ...a));
export const _end = (a) => { const v = _vals(a); return v.length ? v[v.length - 1] : false; };
export const _first = (a) => { const v = _vals(a); return v.length ? v[0] : false; };
export const _slice = (a, s, n) => _vals(a).slice(s, n === undefined ? undefined : s + n);
export const _sum = (a) => _vals(a).reduce((x, y) => x + Number(y || 0), 0);
export const _unique = (a) => [...new Set(_vals(a))];
export const _column = (a, k) => _vals(a).map((r) => r?.[k]);
export const _isnum = (v) => v !== '' && v !== null && !isNaN(Number(v));
export const _haskey = (k, a) => a != null && Object.prototype.hasOwnProperty.call(a, k);
export const _reverse = (a) => [..._vals(a)].reverse();
export const _arr = (v) => (Array.isArray(v) ? v : v == null ? [] : [v]);
export const _addslashes = (s) => String(s ?? '').replace(/([\\'"])/g, '\\$1');
export const _basename = (s) => String(s ?? '').split(/[\\/]/).pop();
export const _false = () => false;
export const _noop = () => {};

// ---------- Tanggal (zona WITA, tanpa jam server) ----------
/** strtotime -> detik Unix (diperlakukan sebagai waktu "lokal" WITA, disimpan dalam UTC semu) */
export function _strtotime(s, dasar) {
  if (s === null || s === undefined || s === '') return false;
  s = String(s).trim();
  let base = dasar !== undefined ? dasar : null;
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/);
  let t;
  if (m) { t = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)) / 1000; s = s.slice(m[0].length).trim(); }
  else if ((m = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/))) { const n = sekarangWita(); const [y, mo, d] = n.tanggal.split('-').map(Number); return Date.UTC(y, mo - 1, d, +m[1], +m[2], +(m[3] || 0)) / 1000; }
  else if (s === 'now' || s === 'today' || /^[+-]/.test(s)) { const n = sekarangWita(); const [y, mo, d] = n.tanggal.split('-').map(Number); const [hh, mi, ss] = n.jam.split(':').map(Number); t = base ?? Date.UTC(y, mo - 1, d, s === 'today' ? 0 : hh, s === 'today' ? 0 : mi, s === 'today' ? 0 : ss) / 1000; if (s === 'now' || s === 'today') return t; }
  else { const x = Date.parse(s); return isNaN(x) ? false : x / 1000; }
  const r = /([+-]\s*\d+)\s*(day|days|month|months|year|years|week|weeks|hour|hours|minute|minutes|min)/gi;
  let mm;
  while ((mm = r.exec(s))) {
    const n = parseInt(mm[1].replace(/\s/g, ''), 10), u = mm[2].toLowerCase(), d = new Date(t * 1000);
    if (u.startsWith('day')) d.setUTCDate(d.getUTCDate() + n);
    else if (u.startsWith('week')) d.setUTCDate(d.getUTCDate() + 7 * n);
    else if (u.startsWith('month')) d.setUTCMonth(d.getUTCMonth() + n);
    else if (u.startsWith('year')) d.setUTCFullYear(d.getUTCFullYear() + n);
    else if (u.startsWith('hour')) d.setUTCHours(d.getUTCHours() + n);
    else d.setUTCMinutes(d.getUTCMinutes() + n);
    t = d.getTime() / 1000;
  }
  return t;
}
const HARI_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const BULAN_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** date(format, timestamp) — timestamp dari _strtotime; tanpa timestamp = sekarang WITA */
export function _date(fmt, ts) {
  if (ts === false) ts = 0;
  if (ts === undefined || ts === null) ts = _strtotime('now');
  const d = new Date(Number(ts) * 1000), p = (n, l = 2) => String(n).padStart(l, '0');
  const map = {
    d: () => p(d.getUTCDate()), j: () => d.getUTCDate(), m: () => p(d.getUTCMonth() + 1), n: () => d.getUTCMonth() + 1, Y: () => d.getUTCFullYear(), y: () => p(d.getUTCFullYear() % 100),
    H: () => p(d.getUTCHours()), G: () => d.getUTCHours(), i: () => p(d.getUTCMinutes()), s: () => p(d.getUTCSeconds()), N: () => d.getUTCDay() || 7, w: () => d.getUTCDay(),
    t: () => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(), D: () => HARI_EN[d.getUTCDay()], M: () => BULAN_EN[d.getUTCMonth()],
  };
  let o = '';
  for (let i = 0; i < fmt.length; i++) { const c = fmt[i]; if (c === '\\') { o += fmt[++i] ?? ''; continue; } o += map[c] ? map[c]() : c; }
  return o;
}
export const _checkdate = (m, d, y) => { const x = new Date(Date.UTC(y, m - 1, d)); return x.getUTCMonth() === m - 1 && x.getUTCDate() === d; };
export const _s = (v) => (v === null || v === undefined || v === false ? '' : v === true ? '1' : v);
export const _jsondecode = (s) => { try { return JSON.parse(s); } catch { return null; } };
export const _fill = (a, n, v) => Array(n).fill(v);
export const _isnull = (v) => v === null || v === undefined;
export const _strcasecmp = (a, b) => { a = String(a ?? '').toLowerCase(); b = String(b ?? '').toLowerCase(); return a < b ? -1 : a > b ? 1 : 0; };
