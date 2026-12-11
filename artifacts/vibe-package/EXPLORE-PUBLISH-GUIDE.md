# Vibe Package: Claude Artifact & Offline Single-File App Guide

- **React Source**: `VibePackage.jsx` (100% browser-local, zero external CDN requests; supports `window.claude.use("downloads")` with declined-save guards, `window.claude.use("dictation")` for Hold `V` voice notes, and automatic live sync when hosted by the local Vibe Package server).
- **Offline Single-File Bundle**: `index.html` (double-click to open offline in any modern browser, zero install required).
- **Artifact permissions to declare**: `downloads` and `dictation`.

## Step 1: Create the Artifact in Claude (`claude.ai`)

1. Open [claude.ai](https://claude.ai) and start a new chat.
2. Confirm **Artifacts** is enabled under Claude Settings -> Capabilities.
3. Paste this exact prompt followed by the full contents of `artifacts/vibe-package/VibePackage.jsx`:

```text
Render the exact React component below as a single React Artifact titled "Vibe Package". Preserve every tab, YouTube preview surface, diagnostic lens, BENS+IS score calculator, Video Context importer, circle-to-feedback canvas, Claude downloads/dictation hooks, and dark/light theme behavior without removing features or adding external CDN requests.
```

## Step 2: Publish to Your Claude Profile & Claude Explore

1. Click **Try Sample** inside the rendered Artifact to verify all 3 sample variants, 2026 YouTube feeds (Home, iPhone, Search, Sidebar, All 11 Views, Shorts, TV, A/B Compare), live Saturation Saliency lens, Score Calculator, Circle-to-Feedback, and Ideate Forge work cleanly.
2. Click **Publish** (top-right of the Artifact panel) -> **Publish & Copy Link** -> enable listing in **Claude Explore** (category: **Creative / Productivity**).
3. Recommended Explore blurb:
   > Preview YouTube thumbnails and titles in pixel-accurate 2026 Desktop, iPhone, Search, Sidebar, Shorts, and TV feeds alongside real niche competitors. Audit with Squint, Grayscale, Saturation Saliency, and Dead-Zone lenses, score with BENS+IS + multi-expert principles (aligned to your video summary), circle fixes right on the frame, and copy one structured Auto-Apply brief for Claude or any AI. Runs 100% locally in your browser.

## Step 3: Turn Into a Standalone Claude Desktop App

1. Open your published **Vibe Package** Artifact inside **Claude Desktop**.
2. Click **Install as App** in the Artifact header menu.
3. Keep it pinned beside **Vibe Edit** for instant pre-publish packaging QA.

## Step 4: Ship Updates to Your Public Link

When weekly packaging radar updates or new YouTube UI changes ship to GitHub:
1. Update the Artifact with the latest `artifacts/vibe-package/VibePackage.jsx` (or `index.html`).
2. Open the Artifact's **Share** menu and advance the public shared version to the newest revision.
3. Verify the public link in a private/signed-out browser window.
