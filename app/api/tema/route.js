// Simpan pilihan tema gelap/terang (pengganti api-tema.php)
import { NextResponse } from 'next/server';
import { ambilSesi, simpanSesi } from '@/lib/auth';
import { q } from '@/lib/db';

export async function POST(req) {
  const sesi = await ambilSesi();
  if (!sesi) return NextResponse.json({ ok: false }, { status: 401 });
  const form = await req.formData();
  const tema = form.get('tema') === 'terang' ? 'terang' : 'gelap';
  const { iat, exp, t, ...isi } = sesi;
  await simpanSesi({ ...isi, tema });
  if (sesi.id_user) await q('UPDATE users SET tema = $1 WHERE id_user = $2', [tema, Number(sesi.id_user)]).catch(() => {});
  return NextResponse.json({ ok: true, tema });
}
