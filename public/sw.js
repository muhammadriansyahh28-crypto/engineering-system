/* SERVICE WORKER aplikasi Teknisi: halaman tetap terbuka walau tanpa sinyal.
   - File statis (/assets, /_next/static): simpan, pakai dulu lalu perbarui diam-diam.
   - Halaman teknisi: ambil dari jaringan; bila gagal/lambat, pakai salinan terakhir yang pernah dibuka.
   Data yang diinput saat tanpa sinyal disimpan di HP (antrian) oleh teknisi-offline.js, bukan di sini. */
const V = 'v1';
const STATIS = 'tk-statis-' + V, HALAMAN = 'tk-halaman-' + V;
const HALAMAN_TEKNISI = ['/teknisi-beranda', '/teknisi-baru', '/teknisi-lanjutan', '/teknisi-laporan', '/teknisi-riwayat', '/teknisi-kode'];

self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== STATIS && k !== HALAMAN) await caches.delete(k);
    await self.clients.claim();
  })());
});

const halamanTeknisi = (u) => HALAMAN_TEKNISI.includes(u.pathname);

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== location.origin) return;

  // Buka halaman login = mungkin ganti akun -> hapus salinan halaman lama (data pribadi)
  if (req.mode === 'navigate' && u.pathname === '/login') { e.waitUntil(caches.delete(HALAMAN)); return; }

  if (u.pathname.startsWith('/assets/') || u.pathname.startsWith('/_next/static/')) {
    e.respondWith((async () => {
      const c = await caches.open(STATIS), ada = await c.match(req);
      const jaringan = fetch(req).then((r) => { if (r && r.status === 200) c.put(req, r.clone()); return r; }).catch(() => null);
      return ada || (await jaringan) || Response.error();
    })());
    return;
  }

  if (req.mode === 'navigate' && halamanTeknisi(u)) {
    e.respondWith((async () => {
      const c = await caches.open(HALAMAN);
      try {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 7000);
        const r = await fetch(req, { signal: ctl.signal }); clearTimeout(t);
        // simpan hanya halaman asli (bukan pengalihan ke login)
        if (r && r.status === 200 && !r.redirected && !new URL(r.url).pathname.startsWith('/login')) c.put(req, r.clone());
        return r;
      } catch (err) {
        const salinan = (await c.match(req)) || (await c.match(req, { ignoreSearch: true }));
        if (salinan) return salinan;
        return new Response('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:sans-serif;text-align:center;padding:40px 20px;background:#fffdf2;color:#1f2937"><h2>Tidak ada sinyal</h2><p>Halaman ini belum pernah dibuka di HP ini, jadi belum bisa ditampilkan tanpa sinyal.<br>Buka dulu saat ada sinyal, lalu halaman ini akan tersedia.</p><a href="/teknisi-beranda" style="display:inline-block;margin-top:14px;background:#FFC800;color:#111;font-weight:700;padding:12px 22px;border-radius:12px;text-decoration:none">Coba lagi</a></body>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
    })());
  }
});
