// =====================================================================
// LAPORAN KERUSAKAN MESIN 2 — data ditarik OTOMATIS dari aplikasi Produksi.
// Tabel & hasil cetak mengikuti halaman "Laporan Kerusakan Mesin" (/laporan).
// Engineering boleh mengubah (Edit), menandai "Ada Berkas", dan mengganti Status.
// Status "Mengganggu / Tidak Mengganggu Produksi" otomatis masuk ke menu Downtime.
// =====================================================================
import { h, BULAN_KAPITAL, bacaPost, htmlRes, jsonRes, alihkan } from '@/lib/php';
import { halaman, kepala } from '@/lib/kerangka';
import { sesiAdmin, kopExcel, labelLineKop, lineBaku } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';
import { sekarangWita } from '@/lib/format';
import { produksiTersambung } from '@/lib/clients/production';
import { ambilLaporanProduksi, simpanPerubahan, setBerkas, kembalikanKeProduksi, DAFTAR_STATUS_EDIT, STATUS_GANGGU, STATUS_TIDAK } from '@/lib/produksi-laporan';

export const dynamic = 'force-dynamic';
const MODUL = { modul: 'Laporan Kerusakan Mesin 2', halaman: 'laporan-2' };
const nl = (s) => h(s ?? '').replace(/\r?\n/g, '<br>');
const jamOk = (v) => (/^\d{2}:\d{2}$/.test(v) ? v : '');

function kelasStatus(st) {
  const s = String(st ?? '').toLowerCase();
  return s.includes('preventive') || s.includes('tidak') ? 'st-garis' : s.includes('ganggu') ? 'st-kuning' : 'st-navy'; // Perbaikan/Perawatan/Pasang Baru = navy
}
const tujuanDowntime = (st) => (st === STATUS_GANGGU ? 'Downtime Mengganggu Produksi' : st === STATUS_TIDAK ? 'Downtime Tidak Mengganggu Produksi' : '');

// ---------------------------------------------------------------------
export async function POST(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return jsonRes({ ok: false, galat: 'Sesi habis. Silakan login ulang.' }, 401);
  const g = Object.fromEntries(new URL(req.url).searchParams);
  const { post } = await bacaPost(req);
  const id = String(post.id || '').trim();
  if (!id) return jsonRes({ ok: false, galat: 'ID laporan tidak ada.' }, 400);
  try {
    if (g.aksi === 'berkas') {
      const nilai = parseInt(post.nilai || 0, 10) === 1 ? 1 : 0;
      await setBerkas(id, nilai);
      await catatLog(sesi, { aksi: 'UBAH', keterangan: 'Berkas dokumen (Laporan Produksi) ' + (nilai ? 'DITANDAI ada' : 'dihapus tandanya'), ...MODUL });
      return jsonRes({ ok: true, nilai });
    }
    if (g.aksi === 'kembalikan') {
      await kembalikanKeProduksi(id);
      await catatLog(sesi, { aksi: 'UBAH', keterangan: 'Kembalikan laporan ke data Produksi', ...MODUL });
      return jsonRes({ ok: true });
    }
    if (g.aksi === 'simpan') {
      const bulan = String(post.bulan || '').padStart(2, '0'), tahun = parseInt(post.tahun, 10);
      const baris = (await ambilLaporanProduksi(bulan, tahun)).find((r) => r.id === id);
      if (!baris) return jsonRes({ ok: false, galat: 'Laporan tidak ditemukan di Produksi.' }, 404);
      let status = String(post.status || '').trim();
      for (const b of DAFTAR_STATUS_EDIT) if (status.toLowerCase() === b.toLowerCase()) { status = b; break; }
      const f = { trouble: post.trouble, action: post.action, sparePart: post.spare_part, mulai: jamOk(post.mulai), selesai: jamOk(post.selesai), status, teknisi: String(post.teknisi || '').replace(/\s*,\s*/g, ', '), remarks: post.remarks };
      await simpanPerubahan(sesi, id, f, baris.dasar);
      await catatLog(sesi, { aksi: 'UBAH', keterangan: `Edit laporan Produksi: ${baris.mesin} | ${baris.tanggal} | status: ${status || '-'}`, ...MODUL });
      return jsonRes({ ok: true, downtime: tujuanDowntime(status) });
    }
  } catch (e) { return jsonRes({ ok: false, galat: e.message }, 500); }
  return jsonRes({ ok: false, galat: 'Aksi tidak dikenal.' }, 400);
}

// ---------------------------------------------------------------------
export async function GET(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return alihkan(req, '/login');
  const g = Object.fromEntries(new URL(req.url).searchParams);
  const now = sekarangWita();
  const bulan = String((String(g.bulan ?? '').replace(/\D/g, '') || now.tanggal.slice(5, 7))).padStart(2, '0');
  const tahun = parseInt(String(g.tahun ?? '').replace(/\D/g, '') || now.tahun, 10);
  const namaBulan = BULAN_KAPITAL[bulan] || 'BULAN';
  const line = lineBaku(g.line || '');
  const fBerkas = ['ada', 'belum'].includes(g.berkas) ? g.berkas : '';

  let data = [], galat = '';
  if (!produksiTersambung()) galat = 'Sambungan ke aplikasi Produksi belum diatur.';
  else { try { data = await ambilLaporanProduksi(bulan, tahun); } catch (e) { galat = e.message; } }

  if (line) data = data.filter((r) => r.line === line);
  if (fBerkas === 'ada') data = data.filter((r) => r.adaBerkas);
  if (fBerkas === 'belum') data = data.filter((r) => !r.adaBerkas);
  const qCari = String(g.q ?? '').trim().toLowerCase();
  if (qCari) data = data.filter((r) => [r.mesin, r.trouble, r.action, r.sparePart, r.teknisi, r.remarks, r.status].join(' ').toLowerCase().includes(qCari));

  if (g.export === 'excel') return eksporExcel(data, namaBulan, bulan, tahun, line);

  const sl = (v, a) => (v === a ? 'selected' : '');
  const opsiBulan = Object.entries(BULAN_KAPITAL).map(([k, n]) => `<option value="${k}" ${bulan === k ? 'selected' : ''}>${n}</option>`).join('');
  let opsiTahun = ''; for (let y = now.tahun; y >= 2024; y--) opsiTahun += `<option value="${y}" ${tahun === y ? 'selected' : ''}>${y}</option>`;
  const jmlBerkas = data.filter((r) => r.adaBerkas).length;

  const baris = data.length ? data.map((r, i) => `<tr class="${r.adaBerkas ? 'berkas-abu' : ''} ${i % 2 ? 'alt' : ''}">
        <td style="text-align:center;font-weight:600;">${i + 1}</td>
        <td style="text-align:center;">${r.tanggal}</td>
        <td class="main-text">${h(r.mesin)}${r.line ? `<div class="ln-sub" style="font-size:10px;color:var(--text-muted);font-weight:normal;">${h(r.line)}</div>` : ''}</td>
        <td>${nl(r.trouble)}</td><td>${nl(r.action)}</td><td>${nl(r.sparePart)}</td>
        <td style="text-align:center;">${r.mulai}</td>
        <td style="text-align:center;">${r.masihBerhenti ? '<b style="color:#dc2626">Masih berhenti</b>' : r.selesai}</td>
        <td style="text-align:center;">${r.status ? `<span class="pill-st ${kelasStatus(r.status)}">${h(r.status)}</span>` : ''}</td>
        <td>${h(r.teknisi)}</td><td>${nl(r.remarks)}</td>
        <td class="kolom-berkas" style="text-align:center;"><label class="cek-berkas" title="Centang bila berkas dokumen resmi sudah ada"><input type="checkbox" class="cb-berkas" data-id="${h(r.id)}" ${r.adaBerkas ? 'checked' : ''}><span class="kotak"><i class="fa-solid fa-check"></i></span></label></td>
        <td class="aksi-kolom" style="text-align:center;"><button type="button" class="btn-edit-p" data-i="${i}" title="Edit data" style="background:rgba(255,200,0,.15);color:var(--sky);padding:6px 9px;border-radius:6px;font-size:11px;border:0;cursor:pointer;"><i class="fa-solid fa-pen"></i></button>${r.diubah ? '<div style="font-size:9px;color:#B38600;margin-top:2px">diubah</div>' : ''}</td></tr>`).join('')
    : `<tr><td colspan="13" style="text-align:center;padding:30px;">${galat ? 'Data dari Produksi belum bisa dibaca: ' + h(galat) + ' Coba muat ulang halaman.' : 'Tidak ada laporan kerusakan dari Produksi untuk periode ini.'}</td></tr>`;

  const dataJs = JSON.stringify(data.map((r) => ({ id: r.id, mesin: r.mesin, tanggal: r.tanggal, trouble: r.trouble, action: r.action, sparePart: r.sparePart, mulai: r.mulai, selesai: r.selesai, status: r.status, teknisi: r.teknisi, remarks: r.remarks, diubah: r.diubah }))).replace(/</g, '\\u003c');

  const isi = `${kepala(sesi, 'Laporan Kerusakan Mesin 2')}
<div class="content-body">
  <div class="filter-box panel" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:25px;flex-wrap:wrap;gap:15px;padding:20px;">
    <form method="GET" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:0;">
      <select name="bulan" class="form-control" style="width:auto;">${opsiBulan}</select>
      <select name="tahun" class="form-control" style="width:auto;">${opsiTahun}</select>
      <select name="line" class="form-control" style="width:auto;">
        <option value="">-- Semua Pabrik --</option>
        <option value="LINE 1" ${sl(line, 'LINE 1')}>PABRIK LINE 1</option>
        <option value="LINE 2" ${sl(line, 'LINE 2')}>PABRIK LINE 2</option>
      </select>
      <select name="berkas" class="form-control" style="width:auto;" title="Saring berdasarkan tanda berkas">
        <option value="">Semua (berkas &amp; tanpa berkas)</option>
        <option value="ada" ${sl(fBerkas, 'ada')}>Sudah ada berkas</option>
        <option value="belum" ${sl(fBerkas, 'belum')}>Belum ada berkas</option>
      </select>
      <input type="text" name="q" class="form-control" style="width:190px;" placeholder="🔍 Cari mesin / trouble / teknisi..." value="${h(g.q ?? '')}">
      <button type="submit" class="btn-action"><i class="fa-solid fa-filter"></i> Filter</button>
    </form>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
      <a href="/laporan-2?bulan=${bulan}&tahun=${tahun}&line=${encodeURIComponent(line)}&export=excel" class="btn-action" style="background:linear-gradient(135deg,#059669,#10b981);"><i class="fa-solid fa-file-excel"></i> Ekspor Excel</a>
      <button onclick="window.print()" class="btn-action" style="background:linear-gradient(135deg,#dc2626,#ef4444);"><i class="fa-solid fa-file-pdf"></i> Cetak PDF</button>
    </div>
  </div>
  <div class="panel no-print" style="margin-bottom:14px;padding:12px 16px;font-size:13px;background:rgba(255,200,0,.10);border:1px solid #FFC800;border-radius:10px;">
    <i class="fa-solid fa-link" style="color:#B38600"></i> Data ditarik <b>otomatis</b> dari aplikasi Produksi setiap halaman dibuka. Klik <i class="fa-solid fa-pen"></i> untuk mengubah. Bila <b>Status</b> diubah menjadi <b>Mengganggu Produksi</b> / <b>Tidak Mengganggu Produksi</b>, laporan otomatis masuk ke menu <a href="/downtime?bulan=${bulan}&tahun=${tahun}"><b>Downtime</b></a> sesuai statusnya. Jam <b>Start</b> = saat Engineering mulai menangani.
  </div>
  <div class="panel app-card-view">
    <div class="print-kop-container">${kopExcel('LAPORAN KERUSAKAN PRODUKSI ' + labelLineKop(line), [['No. Dok.', 'FR-ENG-PS05-04'], ['Tgl. Pembuatan', '18-Mei-22'], ['Revisi', '1'], ['Halaman', '1 dari 1']], [{ html: 'BULAN ' + h(namaBulan + ' ' + tahun) }])}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:15px;flex-wrap:wrap;gap:10px;">
      <h2 style="font-size:16px;color:#fff;margin:0;"><i class="fa-solid fa-file-lines" style="color:var(--sky);"></i> Rekapitulasi Bulan ${namaBulan} ${tahun} <small style="font-weight:400;opacity:.7">(${data.length} laporan dari Produksi)</small></h2>
      <span style="font-size:11.5px;color:var(--text-muted);"><span style="display:inline-block;width:12px;height:12px;background:rgba(148,163,184,.35);border:1px solid #94a3b8;border-radius:3px;vertical-align:middle;margin-right:5px;"></span> Baris abu-abu = Tersedia berkas dokumen resmi</span>
    </div>
    <div style="overflow-x:auto;">
      <table class="table-mantis ${{ 'LINE 1': 'tb-l1', 'LINE 2': 'tb-l2' }[line] || 'tb-all'}" id="tabelLaporan" data-paginasi="mati">
        <thead><tr>
          <th style="width:3%;text-align:center;">No.</th><th style="width:7%;">Tanggal</th><th style="width:10%;">Location (Mesin)</th><th style="width:12%;">Trouble</th>
          <th style="width:22%;">Action</th><th style="width:7%;">Spare Part</th><th style="width:5%;">Start</th><th style="width:5%;">Finish</th>
          <th style="width:8%;">Status</th><th style="width:9%;">Nama Teknisi</th><th style="width:8%;">Remarks</th>
          <th class="kolom-berkas" style="text-align:center;width:6%;">Ada Berkas<div style="font-size:9.5px;font-weight:400;opacity:.8"><span id="jmlBerkas">${jmlBerkas}</span> dicentang</div></th>
          <th class="aksi-kolom" style="text-align:center;width:70px;">Aksi</th>
        </tr></thead>
        <tbody>${baris}</tbody>
      </table>
    </div>
    <div class="ket-status">Keterangan status:
      <span class="pill-st st-navy">Perbaikan / Perawatan / Pasang Baru</span>
      <span class="pill-st st-kuning">Mengganggu Produksi</span>
      <span class="pill-st st-garis">Preventive / Tidak Mengganggu</span>
    </div>
  </div>
</div>
<div class="modal-lap-ov" id="modalEditP" aria-hidden="true"><div class="modal-lap-box">
  <form id="formEditP" class="form-input-cepat" autocomplete="off" style="margin:0">
    <div class="fi-judul" style="font-size:16px"><i class="fa-solid fa-pen"></i> Edit Laporan — <span id="epMesin"></span> <small id="epTgl" style="opacity:.7"></small></div>
    <div class="fi-grid">
      <label style="grid-column:span 3">Trouble<input type="text" name="trouble" id="epTrouble"></label>
      <label style="grid-column:span 3">Action<input type="text" name="action" id="epAction"></label>
      <label style="grid-column:span 2">Spare Part<input type="text" name="spare_part" id="epSpare"></label>
      <label>Start<input type="time" name="mulai" id="epMulai"></label>
      <label>Finish<input type="time" name="selesai" id="epSelesai"></label>
      <label style="grid-column:span 3">Status<input type="text" name="status" id="epStatus" list="listStatusP" placeholder="pilih / ketik status"></label>
      <label style="grid-column:span 3">Nama Teknisi<input type="text" name="teknisi" id="epTeknisi"></label>
      <label style="grid-column:span 6">Remarks<input type="text" name="remarks" id="epRemarks"></label>
    </div>
    <datalist id="listStatusP">${DAFTAR_STATUS_EDIT.map((s) => `<option value="${s}">`).join('')}</datalist>
    <div class="fi-info" id="epInfo">Status <b>Mengganggu Produksi</b> / <b>Tidak Mengganggu Produksi</b> otomatis masuk ke menu Downtime.</div>
    <div class="fi-aksi" style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px;flex-wrap:wrap">
      <button type="button" class="fi-simpan fi-abu" id="epKembalikan" title="Hapus perubahan Engineering, ikuti data Produksi lagi" style="margin-right:auto">Kembalikan ke data Produksi</button>
      <button type="button" class="fi-simpan fi-abu" id="epBatal">Batal</button>
      <button type="submit" class="fi-simpan fi-biru"><i class="fa-solid fa-floppy-disk"></i> Simpan</button>
    </div>
  </form></div></div>`;

  const akhir = `<script>
(function(){
  const DATA=${dataJs}, BULAN='${bulan}', TAHUN='${tahun}';
  const ov=document.getElementById('modalEditP'), f=document.getElementById('formEditP'); let cur=null;
  const $=id=>document.getElementById(id);
  function buka(i){cur=DATA[i];$('epMesin').textContent=cur.mesin;$('epTgl').textContent=cur.tanggal;
    $('epTrouble').value=cur.trouble;$('epAction').value=cur.action;$('epSpare').value=cur.sparePart;$('epMulai').value=cur.mulai;$('epSelesai').value=cur.selesai;
    $('epStatus').value=cur.status;$('epTeknisi').value=cur.teknisi;$('epRemarks').value=cur.remarks;$('epKembalikan').style.display=cur.diubah?'':'none';ov.classList.add('buka');}
  function tutup(){ov.classList.remove('buka');}
  document.addEventListener('click',e=>{const b=e.target.closest('.btn-edit-p');if(b)buka(+b.dataset.i);});
  $('epBatal').onclick=tutup; ov.addEventListener('click',e=>{if(e.target===ov)tutup();});
  async function kirim(aksi,fd){fd.append('id',cur.id);fd.append('bulan',BULAN);fd.append('tahun',TAHUN);
    const r=await fetch('/laporan-2?aksi='+aksi,{method:'POST',body:fd,credentials:'same-origin'});return r.json();}
  f.addEventListener('submit',async e=>{e.preventDefault();const j=await kirim('simpan',new FormData(f)).catch(()=>({ok:false,galat:'Gagal terhubung.'}));
    if(!j.ok){alert(j.galat||'Gagal menyimpan.');return;}
    if(j.downtime)sessionStorage.setItem('p2msg','Tersimpan. Laporan masuk ke menu '+j.downtime+'.');else sessionStorage.setItem('p2msg','Perubahan tersimpan.');
    location.reload();});
  $('epKembalikan').onclick=async()=>{if(!confirm('Hapus semua perubahan Engineering pada laporan ini?'))return;const j=await kirim('kembalikan',new FormData());if(j.ok)location.reload();else alert(j.galat||'Gagal.');};
  document.addEventListener('change',async ev=>{const cb=ev.target;if(!cb.classList||!cb.classList.contains('cb-berkas'))return;
    const w=cb.closest('.cek-berkas');w.classList.add('simpan');const fd=new FormData();fd.append('id',cb.dataset.id);fd.append('nilai',cb.checked?1:0);
    try{const r=await fetch('/laporan-2?aksi=berkas',{method:'POST',body:fd,credentials:'same-origin'});const j=await r.json();if(!j.ok)throw 0;
      cb.closest('tr').classList.toggle('berkas-abu',cb.checked);$('jmlBerkas').textContent=document.querySelectorAll('.cb-berkas:checked').length;}
    catch(x){cb.checked=!cb.checked;alert('Gagal menyimpan tanda berkas. Coba lagi.');}w.classList.remove('simpan');});
  const m=sessionStorage.getItem('p2msg');if(m){sessionStorage.removeItem('p2msg');window.addEventListener('DOMContentLoaded',()=>{if(typeof window.tampilNotifMantis==='function')window.tampilNotifMantis('Berhasil',m,'success');else alert(m);});}
})();
</script>`;
  return htmlRes(await halaman({ req, sesi, judul: 'Laporan Kerusakan Mesin 2', head: '<link rel="stylesheet" href="/assets/css/hal/laporan.css?v=1">', isi, akhir }));
}

function eksporExcel(data, namaBulan, bulan, tahun, line) {
  let o = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><style>'
    + 'table{border-collapse:collapse;width:100%;font-family:Arial,sans-serif;font-size:8pt}th,td{border:1px solid windowtext;padding:4px 5px;vertical-align:middle}'
    + '.t{font-size:11pt;font-weight:bold;text-align:center}.s{background:#F2F2F2;font-size:9.5pt;font-weight:bold;text-align:center}.hd{background:#B38600;color:#fff;font-weight:bold;text-align:center}.c{text-align:center}.g{background:#D9D9D9}'
    + `</style></head><body><table><tr><td colspan="2" rowspan="4" align="center" style="font-weight:bold">MAJUPERKASA</td><td colspan="6" rowspan="4" class="t">LAPORAN KERUSAKAN PRODUKSI ${line ? h(line) : 'SEMUA LINE'}</td>`
    + '<td style="font-weight:bold">No. Dok.</td><td colspan="2">: FR-ENG-PS05-04</td></tr><tr><td style="font-weight:bold">Tgl. Pembuatan</td><td colspan="2">: 18 Mei 22</td></tr>'
    + '<tr><td style="font-weight:bold">Revisi</td><td colspan="2">: 1</td></tr><tr><td style="font-weight:bold">Halaman</td><td colspan="2">: 1 dari 1</td></tr>'
    + `<tr><td colspan="11" class="s">BULAN ${namaBulan} ${tahun}</td></tr>`
    + '<tr class="hd"><th>No.</th><th>Tanggal</th><th>Location</th><th>Trouble</th><th>Action</th><th>Spare Part</th><th>Start</th><th>Finish</th><th>Status</th><th>Nama Teknisi</th><th>Remarks</th></tr>';
  data.forEach((r, i) => {
    o += `<tr class="${r.adaBerkas ? 'g' : ''}"><td class="c">${i + 1}</td><td class="c">${r.tanggal}</td><td style="font-weight:bold">${h(r.mesin)}</td><td>${h(r.trouble)}</td><td>${h(r.action)}</td><td>${h(r.sparePart)}</td>`
      + `<td class="c">${r.mulai}</td><td class="c">${r.masihBerhenti ? 'Masih berhenti' : r.selesai}</td><td class="c" style="font-weight:bold">${h(r.status)}</td><td>${h(r.teknisi)}</td><td>${h(r.remarks)}</td></tr>`;
  });
  o += '</table></body></html>';
  return new Response(o, { headers: { 'Content-Type': 'application/vnd.ms-excel; charset=utf-8', 'Content-Disposition': `attachment; filename=Laporan_Kerusakan_Produksi_${bulan}_${tahun}.xls` } });
}
