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
const CONCRETE_RE = /(\$[\d,.]+|\b\d+(\.\d+)?[%kmbx]?\b|\b(stripe|youtube|chatgpt|claude|iphone|notion|figma|harvard|netflix|prime|ai|agi|gpt)\b)/i;
const TIMID_BORING_RE = /^(how to use|introduction to|overview of|my thoughts on|tips for|a (?:practical )?guide to|a different way to|talking about|update on|should you be using|everything you need to know about)\b/i;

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
        label: "No image yet",
        detail: "Add an image to check the full package.",
      },
    ];
  }
  const issues: FileSpecIssue[] = [];
  const mb = telemetry.fileSizeBytes / (1024 * 1024);
  const tooLarge = mb > 50;
  if (!Number.isFinite(mb) || mb <= 0) {
    issues.push({ severity: "info", label: "File size unknown", detail: "Reload the original image to check its size." });
  } else issues.push({
    severity: tooLarge ? "fail" : "pass",
    label: `${mb.toFixed(2)} MB ${tooLarge ? "exceeds" : "of"} 50 MB`,
    detail: "YouTube lists 50 MB for video thumbnails on both desktop and mobile.",
  });
  const minimumMet = (isShorts ? telemetry.height : telemetry.width) >= 640;
  issues.push({
    severity: minimumMet ? "pass" : "fail",
    label: `${telemetry.width} × ${telemetry.height} px`,
    detail: isShorts ? "Shorts need at least 640px height. Aim for 2160 × 3840."
      : "Videos need at least 640px width. Aim for 3840 × 2160.",
  });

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
      label: isShorts ? "9:16 framing" : "16:9 framing",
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
  format?: "shorts" | "long";
  isShorts?: boolean;
}): PackageScoreReport {
  const title = (input.title || "").trim();
  const thumbText = (input.thumbnailText || "").trim();
  const videoJob: VideoJob = input.videoJob || "browse";
  const channelStage: ChannelStage = input.channelStage || "growing";
  const telemetry = input.telemetry || null;
  const shorts = input.isShorts ?? (input.format ? input.format === "shorts" : (telemetry?.aspectRatio ?? 1) < 0.8);
  const contextInsights: PackageScoreReport["contextInsights"] = [];

  // 1. Title strengths: big, easy, new, safe, identity and stakes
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
      tip: "Add a truthful shortcut or removed prerequisite.",
    },
    {
      key: "N",
      label: "New",
      score: newHit ? 90 : 35,
      hit: newHit,
      evidence: newHit
        ? "Introduces novelty, contrarian inversion, or timely shift."
        : "Reads familiar without a clear twist or belief inversion.",
      tip: "Break one audience assumption.",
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
        ? "Calls out a recognizable viewer situation."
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
      tip: "Give the video a stake (what the viewer loses by waiting, or the broken habit/myth).",
    },
  ];

  const coreBensHits = bens.slice(0, 4).filter((b) => b.hit).length;
  const totalBensIsHits = bens.filter((b) => b.hit).length;

  // 2. Interest estimate: Familiarity x Novelty x Concreteness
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
      (input.bet?.trim() ? 12 : 0) +
      (input.tension?.trim() ? 8 : 0) -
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
  if (shorts) truncationSpecs.unshift(["Shorts shelf", 38]);
  const truncation: SurfaceTruncationCheck[] = truncationSpecs.map(([surface, maxChars]) => ({
    ...truncatePreview(title || "(Untitled video)", maxChars),
    surface,
  }));

  // 4. Pillar 1: Title (30 pts)
  const titleFindings: string[] = [];
  const titleFixes: string[] = [];
  // A title can be compared before choosing a picture. Only its own words count.
  const concise = shorts ? 38 : 58;
  let titlePts = 0;
  if (!title) {
    titleFixes.push("Write a title that names the result someone will see.");
  } else {
    titlePts = 6;
    const signal = (points: number, reason: string) => {
      titlePts += points;
      titleFindings.push(reason);
    };
    if (words.length >= 3 && title.length <= concise) signal(5, "The title fits the main preview.");
    if (title.length > concise) {
      signal(title.length > concise + 14 ? -4 : -1, "The end may disappear on a phone.");
      titleFixes.push(`Move the result into the first ${concise} characters${shorts ? " for the Shorts shelf" : ""}.`);
    }
    if (SAFE_RE.test(title)) signal(5, "The title points to a test or example.");
    if (/\d/.test(title)) signal(5, "A number gives viewers a detail to check.");
    else if (CONCRETE_RE.test(title)) signal(2, "The title names a topic viewers can recognize.");
    else titleFixes.push("Name the thing you tried or the result you can show.");
    if (NEW_RE.test(title) || CURIOSITY_RE.test(title)) signal(5, "The wording suggests something changed.");
    if (EASY_RE.test(title)) signal(4, "The title names a shortcut or a time limit.");
    if (STAKES_RE.test(title) || IDENTITY_RE.test(title)) signal(3, "The title names a viewer or a problem.");
    if (/^(should|can|is|are|do|does|will)\b.*\?$/i.test(title)) {
      signal(-6, "A yes or no could answer the whole title.");
      titleFixes.unshift("Give the answer and leave the reason for the video.");
    }
    if (TIMID_BORING_RE.test(title) || AI_SLOP_WORDS.some(w => title.toLowerCase().includes(w))) {
      signal(-7, "The opening could describe many different videos.");
      titleFixes.unshift("Replace the introduction with what changed in your video.");
    }
    if (words.filter(w => /^[A-Z]{4,}$/.test(w)).length > 2) {
      signal(-3, "Several words compete for emphasis.");
      titleFixes.push("Keep capitals for the one word that matters most.");
    }
    if (titlePts < 15 && !titleFixes.length) titleFixes.push("Say what the viewer will learn or avoid.");
  }
  titlePts = clamp(titlePts, 0, 30);

  const visualFindings: string[] = [];
  const visualFixes: string[] = [];
  let visualPts = 0;
  if (!telemetry) {
    visualFixes.push(shorts ? "Add a 9:16 cover to check the full package." : "Add a thumbnail to check the full package.");
  } else {
    const { contrastRange, edgeDensity, wcagPeakContrast: ratio } = telemetry;
    const flat = contrastRange < 20 || (ratio !== undefined && ratio < 2.5);
    if (flat) {
      visualFindings.push("Very little of the picture separates from the background.");
      visualFixes.push("Choose a clear subject and make it lighter or darker than the background.");
    } else {
      visualPts = contrastRange >= 55 ? 17 : contrastRange >= 35 ? 12 : 6;
      if (contrastRange < 35) visualFixes.push("Darken the background or brighten the main subject.");
      if (edgeDensity <= 28 && contrastRange >= 35 && (ratio === undefined || ratio >= 3.5)) visualPts += 8;
      if (Math.min(telemetry.darkFeedEdgeDiff, telemetry.lightFeedEdgeDiff) >= 14) visualPts += 3;
      if (telemetry.peakSaturation >= 48 && telemetry.loudestColorQuadrant !== "bottom-right") visualPts += 2;
    }
    if (edgeDensity > 46) {
      visualPts = Math.min(visualPts, 8);
      visualFixes.unshift("Remove small details until one subject stands out at phone size.");
    }
    if (ratio !== undefined) {
      visualFindings.push(`${ratio < 4.5 ? "Low contrast" : "Contrast"} across the image is ${ratio}:1. Check the text separately.`);
      if (ratio < 4.5 && !flat) visualFixes.push("Increase the contrast between the words and their background.");
    }
    if (!flat && telemetry.colorHarmony === "complementary") visualFindings.push("Complementary color-wheel hues are present.");
    if (!flat && telemetry.colorHarmony === "analogous" && contrastRange < 52) visualFixes.push("Try a complementary accent on the subject to separate it from the background.");
    if (!flat && telemetry.brightestQuadrant === "bottom-right") {
      visualFindings.push("Brightest highlight sits in the bottom-right corner.");
      visualFixes.push(shorts ? "Keep important details away from the right edge and the caption." : "Move the brightest detail away from the timestamp.");
    }
    if (!shorts && !flat && telemetry.topHalfWeight !== undefined && telemetry.topHalfWeight < 28) {
      visualFindings.push(`Only ${telemetry.topHalfWeight}% of edge detail sits in the top half. TV below-the-fold rows preview only the top half until a viewer presses Down.`);
      visualFixes.push("Move a focal cue or short text into the top half so TV below-the-fold previews pull a remote press.");
    }
    // A low image score always names its measured cause, including mid-level clutter.
    const explained = flat || contrastRange < 35 || edgeDensity > 46 || (ratio !== undefined && ratio < 4.5);
    if (visualPts < 15 && !explained) {
      visualFixes.unshift(edgeDensity > 28
        ? "Simplify to one subject and fewer words so it reads at phone size."
        : "Raise the contrast between the subject and the background.");
    }
  }

  // 6. Pillar 3: Title and image (20 pts)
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
      synergyFixes.push("Cut thumbnail copy down to four words. Move context into the title.");
    }

    if (thumbTokens.length > 0 && titleTokens.length > 0) {
      const shared = thumbTokens.filter((t) => titleTokens.includes(t));
      const overlapRatio = shared.length / thumbTokens.length;
      if (overlapRatio >= 0.6) {
        synergyPts -= 4;
        synergyFindings.push(
          `High title/thumbnail redundancy (${Math.round(overlapRatio * 100)}% overlap: "${shared.join(", ")}").`
        );
        synergyFixes.push("Stop repeating title words in the thumbnail. Use the thumbnail for the visual twist, emotion, or proof.");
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

  if (faradayProduct >= 62) synergyPts += 3;
  else if (title) {
    const weakest = Math.min(familiarity, novelty, concreteness);
    synergyFixes.push(weakest === novelty
      ? "Show what was surprising about the result."
      : weakest === concreteness ? "Show a specific result or example in the picture."
      : "Name the topic so a new viewer can recognize it.");
  }
  synergyPts = telemetry && title ? clamp(synergyPts, 0, 20) : 0;

  const safetyFindings: string[] = [];
  const safetyFixes: string[] = [];
  const fileSpecs = evaluateFileSpecs(telemetry, shorts);
  const hasSpecFail = fileSpecs.some(f => f.severity === "fail");
  let safetyPts = 0;
  if (telemetry) {
    safetyPts = hasSpecFail ? 0 : 16;
    for (const issue of fileSpecs.filter(f => f.severity === "fail")) safetyFixes.push(issue.detail);
    if (fileSpecs.some(f => f.severity === "warn")) {
      safetyPts -= 5;
      safetyFixes.push(shorts ? "Use a vertical 9:16 frame for this cover." : "Use a wide 16:9 image for this thumbnail.");
    }
    const risk = shorts ? telemetry.shortsRisk : telemetry.deadZoneRisk;
    if (risk !== undefined && risk <= 26) safetyPts += 3;
    else {
      safetyPts -= 3;
      safetyFixes.push(shorts ? "Keep text away from the buttons on the right and the caption at the bottom."
        : "Keep the bottom-right corner clear for the timestamp.");
    }
  }

  const summaryCombined = `${input.videoSummary || ""} ${input.verifiedProof || ""}`.trim();
  if (summaryCombined) {
    const summaryTokens = tokenize(summaryCombined);
    const titleMatches = titleTokens.filter((t) => summaryTokens.includes(t));
    const alignmentRatio = titleTokens.length ? titleMatches.length / titleTokens.length : 0;
    const summaryNums = summaryCombined.match(/\$[\d,.]+[kmb]?|\b\d+(?:\.\d+)?[%kmbx]?\b/gi) || [];
    const titleNums = title.match(/\$[\d,.]+[kmb]?|\b\d+(?:\.\d+)?[%kmbx]?\b/gi) || [];

    if (alignmentRatio >= 0.25 || summaryTokens.length < 4) {
      safetyPts += 2;
      const msg = `The title and summary share words (${Math.round(alignmentRatio * 100)}% topic match with your video summary).`;
      safetyFindings.push(msg);
      contextInsights.push({ type: "pass", text: msg });
    } else {
      safetyPts -= 2;
      const msg = "Low topic overlap between title and Video Summary: verify you are not promising a different video.";
      safetyFindings.push(msg);
      safetyFixes.push("Align the title's main promise directly with what the video actually delivers.");
      contextInsights.push({ type: "warn", text: msg });
    }

    if (summaryNums.length > 0 && titleNums.length === 0) {
      const msg = `Untapped proof inside your Video Summary (${summaryNums.slice(0, 3).join(", ")}) is missing from the title.`;
      safetyFindings.push(msg);
      safetyFixes.push(`Pull verified specifics from your video (${summaryNums.slice(0, 2).join(", ")}) into the title or thumbnail.`);
      contextInsights.push({ type: "opportunity", text: msg });
    }

    const ungroundedNums = titleNums.filter(
      (n) => !summaryNums.some((sn) => sn.toLowerCase() === n.toLowerCase())
    );
    if (ungroundedNums.length > 0 && summaryCombined.length > 35) {
      const msg = `The title cites ${ungroundedNums.join(", ")} not listed in your Video Summary/Proof. Confirm it is proven in the video.`;
      safetyFindings.push(msg);
      contextInsights.push({ type: "warn", text: msg });
    }
  }

  if (input.openingLines?.trim() && /welcome back to (my|the) channel|hey guys|what's up everyone/i.test(input.openingLines)) {
    safetyPts -= 3;
    safetyFixes.push("Start with the result in the title. Cut the greeting.");
  }
  if (videoJob === "business" && !identityHit && !safeHit) safetyFixes.push("Name the buyer or show a result they can check.");
  if (videoJob === "search" && !/^(how|why|best|top|\d+|fix|build|create|make|guide|tutorial|review)/i.test(title)) safetyFixes.push("Put the phrase viewers search for first.");
  safetyPts = telemetry ? clamp(safetyPts, 0, 20) : 0;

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
      label: "Title",
      score: titlePts,
      maxScore: 30,
      status: toStatus(titlePts, 30),
      source: "Title wording",
      findings: titleFindings,
      fixes: titleFixes,
    },
    {
      id: "visual_stun",
      label: "Phone readability",
      score: visualPts,
      maxScore: 30,
      status: toStatus(visualPts, 30),
      source: "Image contrast and detail",
      findings: visualFindings,
      fixes: visualFixes,
    },
    {
      id: "synergy_gap",
      label: "Title and image",
      score: synergyPts,
      maxScore: 20,
      status: toStatus(synergyPts, 20),
      source: "Title and picture",
      findings: synergyFindings,
      fixes: synergyFixes,
    },
    {
      id: "platform_safety",
      label: "File, framing and opening",
      score: safetyPts,
      maxScore: 20,
      status: toStatus(safetyPts, 20),
      source: "File and framing",
      findings: safetyFindings,
      fixes: safetyFixes,
    },
  ];

  const incomplete = !title || !telemetry;
  const cap = hasSpecFail || visualPts < 10 ? 45
    : visualPts < 15 || titlePts < 12 || fileSpecs.some(f => f.severity === "warn") ? 65 : 100;
  const rawScore = titlePts + visualPts + synergyPts + safetyPts;
  const totalScore = incomplete ? null : clamp(rawScore, 0, cap);
  const grade: PackageScoreReport["grade"] = totalScore === null ? (title ? "Title only" : "Incomplete")
    : totalScore >= 84 ? "Strong" : totalScore >= 70 ? "Strong Contender"
    : totalScore >= 52 ? "Needs Hook" : "Rethink Before Filming";

  // Top prioritized fixes. A pillar that caps the total leads, so the first fix explains the cap.
  const capping = (p: ScorePillar) => !incomplete && rawScore > cap && (
    (p.id === "visual_stun" && visualPts < 15) || (p.id === "title_bens" && titlePts < 12) ||
    (p.id === "platform_safety" && (hasSpecFail || fileSpecs.some(f => f.severity === "warn"))));
  const topFixes: PackageScoreReport["topFixes"] = [];
  for (const p of [...pillars].sort((a, b) => Number(capping(b)) - Number(capping(a)) || a.score / a.maxScore - b.score / b.maxScore)) {
    for (const fix of p.fixes) {
      topFixes.push({
        priority: p.status === "fail" || capping(p) ? "P0" : p.status === "warn" ? "P1" : "P2",
        pillar: p.label,
        action: fix,
        expert: p.source.split("·")[0].trim(),
      });
      if (topFixes.length >= 6) break;
    }
    if (topFixes.length >= 6) break;
  }

  // YouTube Help 18997321, plus the December 2026 rollout notes from YouTube Insider.
  const dynamicThumbnailRule =
    "Dynamic Thumbnails are not Test & Compare: they run until you stop, show 2-3 different concepts to different viewers on Home and Watch Next only, and optimize watch time rather than click rate. Search, Channel, Playlists, TV, and embeds keep the designated default. Wait 24 hours or 30,000 impressions before reading Watch Time gain, run at least 7 days, and stopping locks the option with the highest recent impression share, including its paired title, as the new default. Only one experiment can run on a video.";
  const dynamicThumbnailSetupRule =
    "Set Dynamic Thumbnails under Experiments in YouTube Studio on desktop. Pair clearly different concepts, such as a familiar face for returning viewers and a product or topic shot for people who do not know you yet. Prefer subject versus object or close-up versus long shot over shirt-color tweaks. You can pause one option or lock a single thumbnail at any time. Studio reports each option's recent audience share.";
  const abTestAdvice: PackageScoreReport["abTestAdvice"] = shorts ? {
    stage: channelStage, headline: "Check the cover at phone size",
    rules: ["Pick a frame that tells the story with the sound off.", "Keep the subject clear of the buttons and captions. Check it in Shorts."]
  } :
    channelStage === "small"
      ? {
          stage: "small",
          headline: "Start with one strong choice",
          rules: [
            "Avoid splitting scarce impressions across 3 variants unless a video is pulling rapid velocity; ship your single strongest concept.",
            "Borrow proven structural packaging patterns from larger channels in your lane (adapted from first principles, never copied verbatim).",
            "If you do run a native YouTube Test & Compare, limit it to 2 materially different thumbnails only.",
            dynamicThumbnailRule,
            dynamicThumbnailSetupRule,
          ],
        }
      : channelStage === "established"
        ? {
            stage: "established",
            headline: "Established Channel: Radical Concept Split + 2-Stage Isolation",
            rules: [
              "Never test title and thumbnail simultaneously: if a combined pair wins, you cannot tell which element drove watch time.",
              "Stage 1: Test 1 familiar safe concept against 2 genuinely different concepts (not just color or font tweaks) to fight audience fatigue.",
              "Stage 2: If the video is already performing well after Test 1, skip a second test. Otherwise lock the winning visual and test 2-3 titles. On Test & Compare, judge by Watch Time Share; editing the title or thumbnail manually mid-test stops the experiment automatically.",
              "Loyal fans can skew a test: a weaker thumbnail clicked mostly by them can show a longer average view time than a stronger one that reaches new viewers on Home.",
              dynamicThumbnailRule,
              dynamicThumbnailSetupRule,
            ],
          }
        : {
            stage: "growing",
            headline: "Growing Channel: Isolate One Variable in YouTube Test & Compare",
            rules: [
              "Never test title and thumbnail at the same time: isolate visual concepts first (not color tweaks), then test title wording only if the video still needs lift.",
              "YouTube Test & Compare picks winners on watch time share, not click rate, so honest curiosity beats hollow clickbait. Editing a title or thumbnail manually during a run stops the test automatically.",
              "Expect click rate and average view time to dip when a stronger thumbnail reaches new viewers on Home. A weaker one clicked only by loyal subscribers can look better than it is.",
              dynamicThumbnailRule,
              dynamicThumbnailSetupRule,
            ],
          };

  const clause2AntiTimidityPass = !TIMID_BORING_RE.test(title) && (coreBensHits >= 1 || CURIOSITY_RE.test(title));

  return {
    totalScore,
    titleScore: Math.round(titlePts * 100 / 30),
    contextInsights,
    grade,
    clickPrinciples: {
      clause1TruthChecklist: [
        "Every number, dollar figure, and timeframe in this package is genuinely true and shown in the video.",
        "No fabricated screenshots, altered proof artifacts, or distorted official brand logos.",
        "The first 15-30 seconds confirm this exact promise so viewers think 'fair enough, it delivered.'",
      ],
      clause2AntiTimidityPass,
      clause2Note: clause2AntiTimidityPass
        ? "The title earns the click: it carries clear tension or a result."
        : "The title reads timid or only descriptive. Push tension, stakes or detail as far as the truth allows.",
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
