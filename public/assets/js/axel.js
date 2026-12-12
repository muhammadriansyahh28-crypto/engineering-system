/* AXEL — breadcrumb otomatis di bawah judul halaman */
document.addEventListener('DOMContentLoaded', function () {
  var h1 = document.querySelector('header h1'); if (!h1 || document.querySelector('.ax-crumb')) return;
  var nav = document.createElement('nav'); nav.className = 'ax-crumb';
  nav.innerHTML = '<i class="fa-solid fa-house"></i> Beranda <b>&rsaquo;</b> <span></span>'; nav.querySelector('span').textContent = h1.textContent.trim();
  h1.parentNode.insertBefore(nav, h1);
});
