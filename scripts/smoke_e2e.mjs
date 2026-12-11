#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { serve } from "@hono/node-server";
import { createApp } from "../packages/server/dist/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const artifactHtmlPath = path.join(repoRoot, "artifacts/vibe-package/index.html");

const TINY_PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

async function main() {
  assert.ok(fs.existsSync(artifactHtmlPath), "Built artifacts/vibe-package/index.html must exist");
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "vibe-package-e2e-"));
  const { app } = createApp({ workspaceDir: tmpDir, artifactHtmlPath });

  const port = 45274;
  const server = serve({ fetch: app.fetch, hostname: "127.0.0.1", port });
  const base = `http://127.0.0.1:${port}`;

  try {
    // 1. HTML root serves built zero-CDN studio
    const rootRes = await fetch(`${base}/`);
    assert.equal(rootRes.status, 200);
    const html = await rootRes.text();
    assert.ok(html.includes("Vibe Package"), "Root HTML should contain Vibe Package title");

    // 2. Health endpoint
    const health = await (await fetch(`${base}/api/health`)).json();
    assert.equal(health.ok, true);

    // 3. Load variant + verify PNG asset serving
    const loadRes = await fetch(`${base}/api/variants`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label: "A", name: "E2E Concept", dataUrl: TINY_PNG, thumbnailText: "14 MIN" }),
    });
    assert.equal(loadRes.status, 201);
    const loaded = await loadRes.json();
    const imgRes = await fetch(`${base}${loaded.variant.imageUrl}`);
    assert.equal(imgRes.status, 200);
    assert.equal(imgRes.headers.get("content-type"), "image/png");

    // 4. Score endpoint
    const score = await (await fetch(`${base}/api/score`)).json();
    assert.ok(score.report.totalScore >= 0 && score.report.totalScore <= 100);

    // 5. Revision auto-apply endpoint
    const rev = await (
      await fetch(`${base}/api/apply-revision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "I Replaced 4 Paid Apps With 1 Free AI Workflow (14 Min Proof)",
          dataUrl: TINY_PNG,
          summary: "E2E auto-apply verification",
        }),
      })
    ).json();
    assert.equal(rev.applied, true);
    assert.equal(rev.revision.version, 1);

    console.log(`E2E smoke passed: live server (${base}), artifact HTML (${html.length} chars), score=${rev.score}/100.`);
  } finally {
    server.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error("E2E smoke FAILED:", err);
  process.exit(1);
});
