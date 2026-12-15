// Daftar menu sidebar (sama dengan sidebar.php). Tanda `siap: true` = halaman sudah dipindah ke Next.js.
export const MENU = [
  { id: 'kerusakan', judul: 'Kerusakan Mesin', ikon: 'fa-gear', sub: [
    ['Tampilan Awal & Grafik', '/kerusakan', 'fa-chart-pie'], ['Riwayat Permesinan', '/riwayat-mesin', 'fa-industry'],
    ['Laporan Kerusakan Mesin', '/laporan', 'fa-file-lines'], ['Laporan Kerusakan Mesin 2', '/laporan-2', 'fa-cloud-arrow-down'], ['Form Permintaan Perbaikan (FPP)', '/laporan-2-fpp', 'fa-file-signature'], ['Downtime', '/downtime', 'fa-stopwatch'], ['KPI MTTR / MTBF', '/kpi-kerusakan', 'fa-gauge-high']] },
  { id: 'permintaan', judul: 'Permintaan Barang', ikon: 'fa-cart-flatbed', sub: [
    ['Unggah & Gabungkan PDF', '/permintaan-barang', 'fa-file-import'], ['Rekapan Permintaan & Beli Barang', '/permintaan-barang?tab=rekapan', 'fa-table-list']] },
  { id: 'workshop', judul: 'Workshop', ikon: 'fa-screwdriver-wrench', sub: [
    ['Tampilan Awal & Grafik', '/dashboard-workshop', 'fa-chart-pie'], ['Laporan Pekerjaan Workshop', '/laporan-workshop', 'fa-calendar-days']] },
  { id: 'cuti', judul: 'Administrasi & Cuti', ikon: 'fa-id-card-clip', sub: [
    ['Data Karyawan', '/data-karyawan', 'fa-users'], ['Formulir Permohonan Cuti', '/surat-cuti', 'fa-calendar-check'], ['Surat Jalan Cuti', '/surat-jalan-cuti', 'fa-plane-departure'],
    ['Surat Ijin Keluar / Pulang', '/surat-ijin-keluar', 'fa-person-walking-arrow-right'], ['Surat Keterlambatan', '/surat-keterlambatan', 'fa-clock'],
    ['Berita Acara Tooling', '/bast-tooling', 'fa-file-signature'], ['Hari Libur (Tanggal Merah)', '/hari-libur', 'fa-calendar-xmark']] },
  { id: 'sparepart', judul: 'Monitoring Sparepart', ikon: 'fa-microchip', badge: true, sub: [
    ['Semua Pabrik (Overview)', '/monitoring-sparepart', 'fa-layer-group'], ['Line 1', '/monitoring-sparepart?line=LINE+1', 'fa-industry'],
    ['Line 2', '/monitoring-sparepart?line=LINE+2', 'fa-industry'], ['Pabrik Mortar', '/monitoring-sparepart?line=PABRIK+MORTAR', 'fa-trowel-bricks']] },
];
export const MENU_BAWAH = [
  ['Log Aktivitas', '/log-aktivitas', 'fa-clock-rotate-left'], ['Riwayat Perubahan', '/riwayat-perubahan', 'fa-pen-ruler'],
  ['Tempat Sampah', '/tempat-sampah', 'fa-trash-can-arrow-up'], ['Cadangan Data', '/cadangan-data', 'fa-database'],
];
// Halaman lain yang termasuk grup tertentu (agar grup terbuka saat halaman itu dibuka)
export const HALAMAN_GRUP = {
  kerusakan: ['/edit-kerusakan', '/upload-kerusakan', '/mesin', '/tambah-perbaikan'],
  workshop: ['/edit-workshop', '/input-workshop'],
  cuti: ['/cetak-cuti', '/cetak-surat-jalan-cuti', '/cetak-ijin-keluar', '/cetak-keterlambatan', '/edit-bast', '/cetak-bast'],
  permintaan: ['/cetak-permintaan-barang'],
};
