// =====================================================================
// KERANGKA HALAMAN ADMIN (HTML): sidebar + header + modal notifikasi
// Pengganti include 'sidebar.php', 'header-user.php', 'notif-modal.php'
// =====================================================================
import { qNilai } from './db';
import { h } from './php';
import { NAMA_SISTEM } from './nama';
import { MENU, MENU_BAWAH, HALAMAN_GRUP } from '@/components/menu';

const V = '20261216a';
export const NOTIF_HTML = `<div id="mantisModalOverlay" class="mantis-overlay" role="dialog" aria-modal="true">
    <div class="mantis-modal-box">
        <div id="mantisModalIcon" class="mantis-modal-icon mantis-icon-danger">
            <i class="fa-solid fa-trash-can"></i>
        </div>
        <h3 id="mantisModalTitle" class="mantis-modal-title">Konfirmasi Hapus Data</h3>
        <p id="mantisModalText" class="mantis-modal-text">Apakah Anda yakin ingin menghapus data ini?</p>
        <div class="mantis-modal-actions" id="mantisModalActions">
            <button type="button" id="mantisBtnCancel" class="mantis-btn mantis-btn-cancel">
                <i class="fa-solid fa-xmark"></i> Batal
            </button>
            <button type="button" id="mantisBtnOk" class="mantis-btn mantis-btn-confirm-danger">
                <i class="fa-solid fa-check"></i> Ya, Hapus
            </button>
        </div>
    </div>
</div>`;

function aktif(href, path, sp) {
  const [p, q] = href.split('?');
  if (p !== path) return false;
  const harap = new URLSearchParams(q || '');
  if (p === '/monitoring-sparepart') return (sp.get('line') || '') === (harap.get('line') || '');
  if (p === '/permintaan-barang') return (sp.get('tab') === 'rekapan') === (harap.get('tab') === 'rekapan');
  return true;
}

export async function htmlSidebar(path, sp) {
  let jml = 0;
  try { jml = await qNilai("SELECT COUNT(*)::int FROM monitoring_sparepart WHERE status_pakai = 'Aktif' AND id_sp_mesin IS NOT NULL AND (tanggal_expired - CURRENT_DATE) <= 7"); } catch { /* lewati */ }
  const grup = MENU.map((g) => {
    const buka = g.sub.some(([, hr]) => hr.split('?')[0] === path) || (HALAMAN_GRUP[g.id] || []).includes(path);
    return `<div class="nav-group ${buka ? 'open active' : ''}" id="group-${g.id}">
      <div class="nav-group-title" onclick="toggleNavGroup('group-${g.id}')"><div class="group-label"><i class="fa-solid ${g.ikon}"></i><span>${h(g.judul)}</span>${g.badge && jml > 0 ? `<span style="background:#ef4444;color:#fff;font-size:10px;font-weight:700;padding:1px 6px;border-radius:10px;margin-left:4px">${jml}</span>` : ''}</div><i class="fa-solid fa-chevron-down arrow-icon"></i></div>
      <div class="nav-submenu">${g.sub.map(([l, hr, ik]) => `<a href="${hr}" class="nav-item ${aktif(hr, path, sp) ? 'active' : ''}"><i class="fa-solid ${ik}"></i><span>${h(l)}</span></a>`).join('')}</div></div>`;
  }).join('');
  const bawah = MENU_BAWAH.map(([l, hr, ik], i) => `<a href="${hr}" class="nav-item ${path === hr ? 'active' : ''}"${i === 0 ? ' style="margin-top:8px"' : ''}><i class="fa-solid ${ik}"></i><span>${h(l)}</span></a>`).join('');
  return `<script>try{if(window.top!==window.self&&window.top.MANTIS_SHELL)document.documentElement.classList.add('dalam-tab')}catch(e){}</script>
<button type="button" class="tombol-menu-hp" onclick="mantisToggleMenu()" aria-label="Buka menu"><i class="fa-solid fa-bars"></i></button>
<div class="lapisan-menu-hp" onclick="mantisToggleMenu(false)"></div>
<button type="button" class="tombol-sidebar" id="tombolSidebar" title="Tutup / buka menu samping" aria-label="Tutup atau buka menu samping"><i class="fa-solid fa-chevron-left"></i></button>
<aside class="sidebar"><div class="sidebar-brand"><i class="fa-solid fa-gears"></i><div class="sidebar-brand-teks"><span>${NAMA_SISTEM}</span><small>Engineering &amp; Sipil</small></div></div>
<nav class="nav-menu"><a href="/dashboard-utama" class="nav-item ${path === '/dashboard-utama' ? 'active' : ''}" style="margin-bottom:8px"><i class="fa-solid fa-house"></i><span>Dashboard Utama</span></a>${grup}${bawah}</nav></aside>
<script>(function(){var k="mantis_sidebar_tutup",b=document.body;try{if(localStorage.getItem(k)==="1")b.classList.add("sidebar-tutup")}catch(e){}var t=document.getElementById("tombolSidebar");if(t)t.addEventListener("click",function(){var c=b.classList.toggle("sidebar-tutup");try{localStorage.setItem(k,c?"1":"0")}catch(e){}window.dispatchEvent(new Event("resize"))})})();</script>
<script>function toggleNavGroup(id){var t=document.getElementById(id);if(t)t.classList.toggle('open');}</script>`;
}

export function htmlHeaderUser(sesi) {
  const nama = sesi?.nama_lengkap || sesi?.username || 'Admin';
  const terang = (sesi?.tema ?? 'terang') === 'terang';
  return `<div class="user-profile header-user">
    <img src="/assets/img/logo-axel-horizontal-putih.png" alt="AXEL" class="header-logo-merek header-logo-gelap" style="height:32px;width:auto">
    <img src="/assets/img/logo-axel-horizontal.png" alt="AXEL" class="header-logo-merek header-logo-terang" style="height:32px;width:auto">
    <span class="tombol-tema" role="button" tabindex="0" title="Ganti tema tampilan" onclick="mantisGantiTema()">
      <span class="opsi-gelap ${!terang ? 'aktif' : ''}"><i class="fa-solid fa-moon"></i> <b class="teks-panjang">Gelap</b></span>
      <span class="opsi-terang ${terang ? 'aktif' : ''}"><i class="fa-solid fa-sun"></i> <b class="teks-panjang">Terang</b></span>
    </span>
    <span class="header-user-nama"><i class="fa-solid fa-user-shield"></i> <span class="ax-akun"><b>${h(nama)}</b><small>${h(sesi?.jabatan || 'Admin Engineering')}</small></span></span>
    <a href="/ganti-password" class="header-user-ikon" title="Ganti Password"><i class="fa-solid fa-key"></i></a>
    <a href="/logout" class="btn-logout"><i class="fa-solid fa-right-from-bracket"></i> Keluar</a>
  </div>
  <script>(function(){try{if(window.top!==window.self&&window.top.MANTIS_SHELL)return}catch(e){}const BATAS=30*60*1000;let t;const u=()=>{clearTimeout(t);t=setTimeout(()=>{window.top.location.href='/login?timeout=1'},BATAS)};window.mantisResetDiam=u;['click','keydown','mousemove','scroll','touchstart'].forEach(e=>document.addEventListener(e,u,{passive:true}));u();})();</script>`;
}

/**
 * Halaman lengkap.
 * judul: <title>; head: tambahan di <head> (css/style); isi: HTML di dalam .main-content
 * (sudah termasuk <header> dan .content-body), akhir: HTML/script sebelum </body>
 */
export async function halaman({ req, sesi, judul, head = '', isi, akhir = '', tanpaSidebar = false }) {
  const url = new URL(req.url);
  const sidebar = tanpaSidebar ? '' : await htmlSidebar(url.pathname, url.searchParams);
  const terang = (sesi?.tema ?? 'terang') === 'terang';
  return `<!DOCTYPE html>
<html lang="id"${terang ? ' class="tema-terang"' : ''}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${h(judul)} - ${NAMA_SISTEM}</title>
<link rel="stylesheet" href="/assets/vendor/inter/inter.css">
<link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
<link rel="stylesheet" href="/assets/css/style.css?v=${V}">
<link rel="stylesheet" href="/assets/css/mantis-tema.css?v=${V}">
<link rel="stylesheet" href="/assets/css/notif-modal.css?v=${V}">
${head}
<script>try{if(window.matchMedia('(display-mode: standalone)').matches)document.documentElement.classList.add('app-admin');if(window.matchMedia('(max-width:900px)').matches)document.documentElement.classList.add('tema-terang','hp-terang')}catch(e){}</script>
<link rel="stylesheet" href="/assets/css/axel.css?v=20261214b">
<script src="/assets/js/axel.js?v=20261215" defer></script>
</head>
<body>
${sidebar}
<div class="main-content">
${isi}
</div>
${NOTIF_HTML}
<script src="/assets/js/notif-modal.js?v=${V}"></script>
${akhir}
<script>window.__mantisSudahSiap = true;</script>
<script src="/assets/js/mantis.js?v=${V}"></script><script src="/assets/js/cari-karyawan.js?v=${V}"></script>
</body>
</html>`;
}

/** <header> standar: judul kiri + header user kanan */
export function kepala(sesi, judulHtml) {
  return `<header>${judulHtml.startsWith('<') ? judulHtml : '<h1>' + h(judulHtml) + '</h1>'}${htmlHeaderUser(sesi)}</header>`;
}

/** Pengganti include 'notif-modal.php' untuk halaman hasil terjemahan template */
export const NOTIF_MODAL = `<link rel="stylesheet" href="/assets/css/notif-modal.css?v=${V}">` + NOTIF_HTML + `<script src="/assets/js/notif-modal.js?v=${V}"></script>`;
/** Pengganti include 'includes/kepala-halaman.php' (judul diisi lewat judulHalaman) */
export const kepalaHalaman = (judulHalaman) => `<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${h(judulHalaman || NAMA_SISTEM)} - ${NAMA_SISTEM}</title>
<link rel="stylesheet" href="/assets/vendor/inter/inter.css"><link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
<link rel="stylesheet" href="/assets/css/style.css?v=${V}"><link rel="stylesheet" href="/assets/css/mantis-tema.css?v=${V}">
<link rel="stylesheet" href="/assets/css/hal/kepala-halaman.css?v=${V}">`;
/** Sidebar + mantis.js (pengganti include 'sidebar.php') */
export async function sidebarLengkap(req) {
  const url = new URL(req.url);
  return (await htmlSidebar(url.pathname, url.searchParams)) + `<script src="/assets/js/mantis.js?v=${V}"></script><script src="/assets/js/cari-karyawan.js?v=${V}"></script>`;
}
/** Rapikan halaman hasil terjemahan: nama sistem, tema, tanda siap untuk mantis.js */
export function selesaikan(html, sesi) {
  // Gaya AXEL (v21): dipasang di semua halaman admin, persis seperti <link axel.css> di versi PHP
  if (!html.includes('/assets/css/axel.css')) html = html.replace('</head>', '<script>try{if(window.matchMedia(\'(display-mode: standalone)\').matches)document.documentElement.classList.add(\'app-admin\')}catch(e){}</script>\n<link rel="stylesheet" href="/assets/css/axel.css?v=20261214b">\n<script src="/assets/js/axel.js?v=20261215" defer></script>\n</head>');
  html = html.replace(/ - MANTIS<\/title>/g, ' - ' + NAMA_SISTEM + '</title>');
  if ((sesi?.tema ?? 'terang') === 'terang') html = html.replace(/<html lang="id">/, '<html lang="id" class="tema-terang">');
  return html.replace(/<\/body>/i, "<script>window.__mantisSudahSiap = true; window.dispatchEvent(new Event('mantis:siap'));</script></body>");
}
