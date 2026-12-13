// =====================================================================
// LAPORAN KERUSAKAN DARI PRODUKSI + PERUBAHAN OLEH ENGINEERING
// Data asli tetap di Produksi (hanya-baca). Perubahan Engineering (status, teks, jam, tanda berkas,
// analisa downtime) disimpan di tabel produksi_override per id kejadian, dan menimpa tampilan.
// Hanya untuk kode server.
// =====================================================================
import { q, qp } from './db';
import { dmy } from './php';
import { lineBaku } from './format';
import { downtimeProduksi, barisLaporan } from './clients/production';
import { hitungDurasiMenit } from './fungsi';

export const STATUS_GANGGU = 'Mengganggu Produksi';
export const STATUS_TIDAK = 'Tidak Mengganggu Produksi';
export const DAFTAR_STATUS_EDIT = [STATUS_GANGGU, STATUS_TIDAK, 'Preventive', 'Perbaikan', 'Perawatan', 'Pasang Baru'];

let siap = false;
export async function siapkanTabel() {
  if (siap) return;
  await q(`CREATE TABLE IF NOT EXISTS produksi_override (
    event_id text PRIMARY KEY, trouble text, action text, spare_part text, mulai text, selesai text, status text, teknisi text, remarks text,
    ada_berkas int NOT NULL DEFAULT 0, penyebab text, pencegahan text, diubah_oleh text, diubah_pada timestamptz DEFAULT now())`);
  siap = true;
}

const jamWita = (iso) => (iso ? new Date(iso).toLocaleTimeString('id-ID', { timeZone: 'Asia/Makassar', hour: '2-digit', minute: '2-digit', hour12: false }).replace('.', ':') : '');
const isoWita = (iso) => (iso ? new Date(Date.parse(iso) + 8 * 3600000).toISOString().slice(0, 10) : '');
const lineDariLokasi = (loc) => { const m = String(loc ?? '').split('/'); return m.length > 1 ? lineBaku(m[m.length - 1]) : ''; };

/** Baris laporan satu bulan (sudah digabung dengan perubahan Engineering), urut tanggal. */
export async function ambilLaporanProduksi(bulan, tahun) {
  await siapkanTabel();
  const akhir = String(new Date(Date.UTC(tahun, parseInt(bulan, 10), 0)).getUTCDate()).padStart(2, '0');
  const data = await downtimeProduksi(`${tahun}-${bulan}-01`, `${tahun}-${bulan}-${akhir}`);
  const events = data.events ?? [];
  const lineDefault = lineBaku(data.line ?? 'LINE 1');
  const ids = events.map((e) => e.id).filter(Boolean);
  const ov = new Map();
  if (ids.length) for (const r of await qp('SELECT * FROM produksi_override WHERE event_id = ANY(?)', [ids])) ov.set(r.event_id, r);
  return [...events].sort((a, b) => String(a.stoppedAt).localeCompare(String(b.stoppedAt))).map((e) => {
    const b = barisLaporan(e), o = ov.get(e.id) || {};
    const pilih = (k, dasar) => (o[k] !== null && o[k] !== undefined ? o[k] : dasar);
    const dasar = { trouble: b.trouble, action: b.action, sparePart: b.sparePart, status: b.status, teknisi: b.teknisi, remarks: b.remarks,
      mulai: jamWita(e.handlingAt ?? e.stoppedAt), selesai: e.openNow ? '' : jamWita(e.resumedAt) };
    const r = {
      id: e.id, tglIso: isoWita(e.stoppedAt), tglSelIso: isoWita(e.resumedAt) || isoWita(e.stoppedAt), tanggal: dmy(isoWita(e.stoppedAt)),
      mesin: e.machine ?? '', line: lineDariLokasi(e.engReport?.location) || lineDefault,
      trouble: pilih('trouble', dasar.trouble), action: pilih('action', dasar.action), sparePart: pilih('spare_part', dasar.sparePart),
      mulai: pilih('mulai', dasar.mulai), selesai: pilih('selesai', dasar.selesai), masihBerhenti: !!e.openNow && o.selesai == null,
      status: pilih('status', dasar.status), teknisi: pilih('teknisi', dasar.teknisi), remarks: pilih('remarks', dasar.remarks),
      adaBerkas: Number(o.ada_berkas || 0), penyebab: o.penyebab ?? '', pencegahan: o.pencegahan ?? '', diubah: ov.has(e.id), dasar,
    };
    r.durasi = r.masihBerhenti || !r.mulai || !r.selesai ? 0 : hitungDurasiMenit(r.tglIso, r.mulai + ':00', r.tglSelIso, r.selesai + ':00');
    return r;
  });
}

/** Simpan perubahan: hanya kolom yang berbeda dari data Produksi yang disimpan (sisanya terus mengikuti Produksi). */
export async function simpanPerubahan(sesi, id, f, dasar) {
  await siapkanTabel();
  const beda = (k, v) => { const t = String(v ?? '').trim(); return t === String(dasar[k] ?? '').trim() ? null : t; };
  await qp(`INSERT INTO produksi_override (event_id, trouble, action, spare_part, mulai, selesai, status, teknisi, remarks, diubah_oleh, diubah_pada)
            VALUES (?,?,?,?,?,?,?,?,?,?, now())
            ON CONFLICT (event_id) DO UPDATE SET trouble=EXCLUDED.trouble, action=EXCLUDED.action, spare_part=EXCLUDED.spare_part, mulai=EXCLUDED.mulai,
              selesai=EXCLUDED.selesai, status=EXCLUDED.status, teknisi=EXCLUDED.teknisi, remarks=EXCLUDED.remarks, diubah_oleh=EXCLUDED.diubah_oleh, diubah_pada=now()`,
    [id, beda('trouble', f.trouble), beda('action', f.action), beda('sparePart', f.sparePart), beda('mulai', f.mulai), beda('selesai', f.selesai),
      beda('status', f.status), beda('teknisi', f.teknisi), beda('remarks', f.remarks), sesi?.nama_lengkap || sesi?.username || '-']);
}
export async function setBerkas(id, nilai) {
  await siapkanTabel();
  await qp('INSERT INTO produksi_override (event_id, ada_berkas) VALUES (?,?) ON CONFLICT (event_id) DO UPDATE SET ada_berkas = EXCLUDED.ada_berkas', [id, nilai]);
}
export async function setAnalisa(id, penyebab, pencegahan) {
  await siapkanTabel();
  await qp('INSERT INTO produksi_override (event_id, penyebab, pencegahan) VALUES (?,?,?) ON CONFLICT (event_id) DO UPDATE SET penyebab = EXCLUDED.penyebab, pencegahan = EXCLUDED.pencegahan', [id, penyebab, pencegahan]);
}
export async function kembalikanKeProduksi(id) {
  await siapkanTabel();
  await qp('UPDATE produksi_override SET trouble=NULL, action=NULL, spare_part=NULL, mulai=NULL, selesai=NULL, status=NULL, teknisi=NULL, remarks=NULL WHERE event_id = ?', [id]);
}
