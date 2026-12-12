// RIWAYAT PERUBAHAN DATA (terjemahan riwayat-perubahan.php)
import { qp } from '@/lib/db';
import { htmlRes, alihkan } from '@/lib/php';
import { sidebarLengkap, selesaikan } from '@/lib/kerangka';
import { sesiAdmin } from '@/lib/fungsi';
import { sekarangWita } from '@/lib/format';
import { NAMA_TABEL } from '@/lib/arsip';
import { tplRiwayatPerubahan } from '@/lib/hal/tpl-riwayat-perubahan';

export const dynamic = 'force-dynamic';
const NAMA_KOLOM = { tanggal_mulai: 'Tanggal Mulai', tanggal_selesai: 'Tanggal Selesai', waktu_mulai: 'Start', waktu_selesai: 'Finish', trouble: 'Trouble', action: 'Action', spare_part: 'Spare Part', status: 'Status',
  technician: 'Teknisi', ada_berkas_dokumen: 'Ada Berkas', line_perbaikan: 'Line', proyek: 'Proyek', user_peminta: 'USER', qty: 'Qty', satuan: 'Satuan', nama_unit: 'Nama Mesin', cuti_terpakai: 'Cuti Terpakai' };

export async function GET(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const sp = new URL(req.url).searchParams, now = sekarangWita(), pola = /^\d{4}-\d{2}-\d{2}$/;
  const tgl30 = new Date(Date.parse(now.tanggal + 'T00:00:00Z') - 30 * 86400000).toISOString().slice(0, 10);
  const dari = pola.test(sp.get('dari') ?? '') ? sp.get('dari') : tgl30, sampai = pola.test(sp.get('sampai') ?? '') ? sp.get('sampai') : now.tanggal;
  const fTabel = sp.get('tabel') ?? '', cari = String(sp.get('cari') ?? '').trim();
  let sql = 'SELECT * FROM log_perubahan WHERE diubah_pada::date BETWEEN ? AND ?'; const p = [dari, sampai];
  if (fTabel) { sql += ' AND tabel = ?'; p.push(fTabel); }
  if (cari) { sql += ' AND (label ILIKE ? OR diubah_oleh ILIKE ? OR perubahan_json ILIKE ?)'; p.push(`%${cari}%`, `%${cari}%`, `%${cari}%`); }
  const daftar = await qp(sql + ' ORDER BY diubah_pada DESC, id_perubahan DESC LIMIT 500', p);
  const html = await tplRiwayatPerubahan({ sesi, sidebarHtml: () => sidebarLengkap(req), judulHalaman: 'Riwayat Perubahan', ada: true, dari, sampai, fTabel, cari, daftar, nama: NAMA_TABEL, namaKolom: NAMA_KOLOM });
  return htmlRes(selesaikan(html, sesi));
}
