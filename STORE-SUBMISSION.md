# Put widggy on the Microsoft Store (removes the "dangerous" warning)

**Why:** Windows warns about any installer that isn't signed and hasn't been downloaded by many people yet.
Apps from the Microsoft Store are signed by Microsoft, so people install widggy with **no warning at all**.
Developer registration is free.

Time: about an hour of your work, then Microsoft's review (usually a few days).

---

## Step 1. Create your developer account (free)

1. Go to **storedeveloper.microsoft.com** and choose **Get started for free**.
2. Pick **Individual developer** (personal Microsoft account), or **Company** if you're publishing as a registered business. Both are free.
3. Finish the identity check it asks for.

## Step 2. Reserve the name

Partner Center → **Apps and games** → **New product** → **MSIX or PWA app** → type `widggy` → **Reserve product name**.

## Step 3. Copy your three identity values

Your app → **Product management** → **Product identity**. Copy:

| Partner Center shows | You'll pass it as |
|---|---|
| Package/Identity/Name | `-IdentityName` |
| Package/Identity/Publisher (starts with `CN=`) | `-Publisher` |
| Package/Properties/PublisherDisplayName | `-PublisherDisplayName` |

## Step 4. Build the Store package

One-time setup (if `makeappx.exe` isn't found):
```powershell
winget install --id Microsoft.WindowsSDK.10.0.26100 -e
```

In PowerShell, in the widggy folder:
```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\make-msix.ps1 -IdentityName "PASTE" -Publisher "CN=PASTE" -PublisherDisplayName "PASTE"
```
You get `msix\out\widggy_0.8.0.0_x64.msix`. **This is the file you upload.**

**Optional: test it on your PC first.** Run the same command with `-TestSign` at the end, follow the one admin command it prints, then double-click the `.msix`.
Check: widgets on the desktop, Win+D, the wallpaper changer, and Launch at sign-in in Desktop Studio.

## Step 5. Fill in the submission

**Pricing and availability:** choose Free (or your choice) and your markets.

**Properties**
- Category: *Productivity* (or *Personalization*)
- Privacy policy URL: required, because widggy can use the camera and microphone. Host `landing-page/privacy.html` (fill in your contact email first) and paste its address.

**Age ratings:** answer the questionnaire. widggy has no chat, no user-generated content shared with others, and no purchases.

**Packages:** upload the `.msix` from Step 4.

**Store listing:** use this text, or edit it.

> **Short description:** Widgets that live on your Windows desktop. Build them in minutes, pin them next to your icons.
>
> **Description:**
> widggy is a little studio for desktop widgets. Pick a template or build your own, then put it right on your Windows desktop: behind your apps, on top of them, or inside the wallpaper.
>
> • Real desktop widgets that survive Win+D and full-screen games
> • Resize any widget to any size
> • Change your Windows wallpaper, and restore your old one in one click
> • Desktop Studio: arrange widgets on a live map of your monitors
> • Import and share widgets as .widggy files, with a permission review
> • The Fun Pack: Bloop the mascot and six playful widgets (Blink Battle, Clap to Complete, Focus Shield and more)
> • Private by default: no account, no cloud, nothing leaves your PC
>
> Made by PixoDesigns.
>
> **Keywords:** desktop widgets, widgets, desktop, wallpaper, productivity, focus timer, to-do, customization

**Screenshots:** use the files in `screenshots/` from the complete package (1440×900 at 2×, which meets the Store minimum). Add 3 or 4.

**Logos:** the Store reads them from the package, so there's nothing extra to upload.

**Notes for certification (paste into "Submission options › Notes for certification"):**
> widggy is a desktop widget app built with Tauri (WebView2). It needs:
> - **runFullTrust:** it is a desktop app that places small widget windows on the Windows desktop.
> - **unvirtualizedResources:** the app's wallpaper feature changes the user's real Windows wallpaper (SystemParametersInfo with SPI_SETDESKWALLPAPER, and the WallpaperStyle value under HKCU\Control Panel\Desktop). Those writes must reach Windows rather than the app's private store, or the feature cannot work.
> - **Webcam / microphone:** used only by optional widgets, only after the user presses Start, processed on the device and never stored or sent.
>
> To test: open widggy → Discover → any template → Add to desktop. Desktop Studio → Wallpaper → pick a built-in wallpaper → Apply to Windows.

Then press **Submit for certification**.

## Step 6. After approval

- Point the landing page's Download buttons to your Store page, `https://apps.microsoft.com/detail/<your product ID>`. Send me the link and I'll update the page.
- Remove the "More info, then Run anyway" install step from the page; Store installs don't need it.
- For updates: change the version (for example 0.9.1.0), run `make-msix.ps1` again, and upload the new `.msix` in a new submission.

## If certification asks questions

- **About unvirtualizedResources:** point them to the note above. The wallpaper feature can't work without it. If they still refuse, tell me: I can make a build where the wallpaper changer opens Windows' own wallpaper settings instead.
- **"App doesn't start" on a test PC:** widggy needs the WebView2 runtime, which is built into Windows 11 and current Windows 10.
