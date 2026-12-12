// LOG AKTIVITAS (terjemahan log-aktivitas.php)
import { qp, qp1, q } from '@/lib/db';
import { htmlRes, alihkan } from '@/lib/php';
import { sidebarLengkap, selesaikan } from '@/lib/kerangka';
import { sesiAdmin } from '@/lib/fungsi';
import { sekarangWita } from '@/lib/format';
import { tplLogAktivitas } from '@/lib/hal/tpl-log-aktivitas';

export const dynamic = 'force-dynamic';
const PETA = { TAMBAH: ['#10b981', 'rgba(16,185,129,0.15)'], SIMPAN: ['#FFC800', 'rgba(255,200,0,0.15)'], UBAH: ['#fbbf24', 'rgba(245,158,11,0.15)'], HAPUS: ['#f87171', 'rgba(239,68,68,0.15)'],
  NONAKTIFKAN: ['#f87171', 'rgba(239,68,68,0.15)'], AKTIFKAN: ['#34d399', 'rgba(16,185,129,0.15)'], UPLOAD: ['#c084fc', 'rgba(168,85,247,0.15)'], 'GANTI SPAREPART': ['#34d399', 'rgba(16,185,129,0.15)'],
  LOGIN: ['#94a3b8', 'rgba(148,163,184,0.15)'], LOGOUT: ['#94a3b8', 'rgba(148,163,184,0.15)'], 'LOGIN GAGAL': ['#f87171', 'rgba(239,68,68,0.15)'] };
const warnaAksi = (a) => PETA[a] ?? ['#cbd5e1', 'rgba(148,163,184,0.15)'];

export async function GET(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const sp = new URL(req.url).searchParams, now = sekarangWita();
  const tgl30 = new Date(Date.parse(now.tanggal + 'T00:00:00Z') - 30 * 86400000).toISOString().slice(0, 10);
  const pola = /^\d{4}-\d{2}-\d{2}$/;
  const dari = pola.test(sp.get('dari') ?? '') ? sp.get('dari') : tgl30, sampai = pola.test(sp.get('sampai') ?? '') ? sp.get('sampai') : now.tanggal;
  const t = (k) => String(sp.get(k) ?? '').trim();
  const fUser = t('user'), fModul = t('modul'), fAksi = t('aksi'), fCari = t('cari');
  let tabelAda = true, logs = [], daftarUser = [], daftarModul = [], daftarAksi = [], ringkas = { total: 0, hapus: 0, ubah: 0, login_gagal: 0 };
  try {
    let where = "WHERE waktu >= ?::date AND waktu < (?::date + INTERVAL '1 day')"; const p = [dari, sampai];
    if (fUser) { where += ' AND nama_user = ?'; p.push(fUser); }
    if (fModul) { where += ' AND modul = ?'; p.push(fModul); }
    if (fAksi) { where += ' AND aksi = ?'; p.push(fAksi); }
    if (fCari) { where += ' AND (keterangan ILIKE ? OR id_data ILIKE ?)'; p.push(`%${fCari}%`, `%${fCari}%`); }
    logs = await qp(`SELECT * FROM log_aktivitas ${where} ORDER BY waktu DESC, id_log DESC LIMIT 500`, p);
    const r = await qp1(`SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE aksi IN ('HAPUS','NONAKTIFKAN')) AS hapus, COUNT(*) FILTER (WHERE aksi = 'UBAH') AS ubah,
                         COUNT(*) FILTER (WHERE aksi = 'LOGIN GAGAL') AS login_gagal FROM log_aktivitas ${where}`, p);
    ringkas = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Number(v) || 0]));
    daftarUser = (await q('SELECT DISTINCT nama_user FROM log_aktivitas ORDER BY nama_user')).map((x) => x.nama_user);
    daftarModul = (await q('SELECT DISTINCT modul FROM log_aktivitas ORDER BY modul')).map((x) => x.modul);
    daftarAksi = (await q('SELECT DISTINCT aksi FROM log_aktivitas ORDER BY aksi')).map((x) => x.aksi);
  } catch { tabelAda = false; }
  const html = await tplLogAktivitas({ sesi, sidebarHtml: () => sidebarLengkap(req), dari, sampai, fUser, fModul, fAksi, fCari, tabelAda, logs, daftarUser, daftarModul, daftarAksi, ringkas, warnaAksi });
  return htmlRes(selesaikan(html, sesi));
}
