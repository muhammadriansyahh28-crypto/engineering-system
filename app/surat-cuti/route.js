// =====================================================================
// FORMULIR PERMOHONAN CUTI (terjemahan surat-cuti.php)
// =====================================================================
import { q, qp, qp1, qpNilai } from '@/lib/db';
import { bacaPost, htmlRes, alihkan } from '@/lib/php';
import { sidebarLengkap, selesaikan } from '@/lib/kerangka';
import { sesiAdmin, arsipHapus } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { hariLiburMap, normalisasiTanggalCuti, daftarDariRow, kelompokPeriode, tambahHari } from '@/lib/cuti-hari';
import { tplSuratCuti } from '@/lib/hal/tpl-surat-cuti';

export const dynamic = 'force-dynamic';
const MODUL = { modul: 'Permohonan Cuti', halaman: 'surat-cuti' };

export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const g = Object.fromEntries(new URL(req.url).searchParams);
  const liburCuti = await hariLiburMap();
  const { post } = isPost ? await bacaPost(req) : { post: {} };

  // ---------- Hapus (sekaligus mengembalikan kuota cuti tahunan) ----------
  if (isPost && g.hapus && g.id && post.konfirmasi_hapus) {
    const idHapus = parseInt(g.id, 10);
    const lama = await qp1('SELECT id_karyawan, cuti_akan_snap FROM permohonan_cuti WHERE id_cuti = ?', [idHapus]);
    if (lama) {
      if (Number(lama.cuti_akan_snap) > 0) await qp('UPDATE karyawan_mpi SET cuti_terpakai = GREATEST(0, cuti_terpakai - ?) WHERE id_karyawan = ?', [Number(lama.cuti_akan_snap), Number(lama.id_karyawan)]);
      await arsipHapus(sesi, 'permohonan_cuti', 'id_cuti', idHapus);
      await qp('DELETE FROM permohonan_cuti WHERE id_cuti = ?', [idHapus]);
      await catatLog(sesi, { aksi: 'HAPUS', keterangan: 'Hapus permohonan cuti (kuota dikembalikan)', idData: idHapus, ...MODUL });
    }
    return alihkan(req, '/surat-cuti');
  }

  // ---------- Data untuk mode edit ----------
  let editData = null, awalDaftar = [], modeAwal = 'rentang', editTujuanSJ = '';
  if (g.edit) {
    const idEdit = parseInt(g.edit, 10) || 0;
    editData = await qp1('SELECT * FROM permohonan_cuti WHERE id_cuti = ?', [idEdit]);
    if (editData) {
      awalDaftar = daftarDariRow(editData, liburCuti);
      modeAwal = editData.mode_tanggal || (kelompokPeriode(awalDaftar, liburCuti).length === 1 ? 'rentang' : 'daftar');
      editTujuanSJ = (await qpNilai('SELECT tujuan_cuti FROM surat_jalan_cuti WHERE id_cuti = ? LIMIT 1', [idEdit])) || '';
    }
  }

  // ---------- Simpan ----------
  if (isPost) {
    const editId = parseInt(post.edit_id || 0, 10);
    const idKaryawan = parseInt(post.id_karyawan || 0, 10);
    const tglPengajuan = post.tanggal_pengajuan;
    const kategori = post.kategori_cuti;
    const list = normalisasiTanggalCuti(post, liburCuti);
    const tglMulai = list.length ? list[0] : post.tanggal_mulai;
    const tglSelesai = list.length ? list[list.length - 1] : post.tanggal_selesai;
    const jumlahHari = list.length ? list.length : parseInt(post.jumlah_hari || 0, 10);
    const tglDaftarStr = list.join(',');
    const modeTanggal = post.mode_tanggal === 'daftar' ? 'daftar' : 'rentang';
    const t = (k, d = '') => String(post[k] ?? d).trim();
    const tujuanSJ = t('tujuan_surat_jalan');
    const kabid = t('kabid_nama'), hrd = t('hrd_nama');
    const cetakSJ = post.cetak_surat_jalan ?? 'tidak';
    const cutiAkan = kategori === 'Cuti/Istirahat Tahunan' ? jumlahHari : 0;
    const tglKembali = tglSelesai ? tambahHari(tglSelesai, 1) : null;

    if (editId > 0) {
      const lama = await qp1('SELECT id_karyawan, cuti_akan_snap FROM permohonan_cuti WHERE id_cuti = ?', [editId]);
      if (lama) {
        if (Number(lama.cuti_akan_snap) > 0) await qp('UPDATE karyawan_mpi SET cuti_terpakai = GREATEST(0, cuti_terpakai - ?) WHERE id_karyawan = ?', [Number(lama.cuti_akan_snap), Number(lama.id_karyawan)]);
        if (cutiAkan > 0) await qp('UPDATE karyawan_mpi SET cuti_terpakai = cuti_terpakai + ? WHERE id_karyawan = ?', [cutiAkan, idKaryawan]);
      }
      const kar = await qp1('SELECT * FROM karyawan_mpi WHERE id_karyawan = ?', [idKaryawan]);
      const hak = parseInt(kar?.hak_cuti ?? 12, 10);
      const sudah = Math.max(0, parseInt(kar?.cuti_terpakai ?? 0, 10) - cutiAkan);
      const sisa = Math.max(0, hak - (sudah + cutiAkan));
      await qp(`UPDATE permohonan_cuti SET id_karyawan = ?, tanggal_pengajuan = ?, kategori_cuti = ?, tanggal_mulai = ?, tanggal_selesai = ?, jumlah_hari = ?, tujuan_alamat = ?, keterangan = ?,
                pengganti_nama = ?, pengganti_nik = ?, pengganti_jabatan = ?, kasie_nama = ?, kabid_nama = ?, hrd_nama = ?, mengetahui_ops = ?,
                hak_cuti_snap = ?, cuti_sudah_snap = ?, cuti_akan_snap = ?, sisa_cuti_snap = ?, tanggal_daftar = ?, mode_tanggal = ? WHERE id_cuti = ?`,
        [idKaryawan, tglPengajuan, kategori, tglMulai, tglSelesai, jumlahHari, t('tujuan_alamat'), t('keterangan'), t('pengganti_nama'), t('pengganti_nik'), t('pengganti_jabatan'),
          t('kasie_nama'), kabid, hrd, t('mengetahui_ops', 'Danu Tri Wibowo'), hak, sudah, cutiAkan, sisa, tglDaftarStr || null, modeTanggal, editId]);
      await catatLog(sesi, { aksi: 'UBAH', keterangan: `Edit permohonan cuti: ${kar?.nama_karyawan ?? ''} (${jumlahHari} hari)`, idData: editId, ...MODUL });
      if (cetakSJ === 'ya') {
        await qp('UPDATE surat_jalan_cuti SET id_karyawan = ?, tanggal_surat = ?, tanggal_mulai = ?, tanggal_selesai = ?, tanggal_kembali = ?, tujuan_cuti = ?, kabid_nama = ?, hrd_nama = ? WHERE id_cuti = ?',
          [idKaryawan, tglPengajuan, tglMulai, tglSelesai, tglKembali, tujuanSJ !== '' ? tujuanSJ : '-', kabid, hrd, editId]);
        return alihkan(req, `/cetak-gabungan-cuti?id=${editId}`);
      }
      return alihkan(req, `/cetak-cuti?id=${editId}`);
    }

    const kar = await qp1('SELECT * FROM karyawan_mpi WHERE id_karyawan = ?', [idKaryawan]);
    const hak = parseInt(kar?.hak_cuti ?? 12, 10), sudah = parseInt(kar?.cuti_terpakai ?? 0, 10);
    const sisa = Math.max(0, hak - (sudah + cutiAkan));
    const baru = await qp1(`INSERT INTO permohonan_cuti (id_karyawan, tanggal_pengajuan, kategori_cuti, tanggal_mulai, tanggal_selesai, jumlah_hari, tujuan_alamat, keterangan, pengganti_nama, pengganti_nik,
                pengganti_jabatan, kasie_nama, kabid_nama, hrd_nama, mengetahui_ops, hak_cuti_snap, cuti_sudah_snap, cuti_akan_snap, sisa_cuti_snap, tanggal_daftar, mode_tanggal)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id_cuti`,
      [idKaryawan, tglPengajuan, kategori, tglMulai, tglSelesai, jumlahHari, t('tujuan_alamat'), t('keterangan'), t('pengganti_nama'), t('pengganti_nik'), t('pengganti_jabatan'),
        t('kasie_nama'), kabid, hrd, t('mengetahui_ops', 'Danu Tri Wibowo'), hak, sudah, cutiAkan, sisa, tglDaftarStr || null, modeTanggal]);
    const idCuti = Number(baru.id_cuti);
    if (cutiAkan > 0) await qp('UPDATE karyawan_mpi SET cuti_terpakai = cuti_terpakai + ? WHERE id_karyawan = ?', [cutiAkan, idKaryawan]);
    await catatLog(sesi, { aksi: 'TAMBAH', keterangan: `Permohonan cuti baru: ${kar?.nama_karyawan ?? ''} (${jumlahHari} hari, ${kategori})`, idData: idCuti, ...MODUL });
    if (cetakSJ === 'ya') {
      const sj = await qp1('INSERT INTO surat_jalan_cuti (id_cuti, id_karyawan, tanggal_surat, tanggal_mulai, tanggal_selesai, tanggal_kembali, tujuan_cuti, kabid_nama, hrd_nama) VALUES (?,?,?,?,?,?,?,?,?) RETURNING id_sjc',
        [idCuti, idKaryawan, tglPengajuan, tglMulai, tglSelesai, tglKembali, tujuanSJ !== '' ? tujuanSJ : '-', kabid, hrd]);
      return alihkan(req, `/cetak-gabungan-cuti?id=${idCuti}&id_sj=${sj?.id_sjc ?? 0}`);
    }
    return alihkan(req, `/cetak-cuti?id=${idCuti}`);
  }

  // ---------- Tampilan ----------
  const karyawanList = await qp("SELECT * FROM karyawan_mpi WHERE status_aktif = 'Aktif' OR id_karyawan = ? ORDER BY nama_karyawan ASC", [parseInt(editData?.id_karyawan ?? 0, 10)]);
  const riwayat = await q('SELECT c.*, k.nama_karyawan, k.nik, k.jabatan, k.departemen FROM permohonan_cuti c JOIN karyawan_mpi k ON c.id_karyawan = k.id_karyawan ORDER BY c.id_cuti DESC');
  const html = await tplSuratCuti({ sesi, sidebarHtml: () => sidebarLengkap(req), editData, pesan: '', karyawanList, modeAwal, awalDaftar, editTujuanSJ, riwayat, liburCuti });
  return htmlRes(selesaikan(html, sesi));
}
