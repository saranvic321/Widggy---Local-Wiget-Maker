# Contributing to widggy

Thanks for helping. Bug reports, ideas, widgets and code are all welcome.

## Ways to help
- **Report a bug:** open an issue. Include your widggy version, your Windows version, what you did and what happened. A screenshot helps.
- **Suggest a feature:** open an issue and describe the problem it solves.
- **Share a widget:** export it as a `.widggy.json` file and open a pull request that adds it to a pack folder, or attach it to an issue.
- **Fix something:** comment on the issue first, so two people don't do the same work.

## Project layout
| Path | What it is |
|---|---|
| `studio/` | The studio UI source (HTML, CSS and JavaScript, no framework) |
| `scripts/build-ui.mjs` | Joins `studio/` into `dist/index.html` |
| `src-tauri/` | The Windows app: desktop placement, Win+D handling, wallpaper, tray |
| `fun-pack/`, `hero-pack/` | Ready-made widget packs |
| `msix/`, `make-msix.ps1` | Microsoft Store packaging |

## Run it locally
1. Do the one-time setup in [BUILD-ON-WINDOWS.md](BUILD-ON-WINDOWS.md) (Node.js, C++ Build Tools, Rust).
2. Run `npm install`.
3. Run `npm run dev` to start the app. It rebuilds the UI from `studio/` first.

To work on the UI alone, without Rust: run `npm run build:ui`, then open `dist/index.html` in Edge or Chrome, or double-click **Start widggy.bat**.

## Pull requests
- Keep each pull request to one change, and explain what it does and why.
- Edit files in `studio/`, not `dist/`. `dist/` is generated and not committed.
- Test the change in the real app (`npm run dev`) if it touches the desktop, tray or wallpaper.
- Respect the privacy promise: no analytics, no tracking, and no network requests unless the user turns on online data.
- Don't add the widggy name, logo or Bloop to new assets meant for reuse elsewhere. See [TRADEMARKS.md](TRADEMARKS.md).

## Licensing of contributions
widggy's code is under the MIT License. By sending a pull request, you agree that:
- your contribution is your own work, or you have the right to submit it, and
- you license it under the MIT License, like the rest of the project.

## Code of conduct
Please read the [Code of Conduct](CODE_OF_CONDUCT.md). Be kind.
