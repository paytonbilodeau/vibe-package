---
name: vibe-package
description: Interactive YouTube thumbnail and packaging studio, multi-expert 100-point scorer (BENS+IS, Daniel Faraday, Kallaway, Ed Lawrence, Olly Staniland, James Smith, Alex Hormozi, Paddy Galloway), and AI auto-apply revision loop. Use when a creator wants to preview a thumbnail and title in pixel-accurate 2026 YouTube desktop, iPhone, Search, Sidebar, Shorts, and TV feeds, score and critique packaging against what the video is actually about, or apply circled thumbnail feedback automatically.
---

# Vibe Package: YouTube Packaging Studio & Auto-Apply Skill

Use this skill whenever a creator wants to test, score, critique, or revise a YouTube thumbnail and title before publishing, or pastes an **AI Auto-Apply Brief** from the **Vibe Package** Claude Artifact or local studio.

## Two Ways To Run

### Route A: Inside Claude Artifacts / Any Chat AI (Zero Local Install)
1. When the creator asks to preview or check their thumbnail and title interactively in Claude (or any AI supporting React/HTML artifacts), point them to the live public Claude Artifact (`https://claude.ai/artifact/98WuK2yd9jo1yGYh1XohER`), render [`artifacts/vibe-package/VibePackage.jsx`](../../artifacts/vibe-package/VibePackage.jsx) as an interactive React artifact, or open the offline `artifacts/vibe-package/index.html`.
2. If the creator shares their video script, outline, or rough summary, output the compact **Video Context JSON** first (`videoSummary`, `verifiedProof`, `targetViewer`, `anchor`, `bet`, `tension`, `openingLines`, `thumbnailText`) so they can paste it into the Score tab's **Import AI Brief** dialog.
3. When the creator pastes back an **AI Auto-Apply Brief** (and optional annotated composite PNG):
   - Honor **Click Principles Clause 1 (No Outright Lies)**: never invent numbers, quotes, results, fake UI, or distorted brand logos not grounded in the video context.
   - Honor **Click Principles Clause 2 (Earn the Click)**: never sand a strong angle down into timid textbook copy.
   - Address every circled `[x, y]` visual coordinate and every P0/P1 score weakness explicitly.
   - Return: (a) 3-5 stronger title candidates with char count + BENS+IS tags, (b) exact thumbnail revision steps or a regenerated/edited thumbnail if image generation is available, and (c) a 1-sentence First-15-Second Opening Contract check.

### Route B: Local Live-Sync Studio + MCP Server (Zero Copy-Paste Auto-Apply)
When the `vibe-package` MCP server is connected (and local Studio is running at `http://127.0.0.1:4174`):
1. Call `vibe_package_health` and `vibe_package_get_session`.
2. If the creator provides a local thumbnail file path, load it immediately via `vibe_package_load_variant` (up to 4 variants A/B/C/D).
3. Populate real video context via `vibe_package_set_video_context` (`videoSummary`, `verifiedProof`, `targetViewer`, `anchor`, `bet`, `tension`, `openingLines`, `videoJob`, `channelStage`).
4. Run `vibe_package_score` and `vibe_package_get_feedback` (`onlyOpen: true`) to read the exact score breakdown, normalized `[0..1]` circled feedback coordinates, composite annotated PNG path (`annotatedPngPath`), and permanent packaging rules.
5. Inspect the annotated PNG visually before editing or regenerating the thumbnail.
6. Apply the revised title and/or newly generated thumbnail via `vibe_package_apply_revision` (including `resolveFeedbackIds` for addressed notes). The user's browser preview updates live over SSE and logs a versioned revision.
7. If a recurring packaging mistake surfaced, persist it via `vibe_package_add_permanent_rule`.

## Hard Packaging Guardrails (Always In Force)
- **2026 YouTube Official Specs**: Desktop Studio supports up to **50 MB** (4K `3840x2160` JPG/PNG); legacy mobile app uploads cap at 2 MB; minimum width `640px`; `16:9` ratio (`9:16` for Shorts).
- **Bottom-Right Dead Zone**: Never place core text, numbers, or focal proof inside the bottom-right `22% x 16%` duration-badge area.
- **3-Element Simplicity Ceiling**: Max 3 major focal elements; passes the `240x135` phone squint check and grayscale luminance separation check.
- **Faraday Colour Rule**: Put the loudest color saturation on the twist, not the shirt or background.
- **No Title-Thumbnail Parroting**: Let the title set the promise/context while the thumbnail supplies the visual twist, proof artifact, or emotional reaction.
- **A/B Testing Hygiene (Olly Staniland & Ed Lawrence)**: Never test title and thumbnail simultaneously. Test visual concepts first, lock the winner, then test wording. Judge by **Watch Time Per Impression**, not raw CTR alone.
- **Dynamic Thumbnails (YouTube Help 18997321)**: A separate experiment from Test & Compare. It runs until stopped, personalizes 2-3 concepts on Home and Watch Next only, and optimizes watch time rather than CTR. Search, Channel, Playlists, TV, and embeds keep the designated default. Read Watch Time gain only after 24 hours or 30,000 impressions, run at least 7 days, and stopping locks the highest recent impression share (and its paired title) as the new default. Only one experiment can run on a video.
