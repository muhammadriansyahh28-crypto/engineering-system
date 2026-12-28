// =====================================================================
// MODE PRATINJAU & CETAK MASSAL (terjemahan includes/pratinjau.php)
// Halaman cetak dipanggil dari Live Preview (POST + ?preview=1) atau Cetak Massal (?massal)
// =====================================================================
import { q1 } from './db';

export function modeCetak(req) {
  const sp = new URL(req.url).searchParams;
  const kosong = sp.has('kosong');   // formulir kosong untuk dicetak & diisi tangan
  return { pratinjau: kosong || (req.method === 'POST' && sp.has('preview')), massal: sp.has('massal'), kosong };
}
const SISIP = '<script>window.print=function(){};</script><style>'
  + '.no-print-bar{display:none!important}'
  + 'html,body{background:#fff!important;margin:0!important;padding:0!important;min-height:0!important;height:auto!important;overflow:hidden!important}'
  + '.paper-a4,.paper-a4-portrait{margin:0 auto!important;box-shadow:none!important;min-height:0!important;height:auto!important}'
  + '.sheet{margin:0 auto!important}</style>';
// Formulir kosong: tanda strip "-" pengganti data kosong dihapus supaya kolom benar-benar kosong
const SISIP_KOSONG = '<script>(function(){function b(){var w=document.createTreeWalker(document.body||document,NodeFilter.SHOW_TEXT),n,l=[];while(n=w.nextNode())if(/^\\s*[-\\u2013]\\s*$/.test(n.nodeValue))l.push(n);l.forEach(function(x){x.nodeValue=""})}document.addEventListener("DOMContentLoaded",b);window.addEventListener("load",function(){b();setTimeout(b,300)});})();</script>';
/** Sisipkan gaya pratinjau sebelum </head> bila perlu */
export function olahCetak(html, mode) {
  return mode.kosong ? html.replace(/<\/head>/i, SISIP_KOSONG + '</head>') : mode.pratinjau || mode.massal ? html.replace(/<\/head>/i, SISIP + '</head>') : html;
}
/** Baris data dari isian form + data karyawan yang dipilih */
export async function pratinjauBarisKaryawan(post) {
  const d = Object.fromEntries(Object.entries(post).map(([k, v]) => [k, Array.isArray(v) ? '' : String(v)]));
  let k = { nik: '-', nama_karyawan: '..................', jabatan: '-', departemen: '-' };
  const idk = parseInt(post.id_karyawan || 0, 10);
  if (idk > 0) { const r = await q1('SELECT nik, nama_karyawan, jabatan, departemen FROM karyawan_mpi WHERE id_karyawan = $1', [idk]); if (r) k = r; }
  return { ...d, ...k };
}
