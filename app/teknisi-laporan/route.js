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
    const [y, m, d] = String(r.tanggal).split('-');
    return `<tr>
      <td class="c">${d}/${m}<br><span class="th">${y}</span></td>
      <td class="jn"><b>[${tkE(r.kode_pekerjaan)}] ${tkE(r.jenis_pekerjaan)}</b></td>
      <td class="c"><span class="ket ${selesai ? 's' : 'y'}">${selesai ? 'Selesai' : 'Proses'}</span><br><button type="button" class="dtl" onclick="var x=document.getElementById('dt${i}');x.style.display=x.style.display==='table-row'?'none':'table-row'">Lihat detail</button></td></tr>
      <tr id="dt${i}" style="display:none"><td colspan="3" class="dd">
        ${r.uraian_pekerjaan ? `<div><span>Uraian</span> ${tkE(r.uraian_pekerjaan)}</div>` : ''}
        ${r.teknisi && r.teknisi !== '-' ? `<div><span>Teknisi</span> ${tkE(r.teknisi)}</div>` : ''}
        <div><span>Status</span> ${st === 'baru' ? 'Baru' : 'Lanjutan'}</div>
        <div><span>Target</span> ${target} jam</div><div><span>Jam pekerjaan</span> <b>${+r.waktu_progres || 0} jam</b></div>
        <div><span>Akumulasi</span> ${akum} jam</div><div><span>Selisih</span> ${akum > target ? '+' + (akum - target) + ' jam' : '-'}</div>
      </td></tr>`;
  }).join('');

  const html = tkHead('Laporan Pekerjaan Workshop') + `<style>
.tw{border:1px solid var(--cardb);border-radius:12px;background:var(--card);box-shadow:var(--sh);overflow:hidden}
table.lap{border-collapse:collapse;table-layout:fixed;width:100%;font-size:11px;line-height:1.25}
table.lap th{background:#FFF4C2;color:#7a5c00;font-weight:800;padding:6px 2px;border-bottom:2px solid #FFC800;text-align:center;font-size:10px;line-height:1.15}
table.lap td{padding:6px 3px;border-bottom:1px solid #f1e8bd;vertical-align:middle;word-wrap:break-word;overflow-wrap:anywhere}
table.lap tr:nth-child(even) td{background:#fffcf0}
table.lap td.c{text-align:center;color:var(--mut)}table.lap td.p{font-weight:800;color:var(--txt)}
table.lap td.jn{padding-left:5px}table.lap td.jn b{font-size:11.5px;color:var(--txt)}
.ur{color:var(--mut);font-size:10.5px;margin-top:2px}.tk2{color:#9a7400;font-size:10px;font-weight:700;margin-top:1px}.th{font-size:9px;color:#9ca3af}
.bb{background:#FFC800;color:#111;border-radius:6px;padding:2px 4px;font-weight:800;font-size:9.5px;display:inline-block}.bl2{background:#e5e7eb;color:#374151;border-radius:6px;padding:2px 4px;font-weight:800;font-size:9.5px;display:inline-block}
.ket{border-radius:6px;padding:2px 3px;font-weight:800;font-size:9.5px;display:inline-block}.ket.s{background:#d1fae5;color:#047857}.ket.y{background:#FFF1B8;color:#8A6800}
.dtl{margin-top:4px;border:1px solid #FFC800;background:#fff;color:#7a5c00;border-radius:6px;padding:3px 6px;font-size:10px;font-weight:800}
td.dd{background:#fffcf0!important;font-size:11.5px;text-align:left;color:var(--txt)}td.dd div{padding:2px 0}td.dd span{display:inline-block;min-width:92px;color:var(--mut)}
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
  <div class="tw"><table class="lap">
    <colgroup><col style="width:16%"><col><col style="width:27%"></colgroup>
    <thead><tr><th>Tanggal</th><th>Jenis Pekerjaan</th><th>Ket.</th></tr></thead>
    <tbody>${baris || '<tr><td colspan="3" class="c" style="padding:22px">Belum ada catatan pekerjaan pada bulan ini.</td></tr>'}</tbody>
  </table></div>
</div>
` + tkNav('laporan');
  return htmlRes(html);
}
