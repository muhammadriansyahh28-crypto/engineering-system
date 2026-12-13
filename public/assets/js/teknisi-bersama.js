// Pembantu bersama halaman input HP teknisi (terjemahan tkJsBersama di includes/teknisi-ui.php)
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let sibuk = false, tmToast = null, lastIds = [];
function toast(teks, ids, tipe){
  clearTimeout(tmToast); lastIds = ids || [];
  $('toast').className = 'toast b' + (tipe ? ' ' + tipe : ''); $('toastTeks').textContent = teks;
  $('toastBatal').style.display = lastIds.length ? '' : 'none';
  tmToast = setTimeout(() => $('toast').classList.remove('b'), lastIds.length ? 9000 : 4500);
}
const OFFLINE_OK = ['baru', 'lanjut_simpan'];   // hanya dua jenis input ini yang boleh antri saat tanpa sinyal
const uidBaru = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(16).slice(2);
function simpanDiHp(o){
  if (!window.TkAntrian) return null;
  window.TkAntrian.tambah(o);
  return {ok:true, offline:true, ids:[], id_log:null, job:{kode:'', akum:o.jam || 0, target:o.target || 0, selesai:false, hari:0}};
}
async function kirim(o){
  if (sibuk) return null; sibuk = true; document.body.style.pointerEvents = 'none';
  const bisaAntri = OFFLINE_OK.includes(o.aksi); if (bisaAntri && !o.uid) o.uid = uidBaru();
  try {
    if (bisaAntri && !navigator.onLine) return simpanDiHp(o);
    const r = await fetch('/teknisi-hari-ini', {method:'POST', headers:{'Content-Type':'application/json','X-Requested-With':'fetch'}, body: JSON.stringify(o)});
    return await r.json();
  } catch (e) {
    if (bisaAntri) { const h = simpanDiHp(o); if (h) return h; }
    toast('Tidak tersambung. Cek sinyal lalu coba lagi.', [], 'err'); return null;
  }
  finally { sibuk = false; document.body.style.pointerEvents = ''; }
}
function setAktif(box, v){ box.querySelectorAll('.ch').forEach(x => x.classList.toggle('a', x.dataset.v === String(v))); }
function chips(box, arr, onPick, aktif){
  box.innerHTML = '';
  arr.forEach(it => { const v = typeof it === 'object' ? it.v : it, l = typeof it === 'object' ? it.l : it;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ch'; b.textContent = l; b.dataset.v = v;
    if (aktif && aktif(v)) b.classList.add('a');
    b.addEventListener('click', () => onPick(v, b)); box.appendChild(b); });
}
const gabung = a => a.length <= 1 ? a.join('') : a.slice(0,-1).join(', ') + ' dan ' + a[a.length-1];
function chipUraian(box, ta){
  const ALAT = [['mesin las','Mesin Las'],['mesin bubut','Mesin Bubut'],['mesin frais','Mesin Frais'],['gerinda','Gerinda'],['mesin bor','Mesin Bor'],['blender (potong)','Potong / Blender']];
  const AKSI = [['pembongkaran','Pembongkaran'],['perakitan','Perakitan'],['pemasangan','Pemasangan']];
  const pilih = new Set(); let otomatis = '';
  const susun = () => { const ak = AKSI.filter(x => pilih.has(x[0])).map(x => x[0]), al = ALAT.filter(x => pilih.has(x[0])).map(x => x[0]);
    if (!ak.length && !al.length) return ''; return 'Proses ' + (ak.length ? gabung(ak) : 'pengerjaan') + (al.length ? ' dengan ' + gabung(al) : ''); };
  chips(box, [...AKSI, ...ALAT].map(x => ({v:x[0], l:x[1]})), (k, b) => {
    const bebas = ta.value.trim() !== '' && ta.value !== otomatis;
    if (bebas) { ta.value = ta.value.replace(/[\s,.]+$/, '') + ', ' + b.textContent.toLowerCase(); otomatis = ''; return; }
    pilih.has(k) ? pilih.delete(k) : pilih.add(k); b.classList.toggle('a', pilih.has(k)); ta.value = otomatis = susun();
  });
}
function pasangMic(btn, ta){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return;
  btn.hidden = false; let rec = null;
  btn.addEventListener('click', () => {
    if (rec) { rec.stop(); return; }
    rec = new SR(); rec.lang = 'id-ID'; rec.interimResults = false; rec.continuous = false;
    rec.onresult = ev => { const t = ev.results[0][0].transcript; ta.value = (ta.value.trim() ? ta.value.replace(/[\s,]+$/, '') + ', ' : '') + t; };
    rec.onend = () => { rec = null; btn.classList.remove('on'); }; rec.onerror = () => { rec = null; btn.classList.remove('on'); };
    btn.classList.add('on'); try { rec.start(); } catch(e) { rec = null; btn.classList.remove('on'); }
  });
}
// Batal: urutan terbalik (jam dulu, lalu target)
$('toastBatal').addEventListener('click', async () => {
  const ids = lastIds.slice().reverse(); $('toast').classList.remove('b');
  for (const id of ids) { const j = await kirim({aksi:'batal', id_log:id}); if (!j || !j.ok) { toast((j && j.pesan) || 'Gagal membatalkan', [], 'err'); return; } }
  if (typeof sesudahBatal === 'function') sesudahBatal(); else location.reload();
});
