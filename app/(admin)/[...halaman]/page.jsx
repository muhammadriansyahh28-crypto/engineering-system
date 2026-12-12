// Alamat yang tidak dikenal -> halaman "tidak ditemukan".
// (Semua modul sudah dipindah ke versi JavaScript.)
import { notFound } from 'next/navigation';
import { wajibAdmin } from '@/lib/auth';

export default async function TidakDikenal() {
  await wajibAdmin();
  notFound();
}
