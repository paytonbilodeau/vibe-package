import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { streamSSE } from "hono/streaming";
import { z } from "zod";
import { scorePackage } from "@vibe-package/shared";
import type { PackageSession, ThumbnailVariant } from "@vibe-package/shared";
import { inspectImage } from "./image.js";
import { SessionStore, ThumbnailError } from "./store.js";

const ASSET_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

const LOCAL_ORIGIN_RE = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i;
const LOCAL_HOST_RE = /^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/i;

function cleanupFile(filePath?: string) {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch {
    // non-fatal cleanup
  }
}

const SessionPayloadSchema = z
  .object({
    id: z.string().min(1).max(64),
    updatedAt: z.string().optional(),
    activeVariantId: z.string().max(64).default(""),
    activeTitle: z.string().max(240).default(""),
    variants: z.array(z.record(z.string(), z.unknown())).max(4),
    titleCandidates: z.array(z.record(z.string(), z.unknown())).max(50).optional(),
    metadata: z.record(z.string(), z.unknown()),
    feedback: z.array(z.record(z.string(), z.unknown())).max(200).optional(),
    customCompetitors: z.array(z.record(z.string(), z.unknown())).max(40).optional(),
    permanentRules: z.array(z.record(z.string(), z.unknown())).max(100).optional(),
    annotatedPngPath: z.string().max(1024).optional(),
    revisionHistory: z.array(z.record(z.string(), z.unknown())).max(50).optional(),
  })
  .passthrough();

async function parseJsonBody(c: { req: { json: () => Promise<unknown> } }): Promise<{ ok: true; data: unknown } | { ok: false }> {
  try {
    return { ok: true, data: await c.req.json() };
  } catch {
    return { ok: false };
  }
}

// Slots are A to D. Accept "b" or " B " and reject anything else instead of making a new slot.
const slotLetter = z.string().trim().toUpperCase().regex(/^[A-D]$/, "Use a slot letter: A, B, C or D.");

function emptySlot(session: PackageSession, slot?: string) {
  return slot && !session.variants.some(v => v.label === slot)
    ? `Slot ${slot} is empty. Leave out replaceSlot to add the image to a free slot.` : "";
}

const imageOptions = {
  replaceSlot: slotLetter.optional(),
  openView: z.enum(["compare", "blind", "shorts", "phone"]).optional(),
};

function viewRequest(view?: NonNullable<PackageSession["viewRequest"]>["view"]) {
  return view ? { viewRequest: { id: crypto.randomUUID(), view } } : {};
}

function scoreSession(session: PackageSession, active?: ThumbnailVariant, title = session.activeTitle) {
  return scorePackage({ ...session.metadata, title, thumbnailText: active?.thumbnailText, telemetry: active?.telemetry });
}

const LoadVariantSchema = z.object({
  ...imageOptions,
  label: slotLetter.optional(),
  name: z.string().min(1).max(120).optional(),
  filePath: z.string().min(1).optional(),
  dataUrl: z.string().min(1).optional(),
  thumbnailText: z.string().max(120).optional(),
  makeActive: z.boolean().optional(),
});

const ApplyRevisionSchema = z.object({
  ...imageOptions,
  title: z.string().min(1).max(160).optional(),
  filePath: z.string().min(1).optional(),
  dataUrl: z.string().min(1).optional(),
  thumbnailText: z.string().max(120).optional(),
  summary: z.string().min(1).max(400),
  resolveFeedbackIds: z.array(z.string()).optional(),
  variantLabel: slotLetter.optional(),
});

const UpdateTitleSchema = z.object({
  title: z.string().min(1).max(160),
  addCandidate: z.boolean().optional(),
  archetype: z.string().max(80).optional(),
});

const SaveAnnotatedSchema = z.object({
  dataUrl: z.string().min(30),
  variantId: z.string().optional(),
});

export interface AppOptions {
  workspaceDir: string;
  artifactHtmlPath?: string;
}

export function createApp(options: AppOptions) {
  const store = new SessionStore(options.workspaceDir);
  const app = new Hono();

  // DNS rebinding defense: reject non-local Host headers before serving session data or UI
  app.use("*", async (c, next) => {
    const host = c.req.header("host");
    if (host && !LOCAL_HOST_RE.test(host)) {
      return c.json({ error: "Invalid Host header" }, 403);
    }
    await next();
  });

  app.use(
    "/api/*",
    cors({
      origin: (origin) => {
        if (!origin) return "*";
        if (LOCAL_ORIGIN_RE.test(origin)) return origin;
        return "";
      },
      allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowHeaders: ["Content-Type", "Prefer"],
    })
  );

  // Localhost CSRF guard: reject cross-site browser mutations even for non-preflighted requests
  app.use("/api/*", async (c, next) => {
    c.header("X-Content-Type-Options", "nosniff");
    c.header("Cache-Control", "no-store");
    if (c.req.header("sec-fetch-site") === "cross-site") return c.json({ error: "Cross-site request blocked" }, 403);
    const method = c.req.method.toUpperCase();
    if (method !== "GET" && method !== "HEAD" && method !== "OPTIONS") {
      const origin = c.req.header("origin");
      const secFetchSite = c.req.header("sec-fetch-site");
      if ((origin && !LOCAL_ORIGIN_RE.test(origin)) || secFetchSite === "cross-site") {
        return c.json({ error: "Cross-site request blocked" }, 403);
      }
    }
    await next();
  });

  app.get("/api/health", (c) => {
    const session = store.read();
    return c.json({
      ok: true,
      service: "vibe-package",
      version: "1.0.1",
      workspaceDir: options.workspaceDir,
      sessionId: session.id,
      variants: session.variants.length,
      openFeedback: session.feedback.filter((f) => !f.resolved).length,
    });
  });

  app.get("/api/session", (c) => {
    return c.json(store.read());
  });

  app.put("/api/session", async (c) => {
    const raw = await parseJsonBody(c);
    if (!raw.ok) return c.json({ error: "Invalid JSON body" }, 400);
    const parsed = SessionPayloadSchema.safeParse(raw.data);
    if (!parsed.success) {
      return c.json({ error: "Invalid PackageSession payload", details: parsed.error.flatten() }, 400);
    }
    // Only revision and annotation endpoints own these fields. A browser autosave
    // must not erase agent history or inject a path into a subsequent handoff.
    const current = store.read();
    // The page never sends the view request back, so its save means the view was shown.
    // A client that echoes the whole session keeps a request no page has opened yet.
    const echoed = (parsed.data as { viewRequest?: { id?: unknown } }).viewRequest?.id;
    const next = {
      ...current,
      ...parsed.data,
      id: current.id,
      revisionHistory: current.revisionHistory,
      annotatedPngPath: current.annotatedPngPath,
      viewRequest: echoed && echoed === current.viewRequest?.id ? current.viewRequest : undefined,
    } as unknown as PackageSession;
    let saved: PackageSession;
    try {
      saved = store.writeBrowserSession(current, next);
    } catch (err) {
      if (err instanceof ThumbnailError) return c.json({ error: err.message }, 400);
      throw err;
    }
    // Autosave already gets the canonical session through the event stream.
    if (c.req.header("Prefer") === "return=minimal") return c.body(null, 204);
    return c.json(saved);
  });

  app.get("/api/events", (c) => {
    return streamSSE(c, async (stream) => {
      await stream.writeSSE({ event: "session", data: JSON.stringify(store.read()) });
      const unsubscribe = store.subscribe(async (session) => {
        try {
          await stream.writeSSE({ event: "session", data: JSON.stringify(session) });
        } catch {
          // stream closed
        }
      });
      stream.onAbort(() => unsubscribe());
      while (true) {
        await stream.sleep(20000);
        try {
          await stream.writeSSE({ event: "ping", data: String(Date.now()) });
        } catch {
          break;
        }
      }
      unsubscribe();
    });
  });

  app.get("/api/score", (c) => {
    const session = store.read();
    const active = session.variants.find((v) => v.id === session.activeVariantId) || session.variants[0];
    const report = scoreSession(session, active);
    return c.json({
      sessionId: session.id,
      activeVariantId: active?.id || null,
      activeTitle: session.activeTitle,
      report,
    });
  });

  app.get("/api/feedback", (c) => {
    const session = store.read();
    const onlyOpen = c.req.query("open") === "true";
    const items = onlyOpen ? session.feedback.filter((f) => !f.resolved) : session.feedback;
    const active = session.variants.find((v) => v.id === session.activeVariantId) || session.variants[0];
    const report = scoreSession(session, active);
    return c.json({
      sessionId: session.id,
      activeTitle: session.activeTitle,
      activeVariant: active
        ? { id: active.id, label: active.label, name: active.name, version: active.version, filePath: active.filePath }
        : null,
      annotatedPngPath: session.annotatedPngPath || null,
      feedback: items,
      permanentRules: session.permanentRules,
      scoreSummary: {
        titleScore: report.titleScore,
        totalScore: report.totalScore,
        grade: report.grade,
        bensHits: report.bensHits,
        topFixes: report.topFixes,
      },
    });
  });

  app.post("/api/variants", async (c) => {
    const raw = await parseJsonBody(c);
    if (!raw.ok) return c.json({ error: "Invalid JSON body" }, 400);
    const parsed = LoadVariantSchema.safeParse(raw.data);
    if (!parsed.success) {
      return c.json({ error: parsed.error.flatten() }, 400);
    }
    const data = parsed.data;
    if (!data.filePath && !data.dataUrl) {
      return c.json({ error: "Provide either filePath or dataUrl" }, 400);
    }
    const session = store.read();
    const empty = emptySlot(session, data.replaceSlot);
    if (empty) return c.json({ error: empty }, 404);
    const previous = session.variants.find(v => v.label === data.replaceSlot);
    const nextLabel = data.replaceSlot || data.label || [..."ABCD"].find(l => !session.variants.some(v => v.label === l));
    if (!nextLabel || (!previous && session.variants.length >= 4) ||
        (!previous && session.variants.some(v => v.label === nextLabel))) {
      return c.json({ error: "Slot unavailable. Pass replaceSlot to replace an existing image." }, 409);
    }
    let savedAsset, measured;
    try {
      savedAsset = data.filePath
        ? store.saveAssetFromFile(data.filePath, "variant")
        : store.saveAssetFromDataUrl(data.dataUrl!, "variant");
      measured = await inspectImage(savedAsset.destPath);
    } catch (err) {
      cleanupFile(savedAsset?.destPath);
      return c.json({ error: err instanceof Error ? err.message : "Failed to read image." }, 400);
    }
    if (session.updatedAt !== store.read().updatedAt) {
      cleanupFile(savedAsset.destPath);
      return c.json({ error: "Session changed. Retry the upload." }, 409);
    }
    const variant: ThumbnailVariant = {
      id: `var_${crypto.randomBytes(4).toString("hex")}`,
      label: nextLabel,
      name: data.name || (data.filePath ? path.basename(data.filePath) : `Variant ${nextLabel}`),
      imageUrl: savedAsset.url,
      filePath: savedAsset.destPath,
      thumbnailText: data.thumbnailText || "",
      version: (previous?.version || 0) + 1,
      createdAt: new Date().toISOString(),
      ...measured,
    };
    const updated = store.write({
      ...session,
      ...viewRequest(data.openView),
      variants: previous ? session.variants.map(v => v === previous ? variant : v) : [...session.variants, variant],
      activeVariantId: data.makeActive !== false || session.activeVariantId === previous?.id ? variant.id : session.activeVariantId || variant.id,
      feedback: session.feedback.map(f => f.variantId === previous?.id ? { ...f, variantId: variant.id } : f),
      annotatedPngPath: previous ? undefined : session.annotatedPngPath,
    });
    return c.json({ variant, session: updated }, 201);
  });

  app.delete("/api/variants/:ref", (c) => {
    const ref = c.req.param("ref");
    const session = store.read();
    const target = session.variants.find((v) => v.id === ref || v.label === ref.trim().toUpperCase());
    if (!target) return c.json({ error: `No variant ${ref}. Read the session for ids and labels.` }, 404);
    const variants = session.variants.filter((v) => v.id !== target.id);
    const updated = store.write({
      ...session,
      variants,
      feedback: session.feedback.filter(f => f.variantId !== target.id),
      annotatedPngPath: undefined,
      activeVariantId: session.activeVariantId === target.id ? variants[0]?.id ?? "" : session.activeVariantId,
    });
    return c.json({ removed: { id: target.id, label: target.label, name: target.name }, session: updated });
  });

  app.post("/api/title", async (c) => {
    const raw = await parseJsonBody(c);
    if (!raw.ok) return c.json({ error: "Invalid JSON body" }, 400);
    const parsed = UpdateTitleSchema.safeParse(raw.data);
    if (!parsed.success) {
      return c.json({ error: parsed.error.flatten() }, 400);
    }
    const session = store.read();
    const nextCandidates = parsed.data.addCandidate
      ? [
          {
            id: `tc_${crypto.randomBytes(3).toString("hex")}`,
            text: parsed.data.title,
            archetype: parsed.data.archetype || "AI Suggested",
          },
          ...session.titleCandidates,
        ].slice(0, 12)
      : session.titleCandidates;
    const updated = store.write({
      ...session,
      activeTitle: parsed.data.title,
      titleCandidates: nextCandidates,
    });
    return c.json({ activeTitle: updated.activeTitle, session: updated });
  });

  app.post("/api/apply-revision", async (c) => {
    const raw = await parseJsonBody(c);
    if (!raw.ok) return c.json({ error: "Invalid JSON body" }, 400);
    const parsed = ApplyRevisionSchema.safeParse(raw.data);
    if (!parsed.success) {
      return c.json({ error: parsed.error.flatten() }, 400);
    }
    const d = parsed.data;
    const session = store.read();
    const empty = emptySlot(session, d.replaceSlot);
    if (empty) return c.json({ error: empty }, 404);
    let variants = [...session.variants];
    let activeVariantId = session.activeVariantId;

    const slot = d.replaceSlot || d.variantLabel;
    const previous = variants.find(v => v.label === slot);
    if (d.filePath || d.dataUrl) {
      // A slot label names the variant to replace; without one the revision needs a free slot.
      const replaceIdx = previous ? variants.indexOf(previous) : -1;
      if (replaceIdx < 0 && variants.length >= 4) {
        return c.json({ error: "All four slots are in use. Pass variantLabel to replace that slot, or remove a variant (vibe_package_remove_variant)." }, 409);
      }
      let savedAsset, measured;
      try {
        savedAsset = d.filePath
          ? store.saveAssetFromFile(d.filePath, "revision")
          : store.saveAssetFromDataUrl(d.dataUrl!, "revision");
        measured = await inspectImage(savedAsset.destPath);
        if (session.updatedAt !== store.read().updatedAt) {
          cleanupFile(savedAsset.destPath);
          return c.json({ error: "Session changed. Retry the revision." }, 409);
        }
      } catch (err) {
        cleanupFile(savedAsset?.destPath);
        return c.json({ error: err instanceof Error ? err.message : "Failed to save revision image" }, 400);
      }
      const current = replaceIdx >= 0 ? variants[replaceIdx] : variants.find((v) => v.id === activeVariantId);
      const nextVersion = (current?.version || 0) + 1;
      const letters = ["A", "B", "C", "D"];
      const label = slot || letters.find((l) => !variants.some((v) => v.label === l)) || letters[3];
      const revVariant: ThumbnailVariant = {
        id: `var_${crypto.randomBytes(4).toString("hex")}`,
        label,
        name: d.filePath ? `${path.basename(d.filePath)} (v${nextVersion})` : `Revision v${nextVersion}`,
        imageUrl: savedAsset.url,
        filePath: savedAsset.destPath,
        thumbnailText: d.thumbnailText ?? current?.thumbnailText ?? "",
        version: nextVersion,
        createdAt: new Date().toISOString(),
        ...measured,
      };
      variants = replaceIdx >= 0
        ? variants.map((v, i) => (i === replaceIdx ? revVariant : v))
        : [...variants, revVariant];
      activeVariantId = revVariant.id;
    } else if (d.thumbnailText !== undefined) {
      variants = variants.map((v) =>
        v.id === activeVariantId ? { ...v, thumbnailText: d.thumbnailText } : v
      );
    }

    const resolveSet = new Set(d.resolveFeedbackIds || []);
    const nextFeedback = session.feedback.map(f => ({
      ...f,
      variantId: (d.filePath || d.dataUrl) && f.variantId === previous?.id ? activeVariantId : f.variantId,
      resolved: f.resolved || resolveSet.has(f.id),
    }));

    const nextTitle = d.title || session.activeTitle;
    const active = variants.find((v) => v.id === activeVariantId) || variants[0];
    const report = scoreSession(session, active, nextTitle);

    const revisionEntry = {
      version: session.revisionHistory.length + 1,
      timestamp: new Date().toISOString(),
      summary: d.summary,
      title: nextTitle,
      variantId: activeVariantId,
      score: report.totalScore,
    };

    const updated = store.write({
      ...session,
      ...viewRequest(d.openView),
      annotatedPngPath: d.dataUrl || d.filePath ? undefined : session.annotatedPngPath,
      activeTitle: nextTitle,
      activeVariantId,
      variants,
      feedback: nextFeedback,
      revisionHistory: [revisionEntry, ...session.revisionHistory].slice(0, 20),
    });

    return c.json({
      applied: true,
      variant: active,
      titleScore: report.titleScore,
      revision: revisionEntry,
      score: report.totalScore,
      grade: report.grade,
      session: updated,
    });
  });

  app.post("/api/annotated", async (c) => {
    const raw = await parseJsonBody(c);
    if (!raw.ok) return c.json({ error: "Invalid JSON body" }, 400);
    const parsed = SaveAnnotatedSchema.safeParse(raw.data);
    if (!parsed.success) {
      return c.json({ error: parsed.error.flatten() }, 400);
    }
    let saved;
    try {
      saved = store.saveAssetFromDataUrl(parsed.data.dataUrl, "annotated");
    } catch (err) {
      return c.json({ error: err instanceof Error ? err.message : "Invalid annotated PNG" }, 400);
    }
    const session = store.read();
    store.write({
      ...session,
      annotatedPngPath: saved.destPath,
    });
    return c.json({ ok: true, path: saved.destPath, url: saved.url });
  });

  app.get("/api/assets/:filename", (c) => {
    const full = store.resolveAsset(c.req.param("filename"));
    if (!full) return c.json({ error: "Asset not found" }, 404);
    const ext = path.extname(full).toLowerCase();
    const contentType = ASSET_MIME[ext];
    if (!contentType) return c.json({ error: "Unsupported asset type" }, 403);
    const buf = fs.readFileSync(full);
    return new Response(buf, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  });

  // Serve the self-contained zero-CDN Vibe Package Studio HTML at "/"
  app.get("/", (c) => {
    const htmlPath = options.artifactHtmlPath;
    if (htmlPath && fs.existsSync(htmlPath)) {
      return c.html(fs.readFileSync(htmlPath, "utf8"));
    }
    return c.html(
      "<!doctype html><html><body style='background:#0f0f0f;color:#f2f0ef;font-family:sans-serif;padding:2rem'><h1>Vibe Package Server Running</h1><p>Run <code>npm run build:artifact</code> to build the single-file UI bundle.</p></body></html>"
    );
  });

  return { app, store };
}
