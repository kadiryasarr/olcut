@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Olcut - Yerel Sunucu

where python >nul 2>nul
if %errorlevel%==0 (
  set "PY=python"
) else (
  where py >nul 2>nul
  if %errorlevel%==0 (
    set "PY=py"
  ) else (
    echo.
    echo Python bulunamadi. Olcut'u acmak icin Python 3 kurulu olmali.
    echo https://www.python.org/downloads/ adresinden kurabilirsin.
    echo.
    pause
    exit /b 1
  )
)

echo.
echo   Olcut baslatiliyor...
echo   Adres: http://localhost:8756
echo   Kapatmak icin bu pencereyi kapatin veya Ctrl+C basin.
echo.

start "" /b powershell -NoProfile -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:8756'"
%PY% -m http.server 8756
pause
