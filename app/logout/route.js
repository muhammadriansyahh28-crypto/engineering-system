// Keluar dari sistem (pengganti login.php?logout=1)
import { NextResponse } from 'next/server';
import { ambilSesi, hapusSesi } from '@/lib/auth';
import { catatLog } from '@/lib/log';

export async function GET(req) {
  const sesi = await ambilSesi();
  if (sesi) await catatLog(sesi, { aksi: 'LOGOUT', keterangan: 'Keluar dari sistem', modul: 'Login Sistem', halaman: 'logout' });
  await hapusSesi();
  return NextResponse.redirect(new URL('/login', req.url));
}
