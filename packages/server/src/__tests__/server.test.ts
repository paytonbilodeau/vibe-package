import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApp } from "../app.js";

// Valid 1x1 transparent PNG data URL
const TINY_PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

test("server health, session, variant load, feedback, and AI revision loop", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "vibe-package-srv-"));
  const { app } = createApp({ workspaceDir: tmpDir });

  // Health
  const healthRes = await app.request("/api/health");
  assert.equal(healthRes.status, 200);
  const health = (await healthRes.json()) as { ok: boolean; service: string };
  assert.equal(health.ok, true);
  assert.equal(health.service, "vibe-package");

  // Add variant via data URL
  const varRes = await app.request("/api/variants", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      label: "A",
      name: "Concept A",
      dataUrl: TINY_PNG,
      thumbnailText: "ZERO CODE",
    }),
  });
  assert.equal(varRes.status, 201);
  const varJson = (await varRes.json()) as { variant: { id: string; imageUrl: string } };
  assert.ok(varJson.variant.id);

  // Asset route returns PNG bytes
  const assetRes = await app.request(varJson.variant.imageUrl);
  assert.equal(assetRes.status, 200);
  assert.equal(assetRes.headers.get("content-type"), "image/png");

  // Save annotated PNG
  const annRes = await app.request("/api/annotated", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dataUrl: TINY_PNG }),
  });
  assert.equal(annRes.status, 200);

  // Score endpoint
  const scoreRes = await app.request("/api/score");
  assert.equal(scoreRes.status, 200);
  const scoreJson = (await scoreRes.json()) as { report: { totalScore: number } };
  assert.ok(scoreJson.report.totalScore >= 0 && scoreJson.report.totalScore <= 100);

  // Apply AI revision
  const revRes = await app.request("/api/apply-revision", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: "How I Cut 6 Hours of Editing to 15 Minutes (Without Expensive Tools)",
      dataUrl: TINY_PNG,
      thumbnailText: "15 MINUTES",
      summary: "Tightened BENS Easy+Big title and cleared bottom-right timestamp zone.",
    }),
  });
  assert.equal(revRes.status, 200);
  const revJson = (await revRes.json()) as { applied: boolean; revision: { version: number } };
  assert.equal(revJson.applied, true);
  assert.equal(revJson.revision.version, 1);

  fs.rmSync(tmpDir, { recursive: true, force: true });
});
