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

## Page or repo?

[Try the Claude page](https://claude.ai/artifact/98WuK2yd9jo1yGYh1XohER) or download [the offline HTML](artifacts/vibe-package/index.html) and double-click it. Choose **Try Sample** for a practice round. **Exit sample** brings back your own work.

| You want to | Page | Repo |
| --- | --- | --- |
| Compare images and titles without installing anything | Yes | |
| Review a 9:16 cover, draw notes or try a blind pick | Yes | Yes |
| Hand off [image notes](docs/vibe-note-format.md) | Export JSON | Export JSON or read live feedback with MCP |
| Have your AI load files and revise one image | | Yes |
| Keep a local workspace between sessions | | Yes |
| Build your own copy of the page | | Yes |

The page holds your work in the tab. Use **Feedback → Export JSON** before reloading and keep your images. The public page updates separately from this repo. The local Studio saves to `.vibe-package/` in the workspace. Vibe Package defaults to port 4174. Vibe Edit uses 4173.

## Five-minute setup prompt

Paste this into an AI with access to your computer.

```text
Set up Vibe Package from https://github.com/paytonbilodeau/vibe-package for me.
1. Check for Node 20.9 or later, install the repo dependencies and build it.
2. Preview setup-mcp for this AI and install-skills for just the core skill. Show me what would change. Wait for approval before writing to my AI settings or skills.
3. Start Studio, check the connection, and use Try Sample. Let me make a Blind pick, show it on the phone and Exit sample. Verify my original session is intact.
4. Wait for my title and images before starting a real comparison. Keep my originals and use no paid services.
```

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

Use **Home Feed**, **iPhone** or **More views**. **All 11 Views** puts 11 layouts together. The format menu defaults to **Auto**. Choose **Shorts** to add a 9:16 cover in a free slot, or **Long-form** for a 16:9 thumbnail. A cover shares the four available slots. Use **Dead Zones** to check the buttons and bottom caption. The six lenses include squint blur, grayscale, saturation, interface overlays and a thirds grid. The saturation map highlights color intensity. Use the **Glance test** to see what you remember.

**Details** shows dimensions, framing, and file size against the [YouTube thumbnail requirements](https://support.google.com/youtube/answer/72431). For large images it can also save a smaller JPEG.

### Score

Open **Score** to reveal scores without a blind pick. Without an image, only the title can be scored. A flat, cluttered or undersized image cannot earn a strong score. **What to try first** shows up to three changes. Choose **Add note** to send a suggestion to that thumbnail’s review.

Open **Video context** to enter a summary, proof and intended viewer. **Copy AI Context Prompt** and **Paste AI brief** let an assistant fill those fields from your script. Expand the checks for title signals, pixel measurements, claim verification, truncation and A/B testing. Check factual claims against the video yourself.

### Feedback

Draw a circle (`C`), arrow (`A`), box (`B`), pin (`M`) or freehand line (`P`). Type the change or hold `V` for supported dictation. Drafts stay with their thumbnail while switching variants. **Suggested notes** are editable before adding.

**Export Annotated PNG** numbers open notes on the original image. **Copy brief** includes the corresponding instructions for your AI or designer. If copying is blocked, select the text in the dialog.

**Export JSON** uses [vibe-note version 1](docs/vibe-note-format.md) and saves the review for all variants, including your title, context, added notes, favorites and channel rules. Keep the originals. Image pixels, avatar, filenames and unfinished drafts stay out of the review. Read the file before sharing because it includes your written context.

To restore, load the same original files and choose **Feedback → Import**. Supported browsers match the content even when the upload order changes. Older reviews without image hashes require the same session IDs. New reviews use SHA-256. If a host blocks downloads, copy the JSON or save the displayed image manually. If two originals are identical, check the proposed slot matches before restoring. Missing images stop the import. Confirm before replacing the review.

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

## Connect your AI

Start with the core skill. The other three are optional. Run the CLI from the repo after building.

```bash
node packages/server/dist/cli.js install-skills --dry-run
node packages/server/dist/cli.js setup-mcp --client codex --dry-run
node packages/server/dist/cli.js compare first.png second.png
```

Choose the client and skill folder in the [setup guide](docs/MCP-AND-SKILL-SETUP.md). Remove `--dry-run` when the paths are right. The comparison command starts Studio if needed. You can also run `vibe-package compare first.png second.png` when the command is on your path.


- [`skills/vibe-package/SKILL.md`](skills/vibe-package/SKILL.md): Interactive studio launcher, Claude Artifact workflow, and MCP auto-apply revision loop.
- [`skills/vibe-package-audit/SKILL.md`](skills/vibe-package-audit/SKILL.md): Multi-expert 100-point packaging critique rubric.
- [`skills/vibe-package-ideate/SKILL.md`](skills/vibe-package-ideate/SKILL.md): Package-first Anchor/Bet/Tension + BENS title & 3-concept thumbnail ideation.
- [`skills/vibe-package-radar/SKILL.md`](skills/vibe-package-radar/SKILL.md): Weekly packaging intelligence refresh.

Full setup and MCP tool table: [`docs/MCP-AND-SKILL-SETUP.md`](docs/MCP-AND-SKILL-SETUP.md).

---

## Architecture

```text
vibe-package/
├── artifacts/vibe-package/       # React source and review helpers + zero-CDN offline index.html + publish guide
├── apps/web-build/               # Vite + Tailwind v4 + singlefile compiler for artifacts/vibe-package/index.html
├── packages/
│   ├── shared/                   # Shared TypeScript types + 100-point BENS+IS & multi-expert scoring engine
│   ├── server/                   # Local Hono HTTP + SSE live-sync studio server, asset store & CLI (port 4174)
│   └── mcp/                      # 10-tool MCP server connecting Claude, Codex, Antigravity, Cursor & Grok Build
├── skills/                       # 4 portable cross-AI packaging skills (vibe-package, audit, ideate, radar)
├── docs/                         # Multi-expert playbook, living weekly radar, 2026 YouTube spec & MCP setup
├── assets/brand/                 # Dark/light vector logos and app icon
└── scripts/                      # Privacy guard, artifact regression guard & live E2E smoke test
```

---

## Weekly Packaging Radar, License & Community

- **Living Expert Research**: [`docs/PACKAGING-RADAR.md`](docs/PACKAGING-RADAR.md) tracks real YouTube platform changes and verified public insights from top packaging practitioners every week.
- **Full Research Playbook**: [`docs/PACKAGING-PLAYBOOK.md`](docs/PACKAGING-PLAYBOOK.md) explains how the score works.
- **License**: MIT License ([`LICENSE`](LICENSE)).
- **Part of the Vibe Editors Open Ecosystem**: Pair **Vibe Package** with **[Vibe Edit](https://github.com/paytonbilodeau/vibe-edit)** (free open-source local AI video editor) and **[Vibe Feedback](https://github.com/paytonbilodeau/vibe-feedback)** ([Claude Artifact](https://claude.ai/artifact/Lz9Db9n4xAwXoZ7UF7V39a), browser-local video review and AI skill loop), or join **[vibeeditors.com](https://vibeeditors.com)** for full AI video editing workflows, private motion styles, and community training.
