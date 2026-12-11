[中文](README.md) | **English**


> 中文版：[README.md](README.md)

# H5 Dynamic Wallpapers

A collection of dynamic wallpapers built with plain HTML/Canvas. **Each wallpaper is a single `.html` file** — every asset (fonts, shapes, animation logic) is inlined, nothing is fetched from the network and no library is required. Copy it anywhere and it just runs.

Wallpaper Engine can load these as a "web" wallpaper, with no extra runtime needed.

## How to use

### Wallpaper Engine (recommended)

1. Open Wallpaper Engine → **Create Wallpaper**, or **Open Wallpaper Editor** at the bottom-left
2. Choose the **Web** type
3. Pick `argon-gemini/index.html` from this repo
4. Save, then select it in your local wallpaper library

> Alternative: in the main window → **Wallpapers** → right-click an empty area → **Import** → choose `index.html`. Menu wording varies slightly between versions.

### Preview in a browser

Double-click `index.html` and press `F11` for fullscreen; it also works as a screensaver on a second monitor.

### Notes

- Higher refresh rates cost more GPU; on a laptop, run on AC power
- The first load preloads all inlined assets, so a 6–7 MB file is normal
- A Chromium-based engine is recommended (Chrome / Edge / the CEF inside Wallpaper Engine)

## Contents

| Folder | Work | Spec | Size |
|---|---|---|---|
| `argon-gemini/` | PROJECT ARGON // GEMINI — Constructivist infinite loop | 2560×1440 / 60 fps / infinite loop | 6.8 MB |
| `gemini-neon/` | GEMINI NEON · 200 BPM Constructivist wallpaper (vacuum-tube blueprint + neon light streak) | 1920×1080 / 60 fps / 19.2 s seamless loop | 6.5 MB |
| `pisces-deepseek/` | Pisces · DeepSeek V4 wallpaper | single file / pure Canvas | 4.1 MB |
| `carbon-c06/` | PROJECT CARBON · C06 allotrope dual state | single file / pure Canvas | 6.9 MB |
| `hydrogen-h01/` | PROJECT HYDROGEN H01 · isotope dual state | single file / pure Canvas | 3.8 MB |
| `agy-gemini/` | PROJECT AGY // GEMINI · Anti-gravity Engineer (orbital mirror balcony, 4K) | 3840×2160 / 60 fps / floating parallax 3D | 46 MB |
| `wentian-qwen/` | PROJECT QWEN · Wentian — Indigo Starnight · Jade Armillary (with a 24-solar-term clock) | 3840×2160 / 48 fps / seamless loop | 41 MB |
| `huixing-qwen/` | PROJECT QWEN · Huixing — Indigo Starnight · Folded-Star Scroll (mirror pair with *Wentian*) | 3840×2160 / 48 fps / seamless loop | 22 MB |
| `opus-claude/` | OPUS · Scriptorium (Before the First Word) | adaptive / Canvas per-frame / with BGM | 9.3 MB |

> `agy-gemini/` is a complete Wallpaper Engine project (it ships `project.json`, `preview.jpg`, BGM and a HUD layer). Use WE's **Open registered project**, or simply add the folder.

Each folder holds one `index.html` plus that work's own `README.md` describing the composition and asset sources.

## License

Code and artwork are released under **CC BY-NC 4.0** (Attribution–NonCommercial). Full text: [LICENSE](LICENSE).

- You may: download, modify, build upon, and share non-commercially (with attribution and a link back)
- You may not: use it commercially in any way (ads, sponsored content, paid products, commercial performances, client work, etc.)

## Notes

- This repo contains only wallpapers I made myself; no commercial assets, font files or third-party works.
- The characters depicted are original fictional designs and are not affiliated with any rights holder.
