// =====================================================================
// KONVERSI DATA phpMyAdmin (MySQL/MariaDB) -> NEON POSTGRES
// Pemakaian:  node scripts/konversi-mysql.mjs db_mantis.sql database/mantis-neon.sql
// Hasilnya (1 file) tinggal ditempel di Neon > SQL Editor lalu Run.
// =====================================================================
import fs from 'node:fs';
import path from 'node:path';

const [, , masuk, keluar = 'database/mantis-neon.sql'] = process.argv;
if (!masuk) { console.error('Pakai: node scripts/konversi-mysql.mjs <file.sql> [hasil.sql]'); process.exit(1); }
const teks = fs.readFileSync(masuk, 'utf8');
const skema = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'database', 'schema.sql'), 'utf8');

// Urutan isi tabel (tabel induk dulu, supaya foreign key tidak gagal)
const URUTAN = ['users', 'karyawan_mpi', 'mesin', 'sp_mesin', 'riwayat_perbaikan', 'monitoring_sparepart', 'laporan_workshop',
  'log_ketukan_workshop', 'bast_tooling', 'bast_tooling_detail', 'bast_tooling_penerima', 'hari_libur', 'permohonan_cuti',
  'surat_jalan_cuti', 'surat_ijin_keluar', 'surat_keterlambatan', 'pr_dokumen', 'pr_barang', 'login_gagal', 'log_aktivitas',
  'log_perubahan', 'tempat_sampah'];
// Kolom primary key SERIAL (untuk menyetel nomor urut berikutnya)
const PK = { users: 'id_user', karyawan_mpi: 'id_karyawan', mesin: 'id_mesin', sp_mesin: 'id_sp_mesin', riwayat_perbaikan: 'id_perbaikan',
  monitoring_sparepart: 'id_sparepart', laporan_workshop: 'id_workshop', log_ketukan_workshop: 'id_log', bast_tooling: 'id_bast',
  bast_tooling_detail: 'id_detail', bast_tooling_penerima: 'id_penerima', permohonan_cuti: 'id_cuti', surat_jalan_cuti: 'id_sjc',
  surat_ijin_keluar: 'id_ijin', surat_keterlambatan: 'id_telat', pr_dokumen: 'id_pr', pr_barang: 'id_item', login_gagal: 'id_gagal',
  log_aktivitas: 'id_log', log_perubahan: 'id_perubahan', tempat_sampah: 'id_arsip' };
// Kolom bertipe TIMESTAMP di MySQL: phpMyAdmin menyimpannya dalam UTC (+00:00), diubah ke WITA (+8 jam)
const KOLOM_UTC = { hari_libur: ['dibuat_pada'], login_gagal: ['waktu'], log_perubahan: ['diubah_pada'], monitoring_sparepart: ['created_at'],
  pr_dokumen: ['created_at'], sp_mesin: ['created_at'], tempat_sampah: ['dihapus_pada'] };

// ---------- Pembaca nilai MySQL ----------
function bacaNilai(s, i) {
  // mengembalikan { baris: [[...nilai]], akhir }
  const baris = []; let n = i;
  const lewatiSpasi = () => { while (/\s|,/.test(s[n])) n++; };
  for (;;) {
    lewatiSpasi();
    if (s[n] === ';') return { baris, akhir: n + 1 };
    if (s[n] !== '(') throw new Error('Format tidak dikenali di posisi ' + n + ': ' + s.slice(n, n + 40));
    n++; const isi = [];
    for (;;) {
      while (s[n] === ' ' || s[n] === '\n' || s[n] === '\r' || s[n] === '\t') n++;
      if (s[n] === "'") {
        n++; let v = '';
        for (;;) {
          const c = s[n];
          if (c === '\\') { const d = s[n + 1]; v += ({ n: '\n', r: '\r', t: '\t', 0: '\0', Z: '\x1a' }[d] ?? d); n += 2; }
          else if (c === "'" && s[n + 1] === "'") { v += "'"; n += 2; }
          else if (c === "'") { n++; break; }
          else { v += c; n++; }
        }
        isi.push(v);
      } else {
        let m = n; while (s[m] !== ',' && s[m] !== ')') m++;
        const raw = s.slice(n, m).trim(); n = m;
        isi.push(raw.toUpperCase() === 'NULL' ? null : raw);
      }
      while (s[n] === ' ') n++;
      if (s[n] === ',') { n++; continue; }
      if (s[n] === ')') { n++; break; }
    }
    baris.push(isi);
  }
}

const data = {};   // tabel -> { kolom, baris }
const re = /INSERT INTO `([a-z_0-9]+)` \(([^)]*)\) VALUES/g;
let m;
while ((m = re.exec(teks))) {
  const tabel = m[1];
  const kolom = m[2].split(',').map(k => k.trim().replace(/`/g, ''));
  const { baris, akhir } = bacaNilai(teks, re.lastIndex);
  re.lastIndex = akhir;
  (data[tabel] ??= { kolom, baris: [] }).baris.push(...baris);
}

const tambah8Jam = (v) => {
  const d = new Date(v.replace(' ', 'T') + 'Z');
  if (isNaN(d)) return v;
  d.setUTCHours(d.getUTCHours() + 8);
  return d.toISOString().slice(0, 19).replace('T', ' ');
};
const lit = (v) => {
  if (v === null) return 'NULL';
  if (/^0000-00-00/.test(v)) return 'NULL';
  return "'" + String(v).replace(/\0/g, '').replace(/'/g, "''") + "'";
};

let out = '-- =====================================================================\n'
  + '-- DIGITAL-ENGINEERING: STRUKTUR + DATA UNTUK NEON POSTGRES (dibuat otomatis)\n'
  + '-- Tempel seluruh isi file ini di Neon Console > SQL Editor, lalu klik Run.\n'
  + '-- =====================================================================\n\n'
  + "DO $$ BEGIN EXECUTE format('ALTER DATABASE %I SET timezone TO %L', current_database(), 'Asia/Makassar'); END $$;\n"
  + "SET timezone TO 'Asia/Makassar';\n\n" + skema + '\n\nBEGIN;\n';

const ringkas = [];
for (const tabel of [...URUTAN, ...Object.keys(data).filter(t => !URUTAN.includes(t))]) {
  const d = data[tabel]; if (!d) continue;
  const utc = KOLOM_UTC[tabel] || [];
  const idxUtc = utc.map(k => d.kolom.indexOf(k)).filter(x => x >= 0);
  out += `\n-- ${tabel} (${d.baris.length} baris)\n`;
  for (let i = 0; i < d.baris.length; i += 200) {
    const potong = d.baris.slice(i, i + 200).map(r => '(' + r.map((v, j) => lit(v !== null && idxUtc.includes(j) ? tambah8Jam(v) : v)).join(', ') + ')');
    out += `INSERT INTO ${tabel} (${d.kolom.join(', ')}) VALUES\n${potong.join(',\n')};\n`;
  }
  ringkas.push(`${tabel}: ${d.baris.length}`);
}
out += '\n-- Setel nomor urut (ID) berikutnya\n';
for (const [t, k] of Object.entries(PK)) out += `SELECT setval(pg_get_serial_sequence('${t}', '${k}'), COALESCE((SELECT MAX(${k}) FROM ${t}), 0) + 1, false);\n`;
out += 'COMMIT;\n';

fs.mkdirSync(path.dirname(keluar), { recursive: true });
fs.writeFileSync(keluar, out);
console.log('Selesai ->', keluar, '\n' + ringkas.join('\n'));
