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

Download the [offline HTML](artifacts/vibe-package/index.html) and open it in a browser for the version shown below. The [Claude artifact](https://claude.ai/artifact/98WuK2yd9jo1yGYh1XohER) updates separately. The sample runs separately from your own work.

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

### Preview

Use **A/B Compare** to see all four designs with the same title. Star a favorite or slide between two versions. Open **Feed settings** to change the niche, shuffle the examples or switch YouTube themes. Feed layouts, view counts and recommendations are simulations.

Try Home, iPhone, Search, Sidebar, Shorts or TV. **All preview sizes** puts 11 layouts together. The six lenses include squint blur, grayscale, saturation, interface overlays and a thirds grid. The saturation map highlights color intensity. Use the **Glance test** to see what you remember.

**Details** shows dimensions, framing, and file size against the [YouTube thumbnail requirements](https://support.google.com/youtube/answer/72431). For large images it can also save a smaller JPEG.

### Score

Check the title and image together. **What to try first** shows up to three changes. Choose **Add note** to send a suggestion to that thumbnail’s review.

Open **Video context** to enter a summary, proof and intended viewer. **Copy AI Context Prompt** and **Paste AI brief** let an assistant fill those fields from your script. Expand the checks for title signals, pixel measurements, claim verification, truncation and A/B testing. Check factual claims against the video yourself.

### Feedback

Draw a circle (`C`), arrow (`A`), box (`B`), pin (`M`) or freehand line (`P`). Type the change or hold `V` for supported dictation. Drafts stay with their thumbnail while switching variants. **Suggested notes** are editable before adding.

**Export Annotated PNG** numbers open notes on the original image. **Copy brief** includes the corresponding instructions for your AI or designer. If copying is blocked, select the text in the dialog.

**Export JSON** saves the review for all variants, including your title, context, added notes, favorites and channel rules. Keep the originals. Image pixels, avatar, filenames and unfinished drafts stay out of the review. Read the file before sharing because it includes your written context.

To restore, load the same original files and choose **Feedback → Import**. Supported browsers match the content even when the upload order changes. Studio assets, older reviews and browsers without Web Crypto require the same session IDs. If two originals are identical, check the proposed slot matches before restoring. Missing images stop the import. Confirm before replacing the review.

### Ideas

Start with a topic, benefit and question. Try one of eight title drafts with **Preview title**. Check its promise against the first 15 seconds of the video, then compare the three thumbnail concepts.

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
