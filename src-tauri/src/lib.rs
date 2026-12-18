// widggy desktop shell. Designed and built by PixoDesigns (https://pixodesigns.in).
//
// The studio itself is the web app in ../dist. This file adds the parts a web page
// cannot do on its own:
//   * places each desktop widget window on the real Windows desktop
//     - "desktop": stays behind your apps, comes back after Win+D / Show desktop
//     - "top":     stays above your apps, steps aside for full-screen apps and games
//     - "wallpaper" (beta): lives inside the wallpaper layer, under the desktop icons
//   * reads, changes and restores the Windows wallpaper
//   * starts at sign-in (optional), lives in the tray, runs one copy only
//
// Every widget window has the label "float-<placement id>" and is created by the
// main window's JavaScript (see 7a-desk.js). All windows share one local store.

use std::collections::{HashMap, HashSet};
use std::sync::{Mutex, OnceLock};

use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, WindowEvent};

/// label -> (native window handle as isize, mode)
static MODES: OnceLock<Mutex<HashMap<String, (isize, String)>>> = OnceLock::new();
fn modes() -> &'static Mutex<HashMap<String, (isize, String)>> {
    MODES.get_or_init(|| Mutex::new(HashMap::new()))
}

fn show_main(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.show();
        let _ = w.unminimize();
        let _ = w.set_focus();
    }
}

// ---------------------------------------------------------------- commands

#[tauri::command]
fn apply_widget(
    app: AppHandle,
    label: String,
    x: i32,
    y: i32,
    mode: String,
    click_through: bool,
    show: bool,
) -> Result<String, String> {
    if !label.starts_with("float-") {
        return Err("Only widget windows can be placed.".into());
    }
    let w = app
        .get_webview_window(&label)
        .ok_or_else(|| format!("Widget window {label} is not open."))?;
    let mode = match mode.as_str() {
        "top" | "wallpaper" => mode,
        _ => "desktop".to_string(),
    };
    // Wallpaper-mode widgets sit under the desktop icons, so they can never take clicks.
    let _ = w.set_ignore_cursor_events(click_through && mode != "wallpaper");

    #[cfg(windows)]
    {
        let hwnd = w.hwnd().map_err(|e| e.to_string())?.0 as isize;
        if mode != "wallpaper" {
            let _ = w.set_always_on_top(mode == "top");
        }
        let used = native::apply(hwnd, x, y, &mode, show);
        if let Ok(mut m) = modes().lock() {
            m.insert(label, (hwnd, used.clone()));
        }
        Ok(used)
    }
    #[cfg(not(windows))]
    {
        let _ = w.set_position(tauri::PhysicalPosition::new(x, y));
        let _ = w.set_always_on_top(mode == "top");
        if show {
            let _ = w.show();
        }
        Ok(mode)
    }
}

#[tauri::command]
fn show_main_window(app: AppHandle) {
    show_main(&app);
}

#[tauri::command]
async fn get_wallpaper() -> Result<Option<String>, String> {
    #[cfg(windows)]
    {
        native::get_wallpaper()
    }
    #[cfg(not(windows))]
    {
        Ok(None)
    }
}

#[tauri::command]
async fn set_wallpaper(app: AppHandle, data: String, style: String) -> Result<(), String> {
    #[cfg(windows)]
    {
        let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
        // Wallpapers go to Pictures\widggy wallpapers: Windows itself must be able to read them,
        // which is not true of an app's private data folder when widggy runs from the Microsoft Store.
        let pics = app
            .path()
            .picture_dir()
            .map(|p| p.join("widggy wallpapers"))
            .unwrap_or_else(|_| dir.join("wallpapers"));
        native::set_wallpaper(&dir, &pics, &data, &style)
    }
    #[cfg(not(windows))]
    {
        let _ = (app, data, style);
        Err("Changing the wallpaper works on Windows only.".into())
    }
}

#[tauri::command]
async fn restore_wallpaper(app: AppHandle) -> Result<bool, String> {
    #[cfg(windows)]
    {
        let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
        native::restore_wallpaper(&dir)
    }
    #[cfg(not(windows))]
    {
        let _ = app;
        Ok(false)
    }
}

#[tauri::command]
async fn autostart_set(enabled: bool) -> Result<(), String> {
    #[cfg(windows)]
    {
        native::autostart_set(enabled)
    }
    #[cfg(not(windows))]
    {
        let _ = enabled;
        Err("Launch at sign-in works on Windows only.".into())
    }
}

#[tauri::command]
async fn autostart_get() -> bool {
    #[cfg(windows)]
    {
        native::autostart_get()
    }
    #[cfg(not(windows))]
    {
        false
    }
}

#[tauri::command]
fn quit_app(app: AppHandle) {
    app.exit(0);
}

// ---------------------------------------------------------------- app

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // Must be first: a second launch just brings the running copy forward.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            show_main(app);
        }))
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            apply_widget,
            show_main_window,
            get_wallpaper,
            set_wallpaper,
            restore_wallpaper,
            autostart_set,
            autostart_get,
            quit_app,
            sys_stats,
            media_now,
            media_cmd,
            calendar_events
        ])
        .setup(|app| {
            #[cfg(windows)]
            let background = std::env::args().any(|a| a == "--background")
                || (store::is_packaged() && store::launched_at_sign_in());
            #[cfg(not(windows))]
            let background = std::env::args().any(|a| a == "--background");
            if let Some(main) = app.get_webview_window("main") {
                if !background {
                    let _ = main.show();
                    let _ = main.set_focus();
                }
            }

            // Tray: left click opens widggy, right click shows the menu.
            let open = MenuItem::with_id(app, "open", "Open widggy", true, None::<&str>)?;
            let toggle = MenuItem::with_id(
                app,
                "toggle",
                "Show or hide desktop widgets",
                true,
                None::<&str>,
            )?;
            let sep = PredefinedMenuItem::separator(app)?;
            let quit = MenuItem::with_id(app, "quit", "Quit widggy", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&open, &toggle, &sep, &quit])?;
            let mut tray = TrayIconBuilder::with_id("widggy-tray")
                .tooltip("widggy · made by PixoDesigns")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "open" => show_main(app),
                    "toggle" => {
                        let _ = app.emit("toggle-widgets", ());
                    }
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        show_main(tray.app_handle());
                    }
                });
            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }
            tray.build(app)?;

            #[cfg(windows)]
            native::start(app.handle().clone());
            Ok(())
        })
        .on_window_event(|window, event| {
            let label = window.label().to_string();
            match event {
                WindowEvent::CloseRequested { api, .. } if label == "main" => {
                    // Desktop widgets keep running while the studio is closed.
                    // widggy stays in the tray; quit from there.
                    let has_widgets = window
                        .app_handle()
                        .webview_windows()
                        .keys()
                        .any(|k| k.starts_with("float-"));
                    if has_widgets {
                        api.prevent_close();
                        let _ = window.hide();
                    }
                }
                WindowEvent::Destroyed if label.starts_with("float-") => {
                    if let Ok(mut m) = modes().lock() {
                        m.remove(&label);
                    }
                }
                _ => {}
            }
        })
        .build(tauri::generate_context!())
        .expect("error while starting widggy")
        .run(|app, event| {
            // When the last window closes and there is nothing on the desktop, quit.
            if let tauri::RunEvent::ExitRequested { api, code, .. } = event {
                if code.is_none() && !app.webview_windows().is_empty() {
                    api.prevent_exit();
                }
            }
        });
}

// ---------------------------------------------------------------- Windows

#[cfg(windows)]
mod native {
    use super::{modes, HashSet, Mutex, OnceLock};
    use base64::{engine::general_purpose::STANDARD, Engine};
    use serde::{Deserialize, Serialize};
    use std::ffi::c_void;
    use std::path::{Path, PathBuf};
    use std::ptr::{null, null_mut};
    use tauri::{AppHandle, Emitter};

    use windows_sys::Win32::Foundation::{GetLastError, HWND, LPARAM, POINT, RECT};
    use windows_sys::Win32::Graphics::Dwm::DwmGetWindowAttribute;
    use windows_sys::Win32::Graphics::Gdi::{
        GetMonitorInfoW, MonitorFromWindow, ScreenToClient, MONITORINFO,
    };
    use windows_sys::Win32::System::Registry::{
        RegDeleteKeyValueW, RegGetValueW, RegSetKeyValueW, HKEY_CURRENT_USER,
    };
    use windows_sys::Win32::UI::Accessibility::{SetWinEventHook, HWINEVENTHOOK};
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        EnumWindows, FindWindowExW, FindWindowW, GetClassNameW, GetParent, GetWindow,
        GetWindowRect, IsIconic, IsWindow, IsWindowVisible, SendMessageTimeoutW, SetParent,
        SetWindowPos, ShowWindow, SystemParametersInfoW,
    };

    // Plain numbers so we do not depend on how a crate version types its constants.
    const HWND_TOP_MOST: isize = -1;
    const HWND_NOT_TOP_MOST: isize = -2;
    const HWND_BOT: isize = 1;
    const SWP_NOSIZE: u32 = 0x0001;
    const SWP_NOMOVE: u32 = 0x0002;
    const SWP_NOZORDER: u32 = 0x0004;
    const SWP_NOACTIVATE: u32 = 0x0010;
    const SWP_FRAMECHANGED: u32 = 0x0020;
    const SW_HIDE: i32 = 0;
    const SW_SHOWNOACTIVATE: i32 = 4;
    const GWL_EXSTYLE: i32 = -20;
    const WS_EX_TOPMOST: isize = 0x0000_0008;
    const WS_EX_TOOLWINDOW: isize = 0x0000_0080;
    const WS_EX_APPWINDOW: isize = 0x0004_0000;
    const GW_HWNDPREV: u32 = 3;
    const MONITOR_DEFAULTTONEAREST: u32 = 2;
    const EVENT_SYSTEM_FOREGROUND: u32 = 0x0003;
    const WINEVENT_OUTOFCONTEXT: u32 = 0;
    const SPI_GETDESKWALLPAPER: u32 = 0x0073;
    const SPI_SETDESKWALLPAPER: u32 = 0x0014;
    const SPIF_UPDATE_AND_SEND: u32 = 0x01 | 0x02;
    const REG_SZ: u32 = 1;
    const RRF_RT_REG_SZ: u32 = 0x0000_0002;
    const DWMWA_CLOAKED: u32 = 14;

    const DESKTOP_KEY: &str = "Control Panel\\Desktop";
    const RUN_KEY: &str = "Software\\Microsoft\\Windows\\CurrentVersion\\Run";
    const POLICY_KEY: &str = "Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System";
    const ACTIVE_DESKTOP_POLICY: &str =
        "Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\ActiveDesktop";

    fn wide(s: &str) -> Vec<u16> {
        s.encode_utf16().chain(std::iter::once(0)).collect()
    }
    fn h(v: isize) -> HWND {
        v as HWND
    }

    #[cfg(target_pointer_width = "64")]
    unsafe fn get_ex(hwnd: HWND) -> isize {
        windows_sys::Win32::UI::WindowsAndMessaging::GetWindowLongPtrW(hwnd, GWL_EXSTYLE)
    }
    #[cfg(target_pointer_width = "64")]
    unsafe fn set_ex(hwnd: HWND, v: isize) {
        windows_sys::Win32::UI::WindowsAndMessaging::SetWindowLongPtrW(hwnd, GWL_EXSTYLE, v);
    }
    #[cfg(not(target_pointer_width = "64"))]
    unsafe fn get_ex(hwnd: HWND) -> isize {
        windows_sys::Win32::UI::WindowsAndMessaging::GetWindowLongW(hwnd, GWL_EXSTYLE) as isize
    }
    #[cfg(not(target_pointer_width = "64"))]
    unsafe fn set_ex(hwnd: HWND, v: isize) {
        windows_sys::Win32::UI::WindowsAndMessaging::SetWindowLongW(hwnd, GWL_EXSTYLE, v as i32);
    }

    fn class_of(hwnd: HWND) -> String {
        let mut buf = [0u16; 256];
        let n = unsafe { GetClassNameW(hwnd, buf.as_mut_ptr(), buf.len() as i32) };
        String::from_utf16_lossy(&buf[..n.max(0) as usize])
    }

    // ------------------------------------------------ the wallpaper layer (WorkerW)

    unsafe extern "system" fn find_defview_host(top: HWND, out: LPARAM) -> i32 {
        let defview = FindWindowExW(top, null_mut(), wide("SHELLDLL_DefView").as_ptr(), null());
        if !defview.is_null() {
            // Classic layout: the wallpaper WorkerW is the next top-level WorkerW after this one.
            let ww = FindWindowExW(null_mut(), top, wide("WorkerW").as_ptr(), null());
            *(out as *mut isize) = ww as isize;
            return 0;
        }
        1
    }

    /// The window that draws the wallpaper, under the desktop icons.
    fn worker_w() -> HWND {
        unsafe {
            let progman = FindWindowW(wide("Progman").as_ptr(), null());
            if progman.is_null() {
                return null_mut();
            }
            // Ask Explorer to create the wallpaper WorkerW (harmless if it already exists).
            let mut r: usize = 0;
            SendMessageTimeoutW(progman, 0x052C, 0xD, 0x1, 0, 1000, &mut r);
            SendMessageTimeoutW(progman, 0x052C, 0, 0, 0, 1000, &mut r);

            let mut found: isize = 0;
            EnumWindows(Some(find_defview_host), &mut found as *mut isize as LPARAM);
            if found != 0 {
                return h(found);
            }
            // Windows 11 24H2 and later: the WorkerW is a child of Progman.
            let child = FindWindowExW(progman, null_mut(), wide("WorkerW").as_ptr(), null());
            if !child.is_null() {
                return child;
            }
            null_mut()
        }
    }

    /// Places one widget window. Returns the mode actually used
    /// (wallpaper falls back to desktop when the wallpaper layer cannot be found).
    pub fn apply(hv: isize, x: i32, y: i32, mode: &str, show: bool) -> String {
        unsafe {
            let hwnd = h(hv);
            if IsWindow(hwnd) == 0 {
                return mode.to_string();
            }
            // Keep widgets out of Alt+Tab and the taskbar.
            let ex = get_ex(hwnd);
            let want = (ex | WS_EX_TOOLWINDOW) & !WS_EX_APPWINDOW;
            if want != ex {
                set_ex(hwnd, want);
                SetWindowPos(
                    hwnd,
                    null_mut(),
                    0,
                    0,
                    0,
                    0,
                    SWP_NOMOVE | SWP_NOSIZE | SWP_NOZORDER | SWP_NOACTIVATE | SWP_FRAMECHANGED,
                );
            }

            if mode == "wallpaper" {
                let ww = worker_w();
                if !ww.is_null() {
                    if GetParent(hwnd) != ww {
                        SetParent(hwnd, ww);
                    }
                    let mut pt = POINT { x, y };
                    ScreenToClient(ww, &mut pt);
                    SetWindowPos(
                        hwnd,
                        null_mut(),
                        pt.x,
                        pt.y,
                        0,
                        0,
                        SWP_NOSIZE | SWP_NOZORDER | SWP_NOACTIVATE,
                    );
                    if show {
                        ShowWindow(hwnd, SW_SHOWNOACTIVATE);
                    }
                    return "wallpaper".into();
                }
                // fall through to desktop mode
            }
            if !GetParent(hwnd).is_null() {
                SetParent(hwnd, null_mut());
            }
            let top = mode == "top";
            if !top {
                SetWindowPos(
                    hwnd,
                    h(HWND_NOT_TOP_MOST),
                    0,
                    0,
                    0,
                    0,
                    SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
                );
            }
            let after = if top { HWND_TOP_MOST } else { HWND_BOT };
            SetWindowPos(hwnd, h(after), x, y, 0, 0, SWP_NOSIZE | SWP_NOACTIVATE);
            if show {
                ShowWindow(hwnd, SW_SHOWNOACTIVATE);
                if !top {
                    SetWindowPos(
                        hwnd,
                        h(HWND_BOT),
                        0,
                        0,
                        0,
                        0,
                        SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
                    );
                }
            }
            if top {
                "top".into()
            } else {
                "desktop".into()
            }
        }
    }

    // ------------------------------------------------ edge cases: Win+D, full screen

    static HIDDEN: OnceLock<Mutex<HashSet<isize>>> = OnceLock::new();
    fn hidden() -> &'static Mutex<HashSet<isize>> {
        HIDDEN.get_or_init(|| Mutex::new(HashSet::new()))
    }

    fn snapshot() -> Vec<(isize, String)> {
        // try_lock: never block inside a hook callback.
        match modes().try_lock() {
            Ok(m) => m.values().cloned().collect(),
            Err(_) => Vec::new(),
        }
    }

    fn is_shell(cls: &str) -> bool {
        cls == "WorkerW" || cls == "Progman"
    }
    fn is_system_ui(cls: &str) -> bool {
        matches!(
            cls,
            "Shell_TrayWnd"
                | "Shell_SecondaryTrayWnd"
                | "NotifyIconOverflowWindow"
                | "TopLevelWindowForOverflowXamlIsland"
                | "Windows.UI.Core.CoreWindow"
                | "XamlExplorerHostIslandWindow"
                | "ForegroundStaging"
                | "MultitaskingViewFrame"
                | "TaskSwitcherWnd"
                | "#32768"
                | "#32770"
        )
    }

    unsafe fn cloaked(hwnd: HWND) -> bool {
        let mut v: u32 = 0;
        DwmGetWindowAttribute(
            hwnd,
            DWMWA_CLOAKED as _,
            &mut v as *mut u32 as *mut c_void,
            4,
        ) == 0
            && v != 0
    }

    /// True when a normal, visible app window sits above the desktop window.
    /// After Win+D / "Show desktop" nothing does, which is how we tell it apart
    /// from an ordinary click on the desktop.
    unsafe fn app_window_above(fg: HWND, ours: &[(isize, String)]) -> bool {
        let mut w = GetWindow(fg, GW_HWNDPREV);
        let mut n = 0;
        while !w.is_null() && n < 600 {
            n += 1;
            let is_ours = ours.iter().any(|(o, _)| *o == w as isize);
            if !is_ours && IsWindowVisible(w) != 0 && IsIconic(w) == 0 && !cloaked(w) {
                let ex = get_ex(w);
                if ex & WS_EX_TOPMOST == 0 && ex & WS_EX_TOOLWINDOW == 0 {
                    let mut r = RECT {
                        left: 0,
                        top: 0,
                        right: 0,
                        bottom: 0,
                    };
                    GetWindowRect(w, &mut r);
                    if r.right - r.left > 40 && r.bottom - r.top > 40 {
                        return true;
                    }
                }
            }
            w = GetWindow(w, GW_HWNDPREV);
        }
        false
    }

    unsafe fn is_fullscreen(fg: HWND) -> bool {
        let mut r = RECT {
            left: 0,
            top: 0,
            right: 0,
            bottom: 0,
        };
        if GetWindowRect(fg, &mut r) == 0 {
            return false;
        }
        let mon = MonitorFromWindow(fg, MONITOR_DEFAULTTONEAREST);
        let mut mi: MONITORINFO = std::mem::zeroed();
        mi.cbSize = std::mem::size_of::<MONITORINFO>() as u32;
        if GetMonitorInfoW(mon, &mut mi) == 0 {
            return false;
        }
        let m = mi.rcMonitor;
        r.left <= m.left && r.top <= m.top && r.right >= m.right && r.bottom >= m.bottom
    }

    unsafe fn same_monitor(a: HWND, b: HWND) -> bool {
        MonitorFromWindow(a, MONITOR_DEFAULTTONEAREST)
            == MonitorFromWindow(b, MONITOR_DEFAULTTONEAREST)
    }

    unsafe extern "system" fn on_foreground(
        _hook: HWINEVENTHOOK,
        _event: u32,
        fg: HWND,
        id_object: i32,
        _id_child: i32,
        _thread: u32,
        _time: u32,
    ) {
        if id_object != 0 || fg.is_null() {
            return;
        }
        let ours = snapshot();
        if ours.is_empty() || ours.iter().any(|(o, _)| *o == fg as isize) {
            return;
        }
        let cls = class_of(fg);
        if is_system_ui(&cls) {
            return;
        }
        if is_shell(&cls) {
            // Desktop got focus. If it is Show desktop (Win+D), lift desktop widgets above it.
            let show_desktop = !app_window_above(fg, &ours);
            for (hv, mode) in &ours {
                let w = h(*hv);
                if IsWindow(w) == 0 {
                    continue;
                }
                if mode == "desktop" {
                    if IsIconic(w) != 0 || IsWindowVisible(w) == 0 {
                        ShowWindow(w, SW_SHOWNOACTIVATE);
                    }
                    if show_desktop {
                        SetWindowPos(
                            w,
                            h(HWND_TOP_MOST),
                            0,
                            0,
                            0,
                            0,
                            SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
                        );
                    }
                }
            }
            reveal_top(&ours);
            return;
        }
        // An app got focus: desktop widgets go back behind it.
        let full = is_fullscreen(fg);
        for (hv, mode) in &ours {
            let w = h(*hv);
            if IsWindow(w) == 0 {
                continue;
            }
            match mode.as_str() {
                "desktop" => {
                    SetWindowPos(
                        w,
                        h(HWND_NOT_TOP_MOST),
                        0,
                        0,
                        0,
                        0,
                        SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
                    );
                    SetWindowPos(
                        w,
                        h(HWND_BOT),
                        0,
                        0,
                        0,
                        0,
                        SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
                    );
                }
                "top" => {
                    if full && same_monitor(w, fg) {
                        if IsWindowVisible(w) != 0 {
                            ShowWindow(w, SW_HIDE);
                            if let Ok(mut s) = hidden().try_lock() {
                                s.insert(*hv);
                            }
                        }
                    } else if let Ok(mut s) = hidden().try_lock() {
                        if s.remove(hv) {
                            ShowWindow(w, SW_SHOWNOACTIVATE);
                        }
                    }
                }
                _ => {}
            }
        }
    }

    unsafe fn reveal_top(ours: &[(isize, String)]) {
        if let Ok(mut s) = hidden().try_lock() {
            for (hv, mode) in ours {
                if mode == "top" && s.remove(hv) {
                    ShowWindow(h(*hv), SW_SHOWNOACTIVATE);
                }
            }
        }
    }

    /// Hooks foreground changes (runs on the main thread, which pumps messages)
    /// and watches for Explorer restarting.
    pub fn start(app: AppHandle) {
        unsafe {
            SetWinEventHook(
                EVENT_SYSTEM_FOREGROUND,
                EVENT_SYSTEM_FOREGROUND,
                null_mut(),
                Some(on_foreground),
                0,
                0,
                WINEVENT_OUTOFCONTEXT,
            );
        }
        std::thread::spawn(move || {
            let mut last: isize = 0;
            loop {
                std::thread::sleep(std::time::Duration::from_secs(4));
                let now = unsafe { FindWindowW(wide("Progman").as_ptr(), null()) } as isize;
                if now != 0 && last != 0 && now != last {
                    // Explorer restarted: the wallpaper layer is new, so re-place widgets.
                    let _ = app.emit("shell-restarted", ());
                }
                if now != 0 {
                    last = now;
                }
            }
        });
    }

    // ------------------------------------------------ registry

    fn reg_get(key: &str, value: &str) -> Option<String> {
        unsafe {
            let k = wide(key);
            let v = wide(value);
            let mut size: u32 = 0;
            if RegGetValueW(
                HKEY_CURRENT_USER,
                k.as_ptr(),
                v.as_ptr(),
                RRF_RT_REG_SZ,
                null_mut(),
                null_mut(),
                &mut size,
            ) != 0
            {
                return None;
            }
            let mut buf = vec![0u16; (size as usize / 2) + 2];
            let mut size2 = (buf.len() * 2) as u32;
            if RegGetValueW(
                HKEY_CURRENT_USER,
                k.as_ptr(),
                v.as_ptr(),
                RRF_RT_REG_SZ,
                null_mut(),
                buf.as_mut_ptr() as *mut c_void,
                &mut size2,
            ) != 0
            {
                return None;
            }
            let end = buf.iter().position(|c| *c == 0).unwrap_or(buf.len());
            Some(String::from_utf16_lossy(&buf[..end]))
        }
    }

    fn reg_set(key: &str, value: &str, data: &str) -> Result<(), String> {
        unsafe {
            let d = wide(data);
            let r = RegSetKeyValueW(
                HKEY_CURRENT_USER,
                wide(key).as_ptr(),
                wide(value).as_ptr(),
                REG_SZ,
                d.as_ptr() as *const c_void,
                (d.len() * 2) as u32,
            );
            if r == 0 {
                Ok(())
            } else {
                Err(format!("Windows refused the setting (code {r})."))
            }
        }
    }

    // ------------------------------------------------ wallpaper

    #[derive(Serialize, Deserialize)]
    struct Backup {
        path: String,
        copy: Option<String>,
        style: Option<String>,
        tile: Option<String>,
    }

    fn current_wallpaper_path() -> String {
        let mut buf = [0u16; 1024];
        unsafe {
            SystemParametersInfoW(
                SPI_GETDESKWALLPAPER,
                buf.len() as u32,
                buf.as_mut_ptr() as *mut c_void,
                0,
            );
        }
        let end = buf.iter().position(|c| *c == 0).unwrap_or(buf.len());
        String::from_utf16_lossy(&buf[..end])
    }

    fn transcoded() -> Option<PathBuf> {
        let p = PathBuf::from(std::env::var("APPDATA").ok()?)
            .join("Microsoft\\Windows\\Themes\\TranscodedWallpaper");
        if p.exists() {
            Some(p)
        } else {
            None
        }
    }

    fn mime(bytes: &[u8]) -> &'static str {
        if bytes.starts_with(&[0x89, b'P', b'N', b'G']) {
            "image/png"
        } else if bytes.starts_with(b"BM") {
            "image/bmp"
        } else if bytes.len() > 12 && &bytes[0..4] == b"RIFF" && &bytes[8..12] == b"WEBP" {
            "image/webp"
        } else if bytes.starts_with(b"GIF8") {
            "image/gif"
        } else {
            "image/jpeg"
        }
    }

    pub fn get_wallpaper() -> Result<Option<String>, String> {
        let p = current_wallpaper_path();
        let mut file = PathBuf::from(&p);
        if p.is_empty() || !file.exists() {
            match transcoded() {
                Some(t) => file = t,
                None => return Ok(None), // a solid colour, or a slideshow we cannot read
            }
        }
        let bytes = std::fs::read(&file).map_err(|e| e.to_string())?;
        if bytes.len() > 40 * 1024 * 1024 {
            return Ok(None);
        }
        Ok(Some(format!(
            "data:{};base64,{}",
            mime(&bytes),
            STANDARD.encode(&bytes)
        )))
    }

    fn style_values(style: &str) -> (&'static str, &'static str) {
        match style {
            "fit" => ("6", "0"),
            "stretch" => ("2", "0"),
            "center" => ("0", "0"),
            "tile" => ("0", "1"),
            "span" => ("22", "0"),
            _ => ("10", "0"), // fill
        }
    }

    fn managed_by_policy() -> bool {
        reg_get(POLICY_KEY, "Wallpaper").is_some()
            || reg_get(ACTIVE_DESKTOP_POLICY, "NoChangingWallPaper").map_or(false, |v| v != "0")
    }

    fn spi_set(path: &str) -> Result<(), String> {
        let mut w = wide(path);
        let ok = unsafe {
            SystemParametersInfoW(
                SPI_SETDESKWALLPAPER,
                0,
                w.as_mut_ptr() as *mut c_void,
                SPIF_UPDATE_AND_SEND,
            )
        };
        if ok == 0 {
            Err(format!(
                "Windows did not accept the wallpaper (error {}).",
                unsafe { GetLastError() }
            ))
        } else {
            Ok(())
        }
    }

    pub fn set_wallpaper(dir: &Path, wdir: &Path, data: &str, style: &str) -> Result<(), String> {
        if managed_by_policy() {
            return Err(
                "Your organization manages this PC’s wallpaper, so widggy cannot change it.".into(),
            );
        }
        let bytes = STANDARD
            .decode(data.trim())
            .map_err(|_| "The image data was damaged.".to_string())?;
        if bytes.len() < 100 {
            return Err("The image is empty.".into());
        }
        let wdir = wdir.to_path_buf();
        std::fs::create_dir_all(&wdir).map_err(|e| e.to_string())?;

        // First change: remember what the user had, and keep a copy of the file.
        let backup = dir.join("wallpaper-backup.json");
        if !backup.exists() {
            let path = current_wallpaper_path();
            let mut copy = None;
            let src = PathBuf::from(&path);
            let src = if !path.is_empty() && src.exists() {
                Some(src)
            } else if !path.is_empty() {
                transcoded()
            } else {
                None
            };
            if let Some(s) = src {
                let ext = s
                    .extension()
                    .and_then(|e| e.to_str())
                    .unwrap_or("jpg")
                    .to_string();
                let dst = wdir.join(format!("original.{ext}"));
                if std::fs::copy(&s, &dst).is_ok() {
                    copy = Some(dst.to_string_lossy().to_string());
                }
            }
            let b = Backup {
                path,
                copy,
                style: reg_get(DESKTOP_KEY, "WallpaperStyle"),
                tile: reg_get(DESKTOP_KEY, "TileWallpaper"),
            };
            let _ = std::fs::write(&backup, serde_json::to_string(&b).unwrap_or_default());
        }

        // New file name every time, so Windows does not show a cached older image.
        let stamp = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_millis())
            .unwrap_or(0);
        let file = wdir.join(format!("widggy-{stamp}.jpg"));
        std::fs::write(&file, &bytes).map_err(|e| e.to_string())?;

        let (ws, tw) = style_values(style);
        reg_set(DESKTOP_KEY, "WallpaperStyle", ws)?;
        reg_set(DESKTOP_KEY, "TileWallpaper", tw)?;
        spi_set(&file.to_string_lossy())?;

        // Keep the three newest widggy wallpapers, never the saved original.
        if let Ok(rd) = std::fs::read_dir(&wdir) {
            let mut old: Vec<PathBuf> = rd
                .filter_map(|e| e.ok().map(|e| e.path()))
                .filter(|p| {
                    p.file_name()
                        .and_then(|n| n.to_str())
                        .map_or(false, |n| n.starts_with("widggy-"))
                })
                .collect();
            old.sort();
            if old.len() > 3 {
                for p in &old[..old.len() - 3] {
                    let _ = std::fs::remove_file(p);
                }
            }
        }
        Ok(())
    }

    pub fn restore_wallpaper(dir: &Path) -> Result<bool, String> {
        let backup = dir.join("wallpaper-backup.json");
        let Ok(text) = std::fs::read_to_string(&backup) else {
            return Ok(false);
        };
        let b: Backup = serde_json::from_str(&text).map_err(|e| e.to_string())?;
        if let Some(s) = &b.style {
            let _ = reg_set(DESKTOP_KEY, "WallpaperStyle", s);
        }
        if let Some(t) = &b.tile {
            let _ = reg_set(DESKTOP_KEY, "TileWallpaper", t);
        }
        let target = if !b.path.is_empty() && Path::new(&b.path).exists() {
            b.path.clone()
        } else {
            b.copy.clone().unwrap_or_default()
        };
        spi_set(&target)?;
        let _ = std::fs::remove_file(&backup);
        Ok(true)
    }

    // ------------------------------------------------ launch at sign-in

    pub fn autostart_set(enabled: bool) -> Result<(), String> {
        if super::store::is_packaged() {
            return super::store::set_startup(enabled);
        }
        if enabled {
            let exe = std::env::current_exe().map_err(|e| e.to_string())?;
            reg_set(
                RUN_KEY,
                "widggy",
                &format!("\"{}\" --background", exe.display()),
            )
        } else {
            unsafe {
                RegDeleteKeyValueW(
                    HKEY_CURRENT_USER,
                    wide(RUN_KEY).as_ptr(),
                    wide("widggy").as_ptr(),
                );
            }
            Ok(())
        }
    }

    pub fn autostart_get() -> bool {
        if super::store::is_packaged() {
            return super::store::startup_enabled();
        }
        reg_get(RUN_KEY, "widggy").is_some()
    }
}

// ---------------------------------------------------------------- Microsoft Store (MSIX)
//
// When widggy is installed from the Microsoft Store it runs inside an app package.
// Launch at sign-in then uses the package's StartupTask (declared in AppxManifest.xml)
// instead of the Run registry key, which packaged apps cannot use.

#[cfg(windows)]
mod store {
    use windows::core::HSTRING;
    use windows::ApplicationModel::Activation::ActivationKind;
    use windows::ApplicationModel::{AppInstance, StartupTask, StartupTaskState};

    const TASK_ID: &str = "widggyStartup";
    const APPMODEL_ERROR_NO_PACKAGE: u32 = 15700;

    pub fn is_packaged() -> bool {
        let mut len: u32 = 0;
        let r = unsafe {
            windows_sys::Win32::Storage::Packaging::Appx::GetCurrentPackageFullName(
                &mut len,
                std::ptr::null_mut(),
            )
        };
        r != APPMODEL_ERROR_NO_PACKAGE
    }

    fn task() -> windows::core::Result<StartupTask> {
        StartupTask::GetAsync(&HSTRING::from(TASK_ID))?.get()
    }

    pub fn startup_enabled() -> bool {
        task()
            .and_then(|t| t.State())
            .map(|s| s == StartupTaskState::Enabled || s == StartupTaskState::EnabledByPolicy)
            .unwrap_or(false)
    }

    pub fn set_startup(on: bool) -> Result<(), String> {
        let t =
            task().map_err(|e| format!("Windows could not find widggy's startup task ({e})."))?;
        if !on {
            return t.Disable().map_err(|e| e.to_string());
        }
        let state = t
            .RequestEnableAsync()
            .and_then(|op| op.get())
            .map_err(|e| e.to_string())?;
        if state == StartupTaskState::Enabled || state == StartupTaskState::EnabledByPolicy {
            Ok(())
        } else if state == StartupTaskState::DisabledByUser {
            Err("Launch at sign-in was turned off in Windows. Turn widggy back on in Settings › Apps › Startup.".into())
        } else if state == StartupTaskState::DisabledByPolicy {
            Err("Your organization does not allow apps to start at sign-in.".into())
        } else {
            Err("Windows did not allow widggy to start at sign-in.".into())
        }
    }

    /// True when Windows started widggy through the startup task (so it should stay in the tray).
    pub fn launched_at_sign_in() -> bool {
        AppInstance::GetActivatedEventArgs()
            .and_then(|a| a.Kind())
            .map(|k| k == ActivationKind::StartupTask)
            .unwrap_or(false)
    }
}

/* ===================== live data (0.8) =====================
   System load, the current media session and upcoming calendar events.
   Everything is read on this PC; nothing is sent anywhere. */

#[derive(serde::Serialize, Default)]
pub struct SysStats {
    cpu: f64,
    mem: f64,
    #[serde(rename = "memUsed")]
    mem_used: u64,
    #[serde(rename = "memTotal")]
    mem_total: u64,
    bat: Option<f64>,
    charging: bool,
}

#[derive(serde::Serialize, Default)]
pub struct MediaNow {
    title: String,
    artist: String,
    album: String,
    app: String,
    pos: f64,
    dur: f64,
    playing: bool,
}

#[derive(serde::Serialize)]
pub struct CalItem {
    title: String,
    start: f64, // unix ms
    #[serde(rename = "allDay")]
    all_day: bool,
}

#[tauri::command]
async fn sys_stats() -> Result<SysStats, String> {
    #[cfg(windows)]
    {
        Ok(live::sys_stats())
    }
    #[cfg(not(windows))]
    {
        Err("Windows only".into())
    }
}

#[tauri::command]
async fn media_now() -> Result<Option<MediaNow>, String> {
    #[cfg(windows)]
    {
        tauri::async_runtime::spawn_blocking(live::media_now)
            .await
            .map_err(|e| e.to_string())?
    }
    #[cfg(not(windows))]
    {
        Ok(None)
    }
}

#[tauri::command]
async fn media_cmd(cmd: String) -> Result<(), String> {
    #[cfg(windows)]
    {
        tauri::async_runtime::spawn_blocking(move || live::media_cmd(&cmd))
            .await
            .map_err(|e| e.to_string())?
    }
    #[cfg(not(windows))]
    {
        let _ = cmd;
        Err("Windows only".into())
    }
}

#[tauri::command]
async fn calendar_events(days: u32) -> Result<Vec<CalItem>, String> {
    #[cfg(windows)]
    {
        if !store::is_packaged() {
            return Err("store-only".into());
        }
        tauri::async_runtime::spawn_blocking(move || live::calendar(days.clamp(1, 62)))
            .await
            .map_err(|e| e.to_string())?
    }
    #[cfg(not(windows))]
    {
        let _ = days;
        Err("Windows only".into())
    }
}

#[cfg(windows)]
mod live {
    use super::{CalItem, MediaNow, SysStats};
    use std::sync::Mutex;
    use windows::Foundation::{DateTime, TimeSpan};
    use windows::Media::Control::{
        GlobalSystemMediaTransportControlsSessionManager as MediaManager,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus as PlaybackStatus,
    };
    use windows_sys::Win32::Foundation::FILETIME;
    use windows_sys::Win32::System::Power::{GetSystemPowerStatus, SYSTEM_POWER_STATUS};
    use windows_sys::Win32::System::SystemInformation::{GlobalMemoryStatusEx, MEMORYSTATUSEX};
    use windows_sys::Win32::System::Threading::GetSystemTimes;

    static PREV: Mutex<Option<(u64, u64, u64)>> = Mutex::new(None);

    fn ft(f: &FILETIME) -> u64 {
        ((f.dwHighDateTime as u64) << 32) | f.dwLowDateTime as u64
    }

    pub fn sys_stats() -> SysStats {
        let mut out = SysStats::default();
        // CPU: share of non-idle time since the previous call
        let z = FILETIME { dwLowDateTime: 0, dwHighDateTime: 0 };
        let (mut idle, mut kern, mut user) = (z, z, z);
        if unsafe { GetSystemTimes(&mut idle, &mut kern, &mut user) } != 0 {
            let now = (ft(&idle), ft(&kern), ft(&user));
            let mut prev = PREV.lock().unwrap();
            if let Some(p) = *prev {
                let di = now.0.saturating_sub(p.0) as f64;
                let total = (now.1.saturating_sub(p.1) + now.2.saturating_sub(p.2)) as f64; // kernel time includes idle
                if total > 0.0 {
                    out.cpu = ((1.0 - di / total) * 100.0).clamp(0.0, 100.0);
                }
            }
            *prev = Some(now);
        }
        // Memory
        let mut m: MEMORYSTATUSEX = unsafe { std::mem::zeroed() };
        m.dwLength = std::mem::size_of::<MEMORYSTATUSEX>() as u32;
        if unsafe { GlobalMemoryStatusEx(&mut m) } != 0 {
            out.mem = m.dwMemoryLoad as f64;
            out.mem_total = m.ullTotalPhys;
            out.mem_used = m.ullTotalPhys.saturating_sub(m.ullAvailPhys);
        }
        // Battery (none on most desktops)
        let mut p: SYSTEM_POWER_STATUS = unsafe { std::mem::zeroed() };
        if unsafe { GetSystemPowerStatus(&mut p) } != 0 && p.BatteryFlag != 128 && p.BatteryLifePercent != 255 {
            out.bat = Some(p.BatteryLifePercent as f64);
            out.charging = p.ACLineStatus == 1;
        }
        out
    }

    fn session() -> Result<Option<windows::Media::Control::GlobalSystemMediaTransportControlsSession>, String> {
        let mgr = MediaManager::RequestAsync().and_then(|op| op.get()).map_err(|e| e.to_string())?;
        Ok(mgr.GetCurrentSession().ok())
    }

    pub fn media_now() -> Result<Option<MediaNow>, String> {
        let Some(s) = session()? else { return Ok(None) };
        let mut out = MediaNow::default();
        if let Ok(p) = s.TryGetMediaPropertiesAsync().and_then(|op| op.get()) {
            out.title = p.Title().map(|h| h.to_string()).unwrap_or_default();
            out.artist = p.Artist().map(|h| h.to_string()).unwrap_or_default();
            out.album = p.AlbumTitle().map(|h| h.to_string()).unwrap_or_default();
        }
        if let Ok(t) = s.GetTimelineProperties() {
            out.pos = t.Position().map(|d| d.Duration as f64 / 1e7).unwrap_or(0.0);
            out.dur = t.EndTime().map(|d| d.Duration as f64 / 1e7).unwrap_or(0.0);
        }
        if let Ok(i) = s.GetPlaybackInfo() {
            out.playing = i.PlaybackStatus().map(|st| st == PlaybackStatus::Playing).unwrap_or(false);
        }
        out.app = s.SourceAppUserModelId().map(|h| h.to_string()).unwrap_or_default();
        Ok(if out.title.is_empty() && out.app.is_empty() { None } else { Some(out) })
    }

    pub fn media_cmd(cmd: &str) -> Result<(), String> {
        let Some(s) = session()? else { return Err("Nothing is playing".into()) };
        let r = match cmd {
            "next" => s.TrySkipNextAsync(),
            "previous" => s.TrySkipPreviousAsync(),
            _ => s.TryTogglePlayPauseAsync(),
        };
        r.and_then(|op| op.get()).map(|_| ()).map_err(|e| e.to_string())
    }

    /// Needs the "appointments" capability, so it works in the Microsoft Store (MSIX) version.
    pub fn calendar(days: u32) -> Result<Vec<CalItem>, String> {
        use windows::ApplicationModel::Appointments::{
            AppointmentManager, AppointmentProperties, AppointmentStoreAccessType, FindAppointmentsOptions,
        };
        let store = AppointmentManager::RequestStoreAsync(AppointmentStoreAccessType::AllCalendarsReadOnly)
            .and_then(|op| op.get())
            .map_err(|e| e.to_string())?;
        let opts = FindAppointmentsOptions::new().map_err(|e| e.to_string())?;
        let fp = opts.FetchProperties().map_err(|e| e.to_string())?;
        for p in [AppointmentProperties::Subject(), AppointmentProperties::StartTime(), AppointmentProperties::AllDay(), AppointmentProperties::Duration()] {
            if let Ok(h) = p {
                let _ = fp.Append(&h);
            }
        }
        let _ = opts.SetMaxCount(60);
        // start of today (local) in Windows ticks
        let now_unix_ms = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_millis() as i64)
            .unwrap_or(0);
        let start_ticks = now_unix_ms * 10_000 + 116_444_736_000_000_000 - 24 * 3600 * 10_000_000; // from yesterday, so all of today is covered in any time zone
        let range = TimeSpan { Duration: (days as i64 + 1) * 24 * 3600 * 10_000_000 };
        let list = store
            .FindAppointmentsAsyncWithOptions(DateTime { UniversalTime: start_ticks }, range, &opts)
            .and_then(|op| op.get())
            .map_err(|e| e.to_string())?;
        let mut out = Vec::new();
        for a in list {
            let title = a.Subject().map(|h| h.to_string()).unwrap_or_default();
            let ut = a.StartTime().map(|d| d.UniversalTime).unwrap_or(0);
            let start = (ut - 116_444_736_000_000_000) as f64 / 10_000.0;
            out.push(CalItem { title: if title.is_empty() { "Busy".into() } else { title }, start, all_day: a.AllDay().unwrap_or(false) });
        }
        out.sort_by(|a, b| a.start.partial_cmp(&b.start).unwrap_or(std::cmp::Ordering::Equal));
        Ok(out)
    }
}
