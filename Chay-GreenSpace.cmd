@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Can cai Node.js 24 de chay GreenSpace.
  pause
  exit /b 1
)
if not exist node_modules\vite (
  call npm.cmd ci
  if errorlevel 1 goto loi
)
node -e "fetch('http://127.0.0.1:3180/api/products').then(async r=>process.exit(r.ok && Array.isArray(await r.json())?0:1)).catch(()=>process.exit(1))"
if not errorlevel 1 (
  start "" "http://127.0.0.1:3180/"
  exit /b 0
)
call npm.cmd run build
if errorlevel 1 goto loi
echo Mo http://127.0.0.1:3180/ tren trinh duyet. Giu cua so nay khi su dung.
set GREENSPACE_OPEN=1
call npm.cmd start
if not errorlevel 1 exit /b 0
:loi
echo Khong the khoi dong GreenSpace. Xem thong bao ben tren.
pause
exit /b 1
