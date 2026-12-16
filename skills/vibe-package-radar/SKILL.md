---
name: vibe-package-radar
description: Weekly YouTube packaging intelligence radar workflow. Reviews new public videos, articles, and platform spec updates from verified packaging experts and YouTube Help, updates docs/PACKAGING-RADAR.md, and stages rubric/artifact upgrades for human review before merging.
---

# Vibe Package Radar: Weekly Packaging Intelligence Refresh

Run this workflow weekly (or on demand) to keep **Vibe Package** current with real YouTube UI shifts, official upload specs, and verified packaging research.

## Public sources

Check YouTube Help and official product announcements for upload limits, experiment rules, thumbnail display and mobile controls. Compare examples of different compositions, clear subject placement and title wording. Describe the method without naming creators or copying their assets.

## Weekly Procedure
1. **Check Official YouTube Changes**: Verify current YouTube Help thumbnail specs (file limits, resolutions, aspect ratios, Test & Compare rules, Dynamic Thumbnails surfaces and stop behavior, UI corner radii/badges).
2. **Scan New Public Expert Content (Last 7-14 Days)**: Pull only genuine new, concrete, falsifiable insights (skip recycled filler and unverified viral myths).
3. **Distill Into `docs/PACKAGING-RADAR.md`**: Append a dated entry with source links, concrete observed changes, whether any scoring rule or YouTube preview surface needs updating, and links to official documentation.
4. **Stage for Review**: Never push silent breaking changes to live `main` or public Claude Artifacts without running `npm run build && npm test` (including `privacy_guard.py` and `verify_artifact.py`) and staging a clean PR / Artifact refresh brief for the maintainer.
