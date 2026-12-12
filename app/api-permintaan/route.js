// API REKAP PERMINTAAN BARANG (terjemahan api-permintaan.php)
// aksi=cek    : cek nomor PR mana yang sudah tersimpan
// aksi=simpan : simpan hasil baca PDF Accurate (PR yang sudah ada dilewati)
import { qp, qp1 } from '@/lib/db';
import { jsonRes } from '@/lib/php';
import { sesiAdmin, namaPengguna } from '@/lib/fungsi';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';
const tglSah = (t) => (typeof t === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : null);
const teks = (t, n) => Array.from(String(t ?? '').trim()).slice(0, n).join('');

export async function POST(req) {
  const sesi = await sesiAdmin();
  if (!sesi) return jsonRes({ error: 'Sesi berakhir, silakan login ulang' }, 401);
  let masuk = {};
  try { masuk = await req.json(); } catch {}
  try {
    if (masuk.aksi === 'cek') {
      const nomor = [].concat(masuk.nomor ?? []).map(String).filter(Boolean);
      const ada = nomor.length ? (await qp(`SELECT no_pr FROM pr_dokumen WHERE no_pr IN (${nomor.map(() => '?').join(',')})`, nomor)).map((r) => r.no_pr) : [];
      return jsonRes({ ada });
    }
    if (masuk.aksi === 'simpan') {
      let baru = 0, dilewati = 0, jmlBarang = 0;
      const oleh = namaPengguna(sesi) === '-' ? '' : namaPengguna(sesi);
      for (const d of [].concat(masuk.dokumen ?? [])) {
        const no = teks(d.no_pr, 40), tgl = tglSah(d.tanggal);
        if (!/^PR\.\d{4}\.\d{2}\.\d+$/.test(no) || !tgl || !d.barang?.length) { dilewati++; continue; }
        if (await qp1('SELECT 1 AS x FROM pr_dokumen WHERE no_pr = ?', [no])) { dilewati++; continue; }
        const setuju = typeof d.tgl_disetujui === 'string' && /^\d{4}-\d{2}-\d{2} \d{1,2}:\d{2}(:\d{2})?$/.test(d.tgl_disetujui) ? d.tgl_disetujui : null;
        const r = await qp1('INSERT INTO pr_dokumen (no_pr, jenis, tanggal, tgl_disetujui, catatan, sumber_file, diinput_oleh) VALUES (?,?,?,?,?,?,?) RETURNING id_pr',
          [no, d.jenis === 'BELI' ? 'BELI' : 'KIRIM', tgl, setuju, teks(d.catatan, 5000), teks(d.sumber, 255), oleh]);
        const idPr = Number(r.id_pr);
        let urut = 1;
        for (const b of d.barang) {
          await qp('INSERT INTO pr_barang (id_pr, urut, kode_barang, nama_barang, keterangan, qty, satuan, tgl_diminta, proyek, user_peminta) VALUES (?,?,?,?,?,?,?,?,?,?)',
            [idPr, urut++, teks(b.kode, 30), teks(b.nama, 255), teks(b.keterangan, 2000), parseFloat(b.qty) || 0, teks(b.satuan, 15).toUpperCase(), tglSah(b.tgl_diminta) || tgl, teks(b.proyek, 255).toUpperCase(), teks(b.user, 100)]);
          jmlBarang++;
        }
        baru++;
      }
      await catatLog(sesi, { aksi: 'UPLOAD', keterangan: `Import PDF Accurate: ${baru} PR baru (${jmlBarang} barang), ${dilewati} dilewati`, modul: 'Permintaan Barang', halaman: 'permintaan-barang' });
      return jsonRes({ ok: true, baru, barang: jmlBarang, dilewati });
    }
    return jsonRes({ error: 'Aksi tidak dikenal' }, 400);
  } catch (e) {
    return jsonRes({ error: 'Gagal menyimpan: ' + e.message }, 500);
  }
}
