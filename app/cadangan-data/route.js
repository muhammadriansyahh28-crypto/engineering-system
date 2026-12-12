// CADANGAN DATA (terjemahan cadangan-data.php) — unduh seluruh isi database menjadi satu berkas .sql
import { q, qNilai } from '@/lib/db';
import { htmlRes, alihkan, bacaPost } from '@/lib/php';
import { sidebarLengkap, selesaikan } from '@/lib/kerangka';
import { sesiAdmin, namaPengguna } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { sekarangWita } from '@/lib/format';
import { tplCadangan } from '@/lib/hal/tpl-cadangan';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;
export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }
const qi = (n) => '"' + String(n).replace(/"/g, '""') + '"';
const nilaiSql = (v) => (v === null || v === undefined ? 'NULL' : typeof v === 'number' || typeof v === 'bigint' ? String(v) : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE')
  : "'" + (typeof v === 'object' ? JSON.stringify(v) : String(v)).replace(/'/g, "''") + "'");

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const now = sekarangWita();
  if (isPost && (await bacaPost(req)).post.aksi === 'unduh') {
    const semua = (await q("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name")).map((r) => r.table_name);
    // Urutkan: tabel induk dulu (foreign key), supaya bisa dipulihkan tanpa hak superuser
    const fk = await q(`SELECT c.conrelid::regclass::text AS anak, c.confrelid::regclass::text AS induk FROM pg_constraint c
                        JOIN pg_namespace n ON n.oid = c.connamespace WHERE c.contype = 'f' AND n.nspname = 'public'`);
    const tabel = [], sudah = new Set();
    const kunjungi = (t, jejak = new Set()) => {
      if (sudah.has(t) || jejak.has(t)) return; jejak.add(t);
      for (const f of fk) if (f.anak.replace(/"/g, '') === t && f.induk.replace(/"/g, '') !== t) kunjungi(f.induk.replace(/"/g, ''), jejak);
      sudah.add(t); tabel.push(t);
    };
    semua.forEach((t) => kunjungi(t));
    let o = `-- Cadangan database DIGITAL-ENGINEERING (PostgreSQL / Neon)\n-- Dibuat: ${now.tanggal.split('-').reverse().join('/')} ${now.jam.slice(0, 5)} WITA oleh ${namaPengguna(sesi)}\n`
      + '-- Pulihkan: Neon > SQL Editor. Bila database masih kosong, jalankan dulu database/schema.sql, lalu jalankan berkas ini.\n\n'
      + "SET client_encoding = 'UTF8';\nBEGIN;\n\n-- Kosongkan dulu (urutan anak -> induk)\n" + [...tabel].reverse().map((t) => `DELETE FROM ${qi(t)};`).join('\n') + '\n\n';
    let jml = 0;
    for (const t of tabel) {
      const pk = await q(`SELECT a.attname AS kolom, pg_get_serial_sequence($1, a.attname) AS seq FROM pg_index i JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
                          WHERE i.indrelid = $1::regclass AND i.indisprimary`, [`public.${t}`]);
      o += `-- ----------------------------\n-- Tabel: ${t}\n`;
      const rows = await q(`SELECT * FROM ${qi(t)}`);
      for (let i = 0; i < rows.length; i += 100) {
        const b = rows.slice(i, i + 100), kol = Object.keys(b[0]);
        o += `INSERT INTO ${qi(t)} (${kol.map(qi).join(',')}) VALUES\n` + b.map((r) => '(' + kol.map((k) => nilaiSql(r[k])).join(',') + ')').join(',\n') + ';\n';
      }
      jml += rows.length;
      for (const p of pk) if (p.seq) o += `SELECT setval('${p.seq}', COALESCE((SELECT MAX(${qi(p.kolom)}) FROM ${qi(t)}), 1));\n`;
      o += '\n';
    }
    o += `COMMIT;\n-- Selesai: ${tabel.length} tabel, ${jml} baris\n`;
    await catatLog(sesi, { aksi: 'BACKUP', keterangan: `Unduh cadangan database: ${tabel.length} tabel, ${jml} baris`, modul: 'Cadangan Data', halaman: 'cadangan-data' });
    const nama = `digital-engineering-${now.tanggal}_${now.jam.slice(0, 5).replace(':', '')}.sql`;
    return new Response(o, { headers: { 'Content-Type': 'application/sql; charset=utf-8', 'Content-Disposition': `attachment; filename="${nama}"`, 'Cache-Control': 'no-store' } });
  }
  let riwayat = [], terakhir = null;
  try { riwayat = await q("SELECT waktu, nama_user, keterangan FROM log_aktivitas WHERE aksi = 'BACKUP' ORDER BY waktu DESC LIMIT 10"); terakhir = riwayat[0]?.waktu ?? null; } catch {}
  const hari = terakhir ? Math.floor((Date.parse(`${now.tanggal}T${now.jam}Z`) - Date.parse(String(terakhir).replace(' ', 'T').slice(0, 19) + 'Z')) / 86400000) : null;
  const jmlTabel = Number(await qNilai("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'"));
  const html = await tplCadangan({ sesi, sidebarHtml: () => sidebarLengkap(req), judulHalaman: 'Cadangan Data', riwayat, terakhir, hari, jmlTabel });
  return htmlRes(selesaikan(html, sesi));
}
