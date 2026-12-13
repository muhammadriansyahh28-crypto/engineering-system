// PENGINGAT PEKERJAAN BARU untuk Teknisi / Kasie Workshop:
// satu pekerjaan sebaiknya selesai dan dilaporkan paling lama BATAS_HARI hari sejak mulai (hari 1 = tanggal mulai).
// Pengingat muncul mulai hari ke-INGAT_HARI selama pekerjaan belum berstatus Selesai.
import { qp } from './db';

export const BATAS_HARI = 4;
export const INGAT_HARI = 3;

const selisihHari = (a, b) => Math.round((Date.parse(b.slice(0, 10) + 'T00:00:00Z') - Date.parse(a.slice(0, 10) + 'T00:00:00Z')) / 86400000);

/** Hari ke-N sejak tanggal mulai (tanggal mulai = hari ke-1) */
export const hariKe = (awal, hariIni) => selisihHari(awal, hariIni) + 1;

/** level: 'h3' (mendekati batas) | 'h4' (batas hari ini) | 'lewat' (melewati batas) */
export const levelIngat = (hari) => (hari >= BATAS_HARI + 1 ? 'lewat' : hari >= BATAS_HARI ? 'h4' : hari >= INGAT_HARI ? 'h3' : '');

/** Daftar pekerjaan milik teknisi yang belum selesai dan sudah hari ke-3 atau lebih. Urut: paling lama dulu. */
export async function pengingatPekerjaan(idKaryawan, hariIni) {
  const rows = await qp(`SELECT * FROM (
      SELECT DISTINCT ON (kode_pekerjaan, date_trunc('month', tanggal)) kode_pekerjaan, jenis_pekerjaan, keterangan, akumulasi_jam, target_jam, tanggal::text AS tgl,
        MIN(tanggal) OVER (PARTITION BY kode_pekerjaan, date_trunc('month', tanggal))::text AS awal
      FROM laporan_workshop
      WHERE kode_pekerjaan <> '' AND id_pembuat = ? AND tanggal >= ?::date - 45
      ORDER BY kode_pekerjaan, date_trunc('month', tanggal), tanggal DESC, id_workshop DESC) t
    WHERE keterangan <> 'Selesai'`, [idKaryawan, hariIni]);
  const hasil = [];
  for (const r of rows) {
    const hari = hariKe(r.awal, hariIni), level = levelIngat(hari);
    if (level) hasil.push({ kode: r.kode_pekerjaan, jenis: r.jenis_pekerjaan, awal: r.awal, hari, level, akum: +r.akumulasi_jam || 0, target: +r.target_jam || 0 });
  }
  return hasil.sort((a, b) => b.hari - a.hari || String(a.kode).localeCompare(String(b.kode), undefined, { numeric: true }));
}
