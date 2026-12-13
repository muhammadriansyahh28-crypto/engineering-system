/* AXEL — breadcrumb otomatis di bawah judul halaman */
document.addEventListener('DOMContentLoaded', function () {
  var h1 = document.querySelector('header h1'); if (!h1 || document.querySelector('.ax-crumb')) return;
  var nav = document.createElement('nav'); nav.className = 'ax-crumb';
  nav.innerHTML = '<i class="fa-solid fa-house"></i> Beranda <b>&rsaquo;</b> <span></span>'; nav.querySelector('span').textContent = h1.textContent.trim();
  h1.parentNode.insertBefore(nav, h1);
});

/* Tombol "Kembali" seragam di halaman turunan (form/laporan) yang belum punya */
document.addEventListener('DOMContentLoaded', function () {
  var PETA = {
    '/edit-workshop': '/laporan-workshop', '/input-workshop': '/laporan-workshop', '/laporan-workshop': '/dashboard-workshop',
    '/upload-gambar-ai': '/kerusakan', '/downtime': '/laporan', '/kpi-kerusakan': '/laporan', '/riwayat-mesin': '/laporan',
    '/edit-kerusakan': '/laporan', '/upload-kerusakan': '/kerusakan', '/edit-bast': '/bast-tooling', '/mesin': '/laporan'
  };
  var tujuan = PETA[location.pathname]; var body = document.querySelector('.content-body');
  if (!tujuan || !body || document.querySelector('.ax-kembali')) return;
  var ada = Array.prototype.some.call(body.querySelectorAll('a,button'), function (e) { return /kembali/i.test(e.textContent); });
  if (ada) return;
  var a = document.createElement('a'); a.className = 'ax-kembali'; a.href = tujuan;
  a.innerHTML = '<i class="fa-solid fa-arrow-left"></i> Kembali';
  a.onclick = function (ev) { if (history.length > 1 && document.referrer && document.referrer.indexOf(location.host) > -1) { ev.preventDefault(); history.back(); } };
  body.insertBefore(a, body.firstChild);
});
