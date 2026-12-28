// UPLOAD FOTO LAPORAN → DIBACA AI (terjemahan upload-gambar-ai.php)
// Foto lembar laporan kerusakan dikirim ke Google Gemini, hasilnya dimasukkan ke riwayat_perbaikan.
import { q, qp, qp1 } from '@/lib/db';
import { htmlRes, alihkan, bacaPost, h, BULAN_KAPITAL } from '@/lib/php';
import { sidebarLengkap, selesaikan } from '@/lib/kerangka';
import { sesiAdmin, daftarTeknisi, cariAtauBuatLokasi } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { tplUploadAI } from '@/lib/hal/tpl-upload-ai';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;
// Model Gemini 1.5 di versi PHP sudah dihentikan Google; pakai model Flash yang lebih baru.
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const PROMPT = "PERAN\nKamu adalah petugas input data Divisi Engineering PT. Majuperkasa Indonesia.\nTugasmu menyalin foto halaman BUKU JURNAL PEKERJAAN TEKNISI (tulisan tangan)\nmenjadi baris data untuk \"LAPORAN KERUSAKAN PRODUKSI SEMUA LINE\".\nSalin apa adanya. JANGAN mengarang atau menebak.\n\nATURAN UTAMA\nKalau sebuah tulisan TIDAK TERBACA atau KURANG JELAS, KOSONGKAN kolom itu (isi \"\").\nLebih baik kosong daripada salah. Admin akan melengkapinya sendiri.\n\nBENTUK BUKU\n- Foto bisa miring atau terputar 90°. Baca setelah diputar sampai tegak.\n- Satu foto bisa berisi 2 halaman (kiri dan kanan) yang merupakan SATU tabel.\n  Baris di halaman kiri bersambung dengan baris di halaman kanan pada ketinggian yang sama.\n- Kolom di buku: Tanggal | Mesin | Kerusakan/Pekerjaan | Sparepart |\n  Waktu Pengerjaan | Status | Teknisi | Keterangan\n\nPEMETAAN KE KOLOM LAPORAN\n- tanggal      : tanggal baris, format DD/MM/YYYY\n- lokasi_mesin : nama mesin atau lokasi, HURUF BESAR\n- trouble      : penyebab atau gejala kerusakan, kalau ditulis (contoh: \"Rantai Putus\", \"PLN Padam\").\n                 Kalau tidak ada, kosongkan.\n- action       : pekerjaan atau tindakan yang dilakukan (contoh: \"Cek Oil Gearbox Mixer Group\")\n- spare_part   : sparepart yang dipakai (contoh: \"Motor 4 KW\", \"Oli 220\")\n- start        : jam mulai, format HH:MM (24 jam)\n- finish       : jam selesai, format HH:MM (24 jam)\n- status       : jenis pekerjaan (lihat daftar di bawah)\n- nama_teknisi : nama teknisi, dipisah koma (contoh: \"Amin, Putra, Anak Magang\")\n- remarks      : isi kolom Keterangan, kalau ada\n\nATURAN MEMBACA\n1. Tanda \"-//-\", \"-ll-\", \"//\" atau \"idem\" di kolom Tanggal = tanggal baris di atasnya.\n   Tanda yang sama di kolom lain = sama dengan isi kolom itu di baris atasnya.\n2. Tulisan seperti \"Malam 19/12/2026\" adalah penanda shift, BUKAN baris pekerjaan.\n   Jangan dijadikan baris, tapi pakai tanggalnya untuk baris-baris di bawahnya.\n3. Satu baris = satu pekerjaan pada satu mesin. Beberapa poin \"-\" untuk mesin yang sama\n   digabung jadi satu teks, dipisah koma.\n4. Tahun 2 digit (\"26\") = 2026. Jam \"09.00\" ditulis \"09:00\".\n   Kalau finish lebih kecil dari start (lewat tengah malam), tulis apa adanya.\n5. Status hanya boleh salah satu dari:\n   Preventive, Perbaikan, Perawatan, Pasang Baru, Instalasi, Pemadaman,\n   Cadangan, Pembersihan, Bantu.\n   Penulisan seperti \"Preventif\"/\"Prev\" ditulis \"Preventive\". Kalau tidak cocok atau tidak jelas, kosongkan.\n6. Nama mesin dicocokkan ke DAFTAR MESIN. Pakai nama dari daftar kalau jelas mirip\n   (contoh: \"mixer agt 552\" → \"MIXER AGT 552\"). Kalau ragu, tulis seperti di buku dengan HURUF BESAR.\n7. Nama teknisi dicocokkan ke DAFTAR TEKNISI dengan cara yang sama.\n8. Abaikan coretan, tulisan yang dicoret, nomor halaman, dan merek buku.\n9. Urutkan baris sesuai urutan di buku, dari atas ke bawah.\n\nDAFTAR MESIN:\n{{DAFTAR_MESIN}}\n\nDAFTAR TEKNISI:\n{{DAFTAR_TEKNISI}}\n\nFORMAT KELUARAN\nBalas HANYA dengan JSON valid, tanpa penjelasan dan tanpa ```:\n{\n  \"catatan_foto\": \"\",\n  \"baris\": [\n    {\n      \"tanggal\": \"19/12/2026\",\n      \"lokasi_mesin\": \"MIXER GROUP\",\n      \"trouble\": \"\",\n      \"action\": \"Cek Oli Gearbox dan Baut-baut\",\n      \"spare_part\": \"Oli 220\",\n      \"start\": \"09:00\",\n      \"finish\": \"09:30\",\n      \"status\": \"Preventive\",\n      \"nama_teknisi\": \"Ardi\",\n      \"remarks\": \"\",\n      \"kosong_karena_tidak_jelas\": []\n    }\n  ]\n}\n\nKeterangan:\n- \"catatan_foto\": isi kalau foto bermasalah (gelap, buram, terpotong). Kalau tidak, kosongkan.\n- \"kosong_karena_tidak_jelas\": daftar nama kolom yang sengaja dikosongkan karena tulisannya\n  tidak terbaca, misalnya [\"spare_part\", \"finish\"]. Kolom yang memang kosong di buku JANGAN dimasukkan.\n";
const isoTgl = (t) => { const m = String(t ?? '').match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/); if (!m) return ''; const y = m[3].length === 2 ? '20' + m[3] : m[3]; return `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; };
const jam = (t) => { const m = String(t ?? '').match(/^(\d{1,2})[:.](\d{2})/); return m ? m[1].padStart(2, '0') + ':' + m[2] + ':00' : null; };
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
      const mesinAll = await q("SELECT nama_unit FROM mesin ORDER BY nama_unit");
      const daftarMesin = mesinAll.map((x) => x.nama_unit).join('\n'), daftarTek = (await daftarTeknisi()).join(', ');
      const prompt = PROMPT.replace('{{DAFTAR_MESIN}}', () => daftarMesin).replace('{{DAFTAR_TEKNISI}}', () => daftarTek);
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: file.type || 'image/jpeg', data } }] }], generationConfig: { temperature: 0, responseMimeType: 'application/json' } }),
          signal: AbortSignal.timeout(55000),
        });
        if (r.status === 200) {
          const raw = (await r.json())?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
          let hasil = null; try { hasil = JSON.parse(raw.replace(/```json|```/g, '').trim()); } catch {}
          if (hasil && !Array.isArray(hasil) && Array.isArray(hasil.baris)) hasil = hasil.baris;
          if (Array.isArray(hasil)) {
            let n = 0, kosong = 0;
            for (const it of hasil) {
              const tglMulai = isoTgl(it.tanggal) || `${thn}-${bln}-01`;
              const nm = String(it.lokasi_mesin ?? '').replace(/\s+/g, ' ').trim().toUpperCase() || 'TIDAK TERBACA';
              let m = await qp1('SELECT id_mesin FROM mesin WHERE LOWER(nama_unit) = LOWER(?) ORDER BY id_mesin LIMIT 1', [nm]);
              const idM = m ? m.id_mesin : await cariAtauBuatLokasi(nm);
              const wm = jam(it.start), ws = jam(it.finish);
              const tglSel = ws && wm && ws < wm ? new Date(Date.parse(tglMulai) + 864e5).toISOString().slice(0, 10) : tglMulai;
              const tdk = Array.isArray(it.kosong_karena_tidak_jelas) && it.kosong_karena_tidak_jelas.length;
              if (tdk) kosong++;
              await qp(`INSERT INTO riwayat_perbaikan (id_mesin, line_perbaikan, tanggal_mulai, trouble, action, spare_part, waktu_mulai, tanggal_selesai, waktu_selesai, status, technician, keterangan, ada_berkas_dokumen)
                        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`, [idM, line, tglMulai, String(it.trouble ?? ''), String(it.action ?? ''), String(it.spare_part ?? ''), wm, tglSel, ws,
                String(it.status ?? ''), String(it.nama_teknisi ?? ''), String(it.remarks ?? "").slice(0, 100)]);
              n++;
            }
            pesan = `Sukses besar! AI Vision berhasil membaca foto laporan dan memasukkan ${n} data kerusakan ke ${line}${kosong ? ` (${kosong} baris ada kolom kosong karena tulisan tidak jelas, mohon dilengkapi)` : ''} Bulan ${BULAN_KAPITAL[bln] ?? bln} ${thn}.`;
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
