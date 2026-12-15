// Meneruskan data langsung Pabrik 3D Line 1 dari Produksi ke browser (kunci API tetap di server). Hanya untuk pengguna login.
import { NextResponse } from 'next/server';
import { sesiAdmin } from '@/lib/fungsi';
import { liveProduksi } from '@/lib/clients/production';

export const dynamic = 'force-dynamic';
export async function GET() {
  if (!(await sesiAdmin())) return NextResponse.json({ ok: false, error: 'Sesi habis. Silakan login ulang.' }, { status: 401 });
  const r = await liveProduksi();
  return NextResponse.json(r, { headers: { 'cache-control': 'no-store' } });
}
