// RIWAYAT PERMESINAN & MASTER MESIN (terjemahan mesin.php)
import { q, qp } from '@/lib/db';
import { h, bacaPost, htmlRes, alihkan } from '@/lib/php';
import { halaman, kepala } from '@/lib/kerangka';
import { sesiAdmin } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';
export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  let pesan = '';
  if (isPost) {
    const { post } = await bacaPost(req);
    if (post.tambah_mesin !== undefined && post.nama_unit && post.lokasi_line) {
      await qp('INSERT INTO mesin (nama_unit, type_mesin, lokasi_line) VALUES (?, ?, ?)', [post.nama_unit, post.type_mesin ?? '', post.lokasi_line]);
      await catatLog(sesi, { aksi: 'TAMBAH', keterangan: `Tambah mesin: ${post.nama_unit} (${post.lokasi_line})`, modul: 'Master Mesin', halaman: 'mesin' });
      pesan = 'Unit mesin baru berhasil ditambahkan!';
    }
  }
  const list = await q("SELECT * FROM mesin WHERE COALESCE(jenis,'MESIN')='MESIN' ORDER BY id_mesin DESC");
  const lbl = 'display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;';
  const baris = list.length ? list.map((m, i) => `<tr><td>${i + 1}</td><td class="main-text">${h(m.nama_unit)}</td><td>${h(m.type_mesin ?? '-')}</td>
    <td><span style="padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; background: rgba(255,200,0, 0.15); color: var(--sky);">${h(m.lokasi_line)}</span></td>
    <td><a href="/riwayat-mesin?id=${m.id_mesin}&jenis=semua" style="color: var(--sky); text-decoration: none; font-weight: 600; margin-right: 12px;"><i class="fa-solid fa-clock-rotate-left"></i> Riwayat</a></td></tr>`).join('')
    : '<tr><td colspan="5" style="text-align: center; padding: 30px;">Belum ada data mesin.</td></tr>';
  const isi = `${kepala(sesi, 'Riwayat Permesinan & Master Mesin')}
<div class="content-body">
  ${pesan ? `<div style="background-color: rgba(16, 185, 129, 0.15); border: 1px solid #10b981; color: #10b981; padding: 12px; border-radius: 10px; margin-bottom: 20px; font-size: 13px; font-weight: 600;"><i class="fa-solid fa-circle-check"></i> ${pesan}</div>` : ''}
  <div class="panel">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 15px;">
      <input type="text" id="searchInput" class="search-box" placeholder="🔍 Cari nama atau tipe mesin..." onkeyup="filterTable()">
      <div style="display: flex; gap: 10px;"><button onclick="openModal()" class="btn-action"><i class="fa-solid fa-plus"></i> Tambah Mesin</button></div>
    </div>
    <div style="overflow-x: auto;"><table id="tabelMesin">
      <thead><tr><th style="width: 8%;">No</th><th>Nama Unit Mesin</th><th>Tipe Mesin</th><th style="width: 15%;">Lokasi / Line</th><th style="width: 20%;">Aksi Riwayat</th></tr></thead>
      <tbody>${baris}</tbody></table></div>
  </div>
</div>
<div id="modalMesin" class="modal"><div class="modal-content">
  <span class="close-btn" onclick="closeModal()">&times;</span>
  <h2 style="font-size: 18px; color: #fff; margin-bottom: 5px;"><i class="fa-solid fa-industry" style="color: var(--sky);"></i> Tambah Unit Mesin Baru</h2>
  <form action="" method="POST" style="margin-top: 15px;">
    <div style="margin-bottom: 15px;"><label style="${lbl}">Nama Unit Mesin</label><input type="text" name="nama_unit" class="form-control" placeholder="Contoh: Hoist Alumunium" required autocomplete="off"></div>
    <div style="margin-bottom: 15px;"><label style="${lbl}">Tipe Mesin (Opsional)</label><input type="text" name="type_mesin" class="form-control" placeholder="Contoh: XLD 8" autocomplete="off"></div>
    <div style="margin-bottom: 20px;"><label style="${lbl}">Lokasi / Line Pabrik</label><select name="lokasi_line" class="form-control" required>
      <option value="">-- Pilih Pabrik --</option><option value="LINE 1">PABRIK LINE 1</option><option value="LINE 2">PABRIK LINE 2</option><option value="PABRIK MORTAR">PABRIK MORTAR</option></select></div>
    <button type="submit" name="tambah_mesin" class="btn-action" style="width: 100%; justify-content: center;">Simpan Mesin Baru</button>
  </form>
</div></div>`;
  const head = `<style>
    .modal { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(11, 15, 25, 0.8); backdrop-filter: blur(10px); justify-content: center; align-items: center; z-index: 1000; }
    .modal-content { background: var(--card-bg); border: 1px solid var(--card-border); padding: 30px; border-radius: 20px; width: 100%; max-width: 480px; box-shadow: 0 0 35px var(--sky-glow); }
    .close-btn { float: right; font-size: 20px; color: var(--text-muted); cursor: pointer; } .close-btn:hover { color: #fff; }
    .search-box { padding: 11px 16px; background: rgba(11, 15, 25, 0.7); border: 1px solid var(--card-border); border-radius: 10px; color: #fff; font-size: 13px; width: 280px; outline: none; transition: all 0.3s ease; }
    .search-box:focus { border-color: var(--sky); box-shadow: 0 0 12px var(--sky-glow); }
  </style>`;
  const akhir = `<script>
    function filterTable() { let f = document.getElementById("searchInput").value.toLowerCase(); let tr = document.getElementById("tabelMesin").getElementsByTagName("tr");
      for (let i = 1; i < tr.length; i++) { let a = tr[i].getElementsByTagName("td")[1], b = tr[i].getElementsByTagName("td")[2];
        if (a || b) tr[i].style.display = (a.textContent.toLowerCase().indexOf(f) > -1 || b.textContent.toLowerCase().indexOf(f) > -1) ? "" : "none"; } }
    function openModal() { document.getElementById('modalMesin').style.display = 'flex'; }
    function closeModal() { document.getElementById('modalMesin').style.display = 'none'; }
  </script>`;
  return htmlRes(await halaman({ req, sesi, judul: 'Riwayat Permesinan', head, isi, akhir }));
}
