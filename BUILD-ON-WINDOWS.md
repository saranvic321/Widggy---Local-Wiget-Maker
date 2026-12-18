# Build widggy on your Windows PC

This turns the folder into **widggy.exe**, with an installer, an app icon, a tray icon and real desktop widgets.
You only do Part A once. After that, rebuilding is a double-click.

Time: about 20 minutes for setup and 5 to 15 minutes for the first build. Later builds take about a minute.
Disk space: about 6 GB, mostly for the Microsoft C++ tools.

---

## Part A. One-time setup

Open **PowerShell**: press Start, type `powershell`, press Enter. You don't need to run it as administrator; Windows will ask when an installer needs permission.

### 1. Node.js

```powershell
winget install --id OpenJS.NodeJS.LTS -e
```

### 2. Microsoft C++ Build Tools

Rust uses these to make Windows programs.

```powershell
winget install --id Microsoft.VisualStudio.2022.BuildTools -e --override "--quiet --wait --norestart --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
```

This runs quietly for 5 to 10 minutes. If winget isn't available, download "Build Tools for Visual Studio" from visualstudio.microsoft.com/visual-cpp-build-tools, run it, tick **Desktop development with C++**, and click Install.

### 3. Rust

```powershell
winget install --id Rustlang.Rustup -e
```

**Close PowerShell and open a new one.** New programs are only found in new windows. Then run:

```powershell
rustup default stable-msvc
```

### 4. WebView2

It's already part of Windows 10 and 11, so there's nothing to do.

### Check the setup

```powershell
node -v
cargo -V
```

Each command should print a version number. If one says "not recognized", close PowerShell, open a new one and try again. If it still fails, repeat that step.

---

## Part B. Build

1. Clone or download the repository to a short path with no spaces, for example `C:\dev\widggy`.
   Long paths, OneDrive folders and Desktop folders cause slow or failed builds.
2. Double-click **build.bat**.
   Or, in PowerShell:
   ```powershell
   cd C:\dev\widggy
   npm install
   npm run build
   ```
3. When it finishes, File Explorer opens the installer folder.

| What | Where |
|---|---|
| Installer (recommended) | `src-tauri\target\release\bundle\nsis\widggy_<version>_x64-setup.exe` |
| MSI installer | `src-tauri\target\release\bundle\msi\widggy_<version>_x64_en-US.msi` |
| The app on its own | `src-tauri\target\release\widggy.exe` |

Run the **setup .exe**. It adds widggy to the Start menu with its icon.

> Windows SmartScreen may say "Windows protected your PC", because the app isn't code-signed yet. Click **More info**, then **Run anyway**. This is expected for an app you built yourself.

**To test without installing:** double-click **dev.bat**. It opens the real app straight away, with desktop widgets working.

---

## Part C. Test it: the edge-case checklist

Go through this once after installing. Each item matches something the app handles on purpose.

**Getting widgets onto the desktop**
- [ ] First launch: My Widgets and Desktop Studio are **empty**. Nothing is pre-placed.
- [ ] In Discover, open a template and choose **Add to desktop**. It appears on your real desktop, top-right, inside the screen and above the taskbar.
- [ ] Drag a widget by the thin bar that appears at its top on hover. Reopen Desktop Studio: it's in the same place there.
- [ ] Drag it in Desktop Studio. It moves on the real desktop.

**Layers** (Desktop Studio → select a widget → Where it lives)
- [ ] *On desktop:* open any app over it. The app covers the widget.
- [ ] Press **Win+D**, or click Show desktop in the far right corner of the taskbar. The widget **stays visible**. Press Win+D again and your apps come back over it.
- [ ] *On top:* the widget floats over every app. Play a full-screen video or game and the widget hides, then comes back when you leave full screen.
- [ ] *In wallpaper (beta):* the widget sits **behind your desktop icons** and can't be clicked. It can't be dragged either; move it in Desktop Studio.
- [ ] Widgets never appear in **Alt+Tab** or on the taskbar.

**Desktop icons, clicks and focus**
- [ ] Desktop icons stay clickable around widgets.
- [ ] Click-through ON (for display-only widgets): clicks pass through to the icons or apps underneath. Interactive widgets ignore this setting so you can still use them.
- [ ] Opacity and Lock in the panel apply to the real widget straight away.

**Displays**
- [ ] With two monitors, use the display switcher in Desktop Studio to place a widget on the second screen.
- [ ] Change display scaling (Settings → Display → Scale), or unplug a monitor. Within a few seconds widgets move back inside the visible screen.

**Wallpaper**
- [ ] Desktop Studio → Wallpaper → Upload a JPG or PNG → **Apply to Windows**. Your real wallpaper changes.
- [ ] Try the Fill, Fit and Span options.
- [ ] **Restore my old wallpaper** puts back exactly what you had before widggy changed it.
- [ ] On a work PC where IT manages the wallpaper, widggy says so instead of failing silently.

**Startup, tray and closing**
- [ ] Desktop Studio → Startup → **Launch at sign-in**. Sign out and back in: widgets return and the studio stays hidden in the tray.
- [ ] Close the studio window while widgets are on the desktop. The widgets stay, and widggy keeps running in the tray (by the clock).
- [ ] Left-click the tray icon to open the studio. Right-click it for **Show or hide desktop widgets** and **Quit**.
- [ ] Launch widggy a second time. The window that's already running comes forward; you don't get a second copy.
- [ ] Restart Explorer (Task Manager → Windows Explorer → Restart). Widgets come back within a few seconds.

**Resizing**
- [ ] Hover a desktop widget and drag the small handle at its bottom-right corner. It resizes live and keeps that size after a restart.
- [ ] Make a widget tall and narrow, then wide and short. Built widgets switch to the best-fitting layout; Fun Pack widgets rearrange.
- [ ] In Desktop Studio, drag a widget's corner handle, or type W and H. The real widget follows.
- [ ] Turn on *Snap to S, M and L*. A resize now settles on the nearest standard size.

**Right-click menu**
- [ ] Right-click a widget, or click ⋯ on its top bar: Hide, Edit in Studio, Lock, S/M/L, Desktop Studio, and Remove.
- [ ] ✕ hides the widget and it does **not** come back. Turn it back on in Desktop Studio with the *Visible* switch.

**Widget window buttons** (hover the top of a widget)
- [ ] ✏️ opens that widget in the Studio.
- [ ] ✕ hides it from the desktop. It stays in My Widgets and Desktop Studio, where you can switch it back on.

---

## Part D. If something goes wrong

**If the build stops, copy from the first line that says `error` to the end and open an issue on GitHub with it.** These errors are usually a one-line fix.

| Message | Fix |
|---|---|
| `link.exe not found` / `linker 'link.exe' not found` | The C++ Build Tools are missing or incomplete. Redo step 2, then open a new PowerShell. |
| `cargo` or `npm` is "not recognized" | Close PowerShell and open a new one, or restart the PC. |
| `failed to run custom build command for 'tauri'` … icons | Make sure `src-tauri\icons\icon.ico` exists. Don't move the icons folder. |
| `Access is denied` when rebuilding | widggy is still running. Quit it from the tray, then build again. |
| The build is very slow or runs out of disk space | Move the folder off OneDrive. Antivirus scanning `target\` also slows builds; you can exclude that folder. |
| Network or crates.io errors | The first build needs internet to download packages. Behind a proxy, set `HTTPS_PROXY` first. |
| A camera or mic widget says access was blocked | Windows Settings → Privacy & security → Camera (and Microphone) → turn on **Let desktop apps access your camera**. Also click Allow when widggy asks the first time. |
| Widgets don't show after Win+D | Tell me your Windows version (Win+R → `winver`). Explorer differs between 22H2, 23H2 and 24H2. |

**No PC handy?** Push this folder to a GitHub repository. The included workflow (`.github/workflows/build-windows.yml`) builds widggy on GitHub's Windows machines. Download the result from the run's **Artifacts** section.

---

## Where your data lives

- Widgets, layouts and settings: inside widggy's own WebView2 storage, under `%LOCALAPPDATA%\app.widggy.desktop`.
- Uploaded wallpapers and the backup of your original wallpaper: `%APPDATA%\app.widggy.desktop\wallpapers`.
- Launch at sign-in: one registry value, `HKCU\Software\Microsoft\Windows\CurrentVersion\Run\widggy`. Turning the option off removes it.

Nothing is sent over the internet.
