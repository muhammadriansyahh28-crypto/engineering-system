// ALAMAT UNTUK HP TEKNISI (pengganti alamat-hp.php)
// Di Vercel alamatnya sama dengan alamat website; di komputer sendiri pakai IP WiFi/LAN.
import os from 'node:os';
import { htmlRes, alihkan, h } from '@/lib/php';
import { sesiAdmin } from '@/lib/fungsi';
import { NAMA_SISTEM } from '@/lib/nama';

export const dynamic = 'force-dynamic';
export async function GET(req) {
  if (!(await sesiAdmin())) return alihkan(req, '/login');
  const url = new URL(req.url), host = req.headers.get('x-forwarded-host') || req.headers.get('host') || url.host;
  const proto = req.headers.get('x-forwarded-proto') || url.protocol.replace(':', '');
  const lokal = /^(localhost|127\.)/.test(host);
  const port = host.includes(':') ? ':' + host.split(':').pop() : '';
  const alamat = [];
  if (lokal) {
    for (const list of Object.values(os.networkInterfaces())) for (const a of list ?? []) if (a.family === 'IPv4' && !a.internal) alamat.push(`http://${a.address}${port}/login`);
  } else alamat.push(`${proto}://${host}/login`);
  const kartu = alamat.map((u) => `<div class="k">Ketik / kirim alamat ini ke HP teknisi:<code>${h(u)}</code>
<button onclick="navigator.clipboard.writeText('${h(u)}');this.textContent='Tersalin'">Salin</button></div>`).join('');
  return htmlRes(`<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Alamat untuk HP - ${NAMA_SISTEM}</title>
<style>body{font-family:Arial,sans-serif;background:#0a1020;color:#e2e8f0;max-width:640px;margin:30px auto;padding:0 16px}
.k{background:#0f1a2e;border:1px solid #172033;border-radius:14px;padding:16px;margin:14px 0}
code{background:#020617;padding:8px 12px;border-radius:8px;display:block;font-size:17px;color:#FFC800;word-break:break-all;margin:8px 0}
button{background:#B38600;color:#fff;border:0;border-radius:8px;padding:8px 14px;cursor:pointer}a{color:#FFC800}</style></head><body>
<h2>Alamat ${NAMA_SISTEM} untuk dibuka di HP</h2>
${kartu || '<div class="k">Alamat IP komputer tidak terdeteksi otomatis. Buka CMD, ketik <b>ipconfig</b>, lihat <b>IPv4 Address</b> (mis. 192.168.1.10), lalu di HP buka <code>http://192.168.1.10:3000/login</code></div>'}
<div class="k">${lokal
    ? '<b>Syarat (versi di komputer sendiri):</b><ol><li>HP dan komputer terhubung ke WiFi/hotspot yang sama.</li><li>Jendela CMD <code style="display:inline;font-size:13px;padding:2px 6px">npm run dev</code> tetap terbuka.</li><li>Firewall Windows mengizinkan Node.js.</li></ol>Alamat ini hanya bekerja di jaringan yang sama.'
    : 'Website ini sudah online, jadi alamat di atas bisa dibuka dari HP mana saja yang ada internetnya.'}</div>
<p><a href="/dashboard-utama">← Kembali ke ${NAMA_SISTEM}</a></p></body></html>`);
}
