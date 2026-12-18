@echo off
rem Runs widggy as a real desktop app without making an installer (faster while testing).
cd /d "%~dp0"
call npm install || (pause & exit /b 1)
call npx tauri dev
pause
