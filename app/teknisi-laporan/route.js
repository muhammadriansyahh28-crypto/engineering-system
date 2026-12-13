// LAPORAN PEKERJAAN WORKSHOP untuk Teknisi / Kasie (HP): sama dengan tabel di admin, tetapi HANYA LIHAT.
// Tidak ada tombol ubah / hapus. Perubahan pekerjaan dilakukan lewat "Pekerjaan Lanjutan" dan tercatat di Riwayat.
import { htmlRes, alihkan, BULAN_NAMA } from '@/lib/php';
import { sesiTeknisi } from '@/lib/ws-teknisi';
import { tkHead, tkNav, tkBar, tkE, tkDmy } from '@/lib/teknisi-ui';
import { ambilWorkshopBulan } from '@/lib/workshop';
import { sekarangWita } from '@/lib/format';

export const dynamic = 'force-dynamic';
export async function GET(req) {
  const u = await sesiTeknisi();
  if (!u) return alihkan(req, '/login');
  const sp = new URL(req.url).searchParams, now = sekarangWita();
  const blnIni = String(now.bulan).padStart(2, '0');
  const bln = BULAN_NAMA[sp.get('bulan') ?? ''] ? sp.get('bulan') : blnIni;
  let thn = parseInt(sp.get('tahun') || now.tahun, 10); if (!(thn >= 2024 && thn <= 2100)) thn = now.tahun;
  const data = await ambilWorkshopBulan(bln, thn);

  let jam = 0; const statusKode = {};
  for (const r of data) {
    jam += +r.waktu_progres || 0;
    const k = String(r.kode_pekerjaan ?? '').trim().toUpperCase() || 'ITEM_' + r.id_workshop;
    statusKode[k] = +r.target_jam > 0 && +r.akumulasi_jam >= +r.target_jam ? 'Selesai' : 'Proses';
  }
  const nKode = Object.keys(statusKode).length, nSelesai = Object.values(statusKode).filter((x) => x === 'Selesai').length;

  const baris = data.map((r, i) => {
    const st = String(r.status_pekerjaan ?? '').trim().toLowerCase(), target = +r.target_jam || 0, akum = +r.akumulasi_jam || 0;
    const selesai = target > 0 && akum >= target;
    return `<tr>
      <td class="c">${i + 1}</td><td class="c">${tkDmy(r.tanggal)}</td>
      <td class="c p">${st === 'baru' ? 'P' : ''}</td><td class="c p">${st === 'lanjutan' ? 'P' : ''}</td>
      <td class="jn">[${tkE(r.kode_pekerjaan)}] ${tkE(r.jenis_pekerjaan)}</td>
      <td class="c">${target}</td><td class="c">${+r.waktu_progres || 0}</td><td class="c p">${akum}</td><td class="c">${akum > target ? '+' + (akum - target) : '-'}</td>
      <td class="ur">${tkE(r.uraian_pekerjaan)}</td>
      <td class="c"><span class="tag ${selesai ? '' : 'y'}">${selesai ? 'Selesai' : 'Proses'}</span></td>
      <td class="c">${tkE(r.teknisi || '-')}</td></tr>`;
  }).join('');

  const html = tkHead('Laporan Pekerjaan Workshop') + `<style>
.tw{overflow:auto;border:1px solid var(--cardb);border-radius:14px;background:var(--card);box-shadow:var(--sh);-webkit-overflow-scrolling:touch;max-height:68vh}
table.lap{border-collapse:separate;border-spacing:0;min-width:900px;width:100%;font-size:13px}
table.lap th{position:sticky;top:0;z-index:2;background:#FFF4C2;color:#7a5c00;font-weight:800;padding:9px 8px;border-bottom:2px solid #FFC800;border-right:1px solid #f4e7ad;text-align:center;line-height:1.2}
table.lap th.sub{top:36px}
table.lap td{padding:9px 8px;border-bottom:1px solid #f4edc8;border-right:1px solid #faf3d3;vertical-align:middle}
table.lap tr:nth-child(even) td{background:#fffcf0}
table.lap td.c{text-align:center;white-space:nowrap;color:var(--mut)}table.lap td.p{font-weight:800;color:var(--txt)}
table.lap td.jn{font-weight:800;min-width:210px}table.lap td.ur{color:var(--mut);min-width:200px}
</style>
<div class="tk-isi">
  ${tkBar('Laporan Pekerjaan Workshop', 'CATATAN PEKERJAAN WORKSHOP - BULAN ' + BULAN_NAMA[bln].toUpperCase() + ' ' + thn, nKode + ' pekerjaan · ' + jam + ' jam', '/teknisi-beranda')}
  <form method="get" class="dua" style="margin-bottom:8px">
    <select name="bulan" onchange="this.form.submit()">${Object.entries(BULAN_NAMA).map(([k, n]) => `<option value="${k}" ${k === bln ? 'selected' : ''}>${n}</option>`).join('')}</select>
    <select name="tahun" onchange="this.form.submit()">${Array.from({ length: now.tahun - 2023 }, (_, i) => now.tahun - i).map((y) => `<option ${y === thn ? 'selected' : ''}>${y}</option>`).join('')}</select>
  </form>
  <div class="dua" style="margin-bottom:10px">
    <div class="card" style="text-align:center;margin:0"><div class="angka">${nSelesai}</div><div class="mut">Selesai</div></div>
    <div class="card" style="text-align:center;margin:0"><div class="angka">${nKode - nSelesai}</div><div class="mut">Proses</div></div>
    <div class="card" style="text-align:center;margin:0"><div class="angka">${jam}</div><div class="mut">Total jam</div></div>
  </div>
  <div class="mut" style="margin-bottom:8px"><i class="fa-solid fa-eye"></i> Hanya untuk dilihat. Geser tabel ke kanan untuk kolom lainnya. Untuk menambah jam gunakan <b>Pekerjaan Lanjutan</b>; perubahan tercatat di <a href="/teknisi-riwayat" style="color:var(--acc);font-weight:700">Riwayat</a>.</div>
  <div class="tw"><table class="lap">
    <thead><tr><th rowspan="2">No.</th><th rowspan="2">Hari / Tanggal</th><th colspan="2">Status</th><th rowspan="2">Jenis Pekerjaan</th><th rowspan="2">Target (Jam)</th><th colspan="3">Progres</th><th rowspan="2">Uraian Pengerjaan</th><th rowspan="2">Keterangan</th><th rowspan="2">Teknisi</th></tr>
    <tr><th class="sub">Baru</th><th class="sub">Lanjutan</th><th class="sub">Waktu (Jam)</th><th class="sub">Akumulasi</th><th class="sub">Selisih</th></tr></thead>
    <tbody>${baris || '<tr><td colspan="12" class="c" style="padding:22px">Belum ada catatan pekerjaan pada bulan ini.</td></tr>'}</tbody>
  </table></div>
</div>
` + tkNav('laporan');
  return htmlRes(html);
}
