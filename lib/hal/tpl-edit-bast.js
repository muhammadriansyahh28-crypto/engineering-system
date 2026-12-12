// HASIL TERJEMAHAN OTOMATIS dari edit-bast.php (baris 111-337) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplEditBast(V) {
  let { sesi, sidebarHtml, surat, penerimaList, barangExisting, id } = V;
  let o = '';
  o += `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Edit BAST Tooling - MANTIS</title>
    <link rel="stylesheet" href="/assets/vendor/inter/inter.css">
    <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
    <link rel="stylesheet" href="/assets/css/style.css?v=20261129d">
    <link rel="stylesheet" href="/assets/css/mantis-tema.css?v=20261129d">
    <style>
        .section-divider {
            font-size: 13px;
            font-weight: 700;
            color: var(--sky);
            border-bottom: 1px solid var(--card-border);
            padding-bottom: 6px;
            margin: 22px 0 14px 0;
            text-transform: uppercase;
        }
        .penerima-card {
            background: rgba(11, 15, 25, 0.45);
            border: 1px solid var(--card-border);
            border-radius: 10px;
            padding: 12px 14px;
            margin-bottom: 10px;
        }
        .barang-header-grid, .row-barang {
            display: grid;
            grid-template-columns: 2.2fr 0.85fr 1.85fr auto;
            gap: 10px;
            align-items: center;
        }
        .barang-header-grid {
            font-size: 11px;
            font-weight: 650;
            color: var(--text-muted);
            margin-bottom: 6px;
        }
        @media (max-width: 768px) {
            .barang-header-grid { display: none; }
            .row-barang { grid-template-columns: 1fr; }
        }
    </style>
</head>
`;
  o += NOTIF_MODAL;
  o += `
<body>
    `;
  o += await sidebarHtml();
  o += `
    <div class="main-content">
        <header>
            <h1>Edit Berita Acara Serah Terima Tooling</h1>
            `;
  o += htmlHeaderUser(sesi);
  o += `
        </header>

        <div class="content-body">
            <div class="panel" style="max-width: 940px; margin: 0 auto;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;">
                    <h2 style="font-size: 17px; color: #fff; margin: 0;">
                        <i class="fa-solid fa-pen-to-square" style="color: #fbbf24;"></i> Edit Dokumen: `;
  o += _s(h(surat?.nomor_surat));
  o += `
                    </h2>
                    <a href="/bast-tooling" class="btn-action" style="background: rgba(148, 163, 184, 0.2); padding: 7px 14px; font-size: 12px;">
                        <i class="fa-solid fa-arrow-left"></i> Kembali
                    </a>
                </div>

                <form method="POST" action="">
                    <div style="display: grid; grid-template-columns: 1fr 1fr 2fr; gap: 16px; margin-bottom: 15px;">
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">No. Urut (Terkunci)</label>
                            <input type="number" class="form-control" value="`;
  o += _s(_int(surat?.nomor_urut));
  o += `" readonly style="background: rgba(15, 23, 42, 0.85); color: #FFC800; font-weight: 700;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Tanggal Serah Terima</label>
                            <input type="date" name="tanggal_surat" class="form-control" value="`;
  o += _s(h(surat?.tanggal_surat));
  o += `" required>
                        </div>
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Lokasi / Area Pabrik</label>
                            <input type="text" name="area_pabrik" class="form-control" value="`;
  o += _s(h(surat?.area_pabrik));
  o += `" required>
                        </div>
                    </div>

                    <div class="section-divider"><i class="fa-solid fa-user-tie"></i> Pihak Pertama (Yang Menyerahkan / Diserahkan Oleh)</div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px;">
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Nama Lengkap</label>
                            <input type="text" name="pihak1_nama" class="form-control" value="`;
  o += _s(h(surat?.pihak1_nama));
  o += `" required>
                        </div>
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Divisi</label>
                            <input type="text" name="pihak1_divisi" class="form-control" value="`;
  o += _s(h(surat?.pihak1_divisi));
  o += `" required>
                        </div>
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Jabatan</label>
                            <input type="text" name="pihak1_jabatan" class="form-control" value="`;
  o += _s(h(surat?.pihak1_jabatan));
  o += `" required>
                        </div>
                    </div>

                    <div class="section-divider" style="display: flex; justify-content: space-between; align-items: center;">
                        <span><i class="fa-solid fa-users"></i> Pihak Kedua (Otomatis Masuk ke Kolom TTD Diterima Oleh)</span>
                        <button type="button" onclick="tambahBarisPenerima()" class="btn-action" style="padding: 5px 11px; font-size: 11px; background: rgba(255,200,0, 0.2); border: 1px solid #FFC800; color: #FFD940;">
                            <i class="fa-solid fa-user-plus"></i> Tambah Penerima
                        </button>
                    </div>
                    <div id="containerPenerima">
                        `;
  for (const pen of _vals(penerimaList)) {
    o += `
                        <div class="penerima-card">
                            <div style="display: grid; grid-template-columns: 1.3fr 1fr 1fr 1fr auto; gap: 12px; align-items: end;">
                                <div>
                                    <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Nama Lengkap</label>
                                    <input type="text" name="pihak2_nama[]" class="form-control" value="`;
    o += _s(h(pen?.nama_penerima));
    o += `" required oninput="sinkronTtdPenerima(this)">
                                </div>
                                <div>
                                    <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Divisi</label>
                                    <input type="text" name="pihak2_divisi[]" class="form-control" value="`;
    o += _s(h(pen?.divisi_penerima));
    o += `" required>
                                </div>
                                <div>
                                    <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Jabatan</label>
                                    <input type="text" name="pihak2_jabatan[]" class="form-control" value="`;
    o += _s(h(pen?.jabatan_penerima));
    o += `" required>
                                </div>
                                <div>
                                    <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Nama di Kolom TTD</label>
                                    <input type="text" name="ttd_penerima_singkat[]" class="form-control ttd-singkat-input" value="`;
    o += _s(h(pen?.ttd_singkat ?? pen?.nama_penerima));
    o += `">
                                </div>
                                <button type="button" onclick="hapusBarisPenerima(this)" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; border: none; padding: 10px 12px; border-radius: 8px; cursor: pointer;"><i class="fa-solid fa-trash"></i></button>
                            </div>
                        </div>
                        `;
  }
  o += `
                    </div>

                    <div class="section-divider" style="display: flex; justify-content: space-between; align-items: center;">
                        <span><i class="fa-solid fa-toolbox"></i> Daftar Tooling / Alat Bantu Kerja</span>
                        <button type="button" onclick="tambahBarisBarang()" class="btn-action" style="padding: 5px 11px; font-size: 11px; background: rgba(16, 185, 129, 0.2); border: 1px solid #10b981; color: #10b981;">
                            <i class="fa-solid fa-plus"></i> Tambah Item Barang
                        </button>
                    </div>
                    <div class="barang-header-grid">
                        <div>Nama Tooling / Barang</div>
                        <div>Jumlah / Satuan</div>
                        <div>Untuk (Kegunaan Barang)</div>
                        <div style="width: 38px;"></div>
                    </div>
                    <div id="containerBarang">
                        `;
  for (const brg of _vals(barangExisting)) {
    o += `
                        <div class="row-barang" style="margin-bottom: 10px;">
                            <input type="text" name="nama_barang[]" class="form-control" value="`;
    o += _s(h(brg?.nama_barang));
    o += `" placeholder="Nama tooling..." required>
                            <input type="text" name="qty[]" class="form-control" value="`;
    o += _s(h(brg?.qty));
    o += `" placeholder="1 SET" required>
                            <input type="text" name="keterangan_barang[]" class="form-control" value="`;
    o += _s(h(brg?.keterangan ?? ''));
    o += `" placeholder="Untuk apa (misal: MESIN)" required>
                            <button type="button" onclick="hapusBarisBarang(this)" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; border: none; padding: 10px 12px; border-radius: 8px; cursor: pointer;"><i class="fa-solid fa-trash"></i></button>
                        </div>
                        `;
  }
  o += `
                    </div>

                    <div class="section-divider"><i class="fa-solid fa-stamp"></i> Pejabat Mengetahui (Kolom Tanda Tangan)</div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px;">
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Diketahui Oleh (Nama)</label>
                            <input type="text" name="diketahui_1_nama" class="form-control" value="`;
  o += _s(h(surat?.diketahui_1_nama));
  o += `" required>
                        </div>
                        <div>
                            <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Jabatan</label>
                            <input type="text" name="diketahui_1_jabatan" class="form-control" value="`;
  o += _s(h(surat?.diketahui_1_jabatan));
  o += `" required>
                        </div>
                    </div>

                    <div style="display: flex; gap: 12px;">
                        <a href="/bast-tooling" class="btn-action" style="background: rgba(148, 163, 184, 0.2); flex: 1; justify-content: center;">Batal</a>
                        <button type="submit" class="btn-action" style="flex: 2; justify-content: center;"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan Berita Acara</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <script>
        function sinkronTtdPenerima(inputNama) {
            const card = inputNama.closest('.penerima-card');
            const inputTtd = card.querySelector('.ttd-singkat-input');
            if (inputTtd) inputTtd.value = inputNama.value;
        }
        function tambahBarisPenerima() {
            const container = document.getElementById('containerPenerima');
            const div = document.createElement('div');
            div.className = 'penerima-card';
            div.innerHTML = \`
                <div style="display: grid; grid-template-columns: 1.3fr 1fr 1fr 1fr auto; gap: 12px; align-items: end;">
                    <div>
                        <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Nama Lengkap</label>
                        <input type="text" name="pihak2_nama[]" class="form-control" placeholder="Nama penerima..." required oninput="sinkronTtdPenerima(this)">
                    </div>
                    <div>
                        <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Divisi</label>
                        <input type="text" name="pihak2_divisi[]" class="form-control" value="Engineering & Civil" required>
                    </div>
                    <div>
                        <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Jabatan</label>
                        <input type="text" name="pihak2_jabatan[]" class="form-control" placeholder="Jabatan..." required>
                    </div>
                    <div>
                        <label style="display: block; font-size: 11px; font-weight: 650; color: var(--text-muted); margin-bottom: 5px;">Nama di Kolom TTD</label>
                        <input type="text" name="ttd_penerima_singkat[]" class="form-control ttd-singkat-input" placeholder="Otomatis terisi nama">
                    </div>
                    <button type="button" onclick="hapusBarisPenerima(this)" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; border: none; padding: 10px 12px; border-radius: 8px; cursor: pointer;"><i class="fa-solid fa-trash"></i></button>
                </div>
            \`;
            container.appendChild(div);
        }
        function hapusBarisPenerima(btn) {
            if (document.querySelectorAll('.penerima-card').length > 1) btn.closest('.penerima-card').remove();
        }
        function tambahBarisBarang() {
            const container = document.getElementById('containerBarang');
            const div = document.createElement('div');
            div.className = 'row-barang';
            div.style.marginBottom = '10px';
            div.innerHTML = \`
                <input type="text" name="nama_barang[]" class="form-control" placeholder="Nama tooling..." required>
                <input type="text" name="qty[]" class="form-control" value="1 SET" required>
                <input type="text" name="keterangan_barang[]" class="form-control" placeholder="Untuk apa (misal: MESIN)" required>
                <button type="button" onclick="hapusBarisBarang(this)" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; border: none; padding: 10px 12px; border-radius: 8px; cursor: pointer;"><i class="fa-solid fa-trash"></i></button>
            \`;
            container.appendChild(div);
        }
        function hapusBarisBarang(btn) {
            if (document.querySelectorAll('.row-barang').length > 1) btn.parentElement.remove();
        }
    </script>
</body>`;

  return o;
}
