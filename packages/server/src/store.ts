import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { PackageSession } from "@vibe-package/shared";

const MAX_ASSET_BYTES = 55 * 1024 * 1024; // 55 MB cap (allows inspecting >50 MB YouTube warnings without OOM DoS)
const BROWSER_ASSET = /^\/api\/assets\/browser_([a-f0-9]{64})\.(?:png|jpg|webp|gif)$/;
const ALLOWED_IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);

function hasValidImageMagic(buf: Buffer, ext: string): boolean {
  if (ext === ".png") {
    return buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (ext === ".jpg" || ext === ".jpeg") {
    return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === ".gif") {
    if (buf.length < 6) return false;
    const hdr = buf.subarray(0, 6).toString("ascii");
    return hdr === "GIF87a" || hdr === "GIF89a";
  }
  if (ext === ".webp") {
    return (
      buf.length >= 12 &&
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

export function createDefaultSession(): PackageSession {
  const now = new Date().toISOString();
  return {
    id: `vp_${crypto.randomBytes(4).toString("hex")}`,
    updatedAt: now,
    activeVariantId: "",
    activeTitle: "",
    variants: [],
    titleCandidates: [],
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

export class ThumbnailError extends Error {}

export class SessionStore {
  readonly dataDir: string;
  readonly assetsDir: string;
  readonly sessionPath: string;
  private listeners = new Set<(session: PackageSession) => void>();

  constructor(workspaceDir: string) {
    this.dataDir = path.join(workspaceDir, ".vibe-package");
    this.assetsDir = path.join(this.dataDir, "assets");
    this.sessionPath = path.join(this.dataDir, "session.json");
    fs.mkdirSync(this.dataDir, { recursive: true });
    if (!fs.lstatSync(this.dataDir).isDirectory()) throw new Error("Invalid studio directory");
    fs.mkdirSync(this.assetsDir, { recursive: true });
    this.checkDirectories();
    if (!fs.existsSync(this.sessionPath)) {
      this.write(createDefaultSession());
    }
  }

  private checkDirectories() {
    if (![this.dataDir, this.assetsDir].every(dir => fs.lstatSync(dir).isDirectory())) {
      throw new Error("Invalid studio storage");
    }
  }

  read(): PackageSession {
    this.checkDirectories();
    // Never replace a damaged or unreadable session with an empty one.
    if (!fs.lstatSync(this.sessionPath).isFile()) throw new Error("Invalid session file");
    const parsed = JSON.parse(fs.readFileSync(this.sessionPath, "utf8")) as PackageSession;
    if (!parsed?.metadata || !Array.isArray(parsed.variants) || !Array.isArray(parsed.feedback)) {
      throw new Error("Invalid session data");
    }
    return parsed;
  }

  writeBrowserSession(current: PackageSession, next: PackageSession): PackageSession {
    const created = new Set<string>();
    try {
      for (const variant of next.variants) {
        const url = variant.imageUrl;
        if (typeof url !== "string") continue;
        if (url.startsWith("data:image/")) {
          const asset = this.saveAssetFromDataUrl(url, "browser");
          if (asset.created) created.add(asset.url);
          variant.imageUrl = asset.url;
          variant.fileSizeBytes = asset.sizeBytes;
          variant.digest = BROWSER_ASSET.exec(asset.url)?.[1];
        } else if (url.startsWith("/api/assets/browser_") &&
                   (!BROWSER_ASSET.test(url) || !this.resolveAsset(path.basename(url)))) {
          throw new ThumbnailError("Thumbnail is no longer available. Reload the session.");
        }
      }
    } catch (err) {
      this.cleanThumbnails(created, current);
      if (err instanceof ThumbnailError) throw err;
      throw new ThumbnailError("Could not save thumbnail");
    }

    let saved: PackageSession;
    try {
      saved = this.write(next);
    } catch (err) {
      this.cleanThumbnails(created, current);
      throw err;
    }
    const removed = new Set(current.variants.map(v => v.imageUrl).filter(url =>
      BROWSER_ASSET.test(url) && !saved.variants.some(v => v.imageUrl === url)));
    this.cleanThumbnails(removed, saved);
    return saved;
  }

  private cleanThumbnails(urls: Set<string>, keep: PackageSession) {
    if (!urls.size) return;
    const references = JSON.stringify(keep);
    for (const url of urls) {
      const match = BROWSER_ASSET.exec(url);
      if (!match || references.includes(url)) continue;
      // Only remove this cache's unreferenced, unmodified regular files.
      try {
        const file = this.resolveAsset(path.basename(url));
        if (!file) continue;
        const digest = crypto.createHash("sha256").update(fs.readFileSync(file, "base64")).digest("hex");
        if (digest === match[1]) fs.unlinkSync(file);
      } catch {
        // A failed cache cleanup must not turn a completed save into an error.
      }
    }
  }

  write(session: PackageSession): PackageSession {
    const next: PackageSession = {
      ...session,
      updatedAt: new Date().toISOString(),
    };
    this.checkDirectories();
    const tmp = `${this.sessionPath}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`;
    try {
      fs.writeFileSync(tmp, JSON.stringify(next, null, 2), "utf8");
      fs.renameSync(tmp, this.sessionPath);
    } catch (err) {
      try {
        if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
      } catch {
        // ignore cleanup error
      }
      throw err;
    }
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
      throw new Error(`Image file not found: ${path.basename(resolved)}`);
    }
    const stat = fs.statSync(resolved);
    if (!stat.isFile()) {
      throw new Error("Asset source path must be a regular file");
    }
    if (stat.size <= 0 || stat.size > MAX_ASSET_BYTES) {
      throw new Error(`Image file size must be between 1 byte and ${Math.round(MAX_ASSET_BYTES / (1024 * 1024))} MB`);
    }
    const ext = (path.extname(resolved) || ".png").toLowerCase();
    if (!ALLOWED_IMAGE_EXTS.has(ext)) {
      throw new Error(`Unsupported image extension: ${ext}`);
    }
    const head = Buffer.alloc(16);
    const fd = fs.openSync(resolved, "r");
    let bytesRead = 0;
    try {
      bytesRead = fs.readSync(fd, head, 0, 16, 0);
    } finally {
      fs.closeSync(fd);
    }
    if (!hasValidImageMagic(head.subarray(0, bytesRead), ext)) {
      throw new Error(`File contents do not match ${ext} image signature`);
    }
    const hash = crypto.randomBytes(4).toString("hex");
    const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 32);
    const filename = `${safePrefix}_${Date.now()}_${hash}${ext}`;
    const destPath = path.join(this.assetsDir, filename);
    this.checkDirectories();
    fs.copyFileSync(resolved, destPath, fs.constants.COPYFILE_EXCL);
    return { filename, destPath, url: `/api/assets/${filename}`, sizeBytes: stat.size };
  }

  saveAssetFromDataUrl(dataUrl: string, prefix = "annotated") {
    this.checkDirectories();
    const match = /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=\s]+)$/i.exec(dataUrl);
    if (!match) {
      throw new Error("Invalid image data URL");
    }
    const ext = match[1].toLowerCase() === "jpeg" ? ".jpg" : `.${match[1].toLowerCase()}`;
    const rawB64 = match[2].replace(/\s+/g, "");
    const approxBytes = Math.floor((rawB64.replace(/={1,2}$/, "").length * 3) / 4);
    if (approxBytes <= 0 || approxBytes > MAX_ASSET_BYTES) {
      throw new Error(`Image payload exceeds ${Math.round(MAX_ASSET_BYTES / (1024 * 1024))} MB safety limit`);
    }
    const buf = Buffer.from(rawB64, "base64");
    if (buf.length === 0 || buf.length > MAX_ASSET_BYTES) {
      throw new Error("Invalid decoded image size");
    }
    if (!hasValidImageMagic(buf, ext)) {
      throw new Error(`Decoded data URL does not match ${ext} image signature`);
    }
    // Browser uploads can recur in an autosave before the first live-sync echo.
    const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 32);
    const key = prefix === "browser"
      ? crypto.createHash("sha256").update(buf.toString("base64")).digest("hex")
      : `${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
    const filename = `${safePrefix}_${key}${ext}`;
    const destPath = path.join(this.assetsDir, filename);
    const created = prefix !== "browser" || !fs.existsSync(destPath);
    if (!created) {
      if (!this.resolveAsset(filename) || !fs.readFileSync(destPath).equals(buf)) {
        throw new Error("Saved thumbnail has changed");
      }
    } else {
      fs.writeFileSync(destPath, buf, { flag: "wx" });
    }
    return { filename, destPath, url: `/api/assets/${filename}`, sizeBytes: buf.length, created };
  }

  resolveAsset(filename: string): string | null {
    const clean = path.basename(filename);
    if (clean !== filename || clean.includes("..")) return null;
    const full = path.join(this.assetsDir, clean);
    if (!full.startsWith(this.assetsDir + path.sep)) return null;
    try {
      this.checkDirectories();
      const stat = fs.lstatSync(full);
      return stat.isFile() && stat.size > 0 && stat.size <= MAX_ASSET_BYTES ? full : null;
    } catch {
      return null;
    }
  }
}
