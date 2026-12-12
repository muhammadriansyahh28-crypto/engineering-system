'use client';
// Sidebar kiri (pengganti sidebar.php)
import { usePathname, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { MENU, MENU_BAWAH, HALAMAN_GRUP } from './menu';

function aktif(href, path, sp) {
  const [p, qs] = href.split('?');
  if (p !== path) return false;
  const harap = new URLSearchParams(qs || '');
  if (p === '/monitoring-sparepart') return (sp.get('line') || '') === (harap.get('line') || '');
  if (p === '/permintaan-barang') return (sp.get('tab') === 'rekapan') === (harap.get('tab') === 'rekapan');
  return true;
}

export default function Sidebar({ jmlAlert = 0 }) {
  const path = usePathname();
  const sp = useSearchParams();
  const grupAktif = MENU.find((g) => g.sub.some(([, h]) => h.split('?')[0] === path) || (HALAMAN_GRUP[g.id] || []).includes(path))?.id;
  const [terbuka, setTerbuka] = useState(grupAktif ? [grupAktif] : []);
  const balik = (id) => setTerbuka((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));

  return (
    <>
      <button type="button" className="tombol-menu-hp" onClick={() => window.mantisToggleMenu?.()} aria-label="Buka menu"><i className="fa-solid fa-bars" /></button>
      <div className="lapisan-menu-hp" onClick={() => window.mantisToggleMenu?.(false)} />
      <aside className="sidebar">
        <div className="sidebar-brand">
          <i className="fa-solid fa-gears" />
          <div className="sidebar-brand-teks"><span>DIGITAL-ENGINEERING</span><small>Engineering &amp; Sipil</small></div>
        </div>
        <nav className="nav-menu">
          <a href="/dashboard-utama" className={'nav-item' + (path === '/dashboard-utama' ? ' active' : '')} style={{ marginBottom: 8 }}>
            <i className="fa-solid fa-house" /><span>Dashboard Utama</span>
          </a>
          {MENU.map((g) => (
            <div key={g.id} className={'nav-group' + (terbuka.includes(g.id) ? ' open' : '') + (grupAktif === g.id ? ' active' : '')}>
              <div className="nav-group-title" onClick={() => balik(g.id)}>
                <div className="group-label">
                  <i className={'fa-solid ' + g.ikon} /><span>{g.judul}</span>
                  {g.badge && jmlAlert > 0 && (
                    <span style={{ background: '#ef4444', color: '#fff', fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 10, marginLeft: 4 }}>{jmlAlert}</span>
                  )}
                </div>
                <i className="fa-solid fa-chevron-down arrow-icon" />
              </div>
              <div className="nav-submenu">
                {g.sub.map(([label, href, ikon]) => (
                  <a key={href} href={href} className={'nav-item' + (aktif(href, path, sp) ? ' active' : '')}>
                    <i className={'fa-solid ' + ikon} /><span>{label}</span>
                  </a>
                ))}
              </div>
            </div>
          ))}
          {MENU_BAWAH.map(([label, href, ikon], i) => (
            <a key={href} href={href} className={'nav-item' + (path === href ? ' active' : '')} style={i === 0 ? { marginTop: 8 } : undefined}>
              <i className={'fa-solid ' + ikon} /><span>{label}</span>
            </a>
          ))}
        </nav>
      </aside>
    </>
  );
}
