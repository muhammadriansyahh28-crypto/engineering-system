// CETAK BEBERAPA SURAT SEKALIGUS (terjemahan cetak-massal.php)
import { h, htmlRes, alihkan } from '@/lib/php';
import { sesiAdmin } from '@/lib/fungsi';

export const dynamic = 'force-dynamic';
const PETA = { ijin: ['/cetak-ijin-keluar', 'Surat Ijin Keluar / Pulang'], sjc: ['/cetak-surat-jalan-cuti', 'Surat Jalan Cuti'], telat: ['/cetak-keterlambatan', 'Surat Keterlambatan'], bast: ['/cetak-bast', 'BAST Tooling'] };

export async function GET(req) {
  if (!(await sesiAdmin())) return alihkan(req, '/login');
  const sp = new URL(req.url).searchParams;
  const jenis = sp.get('jenis') || '';
  if (!PETA[jenis]) return htmlRes('Jenis surat tidak dikenal.', 400);
  const ids = [...new Set(String(sp.get('ids') || '').split(',').map((x) => parseInt(x, 10)).filter((x) => x > 0))].slice(0, 40);
  if (!ids.length) return htmlRes('Belum ada surat yang dipilih.');
  const [url, nama] = PETA[jenis];
  return htmlRes(`<!DOCTYPE html>
<html lang="id"><head><meta charset="UTF-8"><title>Cetak ${ids.length} ${h(nama)}</title>
<style>
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { margin: 0; background: #1e293b; font-family: Arial, sans-serif; }
    .bar { position: sticky; top: 0; z-index: 5; background: #0b1120; color: #fff; padding: 10px 18px; display: flex; gap: 12px; align-items: center; justify-content: space-between; border-bottom: 3px solid #f7d030; font-size: 13px; }
    .bar button, .bar a { background: linear-gradient(135deg,#0ea5e9,#0284c7); color: #fff; border: 0; padding: 8px 16px; border-radius: 8px; font-weight: 700; cursor: pointer; text-decoration: none; font-size: 13px; }
    .bar a.k { background: #334155; }
    .kertas { width: 210mm; margin: 14px auto; background: #fff; box-shadow: 0 6px 24px rgba(0,0,0,.4); }
    iframe { display: block; width: 210mm; border: 0; background: #fff; }
    @media print { body { background: #fff; } .bar { display: none; } .kertas { margin: 0; box-shadow: none; } iframe { break-inside: avoid; } }
</style></head><body>
<div class="bar"><span><b>${ids.length}</b> ${h(nama)} siap dicetak. Gunakan kertas <b>A4</b>, skala 100%, aktifkan <b>Background graphics</b>.</span>
    <span style="display:flex;gap:8px"><a class="k" href="/laporan" onclick="if(window.opener){window.close();return false}if(history.length>1){history.back();return false}">← Kembali</a><button onclick="window.print()">🖨 Cetak semua</button></span></div>
<div class="kertas">
${ids.map((id) => `<iframe src="${url}?id=${id}&massal=1" scrolling="no" onload="try{this.style.height=this.contentDocument.documentElement.scrollHeight+'px'}catch(e){}"></iframe>`).join('\n')}
</div>
</body></html>`);
}
