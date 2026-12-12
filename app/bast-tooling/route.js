// BERITA ACARA SERAH TERIMA TOOLING (terjemahan bast-tooling.php)
import { q, qp, qp1, qpNilai } from '@/lib/db';
import { bacaPost, htmlRes, alihkan } from '@/lib/php';
import { sidebarLengkap, selesaikan } from '@/lib/kerangka';
import { sesiAdmin, arsipHapus } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { sekarangWita } from '@/lib/format';
import { bulanRomawi, nomorSurat, simpanAnakBast, nilaiUtamaBast } from '@/lib/bast';
import { tplBast } from '@/lib/hal/tpl-bast';

export const dynamic = 'force-dynamic';
const MODUL = { modul: 'BAST Tooling', halaman: 'bast-tooling' };
// Daftar nama & jabatan (sama dengan versi PHP)
const DAFTAR_KARYAWAN = [['Amin Nur Rifqi', 'Pelaksana Listrik'], ['Andri Prastio', 'Kasie Maintenance'], ['Anida Helma', 'Admin Civil & Engineering'], ['Basriansyah', 'Pelaksana Civil'],
  ['Catur Priyo Utomo', 'Pelaksana Maintenance'], ['Dwi Ardianto', 'Pelaksana Maintenance'], ['Dwi Ariyanto', 'Kasie Maintenance'], ['Dwi Panggi Katon Bagas', 'Kasie Workshop'],
  ['H. Maulidin Noor', 'Pelaksana Civil'], ['Khoirul Ubadi Izaisar', 'Kasie Maintenance'], ['Khoirul Witoyo', 'Kabid Civil & Engineering'], ['Kurniawan Dwi Saputra', 'Operator Listrik'],
  ['M. Saman', 'Pelaksana Civil'], ['Marjuki', 'Pelaksana Maintenance'], ['Muhammad Agil Anugerah', 'Operator Listrik'], ['Muhammad Fitri Anoor', 'Operator Listrik'],
  ['Muhammad Nurhasyim', 'Kasie Maintenance'], ['Muhammad Riskiyanor', 'Operator Listrik'], ['Muhammad Saprani', 'Pelaksana Workshop'], ['Nanang Sugiarto', 'Operator Listrik Line 2'],
  ['Riki Adetia Saputra', 'Pelaksana Maintenance'], ['Syamsul Komas Udin', 'Kabag Maintenance'], ['Tegar Alianur Razaq', 'Pelaksana Maintenance'], ['Yoga Dwi Putra', 'Pelaksana Workshop'],
].map(([nama, jabatan]) => ({ nama, jabatan })).sort((a, b) => a.nama.toLowerCase().localeCompare(b.nama.toLowerCase()));

export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const g = Object.fromEntries(new URL(req.url).searchParams);
  const now = sekarangWita();
  const maxUrut = async () => parseInt(await qpNilai('SELECT COALESCE(MAX(nomor_urut), 0) FROM bast_tooling'), 10) || 0;

  // AJAX: pratinjau nomor surat
  if (g.preview_nomor !== undefined) {
    const next = (await maxUrut()) + 1;
    return htmlRes(nomorSurat(Math.max(next, parseInt(g.urut || next, 10) || next), g.tanggal || now.tanggal));
  }
  const { post } = isPost ? await bacaPost(req) : { post: {} };
  if (isPost && g.hapus && g.id && post.konfirmasi_hapus) {
    const id = parseInt(g.id, 10);
    await arsipHapus(sesi, 'bast_tooling', 'id_bast', id, { bast_tooling_penerima: 'id_bast', bast_tooling_detail: 'id_bast' });
    await qp('DELETE FROM bast_tooling_penerima WHERE id_bast = ?', [id]);
    await qp('DELETE FROM bast_tooling_detail WHERE id_bast = ?', [id]);
    await qp('DELETE FROM bast_tooling WHERE id_bast = ?', [id]);
    await catatLog(sesi, { aksi: 'HAPUS', keterangan: 'Hapus BAST tooling', idData: id, ...MODUL });
    return alihkan(req, '/bast-tooling');
  }

  let pesan = '', errorMsg = '';
  if (isPost) {
    const tgl = post.tanggal_surat || now.tanggal;
    const minUrut = (await maxUrut()) + 1;
    const input = parseInt(post.nomor_urut ?? minUrut, 10) || minUrut;
    const urut = input >= minUrut ? input : minUrut;   // nomor boleh maju, tidak boleh mundur
    const nomor = nomorSurat(urut, tgl);
    const u = nilaiUtamaBast(post);
    try {
      const r = await qp1(`INSERT INTO bast_tooling (nomor_urut, nomor_surat, tanggal_surat, pihak1_nama, pihak1_divisi, pihak1_jabatan, area_pabrik, pihak2_nama, pihak2_divisi, pihak2_jabatan,
                             diketahui_1_nama, diketahui_1_jabatan, diketahui_2_nama, diketahui_2_jabatan, ttd_penerima_singkat) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'','',?) RETURNING id_bast`,
        [urut, nomor, tgl, u.pihak1_nama, u.pihak1_divisi, u.pihak1_jabatan, u.area_pabrik, u.pihak2_nama, u.pihak2_divisi, u.pihak2_jabatan, u.diketahui_1_nama, u.diketahui_1_jabatan, u.ttd_penerima_singkat]);
      const idBast = Number(r.id_bast);
      await simpanAnakBast(idBast, post);
      await catatLog(sesi, { aksi: 'TAMBAH', keterangan: `BAST baru: ${nomor}`, idData: idBast, ...MODUL });
      pesan = `Berita Acara <strong>${nomor}</strong> berhasil dibuat! <a href='/cetak-bast?id=${idBast}' style='color:#FFC800; text-decoration:underline; margin-left:8px;'><i class='fa-solid fa-print'></i> Cetak Dokumen Sekarang</a>`;
    } catch {
      errorMsg = 'Gagal menyimpan data Berita Acara Tooling.';
    }
  }

  const lastUrut = await maxUrut(), nextUrut = lastUrut + 1;
  const riwayatBast = await q('SELECT * FROM bast_tooling ORDER BY nomor_urut DESC, id_bast DESC');
  const pen = await q('SELECT id_bast, nama_penerima FROM bast_tooling_penerima ORDER BY id_penerima ASC');
  const brg = await q('SELECT id_bast, nama_barang, qty, keterangan FROM bast_tooling_detail ORDER BY id_detail ASC');
  for (const rb of riwayatBast) {
    rb.__penerima = pen.filter((p) => p.id_bast === rb.id_bast).map((p) => p.nama_penerima);
    rb.__barang = brg.filter((b) => b.id_bast === rb.id_bast);
  }
  const html = await tplBast({ sesi, sidebarHtml: () => sidebarLengkap(req), pesan, errorMsg, nextUrut, lastUrut, defaultNomorSurat: `NO.${String(nextUrut).padStart(3, '0')}/MPI-ENG/BAST/${bulanRomawi(now.bulan)}/${now.tahun}`,
    riwayatBast, totalDokumenBast: riwayatBast.length, daftarKaryawan: DAFTAR_KARYAWAN, bulanRomawi });
  return htmlRes(selesaikan(html, sesi));
}
