// RIWAYAT PEKERJAAN (HP teknisi) — terjemahan teknisi-riwayat.php v17: satu kartu per kode
import { qp } from '@/lib/db';
import { htmlRes, alihkan, js, BULAN_NAMA } from '@/lib/php';
import { sesiTeknisi } from '@/lib/ws-teknisi';
import { tkHead, tkNav, tkBar, tkE, tkDmy, tkModalHapus, BATAS_EDIT_TEKNISI_JAM } from '@/lib/teknisi-ui';
import { sekarangWita } from '@/lib/format';

export const dynamic = 'force-dynamic';
export async function GET(req) {
  const u = await sesiTeknisi();
  if (!u) return alihkan(req, '/login');
  const idK = Number(u.id_karyawan), sp = new URL(req.url).searchParams, now = sekarangWita();
  const blnIni = String(now.bulan).padStart(2, '0');
  const bln = BULAN_NAMA[sp.get('bulan') ?? ''] ? sp.get('bulan') : blnIni;
  let thn = parseInt(sp.get('tahun') || now.tahun, 10); if (!(thn >= 2024 && thn <= 2100)) thn = now.tahun;
  const bulanIni = bln === blnIni && thn === now.tahun;
  // Satu kartu per kode: baris terakhir (jenis, target, akumulasi, status) + jumlah hari & jam
  const pekerjaan = await qp(`SELECT * FROM (SELECT DISTINCT ON (kode_pekerjaan) *, tanggal::text AS tgl,
        (SELECT COUNT(DISTINCT x.tanggal) FROM laporan_workshop x WHERE x.kode_pekerjaan = w.kode_pekerjaan AND x.id_pembuat = w.id_pembuat AND EXTRACT(MONTH FROM x.tanggal) = ? AND EXTRACT(YEAR FROM x.tanggal) = ?) AS hari,
        (SELECT COALESCE(SUM(x.waktu_progres),0) FROM laporan_workshop x WHERE x.kode_pekerjaan = w.kode_pekerjaan AND x.id_pembuat = w.id_pembuat AND EXTRACT(MONTH FROM x.tanggal) = ? AND EXTRACT(YEAR FROM x.tanggal) = ?) AS jam,
        (SELECT MIN(x.dibuat_pada) > (LOCALTIMESTAMP - INTERVAL '${BATAS_EDIT_TEKNISI_JAM} hours') FROM laporan_workshop x WHERE x.kode_pekerjaan = w.kode_pekerjaan AND x.id_pembuat = w.id_pembuat AND EXTRACT(MONTH FROM x.tanggal) = ? AND EXTRACT(YEAR FROM x.tanggal) = ?) AS bisa_hapus
      FROM laporan_workshop w WHERE EXTRACT(MONTH FROM tanggal) = ? AND EXTRACT(YEAR FROM tanggal) = ? AND kode_pekerjaan <> '' AND id_pembuat = ?
      ORDER BY kode_pekerjaan, tanggal DESC, id_workshop DESC) t`, [+bln, thn, +bln, thn, +bln, thn, +bln, thn, idK]);
  pekerjaan.sort((a, b) => { const sa = a.keterangan === 'Selesai', sb = b.keterangan === 'Selesai'; return sa === sb ? String(a.kode_pekerjaan).localeCompare(String(b.kode_pekerjaan), undefined, { numeric: true, sensitivity: 'base' }) : sa ? 1 : -1; });
  const jamTotal = pekerjaan.reduce((s, r) => s + (+r.jam || 0), 0);
  const kartu = pekerjaan.map((r) => {
    const sel = r.keterangan === 'Selesai', url = `/teknisi-kode?kode=${encodeURIComponent(r.kode_pekerjaan)}&bulan=${bln}&tahun=${thn}`;
    return `<div class="card" style="padding:0;overflow:hidden">
    <a href="${tkE(url)}" style="display:block;padding:14px;text-decoration:none;color:var(--txt)">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><b style="font-size:17px">[${tkE(r.kode_pekerjaan)}] ${tkE(r.jenis_pekerjaan)}</b><span class="tag ${sel ? '' : 'y'}">${sel ? 'Selesai' : 'Proses'}</span></div>
      <div class="mut" style="margin-top:6px">${+r.akumulasi_jam || 0} / ${+r.target_jam || 0} jam · ${+r.hari || 0} hari kerja · terakhir ${tkDmy(r.tgl)}</div>
      <div style="color:var(--acc);font-weight:700;font-size:14px;margin-top:8px">Lihat detail <i class="fa-solid fa-chevron-right"></i></div>
    </a>
    ${r.bisa_hapus ? `<div style="padding:0 14px 14px"><button type="button" class="btn" style="background:#fee2e2;color:#b91c1c;padding:12px;font-size:14px" onclick='mintaHapus(${tkE(js(r.kode_pekerjaan))}, ${tkE(js(r.jenis_pekerjaan))}, ${tkE(js(bln))}, ${thn}, ${+r.hari || 0}, ${+r.jam || 0})'><i class="fa-solid fa-trash-can"></i> Hapus pekerjaan</button></div>` : ''}
    ${bulanIni && !sel ? `<div style="padding:0 14px 14px"><a class="btn" href="/teknisi-lanjutan?kode=${encodeURIComponent(r.kode_pekerjaan)}" style="background:linear-gradient(135deg,#1f2937,#374151);padding:15px;font-size:16px"><i class="fa-solid fa-play"></i> Lanjutan</a></div>` : ''}
  </div>`;
  }).join('');
  const html = tkHead('Riwayat Pekerjaan') + `<div class="tk-isi">
  ${tkBar('Riwayat Pekerjaan', BULAN_NAMA[bln] + ' ' + thn, pekerjaan.length + ' pekerjaan · ' + jamTotal + ' jam', '/teknisi-beranda')}
  <form method="get" class="dua" style="margin-bottom:8px">
    <select name="bulan" onchange="this.form.submit()">${Object.entries(BULAN_NAMA).map(([k, n]) => `<option value="${k}" ${k === bln ? 'selected' : ''}>${n}</option>`).join('')}</select>
    <select name="tahun" onchange="this.form.submit()">${Array.from({ length: now.tahun - 2023 }, (_, i) => now.tahun - i).map((y) => `<option ${y === thn ? 'selected' : ''}>${y}</option>`).join('')}</select>
  </form>
  <div class="mut" style="margin-bottom:10px">Ketuk satu pekerjaan, lalu pakai tombol <b>Ubah</b> pada hari yang salah untuk mengoreksi (jam, target, uraian, tanggal). Setiap koreksi tercatat.</div>
  ${pekerjaan.length ? '' : '<div class="card mut">Tidak ada pekerjaan pada bulan ini.</div>'}
  ${kartu}
</div>
` + tkModalHapus('/teknisi-riwayat') + tkNav('riwayat');
  return htmlRes(html);
}
