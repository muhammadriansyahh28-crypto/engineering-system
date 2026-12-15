// Panel 3D pabrik di Dashboard Utama (dipindah dari dashboard-utama.php)
window.mantisSiap = window.mantisSiap || function (fn) { if (window.__mantisSudahSiap) setTimeout(fn, 0); else window.addEventListener('mantis:siap', fn, { once: true }); };

        /* =====================================================================
           PANEL 3D PABRIK: GESER ANTAR PABRIK + SUSUN ULANG TAMPILAN 3D
           (3D full lebar di atas, "Mesin per tahap proses" & penjelasan mesin di bawahnya)
           ===================================================================== */
        const p3dSlides   = Array.from(document.querySelectorAll('#p3dTrack .p3d-slide'));
        const p3dTrack    = document.getElementById('p3dTrack');
        const p3dViewport = document.getElementById('p3dViewport');
        let p3dIdx = 0;

        // CSS yang disisipkan ke dalam file 3D agar susunannya: 3D full lebar, lalu info & daftar mesin di bawah
        const CSS_EMBED_3D = `
            html, body { background: transparent !important; color-scheme: dark !important; overflow: hidden; }
            :root { --bg:#070d18; --card:#101b2b; --text:#e8f0fa; --muted:#94a3b8; --border:#172033; --accent-bg:#172033; --accent:#FFC800; --canvas:#0b1726; color-scheme:dark; }
            body > header { display: none !important; }
            main { grid-template-columns: minmax(0, 1fr) !important; padding: 0 !important; gap: 14px !important; }
            #w3d { height: 640px !important; min-height: 0 !important; border:1px solid #172033 !important; box-shadow:inset 0 0 50px rgba(255,200,0,.045),0 12px 28px rgba(0,0,0,.18) !important; }
            aside { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); gap: 14px; align-items: start; }
            .card { background:linear-gradient(160deg,rgba(16,27,43,.98),rgba(12,23,37,.98)) !important; border-color:#172033 !important; color:#e8f0fa !important; }
            aside #info { margin-bottom: 0 !important; min-height: 220px !important; }
            #list { max-height: 420px !important; }
            #rows { max-height: 380px !important; }
            #mantisDbPanel { grid-column: 1 / -1; display: none; }
            #mantisDbPanel.tampil { display: block; }
            #mantisDbPanel .mdb-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; }
            #mantisDbPanel .mdb-judul { font-weight: 700; font-size: 14px; }
            #mantisDbPanel .mdb-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px; }
            #mantisDbPanel .mdb-kartu { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
            #mantisDbPanel .mdb-k { background: var(--accent-bg); color: var(--accent); border-radius: 8px; padding: 6px 10px; font-size: 12px; }
            #mantisDbPanel .mdb-k b { font-size: 15px; display: block; }
            #mantisDbPanel table { width: 100%; border-collapse: collapse; font-size: 12px; }
            #mantisDbPanel th { text-align: left; color: var(--muted); font-weight: 600; padding: 5px 6px; border-bottom: 1px solid var(--border); }
            #mantisDbPanel td { padding: 6px; border-bottom: 1px solid var(--border); vertical-align: top; }
            #mantisDbPanel .mdb-link { font-size: 12px; color: var(--accent); text-decoration: none; font-weight: 600; }
            #mantisDbPanel .mdb-kosong { color: var(--muted); font-size: 12px; padding: 8px 0; }
            .mdb-merah { color: #ef4444; font-weight: 700; } .mdb-kuning { color: #d97706; font-weight: 700; } .mdb-hijau { color: #10b981; }
            @media (max-width: 900px) {
                #mantisDbPanel .mdb-grid { grid-template-columns: minmax(0, 1fr); }
                #w3d { height: 460px !important; }
                aside { grid-template-columns: minmax(0, 1fr); }
            }
        `;

        // ===== DATA SISTEM SAAT MESIN DI 3D DIKLIK =====
        function escH(s) {
            return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        }
        function formatMenit(m) {
            m = parseInt(m, 10) || 0;
            if (m < 60) return m + ' mnt';
            return Math.floor(m / 60) + ' jam ' + (m % 60) + ' mnt';
        }
        function pasangPanelDataMantis(doc, win, line) {
            const info  = doc.getElementById('info');
            const aside = info ? info.parentNode : null;
            if (!info || !aside || doc.getElementById('mantisDbPanel')) return;

            const panel = doc.createElement('div');
            panel.id = 'mantisDbPanel';
            panel.className = 'card';
            aside.appendChild(panel);

            let namaAktif = '';
            let nomorPermintaan = 0;
            const cekPilihan = () => {
                const el = info.querySelector('.ttl span:last-child');
                const nama = el ? el.textContent.trim() : '';
                if (nama === namaAktif) return;
                namaAktif = nama;
                if (!nama) { panel.classList.remove('tampil'); return; }
                const nomor = ++nomorPermintaan;
                panel.classList.add('tampil');
                panel.innerHTML = '<div class="mdb-kosong">Memuat data DIGITAL-ENGINEERING untuk ' + escH(nama) + '…</div>';
                fetch('/api/mesin-3d?nama=' + encodeURIComponent(nama) + '&line=' + encodeURIComponent(line), { credentials: 'same-origin' })
                    .then(r => r.json())
                    .then(d => { if (nomor === nomorPermintaan) tampilkanDataMesin(panel, d); })
                    .catch(() => { if (nomor === nomorPermintaan) panel.innerHTML = '<div class="mdb-kosong">Gagal memuat data dari database.</div>'; });
            };
            new win.MutationObserver(cekPilihan).observe(info, { childList: true, subtree: true });
            cekPilihan();
        }
        function tampilkanDataMesin(panel, d) {
            if (!d || d.error) { panel.innerHTML = '<div class="mdb-kosong">' + escH(d && d.error ? d.error : 'Data tidak tersedia') + '</div>'; return; }
            const r = d.ringkas || {}, s = d.sp_ringkas || {};

            let htmlRiwayat;
            if (!d.mesin_db || !d.mesin_db.length) {
                htmlRiwayat = '<div class="mdb-kosong">Belum ada unit di Master Mesin (Kerusakan Mesin) yang namanya cocok dengan <b>' + escH(d.nama) + '</b>. Samakan nama unit di menu Kerusakan Mesin agar riwayatnya tampil di sini.</div>';
            } else if (!d.riwayat.length) {
                htmlRiwayat = '<div class="mdb-kosong">Unit terhubung: ' + escH(d.mesin_db.join(', ')) + '<br>Belum ada riwayat kerusakan.</div>';
            } else {
                htmlRiwayat = '<div class="mdb-kosong" style="padding-top:0">Unit terhubung: ' + escH(d.mesin_db.join(', ')) + '</div>' +
                    '<table><thead><tr><th>Tanggal</th><th>Kerusakan / Tindakan</th><th>Durasi</th></tr></thead><tbody>' +
                    d.riwayat.map(x => '<tr><td style="white-space:nowrap">' + escH(x.tanggal) + '</td><td><b>' + escH(x.trouble || '') + '</b><br>' + escH(x.action || '') +
                        (x.status ? '<br><span style="font-size:11px;color:var(--muted)">' + escH(x.status) + '</span>' : '') + '</td><td style="white-space:nowrap">' + formatMenit(x.menit) + '</td></tr>').join('') +
                    '</tbody></table>';
            }

            let htmlSp;
            if (!s.total) {
                htmlSp = '<div class="mdb-kosong">Belum ada sparepart yang dipantau untuk mesin ini di Monitoring Sparepart.</div>';
            } else {
                htmlSp = '<table><thead><tr><th>Sparepart</th><th>Batas</th><th>Sisa</th></tr></thead><tbody>' +
                    d.sparepart.map(x => {
                        const kls = x.sisa <= 2 ? 'mdb-merah' : (x.sisa <= 7 ? 'mdb-kuning' : 'mdb-hijau');
                        const tks = x.sisa < 0 ? 'Lewat ' + Math.abs(x.sisa) + ' hari' : x.sisa + ' hari';
                        return '<tr><td>' + escH(x.nama) + (x.spek && x.spek !== '-' ? '<br><span style="font-size:11px;color:var(--muted)">' + escH(x.spek) + '</span>' : '') +
                            '</td><td style="white-space:nowrap">' + escH(x.exp) + '</td><td class="' + kls + '" style="white-space:nowrap">' + tks + '</td></tr>';
                    }).join('') + '</tbody></table>';
            }

            panel.innerHTML =
                '<div class="mdb-head"><span class="mdb-judul">Data DIGITAL-ENGINEERING — ' + escH(d.nama) + '</span><span class="mut" style="margin:0;font-size:12px">' + escH(d.line) + '</span></div>' +
                '<div class="mdb-kartu">' +
                    '<div class="mdb-k"><b>' + (r.kasus_tahun_ini || 0) + '</b>Kerusakan tahun ini</div>' +
                    '<div class="mdb-k"><b>' + formatMenit(r.downtime_menit_tahun_ini || 0) + '</b>Downtime produksi</div>' +
                    '<div class="mdb-k"><b>' + escH(r.terakhir || '-') + '</b>Kerusakan terakhir</div>' +
                    '<div class="mdb-k"><b>' + (s.total || 0) + '</b>Sparepart dipantau</div>' +
                    '<div class="mdb-k" style="color:#ef4444"><b>' + ((s.h2 || 0) + (s.h7 || 0)) + '</b>Perlu perhatian (H-7)</div>' +
                '</div>' +
                '<div class="mdb-grid">' +
                    '<div><div class="mdb-head"><span class="mdb-judul" style="font-size:13px">Riwayat kerusakan terbaru</span>' +
                        (d.link_riwayat ? '<a class="mdb-link" target="_top" href="' + escH(d.link_riwayat) + '">Lihat semua →</a>' : '') + '</div>' + htmlRiwayat + '</div>' +
                    '<div><div class="mdb-head"><span class="mdb-judul" style="font-size:13px">Sparepart terdekat habis umur</span>' +
                        '<a class="mdb-link" target="_top" href="' + escH(d.link_sparepart) + '">Lihat semua →</a></div>' + htmlSp + '</div>' +
                '</div>';
        }

        function siapkanIframe3d(frame) {
            const slide = frame.closest('.p3d-slide');
            try {
                const doc = frame.contentDocument;
                const win = frame.contentWindow;
                // Dashboard 3D baru (layar penuh, #app): berdiri sendiri, tinggi tetap, tanpa CSS/panel tambahan
                if (doc.getElementById('app')) {
                    const atur = () => {
                        const h = Math.max(560, Math.min(860, window.innerHeight - 110));
                        frame.style.height = h + 'px';
                        if (p3dSlides[p3dIdx] === slide) aturTinggiViewport();
                    };
                    atur();
                    window.addEventListener('resize', atur);
                    frame.classList.add('siap');
                    slide.classList.add('siap');
                    aturTinggiViewport();
                    return;
                }
                if (!doc.getElementById('mantis-embed-css')) {
                    const st = doc.createElement('style');
                    st.id = 'mantis-embed-css';
                    st.textContent = CSS_EMBED_3D;
                    doc.head.appendChild(st);
                }
                // beri tahu 3D bahwa ukuran kotaknya berubah
                win.dispatchEvent(new Event('resize'));

                // tinggi iframe mengikuti isi (tanpa scroll di dalam)
                const sesuaikan = () => {
                    const h = doc.documentElement.scrollHeight;
                    if (h > 0) frame.style.height = h + 'px';
                    if (p3dSlides[p3dIdx] === slide) aturTinggiViewport();
                };
                sesuaikan();
                if (win.ResizeObserver) new win.ResizeObserver(sesuaikan).observe(doc.body);

                // klik mesin di 3D -> tampilkan data riwayat & sparepart dari database DIGITAL-ENGINEERING
                pasangPanelDataMantis(doc, win, slide.dataset.line || 'LINE 1');
            } catch (e) {
                // jika file 3D beda domain, tampilkan apa adanya
                frame.style.height = '900px';
            }
            frame.classList.add('siap');
            slide.classList.add('siap');
            aturTinggiViewport();
        }

        function mulai3d(i) {
            const sl = p3dSlides[i]; if (!sl) return;
            sl.dataset.aktif = '1';
            const l = sl.querySelector('.p3d-loading'); if (l) l.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>&nbsp; Memuat 3D...';
            muatSlide(i);
        }
        function muatSlide(i) {
            if (p3dSlides[i] && p3dSlides[i].dataset.axel === '1') { muatAxel(i); return; }
            const frame = p3dSlides[i] && p3dSlides[i].querySelector('iframe[data-src]');
            if (frame && !frame.getAttribute('src') && p3dSlides[i].dataset.aktif === '1') {
                frame.addEventListener('load', () => siapkanIframe3d(frame), { once: true });
                frame.setAttribute('src', frame.dataset.src);
            }
        }

        /* ===== PABRIK 3D LINE 1 dari AXEL Produksi (iframe + token; kunci API hanya di server) ===== */
        let axelOrigin = '';
        async function mintaTokenAxel() {
            const r = await fetch('/api/production/embed-token', { method: 'POST', credentials: 'same-origin' });
            const j = await r.json().catch(() => null);
            if (!r.ok || !j || !j.ok || !j.token) throw new Error((j && j.error) || 'Gagal meminta token 3D.');
            axelOrigin = j.origin; return j;
        }
        async function muatAxel(i) {
            const slide = p3dSlides[i], frame = slide.querySelector('iframe[data-axel]'), info = slide.querySelector('.p3d-loading');
            if (!frame || frame.getAttribute('src')) return;
            try {
                const j = await mintaTokenAxel();
                const url = j.origin + '/embed/pabrik#t=' + j.token;
                frame.addEventListener('load', () => {
                    const atur = () => { frame.style.height = Math.max(560, Math.min(860, window.innerHeight - 110)) + 'px'; if (p3dSlides[p3dIdx] === slide) aturTinggiViewport(); };
                    atur(); window.addEventListener('resize', atur);
                    frame.classList.add('siap'); slide.classList.add('siap'); aturTinggiViewport();
                }, { once: true });
                frame.setAttribute('src', url);
                slide.dataset.file = url;
                if (p3dSlides[p3dIdx] === slide) { const full = document.getElementById('p3dFull'); full.href = url; }
            } catch (e) {
                if (info) info.innerHTML = '<div style="text-align:center;color:#fca5a5"><i class="fa-solid fa-triangle-exclamation"></i> ' + escH(e.message) + '<br><button type="button" class="btn-action" style="margin-top:10px;cursor:pointer" onclick="mulai3d(' + i + ')"><i class="fa-solid fa-rotate"></i> Coba lagi</button></div>';
            }
        }
        // Token habis -> iframe meminta yang baru lewat postMessage (origin dicek persis)
        window.addEventListener('message', async (e) => {
            if (!axelOrigin || e.origin !== axelOrigin || !e.data || e.data.type !== 'axel-embed-expired') return;
            try {
                const { token } = await mintaTokenAxel();
                if (e.source) e.source.postMessage({ type: 'axel-embed-token', token }, axelOrigin);
            } catch (err) { /* gagal: iframe tetap menampilkan status tokennya sendiri; dicoba lagi saat iframe meminta ulang */ }
        });

        function aturTinggiViewport() {
            const slide = p3dSlides[p3dIdx];
            if (slide) p3dViewport.style.height = slide.offsetHeight + 'px';
        }

        function geserPabrik(i) {
            const n = p3dSlides.length;
            if (!n) return;
            p3dIdx = ((i % n) + n) % n;
            p3dTrack.style.transform = `translateX(-${p3dIdx * 100}%)`;

            document.querySelectorAll('#p3dTabs .p3d-tab').forEach((t, k) => t.classList.toggle('aktif', k === p3dIdx));
            document.querySelectorAll('#p3dDots button').forEach((d, k) => d.classList.toggle('aktif', k === p3dIdx));

            const slide = p3dSlides[p3dIdx];
            const full  = document.getElementById('p3dFull');
            if (slide.dataset.ada === '1' && !(slide.dataset.axel === '1' && !/^https/.test(slide.dataset.file))) {
                full.href = slide.dataset.file;
                full.style.display = '';
            } else {
                full.style.display = 'none';
            }

            muatSlide(p3dIdx);
            aturTinggiViewport();
            try { localStorage.setItem('mantis_pabrik3d_aktif', String(p3dIdx)); } catch (e) {}
        }

        // Geser dengan jari / mouse di area tab & halaman "belum tersedia"
        // (di atas gambar 3D, geser dipakai untuk memutar model)
        function pasangSwipe(el) {
            let x0 = null;
            el.addEventListener('pointerdown', e => { x0 = e.clientX; });
            el.addEventListener('pointerup', e => {
                if (x0 === null) return;
                const dx = e.clientX - x0;
                x0 = null;
                if (Math.abs(dx) > 60) geserPabrik(p3dIdx + (dx < 0 ? 1 : -1));
            });
            el.addEventListener('pointercancel', () => { x0 = null; });
        }
        pasangSwipe(document.getElementById('p3dTabs'));
        pasangSwipe(p3dViewport);

        // Sembunyikan / tampilkan panel 3D (pilihan disimpan di browser)
        function togglePanel3d(paksa = null) {
            const card = document.getElementById('p3dCard');
            const btn  = document.getElementById('btnTutup3d');
            const tutup = (paksa !== null) ? paksa : !card.classList.contains('tertutup');
            card.classList.toggle('tertutup', tutup);
            btn.innerHTML = tutup
                ? '<i class="fa-solid fa-chevron-down"></i> <span>Tampilkan</span>'
                : '<i class="fa-solid fa-chevron-up"></i> <span>Sembunyikan</span>';
            try { localStorage.setItem('mantis_panel3d_tutup', tutup ? '1' : '0'); } catch (e) {}
            if (!tutup) setTimeout(aturTinggiViewport, 50);
        }

        window.addEventListener('resize', aturTinggiViewport);

        /* ===== RINGKASAN PRODUKSI & DOWNTIME LINE 1 (langsung dari AXEL, tiap 30 detik saat tab terlihat) ===== */
        (function () {
            const card = document.getElementById('p3dCard'); if (!card) return;
            const box = document.createElement('div');
            box.id = 'axelLive'; box.style.cssText = 'margin:16px 0;background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;color:#111827';
            card.insertAdjacentElement('afterend', box);
            const BELUM = '<span style="color:#9ca3af;font-style:italic;font-weight:500">Belum tercatat</span>';
            const ada = (v) => v !== null && v !== undefined && v !== '';
            const n = (v, suf) => (ada(v) ? escH(String(v)) + (suf || '') : BELUM);
            const jam = (iso) => (iso ? new Date(iso).toLocaleTimeString('id-ID', { timeZone: 'Asia/Makassar', hour: '2-digit', minute: '2-digit', hour12: false }).replace('.', ':') + ' WITA' : '');
            const tile = (judul, isi) => '<div style="flex:1;min-width:150px;background:#f9fafb;border:1px solid #eef0f3;border-radius:12px;padding:12px"><div style="font-size:11.5px;color:#6b7280;font-weight:700;text-transform:uppercase;letter-spacing:.3px">' + judul + '</div><div style="font-size:22px;font-weight:800;margin-top:4px">' + isi + '</div></div>';
            const bagian = (b, fn) => (b && b.available !== false ? fn(b) : BELUM);
            function gambar(r) {
                const d = r.data || {}, pr = d.production, co = d.coal, dt = d.downtime;
                const tgl = ada(d.productionDate) ? escH(d.productionDate) : '';
                const ins = (dt && dt.available !== false && Array.isArray(dt.incidents) ? dt.incidents : []).slice(0, 6).map((x) =>
                    '<tr><td style="padding:6px 8px"><b>' + escH(x.machine || '-') + '</b></td><td style="padding:6px 8px">' + escH(jam(x.stoppedAt)) + '</td><td style="padding:6px 8px">' + (x.resumedAt ? escH(jam(x.resumedAt)) : '<b style="color:#dc2626">Masih berhenti</b>') + '</td><td style="padding:6px 8px">' + n(x.downtimeMin, ' mnt') + '</td><td style="padding:6px 8px">' + (ada(x.fppStatus) ? escH(String(x.fppStatus).replace(/_/g, ' ')) : BELUM) + (x.stale ? ' <span style="color:#d97706;font-weight:700">· belum diperbarui</span>' : '') + '</td></tr>').join('');
                box.innerHTML = '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:12px"><b style="font-size:15px"><i class="fa-solid fa-industry" style="color:#FFC800"></i> Produksi &amp; Downtime Line 1 — langsung dari AXEL Produksi' + (tgl ? ' <span style="font-weight:500;color:#6b7280">(' + tgl + ')</span>' : '') + '</b>' +
                    '<span style="font-size:12px;color:#6b7280">Diperbarui ' + escH(jam(new Date(r.berhasilPada).toISOString())) + ' · otomatis tiap 30 detik</span></div>' +
                    '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
                    tile('Mould hari ini', bagian(pr, (x) => n(x.mould) + ' <span style="font-size:13px;font-weight:600;color:#6b7280">/ ' + n(x.targetMould) + '</span>')) +
                    tile('Pencapaian', bagian(pr, (x) => n(x.achievementPct, '%'))) +
                    tile('Batubara', bagian(co, (x) => n(x.coalKg, ' kg'))) +
                    tile('AC keluar', bagian(co, (x) => n(x.acOut))) +
                    tile('Downtime hari ini', bagian(dt, (x) => n(x.todayMin, ' mnt'))) +
                    tile('FPP menunggu', bagian(dt, (x) => n(x.fppWaiting))) + '</div>' +
                    (ins ? '<div style="overflow-x:auto;margin-top:12px"><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="background:#FFF4C2;color:#5c4400;text-align:left"><th style="padding:6px 8px">Mesin berhenti</th><th style="padding:6px 8px">Berhenti</th><th style="padding:6px 8px">Jalan lagi</th><th style="padding:6px 8px">Downtime</th><th style="padding:6px 8px">Status FPP</th></tr></thead><tbody>' + ins + '</tbody></table></div>' : '');
            }
            function gagal(r) {
                box.innerHTML = '<div style="color:#b91c1c"><b><i class="fa-solid fa-triangle-exclamation"></i> Data langsung Produksi gagal diambil.</b> ' + escH((r && r.error) || 'Tidak ada jawaban.') +
                    '<div style="font-size:12.5px;color:#6b7280;margin-top:4px">' + (r && r.berhasilPada ? 'Terakhir berhasil: ' + escH(jam(new Date(r.berhasilPada).toISOString())) + '. Angka lama tidak ditampilkan karena mungkin sudah tidak berlaku.' : 'Belum pernah berhasil sejak halaman dibuka.') + ' Mencoba lagi otomatis.</div></div>';
            }
            let jalan = false;
            async function muat() {
                if (jalan || document.visibilityState !== 'visible') return;
                jalan = true;
                try {
                    const res = await fetch('/api/production/live', { credentials: 'same-origin', cache: 'no-store' });
                    const r = await res.json().catch(() => null);
                    if (res.ok && r && r.ok) gambar(r); else gagal(r);
                } catch (e) { gagal({ error: 'Jaringan terputus.' }); }
                jalan = false;
            }
            box.innerHTML = '<span style="color:#6b7280"><i class="fa-solid fa-spinner fa-spin"></i> Memuat data langsung Produksi…</span>';
            muat(); setInterval(muat, 30000);
            document.addEventListener('visibilitychange', muat);
        })();

        window.mantisSiap(function () {
            let awal = 0;
            try {
                awal = parseInt(localStorage.getItem('mantis_pabrik3d_aktif') || '0', 10) || 0;
                if (localStorage.getItem('mantis_panel3d_tutup') === '1') togglePanel3d(true);
            } catch (e) {}
            if (awal >= p3dSlides.length) awal = 0;

            // posisi awal tanpa animasi
            p3dTrack.style.transition = 'none';
            geserPabrik(awal);
            requestAnimationFrame(() => { p3dTrack.style.transition = ''; });
        });
    