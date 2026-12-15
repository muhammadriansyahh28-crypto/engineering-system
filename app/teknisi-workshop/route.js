// FORM LENGKAP INPUT / UBAH LAPORAN WORKSHOP (HP teknisi) — terjemahan teknisi-workshop.php
import { q, qp, qp1 } from '@/lib/db';
import { htmlRes, alihkan, jsonRes, bacaPost } from '@/lib/php';
import { sesiTeknisi, sinkronKode } from '@/lib/ws-teknisi';
import { tkHead, tkNav, tkBar, tkE, BATAS_EDIT_TEKNISI_JAM } from '@/lib/teknisi-ui';
import { sekarangWita } from '@/lib/format';

export const dynamic = 'force-dynamic';
export async function GET(req) { return proses(req, false); }
export async function POST(req) { return proses(req, true); }

async function proses(req, isPost) {
  const u = await sesiTeknisi();
  if (!u) return alihkan(req, '/login');
  const idK = Number(u.id_karyawan), namaT = u.nama_lengkap, sp = new URL(req.url).searchParams, now = sekarangWita();
  const batas = BATAS_EDIT_TEKNISI_JAM;

  // AJAX: pekerjaan milik saya yang belum selesai pada bulan terpilih (untuk "Lanjutan")
  if (sp.has('get_aktif')) {
    const [y, m] = (sp.get('tanggal') || now.tanggal).split('-');
    return jsonRes(await qp(`SELECT w.*, w.tanggal::text AS tanggal FROM laporan_workshop w INNER JOIN (SELECT kode_pekerjaan, MAX(id_workshop) AS max_id FROM laporan_workshop
        WHERE EXTRACT(MONTH FROM tanggal) = ? AND EXTRACT(YEAR FROM tanggal) = ? AND kode_pekerjaan <> '' GROUP BY kode_pekerjaan) l ON w.id_workshop = l.max_id
        WHERE w.akumulasi_jam < w.target_jam AND w.keterangan <> 'Selesai' AND w.id_pembuat = ? ORDER BY w.kode_pekerjaan`, [+m, +y, idK]));
  }
  const post = isPost ? (await bacaPost(req)).post : {};
  const idEdit = parseInt(sp.get('id') || post.id_edit || 0, 10) || 0;
  let data = null, galat = '';
  if (idEdit) {
    data = await qp1(`SELECT *, tanggal::text AS tanggal, (dibuat_pada IS NOT NULL AND dibuat_pada > (LOCALTIMESTAMP - INTERVAL '${batas} hours')) AS bisa_edit
        FROM laporan_workshop WHERE id_workshop = ? AND id_pembuat = ?`, [idEdit, idK]);
    if (!data) return alihkan(req, '/teknisi-riwayat');
    data.bisa_edit = true;   // Kasie Workshop boleh mengoreksi laporannya kapan saja; setiap perubahan dicatat (nilai lama → baru)
  }
  if (isPost && !galat) {
    const tanggal = String(post.tanggal ?? ''), kode = String(post.kode_pekerjaan ?? '').trim().toUpperCase(), jenis = String(post.jenis_pekerjaan ?? '').trim();
    const target = parseInt(post.target_jam || 0, 10) || 0, progres = parseInt(post.waktu_progres || 0, 10) || 0, uraian = String(post.uraian_pekerjaan ?? '').trim();
    const tglOk = /^\d{4}-\d{2}-\d{2}$/.test(tanggal) && !isNaN(Date.parse(tanggal + 'T00:00:00Z')) && new Date(tanggal + 'T00:00:00Z').toISOString().slice(0, 10) === tanggal;
    const besok = new Date(Date.parse(now.tanggal + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10);
    if (!tglOk || !kode || !jenis || !uraian) galat = 'Mohon isi semua kolom.';
    else if (target < 1 || target > 9999) galat = 'Target jam harus 1 – 9999.';
    else if (progres < 1 || progres > 24) galat = 'Jam kerja hari ini harus 1 – 24.';
    else if (tanggal > besok) galat = 'Tanggal tidak boleh di masa depan.';
    if (!galat) {
      const [y, m] = tanggal.split('-');
      if (idEdit) {
        const [yl, ml] = data.tanggal.split('-');
        await q(`CREATE TABLE IF NOT EXISTS ubah_workshop_log (id serial PRIMARY KEY, id_workshop int, kode_pekerjaan text, diubah_oleh text, perubahan text, waktu timestamp DEFAULT LOCALTIMESTAMP(0))`);
        const beda = [['Tanggal', data.tanggal, tanggal], ['Kode', data.kode_pekerjaan, kode], ['Jenis', data.jenis_pekerjaan, jenis], ['Target', data.target_jam, target], ['Jam', data.waktu_progres, progres], ['Uraian', data.uraian_pekerjaan, uraian]]
          .filter(([, a, b]) => String(a ?? '').trim() !== String(b ?? '').trim()).map(([k, a, b]) => `${k}: ${String(a ?? '').trim() || '-'} → ${String(b).trim() || '-'}`);
        if (beda.length) await qp('INSERT INTO ubah_workshop_log (id_workshop, kode_pekerjaan, diubah_oleh, perubahan) VALUES (?,?,?,?)', [idEdit, data.kode_pekerjaan, namaT, beda.join(' | ')]);
        await qp('UPDATE laporan_workshop SET tanggal=?, kode_pekerjaan=?, jenis_pekerjaan=?, target_jam=?, waktu_progres=?, uraian_pekerjaan=? WHERE id_workshop=? AND id_pembuat=?',
          [tanggal, kode, jenis, target, progres, uraian, idEdit, idK]);
        await sinkronKode(data.kode_pekerjaan, ml, yl);
        await sinkronKode(kode, m, y);
        return alihkan(req, `/teknisi-riwayat?bulan=${m}&tahun=${y}`);
      }
      await qp(`INSERT INTO laporan_workshop (tanggal, status_pekerjaan, kode_pekerjaan, jenis_pekerjaan, target_jam, waktu_progres, akumulasi_jam, uraian_pekerjaan, keterangan, teknisi, id_pembuat, dibuat_pada)
                VALUES (?, 'Baru', ?, ?, ?, ?, ?, ?, 'Proses', ?, ?, LOCALTIMESTAMP(0))`, [tanggal, kode, jenis, target, progres, progres, uraian, namaT, idK]);
      await sinkronKode(kode, m, y);
      return alihkan(req, '/teknisi-workshop?' + (post.lanjut !== undefined ? 'msg=tersimpan' : 'sukses=1'));
    }
    data = { ...(data || {}), tanggal, kode_pekerjaan: kode, jenis_pekerjaan: jenis, target_jam: target, waktu_progres: progres, uraian_pekerjaan: uraian };
  }
  const judul = idEdit ? 'Ubah Laporan' : 'Input Laporan';
  if (sp.has('sukses')) {
    return htmlRes(tkHead(judul) + `<div class="tk-isi"><div class="ok"><div class="c"><i class="fa-solid fa-check"></i></div>
  <b style="font-size:19px">Data berhasil disimpan</b>
  <div class="mut" style="margin:8px 0 24px">Laporan pekerjaan tersimpan.<br>Akumulasi jam dihitung otomatis.</div>
  <a class="btn gr" href="/teknisi-workshop"><i class="fa-solid fa-plus"></i> Input Laporan Lagi</a>
  <a class="btn abu" href="/teknisi-beranda" style="margin-top:10px">Kembali ke Beranda</a></div></div>` + tkNav('form'));
  }
  const v = (k, d = '') => tkE(data?.[k] ?? d);
  const kunci = !!idEdit && data && 'bisa_edit' in data && !data.bisa_edit;
  const [y, m, d] = now.tanggal.split('-');
  const o = tkHead(judul) + `<div class="tk-isi">
  ${tkBar(idEdit ? 'Ubah Laporan' : 'Input Laporan Pekerjaan', `${namaT} · ${d}/${m}/${y}`)}
  ${sp.get('msg') === 'tersimpan' ? '<div class="pesan"><i class="fa-solid fa-circle-check"></i> Data berhasil disimpan. Form sudah dikosongkan.</div>' : ''}
  ${galat ? `<div class="pesan err">${tkE(galat)}</div>` : ''}
  ${idEdit && data?.bisa_edit ? `<div class="mut" style="margin-bottom:6px">Koreksi data di sini. Setiap perubahan dicatat (nilai lama → nilai baru) beserta waktunya.</div>` : ''}
  <form method="post" id="f" autocomplete="off">
    ${idEdit ? `<input type="hidden" name="id_edit" value="${idEdit}">` : ''}
    <label class="lbl">Tanggal Pekerjaan</label>
    <input type="date" name="tanggal" id="tanggal" value="${v('tanggal', now.tanggal)}" required>
    ${idEdit ? '' : `<label class="lbl">Jenis Input</label>
    <div class="seg" id="seg"><label class="a" data-v="baru">Pekerjaan Baru</label><label data-v="lanjutan">Lanjutan</label></div>
    <div id="boxLanjut" style="display:none"><label class="lbl">Pilih pekerjaan saya yang belum selesai bulan ini</label>
      <select id="pilihLanjut"><option value="">-- Pilih --</option></select></div>`}
    <div class="dua"><div style="flex:1"><label class="lbl">Kode</label><input name="kode_pekerjaan" id="kode" placeholder="S1" value="${v('kode_pekerjaan')}" required style="text-transform:uppercase"></div>
    <div style="flex:2"><label class="lbl">Judul / Jenis Pekerjaan</label><input name="jenis_pekerjaan" id="jenis" placeholder="Pengerjaan Las Velq" value="${v('jenis_pekerjaan')}" required></div></div>
    <div class="dua"><div><label class="lbl">Target (jam)</label><input type="number" inputmode="numeric" min="1" name="target_jam" id="target" placeholder="24" value="${v('target_jam')}" required></div>
    <div><label class="lbl">Jam kerja hari ini</label><input type="number" inputmode="numeric" min="1" max="24" name="waktu_progres" id="progres" placeholder="8" value="${v('waktu_progres')}" required></div></div>
    <label class="lbl">Uraian Pengerjaan</label>
    <textarea name="uraian_pekerjaan" rows="3" placeholder="Detail aktivitas di workshop..." required>${v('uraian_pekerjaan')}</textarea>
    <div class="card" id="kotakStatus" style="margin-top:12px;border-color:#fbbf24"><span class="tag y" id="tagS">Proses</span> <span class="mut" id="infoS">Status otomatis menurut total jam</span></div>
  </form>
</div>
<div class="sticky"><div>
  ${kunci ? '<a class="btn abu" href="/teknisi-riwayat">Kembali</a>'
    : idEdit ? '<a class="btn abu" href="/teknisi-riwayat" style="flex:.6">Batal</a><button class="btn" form="f" type="submit">Simpan Perubahan</button>'
    : '<button class="btn gr" form="f" type="submit" name="lanjut" value="1">Simpan &amp; Tambah Lagi</button><button class="btn" form="f" type="submit">Simpan</button>'}
</div></div>
${kunci ? "<script>document.querySelectorAll('#f input,#f textarea').forEach(e=>e.disabled=true)</script>" : ''}
<script>
let aktif=[], sebelum=0;
const $=id=>document.getElementById(id);
function hitung(){const t=+$('target').value||0,p=+$('progres').value||0,tot=sebelum+p;
 if(t>0){const s=tot>=t;$('tagS').textContent=s?'Selesai':'Proses';$('tagS').className='tag'+(s?'':' y');$('kotakStatus').style.borderColor=s?'#10b981':'#fbbf24';$('infoS').textContent='Total jam akan menjadi '+tot+' dari '+t+' jam';}}
['target','progres'].forEach(i=>$(i).addEventListener('input',hitung));
${idEdit ? '' : `function muat(){const s=$('pilihLanjut');s.innerHTML='<option value="">Memuat...</option>';
 fetch('/teknisi-workshop?get_aktif=1&tanggal='+encodeURIComponent($('tanggal').value)).then(r=>r.json()).then(d=>{aktif=d;
 s.innerHTML=d.length?'<option value="">-- Pilih ('+d.length+' tersedia) --</option>':'<option value="">Tidak ada pekerjaan yang masih proses bulan ini</option>';
 d.forEach(x=>{const o=document.createElement('option');o.value=x.id_workshop;o.textContent='['+x.kode_pekerjaan+'] '+x.jenis_pekerjaan+' ('+x.akumulasi_jam+'/'+x.target_jam+' jam)';s.appendChild(o);});});}
function mode(v){document.querySelectorAll('#seg label').forEach(l=>l.classList.toggle('a',l.dataset.v===v));
 $('boxLanjut').style.display=v==='lanjutan'?'block':'none';
 if(v==='lanjutan')muat();else{sebelum=0;['kode','jenis','target'].forEach(i=>$(i).value='');hitung();}}
document.querySelectorAll('#seg label').forEach(l=>l.addEventListener('click',()=>mode(l.dataset.v)));
$('tanggal').addEventListener('change',()=>{if($('boxLanjut').style.display==='block'){sebelum=0;muat();}});
$('pilihLanjut').addEventListener('change',function(){const x=aktif.find(a=>a.id_workshop==this.value);if(x){$('kode').value=x.kode_pekerjaan;$('jenis').value=x.jenis_pekerjaan;$('target').value=x.target_jam;sebelum=+x.akumulasi_jam||0;hitung();}});`}
hitung();
</script>` + tkNav('form');
  return htmlRes(o);
}
