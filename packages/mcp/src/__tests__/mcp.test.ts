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

  const port = 45174;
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
    assert.ok(scoreData.report.totalScore >= 0 && scoreData.report.totalScore <= 100);

    const rev = await client.callTool({
      name: "vibe_package_apply_revision",
      arguments: {
        title: "I Tested 12 YouTube Thumbnails ($8,400 Proof in 14 Days)",
        summary: "Pulled verified $8,400 and 14-day proof from video summary into title.",
      },
    });
    const revData = JSON.parse((rev.content as Array<{ text: string }>)[0].text);
    assert.equal(revData.applied, true);
    assert.ok(revData.score >= 70);
  } finally {
    await client.close();
    httpServer.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
