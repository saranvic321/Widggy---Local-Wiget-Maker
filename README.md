<p align="center">
  <img src="src-tauri/icons/128x128@2x.png" width="96" alt="widggy logo">
</p>

<h1 align="center">widggy</h1>

<p align="center"><b>Desktop widgets for Windows 10 and 11. Build them without code, pin them next to your icons.</b><br>
Local-first: no account, no cloud, no tracking.</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-1E5EFF"></a>
  <img alt="Windows 10 and 11" src="https://img.shields.io/badge/Windows-10%20%7C%2011-1E5EFF">
  <img alt="Version 0.9.0" src="https://img.shields.io/badge/version-0.9.0-1E5EFF">
  <img alt="Built with Tauri 2" src="https://img.shields.io/badge/built%20with-Tauri%202-1E5EFF">
</p>

<p align="center">
  <img src="docs/desktop-studio.jpg" alt="widggy Desktop Studio, showing widgets placed on a map of the monitor" width="860">
</p>

## What it does
- **Real desktop widgets.** Widgets sit on your actual desktop: behind your apps, on top of them, or inside the wallpaper.
- **They stay put.** Win+D and Explorer restarts don't hide them. In full-screen games, they step aside.
- **Visual studio, no code.** Start from 40+ templates or a blank canvas. Change layout, colours, data and interactions.
- **Desktop Studio.** A map of your real monitor: move a widget here and it moves there.
- **Any size.** Drag a corner and the layout adapts, or snap to small, medium and large.
- **Share as one file.** Export any widget as a `.widggy.json` file. Imports show every permission first.
- **Bloop.** A mascot and a Fun Pack of six widgets that get you to blink, stretch, drink water and finish things.

<p>
  <img src="docs/focus-timer.png" width="170" alt="Focus timer widget">
  <img src="docs/mood-forecast.png" width="340" alt="Mood forecast widget">
  <img src="docs/desk-plant.png" width="170" alt="Desk plant widget">
  <img src="docs/breathing-orb.png" width="170" alt="Breathing orb widget">
</p>

## Get widggy
- **Microsoft Store:** coming soon (signed by Microsoft, updates automatically)
- **GitHub Releases:** installers from the [Releases](../../releases) page ([what's new](CHANGELOG.md))
- **Build it yourself:** see below

## Build it yourself
You need Windows, Node.js, the Microsoft C++ Build Tools and Rust. [BUILD-ON-WINDOWS.md](BUILD-ON-WINDOWS.md) walks through the one-time setup.

```powershell
git clone https://github.com/saranvic321/Widggy---Local-Wiget-Maker.git
cd Widggy---Local-Wiget-Maker
npm install
npm run dev     # run the app
npm run build   # make the installers
```

Just want to look at the studio? Run `npm run build:ui`, then double-click **Start widggy.bat**. Desktop features need the real app.

## How it's built
| Path | What it is |
|---|---|
| `studio/` | The studio UI: plain HTML, CSS and JavaScript, no framework |
| `scripts/build-ui.mjs` | Joins `studio/` into `dist/index.html` |
| `src-tauri/` | Native Windows code in Rust (Tauri 2): desktop placement, Win+D and full-screen handling, wallpaper, tray, launch at sign-in |
| `fun-pack/`, `hero-pack/` | Ready-made widget packs to import |
| `msix/`, `make-msix.ps1` | Microsoft Store packaging ([STORE-SUBMISSION.md](STORE-SUBMISSION.md)) |
| `.github/workflows/` | Builds the Windows installers on GitHub |

## Privacy
widggy makes no network requests of its own. Online widgets, such as weather and crypto prices, connect only after you turn on online data. Camera and mic widgets work on your PC, only after you press Start. See [SECURITY.md](SECURITY.md).

## Contributing
Bug reports, widgets and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).

## License
widggy is open source under the [MIT License](LICENSE). You can use, change and share the code, including in commercial projects, as long as you keep the copyright notice.

The widggy name, logo, icons and the Bloop character are not covered by the license. See [TRADEMARKS.md](TRADEMARKS.md).
Third-party credits are in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

---
## Made by
- **Saran S**, designer and maintainer · [LinkedIn](https://www.linkedin.com/in/sarandesigner/)
- **PixoDesigns** · [Website](https://pixodesigns.in) · [LinkedIn](https://www.linkedin.com/company/106383698/)

Questions, ideas or collaborations? Message on LinkedIn or email saranmd77@gmail.com.
