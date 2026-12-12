// CETAK SURAT IJIN KELUAR / PULANG (terjemahan cetak-ijin-keluar.php) — GET ?id= atau POST ?preview=1
import { qp1, qpNilai } from '@/lib/db';
import { htmlRes, bacaPost, alihkan } from '@/lib/php';
import { sesiAdmin } from '@/lib/fungsi';
import { modeCetak, olahCetak, pratinjauBarisKaryawan } from '@/lib/pratinjau';
import { sekarangWita } from '@/lib/format';
import { tplCetakIjin } from '@/lib/hal/tpl-cetak-ijin';

export const dynamic = 'force-dynamic';
export async function GET(req) { return proses(req); }
export async function POST(req) { return proses(req); }

const deptJabatan = (dept, jab) => { const b = [String(dept ?? '').trim(), String(jab ?? '').trim()].filter((v) => v !== '' && v !== '-'); return b.length ? `(${b.join(' / ')})` : ''; };
const ada = (v) => v !== undefined && v !== null && v !== '' && v !== '0';

async function proses(req) {
  if (!(await sesiAdmin())) return alihkan(req, '/login');
  const mode = modeCetak(req);
  const sp = new URL(req.url).searchParams;
  let d, id = 0;
  if (mode.pratinjau) {
    const P = (await bacaPost(req)).post; const mg = P.jenis_pemohon === 'Magang';
    d = await pratinjauBarisKaryawan(mg ? {} : { id_karyawan: P.id_karyawan ?? 0 });
    if (mg) Object.assign(d, { nama_karyawan: '', nik: '', jabatan: '', departemen: '' });
    let dit = String(P.ditugaskan_oleh ?? '').trim(); if (dit === '') dit = '-';
    const tglI = P.tanggal_ijin ?? '';
    const pengikut = [];
    for (const x of [].concat(P.pengikut_id ?? [])) {
      const pid = parseInt(x, 10);
      if (pid > 0 && pid !== parseInt(P.id_karyawan || 0, 10)) { const r = await qp1('SELECT id_karyawan, nik, nama_karyawan, jabatan, departemen FROM karyawan_mpi WHERE id_karyawan = ?', [pid]); if (r) pengikut.push(r); }
    }
    const t = (k) => String(P[k] ?? '').trim();
    Object.assign(d, { jenis_pemohon: mg ? 'Magang' : 'Karyawan', nama_magang: t('nama_magang'), asal_instansi: t('asal_instansi'), bagian_magang: t('bagian_magang'),
      tanggal_ijin: tglI || sekarangWita().tanggal, tanggal_selesai: mg && P.tanggal_selesai ? P.tanggal_selesai : null, jam_keluar: t('jam_mulai'), jam_selesai: t('jam_selesai'),
      transport: t('transport'), tujuan: t('tujuan'), keperluan: t('keperluan'), penugasan_oleh: dit, hrd_nama: t('hrd_nama'), kabid_nama: t('kabid_nama'), nama_satpam: t('satpam_nama'),
      pengikut_json: pengikut.length ? JSON.stringify(pengikut) : null });
  } else {
    id = parseInt(sp.get('id') ?? sp.get('id_ijin') ?? sp.get('id_sik') ?? sp.get('id_surat') ?? 0, 10) || 0;
    if (id <= 0) id = parseInt(await qpNilai('SELECT id_ijin FROM surat_ijin_keluar ORDER BY id_ijin DESC LIMIT 1'), 10) || 0;
    if (id <= 0) return htmlRes('Belum ada data Surat Ijin Keluar / Pulang di database.', 404);
    d = await qp1('SELECT s.*, k.nik, k.nama_karyawan, k.jabatan, k.departemen FROM surat_ijin_keluar s LEFT JOIN karyawan_mpi k ON s.id_karyawan = k.id_karyawan WHERE s.id_ijin = ?', [id]);
    if (!d) return htmlRes('Data Surat Ijin Keluar / Pulang tidak ditemukan.', 404);
  }

  const isMagang = (d.jenis_pemohon ?? 'Karyawan') === 'Magang';
  let namaPemohon = isMagang ? String(d.nama_magang ?? '').trim() : String(d.nama_karyawan ?? '');
  if (namaPemohon === '') namaPemohon = '..................';
  const tglIjin = d.tanggal_ijin ?? sekarangWita().tanggal;
  let jamMulai = String(d.jam_keluar ?? '-').trim(); if (jamMulai === '-') jamMulai = '';
  const jamSelesai = d.jam_selesai ?? '';
  const tampilJam = jamMulai + (ada(jamSelesai) ? (jamMulai !== '' ? ' s/d ' : '') + jamSelesai : '');
  const tglSelesai = isMagang && d.tanggal_selesai && d.tanggal_selesai > tglIjin ? d.tanggal_selesai : null;
  let ditugaskan = String(d.penugasan_oleh ?? '').trim(); if (ditugaskan === '-') ditugaskan = '';
  let pengikutList = []; if (d.pengikut_json) { try { pengikutList = JSON.parse(d.pengikut_json) || []; } catch { /* lewati */ } }

  const html = await tplCetakIjin({
    d, id, isMagang, namaPemohon, asalInstansi: String(d.asal_instansi ?? '').trim(), bagianMagang: String(d.bagian_magang ?? '').trim(), tglIjin, tampilJam, tglSelesai,
    transport: d.transport ?? 'Pribadi', tujuan: d.tujuan ?? '-', keperluan: d.keperluan ?? '-', ditugaskan,
    kabidNama: ada(d.kabid_nama) ? d.kabid_nama : '..................', hrdNama: ada(d.hrd_nama) ? d.hrd_nama : '..................',
    satpamNama: ada(d.nama_satpam) ? d.nama_satpam : '..................', pengikutList, deptJabatan,
  });
  return htmlRes(olahCetak(html, mode));
}
