---
name: vibe-package-radar
description: Weekly YouTube packaging intelligence radar workflow. Reviews new public videos, articles, and platform spec updates from verified packaging experts and YouTube Help, updates docs/PACKAGING-RADAR.md, and stages rubric/artifact upgrades for human review before merging.
---

# Vibe Package Radar: Weekly Packaging Intelligence Refresh

Run this workflow weekly (or on demand) to keep **Vibe Package** current with real YouTube UI shifts, official upload specs, and verified packaging research.

## Permanent Expert Watchlist (Public Sources Only)
- **YouTube Official Help & Creator Insider**: Thumbnail file limits, Test & Compare metrics, Dynamic Thumbnails (Help 18997321), Home/Mobile/Shorts/TV UI changes.
- **Ed Lawrence (Film Booth)**: Buyer-first packaging, business YouTube positioning, expectation match.
- **Olly Staniland**: Packaging strategy, A/B isolation rules, transformation vs clever, conversion vs views.
- **Daniel Faraday (`@FaradayYouTube`)**: Attention engineering, Anchor/Bet/Tension, competitor differentiation, colour saliency.
- **Kallaway**: Thumbnail psychology, visual stun gun, desire/interest loops, testing cadence.
- **James Smith & Alex Hormozi**: BENS specificity, value-per-time framing, whole-truth proof.
- **Paddy Galloway, Aprilynne Alter, Jay Alto, Mario Joos**: Glance testing, curiosity gaps, format trends.

## Weekly Procedure
1. **Check Official YouTube Changes**: Verify current YouTube Help thumbnail specs (file limits, resolutions, aspect ratios, Test & Compare rules, Dynamic Thumbnails surfaces and stop behavior, UI corner radii/badges).
2. **Scan New Public Expert Content (Last 7-14 Days)**: Pull only genuine new, concrete, falsifiable insights (skip recycled filler and unverified viral myths).
3. **Distill Into `docs/PACKAGING-RADAR.md`**: Append a dated entry with source links, concrete observed changes, whether any scoring rule or YouTube preview surface needs updating, and explicit attribution.
4. **Stage for Review**: Never push silent breaking changes to live `main` or public Claude Artifacts without running `npm run build && npm test` (including `privacy_guard.py` and `verify_artifact.py`) and staging a clean PR / Artifact refresh brief for the maintainer.
