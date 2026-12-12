<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/vibe-package-logo-on-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="assets/brand/vibe-package-logo-on-light.svg" />
    <img alt="Vibe Package" src="assets/brand/vibe-package-logo-on-dark.svg" width="440" />
  </picture>
</p>

<p align="center">
  <strong>Free, open-source YouTube thumbnail & packaging studio for any AI subscription.</strong><br />
  Preview the title and thumbnail together. Compare four designs, pick one without seeing scores and mark the changes you want.
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-0F583D.svg" /></a>
  <a href="https://github.com/paytonbilodeau/vibe-package/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/paytonbilodeau/vibe-package/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="https://claude.ai/artifact/98WuK2yd9jo1yGYh1XohER"><img alt="Open Live in Claude" src="https://img.shields.io/badge/Claude%20Artifact-Open%20Vibe%20Package-3F7F5E.svg" /></a>
  <a href="https://github.com/paytonbilodeau/vibe-edit"><img alt="Companion: Vibe Edit" src="https://img.shields.io/badge/Companion-Vibe%20Edit-1D4E3A.svg" /></a>
  <a href="https://github.com/paytonbilodeau/vibe-feedback"><img alt="Companion: Vibe Feedback" src="https://img.shields.io/badge/Companion-Vibe%20Feedback-1D4E3A.svg" /></a>
  <a href="https://vibeeditors.com"><img alt="Vibe Editors" src="https://img.shields.io/badge/Community-Vibe%20Editors-252525.svg" /></a>
</p>

---

## Set this up for my AI

```text
Set up https://github.com/paytonbilodeau/vibe-package for my AI. Open the offline app or build the local Studio on loopback. Try the three sample thumbnails, make a blind pick and open the selected design in the phone preview. Exit the sample and verify the original session is intact. Ask before changing my AI client settings.
```

[Open in Claude](https://claude.ai/artifact/98WuK2yd9jo1yGYh1XohER) or use the [offline HTML](artifacts/vibe-package/index.html). The sample runs separately from your own work.

![A title and three thumbnails in the Vibe Package comparison workspace](assets/studio.png)

Or run locally in three commands:

```bash
git clone https://github.com/paytonbilodeau/vibe-package.git
cd vibe-package
npm install && npm run build && npm start
```

Open `http://127.0.0.1:4174`, or run 100% offline with zero install by double-clicking [`artifacts/vibe-package/index.html`](artifacts/vibe-package/index.html).

---

## Check a real package

Add a title and one to four images. **Blind pick** shuffles the designs and hides labels and grades until you choose. Use **Details** to check dimensions, then preview the choice at phone size. The score is a rubric. Use an audience experiment to measure performance.

### Tab 1: YouTube preview simulations
Drop up to **4 thumbnail variants (`A / B / C / D`)**, paste straight from your clipboard (`Cmd+V`), or click **Try Sample** to test immediately with zero files:
- **8 Authentic YouTube Surfaces**:
  1. **Desktop Home Feed**: Real 2026 YouTube top bar, search pill, category chips, mini left rail, `12px` cards, hover Watch Later / Queue icons, and curated niche or **custom-dropped real competitor thumbnails** with **Shuffle Position**.
  2. **iPhone (Mobile Frame)**: Realistic iPhone hardware frame with edge-to-edge Mobile Home (`375x211`), Mobile Up Next Column (`160x90`), plus exact `240x135` and `130x73` micro-glance cards.
  3. **Desktop Search Results**: Authentic `440-500px` horizontal cards with `24px` avatar, verified badge, snippet, and `New / 4K / CC` tags.
  4. **Watch Sidebar (Up Next)**: Compact `168x94` `8px`-rounded recommendation rail beside a simulated player.
  5. **All 11 Classic Surfaces (ThumbsUp View)**: Every classic preview size in one scrollable reference sheet (Home Large, Home Small, Sidebar, Channel Large 1-line clamp, Channel Small, History, Watch Later Large/List, Mobile Full Width, Mobile Column, Apple TV `512x288`, plus full-resolution Original Image Lightbox).
  6. **YouTube Shorts**: 9:16 mobile Shorts player and Home Shorts shelf with right-rail and caption safe-zone overlay.
  7. **Living Room TV (10-Foot View)**: Dark couch-distance shelf where 40%+ of YouTube watch time now lives.
  8. **A/B/C/D Compare + Wipe Curtain**: Side-by-side YouTube feed leaderboard with live scores and a draggable before/after Wipe Slider.
- **6 Visual Diagnostic Lenses**: `Normal`, `Squint Blur`, `Grayscale Luminance`, `Saturation Saliency Map` (live canvas thermal heatmap showing where the eye lands first), `YouTube Dead Zones` (timestamp pill, hover icons, progress bar, safe margins), and `Rule of Thirds`, plus a **1.5s Glance Flash Test**.
- **File checks** cover the [50 MB video thumbnail limit](https://support.google.com/youtube/answer/72431), minimum dimensions and framing. Under Details, save a smaller JPEG for sharing.

### Tab 2: Expert Score Calculator & Video Context Alignment
Give the calculator real context so it critiques both **visual design** and **packaging-to-content truth**:
- **Video Context Bridge (Works With Any AI)**: Paste a 2-sentence summary of what your video actually delivers, OR click **Copy AI Context Prompt** -> feed it to Claude/ChatGPT/Gemini with your script -> click **Paste / Import AI Brief** to auto-fill everything in 1 click.
- **Live Promise-vs-Content Audit**: Flags mismatched promises (Ed Lawrence's *Chocolate vs. Rice Cake*), spots **untapped concrete numbers/proof** inside your video summary missing from your title, and runs **Click Principles** checks (**Clause 1: No Outright Lies** + **Clause 2: Anti-Timidity**).
- **100-Point Multi-Expert Rubric**:
  - **BENS + IS Scoreboard**: Big, Easy, New, Safe + Identity & Stakes.
  - **Faraday Interest Multiplier**: `Familiarity x Novelty x Concreteness`.
  - **Live Pixel Telemetry**: Grayscale contrast dynamic range, clutter edge density, bottom-right timestamp dead-zone risk, dark (`#0F0F0F`) & light (`#FFFFFF`) feed separation, and loudest-color quadrant.
  - **2026 Truncation Simulator** across 7 surfaces + **Stage-Matched A/B Test Advisor** (Small / Growing / Established: never test title and thumbnail at the same time!).

### Tab 3: Circle-to-Feedback & AI Auto-Apply
- Draw **Circles (`C`)**, **Arrows (`A`)**, **Boxes (`B`)**, **Pins (`M`)**, or **Freehand (`P`)** right on your thumbnail while toggling any diagnostic lens.
- **Hold `V` Voice Dictation** (`window.claude.use("dictation")` in Claude + Web Speech API in Chrome) + 8 one-click expert critique chips + Bike Method permanent packaging rules.
- **Export Composite Annotated PNG** with numbered callouts baked in so multimodal AIs literally see every circled fix.
- **1-Click Auto-Apply Brief** tailored for **Claude / Vibe Package Skill**, **Any AI Chat**, **Image Generator Prompt Patch**, or **Designer Zero-Guess Brief**, OR let your local AI pull notes automatically over MCP and stream revised `v2` thumbnails straight back into the browser over SSE.

### Tab 4: Ideate Forge (Creator Toolkit Packaging Lab)
- Fill **Anchor / Bet / Tension** before filming to generate **8 live BENS-scored title archetypes** with 1-click **Test in Feed ->**.
- **3-Concept Thumbnail Blueprints** (1 Safe + 2 Experimental across Rule of Thirds, A/B Split, and Symmetrical Hero Object) + **First-15-Second Opening Contract** checker.

---

## Standalone Claude Artifact & Offline Single-File App

Run **Vibe Package** directly inside **Claude Web**, **Claude Desktop ("Install as App")**, or offline in any browser with zero local setup:
- **Live Public Claude Artifact**: **[https://claude.ai/artifact/98WuK2yd9jo1yGYh1XohER](https://claude.ai/artifact/98WuK2yd9jo1yGYh1XohER)** (listed on [Payton's public Claude profile](https://claude.ai/u/paytonbilodeau))
- **React Artifact Source**: [`artifacts/vibe-package/VibePackage.jsx`](artifacts/vibe-package/VibePackage.jsx)
- **Zero-CDN Offline HTML Bundle**: [`artifacts/vibe-package/index.html`](artifacts/vibe-package/index.html)
- **Publish & Desktop App Guide**: [`artifacts/vibe-package/EXPLORE-PUBLISH-GUIDE.md`](artifacts/vibe-package/EXPLORE-PUBLISH-GUIDE.md)

---

## 4 Portable Cross-AI Skills & 9-Tool MCP Server

Drop any skill in [`skills/`](skills/) straight into Claude Code, Codex, Antigravity, Cursor, OpenCode, or Grok Build:
- [`skills/vibe-package/SKILL.md`](skills/vibe-package/SKILL.md): Interactive studio launcher, Claude Artifact workflow, and MCP auto-apply revision loop.
- [`skills/vibe-package-audit/SKILL.md`](skills/vibe-package-audit/SKILL.md): Multi-expert 100-point packaging critique rubric.
- [`skills/vibe-package-ideate/SKILL.md`](skills/vibe-package-ideate/SKILL.md): Package-first Anchor/Bet/Tension + BENS title & 3-concept thumbnail ideation.
- [`skills/vibe-package-radar/SKILL.md`](skills/vibe-package-radar/SKILL.md): Weekly packaging intelligence refresh.

Full setup and MCP tool table: [`docs/MCP-AND-SKILL-SETUP.md`](docs/MCP-AND-SKILL-SETUP.md).

---

## Architecture

```text
vibe-package/
├── artifacts/vibe-package/       # Single-source React Claude Artifact (.jsx) + zero-CDN offline index.html + publish guide
├── apps/web-build/               # Vite + Tailwind v4 + singlefile compiler for artifacts/vibe-package/index.html
├── packages/
│   ├── shared/                   # Shared TypeScript types + 100-point BENS+IS & multi-expert scoring engine
│   ├── server/                   # Local Hono HTTP + SSE live-sync studio server, asset store & CLI (port 4174)
│   └── mcp/                      # 9-tool MCP server connecting Claude, Codex, Antigravity, Cursor & Grok Build
├── skills/                       # 4 portable cross-AI packaging skills (vibe-package, audit, ideate, radar)
├── docs/                         # Multi-expert playbook, living weekly radar, 2026 YouTube spec & MCP setup
├── assets/brand/                 # Dark/light vector logos and app icon
└── scripts/                      # Privacy guard, artifact regression guard & live E2E smoke test
```

---

## Weekly Packaging Radar, License & Community

- **Living Expert Research**: [`docs/PACKAGING-RADAR.md`](docs/PACKAGING-RADAR.md) tracks real YouTube platform changes and verified public insights from top packaging practitioners every week.
- **Full Research Playbook**: [`docs/PACKAGING-PLAYBOOK.md`](docs/PACKAGING-PLAYBOOK.md) documents every credited framework encoded in the Score Calculator.
- **License**: MIT License ([`LICENSE`](LICENSE)).
- **Part of the Vibe Editors Open Ecosystem**: Pair **Vibe Package** with **[Vibe Edit](https://github.com/paytonbilodeau/vibe-edit)** (free open-source local AI video editor) and **[Vibe Feedback](https://github.com/paytonbilodeau/vibe-feedback)** ([Claude Artifact](https://claude.ai/artifact/Lz9Db9n4xAwXoZ7UF7V39a), browser-local video review and AI skill loop), or join **[vibeeditors.com](https://vibeeditors.com)** for full AI video editing workflows, private motion styles, and community training.
