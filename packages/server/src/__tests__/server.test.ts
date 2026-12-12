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

  // Asset route returns PNG bytes with hardened headers
  const assetRes = await app.request(varJson.variant.imageUrl);
  assert.equal(assetRes.status, 200);
  assert.equal(assetRes.headers.get("content-type"), "image/png");
  assert.equal(assetRes.headers.get("x-content-type-options"), "nosniff");
  assert.match(assetRes.headers.get("content-security-policy") || "", /sandbox/);

  // Save annotated PNG
  const annRes = await app.request("/api/annotated", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dataUrl: TINY_PNG, summary: "Cropped for phone" }),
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
  const current = await (await app.request("/api/session")).json() as Record<string, unknown>;
  const autosave = await app.request("/api/session", {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...current, activeTitle: "Updated", revisionHistory: [], annotatedPngPath: "wrong" }),
  });
  assert.equal(autosave.status, 200);
  const after = await autosave.json() as Record<string, unknown>;
  assert.deepEqual(after.revisionHistory, current.revisionHistory);
  assert.equal(after.annotatedPngPath, current.annotatedPngPath);
  assert.equal(after.activeTitle, "Updated");
  const add = (route: string) => app.request(route, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dataUrl: TINY_PNG, summary: "Cropped for phone" }),
  });
  for (let i = 0; i < 2; ++i) assert.equal((await add("/api/variants")).status, 201);
  const full = await (await app.request("/api/session")).json();
  assert.equal((await add("/api/variants")).status, 409);
  assert.equal((await add("/api/apply-revision")).status, 409);
  assert.deepEqual(await (await app.request("/api/session")).json(), full);

  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test("security hardening: blocks cross-site CSRF, invalid magic bytes, malformed JSON, and path traversal", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "vibe-package-sec-"));
  const { app } = createApp({ workspaceDir: tmpDir });

  // 1. Cross-site Origin on POST must be blocked (403)
  const csrfOrigin = await app.request("/api/title", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "https://evil.example" },
    body: JSON.stringify({ title: "Hijacked Title" }),
  });
  assert.equal(csrfOrigin.status, 403);

  // 2. Cross-site Sec-Fetch-Site must be blocked (403)
  const csrfFetchSite = await app.request("/api/title", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Sec-Fetch-Site": "cross-site" },
    body: JSON.stringify({ title: "Hijacked Title" }),
  });
  assert.equal(csrfFetchSite.status, 403);

  // 3. Localhost Origin is allowed
  const localOk = await app.request("/api/title", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "http://127.0.0.1:4174" },
    body: JSON.stringify({ title: "Valid Localhost Title" }),
  });
  assert.equal(localOk.status, 200);

  // 4. Malformed JSON returns 400 (not 500)
  const badJson = await app.request("/api/title", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{not valid json",
  });
  assert.equal(badJson.status, 400);

  // 5. Disguised HTML inside data:image/png rejected by magic-byte validation (400)
  const fakePng = `data:image/png;base64,${Buffer.from("<script>alert(1)</script>").toString("base64")}`;
  const badMagic = await app.request("/api/variants", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dataUrl: fakePng }),
  });
  assert.equal(badMagic.status, 400);

  // 6. Missing local file returns 400 (not 500)
  const missingFile = await app.request("/api/variants", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filePath: path.join(tmpDir, "does-not-exist.png") }),
  });
  assert.equal(missingFile.status, 400);

  // 7. Path traversal on /api/assets blocked
  const traversal = await app.request("/api/assets/..%2Fsession.json");
  assert.equal(traversal.status, 404);

  fs.rmSync(tmpDir, { recursive: true, force: true });
});
