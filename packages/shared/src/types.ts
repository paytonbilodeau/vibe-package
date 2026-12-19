export type VideoJob = "browse" | "business" | "search";
export type ChannelStage = "small" | "growing" | "established";
export type MarkTool = "circle" | "box" | "arrow" | "pin" | "freehand";
export type FeedbackCategory =
  | "subject"
  | "text"
  | "contrast"
  | "clutter"
  | "curiosity"
  | "deadzone"
  | "title_sync"
  | "other";

export interface ImageTelemetry {
  width: number;
  height: number;
  fileSizeBytes: number;
  aspectRatio: number;
  contrastRange: number; // 0..100 luminance dynamic range (p95 - p05)
  meanLuminance: number; // 0..255
  edgeDensity: number; // 0..100 clutter proxy
  shortsRisk?: number;
  deadZoneRisk: number; // 0..100 edge/contrast inside bottom-right timestamp box
  darkFeedEdgeDiff: number; // 0..100 separation from YouTube #0F0F0F
  lightFeedEdgeDiff: number; // 0..100 separation from YouTube #FFFFFF
  loudestColorQuadrant: "top-left" | "top-right" | "bottom-left" | "bottom-right" | "center";
  meanSaturation: number; // 0..100
  peakSaturation: number; // 0..100
  wcagPeakContrast?: number; // WCAG 2.1 p95/p05 luminance contrast ratio (1.0..21.0)
  dominantHueSepDeg?: number | null; // 0..180 deg color-wheel separation between top 2 hue clusters
  colorHarmony?: "complementary" | "triadic" | "analogous" | "monochrome";
  brightestQuadrant?: "top-left" | "top-right" | "bottom-left" | "bottom-right" | "center";
  topHalfWeight?: number; // 0..100 share of visual edge activity in the upper 50% (TV below-the-fold peek check)
}

export interface ThumbnailVariant {
  id: string;
  label: string; // e.g., "A", "B", "C", "D"
  name: string;
  imageUrl: string; // data URL or /api/assets/<file>
  fileSizeBytes?: number;
  digest?: string;
  filePath?: string; // local file path when running with local server
  thumbnailText?: string; // optional text visible inside thumbnail for overlap check
  version: number;
  createdAt: string;
  telemetry?: ImageTelemetry | null;
  starred?: boolean;
}

export interface TitleCandidate {
  id: string;
  text: string;
  archetype?: string;
  starred?: boolean;
}

export interface FeedbackMark {
  id: string;
  variantId: string;
  tool: MarkTool;
  color: string;
  category: FeedbackCategory;
  note: string;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  w?: number; // normalized 0..1 for box/circle
  h?: number; // normalized 0..1
  x2?: number; // normalized 0..1 for arrow end
  y2?: number;
  points?: Array<{ x: number; y: number }>; // freehand path
  resolved: boolean;
  promoteToRule?: boolean;
  createdAt: string;
}

export interface CompetitorCard {
  id: string;
  title: string;
  channel: string;
  views: string;
  age: string;
  duration: string;
  verified?: boolean;
  avatarColor: string;
  avatarInitials: string;
  niche: string;
  imageUrl?: string; // optional user-dropped competitor image
  palette?: [string, string, string];
  thumbTag?: string;
  thumbHeadline?: string;
}

export interface PackageMetadata {
  channelName: string;
  channelHandle: string;
  channelAvatarUrl?: string;
  verified: boolean;
  duration: string;
  views: string;
  age: string;
  progressPercent: number;
  descriptionSnippet: string;
  isLive: boolean;
  isNew: boolean;
  hasCC: boolean;
  has4K: boolean;
  videoJob: VideoJob;
  channelStage: ChannelStage;
  format?: "shorts" | "long";
  videoSummary?: string;
  verifiedProof?: string;
  targetViewer?: string;
  openingLines?: string;
  anchor?: string;
  bet?: string;
  tension?: string;
}

export interface PackageSession {
  id: string;
  updatedAt: string;
  activeVariantId: string;
  activeTitle: string;
  variants: ThumbnailVariant[];
  titleCandidates: TitleCandidate[];
  metadata: PackageMetadata;
  feedback: FeedbackMark[];
  customCompetitors: CompetitorCard[];
  permanentRules: Array<{
    id: string;
    date: string;
    rule: string;
    category: FeedbackCategory;
  }>;
  annotatedPngPath?: string;
  viewRequest?: { id: string; view: "compare" | "blind" | "shorts" | "phone" };
  revisionHistory: Array<{
    version: number;
    timestamp: string;
    summary: string;
    title: string;
    variantId: string;
    score?: number | null;
  }>;
}

export interface BensDimensionScore {
  key: "B" | "E" | "N" | "S" | "I" | "K";
  label: string;
  score: number; // 0..100
  hit: boolean;
  evidence: string;
  tip: string;
}

export interface ScorePillar {
  id: string;
  label: string;
  score: number;
  maxScore: number;
  status: "strong" | "solid" | "warn" | "fail";
  source: string;
  findings: string[];
  fixes: string[];
}

export interface SurfaceTruncationCheck {
  surface: string;
  maxCharsApprox: number;
  truncated: boolean;
  preview: string;
}

export interface FileSpecIssue {
  severity: "pass" | "info" | "warn" | "fail";
  label: string;
  detail: string;
}

export interface PackageScoreReport {
  totalScore: number | null; // null until both title and image can be checked
  titleScore: number;
  contextInsights: Array<{ type: string; text: string }>;
  grade: "Title only" | "Incomplete" | "Strong" | "Strong Contender" | "Needs Hook" | "Rethink Before Filming";
  clickPrinciples: {
    clause1TruthChecklist: string[];
    clause2AntiTimidityPass: boolean;
    clause2Note: string;
  };
  bens: BensDimensionScore[];
  bensHits: number;
  faradayInterest: {
    familiarity: number; // 0..100
    novelty: number; // 0..100
    concreteness: number; // 0..100
    productScore: number; // geometric mean 0..100
  };
  pillars: ScorePillar[];
  truncation: SurfaceTruncationCheck[];
  fileSpecs: FileSpecIssue[];
  topFixes: Array<{
    priority: "P0" | "P1" | "P2";
    pillar: string;
    action: string;
    expert: string;
  }>;
  abTestAdvice: {
    stage: ChannelStage;
    headline: string;
    rules: string[];
  };
}
