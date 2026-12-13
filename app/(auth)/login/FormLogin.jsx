'use client';
import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { prosesLogin } from './actions';

function TombolMasuk() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={'btn' + (pending ? ' proses' : '')} id="tombolMasuk">
      {pending ? <><i className="fa-solid fa-spinner fa-spin" /> Memeriksa akun...</> : <><i className="fa-solid fa-right-to-bracket" /> Login</>}
    </button>
  );
}

export default function FormLogin({ next, timeout, app = '' }) {
  const [state, aksi] = useActionState(prosesLogin, { error: '', mode: '' });
  const [mode, setMode] = useState(app === 'teknisi' ? 'teknisi' : app === 'admin' ? 'admin' : (state.mode || 'admin'));
  const [lihat, setLihat] = useState(false);
  const [caps, setCaps] = useState(false);
  const cekCaps = (e) => e.getModifierState && setCaps(e.getModifierState('CapsLock'));
  const pilih = (m) => { setMode(m); setTimeout(() => document.getElementById(m === 'teknisi' ? 'pin' : 'username')?.focus(), 30); };

  return (
    <>
      {timeout && !state.error && (
        <div className="alert alert-kuning"><i className="fa-solid fa-clock" /> <span>Anda keluar otomatis karena tidak ada aktivitas selama 30 menit. Silakan masuk kembali.</span></div>
      )}
      {!app && <div className="pilih-mode" role="tablist">
        <button type="button" role="tab" aria-selected={mode === 'admin'} className={mode === 'admin' ? 'on' : ''} onClick={() => pilih('admin')}><i className="fa-solid fa-user-shield" /> Admin</button>
        <button type="button" role="tab" aria-selected={mode === 'teknisi'} className={mode === 'teknisi' ? 'on' : ''} onClick={() => pilih('teknisi')} id="tabTeknisi"><i className="fa-solid fa-helmet-safety" /> Teknisi Workshop</button>
      </div>}
      {state.error && <div className="alert alert-merah"><i className="fa-solid fa-circle-exclamation" /> <span>{state.error}</span></div>}
      <form action={aksi} id="formLogin" key={mode}>
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="mode" value={mode} />
        {mode === 'admin' ? (
          <>
            <div className="field">
              <label htmlFor="username">Username</label>
              <i className="fa-solid fa-user ik" />
              <input type="text" id="username" name="username" required autoFocus placeholder="Username" autoComplete="username" />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <i className="fa-solid fa-lock ik" />
              <input type={lihat ? 'text' : 'password'} id="password" name="password" required placeholder="Password" autoComplete="current-password" onKeyDown={cekCaps} onKeyUp={cekCaps} />
              <button type="button" className="mata" title="Lihat password" aria-label="Lihat password" onClick={() => setLihat(!lihat)}>
                <i className={'fa-solid ' + (lihat ? 'fa-eye-slash' : 'fa-eye')} />
              </button>
              <div className={'caps' + (caps ? ' tampil' : '')}><i className="fa-solid fa-triangle-exclamation" /> Caps Lock aktif</div>
            </div>
          </>
        ) : (
          <><div className="field">
            <label htmlFor="pin">PIN Kasie Workshop</label>
            <i className="fa-solid fa-key ik" />
            <input type="password" id="pin" name="pin" required autoFocus inputMode="numeric" pattern="[0-9]*" maxLength={6} placeholder="PIN Teknisi" autoComplete="off" className="input-pin" />
          </div>
          <div className="ket-pin">Masuk ke halaman HP Teknisi Workshop (input pekerjaan harian).</div></>
        )}
        <TombolMasuk />
      </form>
    </>
  );
}
