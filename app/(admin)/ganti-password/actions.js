'use server';
// Ganti password (pengganti bagian POST ganti-password.php)
import bcrypt from 'bcryptjs';
import { ambilSesi, simpanSesi } from '@/lib/auth';
import { q, qNilai } from '@/lib/db';
import { catatLog } from '@/lib/log';

const cocok = (s, h) => { try { return !!h && bcrypt.compareSync(s, String(h).replace(/^\$2y\$/, '$2a$')); } catch { return false; } };

export async function gantiPassword(_awal, form) {
  const sesi = await ambilSesi();
  if (!sesi?.id_user) return { tipe: 'gagal', pesan: 'Sesi tidak valid. Silakan login ulang.' };
  const lama = String(form.get('password_lama') || '');
  const baru = String(form.get('password_baru') || '');
  const ulang = String(form.get('password_ulang') || '');
  const idUser = Number(sesi.id_user);
  const hashLama = await qNilai('SELECT password FROM users WHERE id_user = $1', [idUser]);
  const log = (status, ket) => catatLog(sesi, { aksi: 'GANTI PASSWORD', keterangan: ket, status, modul: 'Akun / Password', halaman: 'ganti-password' });

  if (!cocok(lama, hashLama)) return { tipe: 'gagal', pesan: 'Password lama salah.' };
  if (baru.length < 8) return { tipe: 'gagal', pesan: 'Password baru minimal 8 karakter.' };
  if (baru !== ulang) return { tipe: 'gagal', pesan: 'Ulangi password baru tidak sama.' };
  if (cocok(baru, hashLama)) return { tipe: 'gagal', pesan: 'Password baru tidak boleh sama dengan password lama.' };
  const lain = await q('SELECT password FROM users WHERE username = $1 AND id_user <> $2', [sesi.username || '', idUser]);
  if (lain.some((r) => cocok(baru, r.password))) return { tipe: 'gagal', pesan: 'Password ini sudah dipakai akun Admin lain. Gunakan password yang berbeda.' };

  // Disimpan dengan awalan $2y$ agar tetap bisa dipakai oleh versi PHP bila perlu
  const hash = bcrypt.hashSync(baru, 10).replace(/^\$2[ab]\$/, '$2y$');
  await q('UPDATE users SET password = $1 WHERE id_user = $2', [hash, idUser]);
  const { iat, exp, t, wajibGanti, ...isi } = sesi;
  await simpanSesi(isi);
  await log('Berhasil', 'Ganti password akun sendiri');
  return { tipe: 'berhasil', pesan: 'Password berhasil diganti. Gunakan password baru saat login berikutnya.' };
}
