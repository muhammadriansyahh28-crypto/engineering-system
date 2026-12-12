'use client';
// Keluar otomatis di browser setelah 30 menit tanpa aktivitas
import { useEffect } from 'react';

export default function PenjagaDiam({ menit = 30 }) {
  useEffect(() => {
    // beri tanda ke mantis.js bahwa halaman siap
    window.__mantisSudahSiap = true;
    window.dispatchEvent(new Event('mantis:siap'));
    let dalamTab = false;
    try { dalamTab = window.top !== window.self && !!window.top.MANTIS_SHELL; } catch {}
    let timer;
    // Di dalam ruang kerja (tab), logout otomatis diurus halaman induk
    const ulang = () => { if (dalamTab) { window.top.mantisResetDiam?.(); return; } clearTimeout(timer); timer = setTimeout(() => { window.top.location.href = '/login?timeout=1'; }, menit * 60 * 1000); };
    const ev = ['click', 'keydown', 'mousemove', 'scroll', 'touchstart'];
    ev.forEach((e) => document.addEventListener(e, ulang, { passive: true }));
    ulang();
    // AXEL: breadcrumb otomatis di atas judul halaman (sama dengan axel.js, dijalankan setelah React siap)
    const h1 = document.querySelector('header h1');
    if (h1 && !document.querySelector('.ax-crumb')) {
      const nav = document.createElement('nav'); nav.className = 'ax-crumb';
      nav.innerHTML = '<i class="fa-solid fa-house"></i> Beranda <b>&rsaquo;</b> <span></span>'; nav.querySelector('span').textContent = h1.textContent.trim();
      h1.parentNode.insertBefore(nav, h1);
    }
    // tombol tema (memakai fungsi di mantis.js)
    const tema = (e) => { if (e.target.closest('[data-ganti-tema]')) window.mantisGantiTema?.(); };
    document.addEventListener('click', tema);
    return () => { clearTimeout(timer); ev.forEach((e) => document.removeEventListener(e, ulang)); document.removeEventListener('click', tema); };
  }, [menit]);
  return null;
}
