// RUANG KERJA (terjemahan app.php): kolom ikon modul + panel submenu + TAB KERJA.
// Setiap halaman dibuka sebagai tab (iframe); isian form di tab lain tidak hilang.
import { qNilai } from '@/lib/db';
import { htmlRes, alihkan, h, js } from '@/lib/php';
import { sesiAdmin } from '@/lib/fungsi';
import { htmlHeaderUser, NOTIF_MODAL, selesaikan } from '@/lib/kerangka';
import { NAMA_SISTEM } from '@/lib/nama';

export const dynamic = 'force-dynamic';
const V = '20261212a';

const MENU = [
  { id: 'dashboard', label: 'Dashboard', judul: 'Dashboard Utama', ikon: 'fa-house', url: '/dashboard-utama', sub: [] },
  { id: 'kerusakan', label: 'Kerusakan', judul: 'Kerusakan Mesin', ikon: 'fa-gear', sub: [
    ['Tampilan Awal & Grafik', '/kerusakan', 'fa-chart-pie'], ['Riwayat Permesinan', '/riwayat-mesin', 'fa-industry'],
    ['Laporan Kerusakan Mesin', '/laporan', 'fa-file-lines'], ['Downtime', '/downtime', 'fa-stopwatch'], ['KPI MTTR / MTBF', '/kpi-kerusakan', 'fa-gauge-high']] },
  { id: 'permintaan', label: 'Permintaan', judul: 'Permintaan Barang', ikon: 'fa-cart-flatbed', sub: [
    ['Unggah & Gabungkan PDF', '/permintaan-barang', 'fa-file-import'], ['Rekapan Permintaan & Beli Barang', '/permintaan-barang?tab=rekapan', 'fa-table-list']] },
  { id: 'workshop', label: 'Workshop', judul: 'Workshop', ikon: 'fa-screwdriver-wrench', sub: [
    ['Tampilan Awal & Grafik', '/dashboard-workshop', 'fa-chart-pie'], ['Laporan Pekerjaan Workshop', '/laporan-workshop', 'fa-calendar-days']] },
  { id: 'administrasi', label: 'Administrasi', judul: 'Administrasi & Cuti', ikon: 'fa-id-card-clip', sub: [
    ['Data Karyawan', '/data-karyawan', 'fa-users'], ['Formulir Permohonan Cuti', '/surat-cuti', 'fa-calendar-check'], ['Surat Jalan Cuti', '/surat-jalan-cuti', 'fa-plane-departure'],
    ['Surat Ijin Keluar / Pulang', '/surat-ijin-keluar', 'fa-person-walking-arrow-right'], ['Surat Keterlambatan', '/surat-keterlambatan', 'fa-clock'],
    ['Berita Acara Tooling', '/bast-tooling', 'fa-file-signature'], ['Hari Libur (Tanggal Merah)', '/hari-libur', 'fa-calendar-xmark']] },
  { id: 'sparepart', label: 'Sparepart', judul: 'Monitoring Sparepart', ikon: 'fa-microchip', sub: [
    ['Semua Pabrik (Overview)', '/monitoring-sparepart', 'fa-layer-group'], ['Line 1', '/monitoring-sparepart?line=LINE+1', 'fa-industry'],
    ['Line 2', '/monitoring-sparepart?line=LINE+2', 'fa-industry'], ['Pabrik Mortar', '/monitoring-sparepart?line=PABRIK+MORTAR', 'fa-trowel-bricks']] },
];
const MENU_BAWAH = { id: 'log', label: 'Log', judul: 'Log & Keamanan Data', ikon: 'fa-clock-rotate-left', sub: [
  ['Log Aktivitas', '/log-aktivitas', 'fa-clock-rotate-left'], ['Riwayat Perubahan', '/riwayat-perubahan', 'fa-pen-ruler'],
  ['Tempat Sampah', '/tempat-sampah', 'fa-trash-can-arrow-up'], ['Cadangan Data', '/cadangan-data', 'fa-database']] };
// Halaman tambahan yang termasuk modul tertentu (untuk menandai ikon aktif)
const HALAMAN_MODUL = {
  kerusakan: ['edit-kerusakan', 'upload-kerusakan', 'mesin', 'bersihkan-spare-part', 'upload-gambar-ai'],
  workshop: ['edit-workshop', 'input-workshop'], administrasi: ['edit-bast'], log: [], dashboard: ['ganti-password', 'alamat-hp'],
};

export async function GET(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  let jml = 0;
  try { jml = Number(await qNilai("SELECT COUNT(*) FROM monitoring_sparepart WHERE status_pakai = 'Aktif' AND id_sp_mesin IS NOT NULL AND (tanggal_expired - CURRENT_DATE) <= 7")); } catch {}
  const terang = (sesi.tema ?? 'terang') === 'terang';
  const nama = sesi.nama_lengkap || 'Admin';
  const html = `<!DOCTYPE html>
<html lang="id"${terang ? ' class="tema-terang"' : ''}>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${NAMA_SISTEM} — Ruang Kerja</title>
    <script>if (window.innerWidth < 900) location.replace('/dashboard-utama');</script>
    <link rel="stylesheet" href="/assets/vendor/inter/inter.css">
    <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
    <link rel="stylesheet" href="/assets/css/style.css?v=${V}">
    <link rel="stylesheet" href="/assets/css/mantis-tema.css?v=${V}">
    <script>try{if(window.matchMedia('(display-mode: standalone)').matches)document.documentElement.classList.add('app-admin');if(window.matchMedia('(max-width:900px)').matches)document.documentElement.classList.add('tema-terang','hp-terang')}catch(e){}</script>
<link rel="stylesheet" href="/assets/css/axel.css?v=20261214b">
    <script src="/assets/js/axel.js?v=20261214" defer></script>
    <link rel="stylesheet" href="/assets/css/ruang-kerja.css?v=${V}">
</head>
<body>
    <!-- ===== Sidebar tunggal bergaya AXEL ===== -->
    <aside class="ax-side" id="axSide">
        <div class="ax-logo">
            <img src="/assets/img/logo-axel.png" class="lg-terang" alt="AXEL Bata Ringan AAC">
            <img src="/assets/img/logo-axel-putih.png" class="lg-gelap" alt="AXEL Bata Ringan AAC">
            <b>PT. MAJUPERKASA<br>INDONESIA</b>
            <span class="ax-sis">${NAMA_SISTEM}</span>
        </div>
        <nav class="ax-nav" id="axNav"></nav>
        <div class="ax-copy">&copy; ${new Date().getFullYear()} PT. Majuperkasa Indonesia<br>All Rights Reserved.</div>
        <button type="button" class="ax-lipat" id="tombolLipat" title="Lipat / buka sidebar"><i class="fa-solid fa-angles-left"></i></button>
    </aside>

    <!-- ===== Tab kerja + halaman ===== -->
    <div class="area">
        <div class="ax-top">
            <div class="ax-user">
                <span class="ax-ava">${h(nama.slice(0, 1).toUpperCase())}</span>
                <div><small>Selamat Datang,</small><b>${h(nama)}</b><em>Admin Engineering</em></div>
            </div>
            <div class="ax-aksi">
                <button type="button" class="tab-baru" id="tombolCari" title="Cari (Ctrl + K)" onclick="mantisCariBuka()"><i class="fa-solid fa-magnifying-glass"></i> <span>Ctrl K</span></button>
                ${htmlHeaderUser(sesi)}
            </div>
        </div>
        <div class="atas-tab">
            <div class="baris-tab" id="barisTab"></div>
            <button type="button" class="tab-baru" id="tombolTabBaru" title="Tab baru (Dashboard)"><i class="fa-solid fa-plus"></i></button>
        </div>
        <div class="bingkai" id="bingkai">
            <div class="kosong" id="kosong"><i class="fa-solid fa-table-columns"></i><b>Belum ada tab terbuka</b><span>Pilih menu di sebelah kiri untuk mulai bekerja</span></div>
        </div>
    </div>

    ${NOTIF_MODAL}
    <script src="/assets/js/mantis.js?v=${V}"></script>
    <script>window.RK_DATA = ${js({ menu: [...MENU, MENU_BAWAH], halamanModul: HALAMAN_MODUL, idUser: sesi.id_user ?? 0, alertSp: jml })};</script>
    <script src="/assets/js/ruang-kerja.js?v=${V}"></script>
</body>
</html>`;
  return htmlRes(selesaikan(html, sesi));
}
