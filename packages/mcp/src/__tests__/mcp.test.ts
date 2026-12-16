import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { serve } from "@hono/node-server";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createApp } from "@vibe-package/server";
import { createMcpServer } from "../tools.js";

test("MCP server exposes all 10 tools and drives live local server end-to-end", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "vibe-package-mcp-"));
  const { app } = createApp({ workspaceDir: tmpDir });

  const port = 4386;
  const httpServer = serve({ fetch: app.fetch, hostname: "127.0.0.1", port });
  const baseUrl = `http://127.0.0.1:${port}`;

  const mcpServer = createMcpServer(baseUrl);
  const client = new Client({ name: "vibe-package-test", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  await Promise.all([mcpServer.connect(serverTransport), client.connect(clientTransport)]);

  try {
    const listed = await client.listTools();
    assert.equal(listed.tools.length, 10, `expected 10 tools, got ${listed.tools.length}`);

    const health = await client.callTool({ name: "vibe_package_health", arguments: {} });
    const healthData = JSON.parse((health.content as Array<{ text: string }>)[0].text);
    assert.equal(healthData.ok, true);

    const ctx = await client.callTool({
      name: "vibe_package_set_video_context",
      arguments: {
        videoSummary: "I tested 12 AI thumbnails and tracked $8,400 in direct email revenue over 14 days.",
        verifiedProof: "$8,400 revenue, 12 thumbnail tests, 14 days",
        targetViewer: "YouTube business creators earning under $10K/mo",
        videoJob: "business",
      },
    });
    const ctxData = JSON.parse((ctx.content as Array<{ text: string }>)[0].text);
    assert.equal(ctxData.ok, true);
    assert.equal(ctxData.metadata.videoJob, "business");

    const score = await client.callTool({ name: "vibe_package_score", arguments: {} });
    const scoreData = JSON.parse((score.content as Array<{ text: string }>)[0].text);
    assert.equal(scoreData.report.totalScore, null);

    const rev = await client.callTool({
      name: "vibe_package_apply_revision",
      arguments: {
        title: "I Tested 12 YouTube Thumbnails ($8,400 Proof in 14 Days)",
        summary: "Pulled verified $8,400 and 14-day proof from video summary into title.",
      },
    });
    const revData = JSON.parse((rev.content as Array<{ text: string }>)[0].text);
    assert.equal(revData.applied, true);
    assert.equal(revData.score, null);
    assert.ok(revData.titleScore > 65);
    assert.equal(revData.session, undefined);
    const dataUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
    for (const [name, slot] of [["load_variant", { label: "a" }], ["apply_revision", { replaceSlot: " a" }]] as const) {
      const result = await client.callTool({ name: `vibe_package_${name}`, arguments: {
        dataUrl, ...slot, openView: "compare", summary: "New image",
      } });
      const data = JSON.parse((result.content as Array<{ text: string }>)[0].text);
      assert.equal(data.session, undefined);
      assert.equal(data.variant.telemetry.width, 1);
      assert.equal(data.variant.fileSizeBytes, Buffer.from(dataUrl.split(",")[1], "base64").length);
      assert.deepEqual(data.summary.slots, ["A"]);
    }
    const text = (result: unknown) => (result as { content: Array<{ text: string }> }).content[0].text;
    const empty = await client.callTool({ name: "vibe_package_load_variant", arguments: { dataUrl, replaceSlot: "b" } });
    assert.equal(empty.isError, true);
    assert.match(text(empty), /Slot B is empty/);
    const invalid = await client.callTool({ name: "vibe_package_load_variant", arguments: { dataUrl, label: "E" } })
      .catch((err: Error) => ({ isError: true, content: [{ text: err.message }] }));
    assert.equal(invalid.isError, true);
    assert.match(text(invalid), /A, B, C or D/);
  } finally {
    await client.close();
    httpServer.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
