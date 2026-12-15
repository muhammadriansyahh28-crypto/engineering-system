// Dashboard Utama (pengganti dashboard-utama.php)
import Script from 'next/script';
import Kepala from '@/components/Kepala';
import { wajibAdmin } from '@/lib/auth';
import { q, qNilai } from '@/lib/db';
import { daftarPengingat } from '@/lib/pengingat';
import { angka, namaBulan, sekarangWita, tglPendek } from '@/lib/format';

export const metadata = { title: 'Dashboard Utama - DIGITAL-ENGINEERING' };

const PABRIK_3D = [
  { nama: 'Pabrik AAC – LINE 1', file: 'pabrik-3d.html', line: 'LINE 1', axel: true },
  { nama: 'Pabrik AAC – LINE 2', file: 'pabrik-3d-line2.html', line: 'LINE 2' },
  { nama: 'Pabrik Mortar', file: 'pabrik-3d-mortar.html', line: 'PABRIK MORTAR' },
];
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const potong = (s, n) => { s = String(s ?? ''); return s.length > n ? s.slice(0, n - 3) + '...' : s; };

// HTML panel 3D (memakai onclick bawaan seperti versi PHP, dijalankan oleh dashboard-utama.js)
function htmlPanel3d() {
  const ada = PABRIK_3D.map((p) => p.ada !== false); // file 3D ada di folder public
  const tab = PABRIK_3D.map((p, i) => `<button type="button" class="p3d-tab" data-idx="${i}" onclick="geserPabrik(${i})"><span class="dot ${ada[i] ? '' : 'kosong'}"></span> ${esc(p.nama)}</button>`).join('');
  const slide = PABRIK_3D.map((p, i) => `<div class="p3d-slide" data-line="${esc(p.line)}" data-file="/${esc(p.file)}" data-ada="${ada[i] ? 1 : 0}"${p.axel ? ' data-axel="1"' : ''}>` + (ada[i]
    ? `<div class="p3d-loading"><button type="button" class="btn-action p3d-mulai" onclick="mulai3d(${i})" style="cursor:pointer"><i class="fa-solid fa-cube"></i> Tampilkan 3D ${esc(p.nama)}</button></div>${p.axel ? `<iframe class="p3d-frame" data-axel="1" title="Pabrik Line 1" allow="fullscreen" allowfullscreen></iframe>` : `<iframe class="p3d-frame" data-src="/${esc(p.file)}" title="3D ${esc(p.nama)}" allowfullscreen></iframe>`}`
    : `<div class="p3d-kosong"><i class="fa-solid fa-industry"></i><div style="font-size:15px;font-weight:700;color:#e2e8f0">${esc(p.nama)}</div><div>Tampilan 3D belum tersedia.</div><div>Letakkan file <strong>${esc(p.file)}</strong> di folder <b>public</b>.</div></div>`) + '</div>').join('');
  const titik = PABRIK_3D.map((p, i) => `<button type="button" onclick="geserPabrik(${i})" title="${esc(p.nama)}"></button>`).join('');
  return `<div class="p3d-card" id="p3dCard"><div class="p3d-head"><div class="p3d-title"><i class="fa-solid fa-cubes" style="color:#FFC800"></i> Tampilan 3D Pabrik</div>
    <div class="p3d-tabs" id="p3dTabs">${tab}</div>
    <div class="p3d-tools"><button type="button" class="btn-mini-3d" onclick="geserPabrik(p3dIdx - 1)" title="Pabrik sebelumnya"><i class="fa-solid fa-chevron-left"></i></button>
    <button type="button" class="btn-mini-3d" onclick="geserPabrik(p3dIdx + 1)" title="Pabrik berikutnya"><i class="fa-solid fa-chevron-right"></i></button>
    <a href="#" target="_blank" class="btn-mini-3d" id="p3dFull" title="Buka di tab baru"><i class="fa-solid fa-up-right-from-square"></i> Layar Penuh</a>
    <button type="button" class="btn-mini-3d" id="btnTutup3d" onclick="togglePanel3d()"><i class="fa-solid fa-chevron-up"></i> <span>Sembunyikan</span></button></div></div>
    <div class="p3d-body"><div class="p3d-viewport" id="p3dViewport"><div class="p3d-track" id="p3dTrack">${slide}</div></div></div>
    <div class="p3d-dots" id="p3dDots">${titik}</div></div>`;
}

export default async function DashboardUtama() {
  await wajibAdmin();
  const { tahun, bulan } = sekarangWita();
  const periode = `${namaBulan(bulan)} ${tahun}`;
  const aman = async (fn, cadangan) => { try { return await fn(); } catch { return cadangan; } };

  const [pengingat, totalMesin, kasusBulanIni, recentKerusakan, totalSpAktif, alertSp, wsBulanIni, recentWs, totalTooling, totalCuti] = await Promise.all([
    aman(daftarPengingat, []),
    aman(() => qNilai("SELECT COUNT(*)::int FROM mesin WHERE COALESCE(jenis,'MESIN')='MESIN'"), 0),
    aman(() => qNilai('SELECT COUNT(*)::int FROM riwayat_perbaikan WHERE EXTRACT(MONTH FROM tanggal_mulai) = $1 AND EXTRACT(YEAR FROM tanggal_mulai) = $2', [bulan, tahun]), 0),
    aman(() => q('SELECT r.*, m.nama_unit, m.lokasi_line FROM riwayat_perbaikan r LEFT JOIN mesin m ON r.id_mesin = m.id_mesin ORDER BY r.tanggal_mulai DESC, r.id_perbaikan DESC LIMIT 5'), []),
    aman(() => qNilai("SELECT COUNT(*)::int FROM monitoring_sparepart WHERE status_pakai = 'Aktif'"), 0),
    aman(() => q(`SELECT sp.*, m.nama_unit, (sp.tanggal_expired - CURRENT_DATE) AS sisa_hari FROM monitoring_sparepart sp
                   JOIN sp_mesin m ON sp.id_sp_mesin = m.id_sp_mesin
                  WHERE sp.status_pakai = 'Aktif' AND (sp.tanggal_expired - CURRENT_DATE) <= 7 ORDER BY sisa_hari ASC`), []),
    aman(() => qNilai('SELECT COUNT(*)::int FROM laporan_workshop WHERE EXTRACT(MONTH FROM tanggal) = $1 AND EXTRACT(YEAR FROM tanggal) = $2', [bulan, tahun]), 0),
    aman(() => q('SELECT * FROM laporan_workshop ORDER BY tanggal DESC, id_workshop DESC LIMIT 5'), []),
    aman(() => qNilai('SELECT COUNT(DISTINCT id_bast)::int FROM bast_tooling'), 0),
    aman(() => qNilai('SELECT (SELECT COUNT(*) FROM permohonan_cuti) + (SELECT COUNT(*) FROM surat_jalan_cuti) + (SELECT COUNT(*) FROM surat_ijin_keluar) + (SELECT COUNT(*) FROM surat_keterlambatan)'), 0),
  ]);

  const ax = await dataAxel({ tahun, bulan, kasusBulanIni, totalMesin, totalSpAktif, alertSp });

  return (
    <>
      <link rel="stylesheet" href="/assets/css/dashboard-utama.css" />
      <Kepala judul="Dashboard Utama" sub={`DIGITAL-ENGINEERING · Ringkasan seluruh modul (${periode})`} />
      <div className="content-body">
        {/* ===== Bagian baru gaya AXEL (v21): banner, kartu statistik, grafik, aktivitas, akses cepat ===== */}
        <div dangerouslySetInnerHTML={{ __html: ax.html }} />
        <script dangerouslySetInnerHTML={{ __html: ax.skrip }} />
        {/* PERLU TINDAKAN */}
        <div className="pg-card">
          <div className="pg-head">
            <span><i className="fa-solid fa-bolt" style={{ color: '#f7d030' }} /> Perlu Tindakan</span>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: pengingat.length ? '#fbbf24' : '#34d399' }}>{pengingat.length ? `${pengingat.length} item` : 'Semua aman'}</span>
          </div>
          {!pengingat.length ? (
            <div style={{ fontSize: 12.5, color: '#94a3b8' }}><i className="fa-solid fa-circle-check" style={{ color: '#34d399' }} /> Tidak ada pengingat saat ini. Sparepart, jadwal PM, PR, dan berkas dalam kondisi baik.</div>
          ) : (
            <div className="pg-grid">
              {pengingat.map((it, i) => (
                <a key={i} className="pg-item" href={it.url} style={{ '--w': it.lvl >= 3 ? '#ef4444' : it.lvl === 2 ? '#f7d030' : '#FFC800' }}>
                  <i className={'ik fa-solid ' + it.ikon} /><div><b>{it.judul}</b><small>{it.ket}</small></div><span className="go">Buka →</span>
                </a>
              ))}
            </div>
          )}
        </div>

        {/* PANEL 3D PABRIK */}
        <div dangerouslySetInnerHTML={{ __html: htmlPanel3d() }} />

        {/* KARTU RINGKASAN */}
        <div className="judul-ringkasan"><i className="fa-solid fa-chart-pie" style={{ color: '#FFC800' }} /> Ringkasan Seluruh Modul</div>
        <div className="kpi-grid">
          <Kartu href="/kerusakan" label="Kerusakan Mesin" ikon="fa-gears" warna="255,200,0" w="#FFC800" nilai={`${angka(kasusBulanIni)} Kasus`} sub={<>{angka(totalMesin)} Unit Mesin Terdaftar</>} />
          <Kartu href="/dashboard-workshop" label="Harian Workshop" ikon="fa-screwdriver-wrench" warna="16, 185, 129" w="#10b981" nilai={`${angka(wsBulanIni)} Kegiatan`} sub={<>Periode {periode}</>} subWarna="#6ee7b7" />
          <Kartu href="/monitoring-sparepart" label="Monitoring Sparepart" ikon="fa-microchip" warna="239, 68, 68" w="#f87171" nilai={`${alertSp.length} Peringatan`} nilaiWarna={alertSp.length ? '#f87171' : '#10b981'} sub={<>Dari {totalSpAktif} komponen aktif</>} subWarna="#fca5a5" />
          <Kartu href="/bast-tooling" label="Berita Acara Tooling" ikon="fa-file-signature" warna="245, 158, 11" w="#fbbf24" nilai={`${angka(totalTooling)} Dokumen`} sub="Buka Berita Acara" subWarna="#fbbf24" />
          <Kartu href="/surat-cuti" label="Administrasi & Cuti" ikon="fa-id-card-clip" warna="168, 85, 247" w="#c084fc" nilai={`${angka(totalCuti)} Arsip`} sub="Kelola Cuti & Admin" subWarna="#d8b4fe" />
        </div>

        {/* PERINGATAN SPAREPART */}
        {alertSp.length > 0 && (
          <div style={{ background: 'rgba(16, 23, 38, 0.92)', border: '1px solid rgba(239, 68, 68, 0.45)', borderRadius: 14, padding: '18px 22px', marginBottom: 24, boxShadow: '0 8px 24px rgba(239, 68, 68, 0.12)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
              <div style={{ fontSize: 14.5, fontWeight: 700, color: '#f87171', display: 'flex', alignItems: 'center', gap: 8 }}>
                <i className="fa-solid fa-bell" /> PERINGATAN BATAS UMUR SPAREPART MESIN ({alertSp.length} ITEM)
              </div>
              <a href="/monitoring-sparepart" className="btn-action" style={{ padding: '6px 12px', fontSize: 12 }}>Buka Monitoring Sparepart <i className="fa-solid fa-arrow-right" /></a>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(275px, 1fr))', gap: 10 }}>
              {alertSp.map((al) => {
                const sisa = Number(al.sisa_hari), t2 = sisa <= 2;
                const lbl = t2 ? `PERINGATAN 2 (H-2) • ${sisa < 0 ? `Lewat ${Math.abs(sisa)} hari!` : sisa === 0 ? 'Habis hari ini!' : `Sisa ${sisa} hari`}` : `PERINGATAN 1 (H-7) • Sisa ${sisa} hari`;
                return (
                  <div key={al.id_sparepart} style={{ background: t2 ? 'rgba(239, 68, 68, 0.12)' : 'rgba(245, 158, 11, 0.12)', border: `1px solid ${t2 ? 'rgba(239, 68, 68, 0.5)' : 'rgba(245, 158, 11, 0.5)'}`, borderRadius: 10, padding: '11px 14px' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: t2 ? '#f87171' : '#fbbf24', marginBottom: 4 }}>{lbl}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{al.nama_unit} <span style={{ fontSize: 11, fontWeight: 500, color: '#94a3b8' }}>({al.lokasi_line})</span></div>
                    <div style={{ fontSize: 12, color: '#e2e8f0', marginTop: 2 }}>Sparepart: <strong>{al.nama_sparepart}</strong> (Exp: {tglPendek(al.tanggal_expired)})</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TABEL TERBARU */}
        <div className="module-grid">
          <div className="module-card">
            <div className="module-header">
              <div className="module-title"><i className="fa-solid fa-wrench" style={{ color: '#FFC800' }} /> Kerusakan Mesin Terbaru</div>
              <div style={{ display: 'flex', gap: 6 }}>
                <a href="/kerusakan" className="btn-action" style={{ padding: '5px 10px', fontSize: 11.5, background: 'rgba(255,200,0, 0.16)', border: '1px solid rgba(255,200,0, 0.35)' }}><i className="fa-solid fa-chart-column" /> Grafik</a>
                <a href="/riwayat-mesin" className="btn-action" style={{ padding: '5px 10px', fontSize: 11.5 }}>Semua <i className="fa-solid fa-arrow-right" /></a>
              </div>
            </div>
            {recentKerusakan.length ? (
              <table className="mini-table">
                <thead><tr><th>Tanggal</th><th>Unit Mesin &amp; Line</th><th>Keterangan / Status</th></tr></thead>
                <tbody>
                  {recentKerusakan.map((rk) => (
                    <tr key={rk.id_perbaikan}>
                      <td style={{ whiteSpace: 'nowrap', color: '#94a3b8' }}>{tglPendek(rk.tanggal_mulai)}</td>
                      <td>
                        <div style={{ fontWeight: 600, color: '#fff' }}>{rk.nama_unit ?? '-'}</div>
                        <span className="badge-pill" style={{ background: 'rgba(255,200,0, 0.14)', color: '#FFD940', marginTop: 3 }}>{rk.line_perbaikan || rk.lokasi_line || '-'}</span>
                      </td>
                      <td>
                        <div style={{ color: '#cbd5e1' }}>{potong(rk.trouble ?? rk.action ?? '-', 55)}</div>
                        {rk.status && <span className="badge-pill" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', marginTop: 3 }}>{rk.status}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>Belum ada data laporan kerusakan mesin yang tercatat.</div>}
          </div>

          <div className="module-card">
            <div className="module-header">
              <div className="module-title"><i className="fa-solid fa-hammer" style={{ color: '#10b981' }} /> Aktivitas Harian Workshop Terbaru</div>
              <a href="/laporan-workshop" className="btn-action" style={{ padding: '5px 10px', fontSize: 11.5 }}>Lihat Semua <i className="fa-solid fa-arrow-right" /></a>
            </div>
            {recentWs.length ? (
              <table className="mini-table">
                <thead><tr><th>Tanggal</th><th>Pekerjaan / Aktivitas</th><th>Teknisi / Keterangan</th></tr></thead>
                <tbody>
                  {recentWs.map((rw) => (
                    <tr key={rw.id_workshop}>
                      <td style={{ whiteSpace: 'nowrap', color: '#94a3b8' }}>{tglPendek(rw.tanggal)}</td>
                      <td style={{ fontWeight: 500, color: '#fff' }}>{potong(rw.uraian_pekerjaan ?? '-', 60)}</td>
                      <td style={{ color: '#6ee7b7', fontSize: 12 }}>{potong(rw.teknisi ?? rw.keterangan ?? '-', 35)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>Belum ada data laporan harian workshop yang tercatat.</div>}
          </div>
        </div>
      </div>
      <Script src="/assets/js/dashboard-utama.js" strategy="afterInteractive" />
      <Script src="/assets/vendor/chartjs/chart.umd.min.js" strategy="afterInteractive" />
    </>
  );
}

function Kartu({ href, label, ikon, warna, w, nilai, nilaiWarna, sub, subWarna }) {
  return (
    <a href={href} className="kpi-card">
      <div>
        <div className="kpi-top">
          <span className="kpi-label">{label}</span>
          <span className="kpi-icon" style={{ background: `rgba(${warna}, 0.15)`, color: w }}><i className={'fa-solid ' + ikon} /></span>
        </div>
        <div className="kpi-val" style={nilaiWarna ? { color: nilaiWarna } : undefined}>{nilai}</div>
      </div>
      <div className="kpi-sub" style={subWarna ? { color: subWarna } : undefined}>{sub} <i className="fa-solid fa-arrow-right" /></div>
    </a>
  );
}

// ---------------------------------------------------------------------
// Bagian dashboard gaya AXEL (terjemahan blok "DATA DASHBOARD BARU" dashboard-utama.php v21)
// ---------------------------------------------------------------------
const BLN3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const HARI3 = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const isoTgl = (d) => d.toISOString().slice(0, 10);
const ym = (y, m) => `${y}-${String(m).padStart(2, '0')}`;

async function dataAxel({ tahun, bulan, kasusBulanIni, totalMesin, totalSpAktif, alertSp }) {
  const aman = async (fn, c) => { try { return await fn(); } catch { return c; } };
  const hariIni = sekarangWita().tanggal, dHari = new Date(hariIni + 'T00:00:00Z');
  const lalu = bulan === 1 ? ym(tahun - 1, 12) : ym(tahun, bulan - 1);
  const [kasusLalu, wsLalu, wsBulanIni] = await Promise.all([
    aman(() => qNilai("SELECT COUNT(*)::int FROM riwayat_perbaikan WHERE TO_CHAR(tanggal_mulai,'YYYY-MM') = $1", [lalu]), 0),
    aman(() => qNilai("SELECT COUNT(DISTINCT kode_pekerjaan)::int FROM laporan_workshop WHERE TO_CHAR(tanggal,'YYYY-MM') = $1", [lalu]), 0),
    aman(() => qNilai('SELECT COUNT(DISTINCT kode_pekerjaan)::int FROM laporan_workshop WHERE EXTRACT(MONTH FROM tanggal) = $1 AND EXTRACT(YEAR FROM tanggal) = $2', [bulan, tahun]), 0),
  ]);
  const pct = (n, b) => (b <= 0 ? null : Math.round(((n - b) / b) * 100));
  // mini-grafik 6 bulan terakhir
  const enam = [];
  for (let i = 5; i >= 0; i--) { let y = tahun, m = bulan - i; while (m < 1) { m += 12; y--; } enam.push(ym(y, m)); }
  const k6 = Object.fromEntries((await aman(() => q("SELECT TO_CHAR(tanggal_mulai,'YYYY-MM') b, COUNT(*)::int n FROM riwayat_perbaikan WHERE tanggal_mulai >= CURRENT_DATE - INTERVAL '6 months' GROUP BY b"), [])).map((r) => [r.b, r.n]));
  const w6 = Object.fromEntries((await aman(() => q("SELECT TO_CHAR(tanggal,'YYYY-MM') b, COUNT(DISTINCT kode_pekerjaan)::int n FROM laporan_workshop WHERE tanggal >= CURRENT_DATE - INTERVAL '6 months' GROUP BY b"), [])).map((r) => [r.b, r.n]));
  const spark = (vals) => { const mx = Math.max(...vals, 1), mn = Math.min(...vals), w = 110, h = 34, n = vals.length;
    return vals.map((v, i) => `${(n > 1 ? (i * w) / (n - 1) : 0).toFixed(1)},${(h - 4 - ((v - mn) / Math.max(mx - mn, 1)) * (h - 8)).toFixed(1)}`).join(' '); };
  // grafik per rentang
  const perHari = Object.fromEntries((await aman(() => q("SELECT tanggal_mulai::text t, COUNT(*)::int n FROM riwayat_perbaikan WHERE tanggal_mulai >= CURRENT_DATE - INTERVAL '365 days' AND tanggal_mulai <= CURRENT_DATE GROUP BY t"), [])).map((r) => [String(r.t).slice(0, 10), r.n]));
  const geser = (n) => new Date(dHari.getTime() - n * 86400000);
  const dm = (d) => `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  const graf = { 7: { l: [], d: [] }, 30: { l: [], d: [] }, 90: { l: [], d: [] }, 365: { l: [], d: [] } };
  for (const nH of [7, 30]) for (let i = nH - 1; i >= 0; i--) { const d = geser(i); graf[nH].l.push(nH === 7 ? `${HARI3[d.getUTCDay()]} ${String(d.getUTCDate()).padStart(2, '0')}` : dm(d)); graf[nH].d.push(perHari[isoTgl(d)] ?? 0); }
  for (let i = 12; i >= 0; i--) { let j = 0; for (let t = i * 7 + 6; t >= i * 7; t--) j += perHari[isoTgl(geser(t))] ?? 0; graf[90].l.push(dm(geser(i * 7))); graf[90].d.push(j); }
  for (let i = 11; i >= 0; i--) { let y = tahun, m = bulan - i; while (m < 1) { m += 12; y--; } const k = ym(y, m); let j = 0; for (const [tg, n] of Object.entries(perHari)) if (tg.startsWith(k)) j += n; graf[365].l.push(`${BLN3[m - 1]} ${String(y).slice(2)}`); graf[365].d.push(j); }
  // aktivitas terbaru (versi PHP memakai kolom yang tidak ada; di sini memakai kolom waktu yang benar)
  let aktif = await aman(() => q('SELECT aksi, modul, keterangan, nama_user, waktu::text AS dibuat_pada FROM log_aktivitas ORDER BY id_log DESC LIMIT 4'), []);
  if (!aktif.length) aktif = (await aman(() => q("SELECT 'Laporan Workshop' aksi, jenis_pekerjaan keterangan, tanggal::text dibuat_pada FROM laporan_workshop ORDER BY id_workshop DESC LIMIT 2"), [])).map((r) => ({ ...r, modul: '', nama_user: '' }));
  const kemarin = isoTgl(geser(1));
  const kapan = (t) => { t = String(t ?? ''); if (!t) return ''; const tg = t.slice(0, 10), jam = t.slice(11, 16);
    if (tg === hariIni) return `Hari ini, ${jam} WITA`; if (tg === kemarin) return `Kemarin, ${jam} WITA`; return `${tg.split('-').reverse().join('/')}${jam ? ' ' + jam : ''}`; };
  const ikonLog = (a) => { a = a.toLowerCase(); if (a.includes('login')) return 'fa-desktop'; if (a.includes('workshop')) return 'fa-screwdriver-wrench'; if (a.includes('barang') || a.includes('pr')) return 'fa-box'; if (a.includes('rusak')) return 'fa-triangle-exclamation'; return 'fa-pen-to-square'; };
  const potong30 = (s) => { s = String(s ?? ''); return s.length > 30 ? s.slice(0, 29) + '…' : s; };
  const normal = alertSp.length === 0, pk = pct(kasusBulanIni, kasusLalu), pw = pct(wsBulanIni, wsLalu);
  const nf = (n) => Number(n || 0).toLocaleString('id-ID');
  const tren = (p, kosong) => (p === null ? kosong : `${p >= 0 ? '▲ +' : '▼ '}${p}% dari bulan lalu`);
  const html = `<section class="ax-banner"><div class="ax-banner-teks">
    <div class="ax-eb">DIGITAL-ENGINEERING</div><div class="ax-judul">Sistem Informasi<br>PT. Majuperkasa Indonesia</div>
    <div class="ax-tag">Efisiensi &bull; Transparansi &bull; Produktivitas</div></div></section>
  <div class="ax-stats">
    <div class="ax-stat"><span class="ik"><i class="fa-solid fa-gear"></i></span><div><small>Total Mesin</small><b>${nf(totalMesin)} <u>Unit</u></b><em class="ok">${Number(totalSpAktif) || 0} sparepart aktif</em></div></div>
    <div class="ax-stat"><span class="ik"><i class="fa-solid fa-triangle-exclamation"></i></span><div><small>Kerusakan (${namaBulan(bulan).slice(0, 3)} ${tahun})</small><b>${nf(kasusBulanIni)} <u>Kasus</u></b>
      <em class="${pk !== null && pk > 0 ? 'bad' : 'ok'}">${tren(pk, 'belum ada data bulan lalu')}</em></div>
      <svg viewBox="0 0 110 34" class="sp bad"><polyline points="${spark(enam.map((b) => k6[b] ?? 0))}"/></svg></div>
    <div class="ax-stat"><span class="ik"><i class="fa-solid fa-check"></i></span><div><small>Status Sistem</small><b>${normal ? 'Normal' : alertSp.length + ' <u>Perhatian</u>'}</b><em class="${normal ? 'ok' : 'bad'}"><i class="fa-solid fa-circle"></i> ${normal ? 'Aktif &amp; Berjalan Baik' : 'Sparepart perlu dicek'}</em></div></div>
    <div class="ax-stat"><span class="ik"><i class="fa-solid fa-screwdriver-wrench"></i></span><div><small>Pekerjaan Workshop</small><b>${nf(wsBulanIni)} <u>Pekerjaan</u></b>
      <em class="${pw !== null && pw < 0 ? 'bad' : 'ok'}">${tren(pw, 'bulan ini')}</em></div>
      <svg viewBox="0 0 110 34" class="sp ok"><polyline points="${spark(enam.map((b) => w6[b] ?? 0))}"/></svg></div>
  </div>
  <div class="ax-dua">
    <div class="ax-kartu">
      <div class="ax-kh"><span><i class="fa-solid fa-chart-column"></i> Grafik Kerusakan</span>
        <div class="ax-rentang" id="axRentang"><button class="on" data-r="7">7 Hari</button><button data-r="30">30 Hari</button><button data-r="90">3 Bulan</button><button data-r="365">1 Tahun</button></div></div>
      <div style="position:relative;height:250px"><canvas id="axGrafik"></canvas></div>
    </div>
    <div class="ax-kartu ax-aktif">
      <div class="ax-kh"><span><i class="fa-regular fa-clock"></i> Aktivitas Terbaru</span><a onclick="axBuka('/log-aktivitas')">Lihat Semua <i class="fa-solid fa-arrow-right"></i></a></div>
      ${aktif.length ? '' : '<div style="color:#687386;font-size:13px;padding:14px 4px">Belum ada aktivitas tercatat.</div>'}
      ${aktif.map((a) => `<div class="ax-log"><span class="ik"><i class="fa-solid ${ikonLog(a.aksi + ' ' + (a.modul ?? ''))}"></i></span>
        <div><b>${esc(a.aksi)}</b><small>${esc(kapan(a.dibuat_pada))}${a.nama_user ? ' • ' + esc(a.nama_user) : ''}${a.keterangan && !a.nama_user ? ' • ' + esc(potong30(a.keterangan)) : ''}</small></div></div>`).join('')}
    </div>
  </div>
  <div class="ax-dua b">
    <div class="ax-kartu">
      <div class="ax-kh"><span><i class="fa-solid fa-bolt"></i> Quick Access</span></div>
      <div class="ax-qa">
        <a onclick="axBuka('/laporan')"><i class="fa-solid fa-chart-column"></i><b>Laporan<br>Kerusakan</b><s><i class="fa-solid fa-chevron-right"></i></s></a>
        <a onclick="axBuka('/riwayat-mesin')"><i class="fa-solid fa-wrench"></i><b>Riwayat<br>Mesin</b><s><i class="fa-solid fa-chevron-right"></i></s></a>
        <a onclick="axBuka('/permintaan-barang')"><i class="fa-solid fa-box-open"></i><b>Permintaan<br>Barang</b><s><i class="fa-solid fa-chevron-right"></i></s></a>
        <a onclick="axBuka('/laporan-workshop')"><i class="fa-solid fa-screwdriver-wrench"></i><b>Laporan<br>Workshop</b><s><i class="fa-solid fa-chevron-right"></i></s></a>
        <a onclick="axBuka('/monitoring-sparepart')"><i class="fa-solid fa-microchip"></i><b>Monitoring<br>Sparepart</b><s><i class="fa-solid fa-chevron-right"></i></s></a>
      </div>
    </div>
    <div class="ax-kartu ax-prof">
      <div class="tx"><b>PT. Majuperkasa Indonesia</b><span>Produsen Bata Ringan AAC<br>Pertama di Kalimantan</span><a href="https://axel-indonesia.com/home-fullpage/" target="_blank" rel="noopener">Tentang Perusahaan <i class="fa-solid fa-arrow-right"></i></a></div>
    </div>
  </div>`;
  const skrip = `function axBuka(u){ try { if (window.top !== window && window.top.bukaTab) { window.top.bukaTab(u); return; } } catch (e) {} location.href = u; }
(function(){
  const D = ${JSON.stringify(graf)};
  function gambar(){
    const cv = document.getElementById('axGrafik'); if (!cv) return;
    if (!window.Chart) { setTimeout(gambar, 120); return; }
    if (cv.dataset.siap) return; cv.dataset.siap = 1;
    const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 250); gr.addColorStop(0, 'rgba(255,200,0,.45)'); gr.addColorStop(1, 'rgba(255,200,0,.02)');
    const ch = new Chart(cv, { type: 'line', data: { labels: D[7].l, datasets: [{ label: 'Kasus kerusakan', data: D[7].d, borderColor: '#FFC800', backgroundColor: gr, fill: true, tension: .35, borderWidth: 3, pointRadius: 5, pointBackgroundColor: '#FFC800', pointBorderColor: '#fff', pointBorderWidth: 2 }] },
      options: { maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { backgroundColor: '#FFC800', titleColor: '#172033', bodyColor: '#172033', displayColors: false } },
        scales: { x: { grid: { display: false }, ticks: { color: '#687386', font: { size: 11 } } }, y: { beginAtZero: true, grid: { color: 'rgba(23,32,51,.06)' }, ticks: { color: '#687386', precision: 0 } } } } });
    document.querySelectorAll('#axRentang button').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('#axRentang button').forEach(x => x.classList.toggle('on', x === b));
      ch.data.labels = D[b.dataset.r].l; ch.data.datasets[0].data = D[b.dataset.r].d; ch.update();
    }));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', gambar); else gambar();
})();`;
  return { html, skrip };
}
