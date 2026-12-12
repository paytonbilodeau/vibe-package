import type {
  BensDimensionScore,
  ChannelStage,
  FileSpecIssue,
  ImageTelemetry,
  PackageScoreReport,
  ScorePillar,
  SurfaceTruncationCheck,
  VideoJob,
} from "./types.js";

const AI_SLOP_WORDS = [
  "unleash",
  "unlock",
  "delve",
  "leverage",
  "revolutionize",
  "game-changer",
  "game changer",
  "mindblowing",
  "mind-blowing",
  "ultimate guide",
  "everything you need to know",
  "synergy",
  "seamlessly",
  "elevate",
  "harness",
];

const STOP_WORDS = new Set([
  "the", "a", "an", "to", "of", "in", "on", "for", "with", "is", "are", "was", "were",
  "be", "been", "this", "that", "it", "you", "your", "my", "i", "we", "they", "how",
  "why", "what", "when", "from", "by", "at", "as", "into", "about", "not", "do", "does",
]);

const BIG_RE = /(\$[\d,.]+[kmb]?|\b\d+[kmb]\+?|\b\d+x\b|\b100%|\bmillion|\bbillion|\bthousand|\beverything|\bchanged\b|\bfull\b|\bcomplete\b|\bdouble|\btriple|\b10x\b|\b90%\b|\bforever\b|\bmost\b|\bbiggest\b)/i;
const EASY_RE = /(\bwithout\b|\bzero\b|\bno[- ]code\b|\bsimple\b|\beasy\b|\blaziest\b|\bfast\b|\bin\s+\d+\s*(min|minute|minutes|sec|seconds|hour|hours|day|days|step|steps)\b|\b1[- ]click\b|\bone\s+(prompt|trick|rule|habit|client|tool|system)\b|\bfree\b|\bbeginner|\bstep[- ]by[- ]step\b)/i;
const NEW_RE = /(\bnew\b|\b202[5-9]\b|\bactually\b|\bsecret\b|\btruth\b|\bwrong\b|\bbackwards\b|\bstill\b|\bchanged\b|\binstead\b|\bnobody\b|\bstop\b|\bdon'?t\b|\bnever\b|\bstrange\b|\bweird\b|\bhidden\b|\banti[- ]\w+|\bvs\.?\b|\breplaced\b|\bdead\b|\bover\b|\bmyth\b|\blie\b|\bscam\b)/i;
const SAFE_RE = /(\bi\s+(tested|tried|built|spent|analyzed|studied|made|quit|audited|tracked|gave|ran|watched|read|replaced)\b|\bproof\b|\breal\b|\bhonest\b|\bdata\b|\bstudy\b|\bscience\b|\bscientist\b|\bdoctor\b|\bharvard\b|\bstanford\b|\b\d+\s+(days|hours|months|years|videos|uploads|clients|tests|tools|tasks|apps)\b|\bstep[- ]by[- ]step\b|\bblueprint\b|\bsystem\b|\bsetup\b)/i;
const IDENTITY_RE = /(\bif you('re| are)\b|\bfor\s+(beginners|creators|founders|youtubers|solo|small|business|agencies|designers|developers|editors|coaches|students)\b|\bsmall\s+channel|\bbeginner|\bcreator|\bfounder|\bbusiness|\bviewer|\byour\b|\bpeople\s+(who|that)\b)/i;
const STAKES_RE = /(\bstop\b|\bavoid\b|\bmistake|\bkilling\b|\bwast(e|ing)\b|\bfail|\bruin|\bcost(s|ing)?\b|\blos(e|ing)\b|\bbefore\s+you\b|\bdanger|\bwarning|\bscam\b|\btrap\b|\bregret\b|\bawful\b|\bworst\b|\bproblem\b|\bnever\b|\bdon'?t\b|\bwhy\s+most\b)/i;
const CURIOSITY_RE = /(\bwhy\b|\bhere'?s\b|\bactually\b|\bsecret\b|\bstrange\b|\btruth\b|\bhappens\b|\bchanged\b|\bbackwards\b|\bnobody\b|\bwhat\s+really\b|\bthis\s+is\b|\bthe\s+real\b|\bwithout\b|\binstead\b|\buntil\b|\bnever\b|\bstop\b|\bdon'?t\b|\bhow\s+i\b|\bhow\s+everything\b|\b[?]$)/i;
const CONCRETE_RE = /(\$[\d,.]+|\b\d+(\.\d+)?[%kmbx]?\b|\b(stripe|youtube|chatgpt|claude|iphone|notion|figma|davinci|premiere|harvard|netflix|prime|logan|mrbeast|ai|agi|gpt)\b)/i;
const TIMID_BORING_RE = /^(how to use|introduction to|overview of|my thoughts on|tips for|a guide to|talking about|update on|should you be using|everything you need to know about)\b/i;

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, Math.round(n)));
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9$%'\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function truncatePreview(title: string, maxChars: number): SurfaceTruncationCheck & { surface: string } {
  const clean = title.trim();
  const truncated = clean.length > maxChars;
  return {
    surface: "",
    maxCharsApprox: maxChars,
    truncated,
    preview: truncated ? clean.slice(0, Math.max(1, maxChars - 1)).trimEnd() + "…" : clean,
  };
}

export function evaluateFileSpecs(telemetry?: ImageTelemetry | null, isShorts = false): FileSpecIssue[] {
  if (!telemetry) {
    return [
      {
        severity: "info",
        label: "No image telemetry yet",
        detail: "Drop, paste, or load a sample thumbnail to run 2026 YouTube spec and pixel diagnostics.",
      },
    ];
  }
  const issues: FileSpecIssue[] = [];
  const mb = telemetry.fileSizeBytes / (1024 * 1024);

  // 2026 Official YouTube file size limits: up to 50 MB on Desktop Studio; legacy mobile app flows may cap at 2 MB
  if (mb > 50) {
    issues.push({
      severity: "fail",
      label: `File too large (${mb.toFixed(1)} MB > 50 MB limit)`,
      detail: "Exceeds YouTube Desktop Studio's 50 MB thumbnail limit. Export as optimized PNG or 92% JPG.",
    });
  } else if (mb > 2) {
    issues.push({
      severity: "info",
      label: `Desktop 4K Ready (${mb.toFixed(1)} MB <= 50 MB)`,
      detail: "Passes YouTube Studio's 50 MB desktop limit. Note: older YouTube mobile app upload flows still cap at 2 MB.",
    });
  } else {
    issues.push({
      severity: "pass",
      label: `File size optimal (${mb < 0.1 ? `${Math.round(telemetry.fileSizeBytes / 1024)} KB` : `${mb.toFixed(2)} MB`})`,
      detail: "Passes both YouTube Studio desktop (50 MB) and mobile app (2 MB) upload ceilings.",
    });
  }

  // Resolution check
  const minW = isShorts ? 720 : 640;
  if (telemetry.width < minW) {
    issues.push({
      severity: "fail",
      label: `Low resolution (${telemetry.width}x${telemetry.height})`,
      detail: `YouTube requires at least ${minW}px width. Aim for 1920x1080 or 3840x2160 (4K) so TV and Retina displays stay crisp.`,
    });
  } else if (telemetry.width >= 1920) {
    issues.push({
      severity: "pass",
      label: `Sharp resolution (${telemetry.width}x${telemetry.height})`,
      detail: "Full HD / 4K ready for Desktop, Retina Mobile, and 4K YouTube TV.",
    });
  } else {
    issues.push({
      severity: "pass",
      label: `Valid HD resolution (${telemetry.width}x${telemetry.height})`,
      detail: "Meets YouTube HD spec (1280x720+). 1920x1080 or 3840x2160 recommended for TV sharpness.",
    });
  }

  // Aspect ratio check
  const expected = isShorts ? 9 / 16 : 16 / 9;
  const diff = Math.abs(telemetry.aspectRatio - expected);
  if (diff > 0.08) {
    issues.push({
      severity: "warn",
      label: `Aspect ratio mismatch (${telemetry.aspectRatio.toFixed(2)}:1)`,
      detail: isShorts
        ? "Shorts covers expect 9:16 (0.56:1). Non-9:16 frames will crop in the mobile Shorts shelf."
        : "YouTube videos expect 16:9 (1.78:1). Other ratios trigger letterbox bars or unexpected edge cropping.",
    });
  } else {
    issues.push({
      severity: "pass",
      label: isShorts ? "Exact 9:16 vertical ratio" : "Exact 16:9 widescreen ratio",
      detail: "Matches native YouTube frame geometry with zero black bars.",
    });
  }

  return issues;
}

export function scorePackage(input: {
  title: string;
  thumbnailText?: string;
  telemetry?: ImageTelemetry | null;
  videoJob?: VideoJob;
  channelStage?: ChannelStage;
  videoSummary?: string;
  verifiedProof?: string;
  targetViewer?: string;
  openingLines?: string;
  anchor?: string;
  bet?: string;
  tension?: string;
  isShorts?: boolean;
}): PackageScoreReport {
  const title = (input.title || "").trim();
  const thumbText = (input.thumbnailText || "").trim();
  const videoJob: VideoJob = input.videoJob || "browse";
  const channelStage: ChannelStage = input.channelStage || "growing";
  const telemetry = input.telemetry || null;

  // 1. BENS + IS Diagnostic Engine
  const bigHit = BIG_RE.test(title) || BIG_RE.test(thumbText);
  const easyHit = EASY_RE.test(title) || EASY_RE.test(thumbText);
  const newHit = NEW_RE.test(title) || NEW_RE.test(thumbText);
  const safeHit = SAFE_RE.test(title) || SAFE_RE.test(thumbText);
  const identityHit = IDENTITY_RE.test(title);
  const stakesHit = STAKES_RE.test(title) || STAKES_RE.test(thumbText);

  const bens: BensDimensionScore[] = [
    {
      key: "B",
      label: "Big",
      score: bigHit ? 88 : title.length > 15 ? 42 : 20,
      hit: bigHit,
      evidence: bigHit
        ? "Signals clear magnitude, scale, or meaningful transformation."
        : "No explicit magnitude or concrete outcome scale detected.",
      tip: "Anchor the payoff in a concrete, truthful scale (time saved, money, transformation) rather than vague hype.",
    },
    {
      key: "E",
      label: "Easy",
      score: easyHit ? 88 : 38,
      hit: easyHit,
      evidence: easyHit
        ? "Reduces friction via removed prerequisite, bounded time, or simple path."
        : "Path/friction level is unspecified.",
      tip: "Add a truthful shortcut or removed prerequisite (Ed Lawrence pattern: '[Outcome] without [believed burden]').",
    },
    {
      key: "N",
      label: "New",
      score: newHit ? 90 : 35,
      hit: newHit,
      evidence: newHit
        ? "Introduces novelty, contrarian inversion, or timely shift."
        : "Reads familiar without a clear twist or belief inversion.",
      tip: "Break one audience assumption (Faraday belief inversion: 'Familiar anchor + unexpected bet').",
    },
    {
      key: "S",
      label: "Safe",
      score: safeHit ? 90 : AI_SLOP_WORDS.some((w) => title.toLowerCase().includes(w)) ? 28 : 55,
      hit: safeHit,
      evidence: safeHit
        ? "Grounded in first-person proof, test, data, or concrete timeframe."
        : "Relies on assertion rather than explicit proof or test framing.",
      tip: "Ground the claim with lived receipts ('I tested...', exact count, real tool) so it passes the BS detector.",
    },
    {
      key: "I",
      label: "Identity",
      score: identityHit ? 86 : 45,
      hit: identityHit,
      evidence: identityHit
        ? "Calls out a recognizable viewer situation ('Theory of Gary')."
        : "Broad framing without an explicit viewer callout.",
      tip: "For business/authority channels, name the exact buyer situation to attract high-value viewers.",
    },
    {
      key: "K",
      label: "Stakes",
      score: stakesHit ? 88 : 40,
      hit: stakesHit,
      evidence: stakesHit
        ? "Creates consequence, urgency, or names a clear enemy/myth."
        : "Low perceived cost of scrolling past.",
      tip: "Paddy Galloway rule: give the video a stake (what the viewer loses by waiting, or the broken habit/myth).",
    },
  ];

  const coreBensHits = bens.slice(0, 4).filter((b) => b.hit).length;
  const totalBensIsHits = bens.filter((b) => b.hit).length;

  // 2. Faraday Interest Formula: Familiarity x Novelty x Concreteness
  const words = title.split(/\s+/).filter(Boolean);
  const hasConcrete = CONCRETE_RE.test(title) || /\d/.test(title) || /\d/.test(thumbText);
  const familiarity = clamp(
    (words.length >= 4 ? 62 : 35) +
      (identityHit ? 18 : 0) +
      (input.anchor?.trim() ? 15 : 0) +
      (title.length >= 20 && title.length <= 72 ? 8 : 0),
    15,
    98
  );
  const novelty = clamp(
    (newHit ? 52 : 22) +
      (CURIOSITY_RE.test(title) ? 24 : 0) +
      (stakesHit ? 14 : 0) +
      (input.bet?.trim() ? 12 : 0) -
      (TIMID_BORING_RE.test(title) ? 28 : 0),
    10,
    98
  );
  const concreteness = clamp(
    (hasConcrete ? 58 : 28) +
      (safeHit ? 22 : 0) +
      (bigHit ? 14 : 0) -
      (AI_SLOP_WORDS.some((w) => title.toLowerCase().includes(w)) ? 22 : 0),
    12,
    98
  );
  const faradayProduct = clamp(Math.cbrt(familiarity * novelty * concreteness), 0, 100);

  // 3. Surface Truncation Matrix (2026 observed widths)
  const truncationSpecs: Array<[string, number]> = [
    ["Desktop Home Grid", 64],
    ["Mobile Home Full-Width", 58],
    ["Desktop Watch Sidebar", 52],
    ["Channel Page Large (1-line)", 48],
    ["Mobile Compact Column", 42],
    ["Desktop Search Results", 72],
    ["TV / Living Room", 68],
  ];
  const truncation: SurfaceTruncationCheck[] = truncationSpecs.map(([surface, maxChars]) => ({
    ...truncatePreview(title || "(Untitled video)", maxChars),
    surface,
  }));

  // 4. Pillar 1: Title Click Power & BENS+IS (30 pts)
  const titleFindings: string[] = [];
  const titleFixes: string[] = [];
  let titlePts = 14;

  if (!title) {
    titlePts = 0;
    titleFindings.push("Title is empty.");
    titleFixes.push("Draft a 40-58 character title anchored on one clear desire, tension, or contrarian verdict.");
  } else {
    // Length & front-loading
    if (title.length >= 32 && title.length <= 58) {
      titlePts += 5;
      titleFindings.push(`Clean scannable length (${title.length} chars) survives Desktop Home and Mobile feeds cleanly.`);
    } else if (title.length > 58 && title.length <= 72) {
      titlePts += 2;
      titleFindings.push(`Length is ${title.length} chars: fits Search/Desktop, truncates in Sidebar & Mobile Column.`);
      titleFixes.push("Front-load the hook into the first 42-48 characters so Mobile Column and Sidebar don't clip the twist.");
    } else if (title.length > 72) {
      titlePts -= 2;
      titleFindings.push(`Long title (${title.length} chars) will clip on Home, Mobile, and Sidebar.`);
      titleFixes.push("Cut filler words down toward 45-58 characters while keeping the strongest concrete hook upfront.");
    } else {
      titlePts += 2;
      titleFindings.push(`Ultra-short title (${title.length} chars): punchy if the thumbnail carries strong context.`);
    }

    // BENS coverage (1-2+ strong natural signals = sweet spot, never require all 4)
    if (coreBensHits >= 2) {
      titlePts += 6;
      titleFindings.push(`Hits ${coreBensHits}/4 core BENS triggers (${bens.slice(0, 4).filter((b) => b.hit).map((b) => b.label).join(", ")}).`);
    } else if (coreBensHits === 1 || totalBensIsHits >= 2) {
      titlePts += 3;
      titleFindings.push(`Hits ${coreBensHits}/4 core BENS (${totalBensIsHits}/6 BENS+IS). Room for sharper tension or proof.`);
      titleFixes.push("Layer one more natural BENS trigger (e.g., pair a Big outcome with Easy removed-prerequisite or Safe proof).");
    } else {
      titlePts -= 2;
      titleFindings.push("0 core BENS triggers detected (reads flat or purely descriptive).");
      titleFixes.push("Inject at least 1-2 natural BENS elements: Big outcome, Easy shortcut, New reversal, or Safe concrete proof.");
    }

    // Verdict vs Question (12-channel outlier meta-finding)
    const isWeakQuestion = /\?$/.test(title) && /^(should|can|is|are|do|does|will)\b/i.test(title);
    if (isWeakQuestion) {
      titlePts -= 3;
      titleFindings.push("Open yes/no question shifts work onto the viewer (outliers heavily favor verdicts over questions).");
      titleFixes.push("Flip the yes/no question into a bold verdict or concrete revelation (James Smith Electrolytes rule).");
    } else if (CURIOSITY_RE.test(title)) {
      titlePts += 4;
      titleFindings.push("Creates a clear curiosity loop or tension gap without leaking the full answer.");
    }

    // Single-subject rule (flag double-subject "and" / "&" dilution)
    if (/\s(and|&)\s/i.test(title) && words.length > 7) {
      titlePts -= 2;
      titleFindings.push("Contains 'and'/'&' which can split attention across two subjects.");
      titleFixes.push("Test cutting to one unmistakable subject (Jake Thomas / Paddy Galloway single-subject rule).");
    }

    // Specificity / numbers bonus
    if (hasConcrete) {
      titlePts += 3;
      titleFindings.push("Contains concrete numbers, names, or falsifiable specifics.");
    } else {
      titleFixes.push("Add a real specific number, timeframe, or named mechanism (verified in the video) to raise believability.");
    }

    // AI Slop & formatting penalties
    const foundSlop = AI_SLOP_WORDS.filter((w) => title.toLowerCase().includes(w));
    if (foundSlop.length > 0) {
      titlePts -= 4;
      titleFindings.push(`AI-slop / generic hype wording detected: "${foundSlop.join('", "')}".`);
      titleFixes.push(`Replace generic filler (${foundSlop.join(", ")}) with plain, specific words a stranger trusts.`);
    }
    const capsWords = words.filter((w) => w.length >= 4 && w === w.toUpperCase() && /[A-Z]/.test(w));
    if (capsWords.length > 2) {
      titlePts -= 2;
      titleFindings.push(`Too many ALL-CAPS words (${capsWords.length}) dilute emphasis and read spammy.`);
      titleFixes.push("Reserve ALL CAPS for at most 1-2 emotional anchor words (Ed Lawrence outlier pattern).");
    }
    if (TIMID_BORING_RE.test(title)) {
      titlePts -= 4;
      titleFindings.push("Click Principles Clause 2 warning: textbook/timid opening phrase.");
      titleFixes.push("Push the framing from descriptive topic label to high-stakes insight or tension without crossing into lies.");
    }
  }
  titlePts = clamp(titlePts, 0, 30);

  // 5. Pillar 2: Visual Stun Gun & Mobile Clarity (30 pts — real pixel telemetry!)
  const visualFindings: string[] = [];
  const visualFixes: string[] = [];
  let visualPts = 18;

  if (!telemetry) {
    visualPts = 15;
    visualFindings.push("Upload or paste a thumbnail to activate live contrast, squint, dead-zone, and saturation saliency telemetry.");
    visualFixes.push("Load a thumbnail image and toggle Squint, Grayscale, Saturation Saliency, and Dead Zones lenses.");
  } else {
    visualPts = 10;
    // Luminance contrast dynamic range (Grayscale test)
    if (telemetry.contrastRange >= 58) {
      visualPts += 7;
      visualFindings.push(`Strong grayscale tonal separation (dynamic range ${telemetry.contrastRange}/100): passes B&W luminance test.`);
    } else if (telemetry.contrastRange >= 40) {
      visualPts += 4;
      visualFindings.push(`Moderate tonal contrast (${telemetry.contrastRange}/100): subject could pop harder in grayscale.`);
      visualFixes.push("Deepen background shadows or lift subject highlights (Kallaway shadow separation + grayscale test).");
    } else {
      visualPts += 1;
      visualFindings.push(`Flat luminance range (${telemetry.contrastRange}/100): risks blending together at 240x135 phone size.`);
      visualFixes.push("Increase foreground-to-background luminance contrast immediately; verify with the Grayscale lens.");
    }

    // Visual simplicity / clutter proxy (edge density)
    if (telemetry.edgeDensity <= 28) {
      visualPts += 7;
      visualFindings.push(`Clean visual simplicity (edge density ${telemetry.edgeDensity}/100): reads cleanly at mobile squint scale.`);
    } else if (telemetry.edgeDensity <= 46) {
      visualPts += 4;
      visualFindings.push(`Moderate visual complexity (edge density ${telemetry.edgeDensity}/100): watch small details on mobile.`);
      visualFixes.push("Simplify background or drop secondary elements so <=3 focal anchors dominate at 1/16th phone scale.");
    } else {
      visualPts += 1;
      visualFindings.push(`High visual clutter (edge density ${telemetry.edgeDensity}/100): likely fails <1s Glance Test on phones.`);
      visualFixes.push("Strip background noise and limit to 3 large focal elements max (Paddy Galloway / Kallaway rule).");
    }

    // Feed-blend check (dark #0F0F0F & light #FFFFFF)
    if (telemetry.darkFeedEdgeDiff < 14) {
      visualPts -= 2;
      visualFindings.push("Outer edges are very dark and may bleed into YouTube Dark Mode (#0F0F0F).");
      visualFixes.push("Add subtle edge lighting, vignette lift, or a contrasting subject accent so the frame pops on dark feeds.");
    } else if (telemetry.lightFeedEdgeDiff < 14) {
      visualPts -= 2;
      visualFindings.push("Outer edges are near-white and may bleed into YouTube Light Mode (#FFFFFF).");
      visualFixes.push("Add framing contrast or a darker focal anchor so edges stay defined on YouTube Light Mode.");
    } else {
      visualPts += 4;
      visualFindings.push("Clean edge separation against both YouTube Dark (#0F0F0F) and Light (#FFFFFF) feeds.");
    }

    // Faraday Saturation Saliency Check
    if (telemetry.peakSaturation >= 48) {
      visualPts += 2;
      visualFindings.push(
        `Peak color saturation pulls the first eye glance toward the ${telemetry.loudestColorQuadrant} region (Faraday colour rule).`
      );
      if (telemetry.loudestColorQuadrant === "bottom-right") {
        visualFixes.push("Your loudest saturated accent sits near the bottom-right timestamp area. Move the focal twist left or upper-center.");
      }
    } else {
      visualFindings.push(`Low color saturation (peak ${telemetry.peakSaturation}/100): calm documentary look, check feed pop against neighbors.`);
    }

    // WCAG 2.1 Luminance Contrast Legibility Check (240x135 phone survival)
    if (typeof telemetry.wcagPeakContrast === "number") {
      if (telemetry.wcagPeakContrast >= 7.0) {
        visualPts += 1;
        visualFindings.push(
          `Strong WCAG contrast ratio (${telemetry.wcagPeakContrast.toFixed(1)}:1, AAA-grade): focal text and subject separate crisply on phones.`
        );
      } else if (telemetry.wcagPeakContrast >= 4.5) {
        visualFindings.push(
          `Solid WCAG contrast ratio (${telemetry.wcagPeakContrast.toFixed(1)}:1, AA-grade): readable at small mobile sizes.`
        );
      } else {
        visualPts -= 2;
        visualFindings.push(
          `Low WCAG contrast ratio (${telemetry.wcagPeakContrast.toFixed(1)}:1 < 4.5:1 AA): foreground text/subject risks blurring on phones.`
        );
        visualFixes.push("Raise light-vs-dark separation above 4.5:1 (darken backdrop or brighten focal text/subject) so it passes mobile squint.");
      }
    }

    // Color-Wheel Harmony Check (Thumbnail Bros / Rough Take complementary contrast)
    if (telemetry.colorHarmony) {
      const degNote = typeof telemetry.dominantHueSepDeg === "number" ? ` (${telemetry.dominantHueSepDeg}° hue separation)` : "";
      if (telemetry.colorHarmony === "complementary") {
        visualPts += 1;
        visualFindings.push(`Complementary color-wheel separation${degNote}: subject hue pops cleanly off the backdrop.`);
      } else if (telemetry.colorHarmony === "triadic") {
        visualFindings.push(`Triadic color balance${degNote}: distinct accent separation; keep one hue dominant so focal points don't fight.`);
      } else if (telemetry.colorHarmony === "analogous" && telemetry.contrastRange < 52) {
        visualFindings.push(`Analogous palette${degNote} with modest luminance spread: foreground may blend into similar background hues.`);
        visualFixes.push("Introduce a complementary accent color on the main subject/twist or widen dark-to-light contrast so it doesn't blend in.");
      }
    }

    // Brights-Attract Luminance Focus Check (Rough Take)
    if (telemetry.brightestQuadrant === "bottom-right") {
      visualFindings.push("Brightest highlight sits in the bottom-right corner ('brights attract' pulls eyes straight into YouTube's timestamp badge).");
      visualFixes.push("Dim the bottom-right corner and move the brightest highlight onto your main subject or twist.");
    }
  }
  visualPts = clamp(visualPts, 0, 30);

  // 6. Pillar 3: Title-Thumbnail Synergy & Curiosity Gap (20 pts)
  const synergyFindings: string[] = [];
  const synergyFixes: string[] = [];
  let synergyPts = 11;

  const titleTokens = tokenize(title);
  const thumbTokens = tokenize(thumbText);
  if (thumbText) {
    const thumbWords = thumbText.split(/\s+/).filter(Boolean);
    if (thumbWords.length <= 4) {
      synergyPts += 3;
      synergyFindings.push(`Concise thumbnail text (${thumbWords.length} words) survives 240x135 mobile glance.`);
    } else if (thumbWords.length <= 6) {
      synergyPts += 1;
      synergyFindings.push(`Thumbnail text has ${thumbWords.length} words: verify legibility with the Squint lens.`);
      synergyFixes.push("Trim thumbnail text to 2-4 high-impact words so it hits in under 1 second on mobile.");
    } else {
      synergyPts -= 3;
      synergyFindings.push(`Thumbnail text is wordy (${thumbWords.length} words): hard to read at phone scale.`);
      synergyFixes.push("Cut thumbnail copy down to <=4 bold words; move context into the title.");
    }

    if (thumbTokens.length > 0 && titleTokens.length > 0) {
      const shared = thumbTokens.filter((t) => titleTokens.includes(t));
      const overlapRatio = shared.length / thumbTokens.length;
      if (overlapRatio >= 0.6) {
        synergyPts -= 4;
        synergyFindings.push(
          `High title/thumbnail redundancy (${Math.round(overlapRatio * 100)}% overlap: "${shared.join(", ")}").`
        );
        synergyFixes.push("Stop repeating title words in the thumbnail. Use the thumbnail for the visual twist, emotion, or proof (Faraday & Kallaway rule).");
      } else if (overlapRatio === 0) {
        synergyPts += 4;
        synergyFindings.push("Zero redundant word overlap: title sets the promise while thumbnail adds fresh tension.");
      } else {
        synergyPts += 2;
        synergyFindings.push("Low word overlap: mostly complementary with one shared anchor word.");
      }
    }
  } else {
    synergyPts += 3;
    synergyFindings.push("Visual-first / zero-text thumbnail mode (or thumbnail text not entered yet). Enter any visible thumbnail words to test overlap.");
  }

  // Anchor/Bet/Tension or Curiosity boost
  if (faradayProduct >= 62) {
    synergyPts += 3;
    synergyFindings.push(`Strong Faraday Interest score (${faradayProduct}/100: Familiarity ${familiarity} x Novelty ${novelty} x Concreteness ${concreteness}).`);
  } else {
    synergyFixes.push("Strengthen whichever Faraday term is lowest (Familiarity, Novelty, or Concreteness): interest is multiplicative.");
  }
  synergyPts = clamp(synergyPts, 0, 20);

  // 7. Pillar 4: Platform Safety, Dead Zones & Opening Contract (20 pts)
  const safetyFindings: string[] = [];
  const safetyFixes: string[] = [];
  let safetyPts = 14;

  const fileSpecs = evaluateFileSpecs(telemetry, input.isShorts);
  const hasSpecFail = fileSpecs.some((f) => f.severity === "fail");
  if (hasSpecFail) {
    safetyPts -= 5;
    safetyFindings.push("Thumbnail fails a hard 2026 YouTube technical spec (see File Validation).");
    safetyFixes.push("Fix the failed file size (>50 MB) or minimum resolution (<640px) before uploading.");
  } else if (telemetry) {
    safetyPts += 2;
    safetyFindings.push("Passes 2026 YouTube Desktop Studio upload specs (<=50 MB, sharp resolution, clean ratio).");
  }

  if (telemetry) {
    if (telemetry.deadZoneRisk <= 26) {
      safetyPts += 3;
      safetyFindings.push(`Bottom-right duration badge zone is clear (risk ${telemetry.deadZoneRisk}/100).`);
    } else if (telemetry.deadZoneRisk <= 48) {
      safetyPts += 1;
      safetyFindings.push(`Moderate visual detail under YouTube's bottom-right timestamp pill (risk ${telemetry.deadZoneRisk}/100).`);
      safetyFixes.push("Toggle the Dead Zones lens and confirm no text, face, or proof number sits behind the bottom-right duration pill.");
    } else {
      safetyPts -= 3;
      safetyFindings.push(`High detail/contrast inside YouTube's bottom-right timestamp dead zone (risk ${telemetry.deadZoneRisk}/100).`);
      safetyFixes.push("Move key subject or text out of the bottom-right 22% x 16% timestamp collision box (Kallaway rule #2).");
    }
  }

  // Video Context & Promise-to-Content Alignment check (Clause 1 + Ed Lawrence Expectation Match)
  const summaryText = `${input.videoSummary || ""} ${input.verifiedProof || ""}`.trim();
  if (summaryText) {
    const summaryTokens = tokenize(summaryText);
    const titleMatches = titleTokens.filter((t) => summaryTokens.includes(t));
    const alignmentRatio = titleTokens.length ? titleMatches.length / titleTokens.length : 0;
    const summaryNums = summaryText.match(/\$[\d,.]+[kmb]?|\b\d+(?:\.\d+)?[%kmbx]?\b/gi) || [];
    const titleNums = title.match(/\$[\d,.]+[kmb]?|\b\d+(?:\.\d+)?[%kmbx]?\b/gi) || [];

    if (alignmentRatio >= 0.25 || summaryTokens.length < 4) {
      safetyPts += 2;
      safetyFindings.push(
        `Video context aligned with packaging (${Math.round(alignmentRatio * 100)}% core topic match): supports Ed Lawrence's Expectation Match.`
      );
    } else {
      safetyPts -= 2;
      safetyFindings.push(
        "Low lexical overlap between title and Video Summary: verify packaging does not promise a different video ('Chocolate vs. Rice Cake')."
      );
      safetyFixes.push("Align the title's main subject and promise directly with what the video actually delivers in your summary.");
    }

    // Untapped concrete proof inside summary that isn't in title yet
    if (summaryNums.length > 0 && titleNums.length === 0) {
      safetyFindings.push(
        `Untapped proof found in your Video Summary (${summaryNums.slice(0, 3).join(", ")}) that isn't used in the title yet.`
      );
      safetyFixes.push(
        `Consider pulling real verified specifics from your video summary (${summaryNums.slice(0, 2).join(", ")}) into the title or thumbnail to boost BENS Big/Safe.`
      );
    }

    // Clause 1 check: title uses numbers not mentioned in summary/proof
    const ungroundedNums = titleNums.filter(
      (n) => !summaryNums.some((sn) => sn.toLowerCase() === n.toLowerCase())
    );
    if (ungroundedNums.length > 0 && summaryText.length > 40) {
      safetyFindings.push(
        `Clause 1 Truth Check: title mentions ${ungroundedNums.join(", ")} which wasn't noted in your Video Summary/Proof — double-check it's proven on screen.`
      );
    }
  } else {
    safetyFindings.push("Tip: add a 2-sentence Video Summary (or use Copy AI Context Prompt) to unlock Promise-vs-Content truth and untapped-proof checks.");
  }

  // Opening lines check (Faraday + Ed Lawrence + Olly Staniland)
  if (input.openingLines?.trim()) {
    const openTokens = tokenize(input.openingLines);
    const sharedOpen = openTokens.filter((t) => titleTokens.includes(t));
    const openRatio = titleTokens.length ? sharedOpen.length / titleTokens.length : 0;
    if (/welcome back to (my|the) channel|hey guys|what's up everyone/i.test(input.openingLines)) {
      safetyPts -= 3;
      safetyFindings.push("Opening wastes the first 5 seconds on a generic greeting ('Welcome back / Hey guys').");
      safetyFixes.push("Cut greetings completely. Pay off the title promise in line 1 and immediately escalate curiosity (Ed Lawrence / Olly rule).");
    } else if (openRatio > 0.75) {
      safetyPts -= 1;
      safetyFindings.push("Opening closely repeats the exact title wording (Faraday 15-second rule).");
      safetyFixes.push("Confirm the click in fresh words and add one immediate differentiating detail or proof beat.");
    } else {
      safetyPts += 2;
      safetyFindings.push("Opening honors the title promise without robotic greetings or stale repetition.");
    }
  } else {
    safetyFindings.push("Optional: paste your first 15 seconds in Ideate/Score to verify the Opening Contract.");
  }

  // Video job alignment note
  if (videoJob === "business" && !identityHit && !safeHit) {
    safetyFixes.push("Authority/Business mode (Ed Lawrence Buyer Lens): sharpen buyer specificity or proof so clicks convert to leads/revenue.");
  } else if (videoJob === "search" && title.length > 0 && !/^(how|why|best|top|\d+|fix|build|create|make|guide|tutorial|review)/i.test(title)) {
    safetyFixes.push("Search/Tutorial mode: front-load the exact searchable keyword in the first 3-4 words.");
  }

  safetyPts = clamp(safetyPts, 0, 20);

  // Assemble pillars
  const toStatus = (score: number, max: number): ScorePillar["status"] => {
    const pct = score / max;
    if (pct >= 0.82) return "strong";
    if (pct >= 0.65) return "solid";
    if (pct >= 0.45) return "warn";
    return "fail";
  };

  const pillars: ScorePillar[] = [
    {
      id: "title_bens",
      label: "Title Click Power & BENS+IS",
      score: titlePts,
      maxScore: 30,
      status: toStatus(titlePts, 30),
      source: "BENS+IS · James Smith · Ed Lawrence · Hormozi · Jake Thomas",
      findings: titleFindings,
      fixes: titleFixes,
    },
    {
      id: "visual_stun",
      label: "Visual Stun Gun & Mobile Clarity",
      score: visualPts,
      maxScore: 30,
      status: toStatus(visualPts, 30),
      source: "Kallaway · Paddy Galloway · Daniel Faraday · Ed 240x135 Audit",
      findings: visualFindings,
      fixes: visualFixes,
    },
    {
      id: "synergy_gap",
      label: "Title-Thumbnail Synergy & Curiosity Gap",
      score: synergyPts,
      maxScore: 20,
      status: toStatus(synergyPts, 20),
      source: "Faraday Anchor/Bet/Tension · Kallaway 3-Step Flow · Aprilynne Alter",
      findings: synergyFindings,
      fixes: synergyFixes,
    },
    {
      id: "platform_safety",
      label: "2026 Platform Specs, Dead Zones & Payoff",
      score: safetyPts,
      maxScore: 20,
      status: toStatus(safetyPts, 20),
      source: "YouTube 2026 Official Specs · Olly Staniland · Ed Expectation Match",
      findings: safetyFindings,
      fixes: safetyFixes,
    },
  ];

  const totalScore = clamp(titlePts + visualPts + synergyPts + safetyPts, 0, 100);
  const grade: PackageScoreReport["grade"] =
    totalScore >= 84
      ? "Viral Ready"
      : totalScore >= 70
        ? "Strong Contender"
        : totalScore >= 52
          ? "Needs Hook"
          : "Rethink Before Filming";

  // Top prioritized fixes
  const topFixes: PackageScoreReport["topFixes"] = [];
  for (const p of [...pillars].sort((a, b) => a.score / a.maxScore - b.score / b.maxScore)) {
    for (const fix of p.fixes) {
      topFixes.push({
        priority: p.status === "fail" ? "P0" : p.status === "warn" ? "P1" : "P2",
        pillar: p.label,
        action: fix,
        expert: p.source.split("·")[0].trim(),
      });
      if (topFixes.length >= 6) break;
    }
    if (topFixes.length >= 6) break;
  }

  // Olly Staniland + Ed Lawrence stage advisor, plus YouTube Help 18997321 Dynamic Thumbnails.
  // Keep this sentence identical in artifacts/vibe-package/VibePackage.jsx.
  const dynamicThumbnailRule =
    "Dynamic Thumbnails are not Test & Compare: they run until you stop, show 2-3 different concepts to different viewers on Home and Watch Next only, and optimize watch time rather than CTR. Search, Channel, Playlists, TV, and embeds keep the designated default. Wait 24 hours or 30,000 impressions before reading Watch Time gain, run at least 7 days, and stopping locks the option with the highest recent impression share, including its paired title, as the new default. Only one experiment can run on a video.";
  const abTestAdvice: PackageScoreReport["abTestAdvice"] =
    channelStage === "small"
      ? {
          stage: "small",
          headline: "Small Channel: Use Olly Staniland's 'Big Brother' Rule (Skip Split Dilution)",
          rules: [
            "Avoid splitting scarce impressions across 3 variants unless a video is pulling rapid velocity; ship your single strongest concept.",
            "Borrow proven structural packaging patterns from larger channels in your lane (adapted from first principles, never copied verbatim).",
            "If you do run a native YouTube Test & Compare, limit it to 2 materially different thumbnails only.",
            dynamicThumbnailRule,
          ],
        }
      : channelStage === "established"
        ? {
            stage: "established",
            headline: "Established Channel: Radical Concept Split + 2-Stage Isolation",
            rules: [
              "Never test title and thumbnail simultaneously (Olly Staniland & Ed Lawrence rule: changing two variables kills causal learning).",
              "Stage 1: Test 1 familiar safe concept against 2 genuinely different concepts (not just color or font tweaks) to fight audience fatigue.",
              "Stage 2: Lock the winning visual, then test 2-3 headline/text variations. On Test & Compare, judge by Watch Time Share; stop at 12h if blowout, 3-4d if close, 5+d for a new style (deltas under ~5% are often noise).",
              "Watch for diehard-viewer skew: a weaker thumbnail clicked mostly by loyal fans can post higher AVD than a stronger broad-appeal concept pulling colder Home traffic.",
              dynamicThumbnailRule,
            ],
          }
        : {
            stage: "growing",
            headline: "Growing Channel: Isolate One Variable in YouTube Test & Compare",
            rules: [
              "Never test title and thumbnail at the same time. Test concept-level thumbnail alternatives first (not just color tweaks), then refine title wording.",
              "YouTube Test & Compare picks winners on Watch Time Share (not raw CTR), rewarding honest curiosity over hollow clickbait.",
              "Expect CTR and AVD to dip if a stronger thumbnail breaks out to colder Home traffic: watch for diehard-viewer skew where a weaker variant only gets clicked by loyal subscribers.",
              dynamicThumbnailRule,
            ],
          };

  const clause2AntiTimidityPass = !TIMID_BORING_RE.test(title) && (coreBensHits >= 1 || CURIOSITY_RE.test(title));

  return {
    totalScore,
    grade,
    clickPrinciples: {
      clause1TruthChecklist: [
        "Every number, dollar figure, and timeframe in this package is genuinely true and shown in the video.",
        "No fabricated screenshots, altered proof artifacts, or distorted official brand logos.",
        "The first 15-30 seconds confirm this exact promise so viewers think 'fair enough, it delivered.'",
      ],
      clause2AntiTimidityPass,
      clause2Note: clause2AntiTimidityPass
        ? "Passes Clause 2 anti-timidity check: carries clear tension or outcome pull."
        : "Clause 2 warning: reads timid or purely descriptive. Push tension, stakes, or specificity as far as truth allows.",
    },
    bens,
    bensHits: coreBensHits,
    faradayInterest: {
      familiarity,
      novelty,
      concreteness,
      productScore: faradayProduct,
    },
    pillars,
    truncation,
    fileSpecs,
    topFixes,
    abTestAdvice,
  };
}
