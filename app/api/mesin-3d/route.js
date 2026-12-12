// Data mesin saat diklik di tampilan 3D pabrik (pengganti api-mesin-3d.php)
import { NextResponse } from 'next/server';
import { ambilSesi } from '@/lib/auth';
import { q } from '@/lib/db';
import { sekarangWita, tglPendek } from '@/lib/format';

const ABAIKAN = ['NO', 'S', 'D', 'SD', 'DAN', 'PART', 'MESIN', 'UMUM', 'ALL', 'UNIT'];
function tokenMesin(nama) {
  const n = String(nama).toUpperCase().replace(/[^A-Z0-9 ]+/g, ' ');
  const huruf = [], angka = [];
  for (const t of n.trim().split(/\s+/)) {
    if (!t || ABAIKAN.includes(t)) continue;
    if (/^\d+$/.test(t)) angka.push(parseInt(t, 10)); else huruf.push(t);
  }
  return [huruf, angka];
}
function cocokMesin(nama3d, namaDb) {
  const [h3, a3] = tokenMesin(nama3d), [hd, ad] = tokenMesin(namaDb);
  const wajib = h3.filter((t) => t.length >= 3);
  if (!wajib.length) return false;
  if (!wajib.every((t) => hd.includes(t))) return false;
  const rentang = /s\/d|&/i.test(nama3d);
  if (!rentang && a3.length && ad.length && !a3.some((x) => ad.includes(x))) return false;
  return true;
}
function durasiMenit(r) {
  if (!r.tanggal_mulai || !r.waktu_mulai || !r.waktu_selesai) return 0;
  const a = new Date(`${r.tanggal_mulai}T${r.waktu_mulai}Z`).getTime();
  let b = new Date(`${r.tanggal_selesai || r.tanggal_mulai}T${r.waktu_selesai}Z`).getTime();
  if (isNaN(a) || isNaN(b)) return 0;
  if (b < a) b += 86400000;
  return Math.round((b - a) / 60000);
}

export async function GET(req) {
  if (!(await ambilSesi())) return NextResponse.json({ error: 'Belum login' }, { status: 401 });
  const sp = req.nextUrl.searchParams;
  const nama3d = (sp.get('nama') || '').trim();
  const line = (sp.get('line') || 'LINE 1').trim();
  if (!nama3d) return NextResponse.json({ error: 'Nama mesin kosong' });

  const daftarLine = line === 'LINE 1' ? ['LINE 1', 'Line 01'] : line === 'LINE 2' ? ['LINE 2', 'Line 02'] : [line];
  const mesinCocok = new Map();
  const mesin = await q("SELECT id_mesin, nama_unit FROM mesin WHERE COALESCE(jenis,'MESIN')='MESIN' AND (lokasi_line = ANY($1) OR lokasi_line IS NULL OR lokasi_line = '') ORDER BY id_mesin", [daftarLine]);
  for (const m of mesin) if (cocokMesin(nama3d, m.nama_unit)) mesinCocok.set(m.id_mesin, m.nama_unit);

  const tahun = String(sekarangWita().tahun);
  const riwayat = [];
  const ringkas = { kasus: 0, kasus_tahun_ini: 0, downtime_menit_tahun_ini: 0, terakhir: null };
  if (mesinCocok.size) {
    const rows = await q('SELECT r.*, m.nama_unit FROM riwayat_perbaikan r JOIN mesin m ON m.id_mesin = r.id_mesin WHERE r.id_mesin = ANY($1) ORDER BY r.tanggal_mulai DESC, r.id_perbaikan DESC', [[...mesinCocok.keys()]]);
    ringkas.kasus = rows.length;
    rows.forEach((r, i) => {
      const menit = durasiMenit(r);
      if (String(r.tanggal_mulai).slice(0, 4) === tahun) {
        ringkas.kasus_tahun_ini++;
        if (String(r.status || '').trim().toLowerCase() === 'mengganggu produksi') ringkas.downtime_menit_tahun_ini += menit;
      }
      if (i < 8) riwayat.push({ tanggal: tglPendek(r.tanggal_mulai), unit: r.nama_unit, trouble: r.trouble || '', action: r.action || '', status: r.status || '', menit });
    });
    if (rows.length) ringkas.terakhir = riwayat[0]?.tanggal ?? null;
  }

  const sparepart = [];
  const spRingkas = { total: 0, h2: 0, h7: 0, aman: 0 };
  try {
    const spm = await q('SELECT id_sp_mesin, nama_unit FROM sp_mesin WHERE lokasi_line = $1', [line]);
    const ids = spm.filter((m) => m.nama_unit.trim().toUpperCase() === nama3d.toUpperCase() || cocokMesin(nama3d, m.nama_unit)).map((m) => m.id_sp_mesin);
    if (ids.length) {
      const rows = await q("SELECT nama_sparepart, spesifikasi, tanggal_expired, (tanggal_expired - CURRENT_DATE) AS sisa FROM monitoring_sparepart WHERE status_pakai = 'Aktif' AND id_sp_mesin = ANY($1) ORDER BY sisa ASC", [ids]);
      spRingkas.total = rows.length;
      rows.forEach((r, i) => {
        const s = Number(r.sisa);
        if (s <= 2) spRingkas.h2++; else if (s <= 7) spRingkas.h7++; else spRingkas.aman++;
        if (i < 8) sparepart.push({ nama: r.nama_sparepart, spek: r.spesifikasi, sisa: s, exp: tglPendek(r.tanggal_expired) });
      });
    }
  } catch { /* lewati */ }

  const idPertama = mesinCocok.size ? [...mesinCocok.keys()][0] : 0;
  return NextResponse.json({
    nama: nama3d, line, mesin_db: [...mesinCocok.values()], ringkas, riwayat, sp_ringkas: spRingkas, sparepart,
    link_riwayat: idPertama ? `/riwayat-mesin?id=${idPertama}&jenis=semua` : null,
    link_sparepart: `/monitoring-sparepart?line=${encodeURIComponent(line)}&q=${encodeURIComponent(nama3d)}`,
  });
}
