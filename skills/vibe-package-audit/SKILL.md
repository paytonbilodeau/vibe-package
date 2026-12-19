---
name: vibe-package-audit
description: Audit the title, thumbnail and video opening using the shared Vibe Package checks.
---

# Vibe Package Audit: Multi-Expert Packaging Critique Skill

Run this audit whenever a creator asks for an honest, brutally clear critique of a YouTube title, thumbnail image, and video premise.

## Step 0: Binary Hard Gates (Run Before Scoring)
1. **Tell the truth**: Flag any number, outcome, quote, proof screenshot, or brand claim not actually delivered in the video.
2. **Earn the click**: Flag boring, descriptive textbook framing ("Introduction to...", "Everything You Need to Know About...").
3. Check the 50 MB video thumbnail limit on desktop and mobile. Use the [current YouTube guidance](https://support.google.com/youtube/answer/72431) for dimensions. Check whether the duration badge covers any proof.
4. **Promise-to-Content Match**: If a video summary or script is provided, verify the package promises the real video and check for untapped concrete numbers or proof buried in the summary.

For a fair comparison, hold the title constant. Try **Blind pick** before consulting the rubric. If the preferred image scores lower, explain the tradeoff and propose a viewer test. If the image or title is missing, give a partial review and leave the overall grade unassigned.

## Step 1: Check four areas

Use `vibe_package_score` or `vibe-package score --title "<title>" --image <file>` for the numbers. Without a decoded image, report only the title check. Do not estimate missing scores. Wait for a blind choice or an explicit request before showing scores. For Shorts, check the right buttons and caption area in the vertical preview.
1. **Title Click Power and Strengths (30 pts)**
   - **Strengths**: a big result, an easy path, something new, proof (safe), a named viewer (identity) and stakes. Target two or more that fit naturally; never force fake hype.
   - **Length & Front-Loading**: Ideal 35-58 chars; core hook inside the first 42 chars so Mobile Column and Sidebar never clip the twist.
   - **Verdict > Weak Yes/No Question**: Declarative verdicts and concrete curiosity gaps outperform passive questions.
   - **Single Subject**: Flag unnecessary `"and" / "&"` splitting focus across two topics.
   - **Zero AI Slop**: Reject empty filler (`unleash`, `unlock`, `delve`, `leverage`, `game-changer`, `ultimate guide`).
2. **Stands Out and Reads on a Phone (30 pts)**
   - **3-Step Flow**: (1) A bold image stops the scroll -> (2) Title Value Loop -> (3) Visual Validation confirms trust.
   - **Glance & 3-Element Rule**: <=3 large focal anchors; survives `0.5s-1.5s` flash check, `240x135` phone size, and grayscale B&W (contrast of at least `4.5:1`, ideally `7:1`).
   - **Colour Rule & Brights Attract**: Loudest color saturation and brightest highlight both pull eyes to the main subject or twist (never into bottom-right timestamp clutter). Prefer complementary color-wheel separation over muddy analogous blends.
   - **Main vs. Supporting Hierarchy & TV 50% Peek**: Give expressions a real mid-action target; layer diagrams behind/in front of the creator rather than competing 50/50 side by side. On long-form videos, check the top 50% alone so TV below-the-fold rows still prompt a remote Down press before the title appears.
   - **Feed Separation**: Outer edges do not melt into YouTube Dark (`#0F0F0F`) or Light (`#FFFFFF`).
3. **Title-Thumbnail Synergy & Curiosity Gap (20 pts)**
   - **Interest Multiplier**: `Familiarity x Novelty x Concreteness` (zero on any factor collapses interest).
   - **Non-Redundancy**: Thumbnail text (0-4 words ideal) adds visual twist, emotion, or proof instead of parroting title words.
   - **Audience-Signal Imagery**: Recognizable niche artifacts select WHO clicks (Stripe dashboard, real UI, authentic proof).
4. **2026 Specs, Dead Zones & Opening Contract (20 pts)**
   - **First 15 Seconds**: Confirm the click immediately in fresh words without `"Welcome back"` greetings or verbatim title parroting.
   - **Video Job Fit**: Calibrate feedback to `Browse / Reach` vs `Business / Authority (Buyer Lens)` vs `Search / Tutorial`.

## Step 2: Actionable Output Format
For a complete pair, return:
1. **Scorecard**: Total `/100`, Grade, title strengths hit, interest estimate (familiar x new x concrete), and the truth and earn-the-click verdicts.
2. **Top 3 Surgical Fixes (P0/P1)** ranked by biggest click-through impact.
3. **3 Upgraded Title Rewrites** (genuinely different mechanisms, verified against the video summary).
4. **Thumbnail Edit Directives** (concise visual instructions ready for a designer or image generator).
5. **A/B Test Plan by Channel Stage** (Small: start with one image; Growing/Established: isolate Title OR Thumbnail, never both; test concept-level variations over minor color swaps, and remember loyal fans can make a weaker thumbnail look better on watch time share when a broader concept reaches new viewers on Home). Say explicitly whether the plan is Test & Compare (temporary, one winner, 12h / 3-4d / 5d stop rules) or Dynamic Thumbnails (continuous, Home and Watch Next only, watch time not click rate, wait 24 hours or 30,000 impressions, run at least 7 days, stopping locks the highest recent impression share). Only one experiment can run on a video. For Dynamic Thumbnails, set Experiments in desktop Studio, pair clearly different concepts such as a familiar face for returning viewers and a product or topic shot for new viewers, and note that a creator can pause one option or lock a single thumbnail.
