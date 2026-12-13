// Halaman login gaya AXEL (terjemahan login.php v21) + pilihan masuk Teknisi Workshop dengan PIN
import FormLogin from './FormLogin';

export const dynamic = 'force-dynamic';

// Aplikasi dibagi dua: Teknisi dan Admin. Penentu: ?app=... atau tujuan setelah login (next).
function tentukanApp(sp) {
  const next = typeof sp.next === 'string' ? sp.next : '';
  if (sp.app === 'teknisi' || sp.app === 'admin') return sp.app;
  if (next.startsWith('/teknisi')) return 'teknisi';
  if (next.includes('app=admin')) return 'admin';
  return '';
}
export async function generateMetadata({ searchParams }) {
  const app = tentukanApp(await searchParams);
  return { manifest: app === 'teknisi' ? '/assets/manifest-teknisi.webmanifest' : '/assets/manifest-admin.webmanifest' };
}

export default async function HalamanLogin({ searchParams }) {
  const sp = await searchParams;
  const next = typeof sp.next === 'string' ? sp.next : '';
  const app = tentukanApp(sp);
  return (
    <>
      <div className="foto" aria-hidden="true" />
      <div className="kuning1" /><div className="kuning2" /><div className="kuning3" /><div className="kuning4" />

      <div className="atas">
        <img src="/assets/img/logo-axel.png" alt="AXEL Bata Ringan AAC" />
        <div className="sp" />
        <div style={{ fontWeight: 800, fontSize: 19, lineHeight: 1.15, letterSpacing: '.2px' }}>PT. MAJUPERKASA<br />INDONESIA</div>
      </div>

      <div className="hero">
        <div className="eyebrow">DIGITAL-ENGINEERING</div>
        <h1>PT. Majuperkasa<br />Indonesia</h1>
        <p>Membangun Masa Depan Bersama <b>AXEL</b></p>
      </div>

      <div className="kartu">
        <h2>{app === 'teknisi' ? 'Aplikasi Teknisi' : app === 'admin' ? 'Aplikasi Admin' : 'Masuk ke Sistem'}</h2>
        <p className="sub">{app === 'teknisi' ? 'Masuk dengan PIN Teknisi / Kasie Workshop' : 'Silakan login untuk melanjutkan'}</p>
        <FormLogin next={next} timeout={'timeout' in sp} app={app} />
        <div className="aman"><i className="fa-solid fa-circle-info" /><span>Akses terbatas untuk pengguna resmi<br />PT. Majuperkasa Indonesia</span></div>
      </div>

      <div className="nilai"><span><i className="fa-solid fa-shield-halved" /> Integritas</span><span className="g" /><span><i className="fa-solid fa-gear" /> Profesional</span><span className="g" /><span><i className="fa-solid fa-handshake" /> Kolaborasi</span></div>
      <div className="hak">© {new Date().getFullYear()} PT. Majuperkasa Indonesia. All Rights Reserved.</div>
    </>
  );
}
