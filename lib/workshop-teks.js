// BACA PESAN LAPORAN TEKNISI (WhatsApp) -> daftar pekerjaan workshop. Tanpa AI: murni pola teks.
const BLN = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember'];
const angka = (v) => { const m = String(v ?? '').match(/\d+/); return m ? parseInt(m[0], 10) : 0; };
const rapi = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const kapital = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/** @returns {{tanggal:string, items:Array, catatan:string[]}} */
export function bacaPesanWorkshop(teks) {
  const catatan = [];
  const baris = String(teks ?? '').replace(/\r/g, '').replace(/[*_~`]/g, '').split('\n');
  let tanggal = '';
  for (const b of baris.slice(0, 8)) {
    const m = b.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
    const i = m ? BLN.indexOf(m[2].toLowerCase()) : -1;
    if (m && i >= 0) { tanggal = `${m[3]}-${String(i + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`; break; }
  }
  if (!tanggal) catatan.push('Tanggal tidak ditemukan di baris atas pesan (contoh: "Selasa, 22 Desember 2026").');

  // pisahkan per nomor pekerjaan: "1.(T22) ..." atau "1. (T22) ..."
  const blok = []; let cur = null;
  for (const b of baris) {
    const m = b.match(/^\s*(\d+)\s*[.)]\s*\(?\s*([A-Za-z]{1,4}\s?\d{1,4})\s*\)?\s*[-:.]?\s*(.*)$/);
    if (m) { cur = { no: m[1], kode: m[2].replace(/\s/g, '').toUpperCase(), jenis: m[3], baris: [] }; blok.push(cur); }
    else if (cur) cur.baris.push(b);
  }
  if (!blok.length) catatan.push('Tidak ada nomor pekerjaan yang terbaca. Format: 1.(KODE) uraian pekerjaan');

  const items = blok.map((o) => {
    const it = { no: o.no, kode: o.kode, jenis: kapital(rapi(o.jenis).replace(/^pengerjaan\s+/i, '')), status: '', uraian: '', target: 0, waktu: 0, akum: 0, ket: '', masalah: [] };
    for (const raw of o.baris) {
      const t = raw.replace(/^[\s\-•·]+/, '');
      const lab = t.match(/^(status|uraian|target|waktu|akumulasi|keterangan)\b/i);
      if (!lab) { if (rapi(t) && it.uraian) it.uraian += ' ' + rapi(t); continue; }
      const k = lab[1].toLowerCase(), ix = t.lastIndexOf(':');
      const isi = rapi(k === 'status' || k === 'target' || k === 'waktu' || k === 'akumulasi' ? (ix >= 0 ? t.slice(ix + 1) : '') : t.slice(t.indexOf(':') + 1));
      if (k === 'status') it.status = /lanjut/i.test(isi) ? 'Lanjutan' : /baru/i.test(isi) ? 'Baru' : '';
      else if (k === 'uraian') it.uraian = kapital(isi);
      else if (k === 'target') it.target = angka(isi);
      else if (k === 'waktu') it.waktu = angka(isi);
      else if (k === 'akumulasi') it.akum = angka(isi);
      else it.ket = isi;
    }
    if (!it.jenis) it.masalah.push('jenis pekerjaan kosong');
    if (!it.status) it.masalah.push('status Baru/Lanjutan tidak terbaca');
    if (it.target < 1) it.masalah.push('target jam tidak terbaca');
    if (!(it.waktu >= 0) || !/waktu/i.test(o.baris.join('\n'))) it.masalah.push('waktu (jam) tidak terbaca');
    if (!it.uraian) it.uraian = it.jenis;
    return it;
  });
  return { tanggal, items, catatan };
}
