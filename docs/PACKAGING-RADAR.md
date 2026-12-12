# Vibe Package: Living Weekly Packaging Intelligence Radar

Last verified sync: `2026-12-12`  
Maintained via weekly packaging research (`skills/vibe-package-radar/SKILL.md`).

This radar tracks real YouTube platform changes (upload limits, UI geometry, Test & Compare metrics) and high-signal public packaging lessons from verified practitioners so **Vibe Package**'s preview surfaces, scoring rubric, and skills stay current with the platform as it actually operates.

## Current Verified Platform Baseline (2026-12-11)

| Spec | Verified 2026 Value | Notes |
| --- | --- | --- |
| Desktop Studio Thumbnail Size Limit | **Up to 50 MB** | Supports lossless 4K (`3840x2160`) JPG/PNG uploads. Legacy tools still falsely block at 2 MB. |
| Legacy Mobile App Upload Cap | **2 MB** (10 MB podcasts) | Vibe Package shows a non-blocking info pill between 2 MB and 50 MB plus a 1-click `<2 MB` mobile JPG export. |
| Minimum / Recommended Resolution | `640px` min / `1920x1080` or `3840x2160` | 16:9 standard video; 9:16 (`2160x3840`) Shorts cover. |
| Official A/B Test Winning Metric | **Watch Time Per Impression** (Watch Time Share) | Native YouTube Test & Compare (up to 3 titles, thumbnails, or pairs; desktop Studio; up to 14 days). Picks one winner for everyone. |
| Dynamic Thumbnails | Continuous personalization on **Home** and **Watch Next** only | [YouTube Help 18997321](https://support.google.com/youtube/answer/18997321?hl=en): 2-3 concepts plus optional paired titles, watch time rather than CTR, readable results after 24 hours or 30,000 impressions, run at least 7 days. Stopping locks the highest recent impression share, including its paired title, as the default. Search, Channel, Playlists, TV, and embeds keep that default. Cannot run at the same time as Test & Compare. |
| Live YouTube Surface Tokens | Dark `#0F0F0F` / Light `#FFFFFF` | `12px` card radius on Home/Search/Channel, `8px` on Sidebar/Compact, `rgba(0,0,0,0.6-0.8)` `4px` timestamp badge. |

## Weekly Log

### 2026-12-11 (Initial Baseline Synthesis)
- **YouTube Official Specs & Live DOM Measurement**: Verified 50 MB desktop thumbnail ceiling, live Search (`500x281` desktop cards, `18px/26px` title, `24px` avatar, `CC`/`New` chips), Watch Sidebar (`12px`/`8px` rounded thumbs, `14px/20px` title), and full 11-surface `thumbsup.tv` parity baseline.
- **Daniel Faraday (`@FaradayYouTube`)**: Synthesized `$4.6M of YouTube Thumbnail Knowledge in 5 Minutes` (2026-12-10) and `learn to engineer attention` (2026-11-30) -> encoded **Anchor/Bet/Tension**, **Multiplicative Interest (`Familiarity x Novelty x Concreteness`)**, **Loudest-Color Saturation Saliency Lens**, competitor side-by-side audits, and First-15-Second non-repetition.
- **Kallaway**: Synthesized `How to Create Irresistible Thumbnails` -> encoded **3-Step Click Flow**, **1/16th iPhone micro-check**, bottom-right dead-zone warning, green/red good-bad split blueprint, and shadow separation.
- **Olly Staniland & James Smith**: Synthesized long-form packaging podcast + Olly's LinkedIn testing notes -> encoded **Single-Variable A/B Isolation**, **Channel-Stage Testing Advisor (Big Brother / Radical / Subtle)**, **Fame vs. Revenue lens**, **BENS+IS**, and **Specificity / Verdict** scoring.
- **Ed Lawrence (Film Booth)**: Synthesized 30-video catalog + 12-thumbnail `240x135` audit -> encoded **Buyer Lens**, **Theory of Gary**, **Chocolate vs. Rice Cake Promise Alignment**, and myth filtering (avoiding debunked stats like 0.02s scan claims or bottom-right Z-pattern placement).
- **Next Scheduled Review**: Weekly review via `skills/vibe-package-radar/SKILL.md` (checks YouTube Creator Insider/Help + expert watchlist; stages PR + Artifact update brief for maintainer review).

### 2026-12-12 (Weekly YouTube Outlier Study & Telemetry/Security Upgrade)
- **Official 2026 YouTube Platform Check**: Re-verified YouTube Help Center thumbnail specs (`3840x2160` 4K recommended, `640px` min width, `16:9` / `9:16` Shorts, JPG/PNG/WebP, **50 MB desktop** / **2 MB mobile** limits) and **Test & Compare** (up to 3 titles, thumbnails, or pairs on desktop Studio; long-form only; up to 14 days; picks winner on **Watch Time Share** with *Winner / Performed Same / Inconclusive* outcomes). No breaking surface geometry shifts vs `docs/YOUTUBE-SURFACE-SPEC.md`.
- **Thumbnail Bros (`svb48afd3l0`, 2026-11-25, 3.48x sub outlier)**: *10 Years of Pro Thumbnail Advice in 9 Minutes* -> synthesized the **4 Curiosity Gaps** (Question, Shock Factor, Cliffhanger, Missing Information), **12-hue complementary color-wheel separation** (Blue/Orange, Red/Green, Yellow/Purple), visual scale balance, and clean bottom-right corner discipline.
- **Aprilynne Alter (`igk3kvNQRVQ`, 2026-10-16, 111.9K views)**: *This is why your thumbnails feel "OFF"* -> synthesized **Main Character vs. Supporting Character spatial hierarchy** (diagrams layered behind/in front of creator rather than equal-weight 50/50 split), **mid-action expression targets** (expressions feel unnatural without a visible cause), **concept-level A/B variations over background color tweaks**, and non-obligation of thumbnail-to-intro outfit continuity.
- **Rough Take (`kA4Biul9BY0`, 2026-04-12, 91.86x sub outlier)**: *The Psychology of Top 0.1% Youtube Thumbnails* -> synthesized **Brights Attract** (eye locks onto brightest highlight first, complementing Faraday's saturation saliency), **0.5-second Half-Second Rule** flash check, **Action-over-Static** framing, and **Diehard-Viewer A/B Skew** (Watch Time Share can occasionally favor a weaker thumbnail clicked mostly by loyal subscribers over a broader concept drawing colder Home traffic). Filtered out bottom-right Z-pattern scan myth (retained bottom-right timestamp dead-zone protection).
- **Shipped Product Upgrades**: Added automated **WCAG 2.1 p95/p05 contrast ratio**, **36-bin Color-Wheel Harmony (`complementary / triadic / analogous / monochrome`)**, and **Brightest Highlight Focus** pixel telemetry to both `@vibe-package/shared` and `VibePackage.jsx`, added a **`0.5s` Half-Second Pro** preset to the Glance Flash Test, updated A/B Test Advisor with diehard-viewer skew & concept-variation guidance, and hardened `packages/server` against localhost CSRF, invalid image magic bytes, malformed JSON, and SVG/HTML asset sniffing.

### 2026-12-12 (X, Open Source, and YouTube Help)
- **YouTube Help 18997321, confirmed the same day by [@TeamYouTube](https://x.com/TeamYouTube/status/2131528129332076701)**: Dynamic Thumbnails are a separate experiment from Test & Compare. They run until the creator stops them, serve different concepts to different viewers on Home and Watch Next only, and optimize watch time rather than CTR. Studio needs 24 hours or 30,000 impressions before Watch Time gain is readable, and YouTube recommends at least 7 days. Stopping locks the option with the highest recent impression share, title included, as the default everywhere else. Only one experiment can run on a video. Encoded in the stage advisor and on the Compare surface.
- **Not encoded**: Roblox thumbnail skills ([Intelfy-Co/virality-skills](https://github.com/Intelfy-Co/virality-skills), MIT), TubeLab research skills (MIT, credit-metered MCP), a mobile Home-feed card test reported by [@AndroidAuth](https://x.com/AndroidAuth/status/2126674024294129846) without a measured desktop geometry change, and single-channel claims that title repetition or collage layouts beat the simplicity ceiling.
