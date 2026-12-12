/* =====================================================================
   DIGITAL-ENGINEERING — PEMBACA PDF "PERMINTAAN BARANG" & "PERMINTAAN BELI BARANG" ACCURATE
   Dibaca langsung di browser (pdf.js), tanpa internet & tanpa AI.
   Hasil: daftar dokumen PR beserta barangnya + perkiraan kolom Proyek.
   ===================================================================== */
(function () {
    const BULAN = { jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, agt: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12 };

    function tglKeIso(teks) {
        const m = String(teks || '').trim().match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})$/);
        if (!m) return '';
        const b = BULAN[m[2].toLowerCase()];
        return b ? `${m[3]}-${String(b).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}` : '';
    }
    function tglJamKeIso(teks) {
        const m = String(teks || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}:\d{2}(?::\d{2})?)/);
        return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')} ${m[4]}` : '';
    }
    // "1.200" -> 1200 ; "1,5" -> 1.5
    function angka(teks) {
        const s = String(teks || '').trim().replace(/\./g, '').replace(',', '.');
        const n = parseFloat(s);
        return isNaN(n) ? 0 : n;
    }
    const rapi = s => String(s || '').replace(/\s+/g, ' ').trim();

    // ---------- Menentukan "Proyek" dari teks keterangan / catatan ----------
    function setelahUntuk(teks) {
        const t = rapi(teks);
        const m = t.match(/^(.*)\bUNTUK\b\s*(.*)$/i);
        if (!m) return null;
        const hasil = rapi(m[2]).replace(/^[:\-–]+\s*/, '');
        return hasil || null;
    }
    function proyekDariCatatan(catatan, barang) {
        let teks = rapi(catatan);
        if (!teks) return barang.map(() => '');

        // Tujuan umum "==>> UNTUK ...."
        let umum = null;
        const iPanah = teks.search(/=+\s*>+/);
        if (iPanah >= 0) {
            umum = setelahUntuk(teks.slice(iPanah).replace(/^=+\s*>+\s*/, '')) || rapi(teks.slice(iPanah).replace(/^=+\s*>+\s*/, ''));
            teks = rapi(teks.slice(0, iPanah));
        }

        // Pecah daftar bernomor "1. ... 2. ... "
        const potong = teks.split(/(?:^|\s)\d{1,2}\s*\.\s+(?=[^\d\s])/).map(rapi).filter(Boolean);
        const bernomor = /(?:^|\s)1\s*\.\s+/.test(teks) && potong.length > 1;

        if (!bernomor) {
            const nm = rapi(barang[0] && barang[0].nama).toUpperCase();
            const sisa = (barang.length === 1 && nm && teks.toUpperCase().startsWith(nm)) ? teks.slice(nm.length) : teks;
            const p = setelahUntuk(sisa) || umum || '';
            return barang.map(() => p);
        }

        // Buang nama barang di awal segmen (nama barang bisa berisi kata "UNTUK", mis. "FASTENER UNTUK CONVEYOR")
        const tanpaNama = potong.map((s, i) => {
            const calon = potong.length === barang.length ? [barang[i]] : barang;
            for (const b of calon) {
                const nm = rapi(b && b.nama).toUpperCase();
                if (nm && s.toUpperCase().startsWith(nm)) return rapi(s.slice(nm.length));
            }
            return s;
        });
        const tujuan = tanpaNama.map(s => setelahUntuk(s) || (/^UNTUK\b/i.test(s) ? null : null));
        // Segmen tanpa "UNTUK" ikut tujuan segmen berikutnya (satu kelompok), atau tujuan umum
        for (let i = tujuan.length - 1; i >= 0; i--) {
            if (!tujuan[i]) {
                let j = i + 1;
                while (j < tujuan.length && !tujuan[j]) j++;
                tujuan[i] = (j < tujuan.length ? tujuan[j] : null) || umum || '';
            }
        }

        if (potong.length === barang.length) return tujuan;

        // Jumlah tidak sama: cocokkan lewat nama barang
        const semua = setelahUntuk(teks) || umum || '';
        return barang.map(b => {
            const kunci = rapi(b.nama).toUpperCase().slice(0, 14);
            const idx = potong.findIndex(s => s.toUpperCase().includes(kunci));
            return idx >= 0 ? tujuan[idx] : semua;
        });
    }

    // ---------- Baca satu halaman PDF menjadi struktur dokumen ----------
    function bacaHalaman(items) {
        const teksSemua = items.map(i => i.s).join(' ');
        const nomor = (teksSemua.match(/PR\.\d{4}\.\d{2}\.\d+/) || [])[0];
        if (!nomor) return null;

        const jenis = /Permintaan\s+Beli\s+Barang/i.test(teksSemua) ? 'BELI' : 'KIRIM';
        const iTgl = items.find(i => /^\d{1,2}\s+[A-Za-z]{3}\s+\d{4}$/.test(i.s.trim()) && i.x > 380 && i.y > 700);
        const iSetuju = items.find(i => /\d{1,2}\/\d{1,2}\/\d{4}\s+\d{1,2}:\d{2}/.test(i.s));

        const kepala = items.find(i => /^Kode Barang$/i.test(i.s.trim()));
        const lblCatatan = items.find(i => /^Catatan$/i.test(i.s.trim()));
        const yAtas = kepala ? kepala.y - 3 : 690;
        const yBawah = lblCatatan ? lblCatatan.y + 3 : 0;

        // Isi tabel barang
        const tabel = items.filter(i => i.y < yAtas && i.y > yBawah).sort((a, b) => b.y - a.y || a.x - b.x);
        const barang = [];
        let skr = null;
        tabel.forEach(i => {
            const s = i.s.trim();
            if (i.x < 100 && /^[A-Z]{2,4}\.\d{3,}/.test(s)) {
                skr = { kode: s.split(/\s+/)[0], nama: '', keterangan: '', qty: 0, satuan: '', tgl_diminta: '', y: i.y };
                barang.push(skr);
                return;
            }
            if (!skr) return;
            if (i.x >= 100 && i.x < 250) skr.nama += ' ' + s;
            else if (i.x >= 250 && i.x < 420) skr.keterangan += ' ' + s;
            else if (i.x >= 420 && i.x < 500) {
                const m = s.match(/^([\d.,]+)\s*([A-Za-z]+)?$/);
                if (m) { skr.qty = angka(m[1]); if (m[2]) skr.satuan = m[2].toUpperCase(); }
                else if (/^[A-Za-z]{2,5}$/.test(s)) skr.satuan = s.toUpperCase();
            } else if (i.x >= 500) {
                const t = tglKeIso(s);
                if (t) skr.tgl_diminta = t;
            }
        });

        // Catatan (teks rata kiri di bawah label "Catatan")
        const catatan = lblCatatan
            ? items.filter(i => i.y < lblCatatan.y - 1 && i.x < 100 && !/^Halaman/i.test(i.s)).sort((a, b) => b.y - a.y).map(i => i.s.trim()).join(' ')
            : '';

        return {
            no_pr: nomor,
            jenis: jenis,
            tanggal: iTgl ? tglKeIso(iTgl.s) : '',
            tgl_disetujui: iSetuju ? tglJamKeIso(iSetuju.s) : '',
            catatan: rapi(catatan),
            barang: barang.map(b => ({ kode: b.kode, nama: rapi(b.nama), keterangan: rapi(b.keterangan), qty: b.qty, satuan: b.satuan, tgl_diminta: b.tgl_diminta }))
        };
    }

    // ---------- Baca seluruh file PDF ----------
    async function bacaPdf(file, kemajuan) {
        const data = new Uint8Array(await file.arrayBuffer());
        const pdf = await pdfjsLib.getDocument({ data }).promise;
        const dokumen = [];
        for (let p = 1; p <= pdf.numPages; p++) {
            const hal = await pdf.getPage(p);
            const tc = await hal.getTextContent();
            const items = tc.items.filter(i => i.str && i.str.trim()).map(i => ({ s: i.str, x: i.transform[4], y: i.transform[5] }));
            const d = bacaHalaman(items);
            if (d) {
                const sebelumnya = dokumen[dokumen.length - 1];
                if (sebelumnya && sebelumnya.no_pr === d.no_pr) {
                    // Dokumen lanjutan (halaman 2 dst.)
                    sebelumnya.barang.push(...d.barang);
                    if (d.catatan) sebelumnya.catatan = rapi(sebelumnya.catatan + ' ' + d.catatan);
                } else {
                    d.sumber = file.name + ' hal. ' + p;
                    dokumen.push(d);
                }
            }
            if (kemajuan) kemajuan(p, pdf.numPages, file.name);
        }
        // Tentukan proyek tiap barang
        dokumen.forEach(d => {
            const dariCatatan = proyekDariCatatan(d.catatan, d.barang);
            d.barang.forEach((b, i) => {
                let p = '';
                if (d.jenis === 'BELI' && b.keterangan) p = setelahUntuk(b.keterangan) || b.keterangan;
                if (!p) p = dariCatatan[i] || '';
                b.proyek = rapi(p).toUpperCase();
            });
        });
        return dokumen;
    }

    window.PRAccurate = { bacaPdf, proyekDariCatatan, tglKeIso };
})();
