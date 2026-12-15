// RUANG KERJA (terjemahan app.php v21): sidebar akordeon AXEL + tab kerja; isian form di tab lain tidak hilang
window.MANTIS_SHELL = true;
const MENU = window.RK_DATA.menu;
const HALAMAN_MODUL = window.RK_DATA.halamanModul;
const KUNCI = 'de_tab_' + window.RK_DATA.idUser;
const MAKS_TAB = 10;
let tabs = [], aktifId = null, modulDipilih = null, nomorTab = 0;

// ---------- Pemetaan halaman -> modul & ikon ----------
function halamanDari(url) { return String(url).split('?')[0].split('#')[0].split('/').pop(); }
function modulDari(url) {
    const h = halamanDari(url);
    for (const m of MENU) {
        if (m.url && halamanDari(m.url) === h) return m;
        if ((m.sub || []).some(s => halamanDari(s[1]) === h)) return m;
        if ((HALAMAN_MODUL[m.id] || []).includes(h)) return m;
    }
    return null;
}
function ikonDari(url) {
    for (const m of MENU) for (const s of (m.sub || [])) if (s[1] === url) return s[2];
    const m = modulDari(url); return m ? m.ikon : 'fa-file';
}
function judulMenu(url) {
    for (const m of MENU) { if (m.url === url) return m.judul; for (const s of (m.sub || [])) if (s[1] === url) return s[0]; }
    return halamanDari(url);
}
const sama = (a, b) => decodeURIComponent(String(a)).replace(/\+/g, ' ') === decodeURIComponent(String(b)).replace(/\+/g, ' ');

// ---------- Sidebar akordeon (AXEL) ----------
const ALERT_SP = window.RK_DATA.alertSp;
const nav = document.getElementById('axNav');
nav.innerHTML = MENU.map(m => {
    const adaSub = m.sub.length > 0;
    return `<div class="ax-grup" data-modul="${m.id}">
        <a class="ax-item" data-modul="${m.id}" title="${m.judul}"><i class="fa-solid ${m.ikon}"></i><span class="tx">${m.judul}</span>
            ${m.id === 'sparepart' && ALERT_SP > 0 ? `<em class="bdg">${ALERT_SP}</em>` : ''}${adaSub ? '<i class="fa-solid fa-chevron-down cv"></i>' : ''}</a>
        ${adaSub ? `<div class="ax-sub">${m.sub.map(s => `<a class="menu-sub" data-url="${s[1]}"><i class="fa-solid ${s[2]}"></i><span>${s[0]}</span><span class="terbuka" style="display:none"></span></a>`).join('')}</div>` : ''}
    </div>`;
}).join('');
function tampilPanel(idModul) {
    const m = MENU.find(x => x.id === idModul); if (!m) return;
    modulDipilih = idModul;
    try { localStorage.setItem(KUNCI + '_grup', idModul); } catch (e) {}   // ingat grup menu terakhir yang dibuka
    const urlAktif = (tabs.find(t => t.id === aktifId) || {}).url || '';
    document.querySelectorAll('.ax-grup').forEach(g => g.classList.toggle('buka', g.dataset.modul === idModul && m.sub.length > 0));
    document.querySelectorAll('.ax-sub .menu-sub').forEach(a => {
        a.classList.toggle('aktif', sama(urlAktif, a.dataset.url));
        a.querySelector('.terbuka').style.display = tabs.some(t => sama(t.url, a.dataset.url)) ? '' : 'none';
    });
}
nav.addEventListener('click', e => {
    const sub = e.target.closest('.menu-sub');
    if (sub) { bukaTab(sub.dataset.url, { paksaBaru: e.ctrlKey || e.metaKey }); return; }
    const it = e.target.closest('.ax-item'); if (!it) return;
    const m = MENU.find(x => x.id === it.dataset.modul);
    if (document.body.classList.contains('panel-terlipat')) document.body.classList.remove('panel-terlipat');
    if (!m.sub.length) { bukaTab(m.url, { paksaBaru: e.ctrlKey || e.metaKey }); tampilPanel(m.id); return; }
    const g = it.closest('.ax-grup'); const buka = g.classList.contains('buka');
    document.querySelectorAll('.ax-grup').forEach(x => x.classList.remove('buka'));
    if (!buka) g.classList.add('buka');
});
document.getElementById('tombolLipat').addEventListener('click', () => {
    const lipat = document.body.classList.toggle('panel-terlipat');
    document.querySelector('#tombolLipat i').className = 'fa-solid ' + (lipat ? 'fa-angles-right' : 'fa-angles-left');
    try { localStorage.setItem(KUNCI + '_lipat', lipat ? '1' : '0'); } catch (e) {}
});

// ---------- Tab kerja ----------
function simpanTab() {
    try { localStorage.setItem(KUNCI, JSON.stringify({ tabs: tabs.map(t => ({ url: t.url, judul: t.judul })), aktif: tabs.findIndex(t => t.id === aktifId) })); } catch (e) {}
}
function bukaTab(url, opsi = {}) {
    if (!opsi.paksaBaru) {
        const ada = tabs.find(t => sama(t.url, url) || sama(t.urlAwal, url));
        if (ada) { aktifkan(ada.id); return; }
    }
    if (tabs.length >= MAKS_TAB) {
        const bersih = tabs.find(t => !t.kotor && t.id !== aktifId);
        if (!bersih) { window.tampilNotifMantis ? tampilNotifMantis('Tab penuh', 'Maksimal ' + MAKS_TAB + ' tab. Tutup salah satu tab terlebih dahulu.', 'warning') : alert('Tab penuh'); return; }
        tutupTab(bersih.id, true);
    }
    const id = 't' + (++nomorTab);
    const iframe = document.createElement('iframe');
    iframe.id = 'f_' + id;
    iframe.src = url;
    document.getElementById('bingkai').appendChild(iframe);
    const t = { id, url, urlAwal: url, judul: opsi.judul || judulMenu(url), ikon: ikonDari(url), kotor: false, memuat: true, iframe };
    tabs.push(t);
    iframe.addEventListener('load', () => saatMuat(t));
    aktifkan(id);
}
function aktifkan(id) {
    aktifId = id;
    tabs.forEach(t => t.iframe.classList.toggle('on', t.id === id));
    const t = tabs.find(x => x.id === id);
    const m = t ? modulDari(t.url) : null;
    document.querySelectorAll('.ax-item').forEach(b => b.classList.toggle('aktif', !!m && b.dataset.modul === m.id));
    if (m) tampilPanel(m.id); else if (modulDipilih) tampilPanel(modulDipilih);
    gambarTab(); simpanTab();
    const el = document.querySelector('.tab.on'); if (el) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (t) document.title = t.judul + ' — DIGITAL-ENGINEERING';
}
function tutupTab(id, diam) {
    const i = tabs.findIndex(t => t.id === id); if (i < 0) return;
    const t = tabs[i];
    const lakukan = () => {
        t.iframe.remove(); tabs.splice(i, 1);
        if (aktifId === id) { const lain = tabs[i] || tabs[i - 1]; aktifId = null; if (lain) aktifkan(lain.id); else { gambarTab(); simpanTab(); } }
        else { gambarTab(); simpanTab(); }
        if (modulDipilih) tampilPanel(modulDipilih);
    };
    if (t.kotor && !diam) {
        const pesan = `Tab "${t.judul}" masih memiliki isian yang belum disimpan. Tutup tab ini dan buang isiannya?`;
        if (window.tampilKonfirmasiMantis) tampilKonfirmasiMantis(pesan, lakukan, { judul: 'Isian belum disimpan', tipe: 'warning' });
        else if (confirm(pesan)) lakukan();
    } else lakukan();
}
function gambarTab() {
    document.getElementById('kosong').style.display = tabs.length ? 'none' : 'flex';
    document.getElementById('barisTab').innerHTML = tabs.map(t => `
        <div class="tab ${t.id === aktifId ? 'on' : ''} ${t.memuat ? 'memuat' : ''}" data-id="${t.id}" title="${t.judul}${t.kotor ? ' — ada isian belum disimpan' : ''}">
            <i class="fa-solid ${t.memuat ? 'fa-circle-notch' : t.ikon} ik-tab"></i><span class="nm">${t.judul}</span>
            ${t.kotor ? '<span class="titik"></span>' : ''}
            <button type="button" class="tutup" data-tutup="${t.id}" title="Tutup tab"><i class="fa-solid fa-xmark"></i></button>
        </div>`).join('');
    document.querySelectorAll('#barisTab .tab').forEach(el => {
        el.addEventListener('click', e => { if (!e.target.closest('[data-tutup]')) aktifkan(el.dataset.id); });
        el.addEventListener('auxclick', e => { if (e.button === 1) { e.preventDefault(); tutupTab(el.dataset.id); } });
    });
    document.querySelectorAll('#barisTab [data-tutup]').forEach(b => b.addEventListener('click', () => tutupTab(b.dataset.tutup)));
}
function saatMuat(t) {
    let doc;
    try { doc = t.iframe.contentDocument; } catch (e) { return; }
    if (!doc) return;
    const loc = t.iframe.contentWindow.location;
    const hal = halamanDari(loc.pathname);
    // Sesi habis / logout: arahkan seluruh jendela ke halaman login
    if (hal === 'login') { location.href = '/login' + (loc.search || ''); return; }
    t.url = loc.pathname + loc.search;
    t.judul = (doc.title || judulMenu(t.url)).replace(/\s*[-—|]\s*(MANTIS|DIGITAL-ENGINEERING).*$/i, '').trim() || judulMenu(t.url);
    t.ikon = ikonDari(t.url);
    t.memuat = false; t.kotor = false;
    // Tandai tab "kotor" saat ada isian form yang diubah
    const kotor = e => { if (e.target && e.target.closest && e.target.closest('form') && !t.kotor) { t.kotor = true; gambarTab(); } };
    doc.addEventListener('input', kotor, true);
    doc.addEventListener('change', kotor, true);
    doc.addEventListener('submit', () => { t.kotor = false; t.memuat = true; gambarTab(); }, true);
    // Aktivitas di dalam tab ikut menahan logout otomatis
    ['click', 'keydown', 'mousemove', 'scroll'].forEach(ev => doc.addEventListener(ev, () => window.mantisResetDiam && window.mantisResetDiam(), { passive: true }));
    t.iframe.contentWindow.addEventListener('beforeunload', () => { t.memuat = true; gambarTab(); });
    if (t.id === aktifId) aktifkan(t.id); else gambarTab();
    simpanTab();
}
document.getElementById('tombolTabBaru').addEventListener('click', () => bukaTab('/dashboard-utama', { paksaBaru: true }));

// Peringatan saat menutup browser bila masih ada isian yang belum disimpan
window.addEventListener('beforeunload', e => { if (tabs.some(t => t.kotor)) { e.preventDefault(); e.returnValue = ''; } });

// ---------- Pulihkan tab terakhir ----------
(function mulai() {
    try { if (localStorage.getItem(KUNCI + '_lipat') === '1') document.getElementById('tombolLipat').click(); } catch (e) {}
    let simpan = null;
    try { simpan = JSON.parse(localStorage.getItem(KUNCI) || 'null'); } catch (e) {}
    const awal = new URLSearchParams(location.search).get('buka');
    if (simpan && simpan.tabs && simpan.tabs.length) {
        simpan.tabs.forEach(x => bukaTab(x.url, { paksaBaru: true, judul: x.judul }));
        const t = tabs[Math.max(0, Math.min(simpan.aktif, tabs.length - 1))];
        if (t) aktifkan(t.id);
    }
    if (awal && /^\/[a-z0-9\-]+(\?.*)?$/i.test(awal)) bukaTab(awal);
    if (!tabs.length) bukaTab('/dashboard-utama');
    // Setelah refresh: tab aktif (mis. Dashboard Utama) tidak punya grup menu, jadi semua submenu tertutup dan terlihat "hilang".
    // Buka kembali grup menu yang terakhir dipakai.
    try {
        if (!document.querySelector('.ax-grup.buka')) {
            const g = localStorage.getItem(KUNCI + '_grup'), m = MENU.find((x) => x.id === g);
            if (m && m.sub.length) { const el = document.querySelector('.ax-grup[data-modul="' + g + '"]'); if (el) el.classList.add('buka'); }
        }
    } catch (e) {}
})();
