// PEKERJAAN LANJUTAN (HP teknisi) — terjemahan teknisi-lanjutan.php v17.
import { hariTanpaInput, levelIngat } from '@/lib/ingat-pekerjaan';
// Daftar pekerjaan yang belum mencapai target. Pilih satu, tambah jam, SIMPAN. Jam >= target => otomatis Selesai.
import { qp, qpNilai } from '@/lib/db';
import { htmlRes, alihkan, js } from '@/lib/php';
import { sesiTeknisi, wsInfoJob, wsBarisTerakhir } from '@/lib/ws-teknisi';
import { tkHead, tkNav, tkBar, tkE, tkCssInput, tkToast, tkJsBersama, tkChipTanggal, tkTglPilih, tkTglPanjang } from '@/lib/teknisi-ui';
import { sekarangWita } from '@/lib/format';

export const dynamic = 'force-dynamic';
const BLN = 'EXTRACT(MONTH FROM tanggal) = ? AND EXTRACT(YEAR FROM tanggal) = ?';

export async function GET(req) {
  const u = await sesiTeknisi();
  if (!u) return alihkan(req, '/login');
  const idK = Number(u.id_karyawan), sp = new URL(req.url).searchParams, now = sekarangWita();
  const hariIni = now.tanggal, bln = String(now.bulan).padStart(2, '0'), thn = String(now.tahun);
  const tgl = tkTglPilih(sp.get('tgl'), hariIni);   // tanggal input yang dipilih (default hari ini)
  const tq = tgl === hariIni ? '' : '&tgl=' + tgl;
  const kode = String(sp.get('kode') ?? '').trim().toUpperCase();

  if (kode) {
    const job = await wsInfoJob(kode, bln, thn, idK, tgl);
    if (!job) return alihkan(req, '/teknisi-lanjutan');
    job.hari_kerja = Number(await qpNilai(`SELECT COUNT(DISTINCT tanggal) FROM laporan_workshop WHERE kode_pekerjaan = ? AND ${BLN} AND id_pembuat = ?`, [kode, +bln, +thn, idK]));
    job.sudahSelesai = !!job.selesai;
    job.uraian = (await wsBarisTerakhir(kode, bln, thn, idK)).uraian_pekerjaan;
    const ke = job.hari > 0 ? job.hari_kerja - 1 : job.hari_kerja;
    return htmlRes(tkHead('Lanjutan ' + kode) + tkCssInput() + `<div class="tk-isi" style="padding-bottom:210px">
  ${tkBar('[' + kode + '] ' + job.jenis, '', '', '/teknisi-lanjutan' + (tq ? '?' + tq.slice(1) : ''))}
  ${tkChipTanggal(tgl, hariIni)}
  <div class="card" style="padding:14px">
    <div style="display:flex;justify-content:space-between;align-items:baseline"><b id="progTeks" style="font-size:26px;color:var(--acc)"></b><span class="tag y">${ke < 1 ? 'Pekerjaan Baru' : 'Lanjutan ke-' + ke}</span></div>
    <div style="height:12px;border-radius:99px;background:var(--ring);overflow:hidden;margin-top:10px;position:relative"><i id="barLama" style="position:absolute;left:0;top:0;height:100%;border-radius:99px;z-index:2;transition:width .35s,background .35s;background:#FFC800"></i><i id="barBaru" style="position:absolute;left:0;top:0;height:100%;border-radius:99px;z-index:1;transition:width .35s,background .35s;background:#FFE27A"></i></div>
    <div class="mut" id="progSisa" style="margin-top:6px"></div>
    <div class="mut" style="margin-top:2px" id="infoHari"></div>
    <div style="margin-top:8px"><a href="#" id="ubahTarget" style="color:var(--acc);font-weight:700;font-size:14px"><i class="fa-solid fa-pen"></i> Ubah target</a></div>
    <div id="blokTarget" style="display:none"><div class="chs" id="cTarget" style="margin-top:8px"></div><input id="iTarget" type="number" inputmode="numeric" min="1" placeholder="atau ketik angka lain"></div>
  </div>
  <div class="card">
    <label class="lbl">Jam dikerjakan hari ini (ketuk untuk menambah)</label>
    <div class="jrow">${[1, 2, 4, 8].map((n) => `<button type="button" class="jb" data-tambah="${n}">+${n}</button>`).join('')}</div>
    <div class="jrow" id="barisSisa"></div>
    <div style="display:flex;gap:8px"><input id="iJam" type="number" inputmode="numeric" min="0" max="24" placeholder="atau ketik jam lain…" style="flex:1"><button type="button" class="ch" id="ulang" style="padding:0 16px">Ulang</button></div>
    <div id="pending" style="margin-top:10px;font-size:16px"></div>
    <label class="lbl">Uraian hari ini (boleh dilewati)</label>
    <div class="chs" id="cUraian"></div>
    <div style="display:flex;gap:8px"><textarea id="iUraian" rows="2" style="flex:1"></textarea><button type="button" class="mic" id="micU" title="Bicara" hidden><i class="fa-solid fa-microphone"></i></button></div>
  </div>
</div>
<div class="sticky-simpan"><div><button type="button" class="btn" id="simpan" style="background:linear-gradient(135deg,#FFC800,#FFD84D);color:#111;padding:16px;font-size:18px">SIMPAN</button></div></div>
` + tkToast() + tkJsBersama() + `<script>
let J = ${js(job)};
let tambah = 0, targetBaru = 0, tutup = false;
function gambar(){
  const tg = targetBaru || J.target, total = J.akum + tambah, pr = tg > 0 ? Math.min(100, Math.round(total * 100 / tg)) : 0, pl = tg > 0 ? Math.min(100, Math.round(J.akum * 100 / tg)) : 0;
  const lewat = total > tg; $('progTeks').style.color = lewat ? '#dc2626' : ''; const cap = total >= tg; const wR = J.akum > tg, wH = J.akum >= tg;   // warna: oranye = belum, hijau penuh = tepat target, merah = melebihi
  $('barBaru').style.background = lewat ? '#dc2626' : cap ? '#10b981' : '#FFE27A';
  $('barLama').style.background = wR || lewat ? '#dc2626' : (wH || cap) ? '#10b981' : '#FFC800'; $('progTeks').innerHTML = total + ' <span style="font-size:15px">/ ' + tg + ' jam' + (lewat ? ' · lebih ' + (total - tg) : '') + '</span>';
  $('barLama').style.width = pl + '%'; $('barBaru').style.width = pr + '%';
  $('progSisa').textContent = J.sudahSelesai ? (total > tg ? 'Melebihi target +' + (total - tg) + ' jam (lembur). Pekerjaan tetap SELESAI, selisih tercatat di admin.' : 'Pekerjaan sudah SELESAI. Jam tambahan dicatat sebagai lanjutan.') : total >= tg ? 'Target tercapai: setelah SIMPAN, pekerjaan ini otomatis SELESAI.' : 'Sisa ' + (tg - total) + ' jam';
  $('infoHari').textContent = J.hari > 0 ? 'Hari ini sudah tersimpan: ' + J.hari + ' jam' : '';
  $('pending').innerHTML = tambah > 0 ? 'Hari ini ditambah: <b>' + tambah + ' jam</b> → total <b>' + total + ' / ' + tg + '</b>' : '<span class="mut">Belum ada jam yang dipilih.</span>';
  const sisa = tg - J.akum;
  $('barisSisa').innerHTML = (sisa > 0 && sisa <= 24 && ![1,2,4,8].includes(sisa)) ? '<button type="button" class="jb sisa" data-tambah="' + sisa + '" data-set="1">+' + sisa + ' (sisa)</button>' : '';
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tambah]'); if (!b || tutup) return;
  const n = +b.dataset.tambah; tambah = b.dataset.set ? n : Math.min(24 - J.hari, tambah + n); $('iJam').value = ''; gambar();
});
$('iJam').addEventListener('input', () => { const n = parseInt($('iJam').value, 10); tambah = isNaN(n) ? 0 : Math.max(0, Math.min(24, n)); gambar(); });
$('ulang').addEventListener('click', () => { tambah = 0; $('iJam').value = ''; gambar(); });
$('ubahTarget').addEventListener('click', e => { e.preventDefault(); $('blokTarget').style.display = ''; chips($('cTarget'), [4, 8, 14, 24].map(n => ({v:n, l:n + ' jam'})), v => { $('iTarget').value = v; targetBaru = +v; setAktif($('cTarget'), v); gambar(); }, v => +v === J.target); $('iTarget').value = J.target; });
$('iTarget').addEventListener('input', () => { targetBaru = parseInt($('iTarget').value, 10) || 0; setAktif($('cTarget'), $('iTarget').value); gambar(); });
chipUraian($('cUraian'), $('iUraian')); $('iUraian').value = J.uraian || '';
pasangMic($('micU'), $('iUraian'));
$('simpan').addEventListener('click', async () => {
  const tg = targetBaru && targetBaru !== J.target ? targetBaru : 0;
  if (tambah < 1 && !tg) { toast('Ketuk jam dulu, atau ubah target.', [], 'err'); return; }
  const j = await kirim({aksi:'lanjut_simpan', tanggal:TGL_ISO, kode:J.kode, jam:tambah, target:tg, uraian: tambah > 0 ? $('iUraian').value.trim() : ''});
  if (!j) return; if (!j.ok) { toast(j.pesan || 'Gagal menyimpan', [], 'err'); return; }
  if (j.offline) {
    toast('Tersimpan di HP (tidak ada sinyal). Otomatis terkirim saat sinyal kembali · ' + tglPanjang(TGL_ISO), [], 'ok');
    J.akum += tambah; J.hari += tambah; if (tg) J.target = tg; tambah = 0; targetBaru = 0; $('iJam').value = ''; gambar();
    return;
  }
  const info = j.job;
  if (info.selesai && !J.sudahSelesai) {
    toast('Selesai! [' + info.kode + '] ' + info.akum + ' dari ' + info.target + ' jam. Otomatis hilang dari Pekerjaan Lanjutan · ' + tglPanjang(TGL_ISO), j.ids, 'ok');
    tutup = true; const bt = $('simpan'); bt.replaceWith(Object.assign(document.createElement('a'), {className:'btn', href:'/teknisi-lanjutan', innerHTML:'Kembali ke Pekerjaan Lanjutan', style:'padding:16px;font-size:17px;display:block;text-align:center;background:linear-gradient(135deg,#1f2937,#374151)'}));
  } else {
    toast('Tersimpan: ' + info.akum + ' dari ' + info.target + ' jam. ' + (J.sudahSelesai ? 'Melebihi target, status tetap Selesai' : 'Masih lanjut, tetap ada di Pekerjaan Lanjutan') + ' · ' + tglPanjang(TGL_ISO), j.ids);
    J.akum = info.akum; J.target = info.target; J.hari = info.hari; tambah = 0; targetBaru = 0; $('iJam').value = ''; gambar();
  }
});
function sesudahBatal(){ location.reload(); }
gambar();
</script>
` + tkNav('beranda'));
  }

  // ---- Daftar pekerjaan yang belum selesai ----
  const list = await qp(`SELECT * FROM (SELECT DISTINCT ON (kode_pekerjaan) *, tanggal::text AS tgl,
        COUNT(*) OVER (PARTITION BY kode_pekerjaan) AS n, MIN(tanggal) OVER (PARTITION BY kode_pekerjaan) AS awal FROM laporan_workshop
        WHERE ${BLN} AND kode_pekerjaan <> '' AND id_pembuat = ? ORDER BY kode_pekerjaan, tanggal DESC, id_workshop DESC) t
      WHERE keterangan <> 'Selesai' AND awal <= ?::date`, [+bln, +thn, idK, tgl]);
  for (const r of list) { r.tanpa = hariTanpaInput(String(r.tgl).slice(0, 10), hariIni); r.level = levelIngat(r.tanpa); }
  list.sort((a, b) => b.tanpa - a.tanpa || String(a.kode_pekerjaan).localeCompare(String(b.kode_pekerjaan), undefined, { numeric: true, sensitivity: 'base' }));
  const kartu = list.map((r) => {
    const t = +r.target_jam || 0, a = +r.akumulasi_jam || 0, pr = t > 0 ? Math.min(100, Math.round((a * 100) / t)) : 0;
    const sisa = Math.max(0, t - a), kd = tkE(r.kode_pekerjaan);
    return `<div class="card kj" data-kode="${kd}" data-cari="${tkE((r.kode_pekerjaan + ' ' + r.jenis_pekerjaan).toLowerCase())}" style="padding:14px;border:2px solid var(--cardb)">
    ${r.level ? `<span class="tag" style="margin-bottom:6px;background:${r.level === 'lewat' ? '#fee2e2' : r.level === 'h4' ? '#FFE0B2' : '#FFF4C2'};color:${r.level === 'lewat' ? '#b91c1c' : '#8A4B00'}"><i class="fa-solid fa-bell"></i> ${r.tanpa} hari belum diinput${r.level === 'lewat' ? ' · lewat batas' : r.level === 'h4' ? ' · batas terakhir' : ' · besok batas'}</span><br>` : `<span class="mut" style="font-size:12px">${r.tanpa === 0 ? 'Sudah diinput hari ini' : r.tanpa + ' hari belum diinput'}</span><br>`}<a href="/teknisi-lanjutan?kode=${encodeURIComponent(r.kode_pekerjaan)}${tq}" style="text-decoration:none;color:var(--txt);display:block"><b style="font-size:17px">[${kd}] ${tkE(r.jenis_pekerjaan)}</b></a>
    <div style="height:11px;border-radius:99px;background:var(--ring);overflow:hidden;margin:10px 0 4px"><i class="bar" style="display:block;height:100%;width:${pr}%;border-radius:99px;background:linear-gradient(90deg,#FFC800,#FFD84D)"></i></div>
    <div class="mut inf">${a} / ${t} jam · sisa ${sisa} · terakhir ${tkE(tkTglPanjang(r.tgl))}</div>
    <div class="jrow" style="margin-top:10px;gap:6px">${[1, 2, 4, 8].map((n) => `<button type="button" class="jb" data-cepat="${n}">+${n}</button>`).join('')}${sisa > 0 && ![1, 2, 4, 8].includes(sisa) && sisa <= 24 ? `<button type="button" class="jb" data-cepat="${sisa}" style="background:#d1fae5;color:#047857">Selesai +${sisa}</button>` : ''}</div>
    <a href="/teknisi-lanjutan?kode=${encodeURIComponent(r.kode_pekerjaan)}${tq}" style="color:var(--acc);font-weight:800;margin-top:6px;display:block;text-decoration:none">Atur detail / uraian ›</a>
  </div>`;
  }).join('');
  return htmlRes(tkHead('Pekerjaan Lanjutan') + tkCssInput() + `<div class="tk-isi">
  ${tkBar('Pekerjaan Lanjutan', 'Ketuk pekerjaan yang dilanjutkan', list.length + ' belum selesai', '/teknisi-beranda')}
  ${tkChipTanggal(tgl, hariIni)}
  ${list.length ? '' : '<div class="card mut" style="text-align:center;padding:26px 14px">Tidak ada pekerjaan yang belum selesai.<br>Gunakan <b>Pekerjaan Baru</b> di beranda.</div>'}
  ${list.length > 4 ? '<input id="cari" type="search" placeholder="Cari kode / nama pekerjaan…" style="margin-bottom:10px">' : ''}
  <div class="mut" style="margin-bottom:8px">Ketuk <b>+jam</b> untuk langsung menyimpan tanpa membuka halaman lain. Salah ketuk? tekan BATAL.</div>
  <div id="daftar">${kartu}</div>
</div>
` + tkToast() + tkJsBersama() + `<script>
const cari = $('cari'); if (cari) cari.addEventListener('input', () => { const q = cari.value.trim().toLowerCase(); document.querySelectorAll('.kj').forEach(k => k.style.display = !q || k.dataset.cari.includes(q) ? '' : 'none'); });
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-cepat]'); if (!b || b.disabled) return;
  const k = b.closest('.kj'), n = +b.dataset.cepat; b.disabled = true;
  const j = await kirim({aksi:'lanjut_simpan', tanggal:TGL_ISO, kode:k.dataset.kode, jam:n, target:0, uraian:''});
  b.disabled = false; if (!j) return;
  if (!j.ok) { toast(j.pesan || 'Gagal menyimpan', [], 'err'); return; }
  if (j.offline) { toast('Tersimpan di HP (tidak ada sinyal), terkirim otomatis saat sinyal kembali · +' + n + ' jam [' + k.dataset.kode + ']', [], 'ok'); return; }
  const i = j.job, pr = i.target > 0 ? Math.min(100, Math.round(i.akum * 100 / i.target)) : 0;
  k.querySelector('.bar').style.width = pr + '%'; k.querySelector('.inf').textContent = i.akum + ' / ' + i.target + ' jam · sisa ' + Math.max(0, i.target - i.akum);
  if (i.selesai) { toast('Selesai! [' + i.kode + '] ' + i.akum + ' dari ' + i.target + ' jam', j.ids, 'ok'); k.style.opacity = .45; k.querySelectorAll('button').forEach(x => x.disabled = true); }
  else toast('Tersimpan [' + i.kode + '] +' + n + ' jam → ' + i.akum + ' / ' + i.target, j.ids);
});
function sesudahBatal(){ location.reload(); }
</script>
` + tkNav('beranda'));

}
