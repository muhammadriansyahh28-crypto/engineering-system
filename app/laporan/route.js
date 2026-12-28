// =====================================================================
// LAPORAN KERUSAKAN MESIN (terjemahan laporan.php)
// =====================================================================
import { q, qp, qpNilai } from '@/lib/db';
import { h, js, qs, dmy, jam5, sub, BULAN_KAPITAL, bacaPost, htmlRes, jsonRes, alihkan } from '@/lib/php';
import { halaman, kepala } from '@/lib/kerangka';
import { sesiAdmin, sqlFilterLine, labelLineKop, daftarTeknisi, cariAtauBuatLokasi, arsipHapus, updateTercatat, kopExcel, lineBaku } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { sekarangWita } from '@/lib/format';
import { buatXlsx, sel } from '@/lib/xlsx';
import { scriptLaporan } from '@/lib/hal/laporan-script';

export const dynamic = 'force-dynamic';
const MODUL = { modul: 'Laporan Kerusakan Mesin', halaman: 'laporan' };
const STATUS_LIST = ['Mengganggu Produksi', 'Tidak Mengganggu Produksi', 'Preventive'];

// ---------------------------------------------------------------------
// GET: halaman + ekspor
// ---------------------------------------------------------------------
export async function GET(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const g = Object.fromEntries(new URL(req.url).searchParams);
  if (g.export === 'excel_all_sheets') return eksporMultiSheet(g);
  if (g.export === 'excel') return eksporExcel(g);
  return htmlRes(await tampil(req, sesi, g, {}, ''));
}

// ---------------------------------------------------------------------
// POST: hapus / tandai berkas / downtime / input laporan
// ---------------------------------------------------------------------
export async function POST(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return jsonRes({ ok: false }, 401);
  const g = Object.fromEntries(new URL(req.url).searchParams);
  const { post } = await bacaPost(req);
  const { tanggal } = sekarangWita();

  if (g.hapus && g.id && post.konfirmasi_hapus) {
    const id = parseInt(g.id, 10);
    await arsipHapus(sesi, 'riwayat_perbaikan', 'id_perbaikan', id);
    await qp('DELETE FROM riwayat_perbaikan WHERE id_perbaikan = ?', [id]);
    await catatLog(sesi, { aksi: 'HAPUS', keterangan: 'Hapus laporan kerusakan', idData: id, ...MODUL });
    return alihkan(req, '/laporan?' + qs({ bulan: g.bulan ?? tanggal.slice(5, 7), tahun: g.tahun ?? tanggal.slice(0, 4), line: g.line ?? '', berkas: g.berkas ?? '' }));
  }

  if (g.aksi === 'berkas' || g.aksi === 'downtime') {
    const id = parseInt(post.id || 0, 10), nilai = parseInt(post.nilai || 0, 10) === 1 ? 1 : 0;
    const kolom = g.aksi === 'berkas' ? 'ada_berkas_dokumen' : 'masuk_downtime';
    await updateTercatat(sesi, 'riwayat_perbaikan', 'id_perbaikan', id, `UPDATE riwayat_perbaikan SET ${kolom} = ? WHERE id_perbaikan = ?`, [nilai, id]);
    const ket = g.aksi === 'berkas' ? 'Berkas dokumen ' + (nilai ? 'DITANDAI ada' : 'dihapus tandanya') : 'Masuk Downtime ' + (nilai ? 'DICENTANG' : 'dibatalkan');
    await catatLog(sesi, { aksi: 'UBAH', keterangan: ket, idData: id, ...MODUL });
    return jsonRes({ ok: true, nilai });
  }

  let galatInput = '';
  if (post.aksi_input) {
    const fetchMode = req.headers.get('x-requested-with') === 'fetch';
    let idM = parseInt(post.id_mesin || 0, 10);
    const jenisIn = post.jenis_input === 'LOKASI' ? 'LOKASI' : 'MESIN';
    if (jenisIn === 'LOKASI') idM = await cariAtauBuatLokasi(post.lokasi_nama || '');
    const mesinPilih = idM ? (await qp('SELECT id_mesin, nama_unit, lokasi_line FROM mesin WHERE id_mesin = ?', [idM]))[0] : null;
    const tglMulai = post.tanggal_mulai || '';
    const tglSel = post.tanggal_selesai || tglMulai;
    let status = sub((post.status || '').trim(), 0, 100);
    for (const b of STATUS_LIST) if (status.toLowerCase() === b.toLowerCase()) { status = b; break; }
    const teknisi = sub((post.technician || '').trim().replace(/\s*,\s*/g, ', '), 0, 100);
    const jurnalPilih = lineBaku(post.jurnal_line || '');
    const galatJurnal = jenisIn === 'LOKASI' && !['LINE 1', 'LINE 2', 'PABRIK MORTAR'].includes(jurnalPilih);

    if (galatJurnal) galatInput = 'Pilih Buku Jurnal (Line 1 / Line 2 / Pabrik Mortar) untuk laporan lokasi.';
    else if (!mesinPilih) galatInput = jenisIn === 'LOKASI' ? 'Lokasi belum diisi.' : 'Mesin tidak ditemukan. Pilih mesin dari daftar yang muncul saat mengetik.';
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(tglMulai)) galatInput = 'Tanggal belum diisi.';
    else if (teknisi === '') galatInput = 'Teknisi belum diisi.';
    else {
      const jr = jenisIn === 'LOKASI' ? jurnalPilih : lineBaku(mesinPilih.lokasi_line);
      const baru = await qp(`INSERT INTO riwayat_perbaikan (id_mesin, line_perbaikan, tanggal_mulai, tanggal_selesai, waktu_mulai, waktu_selesai, trouble, action, spare_part, status, technician, keterangan, ada_berkas_dokumen, masuk_downtime)
                             VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,?) RETURNING id_perbaikan`,
        [idM, jr, tglMulai, tglSel, post.waktu_mulai || null, post.waktu_selesai || null, (post.trouble || '').trim(), (post.action || '').trim(),
          (post.spare_part || '').trim(), status, teknisi, sub((post.keterangan || '').trim(), 0, 100), jenisIn === 'LOKASI' ? 0 : 1]);
      await catatLog(sesi, { aksi: 'TAMBAH', keterangan: `Input kerusakan: ${mesinPilih.nama_unit} | ${tglMulai} | ${sub(post.trouble || '', 0, 40)}`, idData: baru[0]?.id_perbaikan, ...MODUL });
      if (fetchMode) return jsonRes({ ok: true, bulan: tglMulai.slice(5, 7), tahun: tglMulai.slice(0, 4), jr });
      return alihkan(req, '/laporan?' + qs({ bulan: tglMulai.slice(5, 7), tahun: tglMulai.slice(0, 4), line: g.line ?? '', berkas: g.berkas ?? '', msg: 'tersimpan', buka: post.lanjut ? 1 : '', jn: jenisIn === 'LOKASI' ? 'lokasi' : '', jr }));
    }
    if (fetchMode) return jsonRes({ ok: false, galat: galatInput });
  }
  return htmlRes(await tampil(req, sesi, g, post, galatInput));
}

// ---------------------------------------------------------------------
// TAMPILAN HALAMAN
// ---------------------------------------------------------------------
async function tampil(req, sesi, g, post, galatInput) {
  const now = sekarangWita();
  const bulan = String((String(g.bulan ?? '').replace(/\D/g, '') || now.tanggal.slice(5, 7))).padStart(2, '0');
  const tahun = String(g.tahun ?? '').replace(/\D/g, '') || String(now.tahun);
  const line = lineBaku(g.line || '');
  const fBerkas = ['ada', 'belum'].includes(g.berkas) ? g.berkas : '';
  const fBelum = !!g.belum;
  const urut = ['terbaru', 'input'].includes(g.urut) ? g.urut : '';   // '' = tanggal lama→baru; terbaru = tanggal terbaru dulu; input = terakhir di-input dulu

  let sql = 'SELECT r.*, m.nama_unit, m.type_mesin, m.jenis, m.id_mesin as idm FROM riwayat_perbaikan r JOIN mesin m ON r.id_mesin = m.id_mesin WHERE EXTRACT(MONTH FROM r.tanggal_mulai) = ? AND EXTRACT(YEAR FROM r.tanggal_mulai) = ?';
  let params = [parseInt(bulan, 10), parseInt(tahun, 10)];
  if (line !== '') { const [fl, fp] = sqlFilterLine(line); sql += fl; params = params.concat(fp); }
  if (fBelum) sql += " AND m.jenis = 'LOKASI' AND TRIM(COALESCE(r.line_perbaikan,'')) = ''";
  if (fBerkas === 'ada') sql += ' AND r.ada_berkas_dokumen = 1';
  if (fBerkas === 'belum') sql += ' AND r.ada_berkas_dokumen = 0';
  sql += urut === 'input' ? ' ORDER BY r.id_perbaikan DESC' : urut === 'terbaru' ? ' ORDER BY r.tanggal_mulai DESC, r.waktu_mulai DESC NULLS LAST, r.id_perbaikan DESC' : ' ORDER BY r.tanggal_mulai ASC, r.waktu_mulai ASC NULLS FIRST, r.id_perbaikan ASC';
  let laporan = await qp(sql, params);

  const qCari = String(g.q ?? '').trim();
  if (qCari !== '') {
    const k = qCari.toLowerCase();
    laporan = laporan.filter((r) => [r.nama_unit, r.trouble, r.action, r.spare_part, r.technician, r.keterangan, r.status].map((x) => x ?? '').join(' ').toLowerCase().includes(k));
  }
  const semua = !!g.semua;
  const perHal = 50, totBaris = laporan.length, totHal = Math.max(1, Math.ceil(totBaris / perHal));
  const hal = Math.min(Math.max(1, parseInt(g.hal || 1, 10) || 1), totHal);
  if (!semua) laporan = laporan.slice((hal - 1) * perHal, hal * perHal);
  const noAwal = semua ? 1 : (hal - 1) * perHal + 1;
  const qsPg = qs(Object.fromEntries(Object.entries({ bulan, tahun, line, berkas: fBerkas, belum: fBelum ? 1 : '', q: qCari, urut }).filter(([, v]) => v !== '' && v !== null)));
  const jmlBelumJurnal = Number(await qpNilai("SELECT COUNT(*) FROM riwayat_perbaikan r JOIN mesin m ON r.id_mesin = m.id_mesin WHERE m.jenis = 'LOKASI' AND TRIM(COALESCE(r.line_perbaikan,'')) = '' AND EXTRACT(MONTH FROM r.tanggal_mulai) = ? AND EXTRACT(YEAR FROM r.tanggal_mulai) = ?", [parseInt(bulan, 10), parseInt(tahun, 10)]));
  const jmlBerkas = laporan.filter((x) => Number(x.ada_berkas_dokumen) === 1).length;
  const daftarMesin = await q("SELECT id_mesin, nama_unit, lokasi_line FROM mesin WHERE COALESCE(jenis,'MESIN')='MESIN' ORDER BY nama_unit ASC");
  const daftarLokasi = (await q("SELECT nama_unit FROM mesin WHERE jenis = 'LOKASI' ORDER BY nama_unit ASC")).map((r) => r.nama_unit);
  const modeLokasi = g.jn === 'lokasi';
  const teknisiList = await daftarTeknisi();
  const namaBulanAktif = BULAN_KAPITAL[bulan] || 'BULAN';
  const jmlTA = Number(await qpNilai("SELECT COUNT(*) FROM riwayat_perbaikan WHERE UPPER(TRIM(spare_part)) IN ('TIDAK ADA', 'TIDAK ADA.', 'TDK ADA', 'NIHIL')"));

  const opsiBulan = Object.entries(BULAN_KAPITAL).map(([k, n]) => `<option value="${k}" ${bulan === k ? 'selected' : ''}>${n}</option>`).join('');
  let opsiTahun = ''; for (let y = now.tahun; y >= 2024; y--) opsiTahun += `<option value="${y}" ${String(tahun) === String(y) ? 'selected' : ''}>${y}</option>`;
  const sl = (v, a) => (v === a ? 'selected' : '');
  const kelasTabel = { 'LINE 1': 'tb-l1', 'LINE 2': 'tb-l2', 'PABRIK MORTAR': 'tb-mr' }[line] || 'tb-all';

  let baris = '';
  if (laporan.length) {
    let no = noAwal;
    for (const row of laporan) {
      const isDoc = Number(row.ada_berkas_dokumen) === 1;
      const alt = no % 2 === 0;
      const stl = String(row.status ?? '').toLowerCase();
      const kelasSt = stl.includes('preventive') || stl.includes('tidak') ? 'st-garis' : stl.includes('ganggu') ? 'st-kuning' : 'st-navy';
      baris += `<tr class="${isDoc ? 'berkas-abu' : ''} ${alt ? 'alt' : ''}">
        <td style="text-align: center; font-weight: 600;">${no++}</td>
        <td style="text-align: center;">${dmy(row.tanggal_mulai)}${row.tanggal_selesai && row.tanggal_selesai !== row.tanggal_mulai ? `<div class="sd-print">s/d ${dmy(row.tanggal_selesai)}</div>` : ''}</td>
        <td class="main-text">${h(row.nama_unit)}<div class="ln-sub" style="font-size: 10px; color: var(--text-muted); font-weight: normal;">${h(row.line_perbaikan ?? '')}</div></td>
        <td>${h(row.trouble ?? '')}</td>
        <td>${h(row.action)}</td>
        <td>${h(String(row.spare_part ?? '').trim())}</td>
        <td style="text-align: center;">${jam5(row.waktu_mulai)}</td>
        <td class="kol-tglsel" style="text-align: center;">${dmy(row.tanggal_selesai)}</td>
        <td style="text-align: center;">${jam5(row.waktu_selesai)}</td>
        <td style="text-align: center;">${String(row.status ?? '').trim() !== '' ? `<span class="pill-st ${kelasSt}">${h(row.status)}</span>` : ''}</td>
        <td>${h(row.technician)}</td>
        <td>${h(String(row.keterangan ?? '').trim())}</td>
        <td class="kolom-berkas" style="text-align: center;"><label class="cek-berkas" title="Centang bila berkas dokumen resmi sudah ada"><input type="checkbox" class="cb-berkas" data-id="${Number(row.id_perbaikan)}" ${isDoc ? 'checked' : ''}><span class="kotak"><i class="fa-solid fa-check"></i></span></label></td>
        <td class="aksi-kolom" style="text-align: center;"><div style="display: flex; gap: 6px; justify-content: center;">
          <a href="/edit-kerusakan?id=${row.id_perbaikan}" style="background: rgba(255,200,0, 0.15); color: var(--sky); padding: 6px 9px; border-radius: 6px; font-size: 11px; text-decoration: none;" title="Edit Data"><i class="fa-solid fa-pen"></i></a>
          <a href="/laporan?${qs({ hapus: 1, id: row.id_perbaikan, bulan, tahun, line })}" onclick="return confirm('Hapus data perbaikan mesin ini?');" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; padding: 6px 9px; border-radius: 6px; font-size: 11px; text-decoration: none;" title="Hapus Data"><i class="fa-solid fa-trash"></i></a>
        </div></td></tr>`;
    }
  } else baris = '<tr><td colspan="14" style="text-align: center; padding: 30px;">Tidak ada data laporan kerusakan untuk periode ini.</td></tr>';

  let pager = '';
  if (!semua && totHal > 1) {
    let nomor = ''; for (let i = Math.max(1, hal - 2); i <= Math.min(totHal, hal + 2); i++) nomor += `<a class="btn-pg ${i === hal ? 'on' : ''}" href="/laporan?${qsPg}&hal=${i}">${i}</a>`;
    pager = `<div class="mantis-pager no-print"><span>Halaman <b>${hal}</b> dari <b>${totHal}</b> · <b>${totBaris}</b> laporan</span><span class="mantis-pager-aksi">
      ${hal > 1 ? `<a class="btn-pg" href="/laporan?${qsPg}&hal=${hal - 1}">‹ Sebelumnya</a>` : '<span class="btn-pg off">‹ Sebelumnya</span>'}${nomor}
      ${hal < totHal ? `<a class="btn-pg" href="/laporan?${qsPg}&hal=${hal + 1}">Berikutnya ›</a>` : '<span class="btn-pg off">Berikutnya ›</span>'}</span></div>`;
  }

  const isi = `${kepala(sesi, 'Laporan Kerusakan Mesin')}
<div class="content-body">
  <div class="filter-box panel" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; flex-wrap: wrap; gap: 15px; padding: 20px;">
    <form method="GET" style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-bottom: 0;">
      <select name="bulan" class="form-control" style="width: auto;">${opsiBulan}</select>
      <select name="tahun" class="form-control" style="width: auto;">${opsiTahun}</select>
      <select name="line" class="form-control" style="width: auto;">
        <option value="">-- Semua Pabrik --</option>
        <option value="LINE 1" ${sl(line, 'LINE 1')}>PABRIK LINE 1</option>
        <option value="LINE 2" ${sl(line, 'LINE 2')}>PABRIK LINE 2</option>
        <option value="PABRIK MORTAR" ${sl(line, 'PABRIK MORTAR')}>PABRIK MORTAR</option>
      </select>
      <select name="berkas" class="form-control" style="width: auto;" title="Saring berdasarkan tanda berkas">
        <option value="">Semua (berkas &amp; tanpa berkas)</option>
        <option value="ada" ${sl(fBerkas, 'ada')}>Sudah ada berkas</option>
        <option value="belum" ${sl(fBerkas, 'belum')}>Belum ada berkas</option>
      </select>
      <select name="urut" class="form-control" style="width: auto;" title="Urutan tampilan data">
        <option value="">Urut: Tanggal (lama → baru)</option>
        <option value="terbaru" ${sl(urut, 'terbaru')}>Urut: Tanggal terbaru dulu</option>
        <option value="input" ${sl(urut, 'input')}>Urut: Terakhir di-input dulu</option>
      </select>
      <button type="submit" class="btn-action"><i class="fa-solid fa-filter"></i> Filter</button>
    </form>
    <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
      <input type="text" id="searchInput" class="form-control" style="width: 170px;" placeholder="🔍 Cari mesin / trouble / teknisi..." value="${h(qCari)}" onkeyup="cariLaporanServer(event)">
      <button type="button" class="btn-action" id="btnInputLap" style="background: linear-gradient(135deg, #f59e0b, #f97316); color: #1a1200; font-weight: 800;"><i class="fa-solid fa-plus"></i> Input Laporan</button>
      <a href="/upload-kerusakan" class="btn-action" style="background: linear-gradient(135deg, #B38600, #B38600);"><i class="fa-solid fa-file-arrow-up"></i> Upload Excel / CSV</a>
      <a href="/upload-gambar-ai" class="btn-action" style="background: linear-gradient(135deg, #B38600, #B38600);"><i class="fa-solid fa-camera"></i> Upload Foto (AI)</a>
      <a href="/laporan?${qs({ export: 'excel', bulan, tahun, line })}" class="btn-action" style="background: linear-gradient(135deg, #059669, #10b981);"><i class="fa-solid fa-file-excel"></i> Ekspor Excel</a>
      <a href="/laporan?${qs({ export: 'excel_all_sheets', tahun, line })}" class="btn-action" style="background: linear-gradient(135deg, #0d9488, #14b8a6);" title="Download 1 File Excel (.xlsx) berisi Sheet terpisah per Bulan & Line"><i class="fa-solid fa-layer-group"></i> Ekspor Semua Bulan (Multi-Sheet)</a>
      <button onclick="cetakSemuaLaporan()" class="btn-action" style="background: linear-gradient(135deg, #dc2626, #ef4444);"><i class="fa-solid fa-file-pdf"></i> Cetak PDF</button>
    </div>
  </div>

  <div class="modal-lap-ov" id="modalLap" aria-hidden="true"><div class="modal-lap-box">
    <div id="fiPilihJurnal" style="display:none">
      <div class="fi-judul" style="font-size:19px;font-weight:800"><i class="fa-solid fa-book" style="color:#FFC800"></i> Pilih Jurnal</div>
      <p style="color:#94a3b8;font-size:13px;margin:0 0 14px">Pilih sekali. Semua laporan berikutnya masuk jurnal ini sampai Anda menggantinya.</p>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">
        ${Object.entries({ 'LINE 1': 'PABRIK LINE 1', 'LINE 2': 'PABRIK LINE 2', 'PABRIK MORTAR': 'PABRIK MORTAR' }).map(([kv, kl]) => `<button type="button" class="btn-jurnal" data-j="${kv}"><i class="fa-solid fa-industry"></i><span>${kl}</span></button>`).join('')}
      </div>
      <button type="button" id="btnLanjutJurnal" class="fi-simpan fi-biru" style="width:100%;margin-top:14px;padding:13px;font-size:15px;justify-content:center">Lanjut ke Form Input <i class="fa-solid fa-arrow-right"></i></button>
      <div id="fiHintJurnal" style="margin-top:12px;font-size:12.5px;color:#FFD940"><i class="fa-solid fa-circle-info"></i> <span></span></div>
      <div style="margin-top:10px;text-align:right"><button type="button" class="fi-simpan fi-abu" id="btnBatalJurnal">Batal</button></div>
    </div>
    <form method="POST" id="formInput" style="display:none" autocomplete="off" class="form-input-cepat">
      <input type="hidden" name="aksi_input" value="1">
      <input type="hidden" name="id_mesin" id="idMesinInput">
      <div class="fi-judul"><i class="fa-solid fa-plus"></i> Input Laporan Kerusakan
        <span class="fi-jenis" title="Yang dikerjakan mesin atau lokasi/area?">
          <label><input type="radio" name="jenis_input" value="MESIN" ${modeLokasi ? '' : 'checked'}><span class="sm"><i class="fa-solid fa-gear"></i> Mesin</span></label>
          <label><input type="radio" name="jenis_input" value="LOKASI" ${modeLokasi ? 'checked' : ''}><span class="sl"><i class="fa-solid fa-location-dot"></i> Lokasi</span></label>
        </span>
        ${galatInput ? `<span class="fi-galat"><i class="fa-solid fa-triangle-exclamation"></i> ${h(galatInput)}</span>` : ''}</div>
      <div id="fiChip" style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:rgba(255,200,0,.12);border:1px solid #FFC800;border-radius:10px;padding:8px 12px;margin-bottom:10px;font-size:13px;color:#FFE88A"><span><i class="fa-solid fa-lock"></i> Mengisi: <b id="fiChipNama"></b> <span id="fiChipJml" style="opacity:.8"></span></span><button type="button" id="btnGantiJurnal" style="background:none;border:0;color:#FFC800;font-weight:700;cursor:pointer">Ganti jurnal</button></div>
      <div class="fi-grid">
        <label>Tanggal<input type="date" name="tanggal_mulai" id="fiTgl" value="${h(g.tg ?? now.tanggal)}" required></label>
        <label class="fi-mesin"><span id="fiLabelMesin">Mesin (ketik untuk mencari)</span><input type="text" id="mesinInput" list="listMesin" placeholder="contoh: ballmill" required autofocus></label>
        <input type="hidden" name="jurnal_line" id="fiJurnal" value="">
        <label>Trouble <small style="font-weight:400;opacity:.7">(opsional)</small><input type="text" name="trouble" placeholder="Boleh kosong"></label>
        <label>Action <small style="font-weight:400;opacity:.7">(opsional)</small><input type="text" name="action" placeholder="Boleh kosong"></label>
        <label>Spare Part <small style="font-weight:400;opacity:.7">(opsional)</small><input type="text" name="spare_part" placeholder="Boleh kosong"></label>
        <label>Start<input type="time" name="waktu_mulai"></label>
        <label>Tgl Selesai<input type="date" name="tanggal_selesai" id="fiTglSel" title="Otomatis sama dengan tanggal mulai, boleh diubah"></label>
        <label>Finish<input type="time" name="waktu_selesai"></label>
        <label>Status<input type="text" name="status" id="fiStatus" list="listStatus" placeholder="ketik status (opsional)..."></label>
        <label class="fi-teknisi">Teknisi (boleh lebih dari 1, pisah koma)
          <input type="text" name="technician" id="fiTeknisi" placeholder="ketik nama, mis. ag → Agil" value="${h(g.tk ?? '')}" required>
          <div class="saran-tk" id="saranTk"></div></label>
        <label>Remarks <small style="font-weight:400;opacity:.7">(opsional)</small><input type="text" name="keterangan" maxlength="100" placeholder="Boleh kosong"></label>
      </div>
      <div class="fi-aksi">
        <button type="submit" class="fi-simpan fi-biru" style="order:3"><i class="fa-solid fa-floppy-disk"></i> Simpan &amp; Tutup</button>
        <button type="submit" name="lanjut" value="1" class="fi-simpan fi-hijau" style="order:2"><i class="fa-solid fa-plus"></i> Simpan &amp; Tambah Lagi</button>
        <button type="button" class="fi-simpan fi-abu" style="order:1" id="btnBatalLap">Batal</button>
      </div>
      <div class="fi-info" id="fiInfo">Line terisi otomatis dari mesin. Mesin belum ada? Tambahkan dulu di <a href="/mesin">Riwayat Permesinan &amp; Master Mesin</a>.</div>
      <datalist id="listStatus">${STATUS_LIST.map((s) => `<option value="${s}">`).join('')}</datalist>
      <datalist id="listLokasi">${daftarLokasi.map((l) => `<option value="${h(l)}">`).join('')}</datalist>
      <datalist id="listMesin"></datalist>
    </form>
  </div></div>

  ${jmlTA > 0 ? `<div style="background: rgba(251,191,36,.12); border: 1px solid #fbbf24; color: #fde68a; padding: 9px 14px; border-radius: 10px; margin-bottom: 12px; font-size: 13px;">${jmlTA} laporan lama masih bertulisan "TIDAK ADA" di Spare Part. <a href="/bersihkan-spare-part" style="color:#fbbf24;font-weight:700">Bersihkan sekarang</a></div>` : ''}
  ${jmlBelumJurnal > 0 && !fBelum ? `<div style="background: rgba(251,191,36,.12); border: 1px solid #fbbf24; color: #fde68a; padding: 10px 14px; border-radius: 10px; margin-bottom: 12px; font-size: 13px;"><i class="fa-solid fa-triangle-exclamation"></i> <b>${jmlBelumJurnal} laporan lokasi</b> bulan ini belum masuk buku jurnal (belum tampil di Line 1 / Line 2 / Mortar). <a href="/laporan?bulan=${bulan}&tahun=${tahun}&belum=1" style="color:#FFC800;font-weight:700">Tampilkan &amp; lengkapi</a></div>`
    : fBelum ? `<div style="background: rgba(255,200,0,.12); border: 1px solid #FFC800; color: #FFE88A; padding: 10px 14px; border-radius: 10px; margin-bottom: 12px; font-size: 13px;">Menampilkan laporan lokasi yang belum masuk jurnal. Klik ikon <i class="fa-solid fa-pen"></i> pada tiap baris lalu pilih <b>Buku Jurnal</b>. <a href="/laporan?bulan=${bulan}&tahun=${tahun}" style="color:#FFC800;font-weight:700">Kembali ke semua</a></div>` : ''}

  <div class="panel app-card-view">
    <div class="print-kop-container">${kopExcel('LAPORAN KERUSAKAN PRODUKSI ' + labelLineKop(line), [['No. Dok.', 'FR-ENG-PS05-04'], ['Tgl. Pembuatan', '18-Mei-22'], ['Revisi', '1'], ['Halaman', '1 dari 1']], [{ html: 'BULAN ' + h(namaBulanAktif + ' ' + tahun) }])}</div>
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; flex-wrap: wrap; gap: 10px;">
      <h2 style="font-size: 16px; color: #fff; margin: 0;"><i class="fa-solid fa-file-lines" style="color: var(--sky);"></i> Rekapitulasi Bulan ${namaBulanAktif} ${tahun}</h2>
      <span style="font-size: 11.5px; color: var(--text-muted);"><span style="display: inline-block; width: 12px; height: 12px; background: rgba(148, 163, 184, 0.35); border: 1px solid #94a3b8; border-radius: 3px; vertical-align: middle; margin-right: 5px;"></span> Baris abu-abu = Tersedia berkas dokumen resmi (otomatis masuk ke Riwayat Permesinan)</span>
    </div>
    <div style="overflow-x: auto;">
      <table class="table-mantis ${kelasTabel}" id="tabelLaporan" data-paginasi="mati">
        <thead><tr>
          <th style="width: 3%; text-align: center;">No.</th><th style="width: 7%;">Tanggal</th><th style="width: 10%;">Location (Mesin)</th><th style="width: 12%;">Trouble</th>
          <th style="width: 24%;">Action</th><th style="width: 7%;">Spare Part</th><th style="width: 5%;">Start</th><th class="kol-tglsel" style="width: 7%;">Tanggal Selesai</th>
          <th style="width: 5%;">Finish</th><th style="width: 7%;">Status</th><th style="width: 9%;">Nama Teknisi</th><th style="width: 7%;">Remarks</th>
          <th class="kolom-berkas" style="text-align: center; width: 6%;">Ada Berkas<div style="font-size:9.5px;font-weight:400;opacity:.8"><span id="jmlBerkas">${jmlBerkas}</span> dicentang</div></th>
          <th class="aksi-kolom" style="text-align: center; width: 90px;">Aksi</th>
        </tr></thead>
        <tbody>${baris}</tbody>
      </table>
    </div>
    ${pager}
    <div class="ket-status">Keterangan status:
      <span class="pill-st st-navy">Perbaikan / Pergantian</span>
      <span class="pill-st st-kuning">Mengganggu Produksi</span>
      <span class="pill-st st-garis">Preventive / Tidak Mengganggu</span>
    </div>
  </div>
</div>`;

  return halaman({
    req, sesi, judul: 'Laporan Kerusakan Mesin',
    head: '<link rel="stylesheet" href="/assets/css/hal/laporan.css?v=1">',
    isi,
    akhir: scriptLaporan({
      totHal, semua, cetak: !!g.cetak,
      dataMesin: daftarMesin.map((m) => ({ id: Number(m.id_mesin), nama: m.nama_unit, line: lineBaku(m.lokasi_line) })),
      lineFilter: ['LINE 1', 'LINE 2', 'PABRIK MORTAR'].includes(line) ? line : '',
      galatInput, jurnalPost: lineBaku(post.jurnal_line || ''), teknisi: teknisiList,
    }),
  });
}

// ---------------------------------------------------------------------
// EKSPOR EXCEL PER BULAN (.xls berbasis HTML, sama seperti PHP)
// ---------------------------------------------------------------------
async function eksporExcel(g) {
  const now = sekarangWita();
  const bulan = g.bulan || now.tanggal.slice(5, 7), tahun = g.tahun || String(now.tahun), line = g.line || '';
  let sql = 'SELECT r.*, m.nama_unit FROM riwayat_perbaikan r JOIN mesin m ON r.id_mesin = m.id_mesin WHERE EXTRACT(MONTH FROM r.tanggal_mulai) = ? AND EXTRACT(YEAR FROM r.tanggal_mulai) = ?';
  let params = [parseInt(bulan, 10), parseInt(tahun, 10)];
  if (line) { const [fl, fp] = sqlFilterLine(line); sql += fl; params = params.concat(fp); }
  sql += ' ORDER BY r.tanggal_mulai ASC, r.waktu_mulai ASC NULLS FIRST';
  const data = await qp(sql, params);
  const namaBulan = BULAN_KAPITAL[String(bulan).padStart(2, '0')] || 'BULAN';
  let o = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><style>'
    + 'table { border-collapse: collapse; width: 100%; font-family: Arial, sans-serif; font-size: 8pt; } th, td { border: 1px solid windowtext; padding: 4px 5px; vertical-align: middle; }'
    + '.header-title { font-size: 11pt; font-weight: bold; text-align: center; } .sub-header { background-color: #F2F2F2; font-size: 9.5pt; font-weight: bold; text-align: center; }'
    + '.table-header { background-color: #B38600; color: #FFFFFF; font-weight: bold; text-align: center; } .center { text-align: center; } .light-blue { background-color: #E9F1F7; } .gray-doc { background-color: #D9D9D9; }'
    + '</style></head><body><table><tr><td colspan="2" rowspan="4" align="center" style="font-weight:bold; font-size:10pt;">MAJUPERKASA</td>'
    + `<td colspan="7" rowspan="4" class="header-title">LAPORAN KERUSAKAN ${line ? h(line.toUpperCase()) : 'SEMUA LINE'}</td>`
    + '<td style="font-size:7.5pt; font-weight:bold;">No. Dok.</td><td colspan="2" style="font-size:7.5pt;">: FR-ENG-PS05-04</td></tr>'
    + '<tr><td style="font-size:7.5pt; font-weight:bold;">Tgl. Pembuatan</td><td colspan="2" style="font-size:7.5pt;">: 18 Mei 22</td></tr>'
    + '<tr><td style="font-size:7.5pt; font-weight:bold;">Revisi</td><td colspan="2" style="font-size:7.5pt;">: 1</td></tr>'
    + '<tr><td style="font-size:7.5pt; font-weight:bold;">Halaman</td><td colspan="2" style="font-size:7.5pt;">: 1 dari 1</td></tr>'
    + `<tr><td colspan="12" class="sub-header">BULAN ${namaBulan} ${h(tahun)}</td></tr>`
    + '<tr class="table-header"><th>No.</th><th>Tanggal</th><th>Location</th><th>Trouble</th><th>Action</th><th>Spare Part</th><th>Start</th><th>Tanggal Selesai</th><th>Finish</th><th>Status</th><th>Nama Teknisi</th><th>Remarks</th></tr>';
  let no = 1;
  for (const r of data) {
    o += `<tr class="${Number(r.ada_berkas_dokumen) === 1 ? 'gray-doc' : 'light-blue'}"><td class="center">${no++}</td><td class="center">${dmy(r.tanggal_mulai)}</td>`
      + `<td style="font-weight:bold;">${h(r.nama_unit)}<br><span style="font-size:7pt; font-weight:normal;">${h(r.line_perbaikan ?? '')}</span></td>`
      + `<td>${h(r.trouble ?? '')}</td><td>${h(r.action)}</td><td>${h(String(r.spare_part ?? '').trim())}</td><td class="center">${jam5(r.waktu_mulai)}</td>`
      + `<td class="center">${dmy(r.tanggal_selesai)}</td><td class="center">${jam5(r.waktu_selesai)}</td><td class="center" style="font-weight:bold;">${h(r.status ?? '')}</td>`
      + `<td>${h(r.technician)}</td><td>${h(r.keterangan ?? '-')}</td></tr>`;
  }
  o += '</table></body></html>';
  const nama = `Laporan_Kerusakan_${line ? line.replace(/ /g, '_') : 'Semua_Line'}_${bulan}_${tahun}.xls`;
  return new Response(o, { headers: { 'Content-Type': 'application/vnd.ms-excel; charset=utf-8', 'Content-Disposition': `attachment; filename=${nama}` } });
}

// ---------------------------------------------------------------------
// EKSPOR SEMUA BULAN (.xlsx multi-sheet per bulan & line)
// ---------------------------------------------------------------------
const STYLES_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="4"><font><sz val="9"/><name val="Arial"/></font><font><b/><sz val="12"/><name val="Arial"/></font><font><b/><sz val="9"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><b/><sz val="9"/><name val="Arial"/></font></fonts>
<fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF2F2F2"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1D6FA5"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE9F1F7"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFD9D9D9"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color auto="1"/></left><right style="thin"><color auto="1"/></right><top style="thin"><color auto="1"/></top><bottom style="thin"><color auto="1"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="9">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="3" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
</cellXfs></styleSheet>`;

async function eksporMultiSheet(g) {
  const tahun = g.tahun || String(sekarangWita().tahun);
  const line = String(g.line || '').trim();
  let sql = 'SELECT r.*, m.nama_unit, m.lokasi_line FROM riwayat_perbaikan r JOIN mesin m ON r.id_mesin = m.id_mesin WHERE EXTRACT(YEAR FROM r.tanggal_mulai) = ?';
  const params = [parseInt(tahun, 10)];
  if (line !== '') {
    if (line === 'LINE 1' || line === 'Line 01') sql += " AND (r.line_perbaikan IN ('LINE 1', 'Line 01') OR m.lokasi_line = 'LINE 1')";
    else if (line === 'LINE 2' || line === 'Line 02') sql += " AND (r.line_perbaikan IN ('LINE 2', 'Line 02') OR m.lokasi_line = 'LINE 2')";
    else { sql += ' AND (r.line_perbaikan = ? OR m.lokasi_line = ?)'; params.push(line, line); }
  }
  sql += ' ORDER BY EXTRACT(MONTH FROM r.tanggal_mulai) ASC, r.tanggal_mulai ASC, r.waktu_mulai ASC NULLS FIRST';
  const rows = await qp(sql, params);

  const grup = new Map();
  for (const r of rows) {
    const namaBln = BULAN_KAPITAL[String(r.tanggal_mulai).slice(5, 7)] || 'BULAN';
    const raw = String(r.line_perbaikan || r.lokasi_line || 'UMUM').trim().toUpperCase();
    const lbl = raw === 'LINE 01' || raw === 'LINE 1' ? 'LINE 1' : raw === 'LINE 02' || raw === 'LINE 2' ? 'LINE 2' : raw.includes('MORTAR') ? 'MORTAR' : raw || 'UMUM';
    const judul = Array.from((namaBln + ' ' + lbl).replace(/[:\\/?*[\]]/g, '')).slice(0, 31).join('');
    if (!grup.has(judul)) grup.set(judul, { bulan: namaBln, line: lbl, rows: [] });
    grup.get(judul).rows.push(r);
  }
  if (!grup.size) grup.set('DATA KOSONG ' + tahun, { bulan: 'SEMUA BULAN', line: line !== '' ? line.toUpperCase() : 'SEMUA LINE', rows: [] });

  const meta = [['No. Dok.', ': FR-ENG-PS05-04'], ['Tgl. Pembuatan', ': 18 Mei 22'], ['Revisi', ': 1'], ['Halaman', ': 1 dari 1']];
  const lebar = [5, 12, 24, 26, 32, 18, 8, 14, 8, 22, 18, 16];
  const sheets = [];
  for (const [nama, info] of grup) {
    let ws = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>'
      + lebar.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('') + '</cols><sheetData>';
    for (let r = 1; r <= 4; r++) {
      ws += `<row r="${r}" ht="18" customHeight="1">` + sel(0, r, r === 1 ? 'MAJUPERKASA' : '', 1) + sel(1, r, '', 1) + sel(2, r, r === 1 ? 'LAPORAN KERUSAKAN ' + info.line : '', 1);
      for (let c = 3; c <= 8; c++) ws += sel(c, r, '', 1);
      ws += sel(9, r, meta[r - 1][0], 8) + sel(10, r, meta[r - 1][1], 8) + sel(11, r, '', 8) + '</row>';
    }
    ws += '<row r="5" ht="20" customHeight="1">' + sel(0, 5, `BULAN ${info.bulan} ${tahun}`, 2);
    for (let c = 1; c <= 11; c++) ws += sel(c, 5, '', 2);
    ws += '</row><row r="6" ht="24" customHeight="1">' + ['No.', 'Tanggal', 'Location', 'Trouble', 'Action', 'Spare Part', 'Start', 'Tanggal Selesai', 'Finish', 'Status', 'Nama Teknisi', 'Remarks'].map((t, i) => sel(i, 6, t, 3)).join('') + '</row>';
    let rr = 7, no = 1;
    if (info.rows.length) {
      for (const d of info.rows) {
        const doc = Number(d.ada_berkas_dokumen) === 1, L = doc ? 5 : 4, C = doc ? 7 : 6;
        ws += `<row r="${rr}">` + sel(0, rr, no++, C, true) + sel(1, rr, dmy(d.tanggal_mulai), C) + sel(2, rr, (d.nama_unit ?? '-') + (d.line_perbaikan ? ` (${d.line_perbaikan})` : ''), L)
          + sel(3, rr, d.trouble ?? '', L) + sel(4, rr, d.action ?? '-', L) + sel(5, rr, String(d.spare_part ?? '').trim(), L) + sel(6, rr, jam5(d.waktu_mulai), C)
          + sel(7, rr, dmy(d.tanggal_selesai), C) + sel(8, rr, jam5(d.waktu_selesai), C) + sel(9, rr, d.status ?? '-', C) + sel(10, rr, d.technician ?? '-', L)
          + sel(11, rr, d.keterangan !== '' && d.keterangan != null ? d.keterangan : '-', L) + '</row>';
        rr++;
      }
    } else {
      ws += '<row r="7">' + sel(0, 7, 'Belum ada laporan kerusakan untuk periode / filter ini. Gunakan baris isian di atas untuk menambah.', 6);
      for (let c = 1; c <= 11; c++) ws += sel(c, 7, '', 6);
      ws += '</row>';
    }
    ws += '</sheetData><mergeCells count="7"><mergeCell ref="A1:B4"/><mergeCell ref="C1:I4"/><mergeCell ref="K1:L1"/><mergeCell ref="K2:L2"/><mergeCell ref="K3:L3"/><mergeCell ref="K4:L4"/><mergeCell ref="A5:L5"/></mergeCells></worksheet>';
    sheets.push({ nama, xml: ws });
  }
  const buf = buatXlsx(sheets, STYLES_XML);
  const label = line !== '' ? line.replace(/ /g, '_') : 'Semua_Line';
  return new Response(buf, { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': `attachment; filename="Laporan_Kerusakan_Semua_Bulan_${label}_${tahun}.xlsx"` } });
}
