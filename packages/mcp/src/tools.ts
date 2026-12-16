import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { PackageSession } from "@vibe-package/shared";
import { VibePackageClient } from "./client.js";

function ok(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

const slotLetter = z.string().trim().toUpperCase().regex(/^[A-D]$/, "Use a slot letter: A, B, C or D.");

const imageOptions = {
  dataUrl: z.string().optional().describe("Base64 image data URL instead of filePath."),
  replaceSlot: slotLetter.optional().describe("Replace the image in this filled slot: A, B, C or D. An empty slot returns an error."),
  openView: z.enum(["compare", "blind", "shorts", "phone"]).optional(),
};

function change({ session, ...changed }: { session: PackageSession; [key: string]: unknown }) {
  return ok({ ...changed, summary: {
    activeVariantId: session.activeVariantId, slots: session.variants.map(v => v.label),
    openNotes: session.feedback.filter(f => !f.resolved).length,
  } });
}

export function registerTools(server: McpServer, client: VibePackageClient) {
  server.tool(
    "vibe_package_health",
    "Check whether the local Vibe Package Studio server is running and inspect active session counts.",
    {},
    async () => ok(await client.request("GET", "/api/health"))
  );

  server.tool(
    "vibe_package_get_session",
    "Read the full current Vibe Package session (active title, up to 4 thumbnail variants, video context summary, metadata, open/resolved feedback, and revision history).",
    {},
    async () => ok(await client.request("GET", "/api/session"))
  );

  server.tool(
    "vibe_package_load_variant",
    "Load a local thumbnail image file (PNG/JPG/WebP) into Vibe Package Studio as Variant A/B/C/D and update the live preview immediately.",
    {
      ...imageOptions,
      filePath: z.string().optional().describe("Absolute path to a local PNG/JPG/WebP thumbnail file."),
      label: slotLetter.optional().describe("Free slot for a new image: A, B, C or D."),
      name: z.string().max(120).optional().describe("Readable concept name for this variant."),
      thumbnailText: z.string().max(120).optional().describe("Words visible inside the thumbnail for title-redundancy scoring."),
      makeActive: z.boolean().optional().describe("Set true to switch the active preview to this variant immediately."),
    },
    async (args) => change(await client.request("POST", "/api/variants", args))
  );

  server.tool(
    "vibe_package_remove_variant",
    "Remove a thumbnail variant from its slot (by id or slot label A-D) to make room for a new concept. The image file stays on disk.",
    { variant: z.string().min(1).max(40).describe("Variant id (var_...) or slot label (A, B, C or D).") },
    async (args) => change(await client.request("DELETE", `/api/variants/${encodeURIComponent(args.variant)}`))
  );

  server.tool(
    "vibe_package_update_title",
    "Update the active YouTube title in Vibe Package Studio live and optionally save it into the Title Candidates list.",
    {
      title: z.string().min(1).max(160),
      addCandidate: z.boolean().optional(),
      archetype: z.string().max(80).optional(),
    },
    async (args) => change(await client.request("POST", "/api/title", args))
  );

  server.tool(
    "vibe_package_set_video_context",
    "Set the format, audience, summary, proof and opening to check whether the video delivers on its title.",
    {
      format: z.enum(["shorts", "long"]).optional(),
      videoSummary: z.string().max(4000).optional(),
      verifiedProof: z.string().max(2000).optional(),
      targetViewer: z.string().max(400).optional(),
      openingLines: z.string().max(1500).optional(),
      anchor: z.string().max(300).optional(),
      bet: z.string().max(300).optional(),
      tension: z.string().max(300).optional(),
      videoJob: z.enum(["browse", "business", "search"]).optional(),
      channelStage: z.enum(["small", "growing", "established"]).optional(),
    },
    async (args) => {
      const session = await client.request<PackageSession>("GET", "/api/session");
      const updated = await client.request<PackageSession>("PUT", "/api/session", {
        ...session,
        metadata: { ...session.metadata, ...args },
      });
      return ok({ ok: true, metadata: updated.metadata });
    }
  );

  server.tool(
    "vibe_package_score",
    "Check the active title and image. The package score is incomplete until both are present.",
    {},
    async () => ok(await client.request("GET", "/api/score"))
  );

  server.tool(
    "vibe_package_get_feedback",
    "Read all circled/pinned thumbnail feedback annotations (with normalized [0..1] x/y coordinates), composite annotated PNG path, permanent packaging rules, and prioritized score fixes so the AI can apply revisions automatically.",
    {
      onlyOpen: z.boolean().optional().describe("If true, return only unresolved feedback notes."),
    },
    async (args) =>
      ok(await client.request("GET", `/api/feedback${args.onlyOpen ? "?open=true" : ""}`))
  );

  server.tool(
    "vibe_package_apply_revision",
    "Push an AI-revised title and/or newly generated thumbnail image straight into the live Vibe Package preview over SSE, log a versioned revision entry, and optionally mark addressed feedback IDs resolved.",
    {
      summary: z.string().min(1).max(400).describe("Short explanation of what changed in this revision."),
      title: z.string().min(1).max(160).optional(),
      ...imageOptions,
      filePath: z.string().optional().describe("Absolute path to the newly edited/generated thumbnail PNG."),
      thumbnailText: z.string().max(120).optional(),
      resolveFeedbackIds: z.array(z.string()).optional(),
      variantLabel: slotLetter.optional().describe("Older name for replaceSlot. A free slot letter places the revision there. Omit to use the first free slot."),
    },
    async (args) => change(await client.request("POST", "/api/apply-revision", args))
  );

  server.tool(
    "vibe_package_add_permanent_rule",
    "Save a permanent packaging rule for future titles and thumbnails.",
    {
      rule: z.string().min(5).max(500),
      category: z
        .enum(["subject", "text", "contrast", "clutter", "curiosity", "deadzone", "title_sync", "other"])
        .default("other"),
    },
    async (args) => {
      const session = await client.request<PackageSession>("GET", "/api/session");
      const entry = {
        id: `rule_${Date.now().toString(36)}`,
        date: new Date().toISOString().slice(0, 10),
        rule: args.rule,
        category: args.category,
      };
      const updated = await client.request<PackageSession>("PUT", "/api/session", {
        ...session,
        permanentRules: [entry, ...(session.permanentRules || [])],
      });
      return ok({ ok: true, rule: entry, totalRules: updated.permanentRules.length });
    }
  );
}

export function createMcpServer(baseUrl?: string) {
  const server = new McpServer({
    name: "vibe-package",
    version: "1.0.1",
  });
  registerTools(server, new VibePackageClient(baseUrl));
  return server;
}
