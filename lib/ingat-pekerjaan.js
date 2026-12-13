// PENGINGAT INPUT HARIAN untuk Teknisi / Kasie Workshop (berlaku untuk Pekerjaan Lanjutan):
// pekerjaan yang belum Selesai harus diinput tiap hari. Bila sudah N hari TANPA input, muncul pengingat:
//   3 hari tanpa input = pengingat (besok batas) | 4 hari = batas terakhir | lebih dari 4 hari = melewati batas.
// "Tanpa input" dihitung dari tanggal input terakhir pekerjaan itu (input hari ini = 0 hari).
import { qp } from './db';

export const BATAS_HARI = 4;   // paling lama 4 hari tanpa input
export const INGAT_HARI = 3;   // pengingat mulai muncul di hari ke-3

const selisihHari = (a, b) => Math.round((Date.parse(b.slice(0, 10) + 'T00:00:00Z') - Date.parse(a.slice(0, 10) + 'T00:00:00Z')) / 86400000);

/** Jumlah hari sejak input terakhir (0 = sudah diinput hari ini) */
export const hariTanpaInput = (terakhir, hariIni) => Math.max(0, selisihHari(terakhir, hariIni));

/** 'h3' (3 hari) | 'h4' (4 hari = batas) | 'lewat' (> 4 hari) | '' (belum perlu) */
export const levelIngat = (tanpa) => (tanpa > BATAS_HARI ? 'lewat' : tanpa >= BATAS_HARI ? 'h4' : tanpa >= INGAT_HARI ? 'h3' : '');

/** Pekerjaan milik teknisi yang belum selesai dan sudah >= 3 hari tanpa input. Urut: paling lama tanpa input dulu. */
export async function pengingatPekerjaan(idKaryawan, hariIni) {
  const rows = await qp(`SELECT * FROM (
      SELECT DISTINCT ON (kode_pekerjaan, date_trunc('month', tanggal)) kode_pekerjaan, jenis_pekerjaan, keterangan, akumulasi_jam, target_jam, tanggal::text AS terakhir
      FROM laporan_workshop
      WHERE kode_pekerjaan <> '' AND id_pembuat = ? AND tanggal >= ?::date - 45
      ORDER BY kode_pekerjaan, date_trunc('month', tanggal), tanggal DESC, id_workshop DESC) t
    WHERE keterangan <> 'Selesai'`, [idKaryawan, hariIni]);
  const hasil = [];
  for (const r of rows) {
    const tanpa = hariTanpaInput(r.terakhir, hariIni), level = levelIngat(tanpa);
    if (level) hasil.push({ kode: r.kode_pekerjaan, jenis: r.jenis_pekerjaan, terakhir: r.terakhir, tanpa, level, akum: +r.akumulasi_jam || 0, target: +r.target_jam || 0 });
  }
  return hasil.sort((a, b) => b.tanpa - a.tanpa || String(a.kode).localeCompare(String(b.kode), undefined, { numeric: true }));
}
