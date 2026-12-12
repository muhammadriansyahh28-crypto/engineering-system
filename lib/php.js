// =====================================================================
// ALAT BANTU GAYA PHP untuk halaman yang dibuat langsung sebagai HTML
// (dipakai modul hasil terjemahan PHP: Kerusakan Mesin, dst.)
// =====================================================================
import { NextResponse } from 'next/server';

/** htmlspecialchars */
export const h = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
/** json_encode yang aman ditaruh di dalam <script> */
export const js = (v) => JSON.stringify(v ?? null).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
/** http_build_query */
export const qs = (o) => new URLSearchParams(Object.entries(o).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => [k, String(v)])).toString();
/** number_format (pemisah ribuan koma, seperti default PHP) */
export const nf = (n, d = 0, dec = '.', rb = ',') => {
  const x = Number(n || 0).toFixed(d); const [a, b] = x.split('.');
  return a.replace(/\B(?=(\d{3})+(?!\d))/g, rb) + (b ? dec + b : '');
};
/** mb_substr */
export const sub = (s, a, n) => Array.from(String(s ?? '')).slice(a, n === undefined ? undefined : a + n).join('');
/** substr($x,0,5) untuk jam */
export const jam5 = (t) => (t ? String(t).slice(0, 5) : '');
/** date('d/m/Y', strtotime($tgl)) */
export const dmy = (t) => { const m = String(t || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${m[1]}` : ''; };

export const BULAN_KAPITAL = { '01': 'JANUARI', '02': 'FEBRUARI', '03': 'MARET', '04': 'APRIL', '05': 'MEI', '06': 'JUNI', '07': 'JULI', '08': 'AGUSTUS', '09': 'SEPTEMBER', '10': 'OKTOBER', '11': 'NOVEMBER', '12': 'DESEMBER' };
export const BULAN_NAMA = { '01': 'Januari', '02': 'Februari', '03': 'Maret', '04': 'April', '05': 'Mei', '06': 'Juni', '07': 'Juli', '08': 'Agustus', '09': 'September', '10': 'Oktober', '11': 'November', '12': 'Desember' };

/** Isi form POST menjadi objek (nama[] -> array), mirip $_POST */
export async function bacaPost(req) {
  const o = {}; const files = {};
  let fd;
  try { fd = await req.formData(); } catch { return { post: o, files }; }
  for (const [k, v] of fd.entries()) {
    if (typeof v !== 'string') { (files[k.replace(/\[\]$/, '')] ??= []).push(v); continue; }
    if (k.endsWith('[]')) (o[k.slice(0, -2)] ??= []).push(v);
    else o[k] = v;
  }
  return { post: o, files };
}

export const htmlRes = (s, status = 200) => new Response(s, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
export const jsonRes = (o, status = 200) => NextResponse.json(o, { status });
export const alihkan = (req, url) => NextResponse.redirect(new URL(url, req.url), 303);
/** json_encode dengan JSON_HEX_TAG|APOS|AMP — aman ditaruh di atribut HTML ber-kutip tunggal */
export const jsHex = (v) => JSON.stringify(v ?? null).replace(/[<>'&]/g, (c) => '\\u00' + c.charCodeAt(0).toString(16).padStart(2, '0'));
