// =====================================================================
// SESI LOGIN (pengganti $_SESSION PHP)
// Disimpan di cookie terenkripsi-tanda-tangan (JWT). Tidak butuh server sesi,
// cocok untuk Vercel. Kunci rahasia: SESSION_SECRET di Environment Variables.
// =====================================================================
import { SignJWT, jwtVerify } from 'jose';

export const NAMA_COOKIE = 'mantis_sesi';
export const BATAS_DIAM_MENIT = 30;          // admin keluar otomatis setelah 30 menit diam
export const BATAS_DIAM_TEKNISI_MENIT = 720; // teknisi 12 jam

function kunci() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('SESSION_SECRET belum diisi / kurang dari 32 karakter (lihat README).');
  return new TextEncoder().encode(s);
}

export async function buatToken(data) {
  return new SignJWT({ ...data, t: Math.floor(Date.now() / 1000) })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('13h')
    .sign(kunci());
}

export async function bacaToken(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, kunci());
    return payload;
  } catch {
    return null;
  }
}

export function batasDiamDetik(sesi) {
  return (sesi?.role === 'teknisi' ? BATAS_DIAM_TEKNISI_MENIT : BATAS_DIAM_MENIT) * 60;
}

export const opsiCookie = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 60 * 60 * 13,
};
