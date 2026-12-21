'use server';
// Proses login (pengganti bagian POST di login.php)
import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { q } from '@/lib/db';
import { simpanSesi, ipKlien } from '@/lib/auth';
import { teknisiDariPin } from '@/lib/teknisi';
import { catatLog } from '@/lib/log';

// PHP password_hash memakai awalan $2y$; untuk JavaScript sama dengan $2a$
const cocok = (sandi, hash) => {
  if (!hash) return false;
  try { return bcrypt.compareSync(sandi, String(hash).replace(/^\$2y\$/, '$2a$')); } catch { return false; }
};

async function terkunci(ip, user) {
  try {
    await q("DELETE FROM login_gagal WHERE waktu < now() - INTERVAL '1 day'");
    const [a] = await q("SELECT COUNT(*)::int AS n FROM login_gagal WHERE ip = $1 AND waktu > now() - INTERVAL '15 minutes'", [ip]);
    const [b] = await q("SELECT COUNT(*)::int AS n FROM login_gagal WHERE username = $1 AND waktu > now() - INTERVAL '15 minutes'", [user]);
    return a.n >= 6 || b.n >= 12;
  } catch { return false; }
}

const MODUL = { modul: 'Login Sistem', halaman: 'login' };
const amanNext = (n) => (/^\/[a-z0-9\-\/]*(\?[A-Za-z0-9=&_.%\-+]*)?$/i.test(n || '') ? n : '');

export async function prosesLogin(_awal, form) {
  const mode = form.get('mode') === 'teknisi' ? 'teknisi' : 'admin';
  const next = amanNext(String(form.get('next') || ''));
  const ip = await ipKlien();

  // ---------- Teknisi Workshop: cukup PIN ----------
  if (mode === 'teknisi') {
    const pin = String(form.get('pin') || '').trim();
    if (!/^\d{4,6}$/.test(pin)) return { error: 'Masukkan PIN 4 angka.', mode };
    if (await terkunci(ip, 'PIN-TEKNISI')) return { error: 'Terlalu banyak percobaan PIN yang salah. Coba lagi dalam 15 menit.', mode };
    const teknisi = await teknisiDariPin(pin);
    if (!teknisi) {
      await q('INSERT INTO login_gagal (ip, username) VALUES ($1, $2)', [ip, 'PIN-TEKNISI']).catch(() => {});
      await catatLog(null, { aksi: 'LOGIN GAGAL', keterangan: 'PIN teknisi salah', status: 'Gagal', namaUser: 'Teknisi (PIN)', ...MODUL });
      return { error: teknisi === null ? 'PIN salah!' : 'Akun Kasie Workshop belum ada / tidak aktif di Data Karyawan.', mode };
    }
    const sesi = { id_user: null, id_karyawan: teknisi.id_karyawan, nama_lengkap: teknisi.nama_karyawan, username: teknisi.nama_karyawan,
      role: 'teknisi', jenis_teknisi: 'WORKSHOP', jabatan: teknisi.jabatan, tema: 'gelap' };
    await simpanSesi(sesi);
    await q('DELETE FROM login_gagal WHERE ip = $1 OR username = $2', [ip, 'PIN-TEKNISI']).catch(() => {});
    await catatLog(sesi, { aksi: 'LOGIN', keterangan: 'Teknisi masuk dari HP (PIN)', ...MODUL });
    redirect('/teknisi-beranda');
  }

  // ---------- Admin: username + password ----------
  const username = String(form.get('username') || '').trim();
  const password = String(form.get('password') || '').trim();
  if (!username || !password) return { error: 'Mohon isi semua kolom!', mode };
  if (await terkunci(ip, username)) return { error: 'Terlalu banyak percobaan login yang gagal. Coba lagi dalam 15 menit.', mode };

  // Beberapa akun boleh memakai username sama, dibedakan dari password
  const calon = await q("SELECT * FROM users WHERE username = $1 AND role = 'Admin'", [username]);
  const user = calon.find((c) => cocok(password, c.password)) ?? null;

  if (user) {
    const wajibGanti = ['Engineering01', 'Engineering02', 'Engineering03'].includes(password);
    const sesi = { id_user: user.id_user, nama_lengkap: user.nama_lengkap, username: user.username, role: 'admin', tema: user.tema || 'terang', ...(wajibGanti ? { wajibGanti: true } : {}) };
    await simpanSesi(sesi);
    await q('DELETE FROM login_gagal WHERE ip = $1 OR username = $2', [ip, username]).catch(() => {});
    await catatLog(sesi, { aksi: 'LOGIN', keterangan: 'Masuk ke sistem', ...MODUL });
    redirect(wajibGanti ? '/ganti-password?wajib=1' : next || '/laporan');
  }

  await q('INSERT INTO login_gagal (ip, username) VALUES ($1, $2)', [ip, username.slice(0, 100)]).catch(() => {});
  const nama = 'Username: ' + username.slice(0, 50);
  await catatLog(null, { aksi: 'LOGIN GAGAL', keterangan: nama, status: 'Gagal', namaUser: nama, ...MODUL });
  return { error: 'Username atau Password salah!', mode };
}
