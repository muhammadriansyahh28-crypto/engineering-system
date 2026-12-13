// Bilah atas halaman cetak yang SERAGAM: tombol Kembali + Cetak / PDF (tidak ikut tercetak)
export const CSS_BAR_CETAK = `<style>
.no-print-bar{background:#0f172a;color:#fff;padding:11px 22px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;position:sticky;top:0;z-index:100;border-bottom:3px solid #FFC800;font:600 13px Inter,Arial,sans-serif}
.no-print-bar .btn-nav{padding:8px 15px;border-radius:7px;border:none;font:600 13px Inter,Arial,sans-serif;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:7px;color:#fff}
@media print{.no-print-bar{display:none!important}}
</style>`;
export function barCetak(kembaliHref, judul = '') {
  return `<div class="no-print-bar">
  <a href="${kembaliHref}" class="btn-nav" style="background:#334155" onclick="if(history.length>1&&document.referrer){history.back();return false}"><i class="fa-solid fa-arrow-left"></i> Kembali</a>
  <span>${judul}</span>
  <button onclick="window.print()" class="btn-nav" style="background:#0284c7"><i class="fa-solid fa-print"></i> Cetak / PDF</button>
</div>`;
}
