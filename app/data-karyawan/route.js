// DATA KARYAWAN (terjemahan data-karyawan.php)
import { q, qp, qp1 } from '@/lib/db';
import { h, dmy, bacaPost, htmlRes, alihkan } from '@/lib/php';
import { halaman, kepala } from '@/lib/kerangka';
import { sesiAdmin, updateTercatat } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { scriptKaryawan } from '@/lib/hal/karyawan-script';

export const dynamic = 'force-dynamic';
const MODUL = { modul: 'Data Karyawan', halaman: 'data-karyawan' };

export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }

async function proses(req, isPost) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const g = Object.fromEntries(new URL(req.url).searchParams);
  let pesan = '';
  if (isPost) {
    const { post } = await bacaPost(req);
    // Karyawan TIDAK dihapus, cukup dinonaktifkan (riwayat surat tetap aman)
    if ((g.hapus || g.aktifkan) && g.id && post.konfirmasi_hapus) {
      const st = g.hapus ? 'Nonaktif' : 'Aktif', id = parseInt(g.id, 10);
      await updateTercatat(sesi, 'karyawan_mpi', 'id_karyawan', id, 'UPDATE karyawan_mpi SET status_aktif = ? WHERE id_karyawan = ?', [st, id]);
      await catatLog(sesi, { aksi: 'UBAH', keterangan: (g.hapus ? 'Nonaktifkan' : 'Aktifkan kembali') + ' karyawan', idData: id, ...MODUL });
      return alihkan(req, '/data-karyawan?msg=' + (g.hapus ? 'nonaktif' : 'aktif'));
    }
    let idEdit = parseInt(post.id_karyawan || 0, 10);
    const nik = (post.nik || '').trim(), nama = (post.nama_karyawan || '').trim();
    let pendek = Array.from((post.nama_pendek || '').trim()).slice(0, 50).join('');
    if (pendek === '') pendek = nama.split(' ')[0];
    const val = [nik, nama, pendek, post.tmk || null, (post.jabatan || '').trim(), (post.departemen || '').trim(), (post.no_wa || '').trim(), (post.email || '').trim(), (post.alamat || '').trim(),
      parseInt(post.hak_cuti ?? 12, 10) || 0, parseInt(post.cuti_diambil ?? 0, 10) || 0];
    if (idEdit === 0 && nik !== '') { const ada = await qp1('SELECT id_karyawan FROM karyawan_mpi WHERE nik = ? LIMIT 1', [nik]); if (ada) idEdit = Number(ada.id_karyawan); }
    if (idEdit > 0) {
      await updateTercatat(sesi, 'karyawan_mpi', 'id_karyawan', idEdit, 'UPDATE karyawan_mpi SET nik=?, nama_karyawan=?, nama_pendek=?, tmk=?, jabatan=?, departemen=?, no_wa=?, email=?, alamat=?, hak_cuti=?, cuti_terpakai=? WHERE id_karyawan=?', [...val, idEdit]);
      await catatLog(sesi, { aksi: 'UBAH', keterangan: `Edit karyawan: ${nama}`, idData: idEdit, ...MODUL });
      pesan = `Data karyawan <strong>${h(nama)}</strong> berhasil diperbarui!`;
    } else {
      const r = await qp1('INSERT INTO karyawan_mpi (nik, nama_karyawan, nama_pendek, tmk, jabatan, departemen, no_wa, email, alamat, hak_cuti, cuti_terpakai) VALUES (?,?,?,?,?,?,?,?,?,?,?) RETURNING id_karyawan', val);
      await catatLog(sesi, { aksi: 'TAMBAH', keterangan: `Tambah karyawan: ${nama}`, idData: r?.id_karyawan, ...MODUL });
      pesan = `Data karyawan baru <strong>${h(nama)}</strong> berhasil disimpan!`;
    }
  }
  if (g.msg === 'nonaktif') pesan = 'Karyawan berhasil dinonaktifkan. Riwayat surat & cutinya tetap tersimpan.';
  else if (g.msg === 'aktif') pesan = 'Karyawan berhasil diaktifkan kembali.';

  const ed = g.edit ? await qp1('SELECT * FROM karyawan_mpi WHERE id_karyawan = ?', [parseInt(g.edit, 10) || 0]) : null;
  const list = await q("SELECT * FROM karyawan_mpi ORDER BY (status_aktif = 'Nonaktif') ASC, nama_karyawan ASC");
  const jabatanList = [...new Set(list.map((k) => String(k.jabatan ?? '').trim()).filter(Boolean))].sort();
  const e = (k, d = '') => h(ed?.[k] ?? d);
  const lbl = (warna) => `display: block; font-size: 11px; font-weight: 650; color: ${warna}; margin-bottom: 5px;`;
  const L = lbl('var(--text-muted)'), LS = lbl('var(--sky)');

  const baris = list.length ? list.map((k) => {
    const hak = parseInt(k.hak_cuti ?? 12, 10), sisa = hak - parseInt(k.cuti_terpakai ?? 0, 10), non = (k.status_aktif ?? 'Aktif') === 'Nonaktif';
    return `<tr class="row-karyawan"${non ? ' style="opacity: 0.55;"' : ''} data-jabatan="${h(String(k.jabatan ?? '').trim().toLowerCase())}" data-search="${h(`${k.nik ?? ''} ${k.nama_karyawan ?? ''} ${k.jabatan ?? ''}`.toLowerCase())}">
      <td style="font-weight: 700; color: var(--sky);">${h(k.nik)}</td>
      <td style="font-weight: 600; color: #fff;">${h(k.nama_karyawan)}${non ? ' <span style="margin-left: 6px; font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 5px; background: rgba(148,163,184,0.2); color: #94a3b8;">NONAKTIF</span>' : ''}</td>
      <td style="color: #FFD940; font-weight: 600;">${h(k.nama_pendek ?? '')}</td><td>${h(k.jabatan)}</td><td>${k.tmk ? dmy(k.tmk) : '-'}</td>
      <td><span class="badge badge-success">${sisa} / ${hak} Hari</span></td>
      <td style="text-align: center;"><div style="display: flex; gap: 6px; justify-content: center;">
        <a href="/data-karyawan?edit=${k.id_karyawan}" style="background: rgba(245,158,11,0.16); color: #fbbf24; padding: 5px 8px; border-radius: 6px; font-size: 11px;" title="Edit"><i class="fa-solid fa-pen"></i></a>
        ${non ? `<a href="/data-karyawan?aktifkan=1&id=${k.id_karyawan}" onclick="return confirm('Aktifkan kembali karyawan ini?');" style="background: rgba(16,185,129,0.16); color: #10b981; padding: 5px 8px; border-radius: 6px; font-size: 11px;" title="Aktifkan Kembali"><i class="fa-solid fa-user-check"></i></a>`
    : `<a href="/data-karyawan?hapus=1&id=${k.id_karyawan}" onclick="return confirm('Nonaktifkan karyawan ini? Data &amp; riwayat suratnya tetap tersimpan, hanya tidak muncul lagi di pilihan formulir.');" style="background: rgba(239,68,68,0.16); color: #ef4444; padding: 5px 8px; border-radius: 6px; font-size: 11px;" title="Nonaktifkan Karyawan"><i class="fa-solid fa-user-slash"></i></a>`}
      </div></td></tr>`;
  }).join('') : '<tr><td colspan="7" style="text-align: center; padding: 24px;">Belum ada data karyawan.</td></tr>';

  const isi = `${kepala(sesi, 'Data Karyawan (Otomatis untuk Formulir Surat)')}
<div class="content-body">
  <div class="panel" style="max-width: 980px; margin: 0 auto 24px auto;">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <h2 style="font-size: 16px; color: #fff; margin: 0;" id="formTitle"><i class="fa-solid fa-user-plus" style="color: var(--sky);"></i> ${ed ? 'Edit Data Karyawan' : 'Tambah / Cari Otomatis Data Karyawan'}</h2>
      <button type="button" onclick="resetFormKaryawan()" style="background: rgba(148, 163, 184, 0.15); color: #cbd5e1; border: 1px solid rgba(148, 163, 184, 0.3); padding: 6px 12px; border-radius: 7px; font-size: 12px; cursor: pointer;"><i class="fa-solid fa-rotate-left"></i> Reset Form</button>
    </div>
    ${pesan ? `<div style="background: rgba(16, 185, 129, 0.15); border: 1px solid #10b981; color: #10b981; padding: 11px 14px; border-radius: 8px; margin-bottom: 15px; font-size: 13px;"><i class="fa-solid fa-circle-check"></i> ${pesan}</div>` : ''}
    <form method="POST" action="/data-karyawan" id="formKaryawan">
      <input type="hidden" name="id_karyawan" id="inputIdKaryawan" value="${ed?.id_karyawan ?? 0}">
      <div style="display: grid; grid-template-columns: 1fr 2fr 1fr 1fr; gap: 14px; margin-bottom: 14px;">
        <div><label style="${L}">No. ID Karyawan / NIK</label><input type="text" name="nik" id="inputNik" class="form-control" placeholder="Contoh: 260203" value="${e('nik')}" required></div>
        <div><label style="${LS}">Nama Lengkap Karyawan <span style="font-weight: 400; color: var(--text-muted);">(Ketik nama untuk isi otomatis)</span></label>
          <input type="text" name="nama_karyawan" id="inputNama" list="listNamaKaryawan" class="form-control" placeholder="Ketik nama lengkap karyawan..." value="${e('nama_karyawan')}" autocomplete="off" oninput="autoFillByNama()" onchange="autoFillByNama()" required>
          <datalist id="listNamaKaryawan">${list.map((k) => `<option value="${h(k.nama_karyawan)}">NIK: ${h(k.nik)} — ${h(k.jabatan)}</option>`).join('')}</datalist></div>
        <div><label style="${LS}">Nama Pendek <span style="font-weight: 400; color: var(--text-muted);">(tampil di pilihan Teknisi)</span></label><input type="text" name="nama_pendek" id="inputNamaPendek" class="form-control" maxlength="50" placeholder="Contoh: Agil" value="${e('nama_pendek')}"></div>
        <div><label style="${L}">TMK (Tanggal Masuk Kerja)</label><input type="date" name="tmk" id="inputTmk" class="form-control" value="${e('tmk')}"></div>
      </div>
      <div style="display: grid; grid-template-columns: 1.2fr 1.2fr 1fr 1.3fr; gap: 14px; margin-bottom: 14px;">
        <div><label style="${L}">Jabatan</label><input type="text" name="jabatan" id="inputJabatan" class="form-control" placeholder="Contoh: Pelaksana Listrik" value="${e('jabatan')}" required></div>
        <div><label style="${L}">Departemen / Bagian</label><input type="text" name="departemen" id="inputDepartemen" class="form-control" value="${e('departemen', 'Engineering & Civil')}" required></div>
        <div><label style="${L}">No. Telepon / WA</label><input type="text" name="no_wa" id="inputWa" class="form-control" placeholder="0812..." value="${e('no_wa')}"></div>
        <div><label style="${L}">Email</label><input type="email" name="email" id="inputEmail" class="form-control" placeholder="nama@email.com" value="${e('email')}"></div>
      </div>
      <div style="display: grid; grid-template-columns: 2.5fr 0.7fr 0.7fr; gap: 14px; margin-bottom: 18px;">
        <div><label style="${L}">Alamat Lengkap</label><input type="text" name="alamat" id="inputAlamat" class="form-control" placeholder="Alamat domisili..." value="${e('alamat')}"></div>
        <div><label style="${L}">Hak Cuti (Hari)</label><input type="number" name="hak_cuti" id="inputHakCuti" class="form-control" value="${e('hak_cuti', 12)}"></div>
        <div><label style="${L}">Sudah Diambil</label><input type="number" name="cuti_diambil" id="inputCutiDiambil" class="form-control" value="${e('cuti_terpakai', 0)}"></div>
      </div>
      <div style="display: flex; gap: 10px; align-items: center;">
        <button type="submit" class="btn-action" id="btnSubmitKaryawan"><i class="fa-solid fa-floppy-disk"></i> ${ed ? 'Simpan Perubahan' : 'Simpan Data Karyawan'}</button>
        <span id="autoFillBadge" style="display: none; font-size: 12px; color: #FFC800; font-weight: 600;"><i class="fa-solid fa-wand-magic-sparkles"></i> Data karyawan ditemukan &amp; terisi otomatis!</span>
      </div>
    </form>
  </div>
  <div class="panel" style="max-width: 980px; margin: 0 auto;">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 16px;">
      <h2 style="font-size: 16px; color: #fff; margin: 0;"><i class="fa-solid fa-address-book" style="color: var(--sky);"></i> Daftar Karyawan (<span id="jumlahTampil">${list.length}</span> / ${list.length} Orang)</h2>
      <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
        <div style="min-width: 220px;"><select id="filterJabatan" class="form-control" onchange="filterTabelKaryawan()" style="padding: 8px 12px; font-size: 12.5px;"><option value="">-- Semua Jabatan (${list.length}) --</option>${jabatanList.map((j) => `<option value="${h(j.toLowerCase())}">${h(j)}</option>`).join('')}</select></div>
        <div style="min-width: 210px;"><input type="text" id="cariKaryawan" class="form-control" onkeyup="filterTabelKaryawan()" placeholder="Cari nama / NIK..." style="padding: 8px 12px; font-size: 12.5px;"></div>
      </div>
    </div>
    <div style="overflow-x: auto;"><table class="data-table" id="tabelKaryawan">
      <thead><tr><th>NIK</th><th>NAMA KARYAWAN</th><th>NAMA PENDEK</th><th>JABATAN</th><th>TMK</th><th>SISA CUTI</th><th style="text-align: center;">AKSI</th></tr></thead>
      <tbody>${baris}</tbody></table></div>
  </div>
</div>`;
  return htmlRes(await halaman({ req, sesi, judul: 'Data Karyawan', isi, akhir: scriptKaryawan({ karyawan: list }) }));
}
