// AKUN TEKNISI WORKSHOP: masuk dari HP cukup dengan PIN (bawaan 1111).
// PIN bisa diganti lewat variabel TEKNISI_PIN di .env.local / Vercel.
// Yang masuk = karyawan aktif berjabatan "Kasie Workshop" di Data Karyawan.
import { q } from './db';

export const PIN_TEKNISI = () => String(process.env.TEKNISI_PIN || '1111');

/** null = PIN salah; false = PIN benar tapi akun Kasie Workshop tidak ada; objek = karyawan */
export async function teknisiDariPin(pin) {
  if (String(pin) !== PIN_TEKNISI()) return null;
  try {
    const rows = await q(`SELECT id_karyawan, nik, nama_karyawan, jabatan FROM karyawan_mpi
                          WHERE jabatan ILIKE '%kasie workshop%' AND COALESCE(status_aktif,'Aktif') = 'Aktif' ORDER BY id_karyawan LIMIT 1`);
    return rows[0] ?? false;
  } catch { return false; }
}
