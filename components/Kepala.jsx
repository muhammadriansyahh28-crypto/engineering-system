// Judul halaman + header kanan atas (pengganti <header> + header-user.php)
import { ambilSesi } from '@/lib/auth';
import PenjagaDiam from './PenjagaDiam';

export default async function Kepala({ judul, sub }) {
  const sesi = await ambilSesi();
  const nama = sesi?.nama_lengkap || sesi?.username || 'Admin';
  const terang = (sesi?.tema ?? 'terang') === 'terang';
  return (
    <header>
      <div>
        <h1 style={{ margin: 0 }}>{judul}</h1>
        {sub && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{sub}</span>}
      </div>
      <div className="user-profile header-user">
        <img src="/assets/img/logo-axel-horizontal-putih.png" alt="AXEL" className="header-logo-merek header-logo-gelap" style={{ height: 32, width: 'auto' }} />
        <img src="/assets/img/logo-axel-horizontal.png" alt="AXEL" className="header-logo-merek header-logo-terang" style={{ height: 32, width: 'auto' }} />
        <span className="tombol-tema" role="button" tabIndex={0} title="Ganti tema tampilan" data-ganti-tema="1">
          <span className={'opsi-gelap' + (!terang ? ' aktif' : '')}><i className="fa-solid fa-moon" /> <b className="teks-panjang">Gelap</b></span>
          <span className={'opsi-terang' + (terang ? ' aktif' : '')}><i className="fa-solid fa-sun" /> <b className="teks-panjang">Terang</b></span>
        </span>
        <span className="header-user-nama"><i className="fa-solid fa-user-shield" /> <span className="ax-akun"><b>{nama}</b><small>{sesi?.jabatan || 'Admin Engineering'}</small></span></span>
        <a href="/ganti-password" className="header-user-ikon" title="Ganti Password"><i className="fa-solid fa-key" /></a>
        <a href="/logout" className="btn-logout"><i className="fa-solid fa-right-from-bracket" /> Keluar</a>
      </div>
      <PenjagaDiam menit={30} />
    </header>
  );
}
