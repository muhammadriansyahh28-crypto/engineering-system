// Next.js: jalankan setelah halaman selesai dipasang React (pengganti DOMContentLoaded)
window.mantisSiap = window.mantisSiap || function (fn) {
    if (window.__mantisSudahSiap) setTimeout(fn, 0); else window.addEventListener('mantis:siap', fn, { once: true });
};
/* =====================================================================
   DIGITAL-ENGINEERING — SKRIP BERSAMA SEMUA HALAMAN
   1. Menu sidebar bisa dibuka/tutup di HP (tombol ☰)
   2. Tabel panjang otomatis dibagi per halaman + pilihan jumlah baris
      (saat dicetak / PDF semua baris tetap tampil)
   ===================================================================== */
(function () {
    // ---------- 1. MENU HP ----------
    window.mantisToggleMenu = function (paksa) {
        const buka = (typeof paksa === 'boolean') ? paksa : !document.body.classList.contains('menu-terbuka');
        document.body.classList.toggle('menu-terbuka', buka);
        const ikon = document.querySelector('.tombol-menu-hp i');
        if (ikon) ikon.className = buka ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    };
    document.addEventListener('keydown', e => { if (e.key === 'Escape') window.mantisToggleMenu(false); });

    // ---------- 1a. SIDEBAR BISA DILIPAT / DIBUKA (semua halaman admin yang punya .sidebar) ----------
    (function () {
        const sb = document.querySelector('.sidebar'); if (!sb || document.getElementById('tombolSidebar')) return;
        const KUNCI = 'mantis_sidebar_tutup', b = document.body;
        const atur = (tutup) => { b.classList.toggle('sidebar-tutup', tutup); try { localStorage.setItem(KUNCI, tutup ? '1' : '0'); } catch (e) {} window.dispatchEvent(new Event('resize')); };
        try { if (localStorage.getItem(KUNCI) === '1') b.classList.add('sidebar-tutup'); } catch (e) {}
        const t = document.createElement('button');
        t.type = 'button'; t.id = 'tombolSidebar'; t.className = 'tombol-sidebar'; t.title = 'Lipat / buka menu samping';
        t.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';
        t.addEventListener('click', () => atur(!b.classList.contains('sidebar-tutup')));
        b.appendChild(t);
        // saat terlipat, klik ikon grup menu = buka kembali sidebar
        sb.addEventListener('click', (e) => { if (b.classList.contains('sidebar-tutup') && e.target.closest('.nav-group-title')) atur(false); }, true);
    })();

    // ---------- 1b. GANTI TEMA GELAP / TERANG (disimpan per akun) ----------
    window.mantisGantiTema = function () {
        const terang = !document.documentElement.classList.contains('tema-terang');
        document.documentElement.classList.toggle('tema-terang', terang);
        document.querySelectorAll('.tombol-tema .opsi-terang').forEach(e => e.classList.toggle('aktif', terang));
        document.querySelectorAll('.tombol-tema .opsi-gelap').forEach(e => e.classList.toggle('aktif', !terang));
        // Ruang kerja: terapkan juga ke semua tab yang terbuka
        document.querySelectorAll('iframe').forEach(f => { try { f.contentDocument.documentElement.classList.toggle('tema-terang', terang); } catch (e) {} });
        const data = new FormData();
        data.append('tema', terang ? 'terang' : 'gelap');
        fetch('/api/tema', { method: 'POST', body: data, credentials: 'same-origin' }).catch(() => {});
        if (window.Chart && Chart.instances) {
            Object.values(Chart.instances).forEach(c => { try { c.update(); } catch (e) {} });
        }
    };

    // ---------- 1c. TABEL LEBAR BISA DIGESER DI LAYAR KECIL ----------
    function bungkusTabelLebar() {
        document.querySelectorAll('.content-body table').forEach(t => {
            if (t.closest('.tabel-gulir') || t.closest('.kopb') || t.closest('[class*="paper"], [class*="sheet"], .kertas, .box-slip')) return;
            let p = t.parentElement, adaGulir = false;
            while (p && !p.classList.contains('content-body')) {
                const ox = getComputedStyle(p).overflowX;
                if (ox === 'auto' || ox === 'scroll') { adaGulir = true; break; }
                p = p.parentElement;
            }
            if (adaGulir || (t.parentElement && t.parentElement.closest('table'))) return;
            const w = document.createElement('div');
            w.className = 'tabel-gulir';
            t.parentNode.insertBefore(w, t);
            w.appendChild(t);
        });
    }
    window.mantisSiap(bungkusTabelLebar);

    // ---------- 2. PEMBAGIAN HALAMAN TABEL ----------
    const PILIHAN = [25, 50, 100, 0]; // 0 = semua
    const SELECTOR = 'table.data-table, table.table-bast, table.table-sp, table.table-workshop, table.table-mantis, ' +
                     'table.dt-table, table.form-table, table.tabel-log, table.tabel-kpi, table.table-monitor, table.tb, table[data-paginasi]';

    function pasangPager(tabel) {
        const tbody = tabel.tBodies[0];
        if (!tbody || tabel.dataset.paginasi === 'mati' || tabel.dataset.pagerSiap) return;
        const barisData = () => Array.from(tbody.rows).filter(r => r.cells.length > 1 || !r.querySelector('td[colspan]'));
        if (barisData().length <= PILIHAN[0]) return;
        tabel.dataset.pagerSiap = '1';

        let per = PILIHAN[0], hal = 1, sedangRender = false;
        const bar = document.createElement('div');
        bar.className = 'mantis-pager no-print';
        tabel.closest('div[style*="overflow"]') ? tabel.closest('div[style*="overflow"]').after(bar) : tabel.after(bar);

        function render() {
            sedangRender = true;
            // baris yang disembunyikan oleh pencarian halaman (style display:none) tidak ikut dihitung
            const semua = barisData();
            const terlihat = semua.filter(r => r.style.display !== 'none');
            const total = terlihat.length;
            const jmlHal = per ? Math.max(1, Math.ceil(total / per)) : 1;
            if (hal > jmlHal) hal = jmlHal;
            semua.forEach(r => r.classList.remove('mantis-luar-halaman'));
            if (per) terlihat.forEach((r, i) => { if (i < (hal - 1) * per || i >= hal * per) r.classList.add('mantis-luar-halaman'); });
            const awal = total ? (per ? (hal - 1) * per + 1 : 1) : 0;
            const akhir = per ? Math.min(hal * per, total) : total;
            bar.innerHTML =
                '<span>Menampilkan <b>' + awal + '–' + akhir + '</b> dari <b>' + total + '</b> baris</span>' +
                '<span class="mantis-pager-aksi">' +
                    '<select title="Baris per halaman">' + PILIHAN.map(p => '<option value="' + p + '"' + (p === per ? ' selected' : '') + '>' + (p ? p + ' / hal' : 'Semua') + '</option>').join('') + '</select>' +
                    '<button type="button" data-geser="-1"' + (hal <= 1 ? ' disabled' : '') + '>‹ Sebelumnya</button>' +
                    '<b>' + hal + ' / ' + jmlHal + '</b>' +
                    '<button type="button" data-geser="1"' + (hal >= jmlHal ? ' disabled' : '') + '>Berikutnya ›</button>' +
                '</span>';
            setTimeout(() => { sedangRender = false; }, 0);
        }
        bar.addEventListener('click', e => {
            const b = e.target.closest('button[data-geser]');
            if (!b) return;
            hal += parseInt(b.dataset.geser, 10);
            render();
            tabel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        bar.addEventListener('change', e => { if (e.target.tagName === 'SELECT') { per = parseInt(e.target.value, 10); hal = 1; render(); } });
        // jika fitur pencarian di halaman menyembunyikan baris, hitung ulang mulai halaman 1
        new MutationObserver(() => { if (!sedangRender) { hal = 1; render(); } })
            .observe(tbody, { attributes: true, attributeFilter: ['style'], subtree: true, childList: true });
        render();
    }

    // ---------- 3. LIVE PREVIEW = HALAMAN CETAK YANG SAMA ----------
    // Isian form dikirim ke halaman cetak (mode pratinjau) lalu hasilnya ditampilkan
    // dalam skala A4. Karena kodenya sama, preview selalu persis seperti hasil cetak.
    window.mantisPratinjauPasang = function (o) {
        const wadah = document.getElementById(o.wadah);
        const form = document.querySelector(o.form);
        if (!wadah || !form) return;
        const LEBAR = o.lebar || 794;
        const bingkai = [];
        wadah.innerHTML = '';
        wadah.style.padding = '10px';
        const urls = Array.isArray(o.url) ? o.url : [o.url];
        urls.forEach((u, i) => {
            const box = document.createElement('div');
            box.className = 'pv-box';
            box.style.cssText = 'position:relative;width:100%;overflow:hidden;background:#fff;border-radius:6px;box-shadow:0 8px 24px rgba(0,0,0,.35);margin-bottom:12px;min-height:60px';
            const fr = document.createElement('iframe');
            fr.name = 'pvf_' + o.wadah + '_' + i; fr.setAttribute('scrolling', 'no');
            fr.style.cssText = 'position:absolute;left:0;top:0;border:0;background:#fff;transform-origin:0 0;max-width:none!important;width:' + LEBAR + 'px;height:600px';
            box.appendChild(fr); wadah.appendChild(box);
            const item = { box, fr, url: u, ukur() {
                try {
                    const dok = fr.contentDocument.documentElement;
                    const lb = Math.max(LEBAR, dok.scrollWidth);
                    fr.style.width = lb + 'px';
                    const h = dok.scrollHeight;
                    const sk = box.clientWidth / lb;
                    fr.style.height = h + 'px'; fr.style.transform = 'scale(' + sk + ')';
                    box.style.height = Math.ceil(h * sk) + 'px';
                } catch (e) {}
            } };
            fr.addEventListener('load', () => { item.ukur(); setTimeout(item.ukur, 250); });
            bingkai.push(item);
        });
        let timer = null, sudah = false;
        function kirim() {
            bingkai.forEach(item => {
                if (!item.box.clientWidth) return;
                const f = document.createElement('form');
                f.method = 'POST'; f.action = item.url; f.target = item.fr.name; f.style.display = 'none';
                new FormData(form).forEach((v, k) => {
                    if (typeof v !== 'string') return;
                    const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = v; f.appendChild(i);
                });
                document.body.appendChild(f); f.submit(); setTimeout(() => f.remove(), 1500);
            });
            sudah = true;
        }
        function tunda() { clearTimeout(timer); timer = setTimeout(kirim, 350); }
        form.addEventListener('input', tunda); form.addEventListener('change', tunda);
        if (o.render) window[o.render] = tunda;
        if (window.ResizeObserver) new ResizeObserver(() => { bingkai.forEach(b => b.ukur()); if (!sudah && wadah.clientWidth > 0) tunda(); }).observe(wadah);
        else window.addEventListener('resize', () => bingkai.forEach(b => b.ukur()));
        window.mantisPratinjauSegarkan = tunda;
        tunda();
    };

    window.mantisSiap(() => {
        document.querySelectorAll(SELECTOR).forEach(pasangPager);
    });
})();


// ===================== TABEL: JUDUL TETAP, URUT KLIK, KEADAAN KOSONG =====================
(function () {
    const TABEL = 'table.data-table, table.table-bast, table.table-sp, table.table-workshop, table.table-mantis, table.dt-table, table.tabel-log, table.tabel-kpi, table.table-monitor, table.tb, table[data-sortable]';
    const num = t => { t = String(t).trim(); if (!/^-?\d[\d.,]*(\s?[A-Za-z%]{1,6})?$/.test(t)) return NaN; const x = t.replace(/[A-Za-z%\s]/g, '').replace(/\./g, '').replace(',', '.'); return x === '' ? NaN : parseFloat(x); };
    const tgl = t => { const m = String(t).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : NaN; };
    function nilaiSel(tr, i) { const c = tr.cells[i]; return c ? c.innerText.trim() : ''; }
    function urut(tabel, kolom, arah) {
        const tbody = tabel.tBodies[0];
        const tetap = Array.from(tbody.rows).filter(r => r.classList.contains('baris-input') || r.querySelector('td[colspan]'));
        const baris = Array.from(tbody.rows).filter(r => !tetap.includes(r));
        const nilai = baris.map(r => nilaiSel(r, kolom));
        const semuaTgl = nilai.every(v => v === '' || !isNaN(tgl(v))), semuaNum = nilai.every(v => v === '' || !isNaN(num(v)));
        const kunci = v => semuaTgl ? (isNaN(tgl(v)) ? -Infinity : tgl(v)) : (semuaNum ? (isNaN(num(v)) ? -Infinity : num(v)) : v.toLowerCase());
        const pasang = baris.map((r, i) => [r, kunci(nilai[i])]);
        pasang.sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0) * arah);
        tetap.filter(r => r.classList.contains('baris-input')).forEach(r => tbody.appendChild(r));
        pasang.forEach(p => tbody.appendChild(p[0]));
        tetap.filter(r => !r.classList.contains('baris-input')).forEach(r => tbody.appendChild(r));
    }
    function pasangUrut(tabel) {
        const thead = tabel.tHead; if (!thead || thead.rows.length !== 1 || tabel.dataset.urutSiap || tabel.dataset.paginasi === 'mati') return;
        if (tabel.closest('.kopb, [class*="paper"], [class*="sheet"]') || tabel.querySelector('tbody td[rowspan]')) return;
        tabel.dataset.urutSiap = '1';
        thead.classList.add('th-lengket');
        Array.from(thead.rows[0].cells).forEach((th, i) => {
            const t = th.innerText.trim().toLowerCase();
            if (!t || t === 'aksi' || t === 'no' || t === 'no.' || th.querySelector('input')) return;
            th.classList.add('th-urut'); th.title = 'Klik untuk mengurutkan';
            th.addEventListener('click', () => {
                const arah = th.dataset.arah === '1' ? -1 : 1;
                Array.from(thead.rows[0].cells).forEach(x => { x.dataset.arah = ''; x.classList.remove('urut-naik', 'urut-turun'); });
                th.dataset.arah = String(arah); th.classList.add(arah === 1 ? 'urut-naik' : 'urut-turun');
                urut(tabel, i, arah);
            });
        });
    }
    function keadaanKosong() {
        document.querySelectorAll('.content-body table tbody').forEach(tb => {
            if (tb.rows.length !== 1) return;
            const td = tb.rows[0].cells[0];
            if (!td || td.colSpan < 2 || td.dataset.kosongSiap || td.querySelector('i.fa-solid')) return;
            if (!/^(belum|tidak ada|tidak ditemukan|data .*kosong)/i.test(td.innerText.trim())) return;
            td.dataset.kosongSiap = '1'; td.classList.add('mantis-kosong');
            td.insertAdjacentHTML('afterbegin', '<i class="fa-solid fa-inbox mantis-kosong-ikon"></i>');
        });
    }
    function mulai() {
        if (new URLSearchParams(location.search).has('cetak')) return;
        document.querySelectorAll(TABEL).forEach(pasangUrut); keadaanKosong();
    }
    window.mantisSiap(() => setTimeout(mulai, 60));
})();


// ===================== PENCARIAN GLOBAL (Ctrl+K) =====================
(function () {
    const GRUP_WARNA = { Menu: '#a78bfa', Mesin: '#FFC800', Sparepart: '#f87171', Karyawan: '#34d399', 'Permintaan Barang': '#fbbf24', Kerusakan: '#fb923c' };
    const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    let ov, inp, daftar, hasil = [], idx = -1, timer;
    function bangun() {
        if (ov) return;
        const st = document.createElement('style');
        st.textContent = '#mcOv{position:fixed;inset:0;background:rgba(2,6,23,.65);backdrop-filter:blur(3px);z-index:99999;display:none;align-items:flex-start;justify-content:center;padding-top:11vh}' +
            '#mcBox{width:min(640px,92vw);background:#101726;border:1px solid rgba(255,200,0,.4);border-radius:16px;box-shadow:0 30px 70px rgba(0,0,0,.6);overflow:hidden;font-family:Inter,Arial,sans-serif}' +
            '#mcIn{width:100%;background:transparent;border:0;border-bottom:1px solid rgba(255,200,0,.2);color:#fff;font:600 16px Inter,Arial;padding:16px 18px;outline:none}' +
            '#mcList{max-height:52vh;overflow:auto;padding:6px}.mc-g{font-size:10px;font-weight:800;letter-spacing:1px;padding:8px 10px 4px;text-transform:uppercase}' +
            '.mc-i{display:flex;gap:11px;align-items:center;padding:8px 10px;border-radius:9px;cursor:pointer;color:#e2e8f0}.mc-i.on,.mc-i:hover{background:rgba(255,200,0,.16)}' +
            '.mc-i i{width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:12px;background:rgba(148,163,184,.12);flex-shrink:0}' +
            '.mc-i b{display:block;font-size:13px;color:#fff}.mc-i small{font-size:11px;color:#94a3b8}#mcInfo{padding:22px;text-align:center;color:#94a3b8;font-size:12.5px}' +
            '#mcFoot{padding:8px 14px;border-top:1px solid rgba(255,200,0,.15);font-size:10.5px;color:#64748b;display:flex;gap:14px}';
        document.head.appendChild(st);
        ov = document.createElement('div'); ov.id = 'mcOv';
        ov.innerHTML = '<div id="mcBox"><input id="mcIn" placeholder="Cari mesin, sparepart, karyawan, PR, kerusakan, atau menu…" autocomplete="off"><div id="mcList"><div id="mcInfo">Ketik minimal 2 huruf. Contoh: <b>ballmill</b>, <b>SP.00845</b>, <b>cuti</b></div></div><div id="mcFoot"><span>↑↓ pilih</span><span>Enter buka</span><span>Esc tutup</span></div></div>';
        document.body.appendChild(ov); inp = ov.querySelector('#mcIn'); daftar = ov.querySelector('#mcList');
        ov.addEventListener('mousedown', e => { if (e.target === ov) tutup(); });
        inp.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(cari, 220); });
        inp.addEventListener('keydown', e => {
            if (e.key === 'Escape') tutup();
            else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!hasil.length) return; idx = (idx + (e.key === 'ArrowDown' ? 1 : -1) + hasil.length) % hasil.length; tandai(); }
            else if (e.key === 'Enter') { e.preventDefault(); buka(hasil[idx >= 0 ? idx : 0]); }
        });
    }
    function tandai() { daftar.querySelectorAll('.mc-i').forEach((el, i) => { el.classList.toggle('on', i === idx); if (i === idx) el.scrollIntoView({ block: 'nearest' }); }); }
    async function cari() {
        const q = inp.value.trim();
        if (q.length < 2) { daftar.innerHTML = '<div id="mcInfo">Ketik minimal 2 huruf.</div>'; hasil = []; return; }
        try {
            const r = await fetch('/api/cari?q=' + encodeURIComponent(q), { credentials: 'same-origin' });
            hasil = (await r.json()).hasil || [];
        } catch (e) { hasil = []; }
        idx = hasil.length ? 0 : -1;
        if (!hasil.length) { daftar.innerHTML = '<div id="mcInfo"><i class="fa-solid fa-magnifying-glass" style="font-size:26px;color:#FFC800;display:block;margin-bottom:8px"></i>Tidak ada hasil untuk "' + esc(q) + '"</div>'; return; }
        let html = '', grup = '';
        hasil.forEach((h, i) => {
            if (h.grup !== grup) { grup = h.grup; html += '<div class="mc-g" style="color:' + (GRUP_WARNA[grup] || '#FFC800') + '">' + esc(grup) + '</div>'; }
            html += '<div class="mc-i" data-i="' + i + '"><i class="fa-solid ' + esc(h.ikon) + '" style="color:' + (GRUP_WARNA[h.grup] || '#FFC800') + '"></i><div><b>' + esc(h.judul) + '</b><small>' + esc(h.ket) + '</small></div></div>';
        });
        daftar.innerHTML = html; tandai();
        daftar.querySelectorAll('.mc-i').forEach(el => el.addEventListener('click', () => buka(hasil[+el.dataset.i])));
    }
    function buka(h) {
        if (!h) return; tutup();
        const pakai = (window.top && window.top.MANTIS_SHELL && window.top.bukaTab) ? window.top.bukaTab : null;
        if (pakai) pakai(h.url); else location.href = h.url;
    }
    function tutup() { if (ov) ov.style.display = 'none'; }
    window.mantisCariBuka = function () { bangun(); ov.style.display = 'flex'; inp.value = ''; daftar.innerHTML = '<div id="mcInfo">Ketik minimal 2 huruf. Contoh: <b>ballmill</b>, <b>SP.00845</b>, <b>cuti</b></div>'; hasil = []; setTimeout(() => inp.focus(), 30); };
    document.addEventListener('keydown', e => {
        const tag = (e.target && e.target.tagName) || '';
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            const w = (window.top && window.top.MANTIS_SHELL && window.top.mantisCariBuka) ? window.top : window;
            w.mantisCariBuka();
        }
    });
})();


// ===================== CETAK MASSAL: pilih beberapa surat di riwayat =====================
(function () {
    const POLA = /cetak-(ijin-keluar|surat-jalan-cuti|keterlambatan|bast)(?:\.php)?\?id=(\d+)/;
    const JENIS = { 'ijin-keluar': 'ijin', 'surat-jalan-cuti': 'sjc', 'keterlambatan': 'telat', 'bast': 'bast' };
    function mulai() {
        if (new URLSearchParams(location.search).has('massal')) return;
        document.querySelectorAll('.content-body table').forEach(tabel => {
            if (tabel.dataset.massalSiap || !tabel.tBodies[0] || !tabel.tHead || tabel.tHead.rows.length !== 1) return;
            const baris = Array.from(tabel.tBodies[0].rows).map(tr => { const a = tr.querySelector('a[href*="cetak-"]'); const m = a && a.getAttribute('href').match(POLA); return m ? { tr, jenis: JENIS[m[1]], id: m[2] } : null; }).filter(Boolean);
            if (!baris.length) return;
            tabel.dataset.massalSiap = '1'; const jenis = baris[0].jenis;
            const th = document.createElement('th'); th.style.width = '34px'; th.innerHTML = '<input type="checkbox" title="Pilih semua baris yang tampil">';
            tabel.tHead.rows[0].insertBefore(th, tabel.tHead.rows[0].cells[0]);
            Array.from(tabel.tBodies[0].rows).forEach(tr => {
                const b = baris.find(x => x.tr === tr), td = document.createElement('td'); td.style.textAlign = 'center';
                if (b) td.innerHTML = '<input type="checkbox" class="cb-massal" value="' + b.id + '">';
                else td.colSpan = 1;
                tr.insertBefore(td, tr.cells[0]);
            });
            const bar = document.createElement('div');
            bar.className = 'no-print'; bar.style.cssText = 'display:none;position:sticky;bottom:12px;z-index:30;margin:12px 0 0;padding:10px 16px;border-radius:12px;background:#172033;border:1px solid #FFC800;border-bottom:3px solid #f7d030;color:#fff;align-items:center;justify-content:space-between;gap:12px;font-size:13px;box-shadow:0 10px 30px rgba(0,0,0,.5)';
            bar.innerHTML = '<span><b class="n">0</b> surat dipilih</span><span><button type="button" class="btn-action" style="padding:7px 14px"><i class="fa-solid fa-print"></i> Cetak terpilih</button></span>';
            const wadah = tabel.closest('.tabel-gulir') || tabel; wadah.after(bar);
            const semuaCb = () => Array.from(tabel.querySelectorAll('.cb-massal'));
            const segar = () => { const dipilih = semuaCb().filter(c => c.checked); bar.style.display = dipilih.length ? 'flex' : 'none'; bar.querySelector('.n').textContent = dipilih.length; };
            tabel.addEventListener('change', e => {
                if (e.target === th.firstChild) semuaCb().filter(c => c.closest('tr').offsetParent !== null).forEach(c => c.checked = e.target.checked);
                segar();
            });
            bar.querySelector('button').addEventListener('click', () => {
                const ids = semuaCb().filter(c => c.checked).map(c => c.value);
                if (ids.length) window.open('/cetak-massal?jenis=' + jenis + '&ids=' + ids.join(','), '_blank');
            });
        });
    }
    window.mantisSiap(() => setTimeout(mulai, 5));
})();


// ===================== PEMILIH TANGGAL: tampil HARI/BULAN/TAHUN (nilai tersimpan tetap Y-m-d) =====================
(function () {
    if (new URLSearchParams(location.search).has('massal') || document.documentElement.classList.contains('tanpa-pemilih')) return;
    function muat(url, tipe) {
        return new Promise(res => {
            if (tipe === 'css') { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = url; l.onload = res; l.onerror = res; document.head.appendChild(l); }
            else { const sc = document.createElement('script'); sc.src = url; sc.onload = res; sc.onerror = res; document.head.appendChild(sc); }
        });
    }
    const deskripsi = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    function pasang(el) {
        if (el._flatpickr || el.dataset.pemilih === '0' || el.disabled && el.dataset.pemilih !== '1' && false) return;
        const fp = window.flatpickr(el, { locale: 'id', dateFormat: 'Y-m-d', altInput: true, altFormat: 'd/m/Y', allowInput: false, disableMobile: true, defaultDate: el.value || null });
        if (fp.altInput) {
            fp.altInput.style.cssText = el.style.cssText; fp.altInput.placeholder = el.placeholder || 'hh/bb/tttt';
            fp.altInput.disabled = el.disabled; fp.altInput.readOnly = false;
        }
        // Isi nilai lewat kode (el.value = '...') ikut memperbarui tampilan
        Object.defineProperty(el, 'value', { configurable: true, get() { return deskripsi.get.call(el); }, set(v) { deskripsi.set.call(el, v); try { fp.setDate(v || null, false); } catch (e) {} } });
        // Perubahan atribut disabled / required ikut ke kolom tampilan
        new MutationObserver(() => { if (fp.altInput) { fp.altInput.disabled = el.disabled; } }).observe(el, { attributes: true, attributeFilter: ['disabled'] });
    }
    function semua(akar) { (akar || document).querySelectorAll('input[type="date"]').forEach(pasang); }
    async function mulai() {
        if (!document.querySelector('input[type="date"]')) return;
        await muat('assets/vendor/flatpickr/flatpickr.min.css', 'css');
        await muat('assets/vendor/flatpickr/flatpickr.min.js', 'js');
        await muat('assets/vendor/flatpickr/id.js', 'js');
        if (!window.flatpickr) return;
        semua();
        new MutationObserver(m => m.forEach(x => x.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.matches && n.matches('input[type="date"]')) pasang(n); else semua(n); } }))).observe(document.body, { childList: true, subtree: true });
    }
    window.mantisPasangPemilihTanggal = semua;
    window.mantisSiap(() => setTimeout(mulai, 20));
})();
