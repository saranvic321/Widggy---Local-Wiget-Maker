# Third-party notices

widggy uses the following open-source software, fonts and data services. Thank you to their authors.

## Software
| Project | Used for | License |
|---|---|---|
| [Tauri](https://tauri.app) and its plugins (`single-instance`, `opener`) | The Windows app shell | MIT or Apache 2.0 |
| [serde](https://serde.rs), serde_json | Reading and writing settings | MIT or Apache 2.0 |
| [base64](https://crates.io/crates/base64) | Encoding images | MIT or Apache 2.0 |
| [Google MediaPipe](https://ai.google.dev/edge/mediapipe) | On-device vision for the Fun Pack camera widgets. Downloaded once from cdn.jsdelivr.net and storage.googleapis.com, only when such a widget is used. | Apache 2.0 |

The full list of Rust dependencies and their licenses can be generated with `cargo about` or `cargo license` in `src-tauri/`.

## Fonts
| Font | License |
|---|---|
| [Nunito](https://fonts.google.com/specimen/Nunito), loaded from Google Fonts | SIL Open Font License 1.1 |

## Data services
These are used only by widgets that show online data, and only when you turn online data on.

| Service | Used for | Terms |
|---|---|---|
| [Open-Meteo](https://open-meteo.com) | Weather and city search | Data under CC BY 4.0. Credit: "Weather data by Open-Meteo.com" |
| [CoinGecko](https://www.coingecko.com) | Crypto prices | CoinGecko API terms. Credit: "Prices by CoinGecko" |

Credits for these services are shown in widggy under **Settings → About**.
