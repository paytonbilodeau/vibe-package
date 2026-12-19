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
  const compact = await app.request("/api/session", {
    method: "PUT", headers: { "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ ...after, activeTitle: "Saved without echo" }),
  });
  assert.equal(compact.status, 204);
  assert.equal(await compact.text(), "");
  const persisted = await (await app.request("/api/session")).json() as Record<string,unknown>;
  assert.equal(persisted.activeTitle, "Saved without echo");
  assert.deepEqual(persisted.revisionHistory, after.revisionHistory);
  const add = (route: string) => app.request(route, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dataUrl: TINY_PNG, summary: "Cropped for phone" }),
  });
  for (let i = 0; i < 2; ++i) assert.equal((await add("/api/variants")).status, 201);
  const full = await (await app.request("/api/session")).json();
  assert.equal((await add("/api/variants")).status, 409);
  assert.equal((await add("/api/apply-revision")).status, 409);
  assert.deepEqual(await (await app.request("/api/session")).json(), full);

  // A revision that names a slot replaces it in place instead of dead-ending at four variants.
  const labels = (s: { variants: Array<{ label: string }> }) => s.variants.map((v) => v.label).sort().join("");
  const replaced = await app.request("/api/apply-revision", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dataUrl: TINY_PNG, summary: "Bigger face", variantLabel: "B" }),
  });
  assert.equal(replaced.status, 200);
  const afterReplace = await (await app.request("/api/session")).json();
  assert.equal(afterReplace.variants.length, 4);
  assert.equal(labels(afterReplace), "ABCD");
  // Removing a slot frees it for the next concept.
  const removed = await app.request("/api/variants/C", { method: "DELETE" });
  assert.equal(removed.status, 200);
  assert.equal((await removed.json()).removed.label, "C");
  assert.equal((await app.request("/api/variants/C", { method: "DELETE" })).status, 404);
  assert.equal((await add("/api/variants")).status, 201);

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

  // 8. DNS rebinding Host header blocked across GET and POST
  const rebindGet = await app.request("/api/session", {
    headers: { Host: "evil.attacker:4174" },
  });
  assert.equal(rebindGet.status, 403);
  const rebindRoot = await app.request("/", {
    headers: { Host: "evil.attacker:4174" },
  });
  assert.equal(rebindRoot.status, 403);
  const localHostOk = await app.request("/api/health", {
    headers: { Host: "127.0.0.1:4174" },
  });
  assert.equal(localHostOk.status, 200);

  // 9. Corrupted PNG with valid 8-byte PNG header is rejected AND leaves zero orphaned files
  const assetsDir = path.join(tmpDir, ".vibe-package", "assets");
  const corruptPng = `data:image/png;base64,${Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x01]).toString("base64")}`;
  const corruptVar = await app.request("/api/variants", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dataUrl: corruptPng }),
  });
  assert.equal(corruptVar.status, 400);
  const corruptRev = await app.request("/api/apply-revision", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dataUrl: corruptPng, summary: "Corrupt image test" }),
  });
  assert.equal(corruptRev.status, 400);
  assert.deepEqual(fs.readdirSync(assetsDir), []);

  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test("save browser thumbnails once and preserve variant IDs across title changes", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "package-test-"));
  try {
    const { app, store } = createApp({workspaceDir: dir});
    const session = { ...store.read(), variants: [
      { id:"a", label:"A", imageUrl:TINY_PNG }, { id:"b", label:"B", imageUrl:TINY_PNG },
    ] };
    const save = (data: unknown) => app.request("/api/session", {
      method:"PUT", headers:{"Content-Type":"application/json"}, body:JSON.stringify(data),
    });
    assert.equal((await save(session)).status, 200);
    const first = store.read();
    assert.match(first.variants[0].imageUrl, /^\/api\/assets\/browser_/);
    assert.equal(first.variants[0].imageUrl, first.variants[1].imageUrl);
    const image = await app.request(first.variants[0].imageUrl);
    assert.equal(Buffer.from(await image.arrayBuffer()).toString("base64"), TINY_PNG.split(",")[1]);
    for (const payload of [session,first]) {
      assert.equal((await save({...payload,activeTitle:"Another title"})).status, 200);
      assert.equal(store.read().activeTitle,"Another title");
      assert.deepEqual(store.read().variants,first.variants);
      assert.equal(fs.readdirSync(store.assetsDir).length,1);
    }
    assert.equal((await save({...session,variants:[{id:"a",imageUrl:"data:image/png;base64,QUJD"}]})).status,400);
    assert.deepEqual(store.read().variants,first.variants);
    const url = first.variants[0].imageUrl;
    assert.equal((await save({ ...first, variants: first.variants.slice(1) })).status, 200);
    assert.equal((await app.request(url)).status, 200);
    assert.equal((await save({ ...first, variants: [] })).status, 200);
    assert.equal((await app.request(url)).status, 404);
    assert.equal((await save(first)).status, 400);
    assert.deepEqual(store.read().variants, []);
    const badBatch = [session.variants[0], { id: "c", imageUrl: "data:image/png;base64,QUJD" }];
    assert.equal((await save({ ...session, variants: badBatch })).status, 400);
    assert.deepEqual(fs.readdirSync(store.assetsDir), []);

    assert.equal((await save(session)).status, 200);
    const imagePath = path.join(store.assetsDir, path.basename(url));
    fs.writeFileSync(imagePath, "manually changed");
    assert.equal((await save(session)).status, 400);
    assert.equal((await save({ ...first, variants: [] })).status, 200);
    assert.equal(fs.readFileSync(imagePath, "utf8"), "manually changed");
  } finally {
    fs.rmSync(dir,{recursive:true,force:true});
  }
});

test("unreadable sessions remain intact and asset links are not served", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "package-session-"));
  try {
    const { app, store } = createApp({ workspaceDir: dir });
    if (process.platform !== "win32") {
      fs.symlinkSync(store.sessionPath, path.join(store.assetsDir, "linked.png"));
      assert.equal((await app.request("/api/assets/linked.png")).status, 404);
    }
    for (const raw of ["{", "{}", JSON.stringify({ metadata: {} })]) {
      fs.writeFileSync(store.sessionPath, raw);
      assert.throws(() => store.read());
      assert.equal(fs.readFileSync(store.sessionPath, "utf8"), raw);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("slot replacement, measured pixels, view requests and scores survive a full board", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vp-images-"));
  try {
    const { app, store } = createApp({ workspaceDir: dir });
    const filePath = path.join(dir, "example.png");
    fs.writeFileSync(filePath, Buffer.from(TINY_PNG.split(",")[1], "base64"));
    const add = async (body: object, route = "/api/variants") => {
      const res = await app.request(route, { method: "POST", body: JSON.stringify(body) });
      assert.ok(res.ok, await res.clone().text());
      return await res.json() as { variant: { label: string; digest: string; fileSizeBytes: number } };
    };
    for (let i = 0; i < 4; i++) await add({ filePath });
    await app.request("/api/variants/B", { method: "DELETE" });
    const { variant } = await add({ filePath, openView: "compare" });
    assert.equal(variant.label, "B");
    assert.equal(variant.fileSizeBytes, fs.statSync(filePath).size);
    assert.match(variant.digest, /^[a-f0-9]{64}$/);
    assert.equal(store.read().viewRequest?.view, "compare");
    await add({ dataUrl: TINY_PNG, replaceSlot: "C" });
    const session = store.read();
    session.metadata = { ...session.metadata, bet: "Try again", anchor: "Plants", tension: "Little time" };
    store.write(session);
    await add({ filePath, title: "My Plants", summary: "Changed C", replaceSlot: "C", openView: "blind" }, "/api/apply-revision");
    assert.equal(store.read().variants.length, 4);
    assert.equal(store.read().viewRequest?.view, "blind");
    const report = await (await app.request("/api/score")).json() as { report: { totalScore: number } };
    const notes = await (await app.request("/api/feedback")).json() as { scoreSummary: { totalScore: number } };
    assert.equal(report.report.totalScore, notes.scoreSummary.totalScore);
    assert.equal(report.report.totalScore, store.read().revisionHistory[0].score);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("slot letters ignore case and never create a fifth or misspelled slot", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vp-slots-"));
  try {
    const { app, store } = createApp({ workspaceDir: dir });
    const post = (body: object, route = "/api/variants") =>
      app.request(route, { method: "POST", body: JSON.stringify({ dataUrl: TINY_PNG, summary: "New image", ...body }) });
    for (const label of ["a", "B", " c "]) assert.equal((await post({ label })).status, 201);
    const labels = () => store.read().variants.map(v => v.label).join("");
    assert.equal(labels(), "ABC");
    const before = store.read().variants.map(v => v.id);
    assert.equal((await post({ replaceSlot: "b" })).status, 201);
    assert.equal(labels(), "ABC");
    assert.notEqual(store.read().variants[1].id, before[1]);
    assert.equal((await post({ variantLabel: "c" }, "/api/apply-revision")).status, 200);
    assert.equal(labels(), "ABC");
    for (const route of ["/api/variants", "/api/apply-revision"]) {
      const empty = await post({ replaceSlot: "d" }, route);
      assert.equal(empty.status, 404);
      assert.match((await empty.json() as { error: string }).error, /Slot D is empty/);
      for (const bad of ["E", "AB", "Variant A", ""]) {
        assert.equal((await post({ replaceSlot: bad }, route)).status, 400);
      }
    }
    assert.equal((await post({ label: "e" })).status, 400);
    assert.equal(labels(), "ABC");
    assert.equal((await app.request("/api/variants/b", { method: "DELETE" })).status, 200);
    assert.equal(labels(), "AC");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("a view request opens once: page saves clear it, full-session echoes keep it", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vp-view-"));
  try {
    const { app, store } = createApp({ workspaceDir: dir });
    const send = (route: string, method: string, body: object) =>
      app.request(route, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    for (const openView of [undefined, "blind"]) {
      assert.equal((await send("/api/variants", "POST", { dataUrl: TINY_PNG, openView })).status, 201);
    }
    const request = store.read().viewRequest;
    assert.equal(request?.view, "blind");
    // An AI client that reads and writes the whole session keeps the pending request.
    assert.equal((await send("/api/session", "PUT", { ...store.read(), activeTitle: "Echo" })).status, 200);
    assert.deepEqual(store.read().viewRequest, request);
    // An old request id cannot be written back over a newer one.
    assert.equal((await send("/api/session", "PUT", { ...store.read(), viewRequest: { id: "old", view: "phone" } })).status, 200);
    assert.equal(store.read().viewRequest, undefined);
    assert.equal((await send("/api/variants", "POST", { dataUrl: TINY_PNG, openView: "compare" })).status, 201);
    // The page saves without the request once it has opened the view.
    const { viewRequest: _shown, ...page } = store.read();
    assert.equal((await send("/api/session", "PUT", { ...page, activeTitle: "Page edit" })).status, 200);
    assert.equal(store.read().viewRequest, undefined);
    assert.ok(!fs.readFileSync(store.sessionPath, "utf8").includes("viewRequest"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
