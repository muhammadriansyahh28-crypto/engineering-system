// Meminta token iframe Pabrik 3D dari Produksi. Hanya untuk pengguna login; kunci API tidak keluar dari server.
import { NextResponse } from 'next/server';
import { sesiAdmin } from '@/lib/fungsi';
import { tokenEmbedProduksi } from '@/lib/clients/production';

export const dynamic = 'force-dynamic';
export async function POST() {
  if (!(await sesiAdmin())) return NextResponse.json({ ok: false, error: 'Sesi habis. Silakan login ulang.' }, { status: 401 });
  try { return NextResponse.json({ ok: true, ...(await tokenEmbedProduksi()) }, { headers: { 'cache-control': 'no-store' } }); }
  catch (e) { return NextResponse.json({ ok: false, error: e.message }, { status: 502 }); }
}
