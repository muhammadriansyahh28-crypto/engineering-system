// =====================================================================
// HARI KERJA CUTI (terjemahan includes/cuti-hari.php)
// Senin–Sabtu dihitung; Minggu dan tanggal merah TIDAK dihitung.
// Satu surat bisa berisi beberapa tanggal yang tidak berurutan.
// =====================================================================
import { q } from './db';
import { sekarangWita } from './format';

const BLN = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const tglKe = (ymd) => new Date(ymd + 'T00:00:00Z');
const keYmd = (d) => d.toISOString().slice(0, 10);
export const tambahHari = (ymd, n) => { const d = tglKe(ymd); d.setUTCDate(d.getUTCDate() + n); return keYmd(d); };
/** 1 = Senin ... 7 = Minggu (date('N')) */
export const hariN = (ymd) => { const w = tglKe(ymd).getUTCDay(); return w === 0 ? 7 : w; };

/** Peta tanggal merah: tanggal tetap tiap tahun + isian menu Hari Libur */
export async function hariLiburMap() {
  const map = {}; const t = sekarangWita().tahun;
  for (let y = t - 2; y <= t + 4; y++) {
    map[`${y}-01-01`] = 'Tahun Baru Masehi'; map[`${y}-05-01`] = 'Hari Buruh Internasional';
    map[`${y}-06-01`] = 'Hari Lahir Pancasila'; map[`${y}-08-17`] = 'Hari Kemerdekaan RI'; map[`${y}-12-25`] = 'Hari Raya Natal';
  }
  try { for (const r of await q('SELECT tanggal, keterangan FROM hari_libur')) map[r.tanggal] = r.keterangan; } catch { /* lewati */ }
  return map;
}
export const isHariKerja = (ymd, libur) => hariN(ymd) !== 7 && !(ymd in libur);
export function tglIndoPanjang(ymd, denganTahun = true) {
  const m = String(ymd || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return '';
  return `${+m[3]} ${BLN[+m[2]]}` + (denganTahun ? ` ${m[1]}` : '');
}
/** Daftar tanggal dari form (tanggal_daftar) atau rentang lama. Hasil: hari kerja saja, unik, terurut. */
export function normalisasiTanggalCuti(post, libur) {
  let semua = String(post.tanggal_daftar ?? '').split(/[,\s;]+/).filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x));
  if (!semua.length && post.tanggal_mulai && post.tanggal_selesai && post.tanggal_selesai >= post.tanggal_mulai) {
    for (let t = post.tanggal_mulai, n = 0; t <= post.tanggal_selesai && n < 400; t = tambahHari(t, 1), n++) semua.push(t);
  }
  return [...new Set(semua.filter((d) => isHariKerja(d, libur)))].sort();
}
export const daftarDariRow = (r, libur) => normalisasiTanggalCuti({ tanggal_daftar: r.tanggal_daftar ?? '', tanggal_mulai: r.tanggal_mulai ?? '', tanggal_selesai: r.tanggal_selesai ?? '' }, libur);
/** Kelompokkan hari kerja berurutan (Minggu/tanggal merah di antaranya dilewati) */
export function kelompokPeriode(list, libur) {
  const g = [];
  for (const d of list) {
    let sambung = false;
    if (g.length) {
      sambung = true;
      for (let t = tambahHari(g[g.length - 1][1], 1); t < d; t = tambahHari(t, 1)) if (isHariKerja(t, libur)) { sambung = false; break; }
    }
    if (sambung) g[g.length - 1][1] = d; else g.push([d, d]);
  }
  return g;
}
export function teksPeriode(list, libur) {
  return kelompokPeriode(list, libur).map(([a, z]) => (a === z ? tglIndoPanjang(a) : a.slice(0, 7) === z.slice(0, 7) ? `${+a.slice(8, 10)} – ${tglIndoPanjang(z)}` : `${tglIndoPanjang(a)} – ${tglIndoPanjang(z)}`)).join('; ');
}
/** 'rentang' = "11 s/d 13 Desember 2026", 'daftar' = "11, 26, 28 Desember 2026" */
export function teksTanggalMode(list, libur, mode = '') {
  if (!list.length) return '-';
  if (mode !== 'rentang' && mode !== 'daftar') mode = kelompokPeriode(list, libur).length === 1 ? 'rentang' : 'daftar';
  if (mode === 'rentang') {
    const a = list[0], z = list[list.length - 1];
    if (a === z) return tglIndoPanjang(a);
    if (a.slice(0, 7) === z.slice(0, 7)) return `${+a.slice(8, 10)} s/d ${tglIndoPanjang(z)}`;
    return `${tglIndoPanjang(a)} s/d ${tglIndoPanjang(z)}`;
  }
  const per = new Map();
  for (const d of list) { const k = d.slice(0, 7); if (!per.has(k)) per.set(k, []); per.get(k).push(+d.slice(8, 10)); }
  return [...per].map(([ym, tg]) => `${tg.join(', ')} ${BLN[+ym.slice(5, 7)]} ${ym.slice(0, 4)}`).join(', ');
}
export const teksTanggalSaja = (r, libur) => teksTanggalMode(daftarDariRow(r, libur), libur, r.mode_tanggal ?? '');
export function teksTanggalCuti(r, libur) {
  const list = daftarDariRow(r, libur);
  return list.length ? `${teksTanggalSaja(r, libur)} (${list.length} Hari kerja)` : '-';
}
