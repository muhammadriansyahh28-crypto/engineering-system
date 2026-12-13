/* ANTRIAN INPUT TANPA SINYAL (Teknisi / Kasie).
   Input "Pekerjaan Baru" dan "Pekerjaan Lanjutan" yang gagal terkirim disimpan di HP, lalu dikirim otomatis
   begitu sinyal kembali. Tiap data punya uid agar bila terkirim dua kali, server hanya menyimpan sekali. */
(function () {
  var ANTRIAN = 'tkAntrian', GAGAL = 'tkGagal', sedang = false, pesanSelesai = '';
  function baca(k) { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } }
  function tulis(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var css = document.createElement('style');
  css.textContent = '#tkOff{position:fixed;left:0;right:0;top:0;z-index:80;display:none;padding:calc(7px + env(safe-area-inset-top,0px)) 14px 8px;font:700 13px/1.3 Inter,Arial,sans-serif;text-align:center;box-shadow:0 2px 10px rgba(0,0,0,.2)}' +
    '#tkOff.on{display:block}#tkOff.off{background:#1f2937;color:#fff}#tkOff.ant{background:#FFC800;color:#111}#tkOff.ok{background:#10b981;color:#fff}#tkOff.err{background:#dc2626;color:#fff}' +
    '#tkOff button,#tkOff a{margin-left:8px;border:0;border-radius:8px;padding:3px 10px;font:800 12px Inter,Arial;cursor:pointer;background:rgba(0,0,0,.18);color:inherit;text-decoration:none}';
  (document.head || document.documentElement).appendChild(css);
  var bar;
  function pastikanBar() { if (bar) return bar; bar = document.createElement('div'); bar.id = 'tkOff'; document.body.appendChild(bar); return bar; }

  function gambar() {
    if (!document.body) return;
    var b = pastikanBar(), n = baca(ANTRIAN).length, g = baca(GAGAL);
    if (g.length) { b.className = 'on err'; b.innerHTML = g.length + ' data GAGAL disimpan: ' + (g[0].pesan || 'ditolak server') + ' <button type="button" id="tkTutupGagal">Tutup</button>'; document.getElementById('tkTutupGagal').onclick = function () { tulis(GAGAL, []); gambar(); }; return; }
    if (pesanSelesai) { b.className = 'on ok'; b.textContent = pesanSelesai; return; }
    if (n) { b.className = 'on ant'; b.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> ' + n + ' data menunggu sinyal' + (navigator.onLine ? ' <button type="button" id="tkKirimLagi">Kirim sekarang</button>' : ' (tersimpan di HP)'); var k = document.getElementById('tkKirimLagi'); if (k) k.onclick = kirimSemua; return; }
    if (!navigator.onLine) { b.className = 'on off'; b.innerHTML = '<i class="fa-solid fa-wifi"></i> Tidak ada sinyal. Anda tetap bisa menyimpan, data akan dikirim otomatis.'; return; }
    b.className = '';
  }

  async function kirimSemua() {
    if (sedang) return; sedang = true;
    var terkirim = 0;
    try {
      while (true) {
        var a = baca(ANTRIAN); if (!a.length) break;
        var it = a[0], r;
        try { r = await fetch('/teknisi-hari-ini', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'fetch' }, body: JSON.stringify(it.body) }); }
        catch (e) { break; }                                   // belum ada sinyal: coba lagi nanti
        var j = null; try { j = await r.json(); } catch (e) { j = null; }
        if (!j) { var b0 = pastikanBar(); b0.className = 'on err'; b0.innerHTML = 'Sesi berakhir. <a href="/login">Login ulang</a> agar data terkirim.'; return; }
        a = baca(ANTRIAN); a.shift(); tulis(ANTRIAN, a);
        if (j.ok) terkirim++;
        else { var g = baca(GAGAL); g.push({ pesan: j.pesan || 'ditolak', ts: Date.now() }); tulis(GAGAL, g); }
      }
    } finally { sedang = false; }
    if (terkirim) { pesanSelesai = terkirim + ' data berhasil terkirim ke server'; gambar(); setTimeout(function () { pesanSelesai = ''; gambar(); }, 4500); }
    else gambar();
  }

  window.TkAntrian = {
    tambah: function (body) { var a = baca(ANTRIAN); a.push({ uid: body.uid, body: body, ts: Date.now() }); tulis(ANTRIAN, a); gambar(); },
    jumlah: function () { return baca(ANTRIAN).length; },
    kirim: kirimSemua
  };
  window.addEventListener('online', function () { gambar(); kirimSemua(); });
  window.addEventListener('offline', gambar);
  function mulai() { gambar(); if (navigator.onLine && baca(ANTRIAN).length) kirimSemua(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
  setInterval(function () { if (navigator.onLine && baca(ANTRIAN).length) kirimSemua(); }, 25000);
})();
