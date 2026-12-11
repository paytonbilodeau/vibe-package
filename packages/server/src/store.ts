import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { PackageSession } from "@vibe-package/shared";

export function createDefaultSession(): PackageSession {
  const now = new Date().toISOString();
  return {
    id: `vp_${crypto.randomBytes(4).toString("hex")}`,
    updatedAt: now,
    activeVariantId: "",
    activeTitle: "I Replaced 4 Paid Apps With 1 Free AI Workflow (Full Setup)",
    variants: [],
    titleCandidates: [
      {
        id: "tc_1",
        text: "I Replaced 4 Paid Apps With 1 Free AI Workflow (Full Setup)",
        archetype: "Proof + Easy Shortcut",
        starred: true,
      },
      {
        id: "tc_2",
        text: "Why Most Creators Package YouTube Videos Backwards",
        archetype: "Contrarian Belief Inversion",
      },
      {
        id: "tc_3",
        text: "How To Fix Low Clicks Without Clickbait (4-Step System)",
        archetype: "Outcome + Removed Prerequisite",
      },
    ],
    metadata: {
      channelName: "Your Channel",
      channelHandle: "@yourchannel",
      verified: true,
      duration: "14:28",
      views: "142K views",
      age: "4 hours ago",
      progressPercent: 0,
      descriptionSnippet:
        "See how this thumbnail and title compete across Desktop Home, iPhone, Search, Sidebar, Shorts, and TV before you publish.",
      isLive: false,
      isNew: true,
      hasCC: true,
      has4K: true,
      videoJob: "browse",
      channelStage: "growing",
      openingLines: "",
      anchor: "",
      bet: "",
      tension: "",
    },
    feedback: [],
    customCompetitors: [],
    permanentRules: [],
    revisionHistory: [],
  };
}

export class SessionStore {
  readonly dataDir: string;
  readonly assetsDir: string;
  readonly sessionPath: string;
  private listeners = new Set<(session: PackageSession) => void>();

  constructor(workspaceDir: string) {
    this.dataDir = path.join(workspaceDir, ".vibe-package");
    this.assetsDir = path.join(this.dataDir, "assets");
    this.sessionPath = path.join(this.dataDir, "session.json");
    fs.mkdirSync(this.assetsDir, { recursive: true });
    if (!fs.existsSync(this.sessionPath)) {
      this.write(createDefaultSession());
    }
  }

  read(): PackageSession {
    try {
      const raw = fs.readFileSync(this.sessionPath, "utf8");
      const parsed = JSON.parse(raw) as PackageSession;
      if (parsed && typeof parsed === "object" && parsed.metadata) {
        return parsed;
      }
    } catch {
      // fall through to default
    }
    const fresh = createDefaultSession();
    this.write(fresh);
    return fresh;
  }

  write(session: PackageSession): PackageSession {
    const next: PackageSession = {
      ...session,
      updatedAt: new Date().toISOString(),
    };
    fs.mkdirSync(this.dataDir, { recursive: true });
    const tmp = `${this.sessionPath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(next, null, 2), "utf8");
    fs.renameSync(tmp, this.sessionPath);
    for (const fn of this.listeners) {
      try {
        fn(next);
      } catch {
        // ignore closed listener
      }
    }
    return next;
  }

  subscribe(fn: (session: PackageSession) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  saveAssetFromFile(sourcePath: string, prefix = "thumb"): { filename: string; destPath: string; url: string; sizeBytes: number } {
    const resolved = path.resolve(sourcePath);
    if (!fs.existsSync(resolved)) {
      throw new Error(`Image file not found: ${resolved}`);
    }
    const ext = (path.extname(resolved) || ".png").toLowerCase();
    if (![".png", ".jpg", ".jpeg", ".webp", ".gif"].includes(ext)) {
      throw new Error(`Unsupported image extension: ${ext}`);
    }
    const stat = fs.statSync(resolved);
    const hash = crypto.randomBytes(4).toString("hex");
    const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 32);
    const filename = `${safePrefix}_${Date.now()}_${hash}${ext}`;
    const destPath = path.join(this.assetsDir, filename);
    fs.copyFileSync(resolved, destPath);
    return { filename, destPath, url: `/api/assets/${filename}`, sizeBytes: stat.size };
  }

  saveAssetFromDataUrl(dataUrl: string, prefix = "annotated"): { filename: string; destPath: string; url: string; sizeBytes: number } {
    const match = /^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/i.exec(dataUrl);
    if (!match) {
      throw new Error("Invalid image data URL");
    }
    const ext = match[1].toLowerCase() === "jpeg" ? ".jpg" : `.${match[1].toLowerCase()}`;
    const buf = Buffer.from(match[2], "base64");
    const hash = crypto.randomBytes(4).toString("hex");
    const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 32);
    const filename = `${safePrefix}_${Date.now()}_${hash}${ext}`;
    const destPath = path.join(this.assetsDir, filename);
    fs.writeFileSync(destPath, buf);
    return { filename, destPath, url: `/api/assets/${filename}`, sizeBytes: buf.length };
  }

  resolveAsset(filename: string): string | null {
    const clean = path.basename(filename);
    if (clean !== filename || clean.includes("..")) return null;
    const full = path.join(this.assetsDir, clean);
    if (!full.startsWith(this.assetsDir + path.sep)) return null;
    return fs.existsSync(full) ? full : null;
  }
}
