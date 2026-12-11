# YouTube 2026 Surface Spec & Clean-Room Parity Matrix

Measured `2026-12-11` against live YouTube Desktop/Watch/Search and the classic 11-surface preview layout.

## 1. Official 2026 Upload Validation Rules
- **File size**:
  - `<= 2 MB`: Pass for both Desktop Studio and Mobile App uploads.
  - `> 2 MB` and `<= 50 MB`: Pass for Desktop Studio 4K uploads (non-blocking mobile note + 1-click `<2 MB` JPG export helper).
  - `> 50 MB`: Hard warning (exceeds YouTube Studio limit).
- **Resolution & Ratio**:
  - Minimum width: `640px` (`720px` for vertical Shorts).
  - Recommended: `1920x1080` or `3840x2160` (`16:9`, ratio `1.78:1`) for video; `2160x3840` (`9:16`) for Shorts.

## 2. Live 2026 YouTube Design Tokens
- **Dark Mode**: Canvas `#0F0F0F`, Elevated/Chips `#272727`, Primary Text `#F1F1F1`, Secondary Text `#AAAAAA`, Borders `rgba(255,255,255,0.12)`.
- **Light Mode**: Canvas `#FFFFFF`, Elevated/Chips `#F2F2F2`, Primary Text `#0F0F0F`, Secondary Text `#606060`, Borders `rgba(0,0,0,0.10)`.
- **Typography**: `Roboto, Arial, sans-serif` (Home title `500 16px/22px`, Search title `400 18px/26px`, Sidebar/Mobile title `500 14px/20px`, TV title `500 24-32px`).
- **Geometry**: Desktop Home / Search / Channel cards `12px` radius; Compact Sidebar / List `8px` radius; Mobile Full-Width edge-to-edge `0px` radius; Duration badge `rgba(0,0,0,0.68-0.80)`, `4px` radius, `12px` medium white text, bottom-right `8px` inset (`4px` compact).

## 3. All Supported Preview Surfaces (11 Classic + 7 Modern Upgrades)
1. **Desktop Home Feed** (full YouTube header, search pill, category chips, mini rail, 3-col grid with real niche or custom competitor cards + Shuffle).
2. **iPhone Frame (Mobile Home `375x211` + Mobile Column `160x90` + 240x135 & 130x73 micro-checks)**.
3. **Desktop Search** (`440-500px` wide card, `24px` avatar, verified badge, snippet, `New`/`4K`/`CC` chips).
4. **Watch Sidebar / Up Next (`168x94`)** alongside simulated video player.
5. **All 11 Classic Surfaces (Single Scroll)**: Home Large (`360x202`), Home Small (`240x135`), Sidebar (`168x94`), Channel Large (`424x238`, 1-line title clamp), Channel Small (`210x118`), History (`246x138` + snippet), Watch Later Large (`312x176`), Watch Later List (`160x90`), Mobile Full Width (`375x211`), Mobile Column (`160x90`), Apple TV Home (`512x288`), plus full-resolution Original Image Lightbox.
6. **YouTube Shorts (9:16 Mobile Player + Home Shorts Shelf + Shorts Safe-Zone Overlay)**.
7. **Living Room TV (10-Foot Dark Shelf)**.
8. **A/B/C/D Test & Compare Grid + Draggable Wipe Curtain Slider**.
