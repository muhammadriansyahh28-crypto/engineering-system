// DETAIL SATU PEKERJAAN (HP teknisi) — terjemahan teknisi-kode.php v17: rekam jejak per hari
import { qp, qpNilai } from '@/lib/db';
import { htmlRes, alihkan, js } from '@/lib/php';
import { sesiTeknisi } from '@/lib/ws-teknisi';
import { tkHead, tkNav, tkBar, tkE, tkTglPanjang, tkModalHapus, tambahHariIso, BATAS_EDIT_TEKNISI_JAM } from '@/lib/teknisi-ui';
import { sekarangWita } from '@/lib/format';

export const dynamic = 'force-dynamic';
export async function GET(req) {
  const u = await sesiTeknisi();
  if (!u) return alihkan(req, '/login');
  const idK = Number(u.id_karyawan), sp = new URL(req.url).searchParams, now = sekarangWita();
  const kode = String(sp.get('kode') ?? '').trim().toUpperCase();
  const bln = /^(0[1-9]|1[0-2])$/.test(sp.get('bulan') ?? '') ? sp.get('bulan') : String(now.bulan).padStart(2, '0');
  let thn = parseInt(sp.get('tahun') || now.tahun, 10); if (!(thn >= 2024 && thn <= 2100)) thn = now.tahun;
  const rows = await qp(`SELECT *, tanggal::text AS tgl, (dibuat_pada IS NOT NULL AND dibuat_pada > (LOCALTIMESTAMP - INTERVAL '${BATAS_EDIT_TEKNISI_JAM} hours')) AS bisa_edit
      FROM laporan_workshop WHERE kode_pekerjaan = ? AND EXTRACT(MONTH FROM tanggal) = ? AND EXTRACT(YEAR FROM tanggal) = ? AND id_pembuat = ? ORDER BY tanggal ASC, id_workshop ASC`, [kode, +bln, thn, idK]);
  if (!rows.length) return alihkan(req, '/teknisi-riwayat');
  const last = rows[rows.length - 1], sel = last.keterangan === 'Selesai';
  const akum = +last.akumulasi_jam || 0, target = +last.target_jam || 0, pr = target > 0 ? Math.min(100, Math.round((akum * 100) / target)) : 0;
  const bulanIni = bln === String(now.bulan).padStart(2, '0') && thn === now.tahun;
  const bisaHapus = !!rows[0].dibuat_pada && !!rows[0].bisa_edit;
  const tglSelesai = rows.find((r) => r.keterangan === 'Selesai')?.tgl;
  const catatan = await qp(`SELECT aksi, target_lama, TO_CHAR(dibuat_pada, 'DD/MM HH24:MI') AS waktu FROM log_ketukan_workshop
      WHERE kode_pekerjaan = ? AND id_pembuat = ? AND aksi IN ('selesai','target') AND dibatalkan = 0 AND tanggal >= ? ORDER BY id_log ASC`, [kode, idK, `${thn}-${bln}-01`]);
  let ubahLog = [];
  try { ubahLog = await qp(`SELECT id_workshop, perubahan, TO_CHAR(waktu, 'DD/MM HH24:MI') AS waktu FROM ubah_workshop_log WHERE id_workshop = ANY(?) ORDER BY id DESC`, [rows.map((r) => +r.id_workshop)]); } catch (e) { /* tabel dibuat saat edit pertama */ }
  const kembali = `/teknisi-riwayat?bulan=${bln}&tahun=${thn}`;

  let no = 0;
  const jejak = rows.map((r) => {
    no++; const rs = r.keterangan === 'Selesai', a = +r.akumulasi_jam || 0, t = +r.target_jam || 0;
    return `<div class="ev"><div class="dot ${rs ? 's' : no === 1 ? 'b' : ''}"></div>
    <div class="card" style="padding:13px;margin:0;${rs ? 'border-color:#10b981' : ''}">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px"><span class="tag ${rs ? '' : 'y'}" style="${no === 1 && !rs ? 'background:#FFF4C2;color:#8A6800' : ''}">${no === 1 ? 'Pekerjaan Baru' : 'Lanjutan ke-' + (no - 1)}</span>
        <span style="display:inline-block;border-radius:99px;padding:3px 12px;font-size:14px;font-weight:800;background:var(--ikbg);color:var(--ikt)">${+r.waktu_progres || 0} jam</span></div>
      <b style="font-size:16px">${tkE(tkTglPanjang(r.tgl))}</b>
      <div class="mut" style="margin:4px 0">Total ${a > t ? `<b style="color:#dc2626">${a} jam (lebih ${a - t})</b>` : `${a} jam`} · <span class="${rs ? 'st-s' : 'st-p'}">${rs ? 'SELESAI ✓' : 'PROSES'}</span></div>
      <div style="font-size:15px;line-height:1.4">${tkE(r.uraian_pekerjaan)}</div>
      ${r.teknisi ? `<div class="mut" style="margin-top:6px"><i class="fa-solid fa-user"></i> ${tkE(r.teknisi)}</div>` : ''}
      ${ubahLog.filter((l) => +l.id_workshop === +r.id_workshop).slice(0, 3).map((l) => `<div style="margin-top:6px;font-size:12px;color:#b45309;background:#FFF7E0;border-radius:8px;padding:5px 8px"><i class="fa-solid fa-pen"></i> Diubah ${tkE(l.waktu)} · ${tkE(l.perubahan)}</div>`).join('')}
      ${true ? `<div style="margin-top:8px"><a class="edit" style="float:none;font-size:14px" href="/teknisi-workshop?id=${+r.id_workshop}"><i class="fa-solid fa-pen"></i> Ubah</a></div>` : ''}
    </div></div>`;
  }).join('');
  let berikut = '';
  if (!sel) {
    let besok = tambahHariIso(last.tgl, 1); if (besok <= now.tanggal) besok = tambahHariIso(now.tanggal, 1);
    berikut = `<div class="ev"><div class="dot" style="background:var(--bg);box-shadow:0 0 0 2px #B38600;border-color:var(--bg)"></div>
    <div class="card" style="padding:13px;margin:0;border:2px dashed #B38600;background:var(--ikbg)">
      <span class="tag" style="background:#B38600;color:#fff">Berikutnya · Lanjutan ke-${no}</span>
      <div style="font-size:16px;font-weight:800;margin:8px 0 4px">${tkE(tkTglPanjang(besok))}</div>
      <div class="mut">Belum selesai (sisa ${Math.max(0, target - akum)} jam). Otomatis tersedia di <b>Pekerjaan Lanjutan</b>.</div></div></div>`;
  }
  const lain = catatan.length ? `<div class="judul-kecil">CATATAN LAIN</div><div class="card" style="padding:6px 13px">${catatan.map((c) => `<div style="padding:8px 0;border-bottom:1px dashed var(--cardb);font-size:14px"><b>${c.aksi === 'selesai'
    ? 'Ditutup Selesai' + (c.target_lama && +c.target_lama !== akum ? ` (target ${+c.target_lama} → ${akum} jam)` : '') : 'Target diubah dari ' + (+c.target_lama || 0) + ' jam'}</b> <span class="mut">· ${tkE(c.waktu)}</span></div>`).join('')}</div>` : '';

  const html = tkHead('Detail ' + kode) + `<style>
.tl{position:relative;margin:4px 0 14px 14px;padding-left:24px;border-left:4px solid var(--cardb)}
.ev{position:relative;margin-bottom:12px}
.dot{position:absolute;left:-38px;top:16px;width:20px;height:20px;border-radius:50%;background:#FFC800;border:4px solid var(--bg);box-shadow:0 0 0 2px #FFC800}
.dot.s{background:#10b981;box-shadow:0 0 0 2px #10b981}.dot.b{background:#B38600;box-shadow:0 0 0 2px #B38600}
.st-p{font-weight:800;color:#b45309}.st-s{font-weight:800;color:#047857}
</style>
<div class="tk-isi">
  ${tkBar('[' + kode + '] ' + last.jenis_pekerjaan, rows.length + ' hari kerja · target ' + target + ' jam', sel ? 'Selesai' : 'Proses', kembali)}
  <div class="card" style="padding:14px;${sel ? 'border:2px solid #10b981;background:var(--okbg)' : ''}">
    <div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:26px;color:${akum > target ? '#dc2626' : sel ? '#047857' : 'var(--acc)'}">${akum} <span style="font-size:15px">${sel ? 'jam' : '/ ' + target + ' jam'}</span></b><span class="tag ${sel ? '' : 'y'}">${sel ? 'SELESAI' : 'PROSES'}</span></div>
    <div style="height:12px;border-radius:99px;background:var(--ring);overflow:hidden;margin-top:10px"><i style="display:block;height:100%;width:${pr}%;border-radius:99px;background:${sel ? '#10b981' : 'linear-gradient(90deg,#FFC800,#FFD84D)'}"></i></div>
    <div class="mut" style="margin-top:6px">${sel ? 'Ditutup Selesai pada ' + tkE(tkTglPanjang(tglSelesai)) : 'Sisa ' + Math.max(0, target - akum) + ' jam'}</div>
  </div>
  <div class="judul-kecil">REKAM JEJAK PER HARI</div>
  <div class="tl">${jejak}${berikut}</div>
  ${lain}
  ${bulanIni ? `<a class="btn" href="/teknisi-lanjutan?kode=${encodeURIComponent(kode)}" style="padding:17px;font-size:17px;background:linear-gradient(135deg,#1f2937,#374151)"><i class="fa-solid fa-play"></i> ${sel ? 'Tambah jam lanjutan (melebihi target)' : 'Lanjutan'}</a>` : ''}
  ${bisaHapus ? `<button type="button" class="btn" style="background:#fee2e2;color:#b91c1c;margin-top:10px;padding:14px;font-size:15px" onclick='mintaHapus(${tkE(js(kode))}, ${tkE(js(last.jenis_pekerjaan))}, ${tkE(js(bln))}, ${thn}, ${rows.length}, ${akum})'><i class="fa-solid fa-trash-can"></i> Hapus pekerjaan ini</button>` : ''}
  <a class="btn abu" href="${kembali}" style="margin-top:10px"><i class="fa-solid fa-arrow-left"></i> Kembali</a>
</div>
` + tkModalHapus(kembali) + tkNav('riwayat');
  return htmlRes(html);
}
