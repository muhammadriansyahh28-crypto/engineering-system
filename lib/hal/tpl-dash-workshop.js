// HASIL TERJEMAHAN OTOMATIS dari dashboard-workshop.php (baris 77-440) — diperiksa manual
/* eslint-disable */
import * as P from '../phpfn';
import { tglIndoPanjang, teksTanggalCuti, teksTanggalSaja, teksPeriode, daftarDariRow, kelompokPeriode, teksTanggalMode } from '../cuti-hari';
import { kopOpsiB, kopExcel, kopLaporanCetak } from '../fungsi';
import { htmlHeaderUser, NOTIF_MODAL, kepalaHalaman } from '../kerangka';
import { tglIndo, hariIndo } from '../format';
const { h, js, qs, nf, sub, _s, _int, _float, _lower, _upper, _trim, _ltrim, _rtrim, _count, _empty, _isset, _implode, _explode, _in, _substr, _nl2br,
  _ucwords, _ucfirst, _repeat, _pad, STR_PAD_LEFT, _round, _len, _stripos, _strpos, _contains, _replace, _vals, _values, _keys, _entries, _map, _filter,
  _merge, _end, _first, _slice, _sum, _unique, _column, _isnum, _haskey, _reverse, _arr, _addslashes, _basename, _false, _noop, _strtotime, _date, _checkdate, _jsondecode, _fill, _isnull, _strcasecmp } = P;

export async function tplDashWorkshop(V) {
  let { sesi, sidebarHtml, arr_bulan, filter_bulan, filter_tahun, daftarTahun, dataWorkshop, totalJamBulanIni, rekapKodeS, totalPekerjaan, totalSelesai, totalProses, daftarProses, chartLabelsKode, chartDataTarget, chartDataRealisasi, labelBulanText } = V;
  let o = '';
  o += `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard Tampilan Awal Workshop - MANTIS</title>
    <link rel="stylesheet" href="/assets/vendor/inter/inter.css">
    <link rel="stylesheet" href="/assets/vendor/fontawesome/css/all.min.css">
    <link rel="stylesheet" href="/assets/css/style.css?v=20261129d">
    <link rel="stylesheet" href="/assets/css/mantis-tema.css?v=20261129d">
    <script src="/assets/vendor/chartjs/chart.umd.min.js"></script>
    <style>
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 18px;
            margin-bottom: 22px;
        }
        @media (max-width: 992px) {
            .stats-grid { grid-template-columns: repeat(2, 1fr); }
        }
        .stat-card {
            background: rgba(16, 23, 38, 0.78);
            border: 1px solid var(--card-border);
            border-radius: 14px;
            padding: 20px 22px;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
        }
        .stat-label {
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.5px;
            color: var(--text-muted);
            text-transform: uppercase;
            margin-bottom: 8px;
        }
        .stat-value {
            font-size: 26px;
            font-weight: 700;
            color: #ffffff;
        }
        .filter-bar {
            background: rgba(16, 23, 38, 0.8);
            border: 1px solid var(--card-border);
            border-radius: 14px;
            padding: 15px 22px;
            margin-bottom: 22px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 15px;
        }
        .charts-grid {
            display: grid;
            grid-template-columns: 0.95fr 1.25fr;
            gap: 22px;
            margin-bottom: 24px;
        }
        @media (max-width: 992px) {
            .charts-grid { grid-template-columns: 1fr; }
        }
        .chart-panel {
            background: rgba(16, 23, 38, 0.78);
            border: 1px solid var(--card-border);
            border-radius: 14px;
            padding: 22px 24px;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
        }
        .chart-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 16px;
            gap: 10px;
            flex-wrap: wrap;
        }
        .chart-title {
            font-size: 15px;
            font-weight: 700;
            color: var(--sky);
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .chart-badge {
            font-size: 11px;
            padding: 4px 10px;
            border-radius: 20px;
            background: rgba(255,200,0, 0.15);
            color: #FFD940;
            border: 1px solid rgba(255,200,0, 0.3);
            font-weight: 600;
        }
        .chart-canvas-wrapper {
            position: relative;
            height: 270px;
            width: 100%;
        }
        .table-monitor {
            width: 100%;
            border-collapse: collapse;
            font-size: 13px;
        }
        .table-monitor th, .table-monitor td {
            padding: 12px 14px;
            border-bottom: 1px solid var(--card-border);
            text-align: left;
        }
        .table-monitor th {
            background-color: rgba(11, 15, 25, 0.65);
            color: var(--sky);
            font-weight: 700;
        }
        .table-monitor td {
            color: var(--text-muted);
        }
        .progress-track {
            width: 100%;
            height: 7px;
            background: rgba(148, 163, 184, 0.2);
            border-radius: 10px;
            overflow: hidden;
            margin-top: 5px;
        }
        .progress-bar {
            height: 100%;
            background: linear-gradient(90deg, #B38600, #FFC800);
            border-radius: 10px;
        }
    </style>
</head>
<body>
    `;
  o += await sidebarHtml();
  o += `
    <div class="main-content">
        <header>
            <h1>Dashboard Tampilan Awal Workshop</h1>
            `;
  o += htmlHeaderUser(sesi);
  o += `
        </header>

        <div class="content-body">
            <!-- FILTER BULAN & TAHUN (BERFUNGSI SAAT TOMBOL TERAPKAN DIKLIK) -->
            <div class="filter-bar">
                <form method="GET" action="/dashboard-workshop" style="display: flex; align-items: center; gap: 12px; margin: 0; flex-wrap: wrap;">
                    <label style="font-size: 12px; font-weight: 600; color: var(--sky);"><i class="fa-regular fa-calendar"></i> Periode Workshop:</label>
                    <select name="bulan" class="form-control" style="width: 150px; font-size: 13px;">
                        `;
  for (const [kodeBln, namaBln] of _entries(arr_bulan)) {
    var kodeFormat = _pad(String(kodeBln),2,'0',STR_PAD_LEFT);
    o += `
                            <option value="`;
    o += _s(kodeFormat);
    o += `" `;
    o += _s((filter_bulan == kodeFormat) ? 'selected' : '');
    o += `>
                                `;
    o += _s(namaBln);
    o += `
                            </option>
                        `;
  }
  o += `
                    </select>
                    <select name="tahun" class="form-control" style="width: 115px; font-size: 13px;">
                        `;
  for (const thn of _vals(daftarTahun)) {
    o += `
                            <option value="`;
    o += _s(thn);
    o += `" `;
    o += _s((String(filter_tahun) === String(thn)) ? 'selected' : '');
    o += `>`;
    o += _s(thn);
    o += `</option>
                        `;
  }
  o += `
                    </select>
                    <button type="submit" class="btn-action" style="padding: 8px 16px; cursor: pointer;"><i class="fa-solid fa-filter"></i> Terapkan</button>
                </form>

                <div style="display: flex; gap: 10px;">
                    <a href="/laporan-workshop?input=1" class="btn-action" style="background: linear-gradient(135deg, #B38600, #FFC800);"><i class="fa-solid fa-plus"></i> Input Harian</a>
                    <a href="/laporan-workshop?bulan=`;
  o += _s(filter_bulan);
  o += `&tahun=`;
  o += _s(filter_tahun);
  o += `" class="btn-action" style="background: rgba(16, 23, 38, 0.85); border: 1px solid var(--card-border);"><i class="fa-solid fa-table"></i> Lihat Laporan Bulanan</a>
                </div>
            </div>

            <!-- 4 KARTU RINGKASAN KPI WORKSHOP -->
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-label">TOTAL PEKERJAAN</div>
                    <div class="stat-value">`;
  o += _s(totalPekerjaan);
  o += ` Kode</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">TOTAL JAM KERJA</div>
                    <div class="stat-value" style="color: var(--sky);">`;
  o += _s(totalJamBulanIni);
  o += ` Jam</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">PEKERJAAN SELESAI</div>
                    <div class="stat-value" style="color: #10b981;">`;
  o += _s(totalSelesai);
  o += ` Selesai</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">MASIH PROSES</div>
                    <div class="stat-value" style="color: #fbbf24;">`;
  o += _s(totalProses);
  o += ` Proses</div>
                </div>
            </div>

            <!-- 2 GRAFIK VISUALISASI WORKSHOP -->
            <div class="charts-grid">
                <!-- GRAFIK KIRI: RASIO SELESAI VS MASIH PROSES -->
                <div class="chart-panel">
                    <div class="chart-header">
                        <div class="chart-title"><i class="fa-solid fa-chart-pie"></i> Rasio Penyelesaian Target</div>
                        <span class="chart-badge">`;
  o += _s(labelBulanText + ' ' + filter_tahun);
  o += `</span>
                    </div>
                    `;
  if (totalPekerjaan > 0) {
    o += `
                        <div class="chart-canvas-wrapper">
                            <canvas id="statusWorkshopChart"></canvas>
                        </div>
                    `;
  } else {
    o += `
                        <div style="height: 270px; display: flex; align-items: center; justify-content: center; color: var(--text-muted); font-size: 13px;">
                            Belum ada data workshop pada periode ini.
                        </div>
                    `;
  }
  o += `
                </div>

                <!-- GRAFIK KANAN: TARGET JAM VS REALISASI AKUMULASI PER KODE S -->
                <div class="chart-panel">
                    <div class="chart-header">
                        <div class="chart-title"><i class="fa-solid fa-chart-column"></i> Target vs Realisasi Jam (Per Kode S)</div>
                        <span class="chart-badge">`;
  o += _s(labelBulanText + ' ' + filter_tahun);
  o += `</span>
                    </div>
                    `;
  if (totalPekerjaan > 0) {
    o += `
                        <div class="chart-canvas-wrapper">
                            <canvas id="jamKodeChart"></canvas>
                        </div>
                    `;
  } else {
    o += `
                        <div style="height: 270px; display: flex; align-items: center; justify-content: center; color: var(--text-muted); font-size: 13px;">
                            Belum ada data jam kerja workshop pada periode ini.
                        </div>
                    `;
  }
  o += `
                </div>
            </div>

            <!-- DAFTAR PANTAUAN PEKERJAAN YANG MASIH BERSTATUS PROSES -->
            <div class="panel">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 10px;">
                    <h2 style="font-size: 15.5px; color: #fff; margin: 0; display: flex; align-items: center; gap: 8px;">
                        <i class="fa-solid fa-clock-rotate-left" style="color: #fbbf24;"></i> Daftar Pekerjaan Workshop yang Masih Berjalan (Status: Proses)
                    </h2>
                    <span style="font-size: 12px; color: var(--text-muted);">Menampilkan <strong>`;
  o += _s(_count(daftarProses));
  o += `</strong> pekerjaan aktif</span>
                </div>

                <div style="overflow-x: auto;">
                    <table class="table-monitor">
                        <thead>
                            <tr>
                                <th style="width: 10%; text-align: center;">Kode</th>
                                <th style="width: 32%;">Jenis Pekerjaan</th>
                                <th style="width: 16%;">Teknisi</th>
                                <th style="width: 24%;">Progres Akumulasi Jam</th>
                                <th style="width: 18%; text-align: center;">Tindakan</th>
                            </tr>
                        </thead>
                        <tbody>
                            `;
  if (_count(daftarProses) > 0) {
    o += `
                                `;
    for (const p of _vals(daftarProses)) {
      var tgt = Math.max(1,p?.target);
      var persen = Math.min(100,_round((p?.akumulasi / tgt) * 100));
      var sisa = Math.max(0,p?.target - p?.akumulasi);
      o += `
                                <tr>
                                    <td style="text-align: center; font-weight: 700; color: var(--sky);">[`;
      o += _s(h(p?.kode));
      o += `]</td>
                                    <td style="color: #fff; font-weight: 600;">`;
      o += _s(h(p?.jenis));
      o += `</td>
                                    <td>`;
      o += _s(h(p?.teknisi));
      o += `</td>
                                    <td>
                                        <div style="font-size: 12px; color: #fff; font-weight: 600;">
                                            `;
      o += _s(p?.akumulasi);
      o += ` / `;
      o += _s(p?.target);
      o += ` Jam <span style="color: #fbbf24; font-weight: normal;">(Sisa `;
      o += _s(sisa);
      o += ` Jam)</span>
                                        </div>
                                        <div class="progress-track">
                                            <div class="progress-bar" style="width: `;
      o += _s(persen);
      o += `%;"></div>
                                        </div>
                                    </td>
                                    <td style="text-align: center;">
                                        <a href="/laporan-workshop?input=1" class="btn-action" style="padding: 6px 12px; font-size: 11.5px; background: rgba(255,200,0, 0.18); border: 1px solid rgba(255,200,0, 0.4); color: #FFD940;">
                                            <i class="fa-solid fa-forward-step"></i> Input Lanjutan
                                        </a>
                                    </td>
                                </tr>
                                `;
    }
    o += `
                            `;
  } else {
    o += `
                                <tr>
                                    <td colspan="5" style="text-align: center; padding: 28px;">
                                        Semua pekerjaan workshop pada bulan `;
    o += _s(labelBulanText + ' ' + filter_tahun);
    o += ` sudah selesai atau belum ada data aktif.
                                    </td>
                                </tr>
                            `;
  }
  o += `
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <script>
        // 1. Doughnut Chart: Pekerjaan Selesai vs Masih Proses
        const statusCtx = document.getElementById('statusWorkshopChart');
        if (statusCtx) {
            new Chart(statusCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Selesai', 'Masih Proses'],
                    datasets: [{
                        data: [`;
  o += _s(totalSelesai);
  o += `, `;
  o += _s(totalProses);
  o += `],
                        backgroundColor: ['#10b981', '#fbbf24'],
                        borderColor: '#0f172a',
                        borderWidth: 3,
                        hoverOffset: 6
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '64%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { color: '#cbd5e1', padding: 18, font: { size: 12, weight: '600' } }
                        }
                    }
                }
            });
        }

        // 2. Bar Chart: Perbandingan Target Jam vs Realisasi Akumulasi Jam per Kode S
        const jamCtx = document.getElementById('jamKodeChart');
        if (jamCtx) {
            new Chart(jamCtx, {
                type: 'bar',
                data: {
                    labels: `;
  o += _s(js(chartLabelsKode));
  o += `,
                    datasets: [
                        {
                            label: 'Target (Jam)',
                            data: `;
  o += _s(js(chartDataTarget));
  o += `,
                            backgroundColor: 'rgba(148, 163, 184, 0.45)',
                            borderRadius: 5,
                            maxBarThickness: 36
                        },
                        {
                            label: 'Realisasi Akumulasi (Jam)',
                            data: `;
  o += _s(js(chartDataRealisasi));
  o += `,
                            backgroundColor: '#FFC800',
                            borderRadius: 5,
                            maxBarThickness: 36
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { color: '#cbd5e1', padding: 15, font: { size: 11.5 } }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { color: '#94a3b8', precision: 0, font: { size: 11 } },
                            grid: { color: 'rgba(148, 163, 184, 0.12)' }
                        },
                        x: {
                            ticks: { color: '#fff', font: { size: 12, weight: '600' } },
                            grid: { display: false }
                        }
                    }
                }
            });
        }
    </script>
</body>`;

  return o;
}
