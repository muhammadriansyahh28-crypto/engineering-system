// Script halaman Laporan Kerusakan (dari laporan.php)
import { js } from '../php';
export const scriptLaporan = (v) => `<script>
        let tCari;
        function cariLaporanServer(ev) {
            clearTimeout(tCari);
            const kirim = () => { const u = new URL(location.href); const v = document.getElementById('searchInput').value.trim(); v ? u.searchParams.set('q', v) : u.searchParams.delete('q'); u.searchParams.delete('hal'); u.searchParams.delete('semua'); u.searchParams.delete('cetak'); location.href = u.toString(); };
            if (ev && ev.key === 'Enter') return kirim();
            tCari = setTimeout(kirim, 700);
        }
        (function () { const i = document.getElementById('searchInput'); if (i && i.value) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } })();
        function cetakSemuaLaporan() {
            ${v.totHal <= 1 || v.semua ? 'window.print();' : `
            const u = new URL(location.href); u.searchParams.set('semua', '1'); u.searchParams.set('cetak', '1'); u.searchParams.delete('hal'); window.open(u.toString(), '_blank');
            `}
        }
        ${v.cetak ? `window.addEventListener('load', function () { setTimeout(function () { window.print(); }, 500); });` : ''}
        function filterLaporanTable() {
            let filter = document.getElementById("searchInput").value.toLowerCase();
            let tr = document.getElementById("tabelLaporan").getElementsByTagName("tr");
            for (let i = 1; i < tr.length; i++) {
                if (tr[i].classList.contains('baris-input')) continue;
                let text = tr[i].innerText.toLowerCase();
                tr[i].style.display = text.indexOf(filter) > -1 ? "" : "none";
            }
        }
        // ===== Input cepat: cocokkan mesin yang diketik dengan daftar =====
        (function () {
            const inp = document.getElementById('mesinInput'), idEl = document.getElementById('idMesinInput'), info = document.getElementById('fiInfo');
            const DATA_MESIN = ${js(v.dataMesin)};
            const LINE_FILTER_HALAMAN = ${js(v.lineFilter)};
            const NAMA_J = {'LINE 1':'JURNAL PABRIK LINE 1','LINE 2':'JURNAL PABRIK LINE 2','PABRIK MORTAR':'JURNAL PABRIK MORTAR'};
            window.NAMA_J_GLOBAL = NAMA_J;
            const stp = document.getElementById('fiPilihJurnal'), frm = document.getElementById('formInput'), jIn = document.getElementById('fiJurnal');
            let jAktif = '', opsi = [];
            const sesi = j => { try { return +(sessionStorage.getItem('mantisSesi_' + j) || 0); } catch (e) { return 0; } };
            function setJurnal(j) {
                jAktif = j; jIn.value = j;
                try { localStorage.setItem('mantisJurnalTerakhir', j); } catch (e) {}
                document.getElementById('fiChipNama').textContent = NAMA_J[j];
                const n = sesi(j); document.getElementById('fiChipJml').textContent = n ? '· ' + n + ' laporan tersimpan di sesi ini' : '';
                const dl = document.getElementById('listMesin'); dl.innerHTML = '';
                opsi = DATA_MESIN.filter(m => m.line === j).map(m => { const o = document.createElement('option'); o.value = m.nama; o.dataset.id = m.id; dl.appendChild(o); return o; });
                stp.style.display = 'none'; frm.style.display = '';
                inp.value = ''; idEl.value = ''; terapkanJenis();
            }
            function tampilPilih() { frm.style.display = 'none'; stp.style.display = ''; }
            const radios = [...document.querySelectorAll('input[name=jenis_input]')], lblM = document.getElementById('fiLabelMesin');
            let lok = false;
            function terapkanJenis() {
                lok = radios.find(r => r.checked).value === 'LOKASI';
                inp.setAttribute('list', lok ? 'listLokasi' : 'listMesin');
                inp.name = lok ? 'lokasi_nama' : '';
                if (!lok) inp.removeAttribute('name');
                inp.placeholder = lok ? 'contoh: jalan pabrik, gudang, atap' : 'contoh: ballmill';
                lblM.textContent = lok ? 'Lokasi / Area (ketik nama; baru = otomatis ditambah)' : 'Mesin ' + (jAktif ? '— ' + jAktif : '') + ' (ketik untuk mencari)';
                idEl.value = '';
                info.classList.remove('ok');
                info.innerHTML = lok ? '<i class="fa-solid fa-location-dot"></i> Mode Lokasi: pilih Buku Jurnal sesuai teknisi yang mengerjakan (mis. lampu kantor depan dikerjakan teknisi Line 1 → Jurnal Line 1). Nama lokasi baru otomatis masuk daftar. Masuk Downtime/KPI ditentukan dari Status (Mengganggu / Tidak Mengganggu Produksi).' : 'Line terisi otomatis dari mesin. Mesin belum ada? Tambahkan dulu di <a href="/mesin">Riwayat Permesinan &amp; Master Mesin</a>.';
            }
            radios.forEach(r => r.addEventListener('change', () => { inp.value = ''; terapkanJenis(); inp.focus(); }));
            function cocok() {
                if (lok) return inp.value.trim().length >= 2;
                const v = inp.value.trim().toLowerCase();
                let o = opsi.find(x => x.value.toLowerCase() === v);
                if (!o && v.length >= 2) { const kand = opsi.filter(x => x.value.toLowerCase().includes(v)); if (kand.length === 1) o = kand[0]; }
                idEl.value = o ? o.dataset.id : '';
                info.classList.toggle('ok', !!o);
                if (o) { info.innerHTML = '<i class="fa-solid fa-circle-check"></i> Mesin: <b>' + o.value + '</b> — Line terisi otomatis.'; }
                else if (v.length >= 2) { const n = opsi.filter(x => x.value.toLowerCase().includes(v)).length; info.innerHTML = n > 1 ? '<i class="fa-solid fa-list"></i> Ada ' + n + ' mesin yang cocok — pilih salah satu dari daftar (nama + line).' : 'Mesin tidak ditemukan di daftar.'; }
                return o;
            }
            inp.addEventListener('input', cocok); inp.addEventListener('change', () => { const o = cocok(); if (o && !lok) inp.value = o.value; });
            terapkanJenis();
            document.getElementById('formInput').addEventListener('submit', e => {
                if (!cocok()) { e.preventDefault(); info.classList.remove('ok'); info.innerHTML = lok ? '<span style="color:#fca5a5">Nama lokasi belum diisi.</span>' : '<span style="color:#fca5a5"><i class="fa-solid fa-triangle-exclamation"></i> Pilih mesin dari daftar yang muncul saat mengetik.</span>'; inp.focus(); }
            });
            // ===== Pop-up Input Laporan: buka / tutup =====
            const modal = document.getElementById('modalLap');
            const buka = (lanjutJ) => { modal.classList.add('buka'); modal.setAttribute('aria-hidden', 'false');
                if (lanjutJ && jAktif) { setTimeout(() => inp.focus(), 60); return; }
                let def = LINE_FILTER_HALAMAN; if (!def) { try { def = localStorage.getItem('mantisJurnalTerakhir') || ''; } catch (e) {} }
                tampilPilih(); let last = ''; try { last = localStorage.getItem('mantisJurnalTerakhir') || ''; } catch (e) {}
                tandai(def || last || 'LINE 1');
                const nm = j => ({'LINE 1':'Line 1','LINE 2':'Line 2','PABRIK MORTAR':'Mortar'}[j]);
                document.querySelector('#fiHintJurnal span').textContent = 'Sebelumnya terpilih: ' + (last ? nm(last) : 'belum ada') + ' (diingat otomatis). Kalau halaman sedang difilter pabrik tertentu, pilihan awalnya mengikuti filter itu.'; };
            const tutup = () => { modal.classList.remove('buka'); modal.setAttribute('aria-hidden', 'true'); };
            document.getElementById('btnInputLap').addEventListener('click', () => { jAktif = ''; buka(false); });
            let jPilih = '';
            const tandai = j => { jPilih = j; document.querySelectorAll('.btn-jurnal').forEach(b => b.classList.toggle('pilih', b.dataset.j === j)); };
            document.querySelectorAll('.btn-jurnal').forEach(b => { b.addEventListener('click', () => tandai(b.dataset.j)); b.addEventListener('dblclick', () => { setJurnal(b.dataset.j); setTimeout(() => inp.focus(), 60); }); });
            document.getElementById('btnLanjutJurnal').addEventListener('click', () => { if (!jPilih) return; setJurnal(jPilih); setTimeout(() => inp.focus(), 60); });
            document.getElementById('btnGantiJurnal').addEventListener('click', () => { buka(false); });
            document.getElementById('btnBatalJurnal').addEventListener('click', tutup);
            document.getElementById('btnBatalLap').addEventListener('click', tutup);
            modal.addEventListener('mousedown', e => { if (e.target === modal) tutup(); });
            document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('buka')) tutup(); });
            const sp = new URLSearchParams(location.search);
            if (sp.get('msg') === 'tersimpan') {
                if (window.tampilNotifMantis) tampilNotifMantis('Data berhasil disimpan', 'Masuk ' + (NAMA_J[sp.get('jr')] || 'jurnal') + '. Form dikosongkan.', 'success');
                const jr = sp.get('jr') || sp.get('jtetap') || ''; if (jr && NAMA_J[jr]) { try { sessionStorage.setItem('mantisSesi_' + jr, sesi(jr) + 1); } catch (e) {} }
                if (sp.get('buka') === '1' && jr && NAMA_J[jr]) { setJurnal(jr); buka(true); }
                const u = new URL(location.href); ['msg', 'buka', 'jr', 'jtetap'].forEach(k => u.searchParams.delete(k)); history.replaceState({}, '', u);
            }
            // Kalau ada galat validasi dari server, buka kembali form-nya
            if (${v.galatInput ? 'true' : 'false'}) { const jj = ${js(v.jurnalPost)}; if (NAMA_J[jj]) { setJurnal(jj); buka(true); } else buka(false); }
        })();
        // ===== Enter berurutan, Tgl Selesai otomatis, simpan tanpa muat ulang =====
        (function () {
            const frm = document.getElementById('formInput'); if (!frm) return;
            const tgl = document.getElementById('fiTgl'), sel = document.getElementById('fiTglSel');
            let manual = false;
            const sinkron = () => { if (!manual) sel.value = tgl.value; };
            sel.value = tgl.value;
            tgl.addEventListener('change', sinkron); tgl.addEventListener('input', sinkron);
            sel.addEventListener('input', () => { manual = sel.value !== '' && sel.value !== tgl.value; if (sel.value === '') { manual = false; sinkron(); } });
            // Enter -> kolom berikutnya (Trouble/Action boleh kosong); kolom terakhir -> simpan & tambah lagi
            const urutan = () => [...frm.querySelectorAll('input:not([type=hidden]):not([type=radio]), textarea, select')].filter(e => e.offsetParent !== null && !e.disabled);
            frm.addEventListener('keydown', e => {
                if (e.key !== 'Enter' || e.defaultPrevented || e.shiftKey || e.target.tagName === 'BUTTON' || e.isComposing) return;
                e.preventDefault();
                const daftar = urutan(), i = daftar.indexOf(e.target);
                if (e.target.id === 'mesinInput') {
                    const v = e.target.value.trim().toLowerCase(), opsi = [...document.querySelectorAll('#listMesin option')];
                    if (v && !opsi.some(o => o.value.toLowerCase() === v)) { const c = opsi.filter(o => o.value.toLowerCase().includes(v)); if (c.length === 1) { e.target.value = c[0].value; e.target.dispatchEvent(new Event('input', {bubbles: true})); e.target.dispatchEvent(new Event('change', {bubbles: true})); } }
                }
                if (i >= 0 && i < daftar.length - 1) { daftar[i + 1].focus(); if (daftar[i + 1].select) daftar[i + 1].select(); }
                else frm.querySelector('button[name=lanjut]').click();
            });
            // Toast kecil (tidak memblokir)
            function toast(teks, ok) {
                let t = document.createElement('div'); t.textContent = teks;
                t.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:99999;padding:12px 18px;border-radius:12px;font-weight:700;font-size:13px;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.4);background:' + (ok ? 'linear-gradient(135deg,#10b981,#059669)' : 'linear-gradient(135deg,#ef4444,#b91c1c)');
                document.body.appendChild(t); setTimeout(() => t.remove(), 3200);
            }
            async function segarkanTabel() {
                try {
                    const uu = new URL(location.href); if (!uu.searchParams.get('semua')) uu.searchParams.set('hal', '9999'); const r = await fetch(uu.toString(), { credentials: 'same-origin' }), h = await r.text();
                    const d = new DOMParser().parseFromString(h, 'text/html'), baru = d.querySelector('.panel.app-card-view'), lama = document.querySelector('.panel.app-card-view');
                    if (baru && lama) lama.replaceWith(baru);
                } catch (e) { location.reload(); }
            }
            let sibuk = false;
            frm.addEventListener('submit', async e => {
                e.preventDefault(); if (sibuk) return;
                const lanjut = e.submitter && e.submitter.name === 'lanjut';
                const fd = new FormData(frm); if (lanjut) fd.append('lanjut', '1');
                sibuk = true; frm.querySelectorAll('button').forEach(b => b.disabled = true);
                try {
                    const r = await fetch(location.pathname + location.search, { method: 'POST', body: fd, credentials: 'same-origin', headers: { 'X-Requested-With': 'fetch' } });
                    const j = await r.json();
                    if (!j.ok) { toast(j.galat || 'Gagal menyimpan.', false); return; }
                    const nm = (window.NAMA_J_GLOBAL || {})[j.jr] || 'jurnal';
                    toast('Data berhasil disimpan — masuk ' + nm, true);
                    try { sessionStorage.setItem('mantisSesi_' + j.jr, (+(sessionStorage.getItem('mantisSesi_' + j.jr) || 0)) + 1); } catch (x) {}
                    const jml = document.getElementById('fiChipJml'); if (jml) { let n = 0; try { n = +sessionStorage.getItem('mantisSesi_' + j.jr) || 0; } catch (x) {} jml.textContent = n ? '· ' + n + ' laporan tersimpan di sesi ini' : ''; }
                    await segarkanTabel();
                    if (lanjut) {
                        ['mesinInput', 'id_mesin', 'trouble', 'action', 'spare_part', 'waktu_mulai', 'waktu_selesai', 'status', 'keterangan', 'lokasi_nama'].forEach(n => { const el = frm.querySelector('[name="' + n + '"]') || document.getElementById(n); if (el) el.value = ''; });
                        manual = false; sinkron(); const m = document.getElementById('mesinInput'); m.value = ''; m.focus();
                    } else { document.getElementById('modalLap').classList.remove('buka'); document.getElementById('modalLap').setAttribute('aria-hidden', 'true'); frm.reset(); manual = false; }
                } catch (x) { toast('Koneksi bermasalah, data belum tersimpan. Coba lagi.', false); }
                finally { sibuk = false; frm.querySelectorAll('button').forEach(b => b.disabled = false); }
            });
        })();
        // ===== Saran teknisi saat mengetik (mendukung beberapa nama dipisah koma) =====
        (function () {
            const NAMA = ${js(v.teknisi)};
            const inp = document.getElementById('fiTeknisi'), box = document.getElementById('saranTk'); let idx = -1, daftar = [];
            const token = () => { const p = inp.value.split(','); return p[p.length - 1].trim(); };
            function pilih(n) { const p = inp.value.split(','); p[p.length - 1] = ' ' + n; inp.value = p.join(',').replace(/^\\s+/, '') + ', '; box.style.display = 'none'; inp.focus(); }
            function tampil() {
                const t = token().toLowerCase(), dipakai = inp.value.split(',').slice(0, -1).map(x => x.trim().toLowerCase());
                daftar = NAMA.filter(n => !dipakai.includes(n.toLowerCase()) && (t === '' ? false : n.toLowerCase().startsWith(t) || n.toLowerCase().includes(t))).slice(0, 8); idx = -1;
                box.innerHTML = daftar.map((n, i) => '<div data-i="' + i + '">' + n + '</div>').join(''); box.style.display = daftar.length ? 'block' : 'none';
                box.querySelectorAll('div').forEach(d => d.addEventListener('mousedown', e => { e.preventDefault(); pilih(daftar[+d.dataset.i]); }));
            }
            inp.addEventListener('input', tampil);
            inp.addEventListener('blur', () => { setTimeout(() => box.style.display = 'none', 120); inp.value = inp.value.replace(/[,\\s]+$/, ''); });
            inp.addEventListener('keydown', e => {
                if (box.style.display !== 'block') return;
                const it = [...box.children];
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); idx = (idx + (e.key === 'ArrowDown' ? 1 : -1) + it.length) % it.length; it.forEach((x, i) => x.classList.toggle('on', i === idx)); }
                else if ((e.key === 'Enter' || e.key === 'Tab') && idx >= 0) { e.preventDefault(); pilih(daftar[idx]); }
                else if (e.key === 'Enter' && daftar.length === 1 && daftar[0].toLowerCase().startsWith(token().toLowerCase())) { e.preventDefault(); pilih(daftar[0]); }
            });
        })();
        // ===== Centang "Ada Berkas" tersimpan langsung =====
        document.addEventListener('change', async ev => {
            const cb = ev.target; if (!cb.classList || !cb.classList.contains('cb-berkas')) return;
            const wrap = cb.closest('.cek-berkas'); wrap.classList.add('simpan');
            const fd = new FormData(); fd.append('id', cb.dataset.id); fd.append('nilai', cb.checked ? 1 : 0);
            try {
                const r = await fetch('/laporan?aksi=berkas', { method: 'POST', body: fd, credentials: 'same-origin' });
                const j = await r.json(); if (!j.ok) throw 0;
                cb.closest('tr').classList.toggle('berkas-abu', cb.checked);
                document.getElementById('jmlBerkas').textContent = document.querySelectorAll('.cb-berkas:checked').length;
            } catch (e) { cb.checked = !cb.checked; alert('Gagal menyimpan tanda berkas. Coba lagi.'); }
            wrap.classList.remove('simpan');
        });
</script>`;
