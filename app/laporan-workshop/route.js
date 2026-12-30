// LAPORAN PEKERJAAN WORKSHOP (terjemahan laporan-workshop.php)
import { qp } from '@/lib/db';
import { bacaPost, htmlRes, alihkan, jsonRes, h, BULAN_KAPITAL } from '@/lib/php';
import { sidebarLengkap, selesaikan } from '@/lib/kerangka';
import { sesiAdmin, arsipHapus } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { sekarangWita } from '@/lib/format';
import { ambilWorkshopBulan, sinkronisasiBulanWorkshop, pekerjaanAktif, simpanWorkshop, jenisSaranWorkshop } from '@/lib/workshop';
import { bacaPesanWorkshop } from '@/lib/workshop-teks';
import { tplLapWorkshop } from '@/lib/hal/tpl-lap-workshop';

export const dynamic = 'force-dynamic';
export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }
const MODUL = { modul: 'Workshop', halaman: 'laporan-workshop' };

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const sp = new URL(req.url).searchParams, now = sekarangWita();
  if (sp.has('get_aktif')) return jsonRes(await pekerjaanAktif(sp.get('tanggal') || now.tanggal));
  const post = isPost ? (await bacaPost(req)).post : {};
  if (isPost && (post.aksi === 'tempel_pratinjau' || post.aksi === 'tempel_simpan')) {
    const hs = bacaPesanWorkshop(post.pesan);
    for (const it of hs.items) {
      it.ada = hs.tanggal ? !!(await qp('SELECT 1 FROM laporan_workshop WHERE tanggal = ? AND UPPER(kode_pekerjaan) = ? LIMIT 1', [hs.tanggal, it.kode]))[0] : false;
    }
    if (post.aksi === 'tempel_pratinjau') return jsonRes({ ok: true, ...hs });
    const teknisi = String(post.teknisi ?? '').trim();
    if (!teknisi) return jsonRes({ ok: false, pesan: 'Isi nama teknisi dulu.' });
    if (!hs.tanggal) return jsonRes({ ok: false, pesan: hs.catatan[0] || 'Tanggal tidak terbaca.' });
    let n = 0, lewat = 0, bulan2 = '', tahun2 = '';
    for (const it of hs.items) {
      if (it.ada || it.masalah.length) { lewat++; continue; }
      const sv = await simpanWorkshop({ tanggal: hs.tanggal, status_pekerjaan: it.status, kode_pekerjaan: it.kode, jenis_pekerjaan: it.jenis, target_jam: it.target, waktu_progres: it.waktu, uraian_pekerjaan: it.uraian, teknisi });
      await catatLog(sesi, { aksi: 'TAMBAH', keterangan: `Input workshop (tempel pesan) [${it.kode}] ${it.jenis}`, idData: sv.id, ...MODUL });
      n++; bulan2 = sv.bulan; tahun2 = sv.tahun;
    }
    return jsonRes({ ok: true, tersimpan: n, dilewati: lewat, bulan: bulan2, tahun: tahun2 });
  }
  if (isPost && post.kode_pekerjaan !== undefined) {
    const r = await simpanWorkshop(post);
    await catatLog(sesi, { aksi: 'TAMBAH', keterangan: `Input workshop [${String(post.kode_pekerjaan).trim().toUpperCase()}] ${post.jenis_pekerjaan ?? ''}`, idData: r.id, ...MODUL });
    return alihkan(req, `/laporan-workshop?bulan=${r.bulan}&tahun=${r.tahun}&msg=tersimpan${post.lanjut !== undefined ? '&buka=1' : ''}`);
  }
  const bulan = sp.has('bulan') ? String(sp.get('bulan')).padStart(2, '0') : String(now.bulan).padStart(2, '0');
  const tahun = sp.has('tahun') ? String(sp.get('tahun')) : String(now.tahun);
  if (isPost && sp.get('hapus') && sp.get('id') && post.konfirmasi_hapus) {
    const id = parseInt(sp.get('id'), 10) || 0;
    await arsipHapus(sesi, 'laporan_workshop', 'id_workshop', id);
    await qp('DELETE FROM laporan_workshop WHERE id_workshop = ?', [id]);
    await sinkronisasiBulanWorkshop(bulan, tahun);
    await catatLog(sesi, { aksi: 'HAPUS', keterangan: 'Hapus catatan workshop', idData: id, ...MODUL });
    return alihkan(req, `/laporan-workshop?bulan=${bulan}&tahun=${tahun}&msg=dihapus`);
  }
  await sinkronisasiBulanWorkshop(bulan, tahun);
  const laporan = await ambilWorkshopBulan(bulan, tahun);
  const namaBulanAktif = BULAN_KAPITAL[bulan] ?? 'BULAN';

  if (sp.get('export') === 'excel') {
    let x = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">'
      + '<head><meta charset="utf-8"><style>table { border-collapse: collapse; width: 100%; font-family: Arial, sans-serif; font-size: 9pt; }th, td { border: 1px solid #000; padding: 5px; vertical-align: middle; }.center { text-align: center; }.bold { font-weight: bold; }</style></head><body><table>'
      + '<tr style="height:45px;"><td colspan="2" class="center bold">PT. MAJUPERKASA INDONESIA</td><td colspan="10" class="center bold" style="font-size:12pt;">CATATAN PEKERJAAN WORKSHOP</td></tr>'
      + `<tr><td colspan="12" class="center bold" style="background:#F2F2F2;">CATATAN PEKERJAAN WORKSHOP - BULAN ${namaBulanAktif} ${tahun}</td></tr>`
      + '<tr style="background:#B38600; color:#fff;" class="center bold"><th rowspan="2">No.</th><th rowspan="2">Hari / Tanggal</th><th colspan="2">Status</th><th rowspan="2">Jenis Pekerjaan</th><th rowspan="2">Target (Jam)</th><th colspan="3">Progres</th><th rowspan="2">Uraian Pengerjaan</th><th rowspan="2">Keterangan</th><th rowspan="2">Teknisi</th></tr>'
      + '<tr style="background:#B38600; color:#fff;" class="center bold"><th>Baru</th><th>Lanjutan</th><th>Waktu (Jam)</th><th>Akumulasi</th><th>Selisih</th></tr>';
    let no = 1;
    for (const r of laporan) {
      const st = String(r.status_pekerjaan ?? '').trim().toLowerCase(), target = +r.target_jam || 0, akum = +r.akumulasi_jam || 0;
      x += `<tr><td class="center">${no++}</td><td class="center">${r.tanggal.split('-').reverse().join('/')}</td><td class="center bold">${st === 'baru' ? 'P' : ''}</td><td class="center bold">${st === 'lanjutan' ? 'P' : ''}</td>`
        + `<td class="bold">[${h(r.kode_pekerjaan)}] ${h(r.jenis_pekerjaan)}</td><td class="center">${target}</td><td class="center">${+r.waktu_progres || 0}</td><td class="center"${akum > target ? ' style="color:#dc2626;font-weight:bold"' : ''}>${akum}</td><td class="center"${akum > target ? ' style="color:#dc2626;font-weight:bold"' : ''}>${akum > target ? '+' + (akum - target) : '-'}</td>`
        + `<td>${h(r.uraian_pekerjaan)}</td><td class="center bold">${h(r.keterangan)}</td><td class="center">${h(r.teknisi ?? '')}</td></tr>`;
    }
    x += '</table></body></html>';
    return new Response(x, { headers: { 'Content-Type': 'application/vnd.ms-excel; charset=utf-8', 'Content-Disposition': `attachment; filename=Laporan_Workshop_${namaBulanAktif}_${tahun}.xls` } });
  }
  let totalJamWorkshop = 0; const statusPerKode = {};
  for (const r of laporan) {
    totalJamWorkshop += +r.waktu_progres || 0;
    let k = String(r.kode_pekerjaan ?? '').trim().toUpperCase(); if (!k) k = 'ITEM_' + r.id_workshop;
    statusPerKode[k] = +r.akumulasi_jam >= +r.target_jam && +r.target_jam > 0 ? 'Selesai' : 'Proses';
  }
  const st = Object.values(statusPerKode), totalSelesai = st.filter((s) => s === 'Selesai').length;
  const html = await tplLapWorkshop({ _GET: Object.fromEntries(sp), sesi, sidebarHtml: () => sidebarLengkap(req), arr_bulan: BULAN_KAPITAL, bulan, tahun, laporan, totalJamWorkshop, totalPekerjaan: st.length, totalSelesai,
    totalProses: st.length - totalSelesai, namaBulanAktif, galatInput: '', jenisSaran: await jenisSaranWorkshop() });
  return htmlRes(selesaikan(html, sesi));
}
