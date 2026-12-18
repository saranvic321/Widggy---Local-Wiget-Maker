@echo off
rem Opens widggy in its own app-style window using Microsoft Edge (built into Windows).
rem No install needed. Your widgets are saved by Edge on this computer.
set "HERE=%~dp0"
cd /d "%HERE%"
where node >nul 2>nul || (echo [widggy] Install Node.js first: https://nodejs.org & pause & exit /b 1)
node scripts\build-ui.mjs || (pause & exit /b 1)
set "PAGE=%HERE%dist\index.html"
set "PAGE=%PAGE:\=/%"
start "" msedge --app="file:///%PAGE%" --window-size=1360,860
