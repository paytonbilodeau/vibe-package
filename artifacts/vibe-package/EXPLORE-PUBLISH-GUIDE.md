# Vibe Package: Claude Artifact & Offline Single-File App Guide

- **Live Public Claude Artifact**: [https://claude.ai/artifact/98WuK2yd9jo1yGYh1XohER](https://claude.ai/artifact/98WuK2yd9jo1yGYh1XohER) (also on [Payton's public Claude profile](https://claude.ai/u/paytonbilodeau))
- **React Source**: `VibePackage.jsx` with the review helpers and shared scorer (browser-local, zero external CDN requests; supports `window.claude.use("downloads")` with declined-save guards, `window.claude.use("dictation")` for Hold `V` voice notes, and automatic live sync when hosted by the local Vibe Package server).
- **Offline Single-File Bundle**: `index.html` (double-click to open offline in any modern browser, zero install required).
- **Artifact permissions to declare**: `downloads` and `dictation`.

## Step 1: Create the Artifact in Claude (`claude.ai`)

1. Open [claude.ai](https://claude.ai) and start a new chat.
2. Confirm **Artifacts** is enabled under Claude Settings -> Capabilities.
3. Run `npm install` and `npm run build` at the repo root. Use the entire built `artifacts/vibe-package/index.html` with this prompt. The JSX imports other files and cannot run by itself.

```text
Render this self-contained HTML as an interactive artifact titled "Vibe Package". Keep the scripts, styles, download and dictation hooks intact. Do not publish it.
```

## Step 2: Publish only if requested

1. Click **Try Sample** inside the rendered Artifact to verify all 3 sample variants, 2026 YouTube feeds (Home, iPhone, Search, Sidebar, All 11 Views, Shorts, TV, A/B Compare), live Saturation Saliency lens, Score Calculator, Circle-to-Feedback, and Ideas work cleanly.
2. Click **Publish** (top-right of the Artifact panel) -> **Publish & Copy Link** -> enable listing in **Claude Explore** (category: **Creative / Productivity**).
3. Recommended Claude profile description (155 chars, fits Claude's 160-char limit):
   > Test thumbnails & titles in 2026 YouTube feeds, run visual lenses, score packaging, and circle AI fixes. 100% local. github.com/paytonbilodeau/vibe-package

## Step 3: Turn Into a Standalone Claude Desktop App

1. Open your published **Vibe Package** Artifact inside **Claude Desktop**.
2. Click **Install as App** in the Artifact header menu.
3. Keep it pinned beside **Vibe Edit** for instant pre-publish packaging QA.

## Step 4: Ship Updates to Your Public Link

When weekly packaging radar updates or new YouTube UI changes ship to GitHub:
1. Update the Artifact with the rebuilt `artifacts/vibe-package/index.html`.
2. Open the Artifact's **Share** menu and advance the public shared version to the newest revision.
3. Verify the public link in a private/signed-out browser window.
