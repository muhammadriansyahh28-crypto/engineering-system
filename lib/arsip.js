// Tempat Sampah: pulihkan & bersihkan arsip (terjemahan includes/arsip.php)
import { qp, qp1 } from './db';

export const NAMA_TABEL = {
  riwayat_perbaikan: 'Laporan Kerusakan', laporan_workshop: 'Laporan Workshop', bast_tooling: 'BAST Tooling',
  surat_ijin_keluar: 'Surat Ijin Keluar', surat_jalan_cuti: 'Surat Jalan Cuti', surat_keterlambatan: 'Surat Keterlambatan',
  permohonan_cuti: 'Permohonan Cuti', pr_dokumen: 'Dokumen PR', monitoring_sparepart: 'Sparepart', mesin: 'Master Mesin',
  karyawan_mpi: 'Karyawan', pr_barang: 'Barang PR',
};
const sah = (n) => /^[a-z_][a-z0-9_]*$/i.test(String(n));
const qi = (n) => '"' + String(n).replace(/"/g, '""') + '"';

async function sisip(tabel, row) {
  const kol = Object.keys(row).filter(sah);
  if (!sah(tabel) || !kol.length) throw new Error('Isi arsip rusak.');
  // Nilai tanggal kosong ala MySQL (0000-00-00) dijadikan NULL
  const nilai = kol.map((k) => { const v = row[k]; return typeof v === 'string' && /^0000-00-00/.test(v) ? null : v; });
  await qp(`INSERT INTO ${qi(tabel)} (${kol.map(qi).join(',')}) VALUES (${kol.map(() => '?').join(',')})`, nilai);
}

export async function arsipPulihkan(idArsip) {
  const a = await qp1('SELECT * FROM tempat_sampah WHERE id_arsip = ? AND dipulihkan = 0', [idArsip]);
  if (!a) return [false, 'Data tidak ditemukan atau sudah dipulihkan.'];
  let dt; try { dt = JSON.parse(a.data_json); } catch { dt = null; }
  if (!dt || !dt.row) return [false, 'Isi arsip rusak.'];
  const { tabel, kolom_pk: pk } = a;
  if (!sah(tabel) || !sah(pk)) return [false, 'Isi arsip rusak.'];
  try {
    if (await qp1(`SELECT 1 AS x FROM ${qi(tabel)} WHERE ${qi(pk)}::text = ?`, [String(a.id_data)])) return [false, 'Data dengan nomor yang sama sudah ada di tabel tujuan.'];
    await sisip(tabel, dt.row);
    for (const [tb, info] of Object.entries(dt.anak ?? {})) for (const r of info.baris ?? []) await sisip(tb, r);
    if (tabel === 'permohonan_cuti' && (parseInt(dt.row.cuti_akan_snap, 10) || 0) > 0) {
      await qp('UPDATE karyawan_mpi SET cuti_terpakai = cuti_terpakai + ? WHERE id_karyawan = ?', [parseInt(dt.row.cuti_akan_snap, 10), parseInt(dt.row.id_karyawan, 10)]);
    }
    await qp('UPDATE tempat_sampah SET dipulihkan = 1, dipulihkan_pada = LOCALTIMESTAMP(0) WHERE id_arsip = ?', [idArsip]);
    return [true, 'Data berhasil dipulihkan.'];
  } catch (e) {
    return [false, 'Gagal memulihkan: ' + (/foreign key/i.test(e.message) ? 'data induknya (mis. mesin/karyawan) sudah tidak ada.' : e.message)];
  }
}
export async function arsipBersih(hari = 30) {
  try { await qp(`DELETE FROM tempat_sampah WHERE dihapus_pada < (LOCALTIMESTAMP - INTERVAL '${parseInt(hari, 10) || 30} days')`); } catch {}
}
