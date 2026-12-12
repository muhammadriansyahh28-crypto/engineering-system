// CETAK SURAT KETERLAMBATAN (terjemahan cetak-keterlambatan.php) — GET ?id= atau POST ?preview=1
import { qp1, qpNilai } from '@/lib/db';
import { htmlRes, bacaPost, alihkan } from '@/lib/php';
import { sesiAdmin, aliasTelat } from '@/lib/fungsi';
import { modeCetak, olahCetak, pratinjauBarisKaryawan } from '@/lib/pratinjau';
import { sekarangWita } from '@/lib/format';
import { tplCetakTelat } from '@/lib/hal/tpl-cetak-telat';

export const dynamic = 'force-dynamic';
export async function GET(req) { return proses(req); }
export async function POST(req) { return proses(req); }
const ada = (v) => v !== undefined && v !== null && v !== '' && v !== '0';

async function proses(req) {
  if (!(await sesiAdmin())) return alihkan(req, '/login');
  const mode = modeCetak(req);
  const sp = new URL(req.url).searchParams;
  let d;
  if (mode.pratinjau) d = await pratinjauBarisKaryawan((await bacaPost(req)).post);
  else {
    let id = parseInt(sp.get('id') ?? sp.get('id_terlambat') ?? sp.get('id_keterlambatan') ?? sp.get('id_surat') ?? 0, 10) || 0;
    if (id <= 0) id = parseInt(await qpNilai('SELECT id_telat FROM surat_keterlambatan ORDER BY id_telat DESC LIMIT 1'), 10) || 0;
    if (id <= 0) return htmlRes('Belum ada data Surat Keterlambatan di database.', 404);
    d = aliasTelat(await qp1('SELECT s.*, k.nik, k.nama_karyawan, k.jabatan, k.departemen FROM surat_keterlambatan s JOIN karyawan_mpi k ON s.id_karyawan = k.id_karyawan WHERE s.id_telat = ?', [id]));
    if (!d) return htmlRes('Data Surat Keterlambatan tidak ditemukan.', 404);
  }
  const html = await tplCetakTelat({
    d, tglTerlambat: d.tanggal_terlambat ?? d.tanggal ?? sekarangWita().tanggal, jamMasuk: d.jam_masuk ?? '-', alasan: d.alasan ?? '-',
    namaSatpam: ada(d.nama_satpam) ? d.nama_satpam : '....................................................',
    statusSetuju: String(d.status_persetujuan ?? '').trim().toLowerCase(),
  });
  return htmlRes(olahCetak(html, mode));
}
