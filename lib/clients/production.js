// =====================================================================
// SAMBUNGAN KE SISTEM PRODUKSI (AXEL Produksi, API v1)
// - Hanya dipanggil dari kode server (route.js), JANGAN dari browser,
//   supaya kunci API tidak pernah sampai ke HP / komputer pengguna.
// - Env: PRODUCTION_API_URL (mis. https://sistemproduksi-axel.vercel.app)
//        PRODUCTION_API_KEY (kunci dari admin Produksi, pasangan "engineering:<kunci>")
// - Batas tunggu 5 detik. Galat dilempar sebagai Error berisi pesan singkat.
// - Dokumentasi endpoint: docs/API.md di repo Produksi.
// =====================================================================
// Catatan: file ini hanya di-import oleh route.js (server). Jangan di-import dari skrip halaman.

const BATAS_MS = 5000;

export const produksiTersambung = () => Boolean(process.env.PRODUCTION_API_URL && process.env.PRODUCTION_API_KEY);

const cacheGet = new Map();   // hasil GET terakhir yang berhasil: dipakai bila Produksi sedang lambat / tidak menjawab
const COBA = 2, BATAS_TIAP_COBA_MS = 8000;

/** Panggil GET /api/v1<path> di sistem Produksi. Hasil = isi "data". Mencoba ulang 1x bila lambat / gagal sementara;
 *  bila tetap gagal dan ada hasil lama (maks. 30 menit), hasil lama dipakai agar halaman tetap terbuka. */
export async function produksi(path, params = {}) {
  const base = process.env.PRODUCTION_API_URL;
  const key = process.env.PRODUCTION_API_KEY;
  if (!base || !key) throw new Error('Sambungan ke Produksi belum diatur (PRODUCTION_API_URL / PRODUCTION_API_KEY).');
  const url = new URL('/api/v1' + path, base);
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  const kunciCache = url.toString();
  let galat = null;
  for (let i = 0; i < COBA; i++) {
    try {
      const res = await fetch(url, { headers: { 'x-api-key': key, accept: 'application/json' }, signal: AbortSignal.timeout(BATAS_TIAP_COBA_MS), cache: 'no-store' });
      const body = await res.json().catch(() => null);
      if (res.status === 401) throw Object.assign(new Error('Kunci API Produksi ditolak. Periksa PRODUCTION_API_KEY.'), { tetap: true });
      if (!res.ok || !body?.ok) { galat = new Error(body?.error || `Produksi menjawab ${res.status}.`); if (res.status < 500) throw Object.assign(galat, { tetap: true }); continue; }
      cacheGet.set(kunciCache, { data: body.data, waktu: Date.now() });
      return body.data;
    } catch (err) {
      if (err.tetap) { galat = err; break; }
      galat = new Error(err?.name === 'TimeoutError' ? `Produksi tidak menjawab dalam ${BATAS_TIAP_COBA_MS / 1000} detik.` : (err?.message && !/fetch failed/i.test(err.message) ? err.message : 'Produksi tidak bisa dihubungi.'));
    }
  }
  const lama = cacheGet.get(kunciCache);
  if (lama && Date.now() - lama.waktu < 30 * 60 * 1000 && !galat?.tetap) return lama.data;
  throw galat;
}

/** Kejadian mesin berhenti Line 1 (from/to = 'YYYY-MM-DD' WITA, paling lama 31 hari). */
export const downtimeProduksi = (from, to) => produksi('/downtime/events', { from, to });
/** Rekap per mesin Line 1. */
export const ringkasanDowntimeProduksi = (from, to) => produksi('/downtime/summary', { from, to });

// ---------------------------------------------------------------------
// PENYERAGAMAN PENULISAN (agar sama dengan tabel Laporan Kerusakan Engineering)
// ---------------------------------------------------------------------
/** Pilihan "Apa yang dikerjakan?" di aplikasi Produksi = isi kolom Action. Penulisan baku: */
export const DAFTAR_ACTION = ['Pemeriksaan', 'Perbaikan', 'Penggantian', 'Penyetelan', 'Pembersihan', 'Pelumasan', 'Lainnya'];
/** Isi kolom Status, sama dengan STATUS_LIST di halaman Laporan Kerusakan. */
export const DAFTAR_STATUS = ['Mengganggu Produksi', 'Tidak Mengganggu Produksi', 'Preventive'];

const ALIAS_ACTION = [
  [/^(pemeriksaan|periksa|inspeksi|cek|inspect)/i, 'Pemeriksaan'],
  [/^(perbaikan|perbaiki|repair)/i, 'Perbaikan'],
  [/^(penggantian|ganti|replace)/i, 'Penggantian'],
  [/^(penyetelan|setel|adjust)/i, 'Penyetelan'],
  [/^(pembersihan|bersih|clean)/i, 'Pembersihan'],
  [/^(pelumasan|lumas|grease|lube)/i, 'Pelumasan'],
];
/** Ubah teks tindak lanjut dari Produksi ke salah satu DAFTAR_ACTION. Kosong -> ''. Tidak dikenal -> 'Lainnya'. */
export function normalisasiAction(v) {
  const t = String(v ?? '').trim();
  if (!t) return '';
  for (const [re, nama] of ALIAS_ACTION) if (re.test(t)) return nama;
  return 'Lainnya';
}
/** Ubah status dari Produksi ke salah satu DAFTAR_STATUS. Kosong/tidak dikenal -> ''. */
export function normalisasiStatus(v) {
  const t = String(v ?? '').trim().toLowerCase();
  if (!t) return '';
  if (t.startsWith('preventive') || t.startsWith('preventif')) return 'Preventive';
  if (t.startsWith('tidak')) return 'Tidak Mengganggu Produksi';
  if (t.startsWith('mengganggu')) return 'Mengganggu Produksi';
  return '';
}
const OUTCOME_KE_ACTION = { perbaikan: 'Perbaikan', inspeksi: 'Pemeriksaan' };

/**
 * Ubah satu kejadian dari API Produksi menjadi baris tabel Laporan (kolom: Trouble, Action, Spare Part,
 * Status, Nama Teknisi, Remarks). Field baru dari Produksi: trouble, action, actionNote, sparePart,
 * status, technician, remarks. Bila belum dikirim, nilainya kosong ('') dan ditampilkan "-".
 * Untuk Action, sebelum field `action` tersedia dipakai `outcome` (perbaikan/inspeksi) bila ada.
 */
export function barisLaporan(e) {
  const action = normalisasiAction(e.action ?? e.tindakLanjut) || OUTCOME_KE_ACTION[e.outcome] || '';
  const catatan = String(e.actionNote ?? e.tindakLanjutCatatan ?? '').trim();
  return {
    trouble: String(e.trouble ?? e.engReport?.trouble ?? '').trim(),
    action: action && catatan ? `${action} — ${catatan}` : action,
    sparePart: String(e.sparePart ?? '').trim(),
    // Status: pakai isi Produksi apa adanya (mis. Perbaikan, Perawatan, Pasang Baru, Preventive); cadangan: engReport.status
    status: normalisasiStatus(e.status) || String(e.status ?? '').trim() || String(e.engReport?.status ?? '').trim(),
    teknisi: String(e.technician ?? e.engReport?.namaTeknisi ?? '').trim(),
    remarks: String(e.remarks ?? e.engReport?.remarks ?? '').trim(),
  };
}

/** Form Permintaan Perbaikan (FPP) Mesin & Tooling beserta status tanda tangannya (from/to = 'YYYY-MM-DD'). */
export const fppProduksi = (from, to) => produksi('/fpp', { from, to });

// ---------------------------------------------------------------------
// PABRIK 3D LINE 1 (data langsung + token iframe). Hanya untuk kode server.
// ---------------------------------------------------------------------
const cacheLive = { etag: '', data: null, diambil: 0, berhasilPada: 0 };

/**
 * Data langsung Pabrik 3D Line 1. Memakai ETag: 304 = pakai data terakhir yang tersimpan di server.
 * Hasil: { ok:true, data, diambilPada, berhasilPada } atau { ok:false, error, berhasilPada }.
 * Saat gagal, data lama TIDAK dikirim sebagai data baru.
 */
export async function liveProduksi() {
  const base = process.env.PRODUCTION_API_URL, key = process.env.PRODUCTION_API_KEY;
  if (!base || !key) return { ok: false, error: 'Sambungan ke Produksi belum diatur.', berhasilPada: cacheLive.berhasilPada };
  if (cacheLive.data && Date.now() - cacheLive.diambil < 15000) return { ok: true, data: cacheLive.data, berhasilPada: cacheLive.berhasilPada };
  try {
    const headers = { 'x-api-key': key, accept: 'application/json' };
    if (cacheLive.etag && cacheLive.data) headers['if-none-match'] = cacheLive.etag;
    const res = await fetch(new URL('/api/v1/pabrik3d/live', base), { headers, signal: AbortSignal.timeout(BATAS_MS), cache: 'no-store' });
    if (res.status === 304 && cacheLive.data) { cacheLive.diambil = cacheLive.berhasilPada = Date.now(); return { ok: true, data: cacheLive.data, berhasilPada: cacheLive.berhasilPada }; }
    const body = await res.json().catch(() => null);
    if (!res.ok || !body?.ok) throw new Error(res.status === 401 ? 'Kunci API Produksi ditolak.' : body?.error || `Produksi menjawab ${res.status}.`);
    cacheLive.etag = res.headers.get('etag') || ''; cacheLive.data = body.data; cacheLive.diambil = cacheLive.berhasilPada = Date.now();
    return { ok: true, data: body.data, berhasilPada: cacheLive.berhasilPada };
  } catch (err) {
    return { ok: false, error: err?.name === 'TimeoutError' ? 'Produksi tidak menjawab dalam 5 detik.' : (err?.message || 'Produksi tidak bisa dihubungi.'), berhasilPada: cacheLive.berhasilPada };
  }
}

/** Minta token iframe Pabrik 3D (berlaku 12 jam). Hasil: { token, expiresAt }. */
export async function tokenEmbedProduksi() {
  const base = process.env.PRODUCTION_API_URL, key = process.env.PRODUCTION_API_KEY;
  if (!base || !key) throw new Error('Sambungan ke Produksi belum diatur.');
  let res;
  try { res = await fetch(new URL('/api/v1/pabrik3d/embed-token', base), { method: 'POST', headers: { 'x-api-key': key, accept: 'application/json' }, signal: AbortSignal.timeout(BATAS_MS), cache: 'no-store' }); }
  catch (err) { throw new Error(err?.name === 'TimeoutError' ? 'Produksi tidak menjawab dalam 5 detik.' : 'Produksi tidak bisa dihubungi.'); }
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.ok || !body.data?.token) throw new Error(res.status === 401 ? 'Kunci API Produksi ditolak.' : body?.error || `Produksi menjawab ${res.status}.`);
  return { token: body.data.token, expiresAt: body.data.expiresAt, origin: new URL(base).origin };
}
