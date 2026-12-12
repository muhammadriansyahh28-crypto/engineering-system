// Script grafik KPI (dari kpi-kerusakan.php)
import { js } from '../php';
export const scriptKpi = (v) => `<script>
        const tren = ${js(v.tren)};
        const topMesin = ${js(v.topMesin)};
        const perStatus = ${js(v.perStatus)};

        if (typeof Chart !== 'undefined') {
        const bln = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
        const grid = 'rgba(148,163,184,0.15)', tick = '#94a3b8';
        Chart.defaults.color = tick;
        Chart.defaults.font.family = 'Inter, Arial, sans-serif';

        new Chart(document.getElementById('chartTren'), {
            data: {
                labels: bln,
                datasets: [
                    { type: 'bar',  label: 'Jumlah kerusakan', data: tren.map(t => t.kasus), backgroundColor: 'rgba(255,200,0,0.75)', borderRadius: 5, yAxisID: 'y' },
                    { type: 'line', label: 'Downtime produksi (jam)', data: tren.map(t => t.downtime), borderColor: '#f87171', backgroundColor: '#f87171', tension: 0.3, yAxisID: 'y1' }
                ]
            },
            options: { responsive: true, maintainAspectRatio: false,
                scales: { y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: grid }, title: { display: true, text: 'Kasus' } },
                          y1: { beginAtZero: true, position: 'right', grid: { display: false }, title: { display: true, text: 'Jam' } },
                          x: { grid: { color: grid } } } }
        });

        const pareto = ${js(v.pareto)};
        if (pareto.length && document.getElementById('chartPareto')) {
            new Chart(document.getElementById('chartPareto'), {
                data: { labels: pareto.map(p => p.nama.length > 16 ? p.nama.slice(0, 15) + '…' : p.nama),
                    datasets: [
                        { type: 'bar', label: 'Jumlah kerusakan', data: pareto.map(p => p.kasus), backgroundColor: 'rgba(255,200,0,0.8)', borderRadius: 5, yAxisID: 'y' },
                        { type: 'line', label: 'Kumulatif (%)', data: pareto.map(p => p.kum), borderColor: '#f7d030', backgroundColor: '#f7d030', tension: 0.25, yAxisID: 'y1' }
                    ] },
                options: { responsive: true, maintainAspectRatio: false,
                    scales: { y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: grid }, title: { display: true, text: 'Kasus' } },
                              y1: { min: 0, max: 100, position: 'right', grid: { display: false }, title: { display: true, text: '%' } },
                              x: { grid: { color: grid }, ticks: { maxRotation: 55, minRotation: 35, font: { size: 10 } } } } }
            });
        }

        new Chart(document.getElementById('chartMttr'), {
            type: 'line',
            data: {
                labels: bln,
                datasets: [
                    { label: 'MTTR (jam)', data: tren.map(t => t.mttr), borderColor: '#fbbf24', backgroundColor: '#fbbf24', spanGaps: true, tension: 0.3, yAxisID: 'y' },
                    { label: 'MTBF (jam)', data: tren.map(t => t.mtbf), borderColor: '#34d399', backgroundColor: '#34d399', spanGaps: true, tension: 0.3, yAxisID: 'y1' }
                ]
            },
            options: { responsive: true, maintainAspectRatio: false,
                scales: { y: { beginAtZero: true, grid: { color: grid }, title: { display: true, text: 'MTTR (jam)' } },
                          y1: { beginAtZero: true, position: 'right', grid: { display: false }, title: { display: true, text: 'MTBF (jam)' } },
                          x: { grid: { color: grid } } } }
        });

        new Chart(document.getElementById('chartTop'), {
            type: 'bar',
            data: { labels: topMesin.map(m => m.nama), datasets: [{ label: 'Downtime (jam)', data: topMesin.map(m => m.jam), backgroundColor: 'rgba(248,113,113,0.8)', borderRadius: 5 }] },
            options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
                scales: { x: { beginAtZero: true, grid: { color: grid } }, y: { grid: { display: false } } } }
        });

        new Chart(document.getElementById('chartStatus'), {
            type: 'doughnut',
            data: { labels: Object.keys(perStatus), datasets: [{ data: Object.values(perStatus),
                backgroundColor: ['#FFC800', '#f87171', '#fbbf24', '#34d399', '#c084fc', '#94a3b8'] }] },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' } } }
        });

        // Saat dicetak, grafik dirender ulang agar pas di kertas
        window.addEventListener('beforeprint', () => { for (const id in Chart.instances) Chart.instances[id].resize(); });
        }
</script>`;
