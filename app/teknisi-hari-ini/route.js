// PEKERJAAN HARI INI — sekarang hanya penyedia aksi (API) untuk halaman HP teknisi
// (terjemahan teknisi-hari-ini.php v17). Akses biasa dikembalikan ke beranda.
import { alihkan, jsonRes } from '@/lib/php';
import { qp } from '@/lib/db';
import { sesiTeknisi, wsDaftar, wsAksi } from '@/lib/ws-teknisi';
import { sekarangWita } from '@/lib/format';

export const dynamic = 'force-dynamic';
const waktu = () => { const n = sekarangWita(); return { hariIni: n.tanggal, bln: String(n.bulan).padStart(2, '0'), thn: String(n.tahun) }; };

let tabelUidSiap = false;
async function siapkanTabelUid() {
  if (tabelUidSiap) return;
  await qp('CREATE TABLE IF NOT EXISTS uid_input_teknisi (uid TEXT PRIMARY KEY, id_karyawan INT, dibuat TIMESTAMP DEFAULT now())');
  tabelUidSiap = true;
}

export async function POST(req) {
  const u = await sesiTeknisi();
  if (!u) return jsonRes({ ok: false, pesan: 'Sesi berakhir, silakan login ulang' }, 401);
  const w = waktu();
  let inp = {}; try { inp = await req.json(); } catch {}
  const uid = typeof inp.uid === 'string' ? inp.uid.slice(0, 80) : '';
  try {
    // uid = pengenal unik dari HP. Bila data yang sama terkirim dua kali (mis. sinyal putus-nyambung), hanya disimpan sekali.
    if (uid) {
      await siapkanTabelUid();
      const baru = await qp('INSERT INTO uid_input_teknisi (uid, id_karyawan) VALUES (?, ?) ON CONFLICT (uid) DO NOTHING RETURNING uid', [uid, Number(u.id_karyawan)]);
      if (!baru.length) return jsonRes({ ok: true, pesan: 'Sudah tersimpan sebelumnya', duplikat: true, daftar: await wsDaftar(Number(u.id_karyawan), w.hariIni, w.bln, w.thn) });
    }
    const [ok, pesan, extra = {}] = await wsAksi(u, inp, w);
    if (!ok && uid) await qp('DELETE FROM uid_input_teknisi WHERE uid = ?', [uid]).catch(() => {});
    return jsonRes({ ok, pesan, daftar: await wsDaftar(Number(u.id_karyawan), w.hariIni, w.bln, w.thn), ...extra });
  } catch (e) {
    if (uid) await qp('DELETE FROM uid_input_teknisi WHERE uid = ?', [uid]).catch(() => {});
    return jsonRes({ ok: false, pesan: 'Gagal menyimpan: ' + e.message });
  }
}
export async function GET(req) { return alihkan(req, '/teknisi-beranda'); }
