// =====================================================================
// PENJAGA HALAMAN (pengganti pengecekan $_SESSION di tiap file PHP)
// - Belum login -> ke /login
// - Diam lebih dari 30 menit (teknisi 12 jam) -> keluar otomatis
// - Teknisi hanya boleh membuka halaman teknisi
// - Password bawaan wajib diganti dulu
// =====================================================================
import { NextResponse } from 'next/server';
import { NAMA_COOKIE, bacaToken, buatToken, batasDiamDetik, opsiCookie } from './lib/session';

const HALAMAN_TEKNISI = ['/teknisi-beranda', '/teknisi-hari-ini', '/teknisi-baru', '/teknisi-lanjutan', '/teknisi-kode', '/teknisi-workshop', '/teknisi-riwayat', '/teknisi-laporan'];

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  // API antar sistem (/api/v1/*) tidak memakai cookie login: route handler-nya memeriksa header x-api-key sendiri.
  if (pathname === '/api/v1' || pathname.startsWith('/api/v1/')) return NextResponse.next();
  const sesi =await bacaToken(req.cookies.get(NAMA_COOKIE)?.value);
  const keLogin = (param = '') => {
    const url = new URL('/login' + param, req.url);
    const r = NextResponse.redirect(url);
    r.cookies.delete(NAMA_COOKIE);
    return r;
  };

  if (pathname === '/login') {
    if (sesi) return NextResponse.redirect(new URL(sesi.role === 'teknisi' ? '/teknisi-beranda' : '/laporan', req.url));
    return NextResponse.next();
  }

  if (!sesi) {
    if (pathname.startsWith('/api/')) return NextResponse.json({ ok: false }, { status: 401 });
    const asal = pathname + req.nextUrl.search;
    return keLogin(pathname === '/' ? '' : '?next=' + encodeURIComponent(asal));
  }

  const kini = Math.floor(Date.now() / 1000);
  if (kini - Number(sesi.t || 0) > batasDiamDetik(sesi)) return keLogin('?timeout=1');

  if (sesi.role === 'teknisi' && !HALAMAN_TEKNISI.includes(pathname) && pathname !== '/logout') {
    if (pathname.startsWith('/api/')) return NextResponse.json({ ok: false }, { status: 403 });
    return NextResponse.redirect(new URL('/teknisi-beranda', req.url));
  }
  if (sesi.wajibGanti && !['/ganti-password', '/logout'].includes(pathname)) {
    return NextResponse.redirect(new URL('/ganti-password?wajib=1', req.url));
  }
  if (pathname === '/') return NextResponse.redirect(new URL(sesi.role === 'teknisi' ? '/teknisi-beranda' : '/laporan', req.url));

  // Perbarui waktu aktivitas terakhir
  const res = NextResponse.next();
  const { iat, exp, t, ...isi } = sesi;
  res.cookies.set(NAMA_COOKIE, await buatToken(isi), opsiCookie);
  return res;
}

export const config = {
  // Lewati file statis (assets, gambar, halaman 3D) dan file internal Next.js
  matcher: ['/((?!_next/|assets/|favicon|sw\\.js|\\.well-known/|pabrik-3d.*\\.html).*)'],
};
