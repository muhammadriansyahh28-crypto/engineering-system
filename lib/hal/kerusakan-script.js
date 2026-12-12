// Script halaman Grafik Kerusakan (dari index.php)
import { js } from '../php';
export const scriptKerusakan = (v) => `<script>
        const modalMesin       = document.getElementById('modalTambahMesin');
        const modalKelolaMesin = document.getElementById('modalKelolaMesin');
        const modalFormEdit    = document.getElementById('modalFormEditMesin');

        function bukaModalMesin()       { modalMesin.classList.add('active'); }
        function tutupModalMesin()      { modalMesin.classList.remove('active'); }
        function bukaModalKelolaMesin() { modalKelolaMesin.classList.add('active'); }
        function tutupModalKelolaMesin(){ modalKelolaMesin.classList.remove('active'); }
        function tutupModalEditMesin()  { modalFormEdit.classList.remove('active'); }

        function konfirmasiHapusMesin(idMesin, namaUnit) {
            const pesan = 'Apakah Anda yakin ingin menghapus unit mesin "' + namaUnit + '" dari daftar master mesin?';
            if (typeof window.tampilKonfirmasiMantis === 'function') {
                window.tampilKonfirmasiMantis(pesan, function() {
                    document.getElementById('hapusIdMesinInput').value = idMesin;
                    document.getElementById('formHapusMesinGlobal').submit();
                }, {
                    judul: 'Konfirmasi Hapus Unit Mesin',
                    tipe: 'danger'
                });
            }
        }

        function bukaModalEditMesin(id, nama, tipe, line) {
            document.getElementById('editIdMesin').value = id;
            document.getElementById('editNamaUnit').value = nama;
            document.getElementById('editTypeMesin').value = tipe;

            const sel = document.getElementById('editPilihLineMesin');
            let ketemu = false;
            for (let i = 0; i < sel.options.length; i++) {
                if (sel.options[i].value.toUpperCase() === (line || '').toUpperCase()) {
                    sel.selectedIndex = i;
                    ketemu = true;
                    break;
                }
            }
            if (!ketemu && line) {
                sel.value = '__LAINNYA__';
                document.getElementById('boxEditLineBaru').style.display = 'block';
                document.getElementById('inputEditLineBaru').value = line;
                document.getElementById('inputEditLineBaru').required = true;
            } else {
                document.getElementById('boxEditLineBaru').style.display = 'none';
                document.getElementById('inputEditLineBaru').value = '';
                document.getElementById('inputEditLineBaru').required = false;
            }
            modalFormEdit.classList.add('active');
        }

        function cekLineBaru() {
            const val = document.getElementById('pilihLineMesin').value;
            const box = document.getElementById('boxLineBaru');
            const inp = document.getElementById('inputLineBaru');
            if (val === '__LAINNYA__') {
                box.style.display = 'block';
                inp.required = true;
            } else {
                box.style.display = 'none';
                inp.required = false;
                inp.value = '';
            }
        }

        function cekEditLineBaru() {
            const val = document.getElementById('editPilihLineMesin').value;
            const box = document.getElementById('boxEditLineBaru');
            const inp = document.getElementById('inputEditLineBaru');
            if (val === '__LAINNYA__') {
                box.style.display = 'block';
                inp.required = true;
            } else {
                box.style.display = 'none';
                inp.required = false;
                inp.value = '';
            }
        }

        function filterTabelKelolaMesin() {
            const keyword = document.getElementById('cariMesinInput').value.toLowerCase();
            const lineFilter = document.getElementById('filterLineKelola').value.toUpperCase();
            const rows = document.getElementById('tabelKelolaMesin').getElementsByTagName('tbody')[0].getElementsByTagName('tr');

            for (let i = 0; i < rows.length; i++) {
                const rowText = rows[i].innerText.toLowerCase();
                const rowLine = (rows[i].getAttribute('data-line') || '').toUpperCase();
                const cocokText = rowText.indexOf(keyword) > -1;
                const cocokLine = (lineFilter === '' || rowLine === lineFilter);
                rows[i].style.display = (cocokText && cocokLine) ? '' : 'none';
            }
        }

        [modalMesin, modalKelolaMesin, modalFormEdit].forEach(function(ov) {
            ov.addEventListener('click', function(e) {
                if (e.target === ov) ov.classList.remove('active');
            });
        });

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                const mantisOv = document.getElementById('mantisModalOverlay');
                if (mantisOv && mantisOv.classList.contains('active')) return;
                if (modalFormEdit.classList.contains('active')) tutupModalEditMesin();
                else if (modalKelolaMesin.classList.contains('active')) tutupModalKelolaMesin();
                else if (modalMesin.classList.contains('active')) tutupModalMesin();
            }
        });

        const skyColor = '#FFC800';
        const skyFill = 'rgba(255,200,0, 0.85)';
        const gridColor = 'rgba(148, 163, 184, 0.12)';
        const tickColor = '#94a3b8';

        const topCtx = document.getElementById('topMesinChart');
        if (topCtx) {
            new Chart(topCtx, {
                type: 'bar',
                data: {
                    labels: ${js(v.topLabels)},
                    datasets: [{
                        label: 'Jumlah Kerusakan',
                        data: ${js(v.topValues)},
                        backgroundColor: skyFill,
                        hoverBackgroundColor: '#FFD940',
                        borderRadius: 6,
                        maxBarThickness: 56
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: '#0f172a',
                            titleColor: '#fff',
                            bodyColor: '#FFC800',
                            borderColor: 'rgba(255,200,0, 0.4)',
                            borderWidth: 1,
                            padding: 10,
                            callbacks: {
                                label: function(ctx) {
                                    return ' Total Kerusakan: ' + ctx.parsed.y + ' kasus';
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { color: tickColor, precision: 0, font: { size: 11 } },
                            grid: { color: gridColor }
                        },
                        x: {
                            ticks: { color: '#cbd5e1', font: { size: 11, weight: '500' } },
                            grid: { display: false }
                        }
                    }
                }
            });
        }

        const trenCtx = document.getElementById('trenBulananChart');
        if (trenCtx) {
            new Chart(trenCtx, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
                    datasets: [{
                        label: 'Total Kasus',
                        data: ${js(v.trenValues)},
                        borderColor: skyColor,
                        backgroundColor: 'rgba(255,200,0, 0.15)',
                        borderWidth: 3,
                        pointBackgroundColor: '#0f172a',
                        pointBorderColor: skyColor,
                        pointBorderWidth: 2.5,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        tension: 0.35,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: '#0f172a',
                            titleColor: '#fff',
                            bodyColor: '#FFC800',
                            borderColor: 'rgba(255,200,0, 0.4)',
                            borderWidth: 1,
                            padding: 10,
                            callbacks: {
                                label: function(ctx) {
                                    return ' Jumlah Kerusakan: ' + ctx.parsed.y + ' kasus';
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { color: tickColor, precision: 0, font: { size: 11 } },
                            grid: { color: gridColor }
                        },
                        x: {
                            ticks: { color: tickColor, font: { size: 11 } },
                            grid: { color: gridColor }
                        }
                    }
                }
            });
        }
</script>`;
