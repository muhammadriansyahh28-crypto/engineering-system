// Kerangka tampilan HP untuk Teknisi (terjemahan includes/teknisi-ui.php versi v17)
import { NAMA_SISTEM } from './nama';
export const BATAS_EDIT_TEKNISI_JAM = 24;
export const tkE = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
/** Tanggal panjang: "Selasa, 8 Desember 2026" (masukan YYYY-MM-DD) */
export function tkTglPanjang(iso) {
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  if (!y) return '';
  return `${HARI[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}, ${d} ${BULAN[m]} ${y}`;
}
export const tkDmy = (iso) => String(iso).slice(0, 10).split('-').reverse().join('/');
export const tambahHariIso = (iso, n) => new Date(Date.parse(String(iso).slice(0, 10) + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);

export function tkHead(judul) {
  return `<!DOCTYPE html>
<html lang="id"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#FFC800">
<link rel="manifest" href="/assets/manifest-teknisi.webmanifest">
<link rel="apple-touch-icon" href="/assets/img/ikon-teknisi-192.png">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Workshop">
<title>${tkE(judul)} - ${NAMA_SISTEM}</title>
<link rel="stylesheet" href="/assets/vendor/inter/inter.css">
<script>if("serviceWorker"in navigator)window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){})})</script>
<script src="/assets/js/teknisi-offline.js?v=20261213a" defer></script>
<link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
<style>
:root{--bg:#fffdf2;--txt:#1f2937;--mut:#6b7280;--card:#fff;--cardb:#efe2a8;--inp:#fff;--inpr:#fbf6e0;--nav:#fff;--navb:#efe2a8;--acc:#9a7400;--abu:#f3efdc;--sh:0 3px 12px rgba(154,116,0,.10);
 --okbg:#d1fae5;--okt:#047857;--prbg:#FFF1B8;--prt:#8A6800;--btnbayang:rgba(255,200,0,.45);--ring:#f4e7ad;--ikbg:#FFF4C2;--ikt:#9a7400}
*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}
body{font-family:Inter,Arial,sans-serif;background:var(--bg);color:var(--txt);min-height:100vh;min-height:100dvh;font-size:17px}
.tk{max-width:520px;margin:0 auto;min-height:100dvh;display:flex;flex-direction:column}
.tk-isi{flex:1;padding:16px 16px 150px}
.hero{margin:-16px -16px 0;height:250px;padding:30px 18px 0;background:linear-gradient(180deg,rgba(0,0,0,.50),rgba(0,0,0,.05) 45%,rgba(0,0,0,.62)),url(/assets/img/login/teknisi-header.jpg) 40% center/cover;color:#fff;position:relative;text-shadow:0 1px 4px rgba(0,0,0,.55)}
.hero .mut{color:#f1f5f9}
.hero-nama{font-size:20px;font-weight:800}
.av{width:42px;height:42px;border-radius:50%;background:#1f2937;color:#FFC800;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;flex:none}
.sheet{background:var(--bg);border-radius:26px 26px 0 0;margin:-46px -16px 0;padding:16px;position:relative}
.ingat{border-radius:16px;padding:13px 14px;margin-bottom:10px;display:flex;gap:12px;align-items:center;text-decoration:none;color:#1f2937;border:2px solid;box-shadow:var(--sh)}.ingat i.ik{font-size:26px;flex:none}.ingat b{font-size:15px;line-height:1.25;display:block}.ingat small{font-size:13px;display:block;margin-top:2px}.ingat .go{margin-left:auto;font-weight:800;font-size:13px;white-space:nowrap}
.ingat.h3{background:#FFF4C2;border-color:#FFC800}.ingat.h4{background:#FFE0B2;border-color:#fb923c}.ingat.lewat{background:#fee2e2;border-color:#ef4444}.ingat.lewat i.ik{color:#dc2626}.ingat.h4 i.ik{color:#ea580c}.ingat.h3 i.ik{color:#9a7400}
.kpi{border-top:4px solid #FFC800;display:flex;gap:14px;align-items:center;background:var(--card);border-radius:20px;padding:14px;box-shadow:0 10px 26px rgba(15,40,74,.14);border:1px solid var(--cardb)}
.ring{width:86px;height:86px;border-radius:50%;background:conic-gradient(#FFC800 calc(var(--p)*1%),var(--ring) 0);display:flex;align-items:center;justify-content:center;flex:none}
.ring div{width:66px;height:66px;border-radius:50%;background:var(--card);display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:18px}
.ring small{font-size:8px;color:var(--mut);font-weight:600}
.qa{display:flex;gap:10px;margin:12px 0}
.qa a{flex:1;text-decoration:none;background:var(--card);border:1px solid var(--cardb);border-radius:16px;padding:12px 6px;text-align:center;font-size:11px;font-weight:700;color:var(--txt);box-shadow:var(--sh)}
.qa a i{display:block;font-size:20px;margin-bottom:6px;color:var(--ikt)}
.qa a.pri{background:linear-gradient(135deg,#FFC800,#FFD84D);color:#111;border:0;box-shadow:0 8px 20px var(--btnbayang)}.qa a.pri i{color:#111}
.ic{width:38px;height:38px;border-radius:11px;background:var(--ikbg);color:var(--ikt);display:flex;align-items:center;justify-content:center;flex:none}
.item{display:flex;gap:10px;align-items:center;background:var(--card);border:1px solid var(--cardb);border-radius:14px;padding:11px 12px;margin-bottom:8px;box-shadow:var(--sh)}
.hbar{margin:-16px -16px 14px;padding:30px 18px 16px;background:linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,.45)),url(/assets/img/login/teknisi-header.jpg) 45% center/cover;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.5)}
.hbar b{font-size:19px}.hbar .mut{color:#f1f5f9}.hbar .badge{background:rgba(255,200,0,.95);color:#111;text-shadow:none}
.hd{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}
.mut{font-size:14px;color:var(--mut)}
.badge{background:#FFC80033;color:var(--acc);border-radius:10px;padding:4px 10px;font-size:11px;font-weight:700;white-space:nowrap}
.hero .badge{background:rgba(255,200,0,.95);color:#111;text-shadow:none}
.big{display:block;text-decoration:none;border-radius:18px;padding:20px 16px;text-align:center;font-weight:800;font-size:16px;color:#111;margin:-26px 0 14px;position:relative;background:linear-gradient(135deg,#FFC800,#FFD84D);box-shadow:0 10px 26px var(--btnbayang)}
.big i{margin-right:8px}
.card{background:var(--card);border:1px solid var(--cardb);border-radius:14px;padding:13px;margin-bottom:10px;box-shadow:var(--sh)}
.dua{display:flex;gap:10px}.dua>*{flex:1}
.angka{font-size:26px;font-weight:800;color:var(--acc)}
.lbl{font-size:14px;color:var(--mut);margin:12px 0 5px;font-weight:600;display:block}
input,select,textarea{width:100%;background:var(--inp);border:1px solid var(--cardb);border-radius:12px;padding:13px;font-size:16px;color:var(--txt);font-family:inherit}
input:focus,select:focus,textarea:focus{outline:2px solid var(--acc);border-color:var(--acc)}
input[readonly]{background:var(--inpr);color:var(--mut)}
.seg{display:flex;background:var(--card);border:1px solid var(--cardb);border-radius:12px;padding:4px;margin:4px 0 6px}
.seg label{flex:1;text-align:center;padding:10px;font-size:13px;border-radius:9px;color:var(--mut);margin:0;cursor:pointer}
.seg label.a{background:#FFC800;color:#111;font-weight:800}
.btn{display:block;width:100%;border:0;text-decoration:none;text-align:center;color:#111;font-weight:700;font-size:15px;border-radius:12px;padding:14px;background:linear-gradient(135deg,#FFC800,#FFD84D);font-family:inherit;cursor:pointer}
.btn[style*="#1f2937"],.btn[style*="#374151"],.btn[style*="31, 41, 55"]{color:#fff !important}
.btn.gr{background:linear-gradient(135deg,#FFC800,#FFD84D);color:#111}.btn.abu{background:var(--abu);color:var(--txt)}
.tag{display:inline-block;border-radius:8px;padding:2px 9px;font-size:11px;font-weight:700;background:var(--okbg);color:var(--okt)}
.tag.y{background:var(--prbg);color:var(--prt)}
.judul-kecil{font-size:12px;color:var(--mut);font-weight:700;margin:16px 0 8px;letter-spacing:.5px}
.nav{position:fixed;left:0;right:0;bottom:0;background:var(--nav);border-top:1px solid var(--navb);padding-bottom:env(safe-area-inset-bottom);z-index:20}
.nav div{max-width:520px;margin:0 auto;display:flex}
.nav a,.nav button{flex:1;text-align:center;padding:10px 0 12px;font-size:13px;color:var(--mut);text-decoration:none;background:none;border:0;font-family:inherit;cursor:pointer}
.nav a i,.nav button i{display:block;font-size:19px;margin-bottom:3px}.nav a.a{color:var(--acc);font-weight:700}
.sticky{position:fixed;left:0;right:0;bottom:calc(62px + env(safe-area-inset-bottom));background:var(--nav);border-top:1px solid var(--navb);padding:10px 14px;z-index:20}
.sticky div{max-width:520px;margin:0 auto;display:flex;gap:8px}.sticky .btn{padding:13px 8px;font-size:14px}
.pesan{background:#10b98126;border:1px solid #10b981;color:var(--okt);border-radius:12px;padding:11px 13px;font-size:13px;font-weight:600;margin-bottom:12px}
.pesan.err{background:#ef444426;border-color:#ef4444;color:#ef4444}
.ok{text-align:center;margin-top:70px}.ok .c{width:84px;height:84px;border-radius:50%;background:var(--okbg);color:var(--okt);font-size:42px;line-height:84px;margin:0 auto 14px}
.edit{float:right;font-size:12px;color:var(--acc);text-decoration:none;font-weight:700}
.keluar{color:#fff;text-decoration:none;font-size:18px;padding:6px;opacity:.85}
</style>
</head><body><div class="tk">
`;
}
export function tkBar(judul, sub = '', badge = '', balik = '') {
  return `<div class="hbar">${balik ? `<a href="${tkE(balik)}" style="display:inline-block;color:#111;text-decoration:none;font-weight:800;font-size:14px;background:rgba(255,200,0,.95);text-shadow:none;border-radius:99px;padding:6px 14px;margin-bottom:8px"><i class="fa-solid fa-arrow-left"></i> Kembali</a>` : ''}<div class="hd" style="margin:0"><b>${tkE(judul)}</b>${badge ? `<span class="badge">${tkE(badge)}</span>` : ''}</div>${sub ? `<div class="mut" style="margin-top:3px">${tkE(sub)}</div>` : ''}</div>`;
}
export function tkNav(aktif) {
  return `</div>
<nav class="nav"><div>
<a href="/teknisi-beranda" class="${aktif === 'beranda' ? 'a' : ''}"><i class="fa-solid fa-house"></i>Beranda</a>
<a href="/teknisi-laporan" class="${aktif === 'laporan' ? 'a' : ''}"><i class="fa-solid fa-table-list"></i>Laporan</a>
<a href="/teknisi-riwayat" class="${aktif === 'riwayat' ? 'a' : ''}"><i class="fa-solid fa-clipboard-list"></i>Riwayat</a>
</div></nav>
</body></html>`;
}
/** Satu baris laporan workshop milik teknisi (dipakai form lama) */
export function tkKartu(r, bolehEdit) {
  const sel = (r.keterangan ?? '') === 'Selesai';
  return `<div class="item">
  <div class="ic"><i class="fa-solid ${sel ? 'fa-circle-check' : 'fa-screwdriver-wrench'}"></i></div>
  <div style="flex:1;min-width:0"><b style="font-size:13px">[${tkE(r.kode_pekerjaan)}] ${tkE(r.jenis_pekerjaan)}</b>
    <div class="mut">${tkDmy(r.tanggal)} · ${parseInt(r.waktu_progres, 10) || 0} jam · ${parseInt(r.akumulasi_jam, 10) || 0}/${parseInt(r.target_jam, 10) || 0}</div></div>
  <div style="text-align:right"><span class="tag ${sel ? '' : 'y'}">${sel ? 'Selesai' : 'Proses'}</span>
    ${bolehEdit ? `<div style="margin-top:5px"><a class="edit" style="float:none" href="/teknisi-workshop?id=${parseInt(r.id_workshop, 10)}"><i class="fa-solid fa-pen"></i> Ubah</a></div>`
    : '<div class="mut" style="margin-top:5px;font-size:10px"><i class="fa-solid fa-lock"></i> Terkunci</div>'}</div>
</div>`;
}
/** Dialog konfirmasi hapus pekerjaan. Panggil mintaHapus(kode, jenis, bulan, tahun, jumlahHari, jumlahJam). */
export function tkModalHapus(urlSesudah) {
  return `<div id="ovHapus" style="position:fixed;inset:0;background:rgba(15,23,42,.6);z-index:60;display:none;align-items:center;justify-content:center;padding:20px">
  <div style="background:var(--card);color:var(--txt);border-radius:22px;padding:22px;width:100%;max-width:420px;text-align:center">
    <div style="font-size:46px;color:#dc2626"><i class="fa-solid fa-trash-can"></i></div>
    <h3 id="hpJudul" style="font-size:19px;margin:8px 0"></h3>
    <p id="hpIsi" style="font-size:15px;line-height:1.45;margin-bottom:14px;color:var(--mut)"></p>
    <button type="button" id="hpYa" class="btn" style="background:#dc2626;padding:16px;font-size:16px;margin-bottom:8px">YA, HAPUS</button>
    <button type="button" id="hpBatal" class="btn abu" style="padding:16px;font-size:16px">BATAL</button>
  </div></div>
<script>
(function(){ let tgt = null;
  window.mintaHapus = function(kode, jenis, bln, thn, hari, jam){
    tgt = {kode, bln, thn};
    document.getElementById('hpJudul').textContent = 'Hapus pekerjaan [' + kode + '] ' + jenis + '?';
    document.getElementById('hpIsi').innerHTML = 'Semua catatan ' + hari + ' hari kerja (' + jam + ' jam) ikut terhapus dari riwayat <b>dan dari laporan admin</b>. Admin masih bisa memulihkannya dari Tempat Sampah.';
    document.getElementById('ovHapus').style.display = 'flex';
  };
  document.getElementById('hpBatal').onclick = () => { document.getElementById('ovHapus').style.display = 'none'; };
  document.getElementById('hpYa').onclick = async function(){
    this.disabled = true; this.textContent = 'Menghapus...';
    try {
      const r = await fetch('/teknisi-hari-ini', {method:'POST', headers:{'Content-Type':'application/json','X-Requested-With':'fetch'}, body: JSON.stringify({aksi:'hapus', kode:tgt.kode, bulan:tgt.bln, tahun:tgt.thn})});
      const j = await r.json();
      if (j.ok) location.href = ${JSON.stringify(urlSesudah)}; else { alert(j.pesan || 'Gagal menghapus'); this.disabled = false; this.textContent = 'YA, HAPUS'; document.getElementById('ovHapus').style.display = 'none'; }
    } catch (e) { alert('Tidak tersambung. Cek sinyal lalu coba lagi.'); this.disabled = false; this.textContent = 'YA, HAPUS'; }
  };
})();
</script>
`;
}
export const tkCssInput = () => `<style>
.ch{border:1px solid var(--cardb);background:var(--card);color:var(--txt);border-radius:99px;padding:10px 14px;font-size:14px;font-weight:600;font-family:inherit;cursor:pointer}
.ch.a{background:#FFC800;color:#111;border-color:#e0ac00}
.chs{display:flex;flex-wrap:wrap;gap:7px;margin:4px 0 8px}
.jb{flex:1;height:60px;border:0;border-radius:14px;font-size:21px;font-weight:800;color:#111;font-family:inherit;cursor:pointer;background:linear-gradient(135deg,#FFC800,#FFD84D);box-shadow:0 5px 14px var(--btnbayang)}
.jb:active{transform:scale(.96)}.jb.sisa{background:linear-gradient(135deg,#FFC800,#FFD84D);color:#111;box-shadow:0 5px 14px rgba(16,185,129,.3);font-size:16px}
.jrow{display:flex;gap:8px;margin:8px 0}
.dl{max-height:176px;overflow:auto;border:1px solid var(--cardb);border-radius:12px;background:var(--card);margin-top:8px}
.dl button{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid var(--cardb);background:none;color:var(--txt);padding:9px 12px;font-size:14px;line-height:1.3;font-family:inherit;cursor:pointer}
.dl button:last-child{border-bottom:0}.dl button.a{background:#FFC800;color:#111}.dl .kosong{padding:10px 12px;color:var(--mut);font-size:13px}
.mic{border:0;background:var(--abu);color:var(--txt);border-radius:12px;width:52px;font-size:20px;cursor:pointer}.mic.on{background:#ef4444;color:#fff}
.tglchip{position:relative;display:flex;align-items:center;gap:12px;background:var(--ikbg);color:var(--ikt);border-radius:16px;padding:12px 14px;margin-bottom:12px}.tglchip i{font-size:26px}.tglchip b{font-size:18px;color:var(--txt)}
.sticky-simpan{position:fixed;left:0;right:0;bottom:calc(62px + env(safe-area-inset-bottom));background:var(--nav);border-top:1px solid var(--navb);padding:10px 14px;z-index:20}
.sticky-simpan div{max-width:520px;margin:0 auto}
.toast{position:fixed;left:12px;right:12px;bottom:calc(142px + env(safe-area-inset-bottom));max-width:496px;margin:0 auto;background:#0f172a;color:#fff;border-radius:14px;padding:12px 14px;display:none;align-items:center;gap:10px;z-index:50;font-size:14px;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,.35)}
.toast.b{display:flex}.toast.err{background:#b91c1c}.toast.ok{background:#047857}
.toast button{margin-left:auto;border:0;background:#FFC800;color:#fff;border-radius:10px;padding:8px 14px;font-weight:800;cursor:pointer;font-family:inherit}
</style>
`;
export const tkToast = () => '<div class="toast" id="toast"><span id="toastTeks"></span><button type="button" id="toastBatal">BATAL</button></div>';
export const tkJsBersama = () => '<script src="/assets/js/teknisi-bersama.js?v=20261211b"></script>';
/** Tanggal yang dipilih lewat ?tgl=YYYY-MM-DD (hanya bulan berjalan, tidak boleh masa depan) */
export function tkTglPilih(t, hariIni) {
  t = String(t ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t) || isNaN(Date.parse(t + 'T00:00:00Z')) || new Date(t + 'T00:00:00Z').toISOString().slice(0, 10) !== t) return hariIni;
  if (t > hariIni || t.slice(0, 7) !== hariIni.slice(0, 7)) return hariIni;
  return t;
}
/** Kartu tanggal yang bisa diubah */
export function tkChipTanggal(tgl, hariIni) {
  return `<label class="tglchip" style="cursor:pointer"><i class="fa-solid fa-calendar-day"></i>
  <div style="flex:1"><div class="mut" style="font-size:12px">Tanggal input</div><b id="tglTeks">${tkE(tkTglPanjang(tgl))}</b></div>
  <span style="background:var(--card);color:var(--acc);border-radius:99px;padding:7px 14px;font-weight:800;font-size:13px">Ubah tanggal</span>
  <input type="date" id="tglInput" value="${tkE(tgl)}" min="${hariIni.slice(0, 8)}01" max="${hariIni}" style="position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer">
</label>
<script>
(function(){
  const H = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'], B = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  window.tglPanjang = iso => { const d = new Date(iso + 'T00:00:00'); return H[d.getDay()] + ', ' + d.getDate() + ' ' + B[d.getMonth()] + ' ' + d.getFullYear(); };
  window.TGL_ISO = ${JSON.stringify(tgl)};
  const i = document.getElementById('tglInput');
  i.addEventListener('click', () => { try { i.showPicker(); } catch (e) {} });
  i.addEventListener('change', () => {
    if (!i.value) return;
    window.TGL_ISO = i.value; document.getElementById('tglTeks').textContent = window.tglPanjang(i.value);
    if (typeof gantiTanggal === 'function') gantiTanggal(i.value);
    else { const u = new URL(location.href); u.searchParams.set('tgl', i.value); location.href = u.toString(); }
  });
})();
</script>
`;
}

/** Banner pengingat: pekerjaan lanjutan yang sudah 3 / 4 / >4 hari tanpa input. daftar = hasil pengingatPekerjaan() */
export function tkBannerIngat(daftar, batas = 4) {
  if (!daftar.length) return '';
  const tampil = daftar.slice(0, 3);
  const teks = (d) => d.level === 'lewat' ? 'Sudah ' + d.tanpa + ' hari belum diinput · melewati batas ' + batas + ' hari' : d.level === 'h4' ? 'Sudah ' + d.tanpa + ' hari belum diinput · HARI INI batas terakhir' : 'Sudah ' + d.tanpa + ' hari belum diinput · besok batas ' + batas + ' hari';
  return tampil.map((d) => `<a class="ingat ${d.level}" href="/teknisi-lanjutan?kode=${encodeURIComponent(d.kode)}"><i class="ik fa-solid ${d.level === 'lewat' ? 'fa-triangle-exclamation' : 'fa-bell'}"></i>
  <div style="min-width:0"><b>[${tkE(d.kode)}] ${tkE(d.jenis)}</b><small>${teks(d)} · ${d.akum}/${d.target} jam</small></div><span class="go">Input ›</span></a>`).join('')
  + (daftar.length > 3 ? `<a href="/teknisi-lanjutan" class="mut" style="display:block;text-align:center;margin:-2px 0 10px;font-weight:700;color:var(--acc);text-decoration:none">+ ${daftar.length - 3} pekerjaan lain belum diinput ›</a>` : '');
}
