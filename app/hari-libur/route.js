// HARI LIBUR / TANGGAL MERAH (terjemahan hari-libur.php)
import { qp, qpNilai } from '@/lib/db';
import { h, bacaPost, htmlRes, alihkan } from '@/lib/php';
import { halaman, htmlHeaderUser } from '@/lib/kerangka';
import { sesiAdmin } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { sekarangWita } from '@/lib/format';
import { tglIndoPanjang, hariN } from '@/lib/cuti-hari';

export const dynamic = 'force-dynamic';
const SIMPAN = 'INSERT INTO hari_libur (tanggal, keterangan) VALUES (?, ?) ON CONFLICT (tanggal) DO UPDATE SET keterangan = EXCLUDED.keterangan';
const tanggalSah = (tg) => { const [y, m, d] = tg.split('-').map(Number); const x = new Date(Date.UTC(y, m - 1, d)); return x.getUTCFullYear() === y && x.getUTCMonth() === m - 1 && x.getUTCDate() === d; };

export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  let pesan = '', galat = '';
  const MODUL = { modul: 'Hari Libur', halaman: 'hari-libur' };
  if (isPost) {
    const { post } = await bacaPost(req);
    if (post.aksi === 'tambah') {
      const tg = post.tanggal || '', ket = Array.from((post.keterangan || '').trim()).slice(0, 150).join('');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(tg) || ket === '') galat = 'Isi tanggal dan keterangan.';
      else { await qp(SIMPAN, [tg, ket]); pesan = `Hari libur ditambahkan: ${tglIndoPanjang(tg)} — ${ket}`; await catatLog(sesi, { aksi: 'TAMBAH', keterangan: pesan, ...MODUL }); }
    } else if (post.aksi === 'banyak') {
      let ok = 0; const lewat = [];
      for (let baris of String(post.daftar || '').split(/\r\n|\r|\n/)) {
        baris = baris.trim(); if (baris === '') continue;
        let m, tg;
        if ((m = baris.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})\s*[-–:,]?\s*(.+)$/u))) tg = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
        else if ((m = baris.match(/^(\d{4})-(\d{2})-(\d{2})\s*[-–:,]?\s*(.+)$/u))) tg = `${m[1]}-${m[2]}-${m[3]}`;
        else { lewat.push(baris); continue; }
        if (!tanggalSah(tg)) { lewat.push(baris); continue; }
        await qp(SIMPAN, [tg, Array.from(m[4].trim()).slice(0, 150).join('')]); ok++;
      }
      pesan = `${ok} hari libur disimpan.` + (lewat.length ? ' Baris yang tidak terbaca (lewati/ulangi): ' + lewat.join(' | ') : '');
      await catatLog(sesi, { aksi: 'TAMBAH', keterangan: `${ok} hari libur disimpan sekaligus`, ...MODUL });
    } else if (post.aksi === 'hapus') {
      await qp('DELETE FROM hari_libur WHERE tanggal = ?', [post.tanggal || '1900-01-01']); pesan = 'Hari libur dihapus.';
      await catatLog(sesi, { aksi: 'HAPUS', keterangan: 'Hapus hari libur ' + (post.tanggal || ''), ...MODUL });
    }
  }
  const now = sekarangWita();
  const tahun = parseInt(new URL(req.url).searchParams.get('tahun') || now.tahun, 10) || now.tahun;
  const baris = await qp('SELECT tanggal, keterangan FROM hari_libur WHERE EXTRACT(YEAR FROM tanggal) = ? ORDER BY tanggal', [tahun]);
  const adaManual = Number(await qpNilai('SELECT COUNT(*) FROM hari_libur WHERE EXTRACT(YEAR FROM tanggal) = ?', [tahun]));
  const semua = { [`${tahun}-01-01`]: ['Tahun Baru Masehi', 'tetap'], [`${tahun}-05-01`]: ['Hari Buruh Internasional', 'tetap'], [`${tahun}-06-01`]: ['Hari Lahir Pancasila', 'tetap'], [`${tahun}-08-17`]: ['Hari Kemerdekaan RI', 'tetap'], [`${tahun}-12-25`]: ['Hari Raya Natal', 'tetap'] };
  for (const b of baris) semua[b.tanggal] = [b.keterangan, 'isi'];
  const HARI = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  let opsiTahun = ''; for (let y = now.tahun + 2; y >= now.tahun - 2; y--) opsiTahun += `<option ${y === tahun ? 'selected' : ''}>${y}</option>`;

  const isi = `<header><div><h1 style="margin:0">Hari Libur (Tanggal Merah)</h1><span style="font-size:12px;color:var(--text-muted)">Tidak dihitung sebagai hari cuti. Minggu otomatis tidak dihitung.</span></div>${htmlHeaderUser(sesi)}</header>
<div class="content-body">
  ${pesan ? `<div class="panel" style="color:#34d399;padding:12px 18px;margin-bottom:14px"><i class="fa-solid fa-circle-check"></i> ${h(pesan)}</div>` : ''}
  ${galat ? `<div class="panel" style="color:#fca5a5;padding:12px 18px;margin-bottom:14px">${h(galat)}</div>` : ''}
  ${adaManual === 0 ? `<div class="panel" style="margin-bottom:16px;border-color:rgba(239,68,68,.45);color:#fca5a5;font-size:12.5px"><i class="fa-solid fa-triangle-exclamation"></i> <b>Hari libur keagamaan dan cuti bersama ${tahun} belum diisi.</b> Sampai diisi, hanya hari Minggu dan tanggal merah tetap yang tidak dihitung sebagai cuti.</div>` : ''}
  <div class="panel" style="margin-bottom:16px;border-color:rgba(247,208,48,.4)"><div style="font-size:12.5px;line-height:1.7;color:#fde68a"><i class="fa-solid fa-triangle-exclamation"></i> <b>Isi dari SKB resmi pemerintah.</b> Tanggal beberapa hari libur (Idul Fitri, Idul Adha, Imlek, Nyepi, dan lainnya) berubah tiap tahun, jadi tidak diisi otomatis. Tambahkan juga <b>cuti bersama</b> dan libur perusahaan. Lakukan di awal tahun. Hari libur yang belum diisi akan dianggap hari kerja biasa.</div></div>
  <div class="panel" style="margin-bottom:16px"><form method="POST" class="flt" autocomplete="off"><input type="hidden" name="aksi" value="tambah">
    <div><label>Tanggal</label><input type="date" name="tanggal" class="form-control" required></div>
    <div style="flex:1;min-width:240px"><label>Keterangan</label><input type="text" name="keterangan" class="form-control" placeholder="contoh: Cuti Bersama Idul Fitri" required></div>
    <button class="btn-action" type="submit"><i class="fa-solid fa-plus"></i> Tambah</button></form></div>
  <div class="panel" style="margin-bottom:16px"><form method="POST" autocomplete="off"><input type="hidden" name="aksi" value="banyak">
    <label style="display:block;font-size:11px;font-weight:650;color:var(--sky);margin-bottom:4px">Isi banyak sekaligus <span style="font-weight:400;color:var(--text-muted)">— satu baris satu hari libur, format: <b>tanggal keterangan</b> (contoh di bawah)</span></label>
    <textarea name="daftar" class="form-control" rows="5" placeholder="20/03/2027 Hari Raya Idul Fitri&#10;21/03/2027 Hari Raya Idul Fitri&#10;22/03/2027 Cuti Bersama Idul Fitri" style="font-family:inherit"></textarea>
    <button class="btn-action" type="submit" style="margin-top:8px"><i class="fa-solid fa-list-check"></i> Simpan semua</button></form></div>
  <div class="panel flt" style="margin-bottom:16px"><form method="GET" class="flt" style="margin:0"><div><label>Tahun</label><select name="tahun" class="form-control" onchange="this.form.submit()">${opsiTahun}</select></div></form></div>
  <div class="panel" style="overflow-x:auto"><table class="tb" data-paginasi="mati"><thead><tr><th>Tanggal</th><th>Hari</th><th>Keterangan</th><th>Sumber</th><th>Aksi</th></tr></thead><tbody>
  ${Object.keys(semua).sort().map((t) => { const [k, src] = semua[t]; return `<tr><td><b>${tglIndoPanjang(t)}</b></td><td>${HARI[hariN(t)]}</td><td>${h(k)}</td>
    <td><span class="bdg ${src === 'tetap' ? '' : 'o'}">${src === 'tetap' ? 'Tanggal tetap' : 'Diisi manual'}</span></td>
    <td>${src === 'isi' ? `<form method="POST" style="display:inline" onsubmit="return confirm('Hapus hari libur ini?')"><input type="hidden" name="aksi" value="hapus"><input type="hidden" name="tanggal" value="${t}"><button class="btn-sm merah"><i class="fa-solid fa-trash"></i></button></form>` : '<span style="color:var(--text-muted);font-size:11px">bawaan</span>'}</td></tr>`; }).join('')}
  </tbody></table></div>
</div>`;
  return htmlRes(await halaman({ req, sesi, judul: 'Hari Libur (Tanggal Merah)', head: '<link rel="stylesheet" href="/assets/css/hal/kepala-halaman.css">', isi }));
}
