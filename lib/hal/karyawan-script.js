import { js } from '../php';
export const scriptKaryawan = (v) => `<script>
        const dbKaryawan = ${js(v.karyawan)};
        const colDiambilKey = "cuti_terpakai";

        function autoFillByNama() {
            const namaInput = document.getElementById('inputNama').value.trim().toLowerCase();
            const badge = document.getElementById('autoFillBadge');
            const btnSubmit = document.getElementById('btnSubmitKaryawan');

            if (!namaInput) {
                badge.style.display = 'none';
                return;
            }

            const found = dbKaryawan.find(k => (k.nama_karyawan || '').trim().toLowerCase() === namaInput);
            if (found) {
                document.getElementById('inputIdKaryawan').value = found.id_karyawan;
                document.getElementById('inputNik').value = found.nik || '';
                document.getElementById('inputNamaPendek').value = found.nama_pendek || '';
                document.getElementById('inputTmk').value = found.tmk || '';
                document.getElementById('inputJabatan').value = found.jabatan || '';
                document.getElementById('inputDepartemen').value = found.departemen || 'Engineering & Civil';
                document.getElementById('inputWa').value = found.no_wa || '';
                document.getElementById('inputEmail').value = found.email || '';
                document.getElementById('inputAlamat').value = found.alamat || '';
                document.getElementById('inputHakCuti').value = found.hak_cuti ?? 12;
                document.getElementById('inputCutiDiambil').value = found[colDiambilKey] ?? 0;

                badge.style.display = 'inline-flex';
                btnSubmit.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Perbarui Data Karyawan';
            } else {
                document.getElementById('inputIdKaryawan').value = 0;
                badge.style.display = 'none';
                btnSubmit.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan Data Karyawan';
            }
        }

        function resetFormKaryawan() {
            document.getElementById('inputIdKaryawan').value = 0;
            document.getElementById('inputNik').value = '';
            document.getElementById('inputNamaPendek').value = '';
            document.getElementById('inputNama').value = '';
            document.getElementById('inputTmk').value = '';
            document.getElementById('inputJabatan').value = '';
            document.getElementById('inputDepartemen').value = 'Engineering & Civil';
            document.getElementById('inputWa').value = '';
            document.getElementById('inputEmail').value = '';
            document.getElementById('inputAlamat').value = '';
            document.getElementById('inputHakCuti').value = 12;
            document.getElementById('inputCutiDiambil').value = 0;
            document.getElementById('autoFillBadge').style.display = 'none';
            document.getElementById('btnSubmitKaryawan').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan Data Karyawan';
        }

        function filterTabelKaryawan() {
            const selectedJabatan = document.getElementById('filterJabatan').value.toLowerCase();
            const keyword = document.getElementById('cariKaryawan').value.trim().toLowerCase();
            const rows = document.querySelectorAll('.row-karyawan');
            let visibleCount = 0;

            rows.forEach(row => {
                const rowJab = row.dataset.jabatan || '';
                const rowSearch = row.dataset.search || '';
                const matchJabatan = !selectedJabatan || rowJab === selectedJabatan;
                const matchKeyword = !keyword || rowSearch.includes(keyword);

                if (matchJabatan && matchKeyword) {
                    row.style.display = '';
                    visibleCount++;
                } else {
                    row.style.display = 'none';
                }
            });

            document.getElementById('jumlahTampil').textContent = visibleCount;
        }
    </script>`;
