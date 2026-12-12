// Interaksi halaman login (dipindah dari login.php)
document.getElementById('tombolTemaLogin').addEventListener('click',function(){var t=document.documentElement.classList.toggle('tk-gelap');try{localStorage.setItem('mantisTkTema',t?'gelap':'terang')}catch(e){}});
(function () {
    // Bagian di bawah ini hanya untuk tampilan laptop/komputer
    if (window.matchMedia('(max-width: 760px)').matches) return;

    // ---------- Jam & tanggal WITA ----------
    const jam = document.getElementById('jamWita'), tgl = document.getElementById('tglWita');
    const fJam = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Makassar', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const fTgl = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Makassar', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const detik = () => { const n = new Date(); jam.textContent = fJam.format(n).replace(/\./g, ':') + ' WITA'; tgl.textContent = fTgl.format(n); };
    detik(); setInterval(detik, 1000);

    // ---------- Slideshow foto pabrik ----------
    const slides = [...document.querySelectorAll('.sl')], thumbs = [...document.querySelectorAll('.th')];
    const teks = [
        ['Bata ringan AXEL,<br><em>siap dikirim.</em>', 'Struktur gudang dan fasilitas sipil terawat, pekerjaan workshop tercatat rapi setiap hari.'],
        ['Mesin terawat,<br>produksi <em>lebih kuat.</em>', 'Dari silo kapur hingga gudang bata ringan — setiap mesin, struktur, dan sparepart pabrik AXEL &amp; ROXBOND tercatat di DIGITAL-ENGINEERING.'],
        ['Bahan baku terjaga,<br>silo <em>selalu siap.</em>', 'Silo kapur &amp; semen, tangki slurry, dan panel kontrol — umur sparepart dipantau otomatis dengan peringatan H-7 &amp; H-2.']
    ];
    const judul = document.getElementById('judulSlide'), desk = document.getElementById('deskSlide');
    let aktif = 0, timer;
    function ke(n) {
        slides[aktif].classList.remove('on'); thumbs[aktif].classList.remove('on');
        aktif = n;
        void slides[aktif].offsetWidth; slides[aktif].classList.add('on'); thumbs[aktif].classList.add('on');
        judul.innerHTML = teks[aktif][0]; desk.innerHTML = teks[aktif][1];
        judul.classList.remove('ganti'); void judul.offsetWidth; judul.classList.add('ganti');
        clearInterval(timer); timer = setInterval(() => ke((aktif + 1) % slides.length), 7000);
    }
    thumbs.forEach((t, n) => t.addEventListener('click', () => ke(n)));
    timer = setInterval(() => ke((aktif + 1) % slides.length), 7000);

    // ---------- Angka berhitung naik ----------
    document.querySelectorAll('.angka').forEach(e => {
        const target = +e.dataset.n; let v = 0; const langkah = Math.max(1, target / 40);
        const id = setInterval(() => { v = Math.min(target, v + langkah); e.textContent = Math.round(v).toLocaleString('id-ID'); if (v >= target) clearInterval(id); }, 30);
    });

    // ---------- Partikel debu bercahaya (dimatikan jika "kurangi animasi") ----------
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.getElementById('debu'), x = c.getContext('2d');
    const ukur = () => { c.width = innerWidth; c.height = innerHeight; };
    ukur(); addEventListener('resize', ukur);
    const p = [...Array(70)].map(() => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 1.8 + .4, v: Math.random() * .35 + .1, a: Math.random() * .5 + .2 }));
    (function gerak() {
        x.clearRect(0, 0, c.width, c.height);
        p.forEach(q => {
            q.y -= q.v; q.x += Math.sin(q.y / 60) * .2;
            if (q.y < 0) { q.y = c.height; q.x = Math.random() * c.width; }
            x.fillStyle = 'rgba(186,230,253,' + q.a + ')'; x.beginPath(); x.arc(q.x, q.y, q.r, 0, 7); x.fill();
        });
        requestAnimationFrame(gerak);
    })();
})();
