// Fungsi input workshop dari HP teknisi (terjemahan bagian atas teknisi-hari-ini.php)
import { qp, qp1, qpNilai } from './db';
import { sinkronisasiBulanWorkshop } from './workshop';
import { ambilSesi } from './auth';
import { arsipHapus } from './fungsi';
import { tkTglPilih, BATAS_EDIT_TEKNISI_JAM } from './teknisi-ui';

export async function sesiTeknisi() {
  const s = await ambilSesi();
  return s && s.role === 'teknisi' ? s : null;
}
const BLN = 'EXTRACT(MONTH FROM tanggal) = ? AND EXTRACT(YEAR FROM tanggal) = ?';
const tgl10 = (r) => { if (r) r.tanggal = String(r.tanggal).slice(0, 10); return r; };
const natcmp = (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
export const sinkronKode = (kode, bln, thn) => sinkronisasiBulanWorkshop(bln, thn, String(kode).trim().toUpperCase());

export async function wsKodeBaru(bln, thn) {
  const semua = (await qp(`SELECT DISTINCT kode_pekerjaan FROM laporan_workshop WHERE ${BLN}`, [+bln, +thn])).map((r) => String(r.kode_pekerjaan).toUpperCase());
  const pre = {}; let maks = 0;
  for (const k of semua) { const m = k.match(/^([A-Z]+)(\d+)$/); if (m) { pre[m[1]] = (pre[m[1]] ?? 0) + 1; maks = Math.max(maks, +m[2]); } }
  const ks = Object.keys(pre); const p = ks.length ? ks.reduce((a, b) => (pre[b] > pre[a] ? b : a)) : 'S';
  let n = maks + 1; while (semua.includes(p + n)) n++;
  return p + n;
}

export async function wsDaftar(idK, hariIni, bln, thn) {
  const last = (await qp(`SELECT DISTINCT ON (kode_pekerjaan) * FROM laporan_workshop
      WHERE ${BLN} AND kode_pekerjaan <> '' AND id_pembuat = ? ORDER BY kode_pekerjaan, tanggal DESC, id_workshop DESC`, [+bln, +thn, idK])).map(tgl10);
  const hari = Object.fromEntries((await qp('SELECT kode_pekerjaan, SUM(waktu_progres) j FROM laporan_workshop WHERE tanggal = ? AND id_pembuat = ? GROUP BY kode_pekerjaan', [hariIni, idK])).map((r) => [r.kode_pekerjaan, Number(r.j)]));
  const pertama = Object.fromEntries((await qp(`SELECT kode_pekerjaan, MIN(tanggal)::text t FROM laporan_workshop WHERE ${BLN} AND id_pembuat = ? GROUP BY kode_pekerjaan`, [+bln, +thn, idK])).map((r) => [r.kode_pekerjaan, r.t]));
  const kodeLog = async (aksi) => (await qp('SELECT DISTINCT kode_pekerjaan FROM log_ketukan_workshop WHERE tanggal = ? AND id_pembuat = ? AND aksi = ? AND dibatalkan = 0', [hariIni, idK, aksi])).map((r) => r.kode_pekerjaan);
  const selHariIni = await kodeLog('selesai'), lanjutHari = await kodeLog('lanjut');
  const berjalan = [], selesai = [], tunda_list = []; let tertunda = 0;
  for (const r of last) {
    const k = r.kode_pekerjaan, [y, m, d] = r.tanggal.split('-');
    const item = { kode: k, jenis: r.jenis_pekerjaan, uraian: r.uraian_pekerjaan, target: +r.target_jam || 0, akum: +r.akumulasi_jam || 0, hari: hari[k] ?? 0, ada_hari: k in hari,
      terakhir: `${d}/${m}`, lanjutan: (pertama[k] ?? hariIni) < hariIni };
    if (r.keterangan !== 'Selesai') { if (k in hari || lanjutHari.includes(k)) berjalan.push(item); else { tertunda++; tunda_list.push(item); } }
    else if (r.tanggal === hariIni || selHariIni.includes(k)) selesai.push(item);
  }
  berjalan.sort((a, b) => natcmp(a.kode, b.kode)); selesai.sort((a, b) => natcmp(a.kode, b.kode));
  const log = (await qp(`SELECT l.id_log, l.aksi, l.jam, l.kode_pekerjaan, TO_CHAR(l.dibuat_pada, 'HH24:MI') jam_ketuk, w.jenis_pekerjaan
      FROM log_ketukan_workshop l LEFT JOIN laporan_workshop w ON w.id_workshop = l.id_workshop
      WHERE l.tanggal = ? AND l.id_pembuat = ? AND l.dibatalkan = 0 ORDER BY l.id_log DESC LIMIT 15`, [hariIni, idK])).map((l) => ({ ...l, id_log: +l.id_log, jam: +l.jam }));
  const total_hari = Number(await qpNilai('SELECT COALESCE(SUM(waktu_progres),0) FROM laporan_workshop WHERE tanggal = ? AND id_pembuat = ?', [hariIni, idK]));
  return { berjalan, selesai, log, tertunda, tunda_list, total_hari };
}

export const wsBarisTerakhir = async (kode, bln, thn, idK) =>
  tgl10(await qp1(`SELECT * FROM laporan_workshop WHERE kode_pekerjaan = ? AND ${BLN} AND id_pembuat = ? ORDER BY tanggal DESC, id_workshop DESC LIMIT 1`, [kode, +bln, +thn, idK]));

/** Ringkasan satu pekerjaan: jenis, target, akumulasi, selesai?, jam pada tanggal tgl */
export async function wsInfoJob(kode, bln, thn, idK, tgl) {
  const r = await wsBarisTerakhir(kode, bln, thn, idK);
  if (!r) return null;
  const hari = Number(await qpNilai('SELECT COALESCE(SUM(waktu_progres),0) FROM laporan_workshop WHERE kode_pekerjaan = ? AND tanggal = ? AND id_pembuat = ?', [kode, tgl, idK]));
  return { kode, jenis: r.jenis_pekerjaan, target: +r.target_jam || 0, akum: +r.akumulasi_jam || 0, selesai: r.keterangan === 'Selesai', hari };
}

export async function wsLog(idW, kode, tgl, aksi, jam, baru, tl, idK) {
  const r = await qp1('INSERT INTO log_ketukan_workshop (id_workshop, kode_pekerjaan, tanggal, aksi, jam, baris_baru, target_lama, id_pembuat, dibuat_pada) VALUES (?,?,?,?,?,?,?,?,LOCALTIMESTAMP(0)) RETURNING id_log',
    [idW, kode, tgl, aksi, jam, baru, tl, idK]);
  return Number(r.id_log);
}

/** Proses satu aksi ketukan dari HP; mengembalikan [ok, pesan, extra] */
export async function wsAksi(sesi, inp, { hariIni, bln, thn }) {
  const idK = Number(sesi.id_karyawan), namaT = sesi.nama_lengkap;
  const aksi = inp.aksi ?? '', kode = String(inp.kode ?? '').trim().toUpperCase();
  const tgl = tkTglPilih(inp.tanggal, hariIni);   // tanggal input (bisa mundur dalam bulan berjalan)
  const insert = (status, jenis, target, jam, uraian, tek) => qp1(`INSERT INTO laporan_workshop (tanggal, status_pekerjaan, kode_pekerjaan, jenis_pekerjaan, target_jam, waktu_progres, akumulasi_jam, uraian_pekerjaan, keterangan, teknisi, id_pembuat, dibuat_pada)
      VALUES (?,?,?,?,?,?,?,?,'Proses',?,?,LOCALTIMESTAMP(0)) RETURNING id_workshop`, [tglIns ?? hariIni, status, kode2 ?? kode, jenis, target, jam, jam, uraian, tek, idK]);
  let kode2 = null, tglIns = null;

  if (aksi === 'jam') {
    const jam = parseInt(inp.jam, 10) || 0;
    if (jam < 1 || jam > 24) return [false, 'Jam tidak valid.'];
    const last = await wsBarisTerakhir(kode, bln, thn, idK);
    if (!last) return [false, 'Pekerjaan tidak ditemukan.'];
    if (last.keterangan === 'Selesai') return [false, 'Pekerjaan ini sudah selesai.'];
    const hr = await qp1('SELECT * FROM laporan_workshop WHERE kode_pekerjaan = ? AND tanggal = ? AND id_pembuat = ? ORDER BY id_workshop DESC LIMIT 1', [kode, hariIni, idK]);
    let idW, barisBaru;
    if (hr) {
      const baru = (+hr.waktu_progres || 0) + jam;
      if (baru > 24) return [false, 'Maksimal 24 jam per hari untuk satu pekerjaan.'];
      await qp('UPDATE laporan_workshop SET waktu_progres = ? WHERE id_workshop = ?', [baru, hr.id_workshop]);
      idW = +hr.id_workshop; barisBaru = 0;
    } else {
      idW = +(await insert('Lanjutan', last.jenis_pekerjaan, last.target_jam, jam, last.uraian_pekerjaan, last.teknisi || namaT)).id_workshop; barisBaru = 1;
    }
    const idLog = await wsLog(idW, kode, hariIni, 'jam', jam, barisBaru, null, idK);
    await sinkronKode(kode, bln, thn);
    return [true, `+${jam} jam · [${kode}]`, { id_log: idLog }];
  }
  if (aksi === 'selesai') {
    const last = await wsBarisTerakhir(kode, bln, thn, idK);
    if (!last) return [false, 'Pekerjaan tidak ditemukan.'];
    if ((+last.akumulasi_jam || 0) <= 0) return [false, 'Belum ada jam tercatat. Ketuk jam dulu.'];
    const tl = +last.target_jam || 0;
    if (tl > +last.akumulasi_jam) await qp('UPDATE laporan_workshop SET target_jam = ? WHERE id_workshop = ?', [+last.akumulasi_jam, last.id_workshop]);
    const idLog = await wsLog(+last.id_workshop, kode, hariIni, 'selesai', 0, 0, tl, idK);
    await sinkronKode(kode, bln, thn);
    return [true, `[${kode}] ditandai selesai`, { id_log: idLog }];
  }
  if (aksi === 'baru') {
    const jenis = String(inp.jenis ?? '').replace(/\s+/g, ' ').trim(), target = parseInt(inp.target, 10) || 0, jam = parseInt(inp.jam, 10) || 0;
    let uraian = String(inp.uraian ?? '').trim(), tek = String(inp.teknisi ?? '').trim();
    if (!jenis) return [false, 'Pilih atau ketik jenis pekerjaan.'];
    if (target < 1 || target > 9999) return [false, 'Target jam harus 1 – 9999.'];
    if (jam < 0 || jam > 24) return [false, 'Jam hari ini harus 0 – 24.'];
    if (!uraian) uraian = jenis; if (!tek) tek = namaT;
    kode2 = await wsKodeBaru(tgl.slice(5, 7), tgl.slice(0, 4)); tglIns = tgl;
    const idW = +(await insert('Baru', jenis, target, jam, uraian, tek)).id_workshop;
    const idLog = await wsLog(idW, kode2, tgl, 'baru', jam, 1, null, idK);
    await sinkronKode(kode2, bln, thn);
    return [true, `Pekerjaan baru [${kode2}] dibuat`, { id_log: idLog, job: await wsInfoJob(kode2, bln, thn, idK, tgl) }];
  }
  if (aksi === 'lanjut_simpan') {
    const jam = parseInt(inp.jam, 10) || 0, target = parseInt(inp.target, 10) || 0, uraian = String(inp.uraian ?? '').trim();
    if (jam < 0 || jam > 24) return [false, 'Jam harus 0 – 24.'];
    const last = await wsBarisTerakhir(kode, bln, thn, idK);
    if (!last) return [false, 'Pekerjaan tidak ditemukan.'];
    // Pekerjaan yang sudah mencapai target tetap boleh dilanjutkan (lembur); tetap Selesai, selisih tampil di admin.
    const awal = await qpNilai(`SELECT MIN(tanggal)::text FROM laporan_workshop WHERE kode_pekerjaan = ? AND ${BLN} AND id_pembuat = ?`, [kode, +bln, +thn, idK]);
    if (awal && tgl < awal) return [false, `Tanggal tidak boleh sebelum pekerjaan dimulai (${awal.split('-').reverse().join('/')}).`];
    const ids = [];
    if (target > 0 && target !== (+last.target_jam || 0)) {
      if (target > 9999) return [false, 'Target terlalu besar.'];
      await qp('UPDATE laporan_workshop SET target_jam = ? WHERE id_workshop = ?', [target, last.id_workshop]);
      ids.push(await wsLog(+last.id_workshop, kode, tgl, 'target', 0, 0, +last.target_jam || 0, idK));
    }
    if (jam > 0) {
      const hr = await qp1('SELECT * FROM laporan_workshop WHERE kode_pekerjaan = ? AND tanggal = ? AND id_pembuat = ? ORDER BY id_workshop DESC LIMIT 1', [kode, tgl, idK]);
      let idW, barisBaru;
      if (hr) {
        const baru = (+hr.waktu_progres || 0) + jam;
        if (baru > 24) return [false, 'Maksimal 24 jam per hari untuk satu pekerjaan.'];
        await qp('UPDATE laporan_workshop SET waktu_progres = ? WHERE id_workshop = ?', [baru, hr.id_workshop]);
        idW = +hr.id_workshop; barisBaru = 0;
      } else {
        tglIns = tgl;
        idW = +(await insert('Lanjutan', last.jenis_pekerjaan, target > 0 ? target : last.target_jam, jam, last.uraian_pekerjaan, last.teknisi || namaT)).id_workshop; barisBaru = 1;
      }
      ids.push(await wsLog(idW, kode, tgl, 'jam', jam, barisBaru, null, idK));
      if (uraian) await qp('UPDATE laporan_workshop SET uraian_pekerjaan = ? WHERE id_workshop = ?', [uraian, idW]);
    }
    if (!ids.length) return [false, 'Belum ada jam atau perubahan untuk disimpan.'];
    await sinkronKode(kode, bln, thn);
    const info = await wsInfoJob(kode, bln, thn, idK, tgl);
    return [true, info.selesai ? `[${kode}] SELESAI` : `[${kode}] tersimpan: ${info.akum} / ${info.target} jam`, { ids, job: info }];
  }
  if (aksi === 'hapus') {
    const bH = /^(0[1-9]|1[0-2])$/.test(inp.bulan ?? '') ? inp.bulan : bln, tH = parseInt(inp.tahun ?? thn, 10) || +thn;
    const rowsH = await qp(`SELECT id_workshop, (dibuat_pada IS NOT NULL AND dibuat_pada > (LOCALTIMESTAMP - INTERVAL '${BATAS_EDIT_TEKNISI_JAM} hours')) AS baru FROM laporan_workshop
                            WHERE kode_pekerjaan = ? AND ${BLN} AND id_pembuat = ? ORDER BY id_workshop ASC`, [kode, +bH, tH, idK]);
    if (!rowsH.length) return [false, 'Pekerjaan tidak ditemukan.'];
    if (!rowsH[0].baru) return [false, `Pekerjaan ini sudah lebih dari ${BATAS_EDIT_TEKNISI_JAM} jam. Hubungi admin untuk menghapus.`];
    for (const rh of rowsH) {
      await arsipHapus(sesi, 'laporan_workshop', 'id_workshop', +rh.id_workshop);
      await qp('DELETE FROM laporan_workshop WHERE id_workshop = ?', [rh.id_workshop]);
    }
    await qp('DELETE FROM log_ketukan_workshop WHERE kode_pekerjaan = ? AND id_pembuat = ? AND tanggal >= ?', [kode, idK, `${tH}-${String(bH).padStart(2, '0')}-01`]);
    return [true, `Pekerjaan [${kode}] dihapus`];
  }
  if (aksi === 'lanjutan') {
    const last = await wsBarisTerakhir(kode, bln, thn, idK);
    if (!last) return [false, 'Pekerjaan tidak ditemukan.'];
    if (last.keterangan === 'Selesai') return [false, 'Pekerjaan ini sudah selesai.'];
    const n = Number(await qpNilai("SELECT COUNT(*) FROM log_ketukan_workshop WHERE kode_pekerjaan = ? AND tanggal = ? AND id_pembuat = ? AND aksi = 'lanjut' AND dibatalkan = 0", [kode, tgl, idK]));
    const sudah = n > 0 || last.tanggal === tgl;
    const idLog = sudah ? 0 : await wsLog(+last.id_workshop, kode, tgl, 'lanjut', 0, 0, null, idK);
    return [true, `[${kode}] masuk Hari Ini`, { id_log: idLog }];
  }
  if (aksi === 'target') {
    const target = parseInt(inp.target, 10) || 0;
    if (target < 1 || target > 9999) return [false, 'Target jam harus 1 – 9999.'];
    const last = await wsBarisTerakhir(kode, bln, thn, idK);
    if (!last) return [false, 'Pekerjaan tidak ditemukan.'];
    await qp('UPDATE laporan_workshop SET target_jam = ? WHERE id_workshop = ?', [target, last.id_workshop]);
    const idLog = await wsLog(+last.id_workshop, kode, tgl, 'target', 0, 0, +last.target_jam || 0, idK);
    await sinkronKode(kode, bln, thn);
    return [true, `Target [${kode}] jadi ${target} jam`, { id_log: idLog }];
  }
  if (aksi === 'uraian') {
    const uraian = String(inp.uraian ?? '').trim();
    if (!uraian) return [false, 'Uraian kosong.'];
    await qp('UPDATE laporan_workshop SET uraian_pekerjaan = ? WHERE kode_pekerjaan = ? AND tanggal = ? AND id_pembuat = ?', [uraian, kode, hariIni, idK]);
    return [true, `Uraian [${kode}] disimpan`];
  }
  if (aksi === 'batal') {
    const lg = await qp1('SELECT *, tanggal::text tgl FROM log_ketukan_workshop WHERE id_log = ? AND id_pembuat = ? AND dibatalkan = 0', [parseInt(inp.id_log, 10) || 0, idK]);
    if (!lg) return [false, 'Catatan tidak ditemukan.'];
    const k = lg.kode_pekerjaan, [tB, bB] = lg.tgl.split('-');
    const nSel = Number(await qpNilai("SELECT COUNT(*) FROM log_ketukan_workshop WHERE kode_pekerjaan = ? AND id_pembuat = ? AND aksi = 'selesai' AND dibatalkan = 0 AND id_log > ?", [k, idK, lg.id_log]));
    if (!['selesai', 'target', 'lanjut'].includes(lg.aksi) && nSel > 0) return [false, `Batalkan dulu tanda 'Selesai' pada [${k}].`];
    const w = lg.id_workshop ? await qp1('SELECT * FROM laporan_workshop WHERE id_workshop = ?', [lg.id_workshop]) : null;
    if (w && lg.aksi !== 'lanjut') {
      if (lg.aksi === 'selesai' || lg.aksi === 'target') {
        await qp('UPDATE laporan_workshop SET target_jam = ? WHERE id_workshop = ?', [+lg.target_lama || 0, w.id_workshop]);
      } else {
        const sisa = (+w.waktu_progres || 0) - (+lg.jam || 0);
        const adaLain = Number(await qpNilai(`SELECT COUNT(*) FROM laporan_workshop WHERE kode_pekerjaan = ? AND ${BLN} AND id_workshop <> ?`, [k, +bB, +tB, w.id_workshop])) > 0;
        if (sisa <= 0 && +lg.baris_baru && (lg.aksi === 'jam' || adaLain)) await qp('DELETE FROM laporan_workshop WHERE id_workshop = ?', [w.id_workshop]);
        else await qp('UPDATE laporan_workshop SET waktu_progres = ? WHERE id_workshop = ?', [Math.max(0, sisa), w.id_workshop]);
      }
      await sinkronKode(k, bB, tB);
    }
    await qp('UPDATE log_ketukan_workshop SET dibatalkan = 1 WHERE id_log = ?', [lg.id_log]);
    return [true, 'Dibatalkan'];
  }
  return [false, 'Aksi tidak dikenal.'];
}

/** Saran jenis pekerjaan & nama pengerja untuk lembar "Pekerjaan Baru" */
export async function wsDataForm(namaT) { const r = await saranHariIni(namaT); return { jenis: r.jenisSaran, nama: r.namaList }; }
export async function saranHariIni(namaT) {
  const baku = ['Perbaikan las', 'Perbaikan las tangki', 'Perbaikan cor kepala accu', 'Perbaikan rumah bearing', 'Perbaikan forklift', 'Perbaikan loader',
    'Perbaikan crane / hidrolik', 'Perbaikan armada', 'Pembuatan roll', 'Pembuatan bushing', 'Pembuatan braket', 'Pembuatan as (shaft)',
    'Pembuatan rumahan bearing', 'Pembuatan flendes', 'Pembuatan ring', 'Pembuatan ulir', 'Pembuatan sumbat', 'Pembuatan kerangka',
    'Pemasangan roll', 'Pemasangan manhole dan paking', 'Perakitan roll konveyor', 'Pengelasan', 'Lepas baut patah dan tap ulang', 'Pembongkaran mesin'];
  const saran = new Map();
  try {
    for (const r of await qp(`SELECT jenis_pekerjaan FROM laporan_workshop WHERE tanggal >= CURRENT_DATE - INTERVAL '60 days' AND TRIM(jenis_pekerjaan) <> '' GROUP BY jenis_pekerjaan ORDER BY COUNT(*) DESC, MAX(id_workshop) DESC LIMIT 40`)) {
      const j = String(r.jenis_pekerjaan).replace(/\s+/g, ' ').trim(); if (j) saran.set(j.toLowerCase(), j);
    }
  } catch {}
  for (const j of baku) if (!saran.has(j.toLowerCase())) saran.set(j.toLowerCase(), j);
  const nama = new Map([[namaT.toLowerCase(), namaT]]);
  try {
    for (const r of await qp(`SELECT teknisi FROM laporan_workshop WHERE tanggal >= CURRENT_DATE - INTERVAL '90 days' AND TRIM(teknisi) <> '' GROUP BY teknisi ORDER BY COUNT(*) DESC LIMIT 30`))
      for (let n of String(r.teknisi).split(/\s*(?:,|&|\/|\bdan\b)\s*/i)) { n = n.trim(); if (n && !nama.has(n.toLowerCase())) nama.set(n.toLowerCase(), n); }
    for (const r of await qp(`SELECT COALESCE(NULLIF(nama_pendek,''), nama_karyawan) n FROM karyawan_mpi WHERE COALESCE(status_aktif,'Aktif') = 'Aktif'
        AND (departemen ILIKE '%Workshop%' OR departemen ILIKE '%Engineering%' OR departemen ILIKE '%Maintenance%' OR jabatan ILIKE '%Workshop%' OR jabatan ILIKE '%Teknisi%' OR jabatan ILIKE '%Mekanik%') LIMIT 30`)) {
      const n = String(r.n ?? '').trim(); if (n && !nama.has(n.toLowerCase())) nama.set(n.toLowerCase(), n);
    }
  } catch {}
  return { jenisSaran: [...saran.values()], namaList: [...nama.values()].slice(0, 14) };
}
