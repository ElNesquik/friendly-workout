@echo off
cd /d %~dp0
title Friendly Workout
if not exist node_modules (
  echo Installing packages, first run only...
  call npm install
)
echo Building the app...
call npm run build || (echo Build failed. & pause & exit /b 1)
echo.
echo  Friendly Workout is running.
echo  On this PC:  http://localhost:8000
echo  On your phone (same Wi-Fi), use one of these:
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do for /f "tokens=*" %%b in ("%%a") do echo     http://%%b:8000
echo.
echo  Close this window to stop.
call npm run preview
