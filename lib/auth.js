// Ambil sesi di halaman/aksi server
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { NAMA_COOKIE, bacaToken, buatToken, opsiCookie } from './session';

export async function ambilSesi() {
  const c = await cookies();
  return bacaToken(c.get(NAMA_COOKIE)?.value);
}

/** Wajib login sebagai Admin; jika tidak, arahkan ke halaman login */
export async function wajibAdmin() {
  const s = await ambilSesi();
  if (!s) redirect('/login');
  if (s.role === 'teknisi') redirect('/teknisi-beranda');
  return s;
}

export async function simpanSesi(data) {
  const c = await cookies();
  c.set(NAMA_COOKIE, await buatToken(data), opsiCookie);
}

export async function hapusSesi() {
  const c = await cookies();
  c.delete(NAMA_COOKIE);
}

export async function ipKlien() {
  const h = await headers();
  for (const k of ['cf-connecting-ip', 'x-forwarded-for', 'x-real-ip']) {
    const v = h.get(k);
    if (v) return v.split(',')[0].trim();
  }
  return '0.0.0.0';
}
