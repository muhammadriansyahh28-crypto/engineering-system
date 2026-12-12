'use client';
import { useActionState } from 'react';
import { gantiPassword } from './actions';

const lbl = { display: 'block', fontSize: 11, fontWeight: 650, color: 'var(--text-muted)', marginBottom: 5 };

export default function FormGanti({ wajib }) {
  const [st, aksi, proses] = useActionState(gantiPassword, { tipe: '', pesan: '' });
  return (
    <>
      {wajib && st.tipe !== 'berhasil' && (
        <div style={{ padding: '12px 16px', marginBottom: 14, borderRadius: 12, background: 'rgba(247,208,48,.12)', border: '1px solid rgba(247,208,48,.45)', color: '#fde68a', fontSize: 13 }}>
          <i className="fa-solid fa-triangle-exclamation" /> <b>Password bawaan harus diganti</b> sebelum memakai sistem. Isi password lama dengan password bawaan, lalu buat password baru (minimal 8 karakter).
        </div>
      )}
      {st.pesan && (
        <div style={{ padding: '11px 14px', borderRadius: 9, marginBottom: 16, fontSize: 13, fontWeight: 600, ...(st.tipe === 'berhasil'
          ? { background: 'rgba(16,185,129,0.15)', border: '1px solid #10b981', color: '#34d399' }
          : { background: 'rgba(239,68,68,0.15)', border: '1px solid #ef4444', color: '#fca5a5' }) }}>
          {st.pesan} {st.tipe === 'berhasil' && wajib && <a href="/dashboard-utama" style={{ color: '#FFD940' }}>Lanjut ke Dashboard →</a>}
        </div>
      )}
      <form action={aksi} autoComplete="off">
        <label style={lbl}>Password Lama</label>
        <input type="password" name="password_lama" className="form-control" required style={{ marginBottom: 14 }} />
        <label style={lbl}>Password Baru (min. 8 karakter)</label>
        <input type="password" name="password_baru" className="form-control" minLength={8} required style={{ marginBottom: 14 }} />
        <label style={lbl}>Ulangi Password Baru</label>
        <input type="password" name="password_ulang" className="form-control" minLength={8} required style={{ marginBottom: 20 }} />
        <button type="submit" className="btn-action" disabled={proses} style={{ width: '100%', justifyContent: 'center', padding: 12 }}>
          <i className={'fa-solid ' + (proses ? 'fa-spinner fa-spin' : 'fa-floppy-disk')} /> Simpan Password Baru
        </button>
      </form>
    </>
  );
}
