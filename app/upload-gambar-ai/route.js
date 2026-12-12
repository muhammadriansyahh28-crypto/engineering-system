// UPLOAD FOTO LAPORAN → DIBACA AI (terjemahan upload-gambar-ai.php)
// Foto lembar laporan kerusakan dikirim ke Google Gemini, hasilnya dimasukkan ke riwayat_perbaikan.
import { qp, qp1 } from '@/lib/db';
import { htmlRes, alihkan, bacaPost, h, BULAN_KAPITAL } from '@/lib/php';
import { sidebarLengkap, selesaikan } from '@/lib/kerangka';
import { sesiAdmin } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { tplUploadAI } from '@/lib/hal/tpl-upload-ai';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;
// Model Gemini 1.5 di versi PHP sudah dihentikan Google; pakai model Flash yang lebih baru.
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  let pesan = '', error = '';
  if (isPost) {
    const { post, files } = await bacaPost(req);
    const file = files.file_gambar?.[0];
    const bln = post.pilih_bulan || '10', thn = post.pilih_tahun || '2026', line = post.pilih_line || 'Line 01', apiKey = String(post.api_key ?? '').trim();
    if (file && file.size > 0 && apiKey) {
      const data = Buffer.from(await file.arrayBuffer()).toString('base64');
      const prompt = `Analisis gambar lembaran laporan kerusakan mesin ini. Ekstrak setiap baris data tabel ke dalam format JSON murni berupa array of objects tanpa teks pengantar lain. Tiap objek harus memiliki properti berikut:
        - tanggal (format YYYY-MM-DD, gunakan tahun ${thn} dan bulan ${bln})
        - location (string, nama unit mesin / lokasi)
        - trouble (string, jenis kerusakan atau - jika kosong)
        - action (string, tindakan perbaikan)
        - spare_part (string, nama spare part atau 'TIDAK ADA')
        - waktu_mulai (format HH:MM:SS, misal 08:30:00)
        - tanggal_selesai (format YYYY-MM-DD)
        - waktu_selesai (format HH:MM:SS, misal 09:00:00)
        - status (string, misal 'Perbaikan', 'Preventive')
        - technician (string, nama teknisi)
        - keterangan (string, remarks atau -)`;
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: file.type || 'image/jpeg', data } }] }] }),
          signal: AbortSignal.timeout(55000),
        });
        if (r.status === 200) {
          const raw = (await r.json())?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
          let hasil = null; try { hasil = JSON.parse(raw.replace(/```json|```/g, '').trim()); } catch {}
          if (Array.isArray(hasil)) {
            let n = 0;
            for (const it of hasil) {
              const tglMulai = it.tanggal ?? `${thn}-${bln}-01`, namaMesin = it.location ?? 'Mesin Umum';
              let m = await qp1('SELECT id_mesin FROM mesin WHERE nama_unit = ?', [namaMesin]);
              if (!m) m = await qp1("INSERT INTO mesin (nama_unit, type_mesin, lokasi) VALUES (?, 'Standard', ?) RETURNING id_mesin", [namaMesin, line]);
              await qp(`INSERT INTO riwayat_perbaikan (id_mesin, line_perbaikan, tanggal_mulai, trouble, action, spare_part, waktu_mulai, tanggal_selesai, waktu_selesai, status, technician, keterangan, ada_berkas_dokumen)
                        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`, [m.id_mesin, line, tglMulai, it.trouble ?? '-', it.action ?? 'Perbaikan rutin', it.spare_part ?? 'TIDAK ADA', it.waktu_mulai ?? '08:00:00',
                it.tanggal_selesai ?? tglMulai, it.waktu_selesai ?? '17:00:00', it.status ?? 'Perbaikan', it.technician ?? 'Tim Teknik', it.keterangan ?? '-']);
              n++;
            }
            pesan = `Sukses besar! AI Vision berhasil membaca foto laporan dan memasukkan ${n} data kerusakan ke ${line} Bulan ${BULAN_KAPITAL[bln] ?? bln} ${thn}.`;
            await catatLog(sesi, { aksi: 'UPLOAD', keterangan: `Upload foto laporan (AI): ${n} data ke ${line}`, modul: 'Kerusakan Mesin', halaman: 'upload-gambar-ai' });
          } else error = 'AI merespons tetapi gagal memproses format data. Respon mentah: ' + h(raw);
        } else {
          let detail = ''; try { detail = (await r.json())?.error?.message ?? ''; } catch {}
          error = `Gagal menghubungi Gemini API (HTTP Code: ${r.status}). ${h(detail)}`;
        }
      } catch (e) {
        error = 'Gagal menghubungi Gemini API. Pesan: ' + h(e.message);
      }
    } else error = 'Harap unggah file gambar dan pastikan API Key terisi dengan benar!';
  }
  return htmlRes(selesaikan(await tplUploadAI({ sesi, sidebarHtml: () => sidebarLengkap(req), arr_bulan: BULAN_KAPITAL, pesan, error }), sesi));
}
