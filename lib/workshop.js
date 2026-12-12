// Fungsi bersama Laporan Pekerjaan Workshop
import { qp } from './db';

const JENIS_BAKU = ['Perbaikan las', 'Perbaikan las tangki', 'Perbaikan cor kepala accu', 'Perbaikan rumah bearing', 'Perbaikan forklift', 'Perbaikan loader',
  'Perbaikan crane / hidrolik', 'Perbaikan armada', 'Pembuatan roll', 'Pembuatan bushing', 'Pembuatan braket', 'Pembuatan as (shaft)',
  'Pembuatan rumahan bearing', 'Pembuatan flendes', 'Pembuatan ring', 'Pembuatan ulir', 'Pembuatan sumbat', 'Pembuatan kerangka',
  'Pemasangan roll', 'Pemasangan manhole dan paking', 'Perakitan roll konveyor', 'Pengelasan', 'Lepas baut patah dan tap ulang', 'Pembongkaran mesin'];

export async function jenisSaranWorkshop() {
  const saran = {};
  for (const j of JENIS_BAKU) saran[j.toLowerCase()] = j;
  try {
    const rows = await qp(`SELECT jenis_pekerjaan, COUNT(*) n FROM laporan_workshop WHERE tanggal >= CURRENT_DATE - INTERVAL '60 days' AND TRIM(jenis_pekerjaan) <> ''
                           GROUP BY jenis_pekerjaan ORDER BY n DESC, MAX(id_workshop) DESC LIMIT 60`);
    for (const r of rows) { const j = String(r.jenis_pekerjaan).replace(/\s+/g, ' ').trim(); if (j) saran[j.toLowerCase()] = j; }
  } catch {}
  return saran;
}

const BLN = 'EXTRACT(MONTH FROM tanggal) = ? AND EXTRACT(YEAR FROM tanggal) = ?';
export const ambilWorkshopBulan = async (bulan, tahun) => {
  const rows = await qp(`SELECT * FROM laporan_workshop WHERE ${BLN} ORDER BY tanggal ASC, id_workshop ASC`, [+bulan, +tahun]);
  for (const r of rows) r.tanggal = String(r.tanggal).slice(0, 10);
  return rows;
};

/** Hitung ulang akumulasi jam, Baru/Lanjutan, dan Selesai/Proses per kode pekerjaan pada satu bulan */
export async function sinkronisasiBulanWorkshop(bulan, tahun, kodeSaja = null) {
  const all = await ambilWorkshopBulan(bulan, tahun);
  const perKode = {};
  for (const r of all) {
    const kd = String(r.kode_pekerjaan ?? '').trim().toUpperCase();
    if (kodeSaja !== null && kd !== kodeSaja) continue;
    (perKode[kd] ??= []).push(r);
  }
  for (const items of Object.values(perKode)) {
    const target = parseInt(items[items.length - 1].target_jam, 10) || 0;
    let akum = 0;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      akum += parseInt(it.waktu_progres, 10) || 0;
      const st = target > 0 && akum >= target ? 'Selesai' : 'Proses', jn = i === 0 ? 'Baru' : 'Lanjutan';
      if ((parseInt(it.akumulasi_jam, 10) || 0) !== akum || (parseInt(it.target_jam, 10) || 0) !== target || it.keterangan !== st || it.status_pekerjaan !== jn) {
        await qp('UPDATE laporan_workshop SET status_pekerjaan = ?, target_jam = ?, akumulasi_jam = ?, keterangan = ? WHERE id_workshop = ?', [jn, target, akum, st, it.id_workshop]);
      }
    }
  }
}

/** Pekerjaan aktif (belum mencapai target) pada bulan dari tanggal tertentu — dipakai pop-up input */
export async function pekerjaanAktif(tgl) {
  const [y, m] = String(tgl).split('-');
  const rows = await qp(`SELECT w.* FROM laporan_workshop w
      INNER JOIN (SELECT kode_pekerjaan, MAX(id_workshop) AS max_id FROM laporan_workshop
                  WHERE ${BLN} AND kode_pekerjaan IS NOT NULL AND kode_pekerjaan <> '' GROUP BY kode_pekerjaan) latest ON w.id_workshop = latest.max_id
      WHERE w.akumulasi_jam < w.target_jam AND w.keterangan <> 'Selesai' ORDER BY w.kode_pekerjaan ASC`, [+m, +y]);
  for (const r of rows) r.tanggal = String(r.tanggal).slice(0, 10);
  return rows;
}

/** Simpan satu catatan workshop (dipakai admin & teknisi) */
export async function simpanWorkshop(post) {
  const tanggal = post.tanggal, kode = String(post.kode_pekerjaan ?? '').trim().toUpperCase();
  const target = parseInt(post.target_jam, 10) || 0, waktu = parseInt(post.waktu_progres, 10) || 0;
  const [y, m] = String(tanggal).split('-');
  const sum = await qp(`SELECT COALESCE(SUM(waktu_progres),0) AS s FROM laporan_workshop WHERE kode_pekerjaan = ? AND ${BLN}`, [kode, +m, +y]);
  const akum = Number(sum[0].s) + waktu;
  const ket = target > 0 && akum >= target ? 'Selesai' : 'Proses';
  const r = await qp(`INSERT INTO laporan_workshop (tanggal, status_pekerjaan, kode_pekerjaan, jenis_pekerjaan, target_jam, waktu_progres, akumulasi_jam, uraian_pekerjaan, keterangan, teknisi)
                      VALUES (?,?,?,?,?,?,?,?,?,?) RETURNING id_workshop`,
    [tanggal, post.status_pekerjaan || 'Baru', kode, post.jenis_pekerjaan ?? '', target, waktu, akum, post.uraian_pekerjaan ?? '', ket, post.teknisi ?? '']);
  await sinkronisasiBulanWorkshop(m, y, kode);
  return { id: Number(r[0].id_workshop), bulan: m, tahun: y };
}
