/* PENCARIAN NAMA KARYAWAN pada dropdown (Cuti, Surat Jalan Cuti, Ijin Keluar, Keterlambatan).
   Dropdown asli tetap ada (disembunyikan) sehingga form, validasi & onchange lama tetap jalan.
   Ketik sebagian nama / NIK -> daftar menyempit. Panah atas/bawah + Enter untuk memilih. */
(function () {
  var SEL = 'select[name="id_karyawan"], select[name="pengikut_id[]"]';
  var css = document.createElement('style');
  css.textContent =
    '.ck-wrap{position:relative;width:100%}' +
    '.ck-wrap>select{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;pointer-events:none;z-index:-1}' +
    '.ck-wrap .ck-input{width:100%;padding-right:30px;cursor:text}' +
    '.ck-wrap .ck-x{position:absolute;right:9px;top:50%;transform:translateY(-50%);pointer-events:none;opacity:.55;font-size:11px}' +
    '.ck-list{position:absolute;left:0;right:0;top:calc(100% + 2px);max-height:240px;overflow-y:auto;z-index:99999;display:none;' +
    'background:#fff;color:#111827;border:1px solid #cbd5e1;border-radius:8px;box-shadow:0 10px 28px rgba(0,0,0,.28)}' +
    'html:not(.tema-terang) .ck-list{background:#0f1a2e;color:#e5e7eb;border-color:#334155}' +
    '.ck-list.buka{display:block}' +
    '.ck-item{padding:7px 11px;font-size:13px;cursor:pointer;border-bottom:1px solid rgba(148,163,184,.18)}' +
    '.ck-item:last-child{border-bottom:0}' +
    '.ck-item.aktif,.ck-item:hover{background:#FFC800;color:#111}' +
    '.ck-kosong{padding:10px 12px;font-size:12.5px;color:#94a3b8}';
  document.head.appendChild(css);

  function pasang(sel) {
    if (sel.dataset.ckSiap) return;
    sel.dataset.ckSiap = '1';
    var wrap = document.createElement('div');
    wrap.className = 'ck-wrap';
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(sel);
    sel.tabIndex = -1;
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.className = (sel.className || 'form-control') + ' ck-input';
    inp.placeholder = 'Ketik nama karyawan...';
    inp.autocomplete = 'off';
    var ikon = document.createElement('i');
    ikon.className = 'fa-solid fa-magnifying-glass ck-x';
    var list = document.createElement('div');
    list.className = 'ck-list';
    wrap.appendChild(inp); wrap.appendChild(ikon); wrap.appendChild(list);

    var aktif = -1, item = [];
    function teksPilihan() { var o = sel.options[sel.selectedIndex]; return o && o.value ? o.textContent.trim() : ''; }
    function sinkron() { inp.value = teksPilihan(); }
    function tutup() { list.classList.remove('buka'); aktif = -1; }
    function render(kata) {
      var k = (kata || '').toLowerCase().split(/\s+/).filter(Boolean);
      list.innerHTML = ''; item = [];
      Array.prototype.forEach.call(sel.options, function (o) {
        if (!o.value) return;
        var t = o.textContent.trim(), tl = (t.split(' \u2014 ')[0] + ' ' + (o.dataset.nama || '') + ' ' + (o.dataset.nik || '')).toLowerCase();
        if (k.every(function (x) { return tl.indexOf(x) >= 0; })) {
          var d = document.createElement('div');
          d.className = 'ck-item'; d.textContent = t; d.dataset.v = o.value;
          d.addEventListener('mousedown', function (e) { e.preventDefault(); pilih(o.value); });
          list.appendChild(d); item.push(d);
        }
      });
      if (!item.length) { var e = document.createElement('div'); e.className = 'ck-kosong'; e.textContent = 'Nama tidak ditemukan'; list.appendChild(e); }
      list.classList.add('buka'); setAktif(item.length && k.length ? 0 : -1);
    }
    function setAktif(i) {
      item.forEach(function (d) { d.classList.remove('aktif'); });
      aktif = i;
      if (i >= 0 && item[i]) { item[i].classList.add('aktif'); item[i].scrollIntoView({ block: 'nearest' }); }
    }
    function pilih(v) {
      sel.value = v;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      sinkron(); tutup(); inp.blur();
    }
    inp.addEventListener('focus', function () { inp.select(); render(''); });
    inp.addEventListener('input', function () { render(inp.value); });
    inp.addEventListener('blur', function () { setTimeout(function () { tutup(); sinkron(); }, 120); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (!list.classList.contains('buka')) render(inp.value); else setAktif(Math.min(aktif + 1, item.length - 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setAktif(Math.max(aktif - 1, 0)); }
      else if (e.key === 'Enter') { if (list.classList.contains('buka')) { e.preventDefault(); if (aktif >= 0 && item[aktif]) pilih(item[aktif].dataset.v); else if (item.length === 1) pilih(item[0].dataset.v); } }
      else if (e.key === 'Escape') { tutup(); sinkron(); }
    });
    // Bila nilai diubah lewat kode (mis. mode edit) atau form di-reset
    sel.addEventListener('change', sinkron);
    if (sel.form) sel.form.addEventListener('reset', function () { setTimeout(sinkron, 0); });
    var nilaiTerakhir = sel.value;
    setInterval(function () { if (sel.value !== nilaiTerakhir) { nilaiTerakhir = sel.value; if (document.activeElement !== inp) sinkron(); } }, 400);
    sinkron();
  }

  function pindai(root) { (root || document).querySelectorAll(SEL).forEach(pasang); }
  function mulai() {
    pindai();
    // dropdown "pengikut" ditambah lewat tombol (dibuat ulang oleh skrip halaman)
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.matches && n.matches(SEL)) pasang(n); else pindai(n); } }); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();
