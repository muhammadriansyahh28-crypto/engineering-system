// LOG AKTIVITAS (pengganti mantisCatatLog di config/database.php)
import { q } from './db';
import { ipKlien } from './auth';

export async function catatLog(sesi, { aksi, keterangan = '', idData = null, status = 'Berhasil', namaUser = null, modul = '-', halaman = '-' }) {
  try {
    await q(
      `INSERT INTO log_aktivitas (id_user, nama_user, aksi, modul, halaman, id_data, keterangan, status, ip_address)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        sesi?.id_user ? Number(sesi.id_user) : null,
        namaUser ?? sesi?.nama_lengkap ?? sesi?.username ?? 'Tidak diketahui',
        aksi, modul, halaman,
        idData === null ? null : String(idData),
        String(keterangan).slice(0, 600),
        status,
        await ipKlien(),
      ]
    );
  } catch {
    // jangan menghalangi sistem jika log gagal
  }
}
