// PEKERJAAN HARI INI — sekarang hanya penyedia aksi (API) untuk halaman HP teknisi
// (terjemahan teknisi-hari-ini.php v17). Akses biasa dikembalikan ke beranda.
import { alihkan, jsonRes } from '@/lib/php';
import { sesiTeknisi, wsDaftar, wsAksi } from '@/lib/ws-teknisi';
import { sekarangWita } from '@/lib/format';

export const dynamic = 'force-dynamic';
const waktu = () => { const n = sekarangWita(); return { hariIni: n.tanggal, bln: String(n.bulan).padStart(2, '0'), thn: String(n.tahun) }; };

export async function POST(req) {
  const u = await sesiTeknisi();
  if (!u) return jsonRes({ ok: false, pesan: 'Sesi berakhir, silakan login ulang' }, 401);
  const w = waktu();
  let inp = {}; try { inp = await req.json(); } catch {}
  try {
    const [ok, pesan, extra = {}] = await wsAksi(u, inp, w);
    return jsonRes({ ok, pesan, daftar: await wsDaftar(Number(u.id_karyawan), w.hariIni, w.bln, w.thn), ...extra });
  } catch (e) {
    return jsonRes({ ok: false, pesan: 'Gagal menyimpan: ' + e.message });
  }
}
export async function GET(req) { return alihkan(req, '/teknisi-beranda'); }
