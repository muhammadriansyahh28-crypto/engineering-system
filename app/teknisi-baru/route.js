// PEKERJAAN BARU (HP teknisi) — terjemahan teknisi-baru.php v17.
// Kode baru otomatis. Jam < target => otomatis jadi Pekerjaan Lanjutan; jam >= target => otomatis Selesai.
import { htmlRes, alihkan, js } from '@/lib/php';
import { sesiTeknisi, wsKodeBaru, wsDataForm } from '@/lib/ws-teknisi';
import { tkHead, tkNav, tkBar, tkCssInput, tkToast, tkJsBersama, tkChipTanggal } from '@/lib/teknisi-ui';
import { sekarangWita } from '@/lib/format';

export const dynamic = 'force-dynamic';
export async function GET(req) {
  const u = await sesiTeknisi();
  if (!u) return alihkan(req, '/login');
  const now = sekarangWita(), namaT = u.nama_lengkap;
  const kodeNext = await wsKodeBaru(String(now.bulan).padStart(2, '0'), String(now.tahun));
  const form = await wsDataForm(namaT);
  return htmlRes(tkHead('Pekerjaan Baru') + tkCssInput() + `<div class="tk-isi" style="padding-bottom:210px">
  ${tkBar('Pekerjaan Baru', 'Kode otomatis: ' + kodeNext, '', '/teknisi-beranda')}
  ${tkChipTanggal(now.tanggal, now.tanggal)}
  <div class="card">
    <label class="lbl">Jenis pekerjaan</label>
    <input id="iJenis" placeholder="Ketik, atau pilih dari daftar di bawah" autocomplete="off">
    <div class="dl" id="listJenis"></div>
    <label class="lbl">Target (jam)</label>
    <div class="chs" id="cTarget"></div>
    <input id="iTarget" type="number" inputmode="numeric" min="1" placeholder="atau ketik angka lain">
    <label class="lbl">Jam kerja sekarang</label>
    <div class="chs" id="cJam"></div>
    <input id="iJam" type="number" inputmode="numeric" min="0" max="24" placeholder="atau ketik jam lain">
    <label class="lbl">Uraian pengerjaan</label>
    <div class="chs" id="cUraian"></div>
    <div style="display:flex;gap:8px"><textarea id="iUraian" rows="2" placeholder="Boleh dikosongkan (diisi sama dengan jenis pekerjaan)" style="flex:1"></textarea><button type="button" class="mic" id="micBaru" title="Bicara" hidden><i class="fa-solid fa-microphone"></i></button></div>
    <label class="lbl">Dikerjakan oleh</label>
    <div class="chs" id="cNama"></div>
  </div>
</div>
<div class="sticky-simpan"><div><button type="button" class="btn" id="simpan" style="background:linear-gradient(135deg,#FFC800,#FFD84D);color:#111;padding:16px;font-size:18px">SIMPAN</button></div></div>
` + tkToast() + tkJsBersama() + `<script>
const D = ${js({ jenis: form.jenis, nama: form.nama, saya: namaT })};
let jamBaru = 0, tek = new Set([D.saya]);
function isiJenis(){
  const q = $('iJenis').value.trim().toLowerCase(), box = $('listJenis'), l = D.jenis.filter(x => !q || x.toLowerCase().includes(q));
  box.innerHTML = l.length ? l.map(x => '<button type="button" class="' + (x.toLowerCase() === q ? 'a' : '') + '">' + esc(x) + '</button>').join('') : '<div class="kosong">Tidak ada yang cocok. Jenis ini akan disimpan sebagai pekerjaan baru.</div>';
}
$('iJenis').addEventListener('input', isiJenis);
$('listJenis').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('iJenis').value = b.textContent; isiJenis(); });
chips($('cTarget'), [4, 8, 14, 24].map(n => ({v:n, l:n + ' jam'})), v => { $('iTarget').value = v; setAktif($('cTarget'), v); });
$('iTarget').addEventListener('input', () => setAktif($('cTarget'), $('iTarget').value));
chips($('cJam'), [0, 1, 2, 4, 8].map(n => ({v:n, l: n ? '+' + n : 'Belum'})), v => { jamBaru = +v; $('iJam').value = ''; setAktif($('cJam'), v); }, v => +v === 0);
$('iJam').addEventListener('input', () => { const n = parseInt($('iJam').value, 10); jamBaru = isNaN(n) ? 0 : n; setAktif($('cJam'), $('iJam').value); });
chipUraian($('cUraian'), $('iUraian'));
chips($('cNama'), D.nama, (v, b) => { tek.has(v) ? tek.delete(v) : tek.add(v); b.classList.toggle('a', tek.has(v)); }, v => tek.has(v));
pasangMic($('micBaru'), $('iUraian'));
isiJenis();
$('simpan').addEventListener('click', async () => {
  const jenis = $('iJenis').value.trim(), target = parseInt($('iTarget').value, 10) || 0;
  if (!jenis) { toast('Pilih atau ketik jenis pekerjaan.', [], 'err'); return; }
  if (target < 1) { toast('Pilih atau ketik target jam.', [], 'err'); return; }
  if (jamBaru < 0 || jamBaru > 24) { toast('Jam kerja harus 0 – 24.', [], 'err'); return; }
  const j = await kirim({aksi:'baru', tanggal:TGL_ISO, jenis, target, jam:jamBaru, uraian:$('iUraian').value.trim(), teknisi:[...tek].join(', ')});
  if (!j) return;
  if (!j.ok) { toast(j.pesan || 'Gagal menyimpan', [], 'err'); return; }
  if (j.offline) {
    toast('Tersimpan di HP (tidak ada sinyal). Otomatis terkirim saat sinyal kembali · ' + tglPanjang(TGL_ISO), [], 'ok');
    const b0 = $('simpan'); b0.onclick = null; b0.replaceWith(Object.assign(document.createElement('a'), {className:'btn', href:'/teknisi-beranda', innerHTML:'<i class="fa-solid fa-house"></i> Kembali ke Beranda', style:'padding:16px;font-size:18px;display:block;text-align:center'}));
    return;
  }
  const info = j.job, selesai = info.selesai;
  toast(selesai ? 'Selesai! [' + info.kode + '] ' + info.akum + ' dari ' + info.target + ' jam tercapai · ' + tglPanjang(TGL_ISO)
    : 'Tersimpan [' + info.kode + ']. Baru ' + info.akum + ' dari ' + info.target + ' jam, otomatis masuk Pekerjaan Lanjutan dan Riwayat · ' + tglPanjang(TGL_ISO), [j.id_log], selesai ? 'ok' : '');
  const bt = $('simpan'); bt.onclick = null; bt.replaceWith(Object.assign(document.createElement('a'), {className:'btn', href:'/teknisi-beranda', innerHTML:'<i class="fa-solid fa-house"></i> Kembali ke Beranda', style:'padding:16px;font-size:18px;display:block;text-align:center;background:linear-gradient(135deg,#1f2937,#374151)'}));
});
function gantiTanggal(){}   // pada halaman ini tanggal cukup disimpan di TGL_ISO (tanpa muat ulang agar isian tidak hilang)
function sesudahBatal(){ location.reload(); }
</script>
` + tkNav('beranda'));
}
