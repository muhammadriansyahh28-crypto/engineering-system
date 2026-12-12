/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['pg'],
  // Alamat lama .php (bookmark, QR mesin) tetap jalan: /laporan.php -> /laporan
  async redirects() {
    return [
      { source: '/index.php', destination: '/kerusakan', permanent: false },
      { source: '/app.php', destination: '/app', permanent: false },
      { source: '/tambah-perbaikan:ext(\\.php)?', destination: '/laporan', permanent: false },
      { source: '/index', destination: '/kerusakan', permanent: false },
      { source: '/:halaman([a-z0-9-]+)\\.php', destination: '/:halaman', permanent: false },
    ];
  },
};
export default nextConfig;
