// BERANDA TEKNISI (HP) — terjemahan teknisi-beranda.php v17: dua tombol besar + daftar tersimpan hari ini
import { qp, qp1, qpNilai } from '@/lib/db';
import { htmlRes, alihkan } from '@/lib/php';
import { sesiTeknisi } from '@/lib/ws-teknisi';
import { tkHead, tkNav, tkE, tkTglPanjang, tkDmy, tkBannerIngat } from '@/lib/teknisi-ui';
import { pengingatPekerjaan, BATAS_HARI } from '@/lib/ingat-pekerjaan';
import { sekarangWita } from '@/lib/format';

export const dynamic = 'force-dynamic';
export async function GET(req) {
  const u = await sesiTeknisi();
  if (!u) return alihkan(req, '/login');
  const idK = Number(u.id_karyawan), now = sekarangWita();
  const s = await qp1('SELECT COUNT(DISTINCT kode_pekerjaan) AS n, COALESCE(SUM(waktu_progres),0) AS jam FROM laporan_workshop WHERE id_pembuat = ? AND dibuat_pada::date = CURRENT_DATE', [idK]);
  const tertunda = Number(await qpNilai(`SELECT COUNT(*) FROM (SELECT DISTINCT ON (kode_pekerjaan) keterangan FROM laporan_workshop
      WHERE EXTRACT(MONTH FROM tanggal) = EXTRACT(MONTH FROM CURRENT_DATE) AND EXTRACT(YEAR FROM tanggal) = EXTRACT(YEAR FROM CURRENT_DATE) AND kode_pekerjaan <> '' AND id_pembuat = ?
      ORDER BY kode_pekerjaan, tanggal DESC, id_workshop DESC) t WHERE keterangan <> 'Selesai'`, [idK]));
  const list = await qp(`SELECT kode_pekerjaan, jenis_pekerjaan, waktu_progres, keterangan, tanggal::text AS tgl FROM laporan_workshop
      WHERE id_pembuat = ? AND dibuat_pada::date = CURRENT_DATE ORDER BY id_workshop DESC`, [idK]);
  const ingat = await pengingatPekerjaan(idK, now.tanggal).catch(() => []);
  const kata = String(u.nama_lengkap).trim().split(/\s+/);
  const inisial = ((kata[0] || '').slice(0, 1) + (kata[1] ? kata[1].slice(0, 1) : '')).toUpperCase();
  const html = tkHead('Beranda') + `<style>
.btn-besar{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:165px;border-radius:28px;text-decoration:none;color:#1f2937;margin:0 0 14px;position:relative}
.btn-besar:active{transform:scale(.98)}
.btn-besar i{font-size:44px}.btn-besar b{font-size:30px;letter-spacing:1px;font-weight:800;text-align:center;line-height:1.1}.btn-besar small{font-size:15px;opacity:.95;font-weight:600}
.btn-besar.o{background:linear-gradient(135deg,#FFC800,#FFD84D);box-shadow:0 12px 30px var(--btnbayang)}
.btn-besar.b{color:#fff;background:linear-gradient(135deg,#1f2937,#374151);box-shadow:0 12px 30px rgba(31,41,55,.30)}
.btn-besar .bdg{position:absolute;top:12px;right:14px;background:#FFC800;color:#111;border-radius:99px;padding:3px 13px;font-size:16px;font-weight:800}
</style>
<div class="tk-isi">
  <div class="hero">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
      <div style="display:flex;align-items:center;gap:10px"><div class="av">${tkE(inisial)}</div><div><div class="mut">Selamat bekerja,</div><div class="hero-nama">${tkE(u.nama_lengkap)}</div></div></div>
      <a class="keluar" href="/logout" title="Keluar"><i class="fa-solid fa-right-from-bracket"></i></a>
    </div>
    <div style="position:absolute;left:18px;bottom:58px;right:18px"><span class="badge"><i class="fa-solid fa-helmet-safety" style="color:#9a7400"></i> ${tkE(u.jabatan || 'Teknisi')}</span>
      <div style="font-size:12px;margin-top:6px;color:#fff">${tkDmy(now.tanggal)} · PT. Majuperkasa Indonesia · Bata Ringan AXEL</div></div>
  </div>
  <div class="sheet">
    ${tkBannerIngat(ingat, BATAS_HARI)}
    <a class="btn-besar o" href="/teknisi-baru"><i class="fa-solid fa-circle-plus"></i><b>PEKERJAAN BARU</b><small>Kerjaan yang belum pernah dicatat</small></a>
    <a class="btn-besar b" href="/teknisi-lanjutan">${tertunda ? `<span class="bdg">${tertunda}</span>` : ''}<i class="fa-solid fa-play"></i><b>PEKERJAAN LANJUTAN</b><small>Meneruskan kerjaan sebelumnya</small></a>
    <div class="card" style="text-align:center;font-size:16px">Tersimpan hari ini: <b>${Number(s.n)} pekerjaan</b> · <b>${Number(s.jam)} jam</b></div>
    ${list.map((h) => `<div class="item"><div class="ic"><i class="fa-solid fa-${h.keterangan === 'Selesai' ? 'circle-check' : 'gears'}"></i></div><div style="flex:1;min-width:0"><b style="font-size:14px">[${tkE(h.kode_pekerjaan)}] ${tkE(h.jenis_pekerjaan)}</b><div class="mut">+${+h.waktu_progres || 0} jam${h.tgl !== now.tanggal ? ' · untuk ' + tkE(tkTglPanjang(h.tgl)) : ' hari ini'}</div></div><span class="tag ${h.keterangan === 'Selesai' ? '' : 'y'}">${tkE(h.keterangan)}</span></div>`).join('')}
    <a class="btn abu" href="/teknisi-laporan" style="padding:18px;font-size:17px;margin-bottom:10px"><i class="fa-solid fa-table-list"></i>&nbsp; Laporan Pekerjaan Workshop</a>
    <a class="btn abu" href="/teknisi-riwayat" style="padding:18px;font-size:17px"><i class="fa-solid fa-clipboard-list"></i>&nbsp; Riwayat Pekerjaan</a>
  </div>
</div>
` + tkNav('beranda');
  return htmlRes(html);
}
