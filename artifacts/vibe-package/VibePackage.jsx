import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import {
  Upload,
  Sparkles,
  Sun,
  Moon,
  Eye,
  EyeOff,
  Check,
  Copy,
  Download,
  Trash2,
  Plus,
  Undo2,
  Circle,
  Square,
  ArrowUpRight,
  MapPin,
  Pencil,
  Mic,
  MicOff,
  Shuffle,
  Monitor,
  Smartphone,
  Search,
  ListVideo,
  Tv,
  Columns,
  Layers,
  Zap,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Info,
  Target,
  Lightbulb,
  Flame,
  Star,
  X,
  RefreshCw,
  Keyboard,
  FileJson,
  Maximize2,
  Wand2,
  MoreVertical,
  Play,
  ThumbsUp,
  MessageSquare,
  Share2,
  Home,
  Bell,
  Cast,
  Clock,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  FileText,
  Radio,
  ArrowLeftRight,
} from "lucide-react";

/* ============================================================================
   CONSTANTS, EXPERT RUBRIC & COMPETITOR FEED DATA (100% ZERO-CDN LOCAL)
   ============================================================================ */

const STORAGE_THEME_KEY = "vibe-package-theme";
const STORAGE_YT_THEME_KEY = "vibe-package-yt-theme";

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

const DRAW_TOOLS = [
  { id: "circle", label: "Circle", shortcut: "C", icon: Circle },
  { id: "arrow", label: "Arrow", shortcut: "A", icon: ArrowUpRight },
  { id: "box", label: "Box", shortcut: "B", icon: Square },
  { id: "pin", label: "Pin", shortcut: "M", icon: MapPin },
  { id: "freehand", label: "Draw", shortcut: "P", icon: Pencil },
];

const MARK_COLORS = [
  { id: "mint", hex: "#72DFA5", label: "Mint" },
  { id: "red", hex: "#FF4D4D", label: "Alert Red" },
  { id: "amber", hex: "#FBBF24", label: "Amber" },
  { id: "white", hex: "#FFFFFF", label: "White" },
];

const FEEDBACK_CATEGORIES = [
  { id: "subject", label: "Subject / Face", color: "#72DFA5" },
  { id: "text", label: "Text / Readability", color: "#38BDF8" },
  { id: "contrast", label: "Contrast / Lighting", color: "#F59E0B" },
  { id: "clutter", label: "Clutter / Simplify", color: "#FB7185" },
  { id: "curiosity", label: "Curiosity / Twist", color: "#A78BFA" },
  { id: "deadzone", label: "Dead Zone / Crop", color: "#EF4444" },
  { id: "title_sync", label: "Title Sync", color: "#34D399" },
  { id: "other", label: "Other", color: "#94A3B8" },
];

const EXPERT_CHIPS = [
  { label: "Cut to <=3 elements", category: "clutter", text: "Remove secondary clutter so 3 large focal elements max carry the frame at phone size (Paddy Galloway / Kallaway)." },
  { label: "Clear timestamp zone", category: "deadzone", text: "Move text or focal detail out of YouTube's bottom-right duration pill collision area." },
  { label: "Loudest color on twist", category: "contrast", text: "Shift the highest color saturation onto the twist element, not the shirt or background (Daniel Faraday colour rule)." },
  { label: "Stop repeating title", category: "title_sync", text: "Replace repeated title words in the thumbnail with the silent visual twist, proof, or emotional reaction." },
  { label: "Boost squint contrast", category: "contrast", text: "Deepen background shadows and lift subject separation so it survives the grayscale and 240x135 phone squint test." },
  { label: "Sharpen curiosity gap", category: "curiosity", text: "Withhold one key answer visually so the thumbnail sparks an immediate 'wait, how?' question." },
  { label: "Swap generic art for proof", category: "subject", text: "Replace generic decorative graphics with a real recognizable artifact, UI receipt, or authentic before/after." },
  { label: "Match face emotion", category: "subject", text: "Match facial expression directly to the emotional promise of the title (calm authority or genuine tension, not fake shock)." },
  { label: "Mid-action over static", category: "curiosity", text: "Freeze the frame right before an outcome or mid-action so the viewer has an immediate 'what happens next?' cliffhanger." },
  { label: "Complementary color pop", category: "contrast", text: "Separate subject and backdrop using opposite color-wheel hues (e.g., blue/orange or red/green) instead of blending similar tones." },
];

const PROMPT_TARGETS = [
  { id: "skill", label: "Claude / Vibe Package Skill" },
  { id: "any_ai", label: "Any AI Chat (ChatGPT / Gemini / Grok)" },
  { id: "image_gen", label: "Image Generator Patch Prompt" },
  { id: "designer", label: "Designer Brief (Faraday Step 6)" },
];

const SURFACES = [
  { id: "home", label: "Home Feed", icon: Home },
  { id: "phone", label: "iPhone", icon: Smartphone },
  { id: "search", label: "Search", icon: Search },
  { id: "sidebar", label: "Sidebar", icon: ListVideo },
  { id: "all", label: "All 11 Views", icon: Layers },
  { id: "shorts", label: "Shorts", icon: Play },
  { id: "tv", label: "TV", icon: Tv },
  { id: "compare", label: "A/B Compare", icon: Columns },
];

const LENSES = [
  { id: "normal", label: "Normal", desc: "Standard preview" },
  { id: "squint", label: "Squint Blur", desc: "0.5s phone peripheral glance test" },
  { id: "grayscale", label: "Grayscale", desc: "Tonal contrast without color crutches" },
  { id: "saliency", label: "Saturation Map", desc: "Faraday rule: where the eye lands first" },
  { id: "deadzone", label: "Dead Zones", desc: "Timestamp pill, hover icons & safe margins" },
  { id: "thirds", label: "Rule of Thirds", desc: "Composition grid & focal intersections" },
];

const CURATED_FEEDS = {
  ai_tech: {
    label: "AI & Tech",
    chips: ["All", "AI Agents", "Coding", "YouTube", "Recently uploaded", "New to you"],
    cards: [
      {
        id: "c_ai_1",
        title: "I Built an Autonomous Coding Team for $0/mo (Live Demo)",
        channel: "Signal Stack",
        views: "284K views",
        age: "2 days ago",
        duration: "18:42",
        verified: true,
        avatarColor: "#2563EB",
        avatarInitials: "SS",
        palette: ["#0B1020", "#1E3A8A", "#38BDF8"],
        thumbTag: "LIVE BENCHMARK",
        thumbHeadline: "$0/MO STACK",
      },
      {
        id: "c_ai_2",
        title: "Why Local AI Models Just Beat Cloud APIs on Latency",
        channel: "Hardware Bench",
        views: "191K views",
        age: "5 days ago",
        duration: "13:15",
        verified: true,
        avatarColor: "#EA580C",
        avatarInitials: "HB",
        palette: ["#1C1917", "#7C2D12", "#FB923C"],
        thumbTag: "4.2x FASTER",
        thumbHeadline: "CLOUD IS SLOW",
      },
      {
        id: "c_ai_3",
        title: "Stop Using Prompt Templates (Build Context Files Instead)",
        channel: "Dev Architecture",
        views: "412K views",
        age: "1 week ago",
        duration: "11:04",
        verified: true,
        avatarColor: "#7C3AED",
        avatarInitials: "DA",
        palette: ["#140F24", "#4C1D95", "#C4B5FD"],
        thumbTag: "NEW WORKFLOW",
        thumbHeadline: "DELETE PROMPTS",
      },
      {
        id: "c_ai_4",
        title: "I Gave 3 AI Agents the Exact Same SaaS Spec for 48 Hours",
        channel: "Build Log",
        views: "96K views",
        age: "19 hours ago",
        duration: "22:18",
        verified: false,
        avatarColor: "#059669",
        avatarInitials: "BL",
        palette: ["#071712", "#065F46", "#34D399"],
        thumbTag: "HEAD TO HEAD",
        thumbHeadline: "48HR TEST",
      },
      {
        id: "c_ai_5",
        title: "The Uncomfortable Truth About Wrapper Startups in 2026",
        channel: "Founder Telemetry",
        views: "528K views",
        age: "3 weeks ago",
        duration: "16:09",
        verified: true,
        avatarColor: "#DC2626",
        avatarInitials: "FT",
        palette: ["#1A0B0B", "#7F1D1D", "#F87171"],
        thumbTag: "DATA REPORT",
        thumbHeadline: "92% DEAD",
      },
    ],
  },
  business: {
    label: "Business & Creators",
    chips: ["All", "YouTube Growth", "Marketing", "Podcasts", "Recently uploaded", "Watched"],
    cards: [
      {
        id: "c_biz_1",
        title: "How Everything Changes After $5,000/Month From One Offer",
        channel: "Operator Notes",
        views: "164K views",
        age: "4 days ago",
        duration: "19:33",
        verified: true,
        avatarColor: "#15803D",
        avatarInitials: "ON",
        palette: ["#0D1510", "#14532D", "#86EFAC"],
        thumbTag: "REVENUE PROOF",
        thumbHeadline: "$5K/MO SHIFT",
      },
      {
        id: "c_biz_2",
        title: "Why High Views Are Quietly Hurting Small Business Channels",
        channel: "Studio Strategy",
        views: "89K views",
        age: "6 days ago",
        duration: "15:20",
        verified: true,
        avatarColor: "#B91C1C",
        avatarInitials: "SS",
        palette: ["#191010", "#7F1D1D", "#FCA5A5"],
        thumbTag: "DON'T CHASE VIRAL",
        thumbHeadline: "NO VIEWS NEEDED",
      },
      {
        id: "c_biz_3",
        title: "I Audited 50 Creator Funnels: The 1 Page Making 80% of Sales",
        channel: "Conversion Lab",
        views: "310K views",
        age: "2 weeks ago",
        duration: "24:41",
        verified: true,
        avatarColor: "#0284C7",
        avatarInitials: "CL",
        palette: ["#0B1722", "#075985", "#7DD3FC"],
        thumbTag: "50 AUDITS",
        thumbHeadline: "80% OF SALES",
      },
      {
        id: "c_biz_4",
        title: "Give Me 9 Minutes, I'll Fix Your YouTube Packaging System",
        channel: "Click Science",
        views: "640K views",
        age: "1 month ago",
        duration: "9:55",
        verified: true,
        avatarColor: "#D97706",
        avatarInitials: "CS",
        palette: ["#1F1A14", "#92400E", "#FCD34D"],
        thumbTag: "CHECKLIST",
        thumbHeadline: "CLICK-MAXXING",
      },
      {
        id: "c_biz_5",
        title: "The Boring Solo Business Model Nobody Talks About",
        channel: "Margin Daily",
        views: "221K views",
        age: "8 days ago",
        duration: "14:08",
        verified: false,
        avatarColor: "#4F46E5",
        avatarInitials: "MD",
        palette: ["#111326", "#312E81", "#A5B4FC"],
        thumbTag: "HIGH MARGIN",
        thumbHeadline: "1 PERSON",
      },
    ],
  },
  finance: {
    label: "Finance & Productivity",
    chips: ["All", "Investing", "Deep Work", "Habits", "Recently uploaded", "New to you"],
    cards: [
      {
        id: "c_fin_1",
        title: "How I Stick To Deep Work Without Relying On Motivation",
        channel: "Paper & Focus",
        views: "492K views",
        age: "11 days ago",
        duration: "12:47",
        verified: true,
        avatarColor: "#0F766E",
        avatarInitials: "PF",
        palette: ["#141918", "#115E59", "#5EEAD4"],
        thumbTag: "ZERO WILLPOWER",
        thumbHeadline: "NO DISCIPLINE",
      },
      {
        id: "c_fin_2",
        title: "This Pocket Notebook Slowly Replaced My Smartphone",
        channel: "Analog Lab",
        views: "340K views",
        age: "3 weeks ago",
        duration: "10:19",
        verified: true,
        avatarColor: "#9A3412",
        avatarInitials: "AL",
        palette: ["#1C1510", "#7C2D12", "#FDBA74"],
        thumbTag: "30 DAY TEST",
        thumbHeadline: "NO PHONE",
      },
      {
        id: "c_fin_3",
        title: "The $100K Rule Most High Earners Learn 10 Years Too Late",
        channel: "Compound Desk",
        views: "780K views",
        age: "1 month ago",
        duration: "17:12",
        verified: true,
        avatarColor: "#1D4ED8",
        avatarInitials: "CD",
        palette: ["#0C1324", "#1E40AF", "#93C5FD"],
        thumbTag: "NET WORTH MATH",
        thumbHeadline: "FIRST $100K",
      },
      {
        id: "c_fin_4",
        title: "I Tracked Every Minute for 90 Days: Where 22 Hours Vanished",
        channel: "Time Audit",
        views: "128K views",
        age: "5 days ago",
        duration: "14:51",
        verified: false,
        avatarColor: "#BE123C",
        avatarInitials: "TA",
        palette: ["#1E0F14", "#881337", "#FDA4AF"],
        thumbTag: "REAL RECEIPT",
        thumbHeadline: "-22 HRS/WK",
      },
      {
        id: "c_fin_5",
        title: "Why Index Funds Feel Slow Until Year 7 (Visual Proof)",
        channel: "Clear Capital",
        views: "205K views",
        age: "9 days ago",
        duration: "11:38",
        verified: true,
        avatarColor: "#4D7C0F",
        avatarInitials: "CC",
        palette: ["#121A0B", "#365314", "#BEF264"],
        thumbTag: "YEAR 7 INFLECTION",
        thumbHeadline: "THE CURVE",
      },
    ],
  },
  entertainment: {
    label: "Entertainment & Doc",
    chips: ["All", "Challenges", "Documentaries", "Cars", "Recently uploaded", "Trending"],
    cards: [
      {
        id: "c_ent_1",
        title: "I Survived 72 Hours on a $10 Budget in the Most Expensive City",
        channel: "Field Run",
        views: "1.8M views",
        age: "3 days ago",
        duration: "21:14",
        verified: true,
        avatarColor: "#EA580C",
        avatarInitials: "FR",
        palette: ["#1E120A", "#9A3412", "#FDBA74"],
        thumbTag: "72 HOURS",
        thumbHeadline: "$10 TOTAL",
      },
      {
        id: "c_ent_2",
        title: "I Bought the Cheapest Wrecked Supercar at Auction (Big Mistake?)",
        channel: "Garage Rebuild",
        views: "2.4M views",
        age: "6 days ago",
        duration: "34:05",
        verified: true,
        avatarColor: "#DC2626",
        avatarInitials: "GR",
        palette: ["#190B0B", "#991B1B", "#FCA5A5"],
        thumbTag: "SALVAGE BUILD",
        thumbHeadline: "WRECKED",
      },
      {
        id: "c_ent_3",
        title: "The Strange Psychology of People Who Never Post Photos",
        channel: "Quiet Frame",
        views: "910K views",
        age: "2 weeks ago",
        duration: "16:28",
        verified: true,
        avatarColor: "#6D28D9",
        avatarInitials: "QF",
        palette: ["#120D21", "#5B21B6", "#DDD6FE"],
        thumbTag: "DEEP DIVE",
        thumbHeadline: "ZERO POSTS",
      },
      {
        id: "c_ent_4",
        title: "We Tested 100-Year-Old Survival Gear vs Modern Titanium",
        channel: "Outpost Lab",
        views: "1.1M views",
        age: "1 week ago",
        duration: "19:49",
        verified: true,
        avatarColor: "#047857",
        avatarInitials: "OL",
        palette: ["#091A14", "#065F46", "#6EE7B7"],
        thumbTag: "1926 VS 2026",
        thumbHeadline: "100 YRS OLD",
      },
      {
        id: "c_ent_5",
        title: "Why Every Movie Looks Darker Than It Did 20 Years Ago",
        channel: "Cinema Lens",
        views: "645K views",
        age: "4 days ago",
        duration: "15:02",
        verified: true,
        avatarColor: "#0369A1",
        avatarInitials: "CL",
        palette: ["#0A1520", "#0C4A6E", "#7DD3FC"],
        thumbTag: "VISUAL ESSAY",
        thumbHeadline: "TOO DARK?",
      },
    ],
  },
};

/* ============================================================================
   UTILITIES: SCORING ENGINE, CANVAS TELEMETRY, SAMPLE GENERATOR, CLAUDE HOOKS
   ============================================================================ */

function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, Math.round(n)));
}

function tokenize(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9$%'\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function truncatePreview(title, maxChars) {
  const clean = (title || "").trim();
  const truncated = clean.length > maxChars;
  return {
    maxCharsApprox: maxChars,
    truncated,
    preview: truncated ? clean.slice(0, Math.max(1, maxChars - 1)).trimEnd() + "..." : clean,
  };
}

function evaluateFileSpecs(telemetry, isShorts = false) {
  if (!telemetry) {
    return [
      {
        severity: "info",
        label: "No thumbnail loaded yet",
        detail: "Drop, paste (Cmd+V), or click Try Sample Package to run 2026 YouTube spec and pixel checks.",
      },
    ];
  }
  const issues = [];
  const mb = telemetry.fileSizeBytes / (1024 * 1024);
  const tooLarge = mb > 50;
  issues.push({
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
        ? "Shorts covers expect 9:16 (0.56:1). Other ratios crop unpredictably in mobile shelves."
        : "Standard YouTube expects 16:9 (1.78:1). Non-16:9 images add black bars or crop edges.",
    });
  } else {
    issues.push({
      severity: "pass",
      label: isShorts ? "9:16 framing" : "16:9 framing",
      detail: "Matches native YouTube frame geometry cleanly.",
    });
  }
  return issues;
}

function scorePackage(input) {
  const title = (input.title || "").trim();
  const thumbText = (input.thumbnailText || "").trim();
  const videoJob = input.videoJob || "browse";
  const channelStage = input.channelStage || "growing";
  const telemetry = input.telemetry || null;

  const bigHit = BIG_RE.test(title) || BIG_RE.test(thumbText);
  const easyHit = EASY_RE.test(title) || EASY_RE.test(thumbText);
  const newHit = NEW_RE.test(title) || NEW_RE.test(thumbText);
  const safeHit = SAFE_RE.test(title) || SAFE_RE.test(thumbText);
  const identityHit = IDENTITY_RE.test(title);
  const stakesHit = STAKES_RE.test(title) || STAKES_RE.test(thumbText);

  const bens = [
    {
      key: "B",
      label: "Big",
      score: bigHit ? 88 : title.length > 15 ? 42 : 20,
      hit: bigHit,
      evidence: bigHit ? "Clear outcome scale, stakes, or tangible magnitude." : "No explicit magnitude or outcome scale detected.",
      tip: "Anchor the payoff in a concrete, truthful scale (time, money, transformation) instead of vague adjectives.",
    },
    {
      key: "E",
      label: "Easy",
      score: easyHit ? 88 : 38,
      hit: easyHit,
      evidence: easyHit ? "Lowers friction via removed prerequisite, fast timeframe, or clear system." : "Effort/friction path is unspecified.",
      tip: "Pair the desired outcome with a removed assumed burden (Ed Lawrence: '[Outcome] without [believed requirement]').",
    },
    {
      key: "N",
      label: "New",
      score: newHit ? 90 : 35,
      hit: newHit,
      evidence: newHit ? "Signals novelty, fresh mechanism, or contrarian belief inversion." : "Reads familiar without a clear twist.",
      tip: "Introduce novelty through a familiar anchor (Faraday belief inversion).",
    },
    {
      key: "S",
      label: "Safe",
      score: safeHit ? 90 : AI_SLOP_WORDS.some((w) => title.toLowerCase().includes(w)) ? 28 : 55,
      hit: safeHit,
      evidence: safeHit ? "Grounded in first-person proof, test, real numbers, or named system." : "Relies on claim without visible proof framing.",
      tip: "Add real lived receipts ('I tested...', exact count, actual demo) so cold viewers trust the click.",
    },
    {
      key: "I",
      label: "Identity",
      score: identityHit ? 86 : 45,
      hit: identityHit,
      evidence: identityHit ? "Calls out a specific viewer situation ('Theory of Gary')." : "General framing without explicit audience cue.",
      tip: "For business/authority videos, name the buyer situation so the right viewers click.",
    },
    {
      key: "K",
      label: "Stakes",
      score: stakesHit ? 88 : 40,
      hit: stakesHit,
      evidence: stakesHit ? "Establishes clear consequence or names a real enemy/myth." : "Low perceived cost of scrolling past.",
      tip: "Paddy Galloway rule: give the video a stake (what viewers lose by waiting or doing it wrong).",
    },
  ];

  const coreBensHits = bens.slice(0, 4).filter((b) => b.hit).length;
  const totalBensIsHits = bens.filter((b) => b.hit).length;

  const words = title.split(/\s+/).filter(Boolean);
  const hasConcrete = CONCRETE_RE.test(title) || /\d/.test(title) || /\d/.test(thumbText);
  const familiarity = clamp(
    (words.length >= 4 ? 62 : 35) +
      (identityHit ? 18 : 0) +
      (input.anchor && input.anchor.trim() ? 15 : 0) +
      (title.length >= 20 && title.length <= 72 ? 8 : 0),
    15,
    98
  );
  const novelty = clamp(
    (newHit ? 52 : 22) +
      (CURIOSITY_RE.test(title) ? 24 : 0) +
      (stakesHit ? 14 : 0) +
      (input.bet && input.bet.trim() ? 12 : 0) -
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

  const truncation = [
    ["Desktop Home Grid", 64],
    ["Mobile Home Full-Width", 58],
    ["Desktop Watch Sidebar", 52],
    ["Channel Large (1-line)", 48],
    ["Mobile Column", 42],
    ["Desktop Search", 72],
    ["TV / Living Room", 68],
  ].map(([surface, maxChars]) => ({
    surface,
    ...truncatePreview(title || "(Untitled video)", maxChars),
  }));

  // Pillar 1: Title Click Power & BENS+IS (30 pts)
  const titleFindings = [];
  const titleFixes = [];
  let titlePts = 14;
  if (!title) {
    titlePts = 0;
    titleFindings.push("Title is empty.");
    titleFixes.push("Write a 40-58 character title anchored on one clear desire, tension, or contrarian verdict.");
  } else {
    if (title.length >= 32 && title.length <= 58) {
      titlePts += 5;
      titleFindings.push(`Scannable length (${title.length} chars) fits Desktop Home and Mobile cleanly.`);
    } else if (title.length > 58 && title.length <= 72) {
      titlePts += 2;
      titleFindings.push(`Length is ${title.length} chars: fits Search/Desktop, clips in Sidebar and Mobile Column.`);
      titleFixes.push("Front-load the hook into the first 42-48 characters so narrow surfaces never cut off the twist.");
    } else if (title.length > 72) {
      titlePts -= 2;
      titleFindings.push(`Long title (${title.length} chars) truncates across Home, Mobile, and Sidebar.`);
      titleFixes.push("Trim filler words toward 45-58 characters while keeping the concrete promise upfront.");
    } else {
      titlePts += 2;
      titleFindings.push(`Short title (${title.length} chars): strong if the thumbnail carries clear visual context.`);
    }

    if (coreBensHits >= 2) {
      titlePts += 6;
      titleFindings.push(`Hits ${coreBensHits}/4 core BENS triggers (${bens.slice(0, 4).filter((b) => b.hit).map((b) => b.label).join(", ")}).`);
    } else if (coreBensHits === 1 || totalBensIsHits >= 2) {
      titlePts += 3;
      titleFindings.push(`Hits ${coreBensHits}/4 core BENS (${totalBensIsHits}/6 BENS+IS). Room for sharper tension or proof.`);
      titleFixes.push("Layer one more natural BENS trigger (e.g., Big outcome + Easy removed prerequisite or Safe proof).");
    } else {
      titlePts -= 2;
      titleFindings.push("0 core BENS triggers detected (reads descriptive/flat).");
      titleFixes.push("Add 1-2 natural BENS triggers: Big outcome, Easy shortcut, New inversion, or Safe concrete proof.");
    }

    const isWeakQuestion = /\?$/.test(title) && /^(should|can|is|are|do|does|will)\b/i.test(title);
    if (isWeakQuestion) {
      titlePts -= 3;
      titleFindings.push("Yes/no question shifts work onto the viewer (outliers favor declarative verdicts).");
      titleFixes.push("Convert the yes/no question into a decisive verdict or curiosity gap (James Smith Electrolytes case).");
    } else if (CURIOSITY_RE.test(title)) {
      titlePts += 4;
      titleFindings.push("Creates a clear curiosity loop or tension gap without giving away the answer.");
    }

    if (/\s(and|&)\s/i.test(title) && words.length > 7) {
      titlePts -= 2;
      titleFindings.push("Contains 'and'/'&', which can split focus across two subjects.");
      titleFixes.push("Narrow to one unmistakable subject (Jake Thomas / Paddy Galloway single-subject rule).");
    }

    if (hasConcrete) {
      titlePts += 3;
      titleFindings.push("Uses concrete numbers, named tools, or falsifiable specifics.");
    } else {
      titleFixes.push("Pull a real number, timeframe, or named artifact from your video into the title.");
    }

    const foundSlop = AI_SLOP_WORDS.filter((w) => title.toLowerCase().includes(w));
    if (foundSlop.length > 0) {
      titlePts -= 4;
      titleFindings.push(`AI-slop / hype phrases flagged: "${foundSlop.join('", "')}".`);
      titleFixes.push(`Replace generic hype (${foundSlop.join(", ")}) with plain, specific language.`);
    }
    const capsWords = words.filter((w) => w.length >= 4 && w === w.toUpperCase() && /[A-Z]/.test(w));
    if (capsWords.length > 2) {
      titlePts -= 2;
      titleFindings.push(`Too many ALL-CAPS words (${capsWords.length}) dilute emphasis.`);
      titleFixes.push("Keep ALL CAPS to at most 1-2 anchor words (Ed Lawrence outlier study).");
    }
    if (TIMID_BORING_RE.test(title)) {
      titlePts -= 4;
      titleFindings.push("Click Principles Clause 2 alert: timid textbook opening phrase.");
      titleFixes.push("Reframe from passive topic label into high-stakes tension or concrete proof without lying.");
    }
  }
  titlePts = clamp(titlePts, 0, 30);

  // Pillar 2: Visual Stun Gun & Mobile Clarity (30 pts)
  const visualFindings = [];
  const visualFixes = [];
  let visualPts = 15;
  if (!telemetry) {
    visualFindings.push("Upload, paste (Cmd+V), or load a sample thumbnail to run live pixel telemetry.");
    visualFixes.push("Drop a thumbnail and inspect it with Squint Blur, Grayscale, Saturation Map, and Dead Zones.");
  } else {
    visualPts = 10;
    if (telemetry.contrastRange >= 58) {
      visualPts += 7;
      visualFindings.push(`Strong grayscale tonal separation (dynamic range ${telemetry.contrastRange}/100): passes B&W contrast check.`);
    } else if (telemetry.contrastRange >= 40) {
      visualPts += 4;
      visualFindings.push(`Moderate luminance range (${telemetry.contrastRange}/100): subject could separate harder from background.`);
      visualFixes.push("Deepen background shadows and boost subject highlights (Kallaway shadow separation).");
    } else {
      visualPts += 1;
      visualFindings.push(`Flat luminance contrast (${telemetry.contrastRange}/100): risks blending into a gray smudge at 240x135.`);
      visualFixes.push("Increase foreground-background value contrast and re-check with the Grayscale lens.");
    }

    if (telemetry.edgeDensity <= 28) {
      visualPts += 7;
      visualFindings.push(`Clean visual simplicity (edge density ${telemetry.edgeDensity}/100): survives 0.5s phone squint glance.`);
    } else if (telemetry.edgeDensity <= 46) {
      visualPts += 4;
      visualFindings.push(`Moderate visual complexity (edge density ${telemetry.edgeDensity}/100): verify tiny elements on mobile.`);
      visualFixes.push("Simplify background or drop secondary graphics so <=3 focal elements dominate (Paddy / Kallaway).");
    } else {
      visualPts += 1;
      visualFindings.push(`High visual clutter (edge density ${telemetry.edgeDensity}/100): likely fails the <1s Glance Test.`);
      visualFixes.push("Cut down to 3 big focal elements max and leave breathing space (Paddy Galloway 3-element rule).");
    }

    if (telemetry.darkFeedEdgeDiff < 14) {
      visualPts -= 2;
      visualFindings.push("Dark outer border risks melting into YouTube Dark Mode (#0F0F0F).");
      visualFixes.push("Add subtle rim lighting, lifted edge tone, or a contrasting subject accent for dark feeds.");
    } else if (telemetry.lightFeedEdgeDiff < 14) {
      visualPts -= 2;
      visualFindings.push("Bright white edges may blend into YouTube Light Mode (#FFFFFF).");
      visualFixes.push("Add edge framing contrast or a darker anchor so the frame stays crisp on light feeds.");
    } else {
      visualPts += 4;
      visualFindings.push("Separates cleanly from both YouTube Dark (#0F0F0F) and Light (#FFFFFF) feeds.");
    }

    if (telemetry.peakSaturation >= 48) {
      visualPts += 2;
      visualFindings.push(
        `Peak saturation pulls the first glance to ${telemetry.loudestColorQuadrant} (Faraday colour rule: confirm your twist sits there).`
      );
      if (telemetry.loudestColorQuadrant === "bottom-right") {
        visualFixes.push("Loudest color lands in bottom-right near the YouTube timestamp. Move your focal twist left or upper-center.");
      }
    } else {
      visualFindings.push(`Restrained color saturation (peak ${telemetry.peakSaturation}/100): calm editorial look; compare against vibrant neighbors in Home Feed.`);
    }

    if (typeof telemetry.wcagPeakContrast === "number") {
      if (telemetry.wcagPeakContrast >= 7.0) {
        visualPts += 1;
        visualFindings.push(
          `Strong WCAG contrast ratio (${telemetry.wcagPeakContrast.toFixed(1)}:1, AAA-grade): focal text and subject separate crisply on phones.`
        );
      } else if (telemetry.wcagPeakContrast >= 4.5) {
        visualFindings.push(
          `Solid WCAG contrast ratio (${telemetry.wcagPeakContrast.toFixed(1)}:1, AA-grade): legible at small mobile widths.`
        );
      } else {
        visualPts -= 2;
        visualFindings.push(
          `Low WCAG contrast ratio (${telemetry.wcagPeakContrast.toFixed(1)}:1 < 4.5:1 AA): foreground text/subject risks blurring at phone scale.`
        );
        visualFixes.push("Raise light-vs-dark separation above 4.5:1 (darken backdrop or brighten focal subject/text) for mobile legibility.");
      }
    }

    if (telemetry.colorHarmony) {
      const degNote = typeof telemetry.dominantHueSepDeg === "number" ? ` (${telemetry.dominantHueSepDeg} deg hue separation)` : "";
      if (telemetry.colorHarmony === "complementary") {
        visualPts += 1;
        visualFindings.push(`Complementary color-wheel separation${degNote}: subject hue pops cleanly off the backdrop.`);
      } else if (telemetry.colorHarmony === "triadic") {
        visualFindings.push(`Triadic color balance${degNote}: distinct hue contrast; keep one focal accent dominant.`);
      } else if (telemetry.colorHarmony === "analogous" && telemetry.contrastRange < 52) {
        visualFindings.push(`Analogous palette${degNote} with modest luminance spread: foreground may blend into similar background hues.`);
        visualFixes.push("Add a complementary accent hue on the subject/twist or deepen dark-to-light contrast so it doesn't blend in.");
      }
    }

    if (telemetry.brightestQuadrant === "bottom-right") {
      visualFindings.push("Brightest highlight sits in the bottom-right corner ('brights attract' pulls eyes straight into YouTube's timestamp badge).");
      visualFixes.push("Dim the bottom-right corner and move the brightest highlight onto your main subject or twist.");
    }
  }
  visualPts = clamp(visualPts, 0, 30);

  // Pillar 3: Title-Thumbnail Synergy & Curiosity Gap (20 pts)
  const synergyFindings = [];
  const synergyFixes = [];
  let synergyPts = 11;
  const titleTokens = tokenize(title);
  const thumbTokens = tokenize(thumbText);

  if (thumbText) {
    const thumbWords = thumbText.split(/\s+/).filter(Boolean);
    if (thumbWords.length <= 4) {
      synergyPts += 3;
      synergyFindings.push(`Punchy thumbnail text (${thumbWords.length} words) survives 240x135 mobile glance.`);
    } else if (thumbWords.length <= 6) {
      synergyPts += 1;
      synergyFindings.push(`Thumbnail text has ${thumbWords.length} words: verify fast readability with Squint Blur.`);
      synergyFixes.push("Trim thumbnail text to 2-4 high-impact words so it lands in under 1 second.");
    } else {
      synergyPts -= 3;
      synergyFindings.push(`Wordy thumbnail text (${thumbWords.length} words) slows phone comprehension.`);
      synergyFixes.push("Cut thumbnail copy to <=4 bold words and move extra context into the title.");
    }

    if (thumbTokens.length > 0 && titleTokens.length > 0) {
      const shared = thumbTokens.filter((t) => titleTokens.includes(t));
      const overlapRatio = shared.length / thumbTokens.length;
      if (overlapRatio >= 0.6) {
        synergyPts -= 4;
        synergyFindings.push(`High title/thumbnail word overlap (${Math.round(overlapRatio * 100)}%: "${shared.join(", ")}").`);
        synergyFixes.push("Stop repeating title words in the thumbnail. Use the thumbnail for the twist, proof, or silent reaction (Faraday & Kallaway).");
      } else if (overlapRatio === 0) {
        synergyPts += 4;
        synergyFindings.push("Zero redundant word overlap: title and thumbnail split labor cleanly.");
      } else {
        synergyPts += 2;
        synergyFindings.push("Low word overlap: mostly complementary with one shared anchor term.");
      }
    }
  } else {
    synergyPts += 3;
    synergyFindings.push("Zero-text / visual-first thumbnail (or enter visible thumbnail text below to run overlap scoring).");
  }

  if (faradayProduct >= 62) {
    synergyPts += 3;
    synergyFindings.push(`Strong Faraday Interest (${faradayProduct}/100 = Familiarity ${familiarity} x Novelty ${novelty} x Concreteness ${concreteness}).`);
  } else {
    synergyFixes.push("Raise whichever Faraday term is lowest (Familiarity, Novelty, or Concreteness): interest is multiplicative.");
  }
  synergyPts = clamp(synergyPts, 0, 20);

  // Pillar 4: 2026 Platform Specs, Dead Zones & Video Context Alignment (20 pts)
  const safetyFindings = [];
  const safetyFixes = [];
  let safetyPts = 13;

  const fileSpecs = evaluateFileSpecs(telemetry, input.isShorts);
  if (fileSpecs.some((f) => f.severity === "fail")) {
    safetyPts -= 5;
    safetyFindings.push("Fails a hard 2026 YouTube technical upload limit (check File Spec panel).");
    safetyFixes.push("Resolve file size (>50 MB) or low resolution (<640px) before upload.");
  } else if (telemetry) {
    safetyPts += 2;
    safetyFindings.push("Meets the file size and minimum dimension checks. Review framing separately.");
  }

  if (telemetry) {
    if (telemetry.deadZoneRisk <= 26) {
      safetyPts += 3;
      safetyFindings.push(`Bottom-right duration badge zone is clear (risk ${telemetry.deadZoneRisk}/100).`);
    } else if (telemetry.deadZoneRisk <= 48) {
      safetyPts += 1;
      safetyFindings.push(`Moderate visual detail under bottom-right timestamp pill (risk ${telemetry.deadZoneRisk}/100).`);
      safetyFixes.push("Toggle Dead Zones lens to verify no key word or proof number hides behind the timestamp.");
    } else {
      safetyPts -= 3;
      safetyFindings.push(`High detail/contrast inside bottom-right timestamp box (risk ${telemetry.deadZoneRisk}/100).`);
      safetyFixes.push("Move key graphic or text out of the bottom-right 22% x 16% timestamp collision zone (Kallaway rule #2).");
    }
  }

  // Video Context Promise Alignment & Untapped Proof Detector
  const summaryCombined = `${input.videoSummary || ""} ${input.verifiedProof || ""}`.trim();
  const contextInsights = [];
  if (summaryCombined) {
    const summaryTokens = tokenize(summaryCombined);
    const titleMatches = titleTokens.filter((t) => summaryTokens.includes(t));
    const alignmentRatio = titleTokens.length ? titleMatches.length / titleTokens.length : 0;
    const summaryNums = summaryCombined.match(/\$[\d,.]+[kmb]?|\b\d+(?:\.\d+)?[%kmbx]?\b/gi) || [];
    const titleNums = title.match(/\$[\d,.]+[kmb]?|\b\d+(?:\.\d+)?[%kmbx]?\b/gi) || [];

    if (alignmentRatio >= 0.25 || summaryTokens.length < 4) {
      safetyPts += 2;
      const msg = `Promise-to-Content alignment passed (${Math.round(alignmentRatio * 100)}% topic match with your video summary).`;
      safetyFindings.push(msg);
      contextInsights.push({ type: "pass", text: msg });
    } else {
      safetyPts -= 2;
      const msg = "Low topic overlap between title and Video Summary: verify you are not promising a different video ('Chocolate vs. Rice Cake').";
      safetyFindings.push(msg);
      safetyFixes.push("Align the title's main promise directly with what the video actually delivers.");
      contextInsights.push({ type: "warn", text: msg });
    }

    if (summaryNums.length > 0 && titleNums.length === 0) {
      const msg = `Untapped proof inside your Video Summary (${summaryNums.slice(0, 3).join(", ")}) is missing from the title.`;
      safetyFindings.push(msg);
      safetyFixes.push(`Pull verified specifics from your video (${summaryNums.slice(0, 2).join(", ")}) into the title or thumbnail for stronger BENS Big/Safe.`);
      contextInsights.push({ type: "opportunity", text: msg });
    }

    const ungroundedNums = titleNums.filter(
      (n) => !summaryNums.some((sn) => sn.toLowerCase() === n.toLowerCase())
    );
    if (ungroundedNums.length > 0 && summaryCombined.length > 35) {
      const msg = `Clause 1 Truth Check: title cites ${ungroundedNums.join(", ")} not listed in your Video Summary/Proof. Confirm it is proven in the video.`;
      safetyFindings.push(msg);
      contextInsights.push({ type: "warn", text: msg });
    }
  } else {
    contextInsights.push({
      type: "info",
      text: "Add a 2-sentence Video Summary (or click Copy AI Context Prompt) so the calculator can audit Promise-vs-Content alignment and find untapped proof.",
    });
  }

  if (input.openingLines && input.openingLines.trim()) {
    const openTokens = tokenize(input.openingLines);
    const sharedOpen = openTokens.filter((t) => titleTokens.includes(t));
    const openRatio = titleTokens.length ? sharedOpen.length / titleTokens.length : 0;
    if (/welcome back to (my|the) channel|hey guys|what's up everyone/i.test(input.openingLines)) {
      safetyPts -= 3;
      safetyFindings.push("Opening wastes the first 5 seconds on a generic greeting ('Welcome back / Hey guys').");
      safetyFixes.push("Cut greetings. Confirm the title promise in line 1 and escalate curiosity immediately (Ed Lawrence / Olly Staniland).");
    } else if (openRatio > 0.75) {
      safetyPts -= 1;
      safetyFindings.push("Opening repeats the exact title words (Faraday 15-second rule).");
      safetyFixes.push("Confirm the click in fresh words and add one immediate differentiating detail.");
    } else {
      safetyPts += 2;
      safetyFindings.push("First 15 seconds validate the click without robotic greetings or verbatim title repetition.");
    }
  }

  if (videoJob === "business" && !identityHit && !safeHit) {
    safetyFixes.push("Business/Authority mode (Ed Lawrence Buyer Lens): sharpen buyer specificity or proof so clicks convert to leads/revenue.");
  } else if (videoJob === "search" && title && !/^(how|why|best|top|\d+|fix|build|create|make|guide|tutorial|review)/i.test(title)) {
    safetyFixes.push("Search/Tutorial mode: front-load the exact searchable phrase in the first 3-4 words.");
  }

  safetyPts = clamp(safetyPts, 0, 20);

  const toStatus = (score, max) => {
    const pct = score / max;
    if (pct >= 0.82) return "strong";
    if (pct >= 0.65) return "solid";
    if (pct >= 0.45) return "warn";
    return "fail";
  };

  const pillars = [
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
      label: "2026 Specs, Dead Zones & Promise Match",
      score: safetyPts,
      maxScore: 20,
      status: toStatus(safetyPts, 20),
      source: "YouTube 2026 Official Specs · Olly Staniland · Ed Expectation Match",
      findings: safetyFindings,
      fixes: safetyFixes,
    },
  ];

  const totalScore = clamp(titlePts + visualPts + synergyPts + safetyPts, 0, 100);
  const grade =
    totalScore >= 84
      ? "Viral Ready"
      : totalScore >= 70
        ? "Strong Contender"
        : totalScore >= 52
          ? "Needs Hook"
          : "Rethink Before Filming";

  const topFixes = [];
  for (const p of [...pillars].sort((a, b) => a.score / a.maxScore - b.score / b.maxScore)) {
    for (const fix of p.fixes) {
      topFixes.push({
        priority: p.status === "fail" ? "P0" : p.status === "warn" ? "P1" : "P2",
        pillar: p.label,
        category: p.id === "visual_stun" ? "contrast" : p.id === "synergy_gap" ? "title_sync" : "curiosity",
        action: fix,
        expert: p.source.split("·")[0].trim(),
      });
      if (topFixes.length >= 6) break;
    }
    if (topFixes.length >= 6) break;
  }

  // Keep identical to DYNAMIC_THUMBNAIL_RULE in packages/shared/src/scoring.ts.
  const dynamicThumbnailRule =
    "Dynamic Thumbnails are not Test & Compare: they run until you stop, show 2-3 different concepts to different viewers on Home and Watch Next only, and optimize watch time rather than CTR. Search, Channel, Playlists, TV, and embeds keep the designated default. Wait 24 hours or 30,000 impressions before reading Watch Time gain, run at least 7 days, and stopping locks the option with the highest recent impression share, including its paired title, as the new default. Only one experiment can run on a video.";
  const abTestAdvice =
    channelStage === "small"
      ? {
          stage: "small",
          headline: "Small Channel: Olly Staniland's 'Big Brother' Rule",
          rules: [
            "Skip 3-way split tests on low impressions; ship your single strongest concept so YouTube gets clean signal.",
            "Borrow proven packaging structures from bigger channels in your lane via first principles (never verbatim clones).",
            "If you do test on a breakout upload, limit Test & Compare to 2 genuinely distinct visual concepts.",
            dynamicThumbnailRule,
          ],
        }
      : channelStage === "established"
        ? {
            stage: "established",
            headline: "Established Channel: Radical Concept Split + 2-Stage Isolation",
            rules: [
              "Never test title and thumbnail at the same time (Olly Staniland & Ed Lawrence rule).",
              "Stage 1: Test 1 safe familiar concept against 2 genuinely different concepts (not just color or font tweaks) to beat audience fatigue.",
              "Stage 2: Lock the winning visual, then split-test 2-3 headline variations. On Test & Compare, judge by Watch Time Share (stop at 12h for blowouts, 3-4d if close, 5+d for a new style; <5% deltas can be noise).",
              "Watch for diehard-viewer skew: a weaker thumbnail clicked mostly by loyal fans can post higher AVD than a stronger broad-appeal concept reaching cold Home traffic.",
              dynamicThumbnailRule,
            ],
          }
        : {
            stage: "growing",
            headline: "Growing Channel: Isolate One Variable in YouTube Test & Compare",
            rules: [
              "Never test title and thumbnail concurrently: test concept-level thumbnail alternatives first (not just background color tweaks), then refine title wording.",
              "YouTube Test & Compare crowns winners on Watch Time Share, punishing hollow clickbait that bounces.",
              "Expect CTR and AVD to dip when a stronger thumbnail breaks out to cold Home traffic: watch for diehard-viewer skew where a weaker variant only attracts loyal subscribers.",
              dynamicThumbnailRule,
            ],
          };

  const clause2AntiTimidityPass = !TIMID_BORING_RE.test(title) && (coreBensHits >= 1 || CURIOSITY_RE.test(title));

  return {
    totalScore,
    grade,
    clickPrinciples: {
      clause1TruthChecklist: [
        "Every number, result, and claim is factually true and delivered inside the video.",
        "Zero fabricated UI screenshots, altered proof receipts, or distorted brand logos.",
        "The first 15-30 seconds honor this promise so viewers think 'fair enough, it delivered.'",
      ],
      clause2AntiTimidityPass,
      clause2Note: clause2AntiTimidityPass
        ? "Passes Clause 2: carries real curiosity tension or concrete payoff."
        : "Clause 2 alert: reads timid or overly safe. Push tension, stakes, or specificity as hard as truth allows.",
    },
    bens,
    bensHits: coreBensHits,
    faradayInterest: { familiarity, novelty, concreteness, productScore: faradayProduct },
    pillars,
    truncation,
    fileSpecs,
    contextInsights,
    topFixes,
    abTestAdvice,
  };
}

function analyzeImageTelemetry(imageUrl, fileSizeBytes) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const w = img.naturalWidth || 1280;
        const h = img.naturalHeight || 720;
        const sw = 160;
        const sh = 90;
        const c = document.createElement("canvas");
        c.width = sw;
        c.height = sh;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        if (!ctx) {
          resolve({ telemetry: null, saliencyUrl: "" });
          return;
        }
        ctx.drawImage(img, 0, 0, sw, sh);
        const { data } = ctx.getImageData(0, 0, sw, sh);
        const lum = new Float32Array(sw * sh);
        const relLum = new Float32Array(sw * sh);
        const sat = new Float32Array(sw * sh);
        const hueBins = new Float32Array(36);
        let chromaticCount = 0;
        let lumSum = 0;
        let satSum = 0;
        let maxSat = 0;

        const linSrgb = (v) => {
          const c = v / 255;
          return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        };

        for (let i = 0; i < sw * sh; i++) {
          const r = data[i * 4];
          const g = data[i * 4 + 1];
          const b = data[i * 4 + 2];
          const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          lum[i] = y;
          relLum[i] = 0.2126 * linSrgb(r) + 0.7152 * linSrgb(g) + 0.0722 * linSrgb(b);
          lumSum += y;
          const mx = Math.max(r, g, b);
          const mn = Math.min(r, g, b);
          const delta = mx - mn;
          const s = mx === 0 ? 0 : (delta / mx) * 100;
          sat[i] = s;
          satSum += s;
          if (s > maxSat) maxSat = s;

          if (s >= 22 && mx >= 32 && mn <= 235 && delta > 0) {
            chromaticCount++;
            let hDeg = 0;
            if (mx === r) hDeg = ((g - b) / delta) % 6;
            else if (mx === g) hDeg = (b - r) / delta + 2;
            else hDeg = (r - g) / delta + 4;
            hDeg = (hDeg * 60 + 360) % 360;
            const bin = Math.min(35, Math.floor(hDeg / 10));
            hueBins[bin] += s;
          }
        }

        const sortedLum = Float32Array.from(lum).sort();
        const p05 = sortedLum[Math.floor(sortedLum.length * 0.05)];
        const p90 = sortedLum[Math.floor(sortedLum.length * 0.90)];
        const p95 = sortedLum[Math.floor(sortedLum.length * 0.95)];
        const contrastRange = clamp(((p95 - p05) / 255) * 100, 0, 100);
        const meanLuminance = Math.round(lumSum / (sw * sh));

        const sortedRelLum = Float32Array.from(relLum).sort();
        const relP05 = sortedRelLum[Math.floor(sortedRelLum.length * 0.05)];
        const relP95 = sortedRelLum[Math.floor(sortedRelLum.length * 0.95)];
        const wcagPeakContrast = Math.round(((relP95 + 0.05) / (relP05 + 0.05)) * 10) / 10;

        let colorHarmony = "monochrome";
        let dominantHueSepDeg = null;
        if (chromaticCount / (sw * sh) >= 0.06) {
          let primaryBin = 0;
          for (let b = 1; b < 36; b++) {
            if (hueBins[b] > hueBins[primaryBin]) primaryBin = b;
          }
          const primaryWt = hueBins[primaryBin];
          const findSecondary = (minBins) => {
            let bestBin = -1;
            let bestWt = 0;
            for (let b = 0; b < 36; b++) {
              const dist = Math.min(Math.abs(b - primaryBin), 36 - Math.abs(b - primaryBin));
              if (dist >= minBins && hueBins[b] >= primaryWt * 0.15 && hueBins[b] > bestWt) {
                bestWt = hueBins[b];
                bestBin = b;
              }
            }
            return bestBin;
          };
          const secBin = findSecondary(5) >= 0 ? findSecondary(5) : findSecondary(2);
          if (secBin >= 0) {
            const dist = Math.min(Math.abs(secBin - primaryBin), 36 - Math.abs(secBin - primaryBin));
            dominantHueSepDeg = dist * 10;
            colorHarmony = dominantHueSepDeg >= 135 ? "complementary" : dominantHueSepDeg >= 80 ? "triadic" : "analogous";
          } else {
            dominantHueSepDeg = 0;
            colorHarmony = "analogous";
          }
        }

        let edgeTotal = 0;
        let dzEdge = 0;
        let dzCount = 0;
        const dzX = Math.floor(sw * 0.76);
        const dzY = Math.floor(sh * 0.8);

        for (let y = 1; y < sh - 1; y++) {
          for (let x = 1; x < sw - 1; x++) {
            const idx = y * sw + x;
            const gx = Math.abs(lum[idx + 1] - lum[idx - 1]);
            const gy = Math.abs(lum[idx + sw] - lum[idx - sw]);
            const mag = gx + gy;
            edgeTotal += mag;
            if (x >= dzX && y >= dzY) {
              dzEdge += mag;
              dzCount++;
            }
          }
        }
        const edgeDensity = clamp((edgeTotal / ((sw - 2) * (sh - 2))) * 1.4, 0, 100);
        const deadZoneRisk = clamp((dzEdge / Math.max(1, dzCount)) * 1.65, 0, 100);

        // Border separation vs YouTube dark (#0F0F0F = 15) and light (#FFFFFF = 255)
        let borderLum = 0;
        let borderCount = 0;
        for (let y = 0; y < sh; y++) {
          for (let x = 0; x < sw; x++) {
            if (x < 5 || x >= sw - 5 || y < 5 || y >= sh - 5) {
              borderLum += lum[y * sw + x];
              borderCount++;
            }
          }
        }
        const avgBorder = borderLum / Math.max(1, borderCount);
        const darkFeedEdgeDiff = clamp((Math.abs(avgBorder - 15) / 240) * 100, 0, 100);
        const lightFeedEdgeDiff = clamp((Math.abs(255 - avgBorder) / 240) * 100, 0, 100);

        // Loudest color saliency center of mass + thermal heatmap
        const sortedSat = Float32Array.from(sat).sort();
        const satThresh = Math.max(35, sortedSat[Math.floor(sortedSat.length * 0.86)]);
        let sx = 0;
        let sy = 0;
        let swgt = 0;
        let bx = 0;
        let by = 0;
        let bwgt = 0;
        const brightThresh = Math.max(150, p90);

        const heatCanvas = document.createElement("canvas");
        heatCanvas.width = sw;
        heatCanvas.height = sh;
        const hctx = heatCanvas.getContext("2d");
        const heatImg = hctx.createImageData(sw, sh);

        for (let y = 0; y < sh; y++) {
          for (let x = 0; x < sw; x++) {
            const i = y * sw + x;
            const s = sat[i];
            const l = lum[i];
            const score = s * (l > 30 ? 1 : 0.35);
            if (s >= satThresh && l > 30) {
              sx += x * score;
              sy += y * score;
              swgt += score;
            }
            if (l >= brightThresh) {
              bx += x * l;
              by += y * l;
              bwgt += l;
            }
            const norm = Math.min(1, Math.max(0, (s - 20) / 72)) * (l > 24 ? 1 : 0.25);
            // Thermal overlay: dimmed cool slate for low saturation -> amber -> blazing red for loudest color
            const base = Math.round(l * 0.28);
            if (norm > 0.65) {
              heatImg.data[i * 4] = 255;
              heatImg.data[i * 4 + 1] = Math.round(60 + (1 - norm) * 280);
              heatImg.data[i * 4 + 2] = 40;
              heatImg.data[i * 4 + 3] = 235;
            } else if (norm > 0.35) {
              heatImg.data[i * 4] = 245;
              heatImg.data[i * 4 + 1] = 185;
              heatImg.data[i * 4 + 2] = 45;
              heatImg.data[i * 4 + 3] = 205;
            } else {
              heatImg.data[i * 4] = base;
              heatImg.data[i * 4 + 1] = base + 8;
              heatImg.data[i * 4 + 2] = base + 14;
              heatImg.data[i * 4 + 3] = 225;
            }
          }
        }
        hctx.putImageData(heatImg, 0, 0);
        const saliencyUrl = heatCanvas.toDataURL("image/png");

        const toQuad = (wsum, sumX, sumY) => {
          if (wsum <= 0) return "center";
          const cx = sumX / wsum / sw;
          const cy = sumY / wsum / sh;
          if (cx > 0.34 && cx < 0.66 && cy > 0.32 && cy < 0.68) return "center";
          return `${cy < 0.5 ? "top" : "bottom"}-${cx < 0.5 ? "left" : "right"}`;
        };
        const loudestColorQuadrant = toQuad(swgt, sx, sy);
        const brightestQuadrant = toQuad(bwgt, bx, by);

        const approxBytes =
          fileSizeBytes ||
          (imageUrl.startsWith("data:") ? Math.round((imageUrl.length * 3) / 4) : 450000);

        resolve({
          telemetry: {
            width: w,
            height: h,
            fileSizeBytes: approxBytes,
            aspectRatio: w / h,
            contrastRange,
            meanLuminance,
            edgeDensity,
            deadZoneRisk,
            darkFeedEdgeDiff,
            lightFeedEdgeDiff,
            loudestColorQuadrant,
            brightestQuadrant,
            wcagPeakContrast,
            dominantHueSepDeg,
            colorHarmony,
            meanSaturation: Math.round(satSum / (sw * sh)),
            peakSaturation: Math.round(maxSat),
          },
          saliencyUrl,
        });
      } catch {
        resolve({ telemetry: null, saliencyUrl: "" });
      }
    };
    img.onerror = () => resolve({ telemetry: null, saliencyUrl: "" });
    img.src = imageUrl;
  });
}

function generateSampleThumbnails() {
  const make = (drawFn) => {
    const c = document.createElement("canvas");
    c.width = 1280;
    c.height = 720;
    const ctx = c.getContext("2d");
    drawFn(ctx, 1280, 720);
    return c.toDataURL("image/png");
  };

  // Concept A: Dark Split Proof (Ed Lawrence / Tech Creator high-contrast layout)
  const sampleA = make((ctx, W, H) => {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#0A110E");
    bg.addColorStop(0.55, "#0F291E");
    bg.addColorStop(1, "#090D0B");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial mint studio glow behind right visual
    const glow = ctx.createRadialGradient(930, 340, 40, 930, 340, 420);
    glow.addColorStop(0, "rgba(114, 223, 165, 0.42)");
    glow.addColorStop(0.55, "rgba(15, 88, 61, 0.22)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Left bold headline (huge, 240x135 phone-readable!)
    ctx.fillStyle = "#72DFA5";
    ctx.font = "900 132px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText("$0/MO", 68, 250);
    ctx.fillStyle = "#FBFEFF";
    ctx.font = "900 116px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText("1 SYSTEM", 68, 385);

    // Clean proof pill below
    ctx.fillStyle = "#0F583D";
    ctx.beginPath();
    ctx.roundRect(68, 442, 430, 88, 18);
    ctx.fill();
    ctx.strokeStyle = "#72DFA5";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "#FBFEFF";
    ctx.font = "800 44px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText("4 APPS REPLACED", 96, 502);

    // Right focal visual: crisp dashboard card (keeps bottom-right timestamp clear!)
    ctx.save();
    ctx.translate(650, 92);
    ctx.fillStyle = "#161B19";
    ctx.shadowColor = "rgba(0,0,0,0.65)";
    ctx.shadowBlur = 45;
    ctx.beginPath();
    ctx.roundRect(0, 0, 540, 460, 28);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#72DFA5";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Window dots
    ["#FF5F56", "#FFBD2E", "#27C93F"].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(38 + i * 28, 36, 9, 0, Math.PI * 2);
      ctx.fill();
    });

    // Big upward trend graph (high contrast!)
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 2;
    for (let r = 1; r <= 4; r++) {
      ctx.beginPath();
      ctx.moveTo(40, 75 + r * 75);
      ctx.lineTo(500, 75 + r * 75);
      ctx.stroke();
    }
    ctx.strokeStyle = "#72DFA5";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(52, 370);
    ctx.lineTo(170, 340);
    ctx.lineTo(285, 255);
    ctx.lineTo(390, 175);
    ctx.lineTo(485, 108);
    ctx.stroke();

    // Glowing node at peak
    ctx.fillStyle = "#FBFEFF";
    ctx.beginPath();
    ctx.arc(485, 108, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#72DFA5";
    ctx.font = "900 54px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText("11.4% CTR", 56, 152);
    ctx.restore();
  });

  // Concept B: Before / After Transformation Split (Kallaway green vs red good/bad coding)
  const sampleB = make((ctx, W, H) => {
    // Left half: Red chaos
    const lg = ctx.createLinearGradient(0, 0, W / 2, H);
    lg.addColorStop(0, "#380D0D");
    lg.addColorStop(1, "#170707");
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W / 2, H);

    // Right half: Clean mint luxury
    const rg = ctx.createLinearGradient(W / 2, 0, W, H);
    rg.addColorStop(0, "#0E3C2A");
    rg.addColorStop(1, "#091812");
    ctx.fillStyle = rg;
    ctx.fillRect(W / 2, 0, W / 2, H);

    // Divider line
    ctx.fillStyle = "#FBFEFF";
    ctx.fillRect(W / 2 - 4, 0, 8, H);

    // Left text
    ctx.fillStyle = "#FF6B6B";
    ctx.font = "900 62px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText("BEFORE", 175, 150);
    ctx.fillStyle = "#FBFEFF";
    ctx.font = "900 130px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText("6 HRS", 110, 390);
    // Bold red X strike
    ctx.strokeStyle = "#EF4444";
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(95, 275);
    ctx.lineTo(540, 425);
    ctx.stroke();
    ctx.fillStyle = "#FCA5A5";
    ctx.font = "700 44px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText("$240/MO IN TOOLS", 112, 520);

    // Right text
    ctx.fillStyle = "#72DFA5";
    ctx.font = "900 62px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText("AFTER", 845, 150);
    ctx.fillStyle = "#FBFEFF";
    ctx.font = "900 130px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText("14 MIN", 745, 390);
    ctx.fillStyle = "#72DFA5";
    ctx.font = "800 46px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText("FREE LOCAL AI", 785, 520);

    // Center arrow badge
    ctx.fillStyle = "#FBFEFF";
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0F583D";
    ctx.font = "900 62px Arial, sans-serif";
    ctx.fillText("→", W / 2 - 28, H / 2 + 22);
  });

  // Concept C: Minimalist Belief-Inversion Object (James Smith / Ed Lawrence 2-word punch)
  const sampleC = make((ctx, W, H) => {
    const bg = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, 740);
    bg.addColorStop(0, "#1D2421");
    bg.addColorStop(1, "#0B0D0C");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // High-contrast focal pill in upper-center
    ctx.fillStyle = "#EF4444";
    ctx.beginPath();
    ctx.roundRect(120, 120, 1040, 210, 32);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 132px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText("STOP PAYING", 190, 272);

    ctx.fillStyle = "#72DFA5";
    ctx.font = "900 120px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText("FOR 4 APPS", 268, 495);

    ctx.fillStyle = "#BEC3C6";
    ctx.font = "700 44px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText("1 OPEN-SOURCE WORKFLOW DOES IT ALL", 192, 585);
  });

  return [
    { id: "sample_a", label: "A", name: "Dark Split Proof", imageUrl: sampleA, thumbnailText: "$0/MO 1 SYSTEM 4 APPS REPLACED", version: 1, starred: true },
    { id: "sample_b", label: "B", name: "Before vs After Split", imageUrl: sampleB, thumbnailText: "BEFORE 6 HRS AFTER 14 MIN", version: 1, starred: false },
    { id: "sample_c", label: "C", name: "Bold Belief Inversion", imageUrl: sampleC, thumbnailText: "STOP PAYING FOR 4 APPS", version: 1, starred: false },
  ];
}

function isLocalStudioHost() {
  try {
    if (typeof window === "undefined") return false;
    return (
      window.location.protocol.startsWith("http") &&
      (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost")
    );
  } catch {
    return false;
  }
}

async function saveBlobSmart(blob, filename) {
  // 1. Claude Artifacts native downloads API: save({filename, data}) resolves on accept,
  //    rejects with {code} otherwise ("declined" = viewer said no; never auto-retry).
  let downloads = null;
  try {
    const host = typeof window !== "undefined" ? window.claude : null;
    if (host && typeof host.use === "function") downloads = await host.use("downloads");
  } catch {
    downloads = null;
  }
  if (downloads && typeof downloads.save === "function") {
    try {
      await downloads.save({ filename, data: blob });
      return { status: "saved", via: "claude" };
    } catch (err) {
      if (err && err.code === "declined") return { status: "declined" };
      return { status: "failed", code: err && err.code };
    }
  }

  // 2. Standard browser anchor download
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 350);
    return { status: "saved", via: "browser" };
  } catch {
    return { status: "failed" };
  }
}

/* ============================================================================
   YOUTUBE MICRO-COMPONENTS (PIXEL-AUTHENTIC 2026 YOUTUBE RENDERING)
   ============================================================================ */

function YouTubeLogo({ dark }) {
  return (
    <div className="flex items-center gap-1 select-none shrink-0">
      <svg viewBox="0 0 28 20" className="w-7 h-5">
        <path
          d="M27.4 3.1a3.5 3.5 0 0 0-2.5-2.5C22.7 0 14 0 14 0S5.3 0 3.1.6A3.5 3.5 0 0 0 .6 3.1C0 5.3 0 10 0 10s0 4.7.6 6.9a3.5 3.5 0 0 0 2.5 2.5C5.3 20 14 20 14 20s8.7 0 10.9-.6a3.5 3.5 0 0 0 2.5-2.5C28 14.7 28 10 28 10s0-4.7-.6-6.9z"
          fill="#FF0000"
        />
        <path d="M11.2 14.3L18.5 10l-7.3-4.3v8.6z" fill="#FFFFFF" />
      </svg>
      <span
        className="font-bold tracking-tight text-[18px] leading-none yt-font"
        style={{ color: dark ? "#FFFFFF" : "#0F0F0F", letterSpacing: "-0.04em" }}
      >
        YouTube
      </span>
    </div>
  );
}

function VerifiedBadge({ dark }) {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0 inline-block ml-1 align-middle" aria-label="Verified">
      <path
        fill={dark ? "#AAAAAA" : "#606060"}
        d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-1.8 14.2l-3.7-3.7 1.4-1.4 2.3 2.3 5.5-5.5 1.4 1.4-6.9 6.9z"
      />
    </svg>
  );
}

function ThumbnailViewport({
  imageUrl,
  saliencyUrl,
  lens,
  duration,
  progressPercent,
  isLive,
  roundedClass = "rounded-[12px]",
  compact = false,
  tvMode = false,
  shorts = false,
  originalRatio,
  placeholderTitle,
  palette,
  thumbTag,
  thumbHeadline,
  onClick,
  showHoverControls = true,
}) {
  const filterStyle =
    lens === "squint"
      ? { filter: "blur(3.2px) contrast(1.06)" }
      : lens === "grayscale"
        ? { filter: "grayscale(100%)" }
        : undefined;

  const displaySrc = lens === "saliency" && saliencyUrl ? saliencyUrl : imageUrl;

  return (
    <div
      onClick={onClick}
      className={`relative w-full overflow-hidden group select-none ${roundedClass} ${
        shorts ? "aspect-[9/16]" : "aspect-video"
      } ${onClick ? "cursor-pointer" : ""}`}
      style={{ backgroundColor: "#1A1A1A", aspectRatio: originalRatio }}
    >
      {displaySrc ? (
        <img
          src={displaySrc}
          alt={placeholderTitle || "YouTube Thumbnail"}
          className="w-full h-full object-cover block"
          style={filterStyle}
        />
      ) : (
        <div
          className="w-full h-full flex flex-col justify-between p-3"
          style={{
            background: palette
              ? `linear-gradient(135deg, ${palette[0]} 0%, ${palette[1]} 65%, ${palette[0]} 100%)`
              : "linear-gradient(135deg, #121815, #0F583D)",
            ...filterStyle,
          }}
        >
          <div className="flex items-center justify-between">
            <span
              className="text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded"
              style={{
                backgroundColor: "rgba(0,0,0,0.45)",
                color: palette ? palette[2] : "#72DFA5",
              }}
            >
              {thumbTag || "YOUTUBE"}
            </span>
          </div>
          <div
            className={`font-black leading-[0.95] tracking-tight ${
              compact ? "text-[14px]" : "text-[22px]"
            }`}
            style={{ color: "#FFFFFF", textShadow: "0 2px 10px rgba(0,0,0,0.65)" }}
          >
            {thumbHeadline || "DROP THUMBNAIL"}
          </div>
          <div className="h-1" />
        </div>
      )}

      {/* Hover YouTube Watch Later + Queue Buttons (exact 2026 desktop feel) */}
      {showHoverControls && !shorts && !tvMode && (
        <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
          <div className="w-7 h-7 rounded bg-black/80 text-white flex items-center justify-center">
            <Clock className="w-3.5 h-3.5" />
          </div>
          <div className="w-7 h-7 rounded bg-black/80 text-white flex items-center justify-center">
            <ListVideo className="w-3.5 h-3.5" />
          </div>
        </div>
      )}

      {/* Diagnostic Lens: Dead Zones Overlay */}
      {lens === "deadzone" && !shorts && (
        <div className="absolute inset-0 pointer-events-none z-20">
          {/* Outer 4% crop margin */}
          <div className="absolute inset-[4%] border border-dashed border-amber-400/70 rounded-sm" />
          {/* Top-right hover buttons (desktop only) */}
          {showHoverControls && (
            <div
              className="absolute top-1.5 right-1.5 w-[11%] h-[30%] rounded border border-amber-400 bg-amber-500/25 flex items-center justify-center"
              title="Hover Watch Later / Queue Zone"
            >
              <span className="text-[8px] font-bold text-amber-200 leading-none text-center">HOVER</span>
            </div>
          )}
          {/* Bottom-right duration timestamp collision box (Kallaway Rule #2) */}
          <div
            className="absolute bottom-1 right-1 w-[22%] h-[18%] rounded border-2 border-red-500 bg-red-600/40 flex items-center justify-center"
            title="Timestamp Dead Zone"
          >
            <span className="text-[8px] font-extrabold text-white tracking-tight">TIME ZONE</span>
          </div>
          {/* Bottom red progress bar zone */}
          <div className="absolute bottom-0 inset-x-0 h-[5%] bg-red-500/35 border-t border-red-400/80" />
        </div>
      )}

      {/* Diagnostic Lens: Shorts UI Safe Zones */}
      {lens === "deadzone" && shorts && (
        <div className="absolute inset-0 pointer-events-none z-20">
          <div className="absolute right-1.5 bottom-[18%] w-[18%] h-[42%] rounded border border-red-400 bg-red-600/35 flex items-center justify-center">
            <span className="text-[8px] font-bold text-white -rotate-90 whitespace-nowrap">SHORTS RAIL</span>
          </div>
          <div className="absolute bottom-0 inset-x-0 h-[24%] border-t-2 border-red-500 bg-red-600/35 flex items-center justify-center">
            <span className="text-[9px] font-bold text-white">CAPTION & CHANNEL SAFE ZONE</span>
          </div>
        </div>
      )}

      {/* Diagnostic Lens: Rule of Thirds */}
      {lens === "thirds" && (
        <div className="absolute inset-0 pointer-events-none z-20">
          <div className="absolute top-0 bottom-0 left-1/3 w-px bg-emerald-300/65" />
          <div className="absolute top-0 bottom-0 left-2/3 w-px bg-emerald-300/65" />
          <div className="absolute left-0 right-0 top-1/3 h-px bg-emerald-300/65" />
          <div className="absolute left-0 right-0 top-2/3 h-px bg-emerald-300/65" />
          {[
            ["33.33%", "33.33%"],
            ["66.66%", "33.33%"],
            ["33.33%", "66.66%"],
            ["66.66%", "66.66%"],
          ].map(([l, t], idx) => (
            <div
              key={idx}
              className="absolute w-2.5 h-2.5 -ml-1.5 -mt-1.5 rounded-full border-2 border-emerald-300 bg-emerald-500/40"
              style={{ left: l, top: t }}
            />
          ))}
        </div>
      )}

      {/* Timestamp / LIVE Badge (2026 live measured YouTube pill) */}
      {!shorts && (
        <div
          className="absolute font-medium yt-font z-10 leading-none"
          style={{
            bottom: tvMode ? "12px" : compact ? "4px" : "8px",
            right: tvMode ? "12px" : compact ? "4px" : "8px",
            backgroundColor: isLive ? "#CC0000" : "rgba(0, 0, 0, 0.76)",
            color: "#FFFFFF",
            fontSize: tvMode ? "17px" : compact ? "11px" : "12px",
            padding: tvMode ? "5px 8px" : "2px 5px",
            borderRadius: tvMode ? "6px" : "4px",
            letterSpacing: "0.02em",
          }}
        >
          {isLive ? "LIVE" : duration || "14:28"}
        </div>
      )}

      {/* Red Watched Progress Bar */}
      {progressPercent > 0 && !shorts && (
        <div className="absolute bottom-0 inset-x-0 h-[4px] bg-white/25 z-10">
          <div
            className="h-full bg-[#FF0000]"
            style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
          />
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   MAIN COMPONENT: VIBE PACKAGE
   ============================================================================ */

const DEFAULT_METADATA = {
  channelName: "Your Channel",
  channelHandle: "@yourchannel",
  channelAvatarUrl: "",
  verified: true,
  duration: "14:28",
  views: "142K views",
  age: "4 hours ago",
  progressPercent: 0,
  descriptionSnippet: "",
  isLive: false,
  isNew: true,
  hasCC: true,
  has4K: true,
  videoJob: "browse",
  channelStage: "growing",
  videoSummary: "",
  verifiedProof: "",
  targetViewer: "",
  openingLines: "",
  anchor: "",
  bet: "",
  tension: "",
};

// Keep the Claude source self-contained. These helpers are also exercised directly in node:test.
export async function reviewImages(variants) {
  const images = [];
  for (const { id, label, thumbnailText = "", starred = false, imageUrl } of variants) {
    // No image bytes, file paths or filenames in review JSON. Hash one at a time to bound memory.
    let digest = "";
    // Verify browser uploads against the same base64 digest used by portable reviews.
    let dataUrl = imageUrl;
    const local = /^\/api\/assets\/browser_([a-f0-9]{64})\.(?:png|jpg|webp|gif)$/.exec(imageUrl);
    if (local && isLocalStudioHost() && globalThis.crypto?.subtle) {
      const response = await fetch(imageUrl, { redirect: "error" });
      if (!response.ok) throw new Error("Missing thumbnail");
      const blob = await response.blob();
      dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = () => resolve(String(reader.result));
        reader.readAsDataURL(blob);
      });
    }
    if (globalThis.crypto?.subtle && dataUrl?.startsWith("data:image/")) {
      const body = dataUrl.slice(dataUrl.indexOf(",") + 1);
      const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body));
      digest = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
    }
    if (local && digest && digest !== local[1]) throw new Error("Thumbnail has changed");
    images.push({ id, label, digest, thumbnailText, starred });
  }
  return images;
}

export function readReview(data, images) {
  const requireValue = valid => { if (!valid) throw new Error("Invalid review"); };
  const record = item => !!item && typeof item === "object" && !Array.isArray(item);
  const text = (value, max = 10000) => typeof value === "string" && value.length <= max;
  const category = value => FEEDBACK_CATEGORIES.some(c => c.id === value);
  const unit = value => Number.isFinite(value) && value >= 0 && value <= 1;
  function rows(items, max) {
    const seen = new Set();
    requireValue(Array.isArray(items) && items.length <= max);
    for (const item of items) {
      requireValue(record(item) && text(item.id, 128) && item.id && !seen.has(item.id));
      seen.add(item.id);
    }
    return items;
  }
  requireValue(record(data) && data.tool === "vibe-package" && (data.version === undefined || data.version === 2));
  requireValue(text(data.activeTitle, 240) && record(data.metadata));
  const metadata = {};
  for (const [key, value] of Object.entries(data.metadata)) {
    requireValue(Object.hasOwn(DEFAULT_METADATA, key) && typeof value === typeof DEFAULT_METADATA[key]);
    if (key === "channelAvatarUrl") continue; // Preserve the local avatar, including on legacy imports.
    requireValue(typeof value !== "string" || text(value, 100000));
    metadata[key] = value;
  }
  requireValue(["browse", "business", "search"].includes(metadata.videoJob));
  requireValue(["small", "growing", "established"].includes(metadata.channelStage));
  requireValue(unit(metadata.progressPercent / 100));

  const ids = new Map();
  const edits = new Map();
  const duplicateAssignments = [];
  const mismatch = (reason = "") => { throw new Error("Image mismatch" + reason); };
  if (data.version === 2) {
    const saved = rows(data.images, 4);
    if (saved.length !== images.length) mismatch();
    for (const item of saved) {
      requireValue(text(item.digest, 64) && (!item.digest || /^[a-f0-9]{64}$/.test(item.digest)));
      requireValue(text(item.thumbnailText) && typeof item.starred === "boolean");
      const matches = images.filter(v => item.digest ? v.digest === item.digest : v.id === item.id);
      let found = matches.find(v => v.id === item.id);
      if (!found && !item.digest) mismatch(": session required");
      if (!found && matches.length === 1) found = matches[0];
      if (!found && matches.length > 1) {
        const siblings = saved.filter(v => v.digest === item.digest);
        if (siblings.length !== matches.length) mismatch();
        // Reserve any exact live IDs before offering a mapping for identical files.
        const available = matches.filter(v => !edits.has(v.id) && !saved.some(s => s.id === v.id));
        found = available.find(v => v.label === item.label) || available[0];
        if (found) {
          requireValue(typeof item.label === "string" && /^[A-D]$/.test(item.label));
          duplicateAssignments.push({from: item.label, to: found.label, text: item.thumbnailText.slice(0, 60)});
        }
      }
      if (!found || edits.has(found.id)) mismatch();
      ids.set(item.id, found.id);
      edits.set(found.id, { thumbnailText: item.thumbnailText, starred: item.starred });
    }
    if (images.length && !ids.has(data.activeVariantId)) mismatch();
  } else {
    // Old reviews had only live IDs. Guessing by label or upload order misplaces marks.
    for (const image of images) ids.set(image.id, image.id);
  }
  const feedback = rows(data.feedback, 200).map(n => {
    if (!ids.has(n.variantId)) mismatch();
    requireValue(text(n.note) && n.note.trim() && category(n.category) && DRAW_TOOLS.some(t => t.id === n.tool));
    requireValue(typeof n.resolved === "boolean" && text(n.createdAt, 128) && text(n.color, 7) && /^#[a-f0-9]{6}$/i.test(n.color));
    requireValue(unit(n.x) && unit(n.y));
    const item = {
      id: n.id, variantId: ids.get(n.variantId), category: n.category, tool: n.tool, color: n.color,
      note: n.note, x: n.x, y: n.y, resolved: n.resolved, promoteToRule: n.promoteToRule === true, createdAt: n.createdAt,
    };
    if (n.tool === "box" || n.tool === "circle") {
      requireValue(unit(Math.abs(n.w)) && unit(Math.abs(n.h)) && Number.isFinite(n.w) && Number.isFinite(n.h));
      item.w = n.w;
      item.h = n.h;
    } else if (n.tool === "arrow") {
      requireValue(unit(n.x2) && unit(n.y2));
      item.x2 = n.x2;
      item.y2 = n.y2;
    } else if (n.tool === "freehand") {
      requireValue(Array.isArray(n.points) && n.points.length > 0 && n.points.length <= 10000);
      item.points = n.points.map(p => {
        requireValue(record(p) && unit(p.x) && unit(p.y));
        return { x: p.x, y: p.y };
      });
    }
    return item;
  });
  const permanentRules = rows(data.permanentRules, 100).map(({ id, date, rule, category: kind }) => {
    requireValue(text(rule) && text(date, 128) && category(kind));
    return { id, date, rule, category: kind };
  });
  const titleCandidates = rows(data.titleCandidates, 50).map(({ id, text: title, archetype = "", starred }) => {
    requireValue(text(title) && text(archetype));
    return { id, text: title, archetype, starred: starred === true };
  });
  return { activeTitle: data.activeTitle, metadata, feedback, permanentRules, titleCandidates, edits, duplicateAssignments, activeVariantId: ids.get(data.activeVariantId) };
}

export default function VibePackage() {
  // Studio Chrome Theme (dark default, lazy init before first paint to prevent flash)
  const [studioTheme, setStudioTheme] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_THEME_KEY) === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });
  const isLight = studioTheme === "light";

  // Independent YouTube Preview Surface Theme (real YouTube Dark #0F0F0F vs Light #FFFFFF)
  const [ytDark, setYtDark] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_YT_THEME_KEY) !== "light";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_THEME_KEY, studioTheme);
    } catch {}
    if (typeof document !== "undefined") {
      document.documentElement.style.backgroundColor = isLight ? "#F6F5F3" : "#0A0C0B";
      document.documentElement.style.colorScheme = isLight ? "light" : "dark";
    }
  }, [studioTheme, isLight]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_YT_THEME_KEY, ytDark ? "dark" : "light");
    } catch {}
  }, [ytDark]);

  // Core Navigation & Preview State
  const [activeTab, setActiveTab] = useState("preview"); // preview | score | feedback | ideate
  const [surface, setSurface] = useState("home");
  const [lens, setLens] = useState("normal");
  const [niche, setNiche] = useState("ai_tech");
  const [feedSeed, setFeedSeed] = useState(0);
  const [showMetaEditor, setShowMetaEditor] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  // Glance Flash Test Modal
  const [glanceOpen, setGlanceOpen] = useState(false);
  const [glancePhase, setGlancePhase] = useState("ready"); // ready | flash | quiz
  const [glanceDurationMs, setGlanceDurationMs] = useState(1500);

  // Local Live-Sync MCP Server detection
  const [liveSyncConnected, setLiveSyncConnected] = useState(false);
  const [lastSyncNote, setLastSyncNote] = useState("");
  const syncTimerRef = useRef(null);
  const suppressNextSyncRef = useRef(false);

  // Package Data
  const [variants, setVariants] = useState([]);
  const [activeVariantId, setActiveVariantId] = useState("");
  const [saliencyMap, setSaliencyMap] = useState({});
  const [activeTitle, setActiveTitle] = useState("");
  const [blind, setBlind] = useState([]);
  const [picked, setPicked] = useState(null);
  const [reading, setReading] = useState(false);
  const [pendingRemoval, setPendingRemoval] = useState("");
  const [syncIssue, setSyncIssue] = useState("");
  const [sampleMode, setSampleMode] = useState(false);
  const [moreViews, setMoreViews] = useState(false);
  const readingRef = useRef(false);
  const dialogRef = useRef(null);
  const beforeSample = useRef(null);
  const inSample = useRef(false);
  const [titleCandidates, setTitleCandidates] = useState([]);
  const [metadata, setMetadata] = useState(DEFAULT_METADATA);

  // Custom dropped competitor thumbnails
  const [customCompetitors, setCustomCompetitors] = useState([]);

  // Circle-to-Feedback State
  const [feedback, setFeedback] = useState([]);
  const [permanentRules, setPermanentRules] = useState([]);
  const [drawTool, setDrawTool] = useState("circle");
  const [markColor, setMarkColor] = useState("#72DFA5");
  // Each thumbnail owns its unfinished note and mark, including late dictation results.
  const [drafts, setDrafts] = useState({});
  const dictationTarget = useRef("");
  const draftKey = activeVariantId || variants[0]?.id || "";
  const { note: draftNote = "", shape: pendingShape = null, category: markCategory = "contrast", promote: promoteRule = false } = drafts[draftKey] || {};
  const updateDraft = useCallback((patch, key = draftKey) => {
    setDrafts(prev => ({ ...prev, [key]: { ...prev[key], ...patch } }));
  }, [draftKey]);
  const appendSpeech = useCallback((text, key) => {
    if (!key || !text?.trim()) return;
    setDrafts(prev => ({ ...prev, [key]: { ...prev[key], note: `${prev[key]?.note || ""} ${text.trim()}`.trim() } }));
  }, []);
  const [showMarks, setShowMarks] = useState(true);
  const [feedbackFilter, setFeedbackFilter] = useState("all"); // all | open
  const [promptTarget, setPromptTarget] = useState("skill");
  const [isDrawing, setIsDrawing] = useState(false);
  const [draftShape, setDraftShape] = useState(null);

  // Compare Wipe Slider
  const [compareLeftId, setCompareLeftId] = useState("");
  const [compareRightId, setCompareRightId] = useState("");
  const [wipePercent, setWipePercent] = useState(50);

  // Voice Dictation (Hold V)
  const [isDictating, setIsDictating] = useState(false);
  const [dictationMsg, setDictationMsg] = useState("");
  const dictationStopRef = useRef(null);

  // AI Context Brief Importer Modal
  const [briefImportOpen, setBriefImportOpen] = useState(false);
  const [briefImportText, setBriefImportText] = useState("");
  const [contextExpanded, setContextExpanded] = useState(false);

  // Clause 1 Truth Checkboxes
  const [truthChecks, setTruthChecks] = useState([false, false, false]);

  // Toast feedback
  const [toast, setToast] = useState("");
  const toastTimerRef = useRef(null);

  const fileInputRef = useRef(null);
  const compInputRef = useRef(null);
  const avatarInputRef = useRef(null);
  const jsonInputRef = useRef(null);
  const canvasBoxRef = useRef(null);

  const notify = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(""), 3200);
  }, []);

  const activeVariant = useMemo(
    () => variants.find((v) => v.id === activeVariantId) || variants[0] || null,
    [variants, activeVariantId]
  );

  const empty = !sampleMode && !variants.length && activeTab === "preview";
  const ready = Boolean(activeVariant?.telemetry && activeTitle.trim());
  useEffect(() => {
    if (blind.length && !dialogRef.current?.open) dialogRef.current?.showModal();
  }, [blind]);
  function startBlind() {
    const shuffled = [...variants];
    for (let i = shuffled.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setPicked(null);
    setBlind(shuffled);
  }
  function endSample() {
    const prior = beforeSample.current;
    if (!prior) return;
    setVariants(prior.variants);
    setActiveVariantId(prior.activeVariantId);
    setActiveTitle(prior.activeTitle);
    setMetadata(prior.metadata);
    setFeedback(prior.feedback);
    setTitleCandidates(prior.titleCandidates);
    setPermanentRules(prior.permanentRules);
    setTruthChecks(prior.truthChecks);
    setSurface(prior.surface);
    setActiveTab("preview");
    setSampleMode(false);
    setCustomCompetitors(prior.customCompetitors);
    inSample.current = false;
    setDrafts(prior.drafts);
    setBriefImportText(prior.briefImportText);
    setLens(prior.lens);
    setPendingRemoval("");
    beforeSample.current = null;
  }
  function removeVariant(id) {
    const next = variants.filter(v => v.id !== id).map((v, i) => ({...v, label: "ABCD"[i]}));
    setVariants(next);
    if (next.length < 2 && surface === "compare") setSurface("home");
    if (activeVariantId === id) setActiveVariantId(next[0]?.id || "");
    setFeedback(prev => prev.filter(n => n.variantId !== id));
    setDrafts(prev => Object.fromEntries(Object.entries(prev).filter(([key]) => key !== id)));
    setPendingRemoval("");
    setSaliencyMap(prev => Object.fromEntries(Object.entries(prev).filter(([k]) => k !== id)));
  }
  useEffect(() => {
    setIsDrawing(false);
    setDraftShape(null);
  }, [activeVariantId]);

  // Compute live pixel telemetry + saturation map whenever a variant lacks telemetry
  useEffect(() => {
    let cancelled = false;
    variants.forEach((v) => {
      if (v.imageUrl && (!v.telemetry || !saliencyMap[v.id])) {
        analyzeImageTelemetry(v.imageUrl, v.fileSizeBytes).then(({ telemetry, saliencyUrl }) => {
          if (cancelled) return;
          if (telemetry) {
            setVariants((prev) =>
              prev.map((item) => (item.id === v.id ? { ...item, telemetry } : item))
            );
          }
          if (saliencyUrl) {
            setSaliencyMap((prev) => ({ ...prev, [v.id]: saliencyUrl }));
          }
        });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [variants, saliencyMap]);

  // Keep two distinct sides even after a removal or live replacement.
  useEffect(() => {
    const left = variants.find(v => v.id === compareLeftId) || variants[0];
    const right = variants.find(v => v.id === compareRightId && v !== left) || variants.find(v => v !== left);
    setCompareLeftId(left?.id || "");
    setCompareRightId(right?.id || "");
  }, [variants, compareLeftId, compareRightId]);

  // Optional Local Live-Sync Studio Server (auto-connects ONLY on localhost / 127.0.0.1)
  useEffect(() => {
    if (!isLocalStudioHost()) return;
    let es = null;
    let mounted = true;
    fetch("/api/health")
      .then((r) => (r.ok ? r.json() : null))
      .then((health) => {
        if (!mounted || !health?.ok || health.service !== "vibe-package") return;
        es = new EventSource("/api/events");
        es.addEventListener("session", (evt) => {
          try {
            const incoming = JSON.parse(evt.data);
            if (!incoming?.metadata || !mounted) return;
            if (inSample.current) {
              beforeSample.current = { ...beforeSample.current, ...incoming };
              return;
            }
            setLiveSyncConnected(true);
            setSyncIssue("");
            if (Array.isArray(incoming.customCompetitors)) setCustomCompetitors(incoming.customCompetitors);
            suppressNextSyncRef.current = true;
            setActiveTitle(incoming.activeTitle || "");
            setMetadata((prev) => ({ ...prev, ...incoming.metadata }));
            if (Array.isArray(incoming.variants)) setVariants(incoming.variants);
            setActiveVariantId(incoming.activeVariantId || "");
            if (Array.isArray(incoming.titleCandidates)) {
              setTitleCandidates(incoming.titleCandidates);
            }
            if (Array.isArray(incoming.feedback)) setFeedback(incoming.feedback);
            if (Array.isArray(incoming.permanentRules)) setPermanentRules(incoming.permanentRules);
            setLastSyncNote(`Synced ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`);
          } catch {}
        });
      })
      .catch(() => {});
    return () => {
      mounted = false;
      if (es) es.close();
    };
  }, []);

  // Push debounced local edits to Live-Sync Studio Server when connected
  useEffect(() => {
    if (!liveSyncConnected || sampleMode) return;
    if (suppressNextSyncRef.current) {
      suppressNextSyncRef.current = false;
      return;
    }
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      fetch("/api/session", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({
          id: "local_studio",
          updatedAt: new Date().toISOString(),
          activeVariantId,
          activeTitle,
          variants,
          titleCandidates,
          metadata,
          feedback,
          customCompetitors,
          permanentRules,

        }),
      }).then(r => {
        if (!r.ok) throw new Error("save");
        setSyncIssue("");
      }).catch(() => setSyncIssue("Changes are only in this tab. Check the Studio server."));
    }, 450);
    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, [liveSyncConnected, sampleMode, activeVariantId, activeTitle, variants, titleCandidates, metadata, feedback, customCompetitors, permanentRules]);

  // File / Image Ingestion (supports multi-file upload, drag-drop, and Cmd+V paste!)
  const ingestFiles = useCallback(async (fileList) => {
    if (readingRef.current) return;
    if (inSample.current) { notify("Exit the sample to add your own images."); return; }
    const files = Array.from(fileList || []);
    if (!files.length) return;
    if (variants.length + files.length > 4) {
      notify("Up to four thumbnails. Remove a variant before adding more.");
      return;
    }
    if (files.some(f => !/^image\/(png|jpeg|webp|gif)$/i.test(f.type) || !f.size || f.size > 55 * 1024 * 1024)) {
      notify("Use PNG, JPEG, WebP or GIF images up to 55 MB each.");
      return;
    }
    readingRef.current = true;
    setReading(true);
    try {
      const incoming = [];
      for (const file of files) {
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onerror = reject;
          reader.onload = () => resolve(String(reader.result));
          reader.readAsDataURL(file);
        });
        const img = new Image();
        img.src = data;
        await img.decode();
        const label = "ABCD"[variants.length + incoming.length];
        incoming.push({
          id: `var_${Date.now().toString(36)}_${label}`, label, name: file.name.replace(/\.[^.]+$/, "").slice(0, 36),
          imageUrl: data, fileSizeBytes: file.size, thumbnailText: "", version: 1,
          createdAt: new Date().toISOString(), telemetry: null, starred: false,
        });
      }
      setVariants(prev => [...prev, ...incoming].slice(0, 4));
      setActiveVariantId(incoming[0].id);
      setActiveTab("preview");
      setSurface(variants.length + incoming.length > 1 ? "compare" : "home");
      setPendingRemoval("");
    } catch {
      notify("One of these images could not be opened. Your current variants are unchanged.");
    } finally {
      readingRef.current = false;
      setReading(false);
    }
  }, [notify, variants.length]);

  // Global Cmd+V image paste support!
  useEffect(() => {
    const onPaste = (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (document.querySelector("dialog[open]")) return;
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      const imgs = [];
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const f = items[i].getAsFile();
          if (f) imgs.push(f);
        }
      }
      if (imgs.length > 0) {
        e.preventDefault();
        ingestFiles(imgs);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [ingestFiles]);

  // Load 1-Click Sample Package
  const loadSamplePackage = useCallback(() => {
    if (readingRef.current || inSample.current) return;
    beforeSample.current = {customCompetitors, variants, activeVariantId, activeTitle, metadata, feedback, titleCandidates, permanentRules, truthChecks, surface, drafts, briefImportText, lens};
    inSample.current = true;
    setSampleMode(true);
    setCustomCompetitors([]);
    setDrafts({});
    setBriefImportText("");
    setLens("normal");
    setFeedback([]);
    setPermanentRules([]);
    setTitleCandidates([]);
    setTruthChecks([false, false, false]);
    setActiveTab("preview");
    setSurface("home");
    setShowMetaEditor(false);
    setPendingRemoval("");
    const samples = generateSampleThumbnails();
    setVariants(samples);
    setActiveVariantId(samples[0].id);
    setActiveTitle("I Replaced 4 Paid Apps With 1 Free AI Workflow (Full Setup)");
    setMetadata(() => ({
      ...DEFAULT_METADATA,
      channelName: "Vibe Creator Lab",
      channelHandle: "@vibecreatorlab",
      duration: "14:28",
      views: "142K views",
      age: "4 hours ago",
      videoJob: "business",
      videoSummary:
        "I walk through replacing four $60/mo subscriptions ($240/mo total) with one free local open-source AI workflow that cuts weekly editing from 6 hours down to 14 minutes.",
      verifiedProof: "$240/mo saved, 4 paid apps replaced with 1 free workflow, 6 hours to 14 minutes live screen demo",
      targetViewer: "Solo YouTube creators spending too much time and money on fragmented SaaS tools",
      anchor: "AI Video Editing",
      bet: "4 Paid Apps",
      tension: "How can 1 free local workflow replace $240/mo in tools?",
      openingLines:
        "Last month I cancelled $240 in monthly creator apps and rebuilt the entire workflow into one free tool that runs in 14 minutes. Here is the exact live test.",
    }));
  }, [customCompetitors, variants, activeVariantId, activeTitle, metadata, feedback, titleCandidates, permanentRules, truthChecks, surface, drafts, briefImportText, lens]);

  // Offer a smaller sharing copy without changing the original.
  const exportMobileSafeJpg = useCallback(async () => {
    if (!activeVariant || !activeVariant.imageUrl) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = async () => {
      const c = document.createElement("canvas");
      c.width = Math.min(1920, img.naturalWidth || 1920);
      c.height = Math.round((c.width * (img.naturalHeight || 1080)) / (img.naturalWidth || 1920));
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      c.toBlob(
        async (blob) => {
          if (!blob) return;
          const res = await saveBlobSmart(blob, `${activeVariant.name || "thumbnail"}-compact.jpg`);
          if (res.status === "declined") notify("Save cancelled");
          else if (res.status === "saved") notify(`Saved JPG (${Math.round(blob.size / 1024)} KB)`);
          else notify("Could not save JPG in this view");
        },
        "image/jpeg",
        0.9
      );
    };
    img.src = activeVariant.imageUrl;
  }, [activeVariant, notify]);

  // Voice Dictation (Hold V) using window.claude.use("dictation") + Web Speech API fallback.
  // The namespace resolves once on mount so start() runs synchronously inside the key/click gesture.
  const claudeDictRef = useRef(null);
  useEffect(() => {
    const host = typeof window !== "undefined" ? window.claude : null;
    if (!host || typeof host.use !== "function") return;
    let unsubs = [];
    let alive = true;
    Promise.resolve(host.use("dictation"))
      .then((d) => {
        if (!alive || !d || typeof d.start !== "function") return;
        claudeDictRef.current = d;
        unsubs = [
          d.onFinal(({ text }) => {
            appendSpeech(text, dictationTarget.current);
          }),
          d.onState(({ state, reason }) => {
            setIsDictating(state !== "idle");
            if (state === "idle" && reason === "not_granted") {
              setDictationMsg("Dictation is off for this artifact; type notes directly here.");
            } else if (state === "idle" && reason === "unavailable") {
              claudeDictRef.current = null;
            }
          }),
        ];
      })
      .catch(() => {});
    return () => {
      alive = false;
      unsubs.forEach((u) => {
        try {
          u();
        } catch {}
      });
    };
  }, []);

  const startDictation = useCallback(async () => {
    if (isDictating || !draftKey) return;
    dictationTarget.current = draftKey;
    setDictationMsg("");
    const dict = claudeDictRef.current;
    if (dict) {
      dict.start().catch((err) => {
        const code = err && err.code;
        if (code === "not_granted") setDictationMsg("Dictation was not allowed; type notes directly here.");
        else if (code === "dismissed") setDictationMsg("Hold V or the mic again to allow dictation.");
        else if (code === "rate_limited") setDictationMsg("Dictation is busy; try again in a moment.");
        else if (code !== "stopped") setDictationMsg("Dictation unavailable here; type notes directly.");
      });
      dictationStopRef.current = () => {
        dict.stop().catch(() => {});
      };
      return;
    }

    const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR) {
      setDictationMsg("Voice dictation works in Chrome and Claude Desktop; type notes directly here.");
      return;
    }
    try {
      const rec = new SR();
      rec.lang = "en-US";
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (evt) => {
        let added = "";
        for (let i = evt.resultIndex; i < evt.results.length; i++) {
          if (evt.results[i].isFinal) added += evt.results[i][0].transcript + " ";
        }
        appendSpeech(added, draftKey);
      };
      rec.onerror = () => setIsDictating(false);
      rec.onend = () => setIsDictating(false);
      rec.start();
      setIsDictating(true);
      dictationStopRef.current = () => {
        try {
          rec.stop();
        } catch {}
        setIsDictating(false);
      };
    } catch {
      setDictationMsg("Microphone access unavailable; type notes directly.");
    }
  }, [isDictating, draftKey, appendSpeech]);

  const stopDictation = useCallback(() => {
    if (dictationStopRef.current) {
      dictationStopRef.current();
      dictationStopRef.current = null;
    }
    setIsDictating(false);
  }, []);

  // Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      if (document.querySelector("dialog[open]") || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "?") {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
      } else if (e.key === "1") setActiveTab("preview");
      else if (e.key === "2") setActiveTab("score");
      else if (e.key === "3") setActiveTab("feedback");
      else if (e.key === "4") setActiveTab("ideate");
      else if (e.key.toLowerCase() === "c" && activeTab === "feedback") setDrawTool("circle");
      else if (e.key.toLowerCase() === "a" && activeTab === "feedback") setDrawTool("arrow");
      else if (e.key.toLowerCase() === "b" && activeTab === "feedback") setDrawTool("box");
      else if (e.key.toLowerCase() === "m" && activeTab === "feedback") setDrawTool("pin");
      else if (e.key.toLowerCase() === "p" && activeTab === "feedback") setDrawTool("freehand");
      else if (e.key.toLowerCase() === "v" && activeTab === "feedback" && !e.repeat) {
        e.preventDefault();
        startDictation();
      } else if (e.key === "Escape") {
        setLightboxOpen(false);
        setShortcutsOpen(false);
        setGlanceOpen(false);
        setBriefImportOpen(false);
      }
    };
    const onKeyUp = (e) => {
      if (e.key.toLowerCase() === "v" && isDictating) stopDictation();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [activeTab, isDictating, startDictation, stopDictation]);

  // Use the same inputs for the score, comparison, and testing a different title.
  const evaluatePair = useCallback((title, variant) => scorePackage({
    ...metadata, title, thumbnailText: variant?.thumbnailText || "",
    telemetry: variant?.telemetry || null, isShorts: surface === "shorts",
  }), [metadata, surface]);

  const variantScores = useMemo(() => Object.fromEntries(
    variants.map(v => [v.id, evaluatePair(activeTitle, v)])
  ), [variants, activeTitle, evaluatePair]);

  const scoreReport = useMemo(
    () => variantScores[activeVariant?.id] || evaluatePair(activeTitle, null),
    [variantScores, activeVariant, activeTitle, evaluatePair]
  );

  // Competitor Feed merged with user's video at shuffled position
  const activeFeedDeck = useMemo(() => {
    const base = CURATED_FEEDS[niche] || CURATED_FEEDS.ai_tech;
    const pool = [...customCompetitors, ...base.cards];
    const rotated = pool.map((_, i) => pool[(i + feedSeed) % pool.length]);
    const insertIdx = feedSeed % Math.min(6, rotated.length + 1);
    const mine = {
      id: "__user_video__",
      isUser: true,
      title: activeTitle || "Enter your title to preview how it competes",
      channel: metadata.channelName || "Your Channel",
      views: metadata.views || "142K views",
      age: metadata.age || "4 hours ago",
      duration: metadata.duration || "14:28",
      verified: metadata.verified,
      avatarColor: "#0F583D",
      avatarInitials: (metadata.channelName || "YC").slice(0, 2).toUpperCase(),
      avatarUrl: metadata.channelAvatarUrl,
      imageUrl: activeVariant?.imageUrl || "",
      saliencyUrl: activeVariant ? saliencyMap[activeVariant.id] || "" : "",
      progressPercent: metadata.progressPercent,
      isLive: metadata.isLive,
      descriptionSnippet: metadata.descriptionSnippet,
      isNew: metadata.isNew,
      hasCC: metadata.hasCC,
      has4K: metadata.has4K,
    };
    const combined = [...rotated.slice(0, 5)];
    combined.splice(Math.min(insertIdx, combined.length), 0, mine);
    const userIndex = combined.indexOf(mine);
    // Small preview surfaces should always include the submitted thumbnail after shuffling.
    function visible(count) {
      const start = Math.max(0, userIndex - count + 1);
      return combined.slice(start, start + count);
    }
    return { chips: base.chips, items: combined, userIndex, visible };
  }, [niche, customCompetitors, feedSeed, activeTitle, metadata, activeVariant, saliencyMap]);

  // Glance 1.5s Flash Test trigger
  const runGlanceFlash = useCallback(() => {
    setGlancePhase("flash");
    setTimeout(() => {
      setGlancePhase("quiz");
    }, glanceDurationMs);
  }, [glanceDurationMs]);

  // Canvas Drawing Handlers (Tab 3: Feedback)
  const getNormPoint = (e) => {
    const rect = canvasBoxRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height)),
    };
  };

  const handleCanvasDown = (e) => {
    if (!activeVariant) return;
    setShowMarks(true);
    if (e.cancelable && !e.touches) e.preventDefault();
    const pt = getNormPoint(e);
    if (drawTool === "pin") {
      updateDraft({ shape: { tool: "pin", color: markColor, x: pt.x, y: pt.y } });
      return;
    }
    setIsDrawing(true);
    setDraftShape({
      tool: drawTool,
      color: markColor,
      x: pt.x,
      y: pt.y,
      w: 0,
      h: 0,
      x2: pt.x,
      y2: pt.y,
      points: [pt],
    });
  };

  const handleCanvasMove = (e) => {
    if (!isDrawing || !draftShape) return;
    if (e.cancelable && !e.touches) e.preventDefault();
    const pt = getNormPoint(e);
    if (draftShape.tool === "freehand") {
      setDraftShape((prev) => ({ ...prev, points: [...prev.points, pt] }));
    } else if (draftShape.tool === "arrow") {
      setDraftShape((prev) => ({ ...prev, x2: pt.x, y2: pt.y }));
    } else {
      setDraftShape((prev) => ({ ...prev, w: pt.x - prev.x, h: pt.y - prev.y }));
    }
  };

  const handleCanvasUp = () => {
    if (!isDrawing || !draftShape) return;
    setIsDrawing(false);
    const shape = { ...draftShape };
    if ((shape.tool === "circle" || shape.tool === "box") && Math.abs(shape.w) < 0.015 && Math.abs(shape.h) < 0.015) {
      shape.w = 0.14;
      shape.h = 0.14;
      shape.x = Math.min(0.86, Math.max(0, shape.x - 0.07));
      shape.y = Math.min(0.86, Math.max(0, shape.y - 0.07));
    }
    updateDraft({ shape });
    setDraftShape(null);
  };

  const addFeedbackItem = useCallback(
    (overrideText, overrideCategory) => {
      if (!activeVariant) { notify("Choose a thumbnail to attach notes."); return; }
      const fromDraft = overrideText === undefined;
      if (feedback.length >= 200) { notify("This review holds up to 200 notes. Remove an old note first."); return; }
      if (fromDraft && promoteRule && permanentRules.length >= 100) { notify("100 channel rules saved. Uncheck the rule option to add just the note."); return; }
      const noteText = (overrideText !== undefined ? overrideText : draftNote).trim();
      if (noteText.length > 10000) { notify("Please shorten the note to 10,000 characters."); return; }
      if (!noteText) {
        notify("Write or dictate a note first");
        return;
      }
      const shape = (fromDraft && pendingShape) || { tool: "pin", color: markColor, x: 0.5, y: 0.5 };
      const item = {
        id: `fb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        variantId: activeVariant.id,
        tool: shape.tool,
        color: shape.color || markColor,
        category: overrideCategory || markCategory,
        note: noteText,
        x: shape.x,
        y: shape.y,
        w: shape.w,
        h: shape.h,
        x2: shape.x2,
        y2: shape.y2,
        points: shape.points,
        resolved: false,
        promoteToRule: fromDraft && promoteRule,
        createdAt: new Date().toISOString(),
      };
      setFeedback((prev) => [...prev, item]);
      if (item.promoteToRule) {
        setPermanentRules((prev) => [
          {
            id: `rule_${Date.now().toString(36)}`,
            date: new Date().toISOString().slice(0, 10),
            rule: noteText,
            category: item.category,
          },
          ...prev,
        ]);
      }
      if (fromDraft) updateDraft({ note: "", shape: null, promote: false });
      notify("Feedback note pinned");
    },
    [draftNote, pendingShape, markColor, markCategory, activeVariant, promoteRule, notify, updateDraft, feedback.length, permanentRules.length]
  );

  // Export Composite Annotated PNG (thumbnail + all marks + numbered badges)
  const exportAnnotatedPng = useCallback(async () => {
    if (!activeVariant || !activeVariant.imageUrl) {
      notify("Load a thumbnail first");
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = async () => {
      const W = img.naturalWidth || 1280;
      const H = img.naturalHeight || 720;
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, W, H);

      const activeMarks = feedback.filter((f) => f.variantId === activeVariant.id && !f.resolved);
      const lw = Math.max(4, Math.round(W * 0.0045));

      activeMarks.forEach((m, idx) => {
        ctx.save();
        ctx.strokeStyle = m.color || "#72DFA5";
        ctx.fillStyle = m.color || "#72DFA5";
        ctx.lineWidth = lw;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.shadowColor = "rgba(0,0,0,0.7)";
        ctx.shadowBlur = 8;

        const x = m.x * W;
        const y = m.y * H;

        if (m.tool === "circle") {
          const w = (m.w || 0.14) * W;
          const h = (m.h || 0.14) * H;
          ctx.beginPath();
          ctx.ellipse(x + w / 2, y + h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2);
          ctx.stroke();
        } else if (m.tool === "box") {
          ctx.strokeRect(x, y, (m.w || 0.14) * W, (m.h || 0.14) * H);
        } else if (m.tool === "arrow") {
          const x2 = (m.x2 ?? m.x + 0.12) * W;
          const y2 = (m.y2 ?? m.y + 0.12) * H;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          const ang = Math.atan2(y2 - y, x2 - x);
          const head = lw * 3.8;
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.lineTo(x2 - head * Math.cos(ang - 0.5), y2 - head * Math.sin(ang - 0.5));
          ctx.lineTo(x2 - head * Math.cos(ang + 0.5), y2 - head * Math.sin(ang + 0.5));
          ctx.closePath();
          ctx.fill();
        } else if (m.tool === "freehand" && Array.isArray(m.points) && m.points.length > 1) {
          ctx.beginPath();
          ctx.moveTo(m.points[0].x * W, m.points[0].y * H);
          m.points.slice(1).forEach((p) => ctx.lineTo(p.x * W, p.y * H));
          ctx.stroke();
        }

        // Numbered badge
        const r = Math.max(16, Math.round(W * 0.017));
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = "#0F583D";
        ctx.fill();
        ctx.lineWidth = Math.max(2, lw * 0.6);
        ctx.strokeStyle = "#FFFFFF";
        ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `800 ${Math.round(r * 1.15)}px -apple-system, Arial, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(idx + 1), x, y + 1);
        ctx.restore();
      });

      if (liveSyncConnected && !inSample.current && !sampleMode) {
        const dataUrl = c.toDataURL("image/png");
        fetch("/api/annotated", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dataUrl, variantId: activeVariant.id }),
        }).catch(() => {});
      }

      c.toBlob(async (blob) => {
        if (!blob) return;
        const res = await saveBlobSmart(blob, `vibe-package-annotated-${activeVariant.label}.png`);
        if (res.status === "declined") notify("Save cancelled");
        else if (res.status === "saved") notify("Exported annotated PNG");
        else notify("Could not save PNG in this sandbox");
      }, "image/png");
    };
    img.onerror = () => notify("Image unavailable. Reopen the thumbnail to export it.");
    img.src = activeVariant.imageUrl;
  }, [activeVariant, feedback, liveSyncConnected, sampleMode, notify]);

  // Compact review. Restoring never loads a URL from the file or replaces image pixels.
  const [pendingReview, setPendingReview] = useState(null);
  const reviewDialog = useRef(null);
  const [manualCopy, setManualCopy] = useState("");
  const copyDialog = useRef(null);
  useEffect(() => {
    if (pendingReview && !reviewDialog.current?.open) reviewDialog.current?.showModal();
    if (manualCopy && !copyDialog.current?.open) copyDialog.current?.showModal();
  }, [pendingReview, manualCopy]);

  async function exportSessionJson() {
    try {
      const images = await reviewImages(variants);
      const payload = {
        tool: "vibe-package", version: 2, exportedAt: new Date().toISOString(),
        activeTitle, activeVariantId: activeVariant?.id || "", images, titleCandidates,
        metadata: { ...metadata, channelAvatarUrl: "" }, feedback, permanentRules,
        scoreSummary: ready ? {
          totalScore: scoreReport.totalScore, grade: scoreReport.grade,
          bensHits: scoreReport.bensHits, topFixes: scoreReport.topFixes,
        } : null,
      };
      // Check the same limits as import before claiming a review can be restored.
      readReview(payload, images);
      const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
      if (blob.size > 12 * 1024 * 1024) throw new Error();
      const res = await saveBlobSmart(blob, `vibe-package-review-${new Date().toISOString().slice(0, 10)}.json`);
      if (res.status === "declined") notify("Save cancelled");
      else if (res.status === "saved") notify(images.some(v => !v.digest)
        ? "Review exported. These images need the original session to restore."
        : "Review exported. Keep your original images.");
      else notify("Could not save JSON in this view");
    } catch {
      notify("Cannot save this review. Check the title length, note sizes and image availability.");
    }
  }

  async function importSessionJson(file) {
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) { notify("Review file exceeds 12 MB."); return; }
    try {
      const data = JSON.parse(await file.text());
      const images = data.version === 2 ? await reviewImages(variants) : variants;
      const review = readReview(data, images);
      setPendingReview({ ...review, originalVariants: variants });
    } catch (err) {
      if (err.message === "Image mismatch: session required") {
        notify("This review needs its original session. Reopening the files alone cannot reconnect these notes.");
        return;
      }
      notify(err.message === "Image mismatch" ? "Reopen the same original thumbnails before importing this review." : "Invalid review JSON file");
    }
  }

  function applyReview() {
    const review = pendingReview;
    if (review.duplicateAssignments.length && !review.confirmed) return;
    reviewDialog.current?.close();
    if (variants !== review.originalVariants) {
      notify("Images changed. Import the review again.");
      return;
    }
    setVariants(prev => prev.map(v => ({ ...v, ...review.edits.get(v.id) })));
    if (review.activeVariantId) setActiveVariantId(review.activeVariantId);
    setActiveTitle(review.activeTitle);
    setMetadata(prev => ({ ...prev, ...review.metadata }));
    setFeedback(review.feedback);
    setPermanentRules(review.permanentRules);
    setTitleCandidates(review.titleCandidates);
    setTruthChecks([false, false, false]);
    setFeedbackFilter("all");
    notify("Review restored");
  }

  // Build 1-Click AI Context Extractor Prompt (Payton's Video Context Bridge!)
  const aiContextExtractorPrompt = useMemo(() => {
    return `Read my video script, outline, or notes below and reply ONLY with this compact JSON block so I can paste it straight into Vibe Package to score and critique my YouTube thumbnail and title accurately:

\`\`\`json
{
  "videoSummary": "2-3 plain sentences explaining what the video actually delivers and proves.",
  "verifiedProof": "Exact real numbers, timeframes, tests, dollar figures, or artifacts shown on screen (never invent anything).",
  "targetViewer": "The exact person and situation this video helps (Theory of Gary).",
  "anchor": "What this viewer already cares about before clicking (Daniel Faraday Anchor).",
  "bet": "Why this video beats other videos on the same topic or what burden it removes (Faraday Bet).",
  "tension": "The single burning question that makes them click (Faraday Tension).",
  "openingLines": "The exact first 1-3 spoken sentences (first 15 seconds).",
  "thumbnailText": "Any exact words currently visible on my thumbnail (or empty string if visual-only)."
}
\`\`\`

[PASTE YOUR VIDEO IDEA, OUTLINE, OR SCRIPT BELOW]`;
  }, []);

  const importAiContextBrief = useCallback(() => {
    const raw = briefImportText.trim();
    if (!raw) return;
    try {
      if (raw.length > 100000) { notify("Use a shorter video summary."); return; }
      const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      const obj = JSON.parse(jsonMatch ? jsonMatch[0] : cleaned);
      const keys = ["videoSummary", "verifiedProof", "targetViewer", "anchor", "bet", "tension", "openingLines", "thumbnailText"];
      if (!obj || typeof obj !== "object" || !keys.some(k => typeof obj[k] === "string") ||
          keys.some(k => obj[k] !== undefined && typeof obj[k] !== "string") || obj.thumbnailText?.length > 10000) {
        notify("Check the brief fields. Each value should be text.");
        return;
      }
      setMetadata((prev) => ({
        ...prev,
        ...(obj.videoSummary !== undefined ? { videoSummary: String(obj.videoSummary) } : {}),
        ...(obj.verifiedProof !== undefined ? { verifiedProof: String(obj.verifiedProof) } : {}),
        ...(obj.targetViewer !== undefined ? { targetViewer: String(obj.targetViewer) } : {}),
        ...(obj.anchor !== undefined ? { anchor: String(obj.anchor) } : {}),
        ...(obj.bet !== undefined ? { bet: String(obj.bet) } : {}),
        ...(obj.tension !== undefined ? { tension: String(obj.tension) } : {}),
        ...(obj.openingLines !== undefined ? { openingLines: String(obj.openingLines) } : {}),
      }));
      if (obj.thumbnailText !== undefined && activeVariant) {
        setVariants((prev) =>
          prev.map((v) => (v.id === activeVariant.id ? { ...v, thumbnailText: String(obj.thumbnailText) } : v))
        );
      }
      setBriefImportOpen(false);
      setBriefImportText("");
      notify("Imported AI Video Context into calculator");
    } catch {
      if (/^\s*(?:```|\[|\{)/.test(raw)) {
        notify("Check your JSON formatting or paste a plain-text summary.");
        return;
      }
      // A plain-text outline can also serve as the summary.
      setMetadata((prev) => ({ ...prev, videoSummary: raw }));
      setBriefImportOpen(false);
      setBriefImportText("");
      notify("Saved pasted summary into Video Context");
    }
  }, [briefImportText, activeVariant, notify]);

  // Build Complete AI Auto-Apply Packaging Brief (incorporates Video Context + Score + Circled Coordinates!)
  const buildAutoApplyPrompt = useCallback(
    (mode = promptTarget) => {
      const openNotes = feedback.filter((f) => !f.resolved && (!activeVariant || f.variantId === activeVariant.id));
      const lines = [];
      if (mode === "skill") {
        lines.push("Apply this Vibe Package Revision Brief using the `vibe-package` skill.");
        if (liveSyncConnected && !inSample.current) {
          lines.push("Local Vibe Package MCP is running: read `vibe_package_get_feedback`, apply every fix below, and push the revised title and thumbnail back live via `vibe_package_apply_revision`.");
        }
      } else if (mode === "image_gen") {
        lines.push("Edit/regenerate my YouTube thumbnail applying ONLY the surgical visual fixes below. Keep official logos exact, <=3 focal elements, bottom-right timestamp corner clear, and bold phone-readable contrast.");
      } else if (mode === "designer") {
        lines.push("YOUTUBE THUMBNAIL DESIGNER BRIEF (Zero-Guess Spec - Faraday Step 6)");
      } else {
        lines.push("Act as an elite YouTube packaging strategist (synthesizing BENS+IS, Ed Lawrence, Daniel Faraday, Kallaway, Olly Staniland, James Smith, and Paddy Galloway). Apply every fix below and return: (1) 5 sharper truthful titles ranked by click strength, (2) exact thumbnail revision steps, and (3) a regenerated/edited thumbnail if your environment supports image generation.");
      }

      lines.push("");
      lines.push("## Current Package");
      lines.push(`- Active Title (${activeTitle.length} chars): "${activeTitle}"`);
      lines.push(`- Active Variant: ${activeVariant ? `${activeVariant.label} (${activeVariant.name}, v${activeVariant.version})` : "None loaded"}`);
      if (activeVariant?.thumbnailText) lines.push(`- Visible Thumbnail Text: "${activeVariant.thumbnailText}"`);
      lines.push(`- Video Job: ${metadata.videoJob.toUpperCase()} | Channel Stage: ${metadata.channelStage.toUpperCase()}`);
      if (ready) lines.push(`- Current Score: ${scoreReport.totalScore}/100 (${scoreReport.grade}) | Core BENS Hits: ${scoreReport.bensHits}/4 | Faraday Interest: ${scoreReport.faradayInterest.productScore}/100`);

      if (metadata.videoSummary || metadata.verifiedProof || metadata.targetViewer || metadata.anchor || metadata.bet || metadata.tension || metadata.openingLines) {
        lines.push("");
        lines.push("## Video Context & Truth Boundary (Click Principles Clause 1: NEVER invent facts outside this)");
        if (metadata.videoSummary) lines.push(`- What the video actually delivers: ${metadata.videoSummary}`);
        if (metadata.verifiedProof) lines.push(`- Verified proof/numbers on screen: ${metadata.verifiedProof}`);
        if (metadata.targetViewer) lines.push(`- Target viewer ('Gary'): ${metadata.targetViewer}`);
        if (metadata.anchor) lines.push(`- Faraday Anchor: ${metadata.anchor}`);
        if (metadata.bet) lines.push(`- Faraday Bet: ${metadata.bet}`);
        if (metadata.tension) lines.push(`- Faraday Tension: ${metadata.tension}`);
        if (metadata.openingLines) lines.push(`- First 15 seconds: ${metadata.openingLines}`);
      }

      if (activeVariant?.telemetry) {
        const t = activeVariant.telemetry;
        lines.push("");
        lines.push("## Measured Pixel Telemetry");
        lines.push(`- Resolution: ${t.width}x${t.height} | Contrast Dynamic Range: ${t.contrastRange}/100 | Clutter Edge Density: ${t.edgeDensity}/100`);
        lines.push(`- Bottom-Right Dead-Zone Risk: ${t.deadZoneRisk}/100 | Loudest Saturated Region: ${t.loudestColorQuadrant} | Brightest Focus: ${t.brightestQuadrant || "center"}`);
        if (typeof t.wcagPeakContrast === "number") {
          lines.push(`- WCAG Contrast Ratio: ${t.wcagPeakContrast.toFixed(1)}:1 | Color Wheel: ${t.colorHarmony || "monochrome"}${typeof t.dominantHueSepDeg === "number" ? ` (${t.dominantHueSepDeg} deg)` : ""}`);
        }
        lines.push(`- Feed Separation: Dark (#0F0F0F) ${t.darkFeedEdgeDiff}/100 | Light (#FFFFFF) ${t.lightFeedEdgeDiff}/100`);
      }

      if (ready && scoreReport.topFixes.length > 0) {
        lines.push("");
        lines.push("## Priority Score Weaknesses to Fix");
        scoreReport.topFixes.forEach((f, idx) => {
          lines.push(`${idx + 1}. [${f.priority} - ${f.expert}] ${f.action}`);
        });
      }

      if (openNotes.length > 0) {
        lines.push("");
        lines.push("## Circled / Pinned Visual Feedback (Normalized 0..1 Coordinates)");
        openNotes.forEach((n, idx) => {
          const box = n.tool === "circle" || n.tool === "box";
          const x = box ? n.x + Math.min(0, n.w || 0) : n.x;
          const y = box ? n.y + Math.min(0, n.h || 0) : n.y;
          let coords = `x=${x.toFixed(2)}, y=${y.toFixed(2)}`;
          if (box) coords += `, w=${Math.abs(n.w || 0.14).toFixed(2)}, h=${Math.abs(n.h || 0.14).toFixed(2)}`;
          if (n.tool === "arrow") coords += `, to x=${(n.x2 ?? n.x).toFixed(2)}, y=${(n.y2 ?? n.y).toFixed(2)}`;
          lines.push(`${idx + 1}. [${n.category.toUpperCase()} · ${n.tool} @ ${coords}] ${n.note}`);
        });
      }

      if (permanentRules.length > 0) {
        lines.push("");
        lines.push("## Permanent Channel Packaging Rules (Must Honor)");
        permanentRules.slice(0, 8).forEach((r) => lines.push(`- (${r.category}) ${r.rule}`));
      }

      lines.push("");
      lines.push("## Guardrails");
      lines.push("- Clause 1: No outright lies, fake UI, or distorted official logos.");
      lines.push("- Clause 2: Do not sand the title down into boring textbook prose; push truthful curiosity and contrast.");
      lines.push("- Keep bottom-right 22% x 16% duration-badge zone clear and <=3 main visual focal elements.");
      lines.push("- Never repeat the title verbatim in thumbnail text; let the thumbnail show the visual twist or proof.");

      return lines.join("\n");
    },
    [promptTarget, feedback, activeVariant, liveSyncConnected, activeTitle, metadata, scoreReport, permanentRules, ready]
  );

  const copyText = useCallback(
    async (text, successMsg = "Copied to clipboard") => {
      try {
        await navigator.clipboard.writeText(text);
        notify(successMsg);
      } catch {
        setManualCopy(text);
      }
    },
    [notify]
  );

  // Ideation Forge: 8 Expert Title Archetypes generated live from Video Context
  const forgedTitles = useMemo(() => {
    const cleanPhrase = (s, maxW, fallback) => {
      const words = (s || "").trim().split(/\s+/).filter(Boolean);
      return words.length ? words.slice(0, maxW).join(" ") : fallback;
    };
    const topic = cleanPhrase(metadata.anchor, 7, "YouTube packaging");
    const bet = cleanPhrase(metadata.bet, 8, "");
    const proof = cleanPhrase((metadata.verifiedProof || "").split(",")[0], 6, "");
    const viewer = cleanPhrase(metadata.targetViewer, 5, "");
    const question = cleanPhrase(metadata.tension, 20, "").replace(/[?.!]+$/, "");
    const templates = [
      ["Direct benefit", bet ? `${topic} ${/^without\b/i.test(bet) ? bet : `· ${bet}`}` : `How to get started with ${topic}`],
      ["Practical guide", `A practical guide to ${topic}`],
      ["Evidence", proof ? `${topic} (${proof})` : `How ${topic} works`],
      ["Question", question ? `${question}?` : `Is ${topic} worth it?`],
      ["Avoid a mistake", `What to check before trying ${topic}`],
      ["Audience", viewer ? `${topic} for ${viewer}` : `${topic} for beginners`],
      ["Alternative", `A different way to approach ${topic}`],
      ["Tutorial", `${topic} setup, step by step`],
    ];
    return templates.map(([archetype, text], i) => {
      const sc = evaluatePair(text, activeVariant);
      return { id: `forge_${i}`, text, archetype, score: sc.totalScore, bensHits: sc.bensHits, chars: text.length };
    });
  }, [metadata, activeVariant, evaluatePair]);

  // Theme Tokens (Vibe Editors Dark Luxury + High-Contrast Light Mode)
  const T = isLight
    ? {
        page: "bg-[#F6F5F3] text-[#141715]",
        panel: "bg-white border-[#DEDAD5]",
        panelSoft: "bg-[#F1EFEA] border-[#E2DDD6]",
        input: "bg-white border-[#D4CFC8] text-[#141715] placeholder-[#7B7771]",
        muted: "text-[#5C5954]",
        subtle: "text-[#78746E]",
        accentText: "text-[#0F583D]",
        accentBg: "bg-[#0F583D] text-white hover:bg-[#136949]",
        accentPill: "bg-[#E4F4EC] text-[#0F583D] border-[#B6DFCA]",
        chipIdle: "bg-[#F1EFEA] text-[#2F3330] border-[#D8D3CC] hover:bg-[#E7E3DC]",
        chipActive: "bg-[#0F583D] text-white border-[#0F583D]",
        swatchIdle: "border-[#B8B2AD]",
        markCount: "text-[#3F7F5E]",
      }
    : {
        page: "bg-[#0A0C0B] text-[#F2F0EF]",
        panel: "bg-[#121614] border-[#232A26]",
        panelSoft: "bg-[#171C19] border-[#262F2A]",
        input: "bg-[#0E1210] border-[#2A332E] text-[#F2F0EF] placeholder-[#76807A]",
        muted: "text-[#A7B0AA]",
        subtle: "text-[#7C8680]",
        accentText: "text-[#72DFA5]",
        accentBg: "bg-[#0F583D] text-[#FBFEFF] hover:bg-[#157250]",
        accentPill: "bg-[#0F583D]/30 text-[#72DFA5] border-[#235F47]",
        chipIdle: "bg-[#171C19] text-[#CDD5D0] border-[#2A332E] hover:bg-[#1F2723]",
        chipActive: "bg-[#0F583D] text-[#FBFEFF] border-[#72DFA5]",
        swatchIdle: "border-white/30",
        markCount: "text-[#72DFA5]",
      };

  const ytBg = ytDark ? "#0F0F0F" : "#FFFFFF";
  const ytSurface = ytDark ? "#272727" : "#F2F2F2";
  const ytPrimary = ytDark ? "#F1F1F1" : "#0F0F0F";
  const ytSecondary = ytDark ? "#AAAAAA" : "#606060";
  const ytBorder = ytDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)";

  const activeMarks = feedback.filter(f => f.variantId === activeVariant?.id);
  const openMarks = activeMarks.filter(f => !f.resolved);
  const openFeedbackCount = openMarks.length;
  const visibleMarks = feedbackFilter === "all" ? activeMarks : openMarks;
  const lastVisible = visibleMarks.at(-1);
  // Feedback annotates original pixels, even when preview surfaces crop a portrait cover.
  const originalRatio = activeVariant?.telemetry?.aspectRatio || 16 / 9;
  const overlayHeight = 1000 / originalRatio;
  const markNumber = item => item.resolved ? "✓" : openMarks.indexOf(item) + 1;

  /* ==========================================================================
     RENDER YOUTUBE CARD HELPERS (HOME, SIDEBAR, SEARCH, MOBILE, TV, SHORTS)
     ========================================================================== */

  const renderDesktopHomeCard = (item, compact = false, keyOverride) => (
    <div key={keyOverride || item.id} className="flex flex-col gap-2.5 min-w-0 yt-font">
      <div className={item.isUser ? "ring-2 ring-[#72DFA5]/65 rounded-[12px] p-0.5 -m-0.5" : ""}>
        <ThumbnailViewport
          imageUrl={item.imageUrl}
          saliencyUrl={item.saliencyUrl}
          lens={item.isUser ? lens : lens === "squint" || lens === "grayscale" ? lens : "normal"}
          duration={item.duration}
          progressPercent={item.isUser ? item.progressPercent : 0}
          isLive={item.isUser ? item.isLive : false}
          compact={compact}
          placeholderTitle={item.title}
          palette={item.palette}
          thumbTag={item.thumbTag}
          thumbHeadline={item.thumbHeadline}
          onClick={item.isUser ? () => setLightboxOpen(true) : undefined}
        />
      </div>
      <div className="flex gap-3 items-start pr-1">
        {item.avatarUrl ? (
          <img src={item.avatarUrl} alt={item.channel} className="w-9 h-9 rounded-full object-cover shrink-0 mt-0.5" />
        ) : (
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold text-white shrink-0 mt-0.5"
            style={{ backgroundColor: item.avatarColor }}
          >
            {item.avatarInitials}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div
            className={`font-medium line-clamp-2 ${compact ? "text-[14px] leading-[20px]" : "text-[16px] leading-[22px]"}`}
            style={{ color: ytPrimary }}
          >
            {item.title}
          </div>
          <div className="text-[13px] leading-[19px] mt-1 truncate" style={{ color: ytSecondary }}>
            <span>{item.channel}</span>
            {item.verified && <VerifiedBadge dark={ytDark} />}
          </div>
          <div className="text-[13px] leading-[18px] truncate" style={{ color: ytSecondary }}>
            {item.views} · {item.age}
          </div>
        </div>
        <MoreVertical className="w-4 h-4 shrink-0 mt-1 opacity-70" style={{ color: ytPrimary }} />
      </div>
    </div>
  );

  const renderCompactSidebarRow = (item, widthPx = 168) => (
    <div key={item.id} className="flex gap-2.5 items-start yt-font">
      <div
        className={`shrink-0 ${item.isUser ? "ring-2 ring-[#72DFA5]/70 rounded-[8px]" : ""}`}
        style={{ width: `${widthPx}px` }}
      >
        <ThumbnailViewport
          imageUrl={item.imageUrl}
          saliencyUrl={item.saliencyUrl}
          lens={item.isUser ? lens : lens === "squint" || lens === "grayscale" ? lens : "normal"}
          duration={item.duration}
          progressPercent={item.isUser ? item.progressPercent : 0}
          isLive={item.isUser ? item.isLive : false}
          roundedClass="rounded-[8px]"
          compact
          placeholderTitle={item.title}
          palette={item.palette}
          thumbTag={item.thumbTag}
          thumbHeadline={item.thumbHeadline}
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[14px] font-medium leading-[20px] line-clamp-2" style={{ color: ytPrimary }}>
          {item.title}
        </div>
        <div className="text-[12px] leading-[18px] mt-1 truncate" style={{ color: ytSecondary }}>
          {item.channel}
          {item.verified && <VerifiedBadge dark={ytDark} />}
        </div>
        <div className="text-[12px] leading-[16px] truncate" style={{ color: ytSecondary }}>
          {item.views} · {item.age}
        </div>
      </div>
      <MoreVertical className="w-4 h-4 shrink-0 opacity-65" style={{ color: ytPrimary }} />
    </div>
  );

  /* ==========================================================================
     JSX LAYOUT
     ========================================================================== */

  return (
    <div className={`vp-wrapper min-h-screen ${T.page} transition-colors duration-150`}>
      {/* Hidden File Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/gif,image/webp"
        multiple
        className="hidden"
        onChange={(e) => {
          ingestFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={compInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith("image/"));
          files.slice(0, 6).forEach((f, idx) => {
            const reader = new FileReader();
            reader.onload = () => {
              setCustomCompetitors((prev) => [
                {
                  id: `comp_${Date.now()}_${idx}`,
                  title: f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
                  channel: "Competitor Channel",
                  views: `${(Math.floor(Math.random() * 420) + 45)}K views`,
                  age: "3 days ago",
                  duration: "12:18",
                  verified: true,
                  avatarColor: "#475569",
                  avatarInitials: "CC",
                  niche: "custom",
                  imageUrl: String(reader.result || ""),
                },
                ...prev.slice(0, 5),
              ]);
            };
            reader.readAsDataURL(f);
          });
          notify(`Added ${files.length} real competitor thumbnail${files.length > 1 ? "s" : ""} to feed`);
          e.target.value = "";
        }}
      />
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => setMetadata((prev) => ({ ...prev, channelAvatarUrl: String(reader.result || "") }));
          reader.readAsDataURL(f);
          e.target.value = "";
        }}
      />
      <input
        ref={jsonInputRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={(e) => {
          importSessionJson(e.target.files && e.target.files[0]);
          e.target.value = "";
        }}
      />

      {/* TOP BAR (Dark default + Light toggle at the very top) */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-md ${isLight ? "bg-[#F6F5F3]/95 border-[#DEDAD5]" : "bg-[#0A0C0B]/95 border-[#1E2521]"}`}>
        <div className="max-w-[1440px] mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand Mark (VP Heritage Monogram matching Vibe Edit VE geometry) */}
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shadow-sm p-1 ${
                isLight
                  ? "bg-white border-[#D4CFC8]"
                  : "bg-[#0F1412] border-[#263C31]"
              }`}
            >
              <svg viewBox="0 0 430 312" className="w-8 h-6" role="img" aria-label="Vibe Package">
                <defs>
                  <linearGradient id="vp-hdr-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="304">
                    <stop offset="0" stopColor="#0F583D" />
                    <stop offset="0.45" stopColor={isLight ? "#20634A" : "#679E88"} />
                    <stop offset="1" stopColor={isLight ? "#4D816E" : "#F2F0EF"} />
                  </linearGradient>
                </defs>
                <path d="M0 0 H68.00 L115.52 125.05 L163.04 0 H231.04 L115.52 304.00 Z" fill="url(#vp-hdr-grad)" />
                <path
                  fillRule="evenodd"
                  d="M254.57 0.00 H322.00 A96.00 96.00 0 0 1 322.00 192.00 H250.00 L207.45 304.00 H139.05 Z M297.50 56.00 L364.00 96.00 L269.38 136.00 Z"
                  fill="url(#vp-hdr-grad)"
                />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-[16px] tracking-tight">Vibe Package</span>
                {liveSyncConnected && (
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                      isLight
                        ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                        : "bg-emerald-500/15 text-emerald-400 border-emerald-500/35"
                    }`}
                  >
                    <Radio className="w-3 h-3 animate-pulse" />
                    Live MCP {lastSyncNote ? `· ${lastSyncNote}` : ""}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Primary 4-Tab Switcher */}
          <nav className={`vp-nav flex items-center p-1 rounded-xl border ${T.panelSoft}`}>
            {[
              { id: "preview", label: "Preview", icon: Monitor },
              { id: "score", label: ready ? `Score · ${scoreReport.totalScore}` : "Score", icon: Target },
              { id: "feedback", label: `Feedback${openFeedbackCount ? ` (${openFeedbackCount})` : ""}`, icon: Pencil },
              { id: "ideate", label: "Ideas", icon: Lightbulb },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  aria-pressed={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-all cursor-pointer ${
                    active ? T.accentBg : `${T.muted} hover:opacity-100`
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {sampleMode && <button onClick={endSample} className={`px-3 py-2 text-xs rounded-lg border ${T.chipActive}`}>Exit sample</button>}
            <button
              onClick={() => setShortcutsOpen(true)}
              className={`p-2 rounded-lg border cursor-pointer ${T.chipIdle}`}
              title="Keyboard shortcuts (?)"
              aria-label="Keyboard shortcuts"
            >
              <Keyboard className="w-4 h-4" />
            </button>
            <button
              onClick={() => setStudioTheme((t) => (t === "dark" ? "light" : "dark"))}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold border cursor-pointer ${T.chipIdle}`}
              aria-label="Toggle theme" title="Toggle Studio Dark / Light theme"
            >
              {isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              <span className="hidden md:inline">{isLight ? "Dark" : "Light"}</span>
            </button>
          </div>
        </div>
      </header>

      <style>{`
        .vp-landing { max-width:1080px; margin:clamp(38px,10vh,120px) auto; padding:0 24px; }
        .vp-landing h1 { font-size:clamp(33px,4vw,54px); font-weight:720; letter-spacing:-.054em; line-height:1.05; margin:12px 0; }
        .vp-launch {display:grid; grid-template-columns:1.45fr 1fr; gap:18px; margin-top:32px}
        .vp-drop, .vp-example {padding:32px; border-radius:20px; min-height:340px; display:flex; flex-direction:column; justify-content:center; align-items:center; gap:16px; text-align:center}
        .vp-drop {border:1px dashed #559170; background:radial-gradient(ellipse at 50% 38%, #409d6922,transparent 70%)}
        .vp-example {border:1px solid #71948240; background:#72997b0a}
        .vp-deck {width:236px; height:142px; position:relative; margin-bottom:6px}
        .vp-deck div {position:absolute; inset:14px 8px; color:#fcfaf5; display:flex;align-items:center;justify-content:center; border-radius:10px; box-shadow:0 9px 24px #0004; font-size:30px; font-weight:850; letter-spacing:-1.8px}
        .vp-deck div:nth-child(1){transform:translate(-18px,-5px) rotate(-10deg);background:#ecc380}
        .vp-deck div:nth-child(2){transform:translate(19px,-3px) rotate(10deg);background:#669e85}
        .vp-deck div:nth-child(3){background:linear-gradient(125deg,#162923 50%,#0f583d 50%);border:1px solid #72dfa56b}
        .vp-deck b {color:#72dfa5;margin-left:12px}
        .vp-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
        .vp-tools button,.vp-tools select{font-size:12px;font-weight:600;border-radius:8px;padding:7px 10px;cursor:pointer}
        .vp-dialog {padding:clamp(16px,4vw,42px); width:min(840px,94vw);max-height:94vh;overflow:auto;margin:auto;color:inherit;border-radius:22px}
        .vp-dialog::backdrop{background:rgba(5,9,7,.93)}
        .vp-dialog button:focus-visible, .vp-tools button:focus-visible {outline:2px solid #57b98a;outline-offset:2px}
        .vp-wrapper :is(button,summary,select,input,textarea):focus-visible{outline:2px solid #57b98a;outline-offset:2px}
        .vp-wrapper summary{cursor:pointer}
        .vp-wrapper main {overflow-wrap:anywhere}
        .vp-wrapper button:disabled {cursor:default;opacity:.68}
        .vp-wrapper .vp-detail summary {list-style:none;display:flex;align-items:center;gap:8px}
        .vp-detail summary::-webkit-details-marker {display:none}
        .vp-detail summary::before {content:"";height:8px;width:8px;flex-shrink:0;border-right:1.5px solid;border-bottom:1.5px solid;transform:rotate(45deg);margin:-4px 4px 0}
        .vp-detail[open] summary::before {transform:rotate(225deg);margin-top:4px}
        .vp-detail:not([open]) summary {margin-bottom:0}
        .vp-variants > div {min-width:0;flex:1 1 0;max-width:145px}
        .vp-variants .vp-file {min-width:0;flex:1;container-type:inline-size}
        @container(max-width:110px){.vp-filename {display:none}}
        @container(max-width:80px){.vp-small-score {display:none}}
        @container(max-width:42px){.vp-file img {display:none}}
        @media(max-width:639px){
          .vp-nav button {min-height:34px}
          .vp-compare {padding:14px}
          .vp-compare-grid {grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
          .vp-compare-grid > div {padding:4px}
          .vp-compare-grid .vp-card-name,.vp-compare-grid .vp-stats {display:none}
          .vp-compare-grid .vp-card-title {font-size:12px;line-height:16px;margin-top:6px}
          .vp-compare-grid .vp-label {font-size:11px;padding:2px 6px}
          .vp-compare-grid .vp-score {font-size:11px}
        }
        @media(max-width:870px) {
          .vp-variants img { width:27px;height:21px }
          .vp-variants {gap:4px}
          .vp-nav {order:3;width:100%;justify-content:space-around}
          .vp-nav button {padding:6px 4px;white-space:nowrap;font-size:12px}
          .vp-nav svg {display:none}
          .vp-landing{margin:30px auto;padding:0 16px}
          .vp-launch{grid-template-columns:minmax(0,1fr);margin-top:20px;gap:12px}
          .vp-drop,.vp-example{padding:20px;min-height:200px;gap:10px}
          .vp-deck{transform:scale(.82);height:128px}
          .vp-tools button,.vp-tools select{padding:7px}
          .vp-wrapper header{position:relative}
        }
      `}</style>
      {syncIssue && <p className="mx-auto max-w-[1440px] p-3 text-sm" role="alert">{syncIssue}</p>}
      {empty ? (
        <section className="vp-landing">
          <h1>Which thumbnail gets the click?</h1>
          <p className={T.muted}>See your title and thumbnail together on YouTube. Compare up to four versions before you publish.</p>
          <div className="vp-launch">
            <div className="vp-drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();ingestFiles(e.dataTransfer.files)}}>
              <Upload className={`w-8 h-8 ${isLight ? "text-[#0F583D]" : "text-[#72DFA5]"}`} />
              <h2 className="text-xl font-bold">{reading ? "Opening images…" : "Drop thumbnails here"}</h2>
              <button disabled={reading} onClick={()=>fileInputRef.current?.click()} className={`rounded-xl px-5 py-3 text-sm font-semibold ${T.accentBg}`}>Choose images</button>
              <span className={`text-xs ${T.muted}`}>PNG, JPG, WebP or GIF · You can also paste an image</span>
            </div>
            <div className="vp-example">
              <div className="vp-deck" aria-hidden="true"><div/><div/><div>6 HRS <b>14 MIN</b></div></div>
              <h2 className="text-lg font-semibold">Try three examples</h2>
              <button disabled={reading} onClick={loadSamplePackage} className={`px-4 py-2 text-sm rounded-lg border font-semibold ${T.chipIdle}`}>Try Sample</button>
            </div>
          </div>
        </section>
      ) : (

      <section className="max-w-[1440px] mx-auto px-4 pt-4">
        <div
          className={`rounded-2xl border p-3.5 ${T.panel}`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            ingestFiles(e.dataTransfer.files);
          }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
            {/* Variant Slots A / B / C / D + Upload */}
            <div className="vp-variants lg:col-span-4 flex items-center gap-2 flex-wrap">
              <button
                hidden={sampleMode || variants.length >= 4} disabled={reading}
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-bold cursor-pointer ${T.accentBg}`}
              >
                <Upload className="w-3.5 h-3.5" />
                {reading ? "Opening…" : variants.length === 0 ? "Choose images" : "Add"}
              </button>
              {variants.map((v) => {
                const isAct = activeVariant && v.id === activeVariant.id;
                const vScore = variantScores[v.id]?.totalScore;
                return (
                  <div
                    key={v.id}
                    className={`flex items-center rounded-xl border transition-colors ${isAct ? T.chipActive : T.chipIdle}`}
                  >
                    <button
                      type="button" aria-label={`Select variant ${v.label}`} aria-pressed={isAct}
                      className="vp-file flex items-center gap-1 pl-1 py-1 text-left cursor-pointer rounded-lg min-h-9"
                      onClick={() => setActiveVariantId(v.id)}
                      title={v.name}
                    >
                      <img src={v.imageUrl} alt="" className="w-10 h-6 rounded object-cover bg-black" />
                      <span className="min-w-0 leading-tight">
                        <span className="block text-[12px] font-extrabold">
                          {v.label}<span className="vp-small-score">{ready && v.telemetry && vScore !== undefined ? ` · ${vScore}` : ""}</span>
                        </span>
                        <span className="vp-filename block text-[10px] opacity-80 truncate">{v.name}</span>
                      </span>
                    </button>
                    <button
                      onClick={() => setPendingRemoval(v.id)}
                      className="px-1.5 py-2 opacity-75 hover:opacity-100 cursor-pointer"
                      disabled={reading || (sampleMode && variants.length === 1)}
                      aria-label={`Remove variant ${v.label}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
              {variants.length === 0 && (
                <span className={`text-[11px] ${T.subtle}`}>or drag PNG/JPG here · Cmd+V paste · up to 50 MB 4K</span>
              )}
            </div>

            {/* Live Title Input + Char Counter */}
            <div className="lg:col-span-5">
              <div className="relative">
                <input
                  type="text"
                  value={activeTitle}
                  onChange={(e) => setActiveTitle(e.target.value)}
                  maxLength={240} aria-label="Video title" placeholder="Type the title viewers will see"
                  className={`w-full rounded-xl border pl-3.5 pr-20 py-2.5 text-[14px] font-medium focus:outline-none focus:ring-2 focus:ring-[#72DFA5]/60 ${T.input}`}
                />
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                  <span
                    className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${
                      activeTitle.length > 70
                        ? "bg-red-500/20 text-red-400"
                        : activeTitle.length > 58
                          ? "bg-amber-500/20 text-amber-400"
                          : "bg-emerald-500/20 text-emerald-400"
                    }`}
                  >
                    {activeTitle.length}/100
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Status + Channel Metadata Toggle */}
            <div className="lg:col-span-3 flex items-center justify-end gap-2 flex-wrap">
              {variants.length >= 2 && <button onClick={startBlind} className={`px-3 py-2 rounded-lg text-xs font-semibold ${T.accentBg}`}>Blind pick</button>}
              <button
                onClick={() => setShowMetaEditor((s) => !s)}
                className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-[12px] font-semibold border cursor-pointer ${T.chipIdle}`}
              >
                <span>Details</span>
                {showMetaEditor ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* 2026 File Spec Strip (Updated 50 MB Desktop Limit, NOT outdated 2 MB hard-block!) */}
          {pendingRemoval && <div role="alert" className="flex gap-2 flex-wrap items-center mt-3 text-sm">
            Remove variant {variants.find(v => v.id === pendingRemoval)?.label} and its notes?
            <button className={`border px-3 py-1 rounded-lg ${T.chipIdle}`} onClick={()=>setPendingRemoval("")}>Cancel</button>
            <button disabled={reading} className={`border px-3 py-1 rounded-lg ${T.chipIdle}`} onClick={()=>removeVariant(pendingRemoval)}>Remove</button>
          </div>}
          {activeVariant?.telemetry && (showMetaEditor || scoreReport.fileSpecs.some(s=>s.severity==="fail" || s.severity==="warn")) && (
            <div className="mt-2.5 pt-2.5 border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-2">
                {scoreReport.fileSpecs.map((spec, idx) => (
                  <span
                    key={idx}
                    title={spec.detail}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold ${
                      spec.severity === "fail"
                        ? "bg-red-500/20 text-red-400 border border-red-500/40"
                        : spec.severity === "warn"
                          ? "bg-amber-500/20 text-amber-400 border border-amber-500/40"
                          : spec.severity === "info"
                            ? "bg-sky-500/15 text-sky-400 border border-sky-500/35"
                            : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/35"
                    }`}
                  >
                    {spec.severity === "fail" || spec.severity === "warn" ? (
                      <AlertTriangle className="w-3 h-3" />
                    ) : spec.severity === "info" ? (
                      <Info className="w-3 h-3" />
                    ) : (
                      <CheckCircle2 className="w-3 h-3" />
                    )}
                    {spec.label}
                  </span>
                ))}
                {activeVariant.telemetry.fileSizeBytes > 2 * 1024 * 1024 && (
                  <button
                    onClick={exportMobileSafeJpg}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border font-semibold cursor-pointer ${T.chipIdle}`}
                  >
                    <Download className="w-3 h-3" />
                    Save smaller JPG
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={activeVariant.thumbnailText || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setVariants((prev) =>
                      prev.map((v) => (v.id === activeVariant.id ? { ...v, thumbnailText: val } : v))
                    );
                  }}
                  placeholder="Words visible on thumbnail (checks title overlap)..."
                  className={`rounded-lg border px-2.5 py-1 text-[11px] w-64 ${T.input}`}
                />
              </div>
            </div>
          )}

          {/* Expandable Channel & Metadata Controls */}
          {showMetaEditor && (
            <div className={`mt-3 pt-3 border-t grid grid-cols-2 md:grid-cols-6 gap-2.5 text-[12px] ${isLight ? "border-[#E5E1DA]" : "border-[#232A26]"}`}>
              <div>
                <label className={`block text-[10px] font-bold uppercase mb-1 ${T.subtle}`}>Channel Name</label>
                <input
                  value={metadata.channelName}
                  onChange={(e) => setMetadata((p) => ({ ...p, channelName: e.target.value }))}
                  className={`w-full rounded-lg border px-2.5 py-1.5 ${T.input}`}
                />
              </div>
              <div>
                <label className={`block text-[10px] font-bold uppercase mb-1 ${T.subtle}`}>Duration Pill</label>
                <input
                  value={metadata.duration}
                  onChange={(e) => setMetadata((p) => ({ ...p, duration: e.target.value }))}
                  className={`w-full rounded-lg border px-2.5 py-1.5 ${T.input}`}
                />
              </div>
              <div>
                <label className={`block text-[10px] font-bold uppercase mb-1 ${T.subtle}`}>Views · Age</label>
                <div className="flex gap-1">
                  <input
                    value={metadata.views}
                    onChange={(e) => setMetadata((p) => ({ ...p, views: e.target.value }))}
                    className={`w-1/2 rounded-lg border px-2 py-1.5 ${T.input}`}
                  />
                  <input
                    value={metadata.age}
                    onChange={(e) => setMetadata((p) => ({ ...p, age: e.target.value }))}
                    className={`w-1/2 rounded-lg border px-2 py-1.5 ${T.input}`}
                  />
                </div>
              </div>
              <div>
                <label className={`block text-[10px] font-bold uppercase mb-1 ${T.subtle}`}>
                  Watched Bar ({metadata.progressPercent}%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={metadata.progressPercent}
                  onChange={(e) => setMetadata((p) => ({ ...p, progressPercent: Number(e.target.value) }))}
                  className="w-full accent-[#FF0000] mt-1.5"
                />
              </div>
              <div className="flex flex-col justify-between">
                <label className={`block text-[10px] font-bold uppercase mb-1 ${T.subtle}`}>Avatar & Badges</label>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={() => avatarInputRef.current && avatarInputRef.current.click()}
                    className={`px-2 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${T.chipIdle}`}
                  >
                    Avatar
                  </button>
                  <button
                    onClick={() => setMetadata((p) => ({ ...p, verified: !p.verified }))}
                    className={`px-2 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${metadata.verified ? T.chipActive : T.chipIdle}`}
                  >
                    Verified
                  </button>
                  <button
                    onClick={() => setMetadata((p) => ({ ...p, isLive: !p.isLive }))}
                    className={`px-2 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${metadata.isLive ? "bg-red-600 text-white border-red-500" : T.chipIdle}`}
                  >
                    LIVE
                  </button>
                </div>
              </div>
              <div className="flex flex-col justify-between">
                <label className={`block text-[10px] font-bold uppercase mb-1 ${T.subtle}`}>Competitor Feed</label>
                <button
                  onClick={() => compInputRef.current && compInputRef.current.click()}
                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${T.accentPill}`}
                >
                  + Drop Real Competitors
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      )}
      <main className="max-w-[1440px] mx-auto px-4 py-4 pb-16">
        {/* ==================== TAB 1: EXACT 2026 YOUTUBE PREVIEW ==================== */}
        {activeTab === "preview" && !empty && (
          <div className="space-y-4">
            <div className="vp-tools">
              {SURFACES.filter(s=>["home","phone","compare"].includes(s.id)).map(s=>(
                <button key={s.id} aria-pressed={surface===s.id} onClick={()=>setSurface(s.id)}
                  className={`border ${surface === s.id ? T.chipActive : T.chipIdle}`}>{s.label}</button>
              ))}
              <select aria-label="All preview sizes" className={`border ${T.input}`} value={["home","phone","compare"].includes(surface) ? "" : surface} onChange={e=>setSurface(e.target.value)}>
                <option disabled value="">More views</option>
                {SURFACES.filter(s=>!["home","phone","compare"].includes(s.id)).map(s=><option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
              <select aria-label="Visual lens" className={`border ${T.input}`} value={lens} onChange={e=>setLens(e.target.value)}>
                {LENSES.map(l=><option key={l.id} value={l.id}>Lens · {l.label}</option>)}
              </select>
              <button className={`border ${T.chipIdle}`} onClick={()=>{setGlancePhase("ready");setGlanceOpen(true)}}>Glance test</button>
              <button aria-expanded={moreViews} className={`border ${T.chipIdle}`} onClick={()=>setMoreViews(v=>!v)}>Feed settings</button>
              {moreViews && <>
                <select aria-label="Competitor feed niche" className={`border ${T.input}`} value={niche} onChange={e=>setNiche(e.target.value)}>
                  {Object.entries(CURATED_FEEDS).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
                </select>
                <button className={`border ${T.chipIdle}`} onClick={()=>setFeedSeed(s=>s+1)}>Shuffle</button>
                <button className={`border ${T.chipIdle}`} onClick={()=>setYtDark(v=>!v)}>YouTube {ytDark?"Dark":"Light"}</button>
              </>}
            </div>
            {/* SURFACE 1: DESKTOP HOME FEED (Full 2026 YouTube Shell) */}
            {surface === "home" && (
              <div
                className="rounded-2xl overflow-hidden border shadow-xl"
                style={{ backgroundColor: ytBg, borderColor: ytBorder }}
              >
                {/* Real 2026 YouTube Desktop Header */}
                <div
                  className="px-4 py-2.5 flex items-center justify-between gap-4 border-b"
                  style={{ borderColor: ytBorder }}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col gap-1 opacity-75">
                      <span className="w-4 h-0.5 block" style={{ backgroundColor: ytPrimary }} />
                      <span className="w-4 h-0.5 block" style={{ backgroundColor: ytPrimary }} />
                      <span className="w-4 h-0.5 block" style={{ backgroundColor: ytPrimary }} />
                    </div>
                    <YouTubeLogo dark={ytDark} />
                  </div>
                  <div className="hidden md:flex items-center flex-1 max-w-[540px]">
                    <div
                      className="flex-1 px-4 py-1.5 rounded-l-full border text-[13px] yt-font"
                      style={{
                        backgroundColor: ytDark ? "#121212" : "#FFFFFF",
                        borderColor: ytDark ? "#303030" : "#CCCCCC",
                        color: ytSecondary,
                      }}
                    >
                      Search
                    </div>
                    <div
                      className="px-4 py-1.5 rounded-r-full border border-l-0 flex items-center"
                      style={{
                        backgroundColor: ytDark ? "#222222" : "#F8F8F8",
                        borderColor: ytDark ? "#303030" : "#CCCCCC",
                        color: ytPrimary,
                      }}
                    >
                      <Search className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Bell className="w-4 h-4" style={{ color: ytPrimary }} />
                    <div className="w-7 h-7 rounded-full bg-[#0F583D] text-white text-[11px] font-bold flex items-center justify-center">
                      {(metadata.channelName || "YC").slice(0, 2).toUpperCase()}
                    </div>
                  </div>
                </div>

                <div className="flex">
                  {/* Authentic Mini Left Rail */}
                  <div className="hidden sm:flex flex-col items-center gap-5 py-4 px-2 w-[72px] shrink-0">
                    {[
                      { icon: Home, label: "Home", active: true },
                      { icon: Play, label: "Shorts" },
                      { icon: Layers, label: "Subs" },
                      { icon: ListVideo, label: "You" },
                    ].map((nav) => {
                      const I = nav.icon;
                      return (
                        <div key={nav.label} className="flex flex-col items-center gap-1">
                          <I className="w-5 h-5" style={{ color: nav.active ? ytPrimary : ytSecondary }} />
                          <span className="text-[10px] yt-font" style={{ color: nav.active ? ytPrimary : ytSecondary }}>
                            {nav.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Chips + 3-Col Video Grid */}
                  <div className="flex-1 p-4 min-w-0">
                    <div className="flex items-center gap-2 overflow-x-auto pb-4">
                      {activeFeedDeck.chips.map((chip, idx) => (
                        <span
                          key={chip}
                          className="px-3 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap yt-font"
                          style={{
                            backgroundColor: idx === 0 ? ytPrimary : ytSurface,
                            color: idx === 0 ? ytBg : ytPrimary,
                          }}
                        >
                          {chip}
                        </span>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-8">
                      {activeFeedDeck.items.map((item) => renderDesktopHomeCard(item, false))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SURFACE 2: DEDICATED IPHONE FRAME (Mobile Home + Mobile Column) */}
            {surface === "phone" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Realistic iPhone 16 Pro Hardware Shell */}
                <div className="lg:col-span-5 flex justify-center">
                  <div className="w-[390px] max-w-full rounded-[48px] p-3 bg-[#1A1C1B] border-[4px] border-[#323735] shadow-2xl">
                    <div
                      className="rounded-[38px] overflow-hidden flex flex-col"
                      style={{ backgroundColor: ytBg, minHeight: "760px" }}
                    >
                      {/* iOS Status Bar + Dynamic Island */}
                      <div className="px-6 pt-3 pb-2 flex items-center justify-between text-[12px] font-bold" style={{ color: ytPrimary }}>
                        <span>9:41</span>
                        <div className="w-24 h-6 rounded-full bg-black" />
                        <span className="text-[11px]">5G · 94%</span>
                      </div>

                      {/* Mobile YouTube Top Bar */}
                      <div className="px-3.5 py-2 flex items-center justify-between border-b" style={{ borderColor: ytBorder }}>
                        <YouTubeLogo dark={ytDark} />
                        <div className="flex items-center gap-4" style={{ color: ytPrimary }}>
                          <Cast className="w-4 h-4" />
                          <Bell className="w-4 h-4" />
                          <Search className="w-4 h-4" />
                        </div>
                      </div>

                      {/* Category Chips */}
                      <div className="px-3 py-2 flex gap-2 overflow-x-auto">
                        {activeFeedDeck.chips.slice(0, 4).map((c, i) => (
                          <span
                            key={c}
                            className="px-2.5 py-1 rounded-lg text-[12px] font-medium whitespace-nowrap yt-font"
                            style={{
                              backgroundColor: i === 0 ? ytPrimary : ytSurface,
                              color: i === 0 ? ytBg : ytPrimary,
                            }}
                          >
                            {c}
                          </span>
                        ))}
                      </div>

                      {/* Edge-to-Edge Full-Width Mobile Feed Cards (375x211 exact YouTube mobile!) */}
                      <div className="flex-1 overflow-y-auto space-y-5 pb-4">
                        {[
                          activeFeedDeck.items[activeFeedDeck.userIndex],
                          activeFeedDeck.items[(activeFeedDeck.userIndex + 1) % activeFeedDeck.items.length],
                        ].map((item) => (
                          <div key={item.id} className="yt-font">
                            <ThumbnailViewport
                              imageUrl={item.imageUrl}
                              saliencyUrl={item.saliencyUrl}
                              lens={item.isUser ? lens : lens === "squint" || lens === "grayscale" ? lens : "normal"}
                              duration={item.duration}
                              progressPercent={item.isUser ? item.progressPercent : 0}
                              isLive={item.isUser ? item.isLive : false}
                              roundedClass="rounded-none"
                              showHoverControls={false}
                              placeholderTitle={item.title}
                              palette={item.palette}
                              thumbTag={item.thumbTag}
                              thumbHeadline={item.thumbHeadline}
                            />
                            <div className="px-3 pt-2.5 flex gap-3 items-start">
                              <div
                                className="w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold text-white shrink-0"
                                style={{ backgroundColor: item.avatarColor }}
                              >
                                {item.avatarInitials}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-[14px] font-medium leading-[19px] line-clamp-2" style={{ color: ytPrimary }}>
                                  {item.title}
                                </div>
                                <div className="text-[12px] leading-[17px] mt-0.5 truncate" style={{ color: ytSecondary }}>
                                  {item.channel} · {item.views} · {item.age}
                                </div>
                              </div>
                              <MoreVertical className="w-4 h-4 shrink-0 mt-0.5 opacity-70" style={{ color: ytPrimary }} />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* iOS YouTube Bottom Navigation Bar */}
                      <div
                        className="px-4 py-2.5 border-t grid grid-cols-5 text-center text-[10px] yt-font"
                        style={{ borderColor: ytBorder, color: ytPrimary }}
                      >
                        <div className="flex flex-col items-center gap-0.5 font-semibold">
                          <Home className="w-4 h-4" />
                          Home
                        </div>
                        <div className="flex flex-col items-center gap-0.5 opacity-70">
                          <Play className="w-4 h-4" />
                          Shorts
                        </div>
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-7 h-7 rounded-full border flex items-center justify-center" style={{ borderColor: ytSecondary }}>
                            <Plus className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="flex flex-col items-center gap-0.5 opacity-70">
                          <Layers className="w-4 h-4" />
                          Subs
                        </div>
                        <div className="flex flex-col items-center gap-0.5 opacity-70">
                          <ListVideo className="w-4 h-4" />
                          You
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Companion Panel: Mobile Up Next Column (160x90) + 1/16th iPhone Squint Card */}
                <div className="lg:col-span-7 space-y-4">
                  <div className={`rounded-2xl border p-4 ${T.panel}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-[15px]">Mobile Column & Up Next (160x90 Stress Test)</h3>
                        <p className={`text-[12px] ${T.muted}`}>
                          Where titles clip fastest (~42 chars) and busy thumbnails collapse into unreadable smudges.
                        </p>
                      </div>
                    </div>
                    <div className="rounded-xl p-4 space-y-3" style={{ backgroundColor: ytBg }}>
                      {activeFeedDeck.visible(4).map((item) => renderCompactSidebarRow(item, 160))}
                    </div>
                  </div>

                  {/* Ed Lawrence 240x135 + Kallaway 1/16th iPhone Micro-Glance Check */}
                  <div className={`rounded-2xl border p-4 ${T.panel}`}>
                    <h3 className="font-bold text-[15px] mb-1">240x135 Phone-Scale & Kallaway 1/16th Micro-Check</h3>
                    <p className={`text-[12px] mb-3 ${T.muted}`}>
                      Ed Lawrence's 240x135 audit and Kallaway's Rule #5: if the subject and core words are unreadable at these exact pixel sizes, simplify before uploading.
                    </p>
                    <div className="flex flex-wrap items-end gap-6 p-4 rounded-xl" style={{ backgroundColor: ytBg }}>
                      <div>
                        <div className="text-[11px] font-semibold mb-1.5" style={{ color: ytSecondary }}>
                          240x135 (Phone Feed Audit)
                        </div>
                        <div style={{ width: "240px" }}>
                          <ThumbnailViewport
                            imageUrl={activeVariant?.imageUrl}
                            saliencyUrl={activeVariant ? saliencyMap[activeVariant.id] : ""}
                            lens={lens}
                            duration={metadata.duration}
                            progressPercent={metadata.progressPercent}
                            compact
                            roundedClass="rounded-[8px]"
                          />
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] font-semibold mb-1.5" style={{ color: ytSecondary }}>
                          130x73 (Extreme Micro Glance)
                        </div>
                        <div style={{ width: "130px" }}>
                          <ThumbnailViewport
                            imageUrl={activeVariant?.imageUrl}
                            saliencyUrl={activeVariant ? saliencyMap[activeVariant.id] : ""}
                            lens={lens}
                            duration={metadata.duration}
                            progressPercent={0}
                            compact
                            roundedClass="rounded-[6px]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SURFACE 3: AUTHENTIC 2026 DESKTOP SEARCH RESULTS */}
            {surface === "search" && (
              <div
                className="rounded-2xl border p-5 space-y-5 shadow-xl yt-font"
                style={{ backgroundColor: ytBg, borderColor: ytBorder }}
              >
                <div className="flex flex-wrap gap-3 items-center justify-between pb-3 border-b" style={{ borderColor: ytBorder }}>
                  <YouTubeLogo dark={ytDark} />
                  <div className="flex flex-wrap gap-2">
                    {["All", "Videos", "Unwatched", "Recently uploaded"].map((c, i) => (
                      <span
                        key={c}
                        className="px-3 py-1 rounded-lg text-[12px] font-medium"
                        style={{
                          backgroundColor: i === 0 ? ytPrimary : ytSurface,
                          color: i === 0 ? ytBg : ytPrimary,
                        }}
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                {activeFeedDeck.visible(4).map((item) => (
                  <div key={item.id} className="flex flex-col md:flex-row gap-4 items-start">
                    <div
                      className={`w-full md:w-[440px] shrink-0 ${
                        item.isUser ? "ring-2 ring-[#72DFA5]/70 rounded-[12px] p-0.5 -m-0.5" : ""
                      }`}
                    >
                      <ThumbnailViewport
                        imageUrl={item.imageUrl}
                        saliencyUrl={item.saliencyUrl}
                        lens={item.isUser ? lens : lens === "squint" || lens === "grayscale" ? lens : "normal"}
                        duration={item.duration}
                        progressPercent={item.isUser ? item.progressPercent : 0}
                        isLive={item.isUser ? item.isLive : false}
                        placeholderTitle={item.title}
                        palette={item.palette}
                        thumbTag={item.thumbTag}
                        thumbHeadline={item.thumbHeadline}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[18px] leading-[26px] font-normal line-clamp-2" style={{ color: ytPrimary }}>
                          {item.title}
                        </h3>
                        <MoreVertical className="w-4 h-4 shrink-0 mt-1 opacity-70" style={{ color: ytPrimary }} />
                      </div>
                      <div className="text-[12px] mt-0.5" style={{ color: ytSecondary }}>
                        {item.views} · {item.age}
                      </div>
                      <div className="flex items-center gap-2 my-2.5">
                        <div
                          className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                          style={{ backgroundColor: item.avatarColor }}
                        >
                          {item.avatarInitials}
                        </div>
                        <span className="text-[12px]" style={{ color: ytSecondary }}>
                          {item.channel}
                          {item.verified && <VerifiedBadge dark={ytDark} />}
                        </span>
                      </div>
                      <p className="text-[12px] leading-[18px] line-clamp-2" style={{ color: ytSecondary }}>
                        {item.descriptionSnippet ||
                          "Full breakdown with step-by-step demonstrations, live comparisons, and practical takeaways."}
                      </p>
                      <div className="flex items-center gap-1.5 mt-2">
                        {(item.isUser ? metadata.isNew : true) && (
                          <span
                            className="text-[11px] font-semibold px-1.5 py-0.5 rounded"
                            style={{ backgroundColor: ytSurface, color: ytSecondary }}
                          >
                            New
                          </span>
                        )}
                        {(item.isUser ? metadata.has4K : true) && (
                          <span
                            className="text-[11px] font-semibold px-1.5 py-0.5 rounded"
                            style={{ backgroundColor: ytSurface, color: ytSecondary }}
                          >
                            4K
                          </span>
                        )}
                        {(item.isUser ? metadata.hasCC : false) && (
                          <span
                            className="text-[11px] font-semibold px-1.5 py-0.5 rounded"
                            style={{ backgroundColor: ytSurface, color: ytSecondary }}
                          >
                            CC
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* SURFACE 4: WATCH PAGE SIDEBAR (UP NEXT) */}
            {surface === "sidebar" && (
              <div
                className="rounded-2xl border p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 shadow-xl yt-font"
                style={{ backgroundColor: ytBg, borderColor: ytBorder }}
              >
                <div className="lg:col-span-7 space-y-3">
                  <div className="aspect-video rounded-xl bg-black/90 border border-white/10 flex flex-col items-center justify-center text-white/70">
                    <Play className="w-12 h-12 mb-2 opacity-50" />
                    <span className="text-[13px] font-semibold">Active Video Player (Simulated Watch Context)</span>
                    <span className="text-[11px] opacity-60 mt-1">
                      Check if your video pulls attention away from the player in the right-hand Up Next rail
                    </span>
                  </div>
                  <div className="text-[18px] font-bold" style={{ color: ytPrimary }}>
                    Currently Watching: Related Video In Your Niche
                  </div>
                </div>
                <div className="lg:col-span-5 space-y-3">
                  <div className="flex gap-2 pb-1">
                    {["All", "Related", "Recently uploaded"].map((c, i) => (
                      <span
                        key={c}
                        className="px-2.5 py-1 rounded-lg text-[12px] font-medium"
                        style={{
                          backgroundColor: i === 0 ? ytPrimary : ytSurface,
                          color: i === 0 ? ytBg : ytPrimary,
                        }}
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                  {activeFeedDeck.items.map((item) => renderCompactSidebarRow(item, 168))}
                </div>
              </div>
            )}

            {/* SURFACE 5: ALL 11 SURFACES (Full ThumbsUp.tv Parity Upgraded to 2026 YouTube!) */}
            {surface === "all" && (
              <div
                className="rounded-2xl border p-6 space-y-8 shadow-xl yt-font"
                style={{ backgroundColor: ytBg, borderColor: ytBorder }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: ytBorder }}>
                  <div>
                    <h2 className="text-[18px] font-bold" style={{ color: ytPrimary }}>
                      All preview sizes
                    </h2>
                    <p className="text-[12px]" style={{ color: ytSecondary }}>
                      Compare 11 web, mobile and TV layouts. Large previews scale down to fit the screen.
                    </p>
                  </div>
                  <button
                    onClick={() => setLightboxOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold bg-[#0F583D] text-white cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    View Original Full Size
                  </button>
                </div>

                {/* Web Browser 8 Views */}
                <div className="space-y-6">
                  <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#72DFA5]">
                    Web Browser (8 Views)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
                    <div>
                      <div className="text-[12px] font-bold mb-2" style={{ color: ytSecondary }}>
                        1. Home Large (360x202)
                      </div>
                      <div style={{ maxWidth: "360px" }}>
                        {renderDesktopHomeCard(activeFeedDeck.items[activeFeedDeck.userIndex], false, "all_hl")}
                      </div>
                    </div>
                    <div>
                      <div className="text-[12px] font-bold mb-2" style={{ color: ytSecondary }}>
                        2. Home Small (240x135)
                      </div>
                      <div style={{ maxWidth: "240px" }}>
                        {renderDesktopHomeCard(activeFeedDeck.items[activeFeedDeck.userIndex], true, "all_hs")}
                      </div>
                    </div>
                    <div>
                      <div className="text-[12px] font-bold mb-2" style={{ color: ytSecondary }}>
                        3. Sidebar / Up Next (168x94)
                      </div>
                      {renderCompactSidebarRow(activeFeedDeck.items[activeFeedDeck.userIndex], 168)}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    <div>
                      <div className="text-[12px] font-bold mb-2" style={{ color: ytSecondary }}>
                        4. Channel Page: Large (424x238 · 1-Line Title Clamp)
                      </div>
                      <div style={{ maxWidth: "424px" }}>
                        <ThumbnailViewport
                          imageUrl={activeVariant?.imageUrl}
                          saliencyUrl={activeVariant ? saliencyMap[activeVariant.id] : ""}
                          lens={lens}
                          duration={metadata.duration}
                          progressPercent={metadata.progressPercent}
                        />
                        <div className="mt-2 text-[14px] font-medium line-clamp-1" style={{ color: ytPrimary }}>
                          {activeTitle}
                        </div>
                        <div className="text-[12px] mt-0.5" style={{ color: ytSecondary }}>
                          {metadata.views} · {metadata.age}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-5">
                      <div>
                        <div className="text-[12px] font-bold mb-2" style={{ color: ytSecondary }}>
                          5. Channel Page: Small (210x118)
                        </div>
                        <div style={{ maxWidth: "210px" }}>
                          <ThumbnailViewport
                            imageUrl={activeVariant?.imageUrl}
                            saliencyUrl={activeVariant ? saliencyMap[activeVariant.id] : ""}
                            lens={lens}
                            duration={metadata.duration}
                            compact
                            roundedClass="rounded-[8px]"
                          />
                          <div className="mt-1.5 text-[14px] font-medium line-clamp-2" style={{ color: ytPrimary }}>
                            {activeTitle}
                          </div>
                          <div className="text-[12px] mt-0.5" style={{ color: ytSecondary }}>
                            {metadata.views} · {metadata.age}
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="text-[12px] font-bold mb-2" style={{ color: ytSecondary }}>
                          6. History (246x138 + Description Snippet)
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3 items-start">
                          <div style={{ width: "246px", maxWidth: "100%" }} className="shrink-0">
                            <ThumbnailViewport
                              imageUrl={activeVariant?.imageUrl}
                              saliencyUrl={activeVariant ? saliencyMap[activeVariant.id] : ""}
                              lens={lens}
                              duration={metadata.duration}
                              progressPercent={Math.max(35, metadata.progressPercent)}
                              roundedClass="rounded-[10px]"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[16px] leading-[22px] line-clamp-2" style={{ color: ytPrimary }}>
                              {activeTitle}
                            </div>
                            <div className="text-[12px] mt-1" style={{ color: ytSecondary }}>
                              {metadata.channelName} · {metadata.views}
                            </div>
                            <div className="text-[12px] mt-1.5 line-clamp-2" style={{ color: ytSecondary }}>
                              {metadata.descriptionSnippet}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    <div>
                      <div className="text-[12px] font-bold mb-2" style={{ color: ytSecondary }}>
                        7. Watch Later: Large (312x176)
                      </div>
                      <div style={{ maxWidth: "312px" }}>
                        <ThumbnailViewport
                          imageUrl={activeVariant?.imageUrl}
                          saliencyUrl={activeVariant ? saliencyMap[activeVariant.id] : ""}
                          lens={lens}
                          duration={metadata.duration}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="text-[12px] font-bold mb-2" style={{ color: ytSecondary }}>
                        8. Watch Later: List (160x90)
                      </div>
                      <div className="flex gap-3 items-center">
                        <div style={{ width: "160px" }} className="shrink-0">
                          <ThumbnailViewport
                            imageUrl={activeVariant?.imageUrl}
                            saliencyUrl={activeVariant ? saliencyMap[activeVariant.id] : ""}
                            lens={lens}
                            duration={metadata.duration}
                            compact
                            roundedClass="rounded-[8px]"
                          />
                        </div>
                        <div>
                          <div className="text-[15px] font-medium line-clamp-2" style={{ color: ytPrimary }}>
                            {activeTitle}
                          </div>
                          <div className="text-[12px] mt-1" style={{ color: ytSecondary }}>
                            {metadata.channelName}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mobile 2 Views */}
                <div className="pt-6 border-t space-y-4" style={{ borderColor: ytBorder }}>
                  <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#72DFA5]">
                    Mobile (2 Views)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    <div>
                      <div className="text-[12px] font-bold mb-2" style={{ color: ytSecondary }}>
                        9. Mobile Home: Full Width (375x211)
                      </div>
                      <div style={{ maxWidth: "375px" }}>
                        <ThumbnailViewport
                          imageUrl={activeVariant?.imageUrl}
                          saliencyUrl={activeVariant ? saliencyMap[activeVariant.id] : ""}
                          lens={lens}
                          duration={metadata.duration}
                          roundedClass="rounded-none"
                        />
                        <div className="pt-2.5 flex gap-3 items-start">
                          <div className="w-9 h-9 rounded-full bg-[#0F583D] text-white text-[12px] font-bold flex items-center justify-center shrink-0">
                            {(metadata.channelName || "YC").slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-[14px] font-medium line-clamp-2" style={{ color: ytPrimary }}>
                              {activeTitle}
                            </div>
                            <div className="text-[12px] mt-0.5" style={{ color: ytSecondary }}>
                              {metadata.channelName} · {metadata.views} · {metadata.age}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="text-[12px] font-bold mb-2" style={{ color: ytSecondary }}>
                        10. Mobile Column (160x90)
                      </div>
                      {renderCompactSidebarRow(activeFeedDeck.items[activeFeedDeck.userIndex], 160)}
                    </div>
                  </div>
                </div>

                {/* Apple TV / Living Room */}
                <div className="pt-6 border-t space-y-4" style={{ borderColor: ytBorder }}>
                  <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#72DFA5]">
                    11. Apple TV / YouTube Living Room (512x288)
                  </div>
                  <div className="rounded-2xl p-6 bg-[#0F0F0F] text-white">
                    <div style={{ maxWidth: "512px" }}>
                      <ThumbnailViewport
                        imageUrl={activeVariant?.imageUrl}
                        saliencyUrl={activeVariant ? saliencyMap[activeVariant.id] : ""}
                        lens={lens}
                        duration={metadata.duration}
                        tvMode
                        roundedClass="rounded-[14px]"
                      />
                      <div className="mt-3 text-[24px] font-semibold leading-[32px] line-clamp-2 text-white">
                        {activeTitle}
                      </div>
                      <div className="text-[15px] text-[#AAAAAA] mt-1">
                        {metadata.channelName} · {metadata.views} · {metadata.age}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SURFACE 6: YOUTUBE SHORTS 9:16 PREVIEW */}
            {surface === "shorts" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 flex justify-center">
                  <div className="w-[330px] rounded-[40px] p-2.5 bg-[#191B1A] border-[3px] border-[#333936] shadow-2xl">
                    <div className="relative rounded-[32px] overflow-hidden bg-black aspect-[9/16]">
                      <ThumbnailViewport
                        imageUrl={activeVariant?.imageUrl}
                        saliencyUrl={activeVariant ? saliencyMap[activeVariant.id] : ""}
                        lens={lens}
                        shorts
                        showHoverControls={false}
                      />
                      {/* Authentic Shorts Right Rail */}
                      <div className="absolute right-3 bottom-24 flex flex-col items-center gap-4 text-white z-10 drop-shadow">
                        <div className="flex flex-col items-center text-[11px] font-semibold">
                          <ThumbsUp className="w-6 h-6" />
                          <span>42K</span>
                        </div>
                        <div className="flex flex-col items-center text-[11px] font-semibold">
                          <MessageSquare className="w-6 h-6" />
                          <span>618</span>
                        </div>
                        <div className="flex flex-col items-center text-[11px] font-semibold">
                          <Share2 className="w-6 h-6" />
                          <span>Share</span>
                        </div>
                      </div>
                      {/* Bottom Channel + Title Overlay */}
                      <div className="absolute inset-x-0 bottom-0 p-4 pt-12 bg-gradient-to-t from-black/90 via-black/45 to-transparent text-white z-10 yt-font">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-7 h-7 rounded-full bg-[#0F583D] text-[11px] font-bold flex items-center justify-center">
                            {(metadata.channelName || "YC").slice(0, 2).toUpperCase()}
                          </div>
                          <span className="text-[13px] font-bold">{metadata.channelHandle}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-white text-black text-[11px] font-bold">
                            Subscribe
                          </span>
                        </div>
                        <div className="text-[13px] leading-[18px] line-clamp-2 pr-12">{activeTitle}</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className={`lg:col-span-7 rounded-2xl border p-5 space-y-4 ${T.panel}`}>
                  <h3 className="font-bold text-[16px]">YouTube Shorts Cover & Home Shelf Check</h3>
                  <p className={`text-[13px] ${T.muted}`}>
                    Toggle the <strong>Dead Zones</strong> lens above to inspect exact collision overlap against the right-side Like/Comment rail and bottom channel caption bar. Shorts covers also crop to a 9:16 card inside the desktop and mobile Home Shorts shelf below.
                  </p>
                  <div className="p-4 rounded-xl grid grid-cols-3 gap-3 yt-font" style={{ backgroundColor: ytBg }}>
                    {[0, 1, 2].map((idx) => (
                      <div key={idx}>
                        <ThumbnailViewport
                          imageUrl={idx === 1 ? activeVariant?.imageUrl : undefined}
                          saliencyUrl={idx === 1 && activeVariant ? saliencyMap[activeVariant.id] : ""}
                          lens={idx === 1 ? lens : "normal"}
                          shorts
                          roundedClass="rounded-[12px]"
                          palette={idx === 0 ? ["#1A1025", "#5B21B6", "#DDD6FE"] : ["#17120A", "#92400E", "#FDE68A"]}
                          thumbTag="SHORTS"
                          thumbHeadline={idx === 0 ? "3 SEC HOOK" : "LIVE TEST"}
                        />
                        <div className="mt-1.5 text-[13px] font-medium line-clamp-2" style={{ color: ytPrimary }}>
                          {idx === 1 ? activeTitle : idx === 0 ? "Why 90% of Shorts Die at Second 2" : "Testing a 1-Click Audio Chain"}
                        </div>
                        <div className="text-[11px]" style={{ color: ytSecondary }}>
                          {idx === 1 ? metadata.views : idx === 0 ? "1.2M views" : "310K views"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SURFACE 7: TV / 10-FOOT LIVING ROOM */}
            {surface === "tv" && (
              <div className="rounded-3xl bg-[#0F0F0F] border-4 border-[#272727] p-7 text-white shadow-2xl yt-font space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <YouTubeLogo dark />
                    <span className="text-[13px] text-[#AAAAAA]">Living Room 10-Foot TV Preview (40%+ of YouTube Watch Time)</span>
                  </div>
                  <span className="text-[12px] text-[#72DFA5] font-semibold">Recommended For You</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {activeFeedDeck.visible(3).map((item) => (
                    <div
                      key={item.id}
                      className={`transition-transform ${
                        item.isUser ? "scale-[1.03] ring-4 ring-white rounded-[16px] p-1 bg-white/5" : "opacity-85"
                      }`}
                    >
                      <ThumbnailViewport
                        imageUrl={item.imageUrl}
                        saliencyUrl={item.saliencyUrl}
                        lens={item.isUser ? lens : lens === "squint" || lens === "grayscale" ? lens : "normal"}
                        duration={item.duration}
                        progressPercent={item.isUser ? item.progressPercent : 0}
                        tvMode
                        roundedClass="rounded-[12px]"
                        placeholderTitle={item.title}
                        palette={item.palette}
                        thumbTag={item.thumbTag}
                        thumbHeadline={item.thumbHeadline}
                      />
                      <div className="mt-3 text-[20px] font-semibold leading-[26px] line-clamp-2 text-white">
                        {item.title}
                      </div>
                      <div className="text-[14px] text-[#AAAAAA] mt-1">
                        {item.channel} · {item.views} · {item.age}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SURFACE 8: A/B/C/D COMPARE + DRAGGABLE WIPE SLIDER */}
            {surface === "compare" && (
              <div className="space-y-5">
                {variants.length < 2 ? (
                  <div className={`rounded-2xl border p-8 text-center ${T.panel}`}>
                    <Columns className={`w-10 h-10 mx-auto mb-2 ${T.accentText}`} />
                    <h3 className="font-bold text-[16px]">Upload at least 2 thumbnails (or click Try Sample)</h3>
                    <p className={`text-[13px] mt-1 mb-4 ${T.muted}`}>
                      Use the slider to see what changes between two images.
                    </p>
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => fileInputRef.current && fileInputRef.current.click()}
                        className={`px-4 py-2 rounded-xl text-[13px] font-bold cursor-pointer ${T.accentBg}`}
                      >
                        Upload Variants
                      </button>
                      <button
                        onClick={loadSamplePackage}
                        className={`px-4 py-2 rounded-xl text-[13px] font-semibold border cursor-pointer ${T.accentPill}`}
                      >
                        Load 3 Sample Variants
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Side-by-Side Leaderboard Grid in Real YouTube Surface */}
                    <div className="vp-compare rounded-2xl border p-5 yt-font" style={{ backgroundColor: ytBg, borderColor: ytBorder }}>
                      <div className="flex flex-wrap items-baseline justify-between gap-1 mb-4">
                        <h2 className="text-[16px] font-bold" style={{ color: ytPrimary }}>Compare thumbnails</h2>
                        <span className="text-[13px]" style={{ color: ytSecondary }}>
                          {activeTitle.trim() ? "Same title. Star a favorite or compare without scores." : "Add a shared title above to score each image."}
                        </span>
                      </div>
                      <div className={`vp-compare-grid grid grid-cols-1 gap-4 sm:grid-cols-2 ${variants.length === 4 ? "lg:grid-cols-4" : variants.length === 3 ? "lg:grid-cols-3" : ""}`}>
                        {variants.map((v) => {
                          const vs = variantScores[v.id];
                          return (
                            <div
                              key={v.id}
                              onClick={() => setActiveVariantId(v.id)}
                              className={`min-w-0 rounded-xl p-2 cursor-pointer transition-all ${
                                v.id === activeVariant?.id ? "ring-2 ring-[#72DFA5]" : ""
                              }`}
                            >
                              <div className="flex items-center gap-2 justify-between mb-2">
                                <span title={v.name} className="vp-label text-[12px] truncate font-bold px-2 py-0.5 rounded bg-[#0F583D] text-[#E0FDEB]">
                                  {v.label}<span className="vp-card-name"> · {v.name}</span>
                                </span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {ready && v.telemetry && vs && (
                                    <span className="vp-score text-[12px] font-bold" style={{color:ytPrimary}}>
                                      {vs.totalScore}/100
                                    </span>
                                  )}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setVariants((prev) =>
                                        prev.map((x) => (x.id === v.id ? { ...x, starred: !x.starred } : x))
                                      );
                                    }}
                                    className="cursor-pointer"
                                    aria-label={`Favorite variant ${v.label}`} aria-pressed={Boolean(v.starred)}
                                  >
                                    <Star
                                      className={`w-4 h-4 ${
                                        v.starred ? "fill-amber-400 text-amber-400" : "text-zinc-500"
                                      }`}
                                    />
                                  </button>
                                </div>
                              </div>
                              <ThumbnailViewport
                                imageUrl={v.imageUrl}
                                saliencyUrl={saliencyMap[v.id] || ""}
                                lens={lens}
                                duration={metadata.duration}
                                progressPercent={metadata.progressPercent}
                              />
                              <div className="vp-card-title mt-2.5 text-[15px] font-medium leading-[21px] line-clamp-2" style={{ color: ytPrimary }}>
                                {activeTitle}
                              </div>
                              <div className="vp-stats text-[12px] mt-1" style={{ color: ytSecondary }}>
                                {metadata.channelName} · {metadata.views} · {metadata.age}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Draggable Wipe Curtain Slider (Before/After Variant Compare) */}
                    <div className={`rounded-2xl border p-4 ${T.panel}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          <ArrowLeftRight className={`w-4 h-4 ${T.accentText}`} />
                          <span className="font-bold text-[14px]">Slide to compare</span>
                        </div>
                        <div className="flex items-center gap-2 text-[12px]">
                          <select
                            value={compareLeftId}
                            aria-label="Left thumbnail"
                            onChange={(e) => {
                              if (e.target.value === compareRightId) setCompareRightId(compareLeftId);
                              setCompareLeftId(e.target.value);
                            }}
                            className={`rounded-lg border px-2 py-2 ${T.input}`}
                          >
                            {variants.map((v) => (
                              <option key={v.id} value={v.id}>
                                Left · {v.label}
                              </option>
                            ))}
                          </select>
                          <select
                            value={compareRightId}
                            aria-label="Right thumbnail"
                            onChange={(e) => {
                              if (e.target.value === compareLeftId) setCompareLeftId(compareRightId);
                              setCompareRightId(e.target.value);
                            }}
                            className={`rounded-lg border px-2 py-2 ${T.input}`}
                          >
                            {variants.map((v) => (
                              <option key={v.id} value={v.id}>
                                Right · {v.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      {(() => {
                        const leftV = variants.find((v) => v.id === compareLeftId) || variants[0];
                        const rightV = variants.find((v) => v.id === compareRightId) || variants[1];
                        return (
                          <div className="max-w-[760px] mx-auto space-y-2">
                            <div className="relative aspect-video rounded-xl overflow-hidden bg-black select-none">
                              <img src={rightV.imageUrl} alt={rightV.label} className="w-full h-full object-cover" />
                              <div
                                className="absolute inset-0 overflow-hidden"
                                style={{ clipPath: `inset(0 ${100 - wipePercent}% 0 0)` }}
                              >
                                <img src={leftV.imageUrl} alt={leftV.label} className="w-full h-full object-cover" />
                              </div>
                              <div
                                className="absolute top-0 bottom-0 w-0.5 bg-[#72DFA5] shadow-[0_0_12px_#72DFA5]"
                                style={{ left: `${wipePercent}%` }}
                              />
                              <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/75 text-white text-[11px] font-bold">
                                {leftV.label}
                              </span>
                              <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/75 text-white text-[11px] font-bold">
                                {rightV.label}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={100}
                              aria-label="Image split" value={wipePercent}
                              onChange={(e) => setWipePercent(Number(e.target.value))}
                              className="w-full accent-[#72DFA5]"
                            />
                          </div>
                        );
                      })()}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 2: EXPERT SCORE CALCULATOR & VIDEO CONTEXT ==================== */}
        {activeTab === "score" && !ready && <div className={`p-6 rounded-xl border ${T.panel}`}>
          <h2 className="text-xl font-semibold">Add a title and thumbnail to score the pair</h2>
          <p className={`mt-2 text-sm ${T.muted}`}>The score is a checklist. It cannot predict clicks.</p>
        </div>}
        {activeTab === "score" && ready && (
          <div className="space-y-3">
            <section className={`rounded-2xl border p-4 md:p-6 grid gap-6 md:grid-cols-3 ${T.panel}`} aria-label="Quick review">
              <div className="min-w-0">
                <div className="flex gap-4 items-center">
                  <img src={activeVariant.imageUrl} alt={`Variant ${activeVariant.label}`} className="rounded-xl w-[45%] aspect-video object-cover" />
                  <div>
                    <p className={`text-xs font-semibold ${T.muted}`}>Variant {activeVariant.label}</p>
                    <div className={`text-4xl lg:text-5xl font-bold tracking-tight ${T.accentText}`}>
                      {scoreReport.totalScore}<span className={`text-sm tracking-normal ${T.muted}`}> / 100</span>
                    </div>
                  </div>
                </div>
                <h2 className="mt-4 text-lg font-semibold leading-snug break-words">{activeTitle}</h2>
                <p className={`text-xs mt-2 ${T.muted}`}>Checklist score. It cannot predict clicks.</p>
              </div>
              <div className="md:col-span-2 min-w-0">
                <h2 className="text-lg font-semibold mb-3">What to try first</h2>
                {scoreReport.topFixes.length === 0 && <p className={`text-sm mb-3 ${T.muted}`}>No priority fixes. Check the title against the first 15 seconds of the video.</p>}
                <ol className="space-y-2">
                  {scoreReport.topFixes.slice(0, 3).map((fix, i) => {
                    const queued = openMarks.some(note => note.note === fix.action);
                    return (
                      <li key={i} className={`flex items-center gap-3 border rounded-xl py-2 pl-3 pr-2 ${T.panelSoft}`}>
                        <span className={`text-xs font-bold ${T.accentText}`}>{i + 1}</span>
                        <span className="flex-1 text-[13px] break-words">{fix.action}</span>
                        <button disabled={queued} onClick={() => addFeedbackItem(fix.action, fix.category)}
                          className={`rounded-lg shrink-0 py-2 px-2.5 text-xs font-semibold cursor-pointer disabled:cursor-default border ${queued ? T.accentPill : T.chipIdle}`}>
                          {queued ? "Added" : "Add note"}
                        </button>
                      </li>
                    );
                  })}
                </ol>
                <div className="flex flex-wrap gap-2 mt-4">
                  <button onClick={() => setActiveTab("feedback")} className={`py-2 px-4 text-sm font-semibold rounded-lg cursor-pointer ${T.accentBg}`}>
                    {openMarks.length ? `Review notes (${openMarks.length})` : "Mark up thumbnail"}
                  </button>
                  <button onClick={() => copyText(buildAutoApplyPrompt("skill"), "Brief copied")} className={`py-2 px-4 text-sm font-semibold rounded-lg border cursor-pointer ${T.chipIdle}`}>Copy AI brief</button>
                </div>
              </div>
            </section>

            {/* Optional video context */}
            <div className={`rounded-2xl border p-4 ${T.panel}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  aria-expanded={contextExpanded} onClick={() => setContextExpanded((x) => !x)}
                  className="flex items-center gap-2 text-left cursor-pointer"
                >
                  {contextExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  <div>
                    <h2 className="font-bold text-[15px]">Video context</h2>
                    <p className={`text-[12px] ${T.muted}`}>
                      Check how well the title matches what happens in the video.
                    </p>
                  </div>
                </button>
                {contextExpanded && <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => copyText(aiContextExtractorPrompt, "Copied AI Context Prompt! Paste into any AI with your script.")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-semibold border cursor-pointer ${T.accentPill}`}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy AI Context Prompt
                  </button>
                  <button
                    onClick={() => setBriefImportOpen(true)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-semibold border cursor-pointer ${T.chipIdle}`}
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    Paste AI brief
                  </button>
                </div>}
              </div>

              {contextExpanded && (
                <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-3">
                  <div className="lg:col-span-5">
                    <label className={`block text-[11px] font-bold uppercase mb-1 ${T.subtle}`}>
                      What happens in the video?
                    </label>
                    <textarea
                      rows={3}
                      value={metadata.videoSummary}
                      onChange={(e) => setMetadata((p) => ({ ...p, videoSummary: e.target.value }))}
                      placeholder="Example: I tested 4 paid creator apps ($240/mo) against 1 free local workflow and cut weekly editing from 6 hours to 14 minutes live on screen."
                      className={`w-full rounded-xl border p-2.5 text-[13px] ${T.input}`}
                    />
                  </div>
                  <div className="lg:col-span-4 space-y-2.5">
                    <div>
                      <label className={`block text-[11px] font-bold uppercase mb-1 ${T.subtle}`}>
                        Verified Proof / Numbers Shown On Screen
                      </label>
                      <input
                        value={metadata.verifiedProof}
                        onChange={(e) => setMetadata((p) => ({ ...p, verifiedProof: e.target.value }))}
                        placeholder="e.g., $240/mo saved, 14 minutes, 4 apps replaced"
                        className={`w-full rounded-xl border px-3 py-2 text-[12px] ${T.input}`}
                      />
                    </div>
                    <div>
                      <label className={`block text-[11px] font-bold uppercase mb-1 ${T.subtle}`}>
                        Target viewer
                      </label>
                      <input
                        value={metadata.targetViewer}
                        onChange={(e) => setMetadata((p) => ({ ...p, targetViewer: e.target.value }))}
                        placeholder="e.g., Solo YouTubers tired of slow editing and bloated SaaS bills"
                        className={`w-full rounded-xl border px-3 py-2 text-[12px] ${T.input}`}
                      />
                    </div>
                  </div>
                  <div className="lg:col-span-3 space-y-2.5">
                    <div>
                      <label className={`block text-[11px] font-bold uppercase mb-1 ${T.subtle}`}>Video Job</label>
                      <select
                        value={metadata.videoJob}
                        onChange={(e) => setMetadata((p) => ({ ...p, videoJob: e.target.value }))}
                        className={`w-full rounded-xl border px-3 py-2 text-[12px] font-semibold ${T.input}`}
                      >
                        <option value="browse">Browse / Reach (Curiosity + Stun Gun)</option>
                        <option value="business">Business / Authority (Ed & Olly Buyer Lens)</option>
                        <option value="search">Search / Tutorial (Keyword Front-Loaded)</option>
                      </select>
                    </div>
                    <div>
                      <label className={`block text-[11px] font-bold uppercase mb-1 ${T.subtle}`}>Channel Stage (A/B Rule)</label>
                      <select
                        value={metadata.channelStage}
                        onChange={(e) => setMetadata((p) => ({ ...p, channelStage: e.target.value }))}
                        className={`w-full rounded-xl border px-3 py-2 text-[12px] font-semibold ${T.input}`}
                      >
                        <option value="small">Small (&lt;10K subs · Big Brother Rule)</option>
                        <option value="growing">Growing (10K-100K · Single-Variable Tests)</option>
                        <option value="established">Established (100K+ · Radical + 2-Stage)</option>
                      </select>
                    </div>
                  </div>

                  {/* Live Video-Context Insights Bar */}
                  {scoreReport.contextInsights.length > 0 && (
                    <div className="lg:col-span-12 flex flex-wrap gap-2 pt-1">
                      {scoreReport.contextInsights.map((ins, i) => (
                        <div
                          key={i}
                          className={`text-[12px] px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${
                            ins.type === "pass"
                              ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-400"
                              : ins.type === "opportunity"
                                ? "bg-sky-500/15 border-sky-500/35 text-sky-400"
                                : ins.type === "warn"
                                  ? "bg-amber-500/15 border-amber-500/35 text-amber-400"
                                  : T.panelSoft
                          }`}
                        >
                          {ins.type === "pass" ? (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          ) : ins.type === "opportunity" ? (
                            <Sparkles className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          )}
                          <span>{ins.text}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <details className={`vp-detail rounded-2xl border p-4 space-y-4 ${T.panel}`}>
              <summary className="font-semibold text-[15px]">Title, visual checks and claim verification</summary>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left: Overall Score Dial + Auto-Apply CTA */}
              <div className={`lg:col-span-4 rounded-2xl border p-5 flex flex-col justify-between ${T.panel}`}>
                <div>
                  <div className="flex items-center justify-between">
                    <span className={`text-[11px] font-bold uppercase tracking-wider ${T.subtle}`}>
                      Multi-Expert Packaging Score
                    </span>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${T.accentPill}`}>
                      {scoreReport.grade}
                    </span>
                  </div>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span
                      className={`text-[64px] font-black leading-none tracking-tighter ${
                        scoreReport.totalScore >= 82
                          ? "text-emerald-400"
                          : scoreReport.totalScore >= 68
                            ? "text-amber-400"
                            : "text-rose-400"
                      }`}
                    >
                      {scoreReport.totalScore}
                    </span>
                    <span className={`text-[20px] font-bold ${T.subtle}`}>/ 100</span>
                  </div>

                  {/* Faraday Multiplicative Interest Bar */}
                  <div className={`mt-4 p-3 rounded-xl border ${T.panelSoft}`}>
                    <div className="flex items-center justify-between text-[12px] font-bold mb-1.5">
                      <span>Faraday Interest Multiplier</span>
                      <span className={T.accentText}>{scoreReport.faradayInterest.productScore}/100</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                      <div className="p-1.5 rounded-lg bg-black/15">
                        <div className="font-black">{scoreReport.faradayInterest.familiarity}</div>
                        <div className={T.subtle}>Familiarity</div>
                      </div>
                      <div className="p-1.5 rounded-lg bg-black/15">
                        <div className="font-black">{scoreReport.faradayInterest.novelty}</div>
                        <div className={T.subtle}>Novelty</div>
                      </div>
                      <div className="p-1.5 rounded-lg bg-black/15">
                        <div className="font-black">{scoreReport.faradayInterest.concreteness}</div>
                        <div className={T.subtle}>Concreteness</div>
                      </div>
                    </div>
                  </div>

                  {/* Click Principles Hard Gate */}
                  <div className={`mt-3 p-3 rounded-xl border ${T.panelSoft}`}>
                    <div className="flex items-center gap-1.5 text-[12px] font-bold mb-2">
                      <ShieldCheck className={`w-4 h-4 ${T.accentText}`} />
                      <span>Click Principles (2-Clause Constitution)</span>
                    </div>
                    <div className="space-y-1.5 mb-2.5">
                      {scoreReport.clickPrinciples.clause1TruthChecklist.map((item, idx) => (
                        <label key={idx} className="flex items-start gap-2 text-[11px] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={truthChecks[idx]}
                            onChange={() =>
                              setTruthChecks((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                            }
                            className="mt-0.5 accent-[#72DFA5]"
                          />
                          <span className={truthChecks[idx] ? "line-through opacity-65" : T.muted}>{item}</span>
                        </label>
                      ))}
                    </div>
                    <div
                      className={`text-[11px] font-semibold px-2.5 py-1.5 rounded-lg ${
                        scoreReport.clickPrinciples.clause2AntiTimidityPass
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-amber-500/20 text-amber-400"
                      }`}
                    >
                      {scoreReport.clickPrinciples.clause2Note}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <button
                    onClick={() => copyText(buildAutoApplyPrompt("skill"), "Copied Auto-Apply Critique & Fix Brief!")}
                    className={`w-full py-2.5 px-4 rounded-xl text-[13px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer ${T.accentBg}`}
                  >
                    <Wand2 className="w-4 h-4" />
                    Copy AI Critique & Auto-Apply Fixes
                  </button>
                  <button
                    onClick={() => setActiveTab("feedback")}
                    className={`w-full py-2 px-4 rounded-xl text-[12px] font-semibold border cursor-pointer ${T.chipIdle}`}
                  >
                    Circle Issues on Thumbnail →
                  </button>
                </div>
              </div>

              {/* Right: BENS + IS Live Scoreboard */}
              <div className={`lg:col-span-8 rounded-2xl border p-5 ${T.panel}`}>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="font-bold text-[16px]">BENS + IS Title & Hook System</h3>
                    <p className={`text-[12px] ${T.muted}`}>
                      Big · Easy · New · Safe (classic direct-response / James Smith) + Identity & Stakes. Hitting 2+ naturally beats forced keyword stuffing.
                    </p>
                  </div>
                  <span className={`text-[12px] font-bold px-2.5 py-1 rounded-full border ${T.accentPill}`}>
                    {scoreReport.bensHits}/4 Core BENS Active
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {scoreReport.bens.map((dim) => (
                    <div key={dim.key} className={`rounded-xl border p-3.5 ${T.panelSoft}`}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-6 h-6 rounded-lg font-black text-[12px] flex items-center justify-center ${
                              dim.hit ? "bg-[#0F583D] text-[#72DFA5]" : "bg-zinc-500/20 text-zinc-400"
                            }`}
                          >
                            {dim.key}
                          </span>
                          <span className="font-bold text-[13px]">{dim.label}</span>
                        </div>
                        <span className={`text-[12px] font-extrabold ${dim.hit ? "text-emerald-400" : T.subtle}`}>
                          {dim.score}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-black/25 overflow-hidden mb-2">
                        <div
                          className={`h-full rounded-full ${dim.hit ? "bg-[#72DFA5]" : "bg-zinc-500/60"}`}
                          style={{ width: `${dim.score}%` }}
                        />
                      </div>
                      <p className={`text-[11px] leading-snug ${T.muted}`}>{dim.evidence}</p>
                      {!dim.hit && <p className={`text-[11px] leading-snug mt-1.5 ${T.accentText}`}>Tip: {dim.tip}</p>}
                    </div>
                  ))}
                </div>

                {/* Live Pixel Telemetry Cards */}
                {activeVariant?.telemetry && (
                  <div className="mt-4 pt-4 border-t border-white/5">
                    <div className="text-[11px] font-bold uppercase tracking-wider mb-2.5 opacity-75">
                      Live Thumbnail Pixel Telemetry (Variant {activeVariant.label})
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-center">
                      {[
                        { label: "Contrast Range", val: `${activeVariant.telemetry.contrastRange}/100`, ok: activeVariant.telemetry.contrastRange >= 55 },
                        {
                          label: "WCAG Contrast",
                          val: typeof activeVariant.telemetry.wcagPeakContrast === "number" ? `${activeVariant.telemetry.wcagPeakContrast.toFixed(1)}:1` : "n/a",
                          ok: (activeVariant.telemetry.wcagPeakContrast ?? 5) >= 4.5,
                        },
                        {
                          label: "Color Wheel",
                          val: activeVariant.telemetry.colorHarmony
                            ? `${
                                activeVariant.telemetry.colorHarmony === "complementary"
                                  ? "Compl."
                                  : activeVariant.telemetry.colorHarmony === "analogous"
                                    ? "Analog."
                                    : activeVariant.telemetry.colorHarmony === "monochrome"
                                      ? "Mono"
                                      : "Triadic"
                              }${typeof activeVariant.telemetry.dominantHueSepDeg === "number" ? ` ${activeVariant.telemetry.dominantHueSepDeg}°` : ""}`
                            : "n/a",
                          title: activeVariant.telemetry.colorHarmony
                            ? `${activeVariant.telemetry.colorHarmony}${typeof activeVariant.telemetry.dominantHueSepDeg === "number" ? ` (${activeVariant.telemetry.dominantHueSepDeg} deg separation)` : ""}`
                            : "",
                          ok: activeVariant.telemetry.colorHarmony !== "analogous" || activeVariant.telemetry.contrastRange >= 52,
                        },
                        { label: "Clutter Index", val: `${activeVariant.telemetry.edgeDensity}/100`, ok: activeVariant.telemetry.edgeDensity <= 32 },
                        { label: "Dead-Zone Risk", val: `${activeVariant.telemetry.deadZoneRisk}/100`, ok: activeVariant.telemetry.deadZoneRisk <= 30 },
                        { label: "Loudest Color", val: activeVariant.telemetry.loudestColorQuadrant, ok: activeVariant.telemetry.loudestColorQuadrant !== "bottom-right" },
                        { label: "Brightest Focus", val: activeVariant.telemetry.brightestQuadrant || "center", ok: activeVariant.telemetry.brightestQuadrant !== "bottom-right" },
                      ].map((m) => (
                        <div key={m.label} title={m.title || undefined} className={`p-2.5 rounded-xl border ${T.panelSoft}`}>
                          <div className={`text-[13px] font-black leading-tight ${m.ok ? "text-emerald-400" : "text-amber-400"}`}>
                            {m.val}
                          </div>
                          <div className={`text-[10px] font-semibold mt-0.5 ${T.subtle}`}>{m.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            </details>
            <details className={`vp-detail rounded-2xl border p-4 space-y-4 ${T.panel}`}>
              <summary className="font-semibold text-[15px]">Score breakdown and all suggested fixes</summary>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {scoreReport.pillars.map((p) => (
                <div key={p.id} className={`rounded-2xl border p-4 space-y-3 ${T.panel}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-[15px]">{p.label}</h4>
                      <div className={`text-[11px] ${T.subtle}`}>{p.source}</div>
                    </div>
                    <span
                      className={`text-[14px] font-black px-2.5 py-1 rounded-lg ${
                        p.status === "strong"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : p.status === "solid"
                            ? "bg-sky-500/20 text-sky-400"
                            : p.status === "warn"
                              ? "bg-amber-500/20 text-amber-400"
                              : "bg-rose-500/20 text-rose-400"
                      }`}
                    >
                      {p.score} / {p.maxScore}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-black/25 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#72DFA5]"
                      style={{ width: `${Math.round((p.score / p.maxScore) * 100)}%` }}
                    />
                  </div>
                  <ul className="space-y-1.5 text-[12px]">
                    {p.findings.map((f, i) => (
                      <li key={i} className={`flex items-start gap-2 ${T.muted}`}>
                        <span className="text-[#72DFA5] mt-0.5">•</span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  {p.fixes.length > 0 && (
                    <div className={`p-2.5 rounded-xl border space-y-1 ${T.panelSoft}`}>
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                        Recommended Upgrades
                      </div>
                      {p.fixes.map((fix, i) => (
                        <div key={i} className="text-[12px] flex items-start justify-between gap-2">
                          <span>{fix}</span>
                          <button
                            onClick={() => {
                              addFeedbackItem(fix, p.id === "visual_stun" ? "contrast" : p.id === "synergy_gap" ? "title_sync" : "curiosity");
                            }}
                            className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded border cursor-pointer ${T.accentPill}`}
                          >
                            + Queue Fix
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            </details>
            <details className={`vp-detail rounded-2xl border p-4 space-y-4 ${T.panel}`}>
              <summary className="font-semibold text-[15px]">Title length by device and A/B testing</summary>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className={`lg:col-span-7 rounded-2xl border p-4 ${T.panel}`}>
                <h3 className="font-bold text-[15px] mb-3">2026 Title Truncation Simulator</h3>
                <div className="space-y-2">
                  {scoreReport.truncation.map((row) => (
                    <div key={row.surface} className={`p-2.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${T.panelSoft}`}>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            row.truncated ? "bg-amber-500/20 text-amber-400" : "bg-emerald-500/20 text-emerald-400"
                          }`}
                        >
                          {row.truncated ? "CLIPPED" : "FULL"}
                        </span>
                        <span className="text-[12px] font-semibold">{row.surface}</span>
                      </div>
                      <span className={`text-[12px] truncate ${T.muted}`}>"{row.preview}"</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`lg:col-span-5 rounded-2xl border p-4 flex flex-col justify-between ${T.panel}`}>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Flame className={`w-4 h-4 ${T.accentText}`} />
                    <h3 className="font-bold text-[15px]">A/B Testing Playbook</h3>
                  </div>
                  <div className={`text-[13px] font-bold mb-3 ${T.accentText}`}>{scoreReport.abTestAdvice.headline}</div>
                  <ul className="space-y-2.5 text-[12px]">
                    {scoreReport.abTestAdvice.rules.map((r, i) => (
                      <li key={i} className={`p-2.5 rounded-xl border ${T.panelSoft}`}>
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            </details>
          </div>
        )}

        {/* ==================== TAB 3: CIRCLE-TO-FEEDBACK & AI AUTO-APPLY ==================== */}
        {activeTab === "feedback" && !activeVariant && (
          <div className={`rounded-2xl border p-6 ${T.panel}`}>
            <h2 className="text-xl font-semibold">Choose an image to start a review</h2>
            <p className={`text-sm mt-2 mb-4 ${T.muted}`}>Add an image above or try the sample. Draw on a detail to attach a note.</p>
            <button disabled={reading} onClick={loadSamplePackage} className={`px-4 py-2 rounded-lg text-sm font-semibold ${T.accentBg}`}>Try Sample</button>
          </div>
        )}
        {activeTab === "feedback" && activeVariant && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left: Interactive Annotation Canvas */}
            <div className={`lg:col-span-7 rounded-2xl border p-4 space-y-3 ${T.panel}`}>
              {/* Draw Tools + Colors + Lens Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {DRAW_TOOLS.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <button
                        key={tool.id}
                        onClick={() => setDrawTool(tool.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold border cursor-pointer ${
                          drawTool === tool.id ? T.chipActive : T.chipIdle
                        }`}
                        aria-pressed={drawTool === tool.id} title={`${tool.label} (${tool.shortcut})`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{tool.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* High-Contrast Mark Swatches (visible white swatch border in Light Mode!) */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    {MARK_COLORS.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setMarkColor(c.hex)}
                        aria-pressed={markColor === c.hex} aria-label={c.label}
                        className={`w-5 h-5 rounded-full border-2 cursor-pointer transition-transform ${
                          markColor === c.hex ? "scale-125 border-[#0F583D] ring-2 ring-[#72DFA5]" : T.swatchIdle
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                  <button
                    onClick={() => setShowMarks((s) => !s)}
                    className={`p-1.5 rounded-lg border cursor-pointer ${T.chipIdle}`}
                    title={showMarks ? "Hide annotations" : "Show annotations"}
                  >
                    {showMarks ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button
                    disabled={!pendingShape && !lastVisible}
                    onClick={() => pendingShape
                      ? updateDraft({ shape: null })
                      : setFeedback(prev => prev.filter(note => note.id !== lastVisible?.id))}
                    className={`p-1.5 rounded-lg border cursor-pointer ${T.chipIdle}`}
                    title={pendingShape ? "Clear mark" : "Undo last visible note"}
                  >
                    <Undo2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Interactive Thumbnail Markup Canvas */}
                <div
                  ref={canvasBoxRef}
                  onMouseDown={handleCanvasDown}
                  onMouseMove={handleCanvasMove}
                  onMouseUp={handleCanvasUp}
                  onMouseLeave={handleCanvasUp}
                  onTouchStart={handleCanvasDown}
                  onTouchMove={handleCanvasMove}
                  onTouchEnd={handleCanvasUp}
                  aria-label="Thumbnail markup"
                  style={{ aspectRatio: originalRatio, maxWidth: `${originalRatio * 70}vh` }}
                  className="relative mx-auto rounded-xl overflow-hidden bg-black cursor-crosshair select-none touch-none"
                >
                  <ThumbnailViewport
                    imageUrl={activeVariant.imageUrl}
                    saliencyUrl={saliencyMap[activeVariant.id] || ""}
                    lens={lens}
                    duration={metadata.duration}
                    progressPercent={metadata.progressPercent}
                    originalRatio={originalRatio}
                    shorts={originalRatio < 1}
                    showHoverControls={false}
                    roundedClass="rounded-none"
                  />

                  {/* SVG Overlay for Existing + Pending + Live Draft Shapes */}
                  {showMarks && (
                    <svg viewBox={`0 0 1000 ${overlayHeight}`} className="absolute inset-0 w-full h-full pointer-events-none z-30">
                      <defs>
                        {MARK_COLORS.map((c) => (
                          <marker
                            key={c.id}
                            id={`arrow-${c.id}`}
                            markerWidth="8"
                            markerHeight="8"
                            refX="6"
                            refY="3.5"
                            orient="auto"
                          >
                            <polygon points="0 0, 8 3.5, 0 7" fill={c.hex} />
                          </marker>
                        ))}
                      </defs>
                      {[
                        ...visibleMarks.map(m => ({ ...m, badge: markNumber(m) })),
                        ...(pendingShape ? [{ ...pendingShape, id: "__pending__", badge: "•" }] : []),
                        ...(draftShape ? [{ ...draftShape, id: "__draft__", badge: "" }] : []),
                      ].map((m) => {
                        const x = m.x * 1000;
                        const y = m.y * overlayHeight;
                        const colorObj = MARK_COLORS.find((c) => c.hex === m.color) || MARK_COLORS[0];
                        return (
                          <g key={m.id} opacity={m.resolved ? 0.35 : 1}>
                            {m.tool === "circle" && (
                              <ellipse
                                cx={x + ((m.w || 0.14) * 1000) / 2}
                                cy={y + ((m.h || 0.14) * overlayHeight) / 2}
                                rx={Math.abs(((m.w || 0.14) * 1000) / 2)}
                                ry={Math.abs(((m.h || 0.14) * overlayHeight) / 2)}
                                fill="none"
                                stroke={m.color}
                                strokeWidth="6"
                              />
                            )}
                            {m.tool === "box" && (
                              <rect
                                x={m.w < 0 ? x + m.w * 1000 : x}
                                y={m.h < 0 ? y + m.h * overlayHeight : y}
                                width={Math.abs((m.w || 0.14) * 1000)}
                                height={Math.abs((m.h || 0.14) * overlayHeight)}
                                fill="none"
                                stroke={m.color}
                                strokeWidth="6"
                                rx="8"
                              />
                            )}
                            {m.tool === "arrow" && (
                              <line
                                x1={x}
                                y1={y}
                                x2={(m.x2 ?? m.x + 0.12) * 1000}
                                y2={(m.y2 ?? m.y + 0.12) * overlayHeight}
                                stroke={m.color}
                                strokeWidth="6"
                                strokeLinecap="round"
                                markerEnd={`url(#arrow-${colorObj.id})`}
                              />
                            )}
                            {m.tool === "freehand" && Array.isArray(m.points) && m.points.length > 1 && (
                              <polyline
                                points={m.points.map((p) => `${p.x * 1000},${p.y * overlayHeight}`).join(" ")}
                                fill="none"
                                stroke={m.color}
                                strokeWidth="6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            )}
                            {m.badge !== "" && (
                              <g>
                                <circle cx={x} cy={y} r="17" fill="#0F583D" stroke="#FFFFFF" strokeWidth="3" />
                                <text
                                  x={x}
                                  y={y + 5}
                                  textAnchor="middle"
                                  fill="#FFFFFF"
                                  fontSize="16"
                                  fontWeight="800"
                                >
                                  {m.badge}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}
                    </svg>
                  )}
                </div>

              {/* Quick Lens Strip under Canvas + Export Annotated PNG */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {LENSES.map((l) => (
                    <button
                      key={l.id}
                      onClick={() => setLens(l.id)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                        lens === l.id ? T.chipActive : T.chipIdle
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] font-bold ${T.markCount}`}>
                    {visibleMarks.length} {visibleMarks.length === 1 ? "mark" : "marks"}
                  </span>
                  <button
                    onClick={exportAnnotatedPng}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold border cursor-pointer ${T.accentPill}`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export Annotated PNG
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Note Composer, Expert Chips, Queue & 1-Click AI Auto-Apply */}
            <div className="lg:col-span-5 space-y-4">
              {/* Note Composer */}
              <div className={`rounded-2xl border p-4 space-y-3 ${T.panel}`}>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[15px]">
                    {pendingShape ? `Note for this ${pendingShape.tool}` : `Add a note${activeVariant ? ` to ${activeVariant.label}` : ""}`}
                  </h3>
                  <button
                    onMouseDown={startDictation}
                    onMouseUp={stopDictation}
                    onMouseLeave={stopDictation}
                    onTouchStart={startDictation}
                    onTouchEnd={stopDictation}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      isDictating ? "bg-red-600 text-white border-red-400 animate-pulse" : T.chipIdle
                    }`}
                    title="Hold V or hold this button to dictate feedback"
                  >
                    {isDictating ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    {isDictating ? "Listening..." : "Hold V / Mic"}
                  </button>
                </div>

                {dictationMsg && <p className="text-[11px] text-amber-400">{dictationMsg}</p>}

                <label className={`flex items-center gap-2 text-xs ${T.muted}`}>
                  Category
                  <select value={markCategory} onChange={e => updateDraft({ category: e.target.value })}
                    className={`text-xs rounded-lg border px-2 py-1.5 ${T.input}`}>
                    {FEEDBACK_CATEGORIES.map(cat => <option key={cat.id} value={cat.id}>{cat.label}</option>)}
                  </select>
                </label>
                <textarea aria-label="Feedback note" disabled={!activeVariant} maxLength={10000}
                  rows={2}
                  value={draftNote}
                  onChange={(e) => updateDraft({ note: e.target.value })}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") addFeedbackItem();
                  }}
                  placeholder="What should change? (Ctrl or ⌘ + Enter)"
                  className={`w-full rounded-xl border p-2.5 text-[13px] ${T.input}`}
                />

                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 text-[11px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={promoteRule}
                      onChange={(e) => updateDraft({ promote: e.target.checked })}
                      className="accent-[#72DFA5]"
                    />
                    <span className={T.muted}>Save as a channel rule</span>
                  </label>
                  <button
                    disabled={!activeVariant || !draftNote.trim()} onClick={() => addFeedbackItem()}
                    className={`px-3.5 py-1.5 rounded-xl text-[12px] font-bold cursor-pointer ${T.accentBg}`}
                  >
                    Add note
                  </button>
                </div>

                <details>
                  <summary className={`text-[12px] font-medium mb-2 ${T.muted}`}>Suggested notes</summary>
                  <div className="flex flex-wrap gap-1.5">
                    {EXPERT_CHIPS.map((chip) => (
                      <button
                        key={chip.label}
                        onClick={() => updateDraft({ note: [draftNote, chip.text].filter(Boolean).join(" "), category: chip.category })}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${T.chipIdle}`}
                      >
                        + {chip.label}
                      </button>
                    ))}
                  </div>
                </details>
              </div>

              {/* Queued Feedback List */}
              <div className={`rounded-2xl border p-4 space-y-3 ${T.panel}`}>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[14px]">Notes ({visibleMarks.length})</h3>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <button
                      onClick={() => setFeedbackFilter("all")}
                      className={`px-2 py-0.5 rounded border cursor-pointer ${feedbackFilter === "all" ? T.chipActive : T.chipIdle}`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setFeedbackFilter("open")}
                      className={`px-2 py-0.5 rounded border cursor-pointer ${feedbackFilter === "open" ? T.chipActive : T.chipIdle}`}
                    >
                      Open
                    </button>
                  </div>
                </div>

                {visibleMarks.length === 0 ? (
                  <p className={`text-[12px] ${T.subtle}`}>
                    {activeMarks.length ? "All notes resolved." : "Circle a detail on the image, then add a note."}
                  </p>
                ) : (
                  <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                    {visibleMarks.map((item) => (
                      <div
                        key={item.id}
                        className={`p-2.5 rounded-xl border flex items-start gap-2.5 text-[12px] ${T.panelSoft} ${
                          item.resolved ? "opacity-55" : ""
                        }`}
                      >
                        <button
                          onClick={() =>
                            setFeedback((prev) =>
                              prev.map((f) => (f.id === item.id ? { ...f, resolved: !f.resolved } : f))
                            )
                          }
                          className={`w-5 h-5 rounded-full font-extrabold text-[10px] shrink-0 flex items-center justify-center mt-0.5 cursor-pointer ${
                            item.resolved ? "bg-emerald-600 text-white" : "bg-[#0F583D] text-[#72DFA5]"
                          }`}
                          title="Toggle resolved" aria-label={item.resolved ? "Reopen note" : `Resolve note ${markNumber(item)}`}
                        >
                          {item.resolved ? <Check className="w-3 h-3" /> : markNumber(item)}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-black/20">
                              {item.category}
                            </span>
                            <span className={`text-[10px] font-mono ${T.subtle}`}>
                              {item.tool} ({item.x.toFixed(2)}, {item.y.toFixed(2)})
                            </span>
                            {item.promoteToRule && (
                              <span className="text-[10px] font-bold text-[#72DFA5]">Permanent Rule</span>
                            )}
                          </div>
                          <p className={item.resolved ? "line-through" : ""}>{item.note}</p>
                        </div>
                        <button
                          onClick={() => setFeedback((prev) => prev.filter((f) => f.id !== item.id))}
                          className="opacity-60 hover:opacity-100 cursor-pointer"
                          aria-label="Delete note"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 1-CLICK AI AUTO-APPLY HUB */}
              <div className={`rounded-2xl border p-4 space-y-3 ${T.panel}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Wand2 className={`w-4 h-4 ${T.accentText}`} />
                    <h3 className="font-bold text-[14px]">AI brief</h3>
                  </div>
                  <select
                    aria-label="Brief format" value={promptTarget}
                    onChange={(e) => setPromptTarget(e.target.value)}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-semibold ${T.input}`}
                  >
                    {PROMPT_TARGETS.map((pt) => (
                      <option key={pt.id} value={pt.id}>
                        {pt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <details>
                  <summary className={`text-xs mb-2 ${T.muted}`}>Preview brief · {openMarks.length} open {openMarks.length === 1 ? "note" : "notes"}</summary>
                  <pre
                  className={`p-2.5 rounded-xl border text-[11px] font-mono whitespace-pre-wrap max-h-[160px] overflow-y-auto ${T.panelSoft}`}
                >
                  {buildAutoApplyPrompt(promptTarget)}
                  </pre>
                </details>

                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => copyText(buildAutoApplyPrompt(promptTarget), "Copied AI brief!")}
                    className={`grow py-2.5 px-3 rounded-xl text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${T.accentBg}`}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy brief
                  </button>
                  <div className="flex gap-1.5">
                    <button
                      onClick={exportSessionJson}
                      className={`flex-1 py-2.5 px-2 rounded-xl text-[11px] font-semibold border inline-flex items-center justify-center gap-1 cursor-pointer ${T.chipIdle}`}
                    >
                      <FileJson className="w-3.5 h-3.5" />
                      Export JSON
                    </button>
                    <button
                      onClick={() => jsonInputRef.current && jsonInputRef.current.click()}
                      className={`py-2.5 px-2.5 rounded-xl text-[11px] font-semibold border cursor-pointer ${T.chipIdle}`}
                      title="Import Review JSON"
                    >
                      Import
                    </button>
                  </div>
                </div>
                <p className={`text-xs ${T.muted}`}>Review JSON saves the title, notes, context and rules for all variants. Reopen the same images before importing.</p>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 4: CREATOR TOOLKIT IDEATION FORGE ==================== */}
        {activeTab === "ideate" && (
          <div className="space-y-5">
            {/* Anchor / Bet / Tension Input Deck (Daniel Faraday + Ed Lawrence + Creator Toolkit) */}
            <div className={`rounded-2xl border p-5 space-y-4 ${T.panel}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-bold text-[17px]">Find a title</h2>
                  <p className={`text-[12px] ${T.muted}`}>
                    Describe the idea below. Try any of the eight titles with your thumbnail.
                  </p>
                </div>
                <button
                  onClick={() => copyText(aiContextExtractorPrompt, "Copied AI Context Prompt!")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-semibold border cursor-pointer ${T.accentPill}`}
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy script prompt
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className={`block text-[11px] font-bold uppercase mb-1 ${T.accentText}`}>
                    1. What does the viewer care about?
                  </label>
                  <input
                    value={metadata.anchor}
                    onChange={(e) => setMetadata((p) => ({ ...p, anchor: e.target.value }))}
                    placeholder="e.g., YouTube Thumbnails, AI Video Editing, Solo Income"
                    className={`w-full rounded-xl border px-3 py-2 text-[13px] ${T.input}`}
                  />
                </div>
                <div>
                  <label className={`block text-[11px] font-bold uppercase mb-1 ${T.accentText}`}>
                    2. How does your video help?
                  </label>
                  <input
                    value={metadata.bet}
                    onChange={(e) => setMetadata((p) => ({ ...p, bet: e.target.value }))}
                    placeholder="e.g., Without Hiring a Designer, Without Paid Tools"
                    className={`w-full rounded-xl border px-3 py-2 text-[13px] ${T.input}`}
                  />
                </div>
                <div>
                  <label className={`block text-[11px] font-bold uppercase mb-1 ${T.accentText}`}>
                    3. What question will they ask?
                  </label>
                  <input
                    value={metadata.tension}
                    onChange={(e) => setMetadata((p) => ({ ...p, tension: e.target.value }))}
                    placeholder="e.g., Wait, how can 1 free tool replace $240/mo?"
                    className={`w-full rounded-xl border px-3 py-2 text-[13px] ${T.input}`}
                  />
                </div>
              </div>
            </div>

            {/* 8 Forged Expert Title Archetypes + 1-Click Test In Feed */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className={`lg:col-span-7 rounded-2xl border p-5 space-y-3 ${T.panel}`}>
                <h3 className="font-bold text-[15px]">{metadata.anchor?.trim() ? "Eight titles to try" : "Example titles · Enter a topic above"}</h3>
                <div className="space-y-2.5">
                  {forgedTitles.map((cand) => (
                    <div
                      key={cand.id}
                      className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${T.panelSoft}`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className={`text-[10px] font-bold uppercase ${T.accentText}`}>{cand.archetype}</span>
                          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded bg-black/20`}>
                            {cand.chars} characters · BENS {cand.bensHits}/4{activeVariant?.telemetry && metadata.anchor?.trim() ? ` · Score ${cand.score}` : ""}
                          </span>
                        </div>
                        <div className="text-[14px] font-semibold">{cand.text}</div>
                      </div>
                      <button
                        onClick={() => {
                          if (cand.chars > 240) { notify("Shorten the topic or question before trying this title."); return; }
                          setActiveTitle(cand.text);
                          setTitleCandidates((prev) => [
                            { id: `tc_${Date.now()}`, text: cand.text, archetype: cand.archetype, starred: false },
                            ...prev.filter((x) => x.text !== cand.text).slice(0, 49),
                          ]);
                          if (activeVariant) setActiveTab("preview");
                          notify(activeVariant ? "Title loaded in Preview" : "Title selected. Choose an image above to preview it.");
                        }}
                        className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[12px] font-bold cursor-pointer ${T.accentBg}`}
                      >
                        {activeVariant ? "Preview title" : "Use title"}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: 3-Concept Thumbnail Blueprint Matrix + First-15s Opening Contract */}
              <div className="lg:col-span-5 space-y-4">
                <div className={`rounded-2xl border p-5 space-y-3 ${T.panel}`}>
                  <h3 className="font-bold text-[15px]">3-Concept Thumbnail Blueprint (Faraday Step 5 + Kallaway)</h3>
                  <p className={`text-[12px] ${T.muted}`}>
                    Never make 3 color tweaks of one design. Build 1 Safe + 2 Genuinely Different concepts across Kallaway's 3 core compositions:
                  </p>
                  {[
                    {
                      tag: "Concept A · Safe (Asymmetrical Rule of Thirds)",
                      visual: "Calm direct portrait on right third + 2-3 bold words on left expressing the removed burden or silent tension + 1 recognizable niche proof artifact.",
                      rule: "Best for Authority / Business channels (Ed Lawrence).",
                    },
                    {
                      tag: "Concept B · Experimental (A/B Split Transformation)",
                      visual: "Hard vertical split: Red 'Before / Pain' on left vs Mint 'After / Result' on right with a single bold metric or visual contrast (Kallaway green/red coding).",
                      rule: "Olly Staniland: 'A clear transformation beats clever 95% of the time.'",
                    },
                    {
                      tag: "Concept C · Experimental (Symmetrical Hero Object)",
                      visual: "Single unmistakable proof object/UI centered with high luminance separation, <=2 words flipping a common belief, generous negative space (Paddy Galloway).",
                      rule: "Strongest 0.5s phone squint survivor; zero face required for small channels.",
                    },
                  ].map((bp) => (
                    <div key={bp.tag} className={`p-3 rounded-xl border space-y-1 ${T.panelSoft}`}>
                      <div className={`text-[11px] font-extrabold uppercase ${T.accentText}`}>{bp.tag}</div>
                      <p className="text-[12px]">{bp.visual}</p>
                      <p className={`text-[11px] ${T.subtle}`}>{bp.rule}</p>
                    </div>
                  ))}
                </div>

                {/* First-15-Second Opening Contract Checker */}
                <div className={`rounded-2xl border p-5 space-y-2.5 ${T.panel}`}>
                  <h3 className="font-bold text-[15px]">First-15-Second Opening Contract</h3>
                  <p className={`text-[12px] ${T.muted}`}>
                    Ed Lawrence & Faraday rule: confirm the click immediately in fresh words (no "Welcome back" greetings, no verbatim title parroting) and add one differentiating proof beat.
                  </p>
                  <textarea
                    rows={3}
                    value={metadata.openingLines}
                    onChange={(e) => setMetadata((p) => ({ ...p, openingLines: e.target.value }))}
                    placeholder="Paste your first 1-3 spoken sentences here to test against your title..."
                    className={`w-full rounded-xl border p-2.5 text-[12px] ${T.input}`}
                  />
                  <div className="flex justify-end">
                    <button
                      onClick={() => { setContextExpanded(true); setActiveTab("score"); }}
                      className={`px-3 py-1.5 rounded-xl text-[12px] font-semibold border cursor-pointer ${T.accentPill}`}
                    >
                      Check Contract in Score Tab →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      {pendingReview && <dialog ref={reviewDialog} aria-label="Restore review" onClose={() => setPendingReview(null)} className={`vp-dialog border ${T.panel}`}>
        <h2 className="text-xl font-semibold">Restore this review?</h2>
        <p className="my-3 font-medium break-words">{pendingReview.activeTitle || "Untitled review"}</p>
        <p className={`text-sm ${T.muted}`}>Replace the current title, details, favorites, notes and channel rules with this file ({pendingReview.feedback.length} notes, {pendingReview.permanentRules.length} rules). Your images stay in place.</p>
        {pendingReview.duplicateAssignments.length > 0 && (
          <div className={`rounded-xl border p-3 mt-4 text-sm ${T.panel}`}>
            <strong>Two or more images are identical</strong>
            <p className={`my-2 ${T.muted}`}>Check where the notes and favorites will go. Cancel to rearrange the images.</p>
            {pendingReview.duplicateAssignments.map(({from, to, text}) =>
              <p className="break-words" key={to}>Saved {from} → current {to}{text ? ` · ${text}` : ""}</p>)}
            <label className="flex items-center gap-2 mt-3 cursor-pointer">
              <input type="checkbox" checked={!!pendingReview.confirmed}
                onChange={e => setPendingReview({...pendingReview, confirmed: e.target.checked})} />
              Use these matches
            </label>
          </div>
        )}
        <div className="flex flex-wrap gap-2 justify-end mt-5">
          <button autoFocus onClick={() => reviewDialog.current?.close()} className={`rounded-lg border py-2 px-3 ${T.chipIdle}`}>Cancel</button>
          <button disabled={!!pendingReview.duplicateAssignments.length && !pendingReview.confirmed} onClick={applyReview} className={`rounded-lg py-2 px-3 disabled:opacity-40 ${T.accentBg}`}>Restore review</button>
        </div>
      </dialog>}
      {manualCopy && <dialog ref={copyDialog} aria-label="Copy text" onClose={() => setManualCopy("")} className={`vp-dialog border ${T.panel}`}>
        <h2 className="text-xl font-semibold">Copy this text</h2>
        <p className={`my-2 text-sm ${T.muted}`}>Clipboard access is unavailable. Use your device’s Copy command.</p>
        <textarea autoFocus readOnly aria-label="Text to copy" onFocus={e => e.target.select()} value={manualCopy}
          className={`w-full rounded-xl p-3 text-sm border h-60 ${T.input}`} />
        <button className={`mt-3 rounded-lg py-2 px-3 ${T.accentBg}`} onClick={() => copyDialog.current?.close()}>Done</button>
      </dialog>}
      {blind.length > 0 && <dialog ref={dialogRef} className={`vp-dialog border ${T.panel}`} aria-label="Blind thumbnail comparison" onClose={()=>setBlind([])}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold tracking-tight">{picked ? `You chose ${picked.label}` : "Which would you open?"}</h2>
          <button onClick={()=>dialogRef.current?.close()} aria-label="Close comparison" className="p-2"><X size={18}/></button>
        </div>
        <p className={`mt-2 text-sm ${T.muted}`}>{picked ? "This is your preference. Only a viewer test can tell you how it performs." : "Same title, shuffled order. Pick one before you see the scores."}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-5">
          {blind.map((v,i)=><button key={v.id} className={`rounded-xl text-left p-2 border ${v.id===picked?.id ? T.chipActive : T.chipIdle}`}
            aria-label={`Pick image ${i+1}`} onClick={()=>setPicked(v)}>
            <img alt="" src={v.imageUrl} className="w-full aspect-video object-cover rounded-lg" />
            <div className="mt-2 px-1 font-semibold text-sm line-clamp-2">{activeTitle}</div>
            {picked && <div className="mt-1 px-1 text-xs">Variant {v.label} {ready && v.telemetry && variantScores[v.id] ? `· Rubric ${variantScores[v.id].totalScore}/100` : ""}</div>}
          </button>)}
        </div>
        {picked && <div className="flex gap-2 justify-end">
          <button className={`rounded-lg border px-3 py-2 ${T.chipIdle}`} onClick={startBlind}>Shuffle again</button>
          <button className={`rounded-lg px-3 py-2 ${T.accentBg}`} onClick={()=>{ setActiveVariantId(picked.id);setActiveTab("preview");setSurface("phone");dialogRef.current?.close() }}>Preview {picked.label} on phone</button>
        </div>}
      </dialog>}

      {/* =====================================================================
          MODALS: LIGHTBOX, 1.5s GLANCE FLASH TEST, AI BRIEF IMPORTER, SHORTCUTS
         ===================================================================== */}

      {/* Full-Size Original Image Lightbox (ThumbsUp.tv parity!) */}
      {lightboxOpen && activeVariant && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div onClick={(e) => e.stopPropagation()} className="max-w-5xl w-full space-y-3">
            <div className="flex items-center justify-between text-white">
              <span className="font-bold text-[14px]">
                Original Full-Resolution Inspect · Variant {activeVariant.label} ({activeVariant.telemetry ? `${activeVariant.telemetry.width}x${activeVariant.telemetry.height}` : "Original"})
              </span>
              <button
                onClick={() => setLightboxOpen(false)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={activeVariant.imageUrl}
              alt={activeVariant.name}
              className="w-full max-h-[82vh] object-contain rounded-xl border border-white/15 bg-black"
            />
          </div>
        </div>
      )}

      {/* Paddy Galloway 1.5-Second Glance Flash Test Modal */}
      {glanceOpen && (
        <div
          onClick={() => setGlanceOpen(false)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`max-w-4xl w-full rounded-2xl border p-6 space-y-4 ${T.panel}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className={`w-5 h-5 ${T.accentText}`} />
                <h3 className="font-bold text-[16px]">Paddy Galloway Glance Flash Test</h3>
              </div>
              <button onClick={() => setGlanceOpen(false)} className="p-1.5 rounded-lg cursor-pointer opacity-70 hover:opacity-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            {glancePhase === "ready" && (
              <div className="py-10 text-center space-y-4">
                <p className={`text-[14px] max-w-lg mx-auto ${T.muted}`}>
                  Viewers decide whether to stop scrolling in well under 2 seconds. Press Start below to flash your thumbnail inside a real 6-card YouTube grid, then hide it.
                </p>
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  {[500, 800, 1500, 3000].map((ms) => (
                    <button
                      key={ms}
                      onClick={() => setGlanceDurationMs(ms)}
                      className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold border cursor-pointer ${
                        glanceDurationMs === ms ? T.chipActive : T.chipIdle
                      }`}
                    >
                      {(ms / 1000).toFixed(1)}s Flash
                    </button>
                  ))}
                </div>
                <button
                  onClick={runGlanceFlash}
                  className={`px-6 py-2.5 rounded-xl text-[14px] font-bold cursor-pointer ${T.accentBg}`}
                >
                  Start Flash Test
                </button>
              </div>
            )}

            {glancePhase === "flash" && (
              <div className="p-4 rounded-xl grid grid-cols-3 gap-4" style={{ backgroundColor: ytBg }}>
                {activeFeedDeck.items.map((item) => renderDesktopHomeCard(item, true, `flash_${item.id}`))}
              </div>
            )}

            {glancePhase === "quiz" && (
              <div className="py-6 space-y-4 text-center">
                <h4 className="font-extrabold text-[18px]">Time's up! Honest 2-Question Audit:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left max-w-2xl mx-auto">
                  <div className={`p-4 rounded-xl border ${T.panelSoft}`}>
                    <div className={`text-[12px] font-bold mb-1 ${T.accentText}`}>1. Visual Stun Gun</div>
                    <p className="text-[13px]">Did your eyes spot your thumbnail immediately against the other 5 videos without hunting for it?</p>
                  </div>
                  <div className={`p-4 rounded-xl border ${T.panelSoft}`}>
                    <div className={`text-[12px] font-bold mb-1 ${T.accentText}`}>2. Instant Comprehension</div>
                    <p className="text-[13px]">Could a total stranger state the exact subject AND one burning question in under 1 second?</p>
                  </div>
                </div>
                <div className="flex justify-center gap-2 pt-2">
                  <button
                    onClick={() => {
                      setFeedSeed((s) => s + 1);
                      runGlanceFlash();
                    }}
                    className={`px-4 py-2 rounded-xl text-[13px] font-bold cursor-pointer ${T.accentBg}`}
                  >
                    Shuffle & Flash Again
                  </button>
                  <button
                    onClick={() => {
                      setGlanceOpen(false);
                      setActiveTab("feedback");
                    }}
                    className={`px-4 py-2 rounded-xl text-[13px] font-semibold border cursor-pointer ${T.chipIdle}`}
                  >
                    Log a Fix in Feedback
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* AI Video Context Brief Importer Modal */}
      {briefImportOpen && (
        <div
          onClick={() => setBriefImportOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div onClick={(e) => e.stopPropagation()} className={`max-w-xl w-full rounded-2xl border p-5 space-y-3 ${T.panel}`}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[15px]">Import AI Video Context Brief</h3>
              <button onClick={() => setBriefImportOpen(false)} className="cursor-pointer opacity-70 hover:opacity-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className={`text-[12px] ${T.muted}`}>
              Paste the JSON output from your AI (generated with "Copy AI Context Prompt"), or paste a plain 2-sentence summary of your video.
            </p>
            <textarea
              rows={7}
              value={briefImportText}
              onChange={(e) => setBriefImportText(e.target.value)}
              placeholder='{"videoSummary": "...", "verifiedProof": "...", "targetViewer": "..."}'
              className={`w-full rounded-xl border p-3 text-[12px] font-mono ${T.input}`}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setBriefImportOpen(false)}
                className={`px-3.5 py-2 rounded-xl text-[12px] font-semibold border cursor-pointer ${T.chipIdle}`}
              >
                Cancel
              </button>
              <button
                onClick={importAiContextBrief}
                className={`px-4 py-2 rounded-xl text-[12px] font-bold cursor-pointer ${T.accentBg}`}
              >
                Apply Context to Calculator
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Modal */}
      {shortcutsOpen && (
        <div
          onClick={() => setShortcutsOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div onClick={(e) => e.stopPropagation()} className={`max-w-md w-full rounded-2xl border p-5 space-y-3 ${T.panel}`}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[15px]">Keyboard Shortcuts</h3>
              <button onClick={() => setShortcutsOpen(false)} className="cursor-pointer opacity-70 hover:opacity-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-[12px]">
              {[
                ["1 / 2 / 3 / 4", "Switch Preview / Score / Feedback / Ideate"],
                ["Cmd / Ctrl + V", "Paste thumbnail straight from clipboard"],
                ["C / A / B / M / P", "Circle / Arrow / Box / Pin / Freehand (in Feedback)"],
                ["Hold V", "Dictate feedback note by voice (in Feedback)"],
                ["Cmd + Enter", "Submit feedback note"],
                ["? / Esc", "Toggle shortcuts / close modal"],
              ].map(([k, desc]) => (
                <div key={k} className={`flex items-center justify-between p-2 rounded-lg border ${T.panelSoft}`}>
                  <kbd className="font-mono font-bold text-[11px]">{k}</kbd>
                  <span className={T.muted}>{desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Live Toast Notification */}
      {toast && (
        <div role="status" aria-live="polite" className="fixed bottom-5 right-5 max-w-[calc(100vw-2.5rem)] z-50 px-4 py-2.5 rounded-xl bg-[#15221C] text-[#FBFEFF] border border-[#72DFA5]/60 shadow-2xl text-[13px] font-semibold flex items-center gap-2">
          <Info className="shrink-0 w-4 h-4 text-[#72DFA5]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
