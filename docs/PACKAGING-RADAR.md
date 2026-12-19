# Vibe Package: Living Weekly Packaging Intelligence Radar

Last verified sync: `2026-12-19`  
Maintained via weekly packaging research (`skills/vibe-package-radar/SKILL.md`).

This radar tracks real YouTube platform changes (upload limits, UI geometry, Test & Compare metrics) and high-signal public packaging lessons from verified practitioners so **Vibe Package**'s preview surfaces, scoring rubric, and skills stay current with the platform as it actually operates.

## Current Verified Platform Baseline (2026-12-11)

| Spec | Verified 2026 Value | Notes |
| --- | --- | --- |
| Desktop Studio Thumbnail Size Limit | **Up to 50 MB** | Supports lossless 4K (`3840x2160`) JPG/PNG uploads. Legacy tools still falsely block at 2 MB. |
| Mobile video thumbnails | **50 MB** | [YouTube Help](https://support.google.com/youtube/answer/72431) lists a separate 10 MB limit for mobile podcast thumbnails. |
| Minimum / Recommended Resolution | `640px` min / `1920x1080` or `3840x2160` | 16:9 standard video; 9:16 (`2160x3840`) Shorts cover. |
| Official A/B Test Winning Metric | **Watch Time Per Impression** (Watch Time Share) | Native YouTube Test & Compare (up to 3 titles, thumbnails, or pairs; desktop Studio; up to 14 days). Picks one winner for everyone. |
| Dynamic Thumbnails | Continuous personalization on **Home** and **Watch Next** only | [YouTube Help 18997321](https://support.google.com/youtube/answer/18997321?hl=en): 2-3 concepts plus optional paired titles, watch time rather than click rate, readable results after 24 hours or 30,000 impressions, run at least 7 days. Stopping locks the highest recent impression share, including its paired title, as the default. Search, Channel, Playlists, TV, and embeds keep that default. Cannot run at the same time as Test & Compare. Setup is under **Experiments** in desktop Studio. Creators can pause one option or lock a single thumbnail. |
| Live YouTube Surface Tokens | Dark `#0F0F0F` / Light `#FFFFFF` | `12px` card radius on Home/Search/Channel, `8px` on Sidebar/Compact, `rgba(0,0,0,0.6-0.8)` `4px` timestamp badge. |

## Weekly Log

### 2026-12-11 (Initial Baseline Synthesis)
- **YouTube Official Specs & Live DOM Measurement**: Verified 50 MB desktop thumbnail ceiling, live Search (`500x281` desktop cards, `18px/26px` title, `24px` avatar, `CC`/`New` chips), Watch Sidebar (`12px`/`8px` rounded thumbs, `14px/20px` title), and an 11-surface baseline.
- **Image checks**. Check the subject at phone size, keep it clear of the timestamp and use the saturation map to inspect competing colors.
- **Wording**. Compare specific results with generic titles. Keep the image fixed while changing the words.

- **Next Scheduled Review**: Weekly review via `skills/vibe-package-radar/SKILL.md` (checks YouTube Creator Insider/Help + expert watchlist; stages PR + Artifact update brief for maintainer review).

### 2026-12-12 (Weekly YouTube Outlier Study & Telemetry/Security Upgrade)
- **Official 2026 YouTube Platform Check**: Re-verified YouTube Help Center thumbnail specs (`3840x2160` 4K recommended, `640px` min width, `16:9` / `9:16` Shorts, JPG/PNG/WebP, **50 MB desktop and mobile video** limits) and **Test & Compare** (up to 3 titles, thumbnails, or pairs on desktop Studio; long-form only; up to 14 days; picks winner on **Watch Time Share** with *Winner / Performed Same / Inconclusive* outcomes). No breaking surface geometry shifts vs `docs/YOUTUBE-SURFACE-SPEC.md`.
- **Composition**. Make the main subject larger than supporting details. Try a moment just before the result. Compare different concepts before adjusting colors.
- **Evidence**. Check contrast at phone size and compare watch time alongside the audience mix.

- **Shipped Product Upgrades**: Added an automated **contrast ratio** (bright against dark parts of the image), **36-bin Color-Wheel Harmony (`complementary / triadic / analogous / monochrome`)**, and **Brightest Highlight Focus** pixel telemetry to both `@vibe-package/shared` and `VibePackage.jsx`, added a **`0.5s` Half-Second Pro** preset to the Glance Flash Test, updated the A/B Test Advisor with guidance on loyal-fan skew and concept variations, and hardened `packages/server` against localhost CSRF, invalid image magic bytes, malformed JSON, and SVG/HTML asset sniffing.

### 2026-12-12 (X, Open Source, and YouTube Help)
- **YouTube Help 18997321, confirmed the same day by [@TeamYouTube](https://x.com/TeamYouTube/status/2131528129332076701)**: Dynamic Thumbnails are a separate experiment from Test & Compare. They run until the creator stops them, serve different concepts to different viewers on Home and Watch Next only, and optimize watch time rather than click rate. Studio needs 24 hours or 30,000 impressions before Watch Time gain is readable, and YouTube recommends at least 7 days. Stopping locks the option with the highest recent impression share, title included, as the default everywhere else. Only one experiment can run on a video. Encoded in the stage advisor and on the Compare surface.

### 2026-12-19 (Weekly YouTube Outlier Study, TV 50% Peek & Server Hardening)
- **Official 2026 YouTube Help Verification (`72431`, `13861714`, `18997321`)**: Confirmed no upload-spec changes (`50 MB` desktop and mobile video thumbnails, `10 MB` mobile podcast, `3840x2160` video / `2160x3840` Shorts, `640px` min dimension). Verified `13861714` Studio **Experiments -> A/B testing** details: supports Title only, Thumbnail only, or Title and thumbnail (up to 3 options, Watch Time Share winner), may hold a small default-only control slice excluded from test metrics, and automatically stops if a title or thumbnail is edited manually mid-run.
- **TV Below-the-Fold 50% Peek & Larger 2026 Watch Sidebar**: Verified on real YouTube TV and Desktop Watch UI captures (`https://www.youtube.com/watch?v=KE4zqD0ONDI`, 4.73x outlier, 936K views) that TV Home and Suggested below-the-fold rows reveal only the top ~50% of thumbnails with no title until the viewer presses Down, and Desktop Watch Next thumbnails enlarged relative to tighter titles. Reinforced by recent packaging breakdowns (`https://www.youtube.com/watch?v=OZJ_3-OqcCo`, 9.68x outlier; `https://www.youtube.com/watch?v=6L0DA-4LGxI`, 98.85x outlier; `https://www.youtube.com/watch?v=5IJQOe17e_0`) emphasizing negative space, single-variable A/B testing to learn rather than rescue weak concepts, and skipping redundant follow-up tests when a video already outperforms.
- **Shipped Product & Security Upgrades**: Added the authentic **TV 50% Below-the-Fold Peek Shelf** and `TV 50% PEEK` Dead Zones cutoff line in Living Room TV preview, measured `topHalfWeight` pixel telemetry with bottom-heavy TV alerts in `@vibe-package/shared`, added a `2026 Large (220px)` / `Classic (168px)` Watch Sidebar toggle, replaced `atob()` with O(1) base64 byte-size math for 4K uploads, hardened `packages/server` with localhost `Host` header DNS-rebinding defense, and added automatic cleanup of rejected/corrupted uploaded assets on validation or concurrency failures.

### 2026-12-19 (X, Official Dynamic Thumbnails Rollout)
- **[@YouTube CEO Neal Mohan](https://x.com/nealmohan/status/2130708998047633741)** (2026-12-09, 164.2K views, 1.1K likes): Dynamic Thumbnails started rolling out. A first-time discoverer and a longtime subscriber may respond to different thumbnails. Creators can upload up to three thumbnails for one video.
- **[@YouTubeInsider](https://x.com/YouTubeInsider/status/2133677352089432501)** (2026-12-17, 11.8K views) and the official Creator Insider video [`CPsqCjjG47o`](https://www.youtube.com/watch?v=CPsqCjjG47o): global rollout soon for channels with Advanced features; setup under **Experiments** (formerly Test & Compare) in desktop Studio; optional paired titles; a face thumbnail may fit regular viewers while a product or topic shot may fit people who do not know the channel; prefer subject versus object or close-up versus long shot over shirt-color tweaks; pause one option or lock a single thumbnail anytime; Studio reports each option's recent audience share. Studio UI at 02:35 shows Experiments with Dynamic Thumbnails selected and three thumbnail-title pairs.
- **Shipped**: Stage advisor now includes the Experiments setup path, returning-versus-new concept pairing, pause/lock controls, and audience-share readout.
