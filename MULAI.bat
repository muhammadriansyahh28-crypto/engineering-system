@echo off
rem ================================================================
rem  DIGITAL-ENGINEERING - klik 2x file ini untuk menjalankan aplikasi
rem ================================================================
cd /d "%~dp0"
title DIGITAL-ENGINEERING (jangan ditutup selama aplikasi dipakai)

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  [!] Node.js belum terpasang di komputer ini.
  echo      Download dan pasang dari https://nodejs.org  lalu klik 2x file ini lagi.
  echo.
  pause
  exit /b
)

if not exist ".env.local" (
  for /d %%F in ("%~dp0..\..\DIGITAL-ENGINEERING*") do (
    if not exist ".env.local" if exist "%%F\digital-engineering\.env.local" (
      copy "%%F\digital-engineering\.env.local" ".env.local" >nul
      echo  File .env.local diambil otomatis dari folder %%~nxF
    )
  )
)
if not exist ".env.local" (
  echo.
  echo  [!] File .env.local belum ada di folder ini.
  echo      Salin file .env.local dari folder versi sebelumnya ke folder:
  echo      %~dp0
  echo      lalu klik 2x file ini lagi.
  echo.
  pause
  exit /b
)

if not exist "node_modules" (
  echo.
  echo  Memasang bahan aplikasi (hanya sekali, tunggu 1-5 menit^)...
  echo.
  call npm install
  if errorlevel 1 (
    echo.
    echo  [!] Pemasangan gagal. Cek koneksi internet lalu coba lagi.
    pause
    exit /b
  )
)

echo.
echo  Menjalankan DIGITAL-ENGINEERING...
echo  Browser akan terbuka sendiri. Jendela hitam ini JANGAN ditutup.
echo.
start "" cmd /c "timeout /t 10 /nobreak >nul & start http://localhost:3000"
call npm run dev
pause
