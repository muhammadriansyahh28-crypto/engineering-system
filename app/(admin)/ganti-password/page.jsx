// Ganti password (pengganti ganti-password.php)
import Kepala from '@/components/Kepala';
import { wajibAdmin } from '@/lib/auth';
import FormGanti from './Form';

export const metadata = { title: 'Ganti Password - DIGITAL-ENGINEERING' };

export default async function GantiPassword() {
  const sesi = await wajibAdmin();
  return (
    <>
      <Kepala judul="Ganti Password" />
      <div className="content-body">
        <div className="panel" style={{ maxWidth: 480, margin: '0 auto' }}>
          <h2 style={{ fontSize: 16, color: '#fff', margin: '0 0 6px' }}><i className="fa-solid fa-key" style={{ color: 'var(--sky)' }} /> Ganti Password Akun</h2>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', margin: '0 0 18px' }}>
            Akun: <strong style={{ color: '#fff' }}>{sesi.nama_lengkap}</strong> (username: {sesi.username})
          </p>
          <FormGanti wajib={!!sesi.wajibGanti} />
        </div>
      </div>
    </>
  );
}
