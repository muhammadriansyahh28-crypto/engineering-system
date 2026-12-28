// EDIT LAPORAN KERUSAKAN (terjemahan edit-kerusakan.php)
import { q, qp, qp1 } from '@/lib/db';
import { h, js, bacaPost, htmlRes, alihkan } from '@/lib/php';
import { halaman, kepala } from '@/lib/kerangka';
import { sesiAdmin, daftarTeknisi, updateTercatat, lineBaku, cariAtauBuatLokasi } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';
const DAFTAR_STATUS = ['Mengganggu Produksi', 'Tidak Mengganggu Produksi', 'Preventive'];
const SQL_AMBIL = 'SELECT r.*, m.nama_unit, m.jenis FROM riwayat_perbaikan r JOIN mesin m ON r.id_mesin = m.id_mesin WHERE r.id_perbaikan = ?';
// Jam boleh kosong; "8.30" atau "08:30" diterima
const jamAman = (v) => { const t = String(v ?? '').trim().replace('.', ':'); const m = t.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/); return m ? `${m[1].padStart(2, '0')}:${m[2]}${m[3] ? ':' + m[3] : ''}` : null; };

export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const id = parseInt(new URL(req.url).searchParams.get('id') || 0, 10) || 0;
  let data = await qp1(SQL_AMBIL, [id]);
  if (!data) return htmlRes('Data perbaikan mesin tidak ditemukan!', 404);

  let pesan = '';
  if (isPost) {
    const { post } = await bacaPost(req);
    const namaBaru = String(post.nama_mesin ?? '').replace(/\s+/g, ' ').trim();
    if (namaBaru && namaBaru.toLowerCase() !== String(data.nama_unit).toLowerCase()) {
      let tujuan = await qp1('SELECT id_mesin, jenis, lokasi_line FROM mesin WHERE LOWER(nama_unit) = LOWER(?) ORDER BY id_mesin LIMIT 1', [namaBaru]);
      if (!tujuan) tujuan = { id_mesin: await cariAtauBuatLokasi(namaBaru.toUpperCase()), jenis: 'LOKASI', lokasi_line: '' };
      const jadiMesin = (tujuan.jenis ?? 'MESIN') === 'MESIN', lineMesin = lineBaku(tujuan.lokasi_line ?? '');
      await updateTercatat(sesi, 'riwayat_perbaikan', 'id_perbaikan', id, 'UPDATE riwayat_perbaikan SET id_mesin = ?, masuk_downtime = ?, line_perbaikan = CASE WHEN ? <> \'\' THEN ? ELSE line_perbaikan END WHERE id_perbaikan = ?',
        [tujuan.id_mesin, jadiMesin ? 1 : 0, jadiMesin ? lineMesin : '', jadiMesin ? lineMesin : '', id]);
      await catatLog(sesi, { aksi: 'UBAH', keterangan: `Ganti mesin/lokasi laporan: ${data.nama_unit} → ${namaBaru}`, idData: id, modul: 'Laporan Kerusakan Mesin', halaman: 'edit-kerusakan' });
      data = await qp1(SQL_AMBIL, [id]);
    }
    if (data.jenis === 'LOKASI' && post.jurnal_line !== undefined) {
      const jr = lineBaku(post.jurnal_line);
      if (['LINE 1', 'LINE 2', 'PABRIK MORTAR'].includes(jr)) await updateTercatat(sesi, 'riwayat_perbaikan', 'id_perbaikan', id, 'UPDATE riwayat_perbaikan SET line_perbaikan = ? WHERE id_perbaikan = ?', [jr, id]);
    }
    if (post.ada_md !== undefined) await updateTercatat(sesi, 'riwayat_perbaikan', 'id_perbaikan', id, 'UPDATE riwayat_perbaikan SET masuk_downtime = ? WHERE id_perbaikan = ?', [post.masuk_downtime !== undefined ? 1 : 0, id]);
    await updateTercatat(sesi, 'riwayat_perbaikan', 'id_perbaikan', id,
      'UPDATE riwayat_perbaikan SET tanggal_mulai = ?, trouble = ?, action = ?, spare_part = ?, waktu_mulai = ?, tanggal_selesai = ?, waktu_selesai = ?, status = ?, technician = ?, keterangan = ? WHERE id_perbaikan = ?',
      [post.tanggal_mulai, (post.trouble || '').trim(), post.action ?? '', post.spare_part ?? '', jamAman(post.waktu_mulai), post.tanggal_selesai, jamAman(post.waktu_selesai), post.status ?? '', post.technician ?? '', post.keterangan ?? '', id]);
    await catatLog(sesi, { aksi: 'UBAH', keterangan: `Edit laporan kerusakan: ${data.nama_unit}`, idData: id, modul: 'Laporan Kerusakan Mesin', halaman: 'edit-kerusakan' });
    pesan = 'Data kerusakan mesin berhasil diperbarui!';
    data = await qp1(SQL_AMBIL, [id]);
  }

  const lbl = 'display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;';
  const jrNow = lineBaku(data.line_perbaikan ?? '');
  const teknisi = await daftarTeknisi();
  const semuaMesin = await q('SELECT nama_unit FROM mesin ORDER BY nama_unit');
  const isi = `${kepala(sesi, 'Edit Laporan Kerusakan Mesin')}
<div class="content-body"><div class="panel" style="max-width: 800px; margin: 0 auto;">
  <h2 style="font-size: 18px; margin-bottom: 15px; color: #fff;"><i class="fa-solid fa-pen-to-square" style="color: var(--sky);"></i> Form Edit: ${h(data.nama_unit)}</h2>
  ${pesan ? `<div style="background-color: rgba(16, 185, 129, 0.15); border: 1px solid #10b981; color: #10b981; padding: 12px; border-radius: 10px; margin-bottom: 20px; font-size: 13px; font-weight: 600;"><i class="fa-solid fa-circle-check"></i> ${pesan}</div>` : ''}
  <form action="" method="POST">
    <div style="margin-bottom: 18px;"><label style="${lbl}">Mesin / Lokasi (ketik untuk mengganti; nama baru otomatis jadi lokasi baru)</label>
      <input type="text" name="nama_mesin" class="form-control" list="listMesinEd" value="${h(data.nama_unit)}" required autocomplete="off">
      <datalist id="listMesinEd">${semuaMesin.map((m) => `<option value="${h(m.nama_unit)}">`).join('')}</datalist></div>
    ${data.jenis === 'LOKASI' ? `<div style="margin-bottom: 18px;"><label style="${lbl}">Masuk Buku Jurnal (laporan lokasi dicatat di jurnal pabrik teknisi yang mengerjakan)</label>
      <select name="jurnal_line" class="form-control" required><option value="">-- Pilih jurnal --</option>
      ${Object.entries({ 'LINE 1': 'Jurnal PABRIK LINE 1', 'LINE 2': 'Jurnal PABRIK LINE 2', 'PABRIK MORTAR': 'Jurnal PABRIK MORTAR' }).map(([kv, kl]) => `<option value="${kv}" ${jrNow === kv ? 'selected' : ''}>${kl}</option>`).join('')}
      </select></div>` : ''}
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 18px;">
      <div><label style="${lbl}">Tanggal Mulai</label><input type="date" name="tanggal_mulai" class="form-control" value="${h(data.tanggal_mulai)}" required></div>
      <div><label style="${lbl}">Status Perbaikan</label><input type="text" name="status" class="form-control" list="listStatusEd" value="${h(data.status)}" placeholder="opsional">
        <datalist id="listStatusEd">${DAFTAR_STATUS.map((s) => `<option value="${h(s)}">`).join('')}</datalist></div>
    </div>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 18px;">
      <div><label style="${lbl}">Trouble (Kerusakan) — opsional</label><textarea name="trouble" class="form-control" rows="3" placeholder="Opsional — boleh dikosongkan">${h(data.trouble ?? '')}</textarea></div>
      <div><label style="${lbl}">Action (Tindakan) — opsional</label><textarea name="action" class="form-control" rows="3" placeholder="Opsional — boleh dikosongkan">${h(data.action)}</textarea></div>
    </div>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 18px;">
      <div><label style="${lbl}">Spare Part</label><input type="text" name="spare_part" class="form-control" value="${h(data.spare_part)}"></div>
      <div><label style="${lbl}">Teknisi</label><input type="text" name="technician" class="form-control" list="listTeknisiEd" value="${h(data.technician)}" placeholder="ketik nama, pisah koma bila lebih dari 1" required>
        <datalist id="listTeknisiEd">${teknisi.map((t) => `<option value="${h(t)}">`).join('')}</datalist></div>
    </div>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 18px;">
      <div><label style="${lbl}">Jam Mulai (Start)</label><input type="text" name="waktu_mulai" class="form-control" value="${h(data.waktu_mulai ?? '')}" placeholder="08:00 (boleh kosong)"></div>
      <div><label style="${lbl}">Jam Selesai (Finish)</label><input type="text" name="waktu_selesai" class="form-control" value="${h(data.waktu_selesai ?? '')}" placeholder="10:30 (boleh kosong)"></div>
    </div>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 25px;">
      <div><label style="${lbl}">Tanggal Selesai</label><input type="date" name="tanggal_selesai" class="form-control" value="${h(data.tanggal_selesai)}" required></div>
      <div><label style="${lbl}">Remarks / Keterangan</label><input type="text" name="keterangan" class="form-control" value="${h(data.keterangan)}"></div>
    </div>
    <div style="display: flex; gap: 15px;">
      <a href="/laporan" class="btn-action" style="background: rgba(16, 23, 38, 0.85); border: 1px solid var(--card-border); justify-content: center; flex: 1;"><i class="fa-solid fa-arrow-left"></i> Kembali</a>
      <button type="submit" class="btn-action" style="justify-content: center; flex: 2;"><i class="fa-solid fa-floppy-disk"></i> Perbarui Data Kerusakan</button>
    </div>
  </form>
</div></div>`;
  const akhir = pesan ? `<script>window.addEventListener('DOMContentLoaded', function () { if (typeof window.tampilNotifMantis === 'function') window.tampilNotifMantis('Berhasil', ${js(pesan)}, 'success'); });</script>` : '';
  return htmlRes(await halaman({ req, sesi, judul: 'Edit Kerusakan Mesin', isi, akhir }));
}
