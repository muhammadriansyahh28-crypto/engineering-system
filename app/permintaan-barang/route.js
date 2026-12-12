// REKAP PERMINTAAN KIRIM & BELI BARANG (terjemahan permintaan-barang.php)
import { qp, qp1 } from '@/lib/db';
import { bacaPost, htmlRes, alihkan, h, qs, BULAN_NAMA } from '@/lib/php';
import { sidebarLengkap, selesaikan } from '@/lib/kerangka';
import { sesiAdmin, arsipHapus } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { filterPR, ambilBarisPR, hitungSpan, jumlahJenis, fQty } from '@/lib/pr';
import { tplPermintaan } from '@/lib/hal/tpl-permintaan';

export const dynamic = 'force-dynamic';
export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }
const SINGKAT = { '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr', '05': 'May', '06': 'Jun', '07': 'Jul', '08': 'Aug', '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dec' };
const MODUL = { modul: 'Permintaan Barang', halaman: 'permintaan-barang' };

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const sp = new URL(req.url).searchParams;
  const { bulan, tahun, jenis, cari } = filterPR(sp);
  const mode = sp.get('tab') === 'rekapan' ? 'rekapan' : 'unggah';
  const qsFilter = qs({ tab: 'rekapan', bulan, tahun, jenis, cari });
  const arrBulan = BULAN_NAMA;
  const post = isPost ? (await bacaPost(req)).post : {};

  // Hapus satu dokumen PR
  if (isPost && sp.get('hapus') && sp.get('id') && post.konfirmasi_hapus) {
    const id = parseInt(sp.get('id'), 10) || 0;
    const pr = await qp1('SELECT no_pr FROM pr_dokumen WHERE id_pr = ?', [id]);
    await arsipHapus(sesi, 'pr_dokumen', 'id_pr', id, { pr_barang: 'id_pr' });
    await qp('DELETE FROM pr_barang WHERE id_pr = ?', [id]);
    await qp('DELETE FROM pr_dokumen WHERE id_pr = ?', [id]);
    await catatLog(sesi, { aksi: 'HAPUS', keterangan: 'Hapus PR ' + (pr?.no_pr ?? id), idData: id, ...MODUL });
    return alihkan(req, `/permintaan-barang?${qsFilter}&msg=hapus`);
  }
  // Hapus seluruh data 1 bulan
  if (isPost && sp.get('hapus_bulan') && post.konfirmasi_hapus) {
    if (String(post.ketik_bulan ?? '').trim().toUpperCase() !== `${arrBulan[bulan]} ${tahun}`.toUpperCase()) return alihkan(req, `/permintaan-barang?tab=rekapan&bulan=${bulan}&tahun=${tahun}&msg=gagal_ketik`);
    const ids = (await qp('SELECT id_pr FROM pr_dokumen WHERE EXTRACT(YEAR FROM tanggal) = ? AND EXTRACT(MONTH FROM tanggal) = ?', [+tahun, +bulan])).map((r) => Number(r.id_pr));
    let jmlBrg = 0;
    for (const id of ids) {
      jmlBrg += Number((await qp1('SELECT COUNT(*) AS n FROM pr_barang WHERE id_pr = ?', [id])).n);
      await arsipHapus(sesi, 'pr_dokumen', 'id_pr', id, { pr_barang: 'id_pr' });
      await qp('DELETE FROM pr_barang WHERE id_pr = ?', [id]);
    }
    await qp('DELETE FROM pr_dokumen WHERE EXTRACT(YEAR FROM tanggal) = ? AND EXTRACT(MONTH FROM tanggal) = ?', [+tahun, +bulan]);
    await catatLog(sesi, { aksi: 'HAPUS', keterangan: `Hapus seluruh rekap PR bulan ${arrBulan[bulan]} ${tahun}: ${ids.length} PR, ${jmlBrg} barang`, idData: `${bulan}/${tahun}`, ...MODUL });
    return alihkan(req, `/permintaan-barang?tab=rekapan&bulan=${bulan}&tahun=${tahun}&msg=hapus_bulan&n=${ids.length}`);
  }
  // Ubah satu baris barang
  if (isPost && post.aksi_edit_item !== undefined) {
    const t = (v, n) => Array.from(String(v ?? '').trim()).slice(0, n).join('');
    const idItem = parseInt(post.id_item || 0, 10);
    await qp('UPDATE pr_barang SET proyek = ?, user_peminta = ?, qty = ?, satuan = ? WHERE id_item = ?',
      [t(post.proyek, 255).toUpperCase(), t(post.user_peminta, 100), parseFloat(String(post.qty ?? 0).replace(',', '.')) || 0, t(post.satuan, 15).toUpperCase(), idItem]);
    await catatLog(sesi, { aksi: 'UBAH', keterangan: 'Ubah baris barang PR', idData: idItem, ...MODUL });
    return alihkan(req, `/permintaan-barang?${qsFilter}&msg=ubah`);
  }

  let baris = await ambilBarisPR({ bulan, tahun, jenis, cari });
  const infoBulan = (await qp1('SELECT MIN(tanggal)::text AS awal, MAX(tanggal)::text AS akhir FROM pr_dokumen WHERE EXTRACT(YEAR FROM tanggal) = ? AND EXTRACT(MONTH FROM tanggal) = ?', [+tahun, +bulan])) || { awal: null, akhir: null };
  const unggahTerakhir = await qp1('SELECT created_at, diinput_oleh FROM pr_dokumen ORDER BY created_at DESC, id_pr DESC LIMIT 1');
  const j = await qp1('SELECT COUNT(DISTINCT d.id_pr) AS a, COUNT(b.id_item) AS b FROM pr_dokumen d LEFT JOIN pr_barang b ON b.id_pr = d.id_pr WHERE EXTRACT(YEAR FROM d.tanggal) = ? AND EXTRACT(MONTH FROM d.tanggal) = ?', [+tahun, +bulan]);
  const jmlPrBulan = Number(j?.a || 0), jmlBrgBulan = Number(j?.b || 0);
  let { spanTgl, spanPr } = hitungSpan(baris);
  const jmlPr = Object.keys(spanPr).length, jmlKirim = jumlahJenis(baris, 'KIRIM'), jmlBeli = jumlahJenis(baris, 'BELI');

  // Ekspor Excel (format rekap Engineering)
  if (sp.get('export') === 'excel') {
    const labelJenis = jenis === 'KIRIM' ? 'KIRIM BARANG' : jenis === 'BELI' ? 'BELI BARANG' : 'KIRIM &amp; BELI BARANG';
    let x = `﻿<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"><style>
        td,th{font-family:Calibri,Arial;font-size:10pt;vertical-align:middle;padding:3px 5px}
        .isi td{border:1px solid #c7d0dc}
        th{font-weight:bold;text-align:center;background:#172033;color:#ffffff;border:1px solid #172033;border-bottom:2.5pt solid #f7d030}
        .c{text-align:center}.v{text-align:center;font-weight:bold;color:#172033}.txt{mso-number-format:"\\@"}
        .merek{font-size:16pt;font-weight:bold;color:#172033}.merek2{font-size:8pt;color:#172033;font-weight:bold}
        .pt{font-size:14pt;font-weight:bold;color:#172033;border-left:2.5pt solid #f7d030}
        .alamat{font-size:8pt;color:#4b5563;border-left:2.5pt solid #f7d030}
        .dk1{background:#172033;color:#ffffff;font-weight:bold;font-size:8.5pt;border:1px solid #172033}
        .dk2{color:#172033;font-size:8.5pt;border:1px solid #172033}
        .bar{background:#172033;color:#ffffff;font-size:13pt;font-weight:bold;border-bottom:3pt solid #f7d030}
        .bar2{background:#172033;color:#f7d030;font-size:10pt;font-weight:bold;text-align:right;border-bottom:3pt solid #f7d030}
        .ringkas{font-size:9pt;font-weight:bold;color:#172033;border-left:3pt solid #f7d030}
        .zebra td{background:#f1f4f9}
    </style></head><body><table>`;
    x += '<tr><td colspan="2" rowspan="2" class="merek">AXEL <span style="color:#f7d030">|</span> ROXBOND</td><td colspan="5" class="pt">PT. MAJUPERKASA INDONESIA</td><td colspan="2" class="dk1">No. Dok.</td><td colspan="2" class="dk2">FR-ENG-PS05-07</td></tr>';
    x += '<tr><td colspan="5" class="alamat">Jl. Raya Bentok Kampung, RT 001 RW 001, Kec. Bati-Bati, Kab. Tanah Laut, Kalimantan Selatan</td><td colspan="2" class="dk1">Tgl. Pembuatan</td><td colspan="2" class="dk2">18 Mei 2022</td></tr>';
    x += '<tr><td colspan="2" class="merek2">BATA RINGAN AAC · MORTAR INSTAN</td><td colspan="5" class="alamat">Divisi Engineering &amp; Sipil · Telp: 0851 0687 1555 / 0853 4886 5555</td><td colspan="2" class="dk1">Revisi</td><td colspan="2" class="dk2">0</td></tr>';
    x += '<tr><td colspan="7"></td><td colspan="2" class="dk1">Halaman</td><td colspan="2" class="dk2">1 dari 1</td></tr>';
    x += `<tr><td colspan="7" class="bar">DATA INPUT PERMINTAAN ${labelJenis} ENGINEERING</td><td colspan="4" class="bar2">BULAN ${arrBulan[bulan].toUpperCase()} ${tahun}</td></tr>`;
    x += `<tr><td colspan="11" class="ringkas">${jmlPr} DOKUMEN PR &nbsp;·&nbsp; KIRIM: ${jmlKirim} &nbsp;·&nbsp; BELI: ${jmlBeli} &nbsp;·&nbsp; ${baris.length} BARIS BARANG</td></tr>`;
    x += '<tr><th>Tanggal</th><th>Beli Barang</th><th>Kirim Barang</th><th>No</th><th>Nama Barang</th><th>Kode</th><th>Qty</th><th>Satuan</th><th>Proyek</th><th>No. Permintaan Barang</th><th>USER</th></tr>';
    let zebra = false, tglSeb = null, prSeb = null;
    for (const r of baris) {
      x += `<tr class="isi${zebra ? ' zebra' : ''}">`; zebra = !zebra;
      if (r.tanggal !== tglSeb) { const [y, m, d] = r.tanggal.split('-'); x += `<td class="c" rowspan="${spanTgl[r.tanggal]}">${d}/${m}/${y}</td>`; tglSeb = r.tanggal; }
      const baru = r.id_pr !== prSeb;
      if (baru) { const rs = spanPr[r.id_pr]; x += `<td class="v" rowspan="${rs}">${r.jenis === 'BELI' ? 'V' : ''}</td><td class="v" rowspan="${rs}">${r.jenis === 'KIRIM' ? 'V' : ''}</td>`; }
      x += `<td class="c">${parseInt(r.urut, 10)}</td><td>${h(r.nama_barang)}</td><td class="c txt">${h(r.kode_barang)}</td><td class="c">${parseFloat(r.qty)}</td><td class="c">${h(r.satuan)}</td><td>${h(r.proyek)}</td>`;
      if (baru) { x += `<td class="c txt" rowspan="${spanPr[r.id_pr]}">${h(r.no_pr)}</td>`; prSeb = r.id_pr; }
      x += `<td>${h(r.user_peminta)}</td></tr>`;
    }
    x += '</table></body></html>';
    return new Response(x, { headers: { 'Content-Type': 'application/vnd.ms-excel; charset=utf-8', 'Content-Disposition': `attachment; filename=Permintaan_Kirim_Beli_Barang_Engineering_${arrBulan[bulan]}_${tahun}.xls` } });
  }

  // Halaman: 25 dokumen PR per halaman
  const totalBaris = baris.length, perHal = 25;
  const daftarIdPr = Object.keys(spanPr).map(Number);
  const urutanPr = [...new Set(baris.map((r) => r.id_pr))];
  const jmlHal = Math.max(1, Math.ceil(urutanPr.length / perHal));
  let halKe = Math.max(1, parseInt(sp.get('hal') || 1, 10) || 1); if (halKe > jmlHal) halKe = jmlHal;
  const tampil = new Set(urutanPr.slice((halKe - 1) * perHal, halKe * perHal));
  baris = baris.filter((r) => tampil.has(r.id_pr));
  ({ spanTgl, spanPr } = hitungSpan(baris));
  const qsHal = qsFilter;
  const msg = sp.get('msg') || '';
  const pesan = { hapus: 'Dokumen PR beserta barangnya berhasil dihapus.', ubah: 'Data barang berhasil diperbarui.', gagal_ketik: 'Penghapusan dibatalkan: nama bulan yang diketik tidak sesuai.',
    hapus_bulan: `Seluruh rekap bulan ${arrBulan[bulan]} ${tahun} (${parseInt(sp.get('n') || 0, 10)} PR) berhasil dihapus. Silakan unggah ulang PDF bulan tersebut bila diperlukan.` }[msg] || '';

  const html = await tplPermintaan({ sesi, sidebarHtml: () => sidebarLengkap(req), mode, tabelAda: true, pesan, infoBulan, unggahTerakhir, arrBulan, bulan, tahun, jenis, cari, qsFilter,
    jmlPrBulan, jmlBrgBulan, jmlPr, jmlKirim, jmlBeli, totalBaris, baris, spanTgl, spanPr, jmlHal, halKe, qsHal, fQty, daftarIdPr });
  return htmlRes(selesaikan(html, sesi));
}
