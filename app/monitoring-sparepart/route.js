// MONITORING SPAREPART (terjemahan monitoring-sparepart.php)
import { qp, qp1, qpNilai } from '@/lib/db';
import { bacaPost, htmlRes, alihkan, h, qs } from '@/lib/php';
import { sidebarLengkap, selesaikan } from '@/lib/kerangka';
import { sesiAdmin, arsipHapus, updateTercatat } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { sekarangWita, namaPabrik } from '@/lib/format';
import { tplMonSp } from '@/lib/hal/tpl-mon-sp';

export const dynamic = 'force-dynamic';
export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }
const MODUL = { modul: 'Monitoring Sparepart', halaman: 'monitoring-sparepart' };
const tambahHari = (tgl, n) => new Date(Date.parse(tgl + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
const kodeBarangDariSp = (t) => (String(t ?? '').match(/\b([A-Z]{2,3}\.\d{3,})\b/) || [])[1] || '';

/** Ambil id unit mesin dari pilihan dropdown; "__BARU__" = tambah unit baru (atau pakai yang sudah ada) */
async function ambilIdSpMesin(line, pilihan, namaBaru) {
  if (pilihan === '__BARU__') {
    const nama = String(namaBaru ?? '').trim().toUpperCase();
    if (!nama || !line) return 0;
    const ada = await qp1('SELECT id_sp_mesin FROM sp_mesin WHERE lokasi_line = ? AND nama_unit = ?', [line, nama]);
    if (ada) return Number(ada.id_sp_mesin);
    return Number((await qp1('INSERT INTO sp_mesin (lokasi_line, nama_unit) VALUES (?, ?) RETURNING id_sp_mesin', [line, nama])).id_sp_mesin);
  }
  const id = parseInt(pilihan, 10) || 0;
  if (id <= 0) return 0;
  return (await qp1('SELECT 1 AS x FROM sp_mesin WHERE id_sp_mesin = ?', [id])) ? id : 0;
}

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const sp = new URL(req.url).searchParams, now = sekarangWita();
  const filterLine = String(sp.get('line') ?? '').trim();
  const ke = (msg) => alihkan(req, `/monitoring-sparepart?line=${encodeURIComponent(filterLine)}&msg=${msg}`);
  if (isPost) {
    const { post } = await bacaPost(req);
    const t = (k, d = '') => String(post[k] ?? d).trim();
    if (post.aksi_tambah_sp !== undefined || post.aksi_edit_sp !== undefined) {
      const line = t('lokasi_line'), idSp = await ambilIdSpMesin(line, t('id_sp_mesin'), t('nama_unit_baru'));
      const nama = t('nama_sparepart'), spes = t('spesifikasi', '-') || '-', tgl = post.tanggal_pasang || now.tanggal, umur = Math.max(1, parseInt(post.umur_max_hari || 30, 10) || 30), cat = t('catatan');
      const exp = tambahHari(tgl, umur);
      if (post.aksi_tambah_sp !== undefined && idSp > 0 && nama && line) {
        const r = await qp1('INSERT INTO monitoring_sparepart (id_mesin, id_sp_mesin, lokasi_line, nama_sparepart, spesifikasi, tanggal_pasang, umur_max_hari, tanggal_expired, catatan) VALUES (0,?,?,?,?,?,?,?,?) RETURNING id_sparepart',
          [idSp, line, nama, spes, tgl, umur, exp, cat]);
        await catatLog(sesi, { aksi: 'TAMBAH', keterangan: `Tambah sparepart: ${nama}`, idData: r.id_sparepart, ...MODUL });
        return ke('added');
      }
      const id = parseInt(post.id_sparepart || 0, 10) || 0;
      if (post.aksi_edit_sp !== undefined && id > 0 && idSp > 0 && nama) {
        await updateTercatat(sesi, 'monitoring_sparepart', 'id_sparepart', id, 'UPDATE monitoring_sparepart SET id_sp_mesin = ?, lokasi_line = ?, nama_sparepart = ?, spesifikasi = ?, tanggal_pasang = ?, umur_max_hari = ?, tanggal_expired = ?, catatan = ? WHERE id_sparepart = ?',
          [idSp, line, nama, spes, tgl, umur, exp, cat, id]);
        await catatLog(sesi, { aksi: 'UBAH', keterangan: `Edit sparepart: ${nama}`, idData: id, ...MODUL });
        return ke('updated');
      }
    }
    if (post.aksi_ganti_baru !== undefined) {
      const id = parseInt(post.id_sparepart || 0, 10) || 0, tgl = post.tanggal_ganti_baru || now.tanggal;
      const lama = id > 0 ? await qp1('SELECT * FROM monitoring_sparepart WHERE id_sparepart = ?', [id]) : null;
      if (lama) {
        await qp("UPDATE monitoring_sparepart SET status_pakai = 'Diganti' WHERE id_sparepart = ?", [id]);
        const umur = parseInt(lama.umur_max_hari, 10) || 0;
        await qp('INSERT INTO monitoring_sparepart (id_mesin, id_sp_mesin, lokasi_line, nama_sparepart, spesifikasi, tanggal_pasang, umur_max_hari, tanggal_expired, catatan) VALUES (?,?,?,?,?,?,?,?,?)',
          [parseInt(lama.id_mesin, 10) || 0, lama.id_sp_mesin, lama.lokasi_line, lama.nama_sparepart, lama.spesifikasi, tgl, umur, tambahHari(tgl, umur), lama.catatan]);
        await catatLog(sesi, { aksi: 'UBAH', keterangan: `Ganti baru sparepart: ${lama.nama_sparepart}`, idData: id, ...MODUL });
        return ke('replaced');
      }
    }
    if (post.aksi_hapus_sp !== undefined) {
      const id = parseInt(post.id_sparepart || 0, 10) || 0;
      if (id > 0) {
        await arsipHapus(sesi, 'monitoring_sparepart', 'id_sparepart', id);
        await qp('DELETE FROM monitoring_sparepart WHERE id_sparepart = ?', [id]);
        await catatLog(sesi, { aksi: 'HAPUS', keterangan: 'Hapus sparepart', idData: id, ...MODUL });
        return ke('deleted');
      }
    }
    if (post.aksi_hapus_data_lama !== undefined) {
      await qp('DELETE FROM monitoring_sparepart WHERE id_sp_mesin IS NULL');
      await catatLog(sesi, { aksi: 'HAPUS', keterangan: 'Hapus data sparepart lama (tanpa unit mesin)', ...MODUL });
      return ke('lama_dihapus');
    }
  }

  const allSpMesin = await qp('SELECT id_sp_mesin, lokasi_line, nama_unit FROM sp_mesin ORDER BY lokasi_line ASC, nama_unit ASC');
  const jmlDataLama = Number(await qpNilai('SELECT COUNT(*) FROM monitoring_sparepart WHERE id_sp_mesin IS NULL'));
  let sql = `SELECT sp.*, sp.tanggal_pasang::text AS tanggal_pasang, sp.tanggal_expired::text AS tanggal_expired, m.nama_unit, (sp.tanggal_expired - CURRENT_DATE) AS sisa_hari
             FROM monitoring_sparepart sp JOIN sp_mesin m ON sp.id_sp_mesin = m.id_sp_mesin WHERE sp.status_pakai = 'Aktif'`;
  const p = [];
  if (filterLine) { sql += ' AND sp.lokasi_line = ?'; p.push(filterLine); }
  sql += ' ORDER BY sisa_hari ASC, sp.lokasi_line ASC, m.nama_unit ASC';
  const listSparepart = await qp(sql, p);

  const qCari = String(sp.get('q') ?? '').trim();
  const listCocok = !qCari ? listSparepart : listSparepart.filter((r) => [r.nama_unit, r.nama_sparepart, r.spesifikasi ?? '', r.lokasi_line, r.catatan ?? ''].join(' ').toLowerCase().includes(qCari.toLowerCase()));
  const perHal = 50, totBaris = listCocok.length, totHal = Math.max(1, Math.ceil(totBaris / perHal));
  const hal = Math.min(Math.max(1, parseInt(sp.get('hal') || 1, 10) || 1), totHal);
  const listTampil = listCocok.slice((hal - 1) * perHal, hal * perHal);
  const qsPg = qs(Object.fromEntries(Object.entries({ line: filterLine, q: qCari }).filter(([, v]) => v !== '')));

  if (sp.get('export') === 'xls') {
    const nmP = filterLine === '' ? 'SEMUA PABRIK' : namaPabrik(filterLine);
    const perMesin = new Map();
    for (const m of allSpMesin) if (!filterLine || m.lokasi_line === filterLine) perMesin.set(m.id_sp_mesin, { line: m.lokasi_line, unit: m.nama_unit, sp: [] });
    for (const it of listSparepart) perMesin.get(it.id_sp_mesin)?.sp.push(it);
    const tg = (v) => (v ? v.split('-').reverse().join('/') : '-');
    const [y, mo, d] = now.tanggal.split('-');
    let x = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><style>table{border-collapse:collapse;font-family:Arial,sans-serif;font-size:10pt}th,td{border:1px solid #000;padding:4px;vertical-align:middle}th{background:#8A6800;color:#fff;text-align:center}.c{text-align:center}.m{background:#DDEBF7;font-weight:bold}.h2{background:#F8CBAD}.h7{background:#FFE699}.ok{background:#C6E0B4}</style></head><body><table>'
      + '<tr><td colspan="10" class="c" style="font-size:14pt;font-weight:bold;border:none">PT. MAJUPERKASA INDONESIA</td></tr>'
      + `<tr><td colspan="10" class="c" style="font-size:12pt;font-weight:bold;border:none">DAFTAR MESIN &amp; SPAREPART - ${h(nmP)}</td></tr>`
      + `<tr><td colspan="10" class="c" style="border:none">Per tanggal ${d}/${mo}/${y} (sparepart berstatus Aktif)</td></tr><tr><td colspan="10" style="border:none"></td></tr>`
      + '<tr><th>No</th><th>Pabrik / Line</th><th>Unit Mesin</th><th>Nama Sparepart</th><th>Spesifikasi</th><th>Tgl Pasang</th><th>Umur Max (Hari)</th><th>Batas Expired</th><th>Sisa Hari</th><th>Status</th></tr>';
    let no = 1, jmlSp = 0;
    for (const m of perMesin.values()) {
      if (!m.sp.length) { x += `<tr><td class="c">${no++}</td><td class="c">${h(m.line)}</td><td class="m">${h(m.unit)}</td><td colspan="7" style="color:#777"><i>(belum ada sparepart aktif)</i></td></tr>`; continue; }
      for (const s of m.sp) {
        const sisa = parseInt(s.sisa_hari, 10) || 0; jmlSp++;
        const [kls, st] = sisa <= 2 ? ['h2', sisa < 0 ? `Lewat ${Math.abs(sisa)} hari` : sisa === 0 ? 'Habis hari ini' : 'Peringatan 2 (H-2)'] : sisa <= 7 ? ['h7', 'Peringatan 1 (H-7)'] : ['ok', 'Aman'];
        x += `<tr><td class="c">${no++}</td><td class="c">${h(s.lokasi_line)}</td><td class="m">${h(m.unit)}</td><td>${h(s.nama_sparepart)}</td><td>${h((s.spesifikasi ?? '') === '-' ? '' : s.spesifikasi)}</td><td class="c">${tg(s.tanggal_pasang)}</td><td class="c">${parseInt(s.umur_max_hari, 10)}</td><td class="c">${tg(s.tanggal_expired)}</td><td class="c ${kls}">${sisa}</td><td class="c ${kls}">${h(st)}</td></tr>`;
      }
    }
    x += `<tr><td colspan="10" style="border:none">Total: ${perMesin.size} mesin, ${jmlSp} sparepart aktif</td></tr></table></body></html>`;
    await catatLog(sesi, { aksi: 'EXPORT', keterangan: 'Unduh Excel daftar mesin & sparepart: ' + nmP, ...MODUL });
    return new Response(x, { headers: { 'Content-Type': 'application/vnd.ms-excel; charset=utf-8', 'Content-Disposition': `attachment; filename="Daftar_Mesin_Sparepart_${nmP.replace(/[^A-Za-z0-9]+/g, '_')}_${now.tanggal}.xls"` } });
  }
  let cntH2 = 0, cntH7 = 0, cntAman = 0;
  for (const it of listSparepart) { const s = parseInt(it.sisa_hari, 10) || 0; if (s <= 2) cntH2++; else if (s <= 7) cntH7++; else cntAman++; }
  // Sambungan ke rekap Permintaan Barang lewat kode barang (SP.xxxxx) di kolom Spesifikasi
  const prPerKode = {};
  try {
    const kode = [...new Set(listTampil.map((it) => kodeBarangDariSp(it.spesifikasi)).filter(Boolean))];
    if (kode.length) {
      const rows = await qp(`SELECT b.kode_barang, d.tanggal::text AS tanggal, d.jenis, d.no_pr, b.qty, b.satuan, b.proyek FROM pr_barang b JOIN pr_dokumen d ON d.id_pr = b.id_pr
                             WHERE b.kode_barang IN (${kode.map(() => '?').join(',')}) ORDER BY d.tanggal DESC, d.id_pr DESC`, kode);
      for (const r of rows) (prPerKode[r.kode_barang] ??= []).push(r);
    }
  } catch {}
  const html = await tplMonSp({ _GET: Object.fromEntries(sp), namaPabrik, sesi, sidebarHtml: () => sidebarLengkap(req), filterLine, daftarPabrik: ['LINE 1', 'LINE 2', 'PABRIK MORTAR'], allSpMesin, jmlDataLama, listSparepart, qCari, listCocok,
    semua: false, perHal, totBaris, totHal, hal, listTampil, qsPg, cntTotal: listSparepart.length, cntH2, cntH7, cntAman, prPerKode,
    judulArea: filterLine || 'SEMUA PABRIK (LINE 1, LINE 2, MORTAR)', kodeBarangDariSp });
  return htmlRes(selesaikan(html, sesi));
}
