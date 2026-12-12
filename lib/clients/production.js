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

/** Panggil GET /api/v1<path> di sistem Produksi. Hasil = isi "data". */
export async function produksi(path, params = {}) {
  const base = process.env.PRODUCTION_API_URL;
  const key = process.env.PRODUCTION_API_KEY;
  if (!base || !key) throw new Error('Sambungan ke Produksi belum diatur (PRODUCTION_API_URL / PRODUCTION_API_KEY).');
  const url = new URL('/api/v1' + path, base);
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  let res;
  try {
    res = await fetch(url, { headers: { 'x-api-key': key, accept: 'application/json' }, signal: AbortSignal.timeout(BATAS_MS), cache: 'no-store' });
  } catch (err) {
    throw new Error(err?.name === 'TimeoutError' ? 'Produksi tidak menjawab dalam 5 detik.' : 'Produksi tidak bisa dihubungi.');
  }
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.ok) {
    if (res.status === 401) throw new Error('Kunci API Produksi ditolak. Periksa PRODUCTION_API_KEY.');
    throw new Error(body?.error || `Produksi menjawab ${res.status}.`);
  }
  return body.data;
}

/** Kejadian mesin berhenti Line 1 (from/to = 'YYYY-MM-DD' WITA, paling lama 31 hari). */
export const downtimeProduksi = (from, to) => produksi('/downtime/events', { from, to });
/** Rekap per mesin Line 1. */
export const ringkasanDowntimeProduksi = (from, to) => produksi('/downtime/summary', { from, to });
