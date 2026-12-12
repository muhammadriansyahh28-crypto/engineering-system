// =====================================================================
// LOGIKA CETAK FORMULIR CUTI & SURAT JALAN CUTI
// (bagian atas cetak-cuti.php, cetak-surat-jalan-cuti.php, cetak-gabungan-cuti.php)
// =====================================================================
import { qp1 } from './db';
import { hariLiburMap, normalisasiTanggalCuti, teksTanggalCuti, teksTanggalSaja, tambahHari } from './cuti-hari';
import { pratinjauBarisKaryawan } from './pratinjau';
import { tglIndo, sekarangWita } from './format';
import { tplCetakCuti } from './hal/tpl-cetak-cuti';
import { tplCetakSJC } from './hal/tpl-cetak-sjc';

const cutiTglIndo = (t) => (!t || t === '0000-00-00' ? '-' : tglIndo(t));
const kurung = (n, d) => { n = String(n ?? '').trim(); return n !== '' ? `( ${n} )` : d; };

/** Baris data cuti dari isian form (Live Preview) */
export async function rcDariPost(P) {
  const rc = await pratinjauBarisKaryawan(P);
  const kp = (await qp1('SELECT tmk, no_wa, email, alamat, hak_cuti, cuti_terpakai FROM karyawan_mpi WHERE id_karyawan = ?', [parseInt(P.id_karyawan || 0, 10)]))
    || { tmk: null, no_wa: '', email: '', alamat: '', hak_cuti: 12, cuti_terpakai: 0 };
  const lib = await hariLiburMap(); const list = normalisasiTanggalCuti(P, lib); const jml = list.length;
  const akan = (P.kategori_cuti ?? '') === 'Cuti/Istirahat Tahunan' ? jml : 0;
  const hak = parseInt(kp.hak_cuti, 10) || 0, sudah = parseInt(kp.cuti_terpakai, 10) || 0;
  const t = (k) => String(P[k] ?? '').trim();
  return { ...rc, tmk: kp.tmk, no_wa: kp.no_wa, email: kp.email, alamat: kp.alamat, kategori_cuti: P.kategori_cuti ?? '',
    tanggal_mulai: list[0] ?? '', tanggal_selesai: list[list.length - 1] ?? '', tanggal_daftar: list.join(','), mode_tanggal: P.mode_tanggal === 'daftar' ? 'daftar' : 'rentang',
    jumlah_hari: jml, tujuan_alamat: t('tujuan_alamat'), keterangan: t('keterangan'), pengganti_nama: t('pengganti_nama'), pengganti_nik: t('pengganti_nik'), pengganti_jabatan: t('pengganti_jabatan'),
    kasie_nama: t('kasie_nama'), kabid_nama: t('kabid_nama'), hrd_nama: t('hrd_nama'), mengetahui_ops: t('mengetahui_ops'),
    tanggal_pengajuan: P.tanggal_pengajuan || sekarangWita().tanggal, hak_cuti_snap: hak, cuti_sudah_snap: sudah, cuti_akan_snap: akan, sisa_cuti_snap: Math.max(0, hak - sudah - akan) };
}
export async function rcDariId(id) {
  return qp1(`SELECT c.*, k.nik, k.nama_karyawan, k.tmk, k.jabatan, k.departemen, k.no_wa, k.email, k.alamat
                FROM permohonan_cuti c JOIN karyawan_mpi k ON c.id_karyawan = k.id_karyawan WHERE c.id_cuti = ?`, [id]);
}
/** HTML lengkap Formulir Permohonan Cuti */
export async function htmlCetakCuti(rc) {
  const lib = await hariLiburMap();
  const e = (v) => String(v ?? '').trim();
  const dataCuti = {
    keperluan: rc.kategori_cuti, nama: rc.nama_karyawan, no_id_karyawan: rc.nik, tmk: cutiTglIndo(rc.tmk), jabatan: rc.jabatan, departemen: rc.departemen,
    tanggal_mulai_cuti: teksTanggalCuti(rc, lib), no_telepon_wa: rc.no_wa || '-', email: rc.email || '-',
    alamat: e(rc.tujuan_alamat) !== '' ? rc.tujuan_alamat : rc.alamat || '-',
    pengganti_nama: e(rc.pengganti_nama) || '-', pengganti_id: e(rc.pengganti_nik) || '-', pengganti_jabatan: e(rc.pengganti_jabatan) || '-',
    hak_cuti_hari: '................ Hari', cuti_sudah_diambil: '................ Hari', cuti_belum_diambil: '................ Hari', cuti_akan_diambil: '................ Hari', sisa_hak_cuti: '................ Hari',
    keterangan: rc.keterangan ?? '', diketahui_keterangan: kurung(rc.kasie_nama, '(Kasie Ybs)'), tanggal_cetak: 'Bentok Kampung, ' + cutiTglIndo(rc.tanggal_pengajuan),
    diketahui_1_nama: kurung(rc.kabid_nama, '(Kabid/Kabag Ybs)'), diketahui_2_nama: kurung(rc.hrd_nama, '(Kabag HRD)'), disetujui_nama: kurung(rc.mengetahui_ops, '(Danu Tri Wibowo)'),
  };
  return tplCetakCuti({ dataCuti });
}

/** Data Surat Jalan Cuti: dari id, atau dari isian form (preview) */
export async function dSjcDariId(id) {
  return qp1('SELECT s.*, k.nik, k.nama_karyawan, k.jabatan, k.departemen FROM surat_jalan_cuti s JOIN karyawan_mpi k ON s.id_karyawan = k.id_karyawan WHERE s.id_sjc = ?', [id]);
}
export async function dSjcDariPost(P) {
  const d = await pratinjauBarisKaryawan(P);
  if (P.tujuan_surat_jalan !== undefined || P.tanggal_pengajuan !== undefined) {
    const lib = await hariLiburMap();
    d.tanggal_surat = P.tanggal_pengajuan || sekarangWita().tanggal;
    d.tujuan_cuti = String(P.tujuan_surat_jalan ?? '').trim() !== '' ? String(P.tujuan_surat_jalan).trim() : '-';
    d.tanggal_daftar = normalisasiTanggalCuti(P, lib).join(',');
    d.mode_tanggal = P.mode_tanggal === 'daftar' ? 'daftar' : 'rentang';
    d.tanggal_kembali = P.tanggal_selesai ? tambahHari(P.tanggal_selesai, 1) : '';
  }
  return d;
}
/** HTML lengkap Surat Jalan Cuti (2 rangkap) */
export async function htmlCetakSJC(d) {
  const liburSj = await hariLiburMap();
  if (!d.tanggal_daftar && d.id_cuti) {
    const rw = await qp1('SELECT tanggal_daftar, mode_tanggal FROM permohonan_cuti WHERE id_cuti = ?', [d.id_cuti]);
    d.tanggal_daftar = rw?.tanggal_daftar ?? ''; d.mode_tanggal = rw?.mode_tanggal ?? '';
  }
  const tglCutiTeks = d.tanggal_daftar ? teksTanggalSaja(d, liburSj) : `${tglIndo(d.tanggal_mulai)} s/d ${tglIndo(d.tanggal_selesai)}`;
  return tplCetakSJC({ d, tglCutiTeks, liburSj });
}

/** Ambil CSS & isi <body> sebuah halaman cetak, tanpa script & tanpa toolbar (ambilIsiCetak) */
export function ambilIsiCetak(raw) {
  const css = [...raw.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
  let body = (raw.match(/<body[^>]*>([\s\S]*?)<\/body>/i) || [null, raw])[1];
  body = body.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
  const pos = body.indexOf('class="no-print-bar"');
  if (pos >= 0) {
    const awal = body.lastIndexOf('<div', pos), akhir = body.indexOf('</div>', pos);
    if (awal >= 0 && akhir >= 0) body = body.slice(0, awal) + body.slice(akhir + 6);
  }
  return [css, body];
}
