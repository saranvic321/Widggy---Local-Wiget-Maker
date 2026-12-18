@echo off
rem Builds the versioned widggy setup files. Run it after the one-time setup in BUILD-ON-WINDOWS.md.
cd /d "%~dp0"
where node >nul 2>nul || (echo [widggy] Node.js is missing. See BUILD-ON-WINDOWS.md, step 1. & pause & exit /b 1)
where cargo >nul 2>nul || (echo [widggy] Rust is missing, or this window was opened before Rust was installed. Close it, open a new one, and try again. & pause & exit /b 1)
for /f "usebackq delims=" %%v in (`node -p "require('./src-tauri/tauri.conf.json').version"`) do set VER=%%v
echo [widggy] Building version %VER%
echo [widggy] Installing the Tauri tools (first time only)...
call npm install || goto fail
echo [widggy] Building. The first build downloads and compiles about 400 crates and takes 5 to 15 minutes.
call npm run build || goto fail
if not exist "installers" mkdir "installers"
copy /y "src-tauri\target\release\bundle\nsis\widggy_%VER%_x64-setup.exe" "installers\" >nul
copy /y "src-tauri\target\release\bundle\msi\widggy_%VER%_x64_en-US.msi" "installers\" >nul
echo.
echo [widggy] Done. Version %VER%
echo   Setup file:  installers\widggy_%VER%_x64-setup.exe   (give this one to people)
echo   MSI:         installers\widggy_%VER%_x64_en-US.msi  (for IT / company installs)
explorer "installers"
pause
exit /b 0
:fail
echo.
echo [widggy] The build stopped. Scroll up to the first line that says "error", copy from there to the end, and open an issue on GitHub with it.
pause
exit /b 1
