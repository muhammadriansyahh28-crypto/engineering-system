// Kerangka halaman admin: sidebar + isi (pengganti include sidebar.php di tiap halaman)
import { Suspense } from 'react';
import Script from 'next/script';
import Sidebar from '@/components/Sidebar';
import { ambilSesi } from '@/lib/auth';
import { qNilai } from '@/lib/db';

export const metadata = { title: 'DIGITAL-ENGINEERING' };
export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }) {
  const sesi = await ambilSesi();
  let jmlAlert = 0;
  try {
    jmlAlert = await qNilai("SELECT COUNT(*)::int FROM monitoring_sparepart WHERE status_pakai = 'Aktif' AND id_sp_mesin IS NOT NULL AND (tanggal_expired - CURRENT_DATE) <= 7");
  } catch { /* tabel belum siap */ }
  return (
    <html lang="id" suppressHydrationWarning className={(sesi?.tema ?? 'terang') === 'terang' ? 'tema-terang' : ''}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="stylesheet" href="/assets/vendor/inter/inter.css" />
        <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css" />
        <link rel="stylesheet" href="/assets/css/style.css?v=20261216c" />
        <link rel="stylesheet" href="/assets/css/mantis-tema.css" />
        <link rel="stylesheet" href="/assets/css/axel.css?v=20261216b" />
        <script dangerouslySetInnerHTML={{ __html: "try{if(window.top!==window.self&&window.top.MANTIS_SHELL)document.documentElement.classList.add('dalam-tab')}catch(e){}try{if(window.matchMedia('(display-mode: standalone)').matches)document.documentElement.classList.add('app-admin');if(window.matchMedia('(max-width:900px)').matches)document.documentElement.classList.add('tema-terang','hp-terang')}catch(e){}" }} />
      </head>
      <body>
        <Suspense><Sidebar jmlAlert={jmlAlert} /></Suspense>
        <div className="main-content">{children}</div>
        <Script src="/assets/js/mantis.js?v=20261216b" strategy="afterInteractive" />
      </body>
    </html>
  );
}
