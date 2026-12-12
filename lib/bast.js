// Fungsi bersama Berita Acara Serah Terima (BAST) Tooling
import { qp } from './db';
const ROMAWI = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
export const bulanRomawi = (b) => ROMAWI[parseInt(b, 10)] ?? 'I';
export const nomorSurat = (urut, tgl) => `NO.${String(urut).padStart(3, '0')}/MPI-ENG/BAST/${bulanRomawi(String(tgl).slice(5, 7))}/${String(tgl).slice(0, 4)}`;

export function terbilang(a) {
  a = Math.abs(parseInt(a, 10) || 0);
  const baca = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];
  if (a < 12) return baca[a];
  if (a < 20) return terbilang(a - 10) + ' Belas';
  if (a < 100) return (terbilang(Math.floor(a / 10)) + ' Puluh ' + terbilang(a % 10)).trim();
  if (a < 200) return ('Seratus ' + terbilang(a - 100)).trim();
  if (a < 1000) return (terbilang(Math.floor(a / 100)) + ' Ratus ' + terbilang(a % 100)).trim();
  if (a < 2000) return ('Seribu ' + terbilang(a - 1000)).trim();
  if (a < 1000000) return (terbilang(Math.floor(a / 1000)) + ' Ribu ' + terbilang(a % 1000)).trim();
  return String(a);
}

/** Simpan daftar penerima & barang dari form (dipakai tambah dan edit) */
export async function simpanAnakBast(id, post) {
  const arr = (k) => [].concat(post[k] ?? []);
  const nm = arr('pihak2_nama'), dv = arr('pihak2_divisi'), jb = arr('pihak2_jabatan'), td = arr('ttd_penerima_singkat');
  for (let i = 0; i < nm.length; i++) {
    const n = String(nm[i]).trim();
    if (n !== '') await qp('INSERT INTO bast_tooling_penerima (id_bast, nama_penerima, divisi_penerima, jabatan_penerima, ttd_singkat) VALUES (?,?,?,?,?)',
      [id, n, String(dv[i] ?? 'Engineering & Civil').trim(), String(jb[i] ?? '').trim(), String(td[i] ?? '').trim() || n]);
  }
  const nb = arr('nama_barang'), qt = arr('qty'), kt = arr('keterangan_barang');
  for (let i = 0; i < nb.length; i++) {
    const n = String(nb[i]).trim();
    if (n !== '') await qp('INSERT INTO bast_tooling_detail (id_bast, nama_barang, qty, keterangan) VALUES (?,?,?,?)', [id, n, String(qt[i] ?? '1 SET').trim(), String(kt[i] ?? '').trim()]);
  }
}
/** Nilai kolom utama BAST dari form */
export function nilaiUtamaBast(post) {
  const arr = (k) => [].concat(post[k] ?? []);
  const t = (v, d = '') => String(v ?? d).trim();
  const nama0 = t(arr('pihak2_nama')[0]);
  return {
    pihak1_nama: t(post.pihak1_nama), pihak1_divisi: t(post.pihak1_divisi), pihak1_jabatan: t(post.pihak1_jabatan), area_pabrik: t(post.area_pabrik),
    pihak2_nama: nama0, pihak2_divisi: t(arr('pihak2_divisi')[0], 'Engineering & Civil'), pihak2_jabatan: t(arr('pihak2_jabatan')[0]),
    diketahui_1_nama: t(post.diketahui_1_nama, 'Danu Tri Wibowo'), diketahui_1_jabatan: t(post.diketahui_1_jabatan, 'Manager Operasional'),
    ttd_penerima_singkat: t(arr('ttd_penerima_singkat')[0]) || nama0,
  };
}
