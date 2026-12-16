#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { serve } from "@hono/node-server";
import { scorePackage } from "@vibe-package/shared";
import { inspectImage } from "./image.js";
import { createApp } from "./app.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../..");
const defaultArtifactHtml = path.join(repoRoot, "artifacts/vibe-package/index.html");

function parseArg(args: string[], flag: string, fallback?: string): string | undefined {
  const idx = args.indexOf(flag);
  if (idx >= 0 && args[idx + 1]) return args[idx + 1];
  return fallback;
}

function openBrowser(url: string) {
  const cmd = process.platform === "darwin" ? "open" : process.platform === "win32" ? "explorer.exe" : "xdg-open";
  execFile(cmd, [url], () => {
    // non-fatal
  });
}

function printHelp() {
  console.log(`Vibe Package CLI v1.0.1

Usage:
  vibe-package serve [--port 4174] [--workspace <dir>] [--no-open]
  vibe-package compare <images...> [--port 4174] [--workspace <dir>] [--no-open]
  vibe-package score --title "<title>" [--thumb-text "<words>"] [--job browse|business|search] [--stage small|growing|established] [--image <file>] [--format shorts|long]
  vibe-package setup-mcp [--dry-run]

Docs: https://github.com/paytonbilodeau/vibe-package`);
}

function setupMcpConfigs(dryRun: boolean) {
  const mcpEntry = path.join(repoRoot, "packages/mcp/dist/stdio.js");
  const serverEntry = {
    command: "node",
    args: [mcpEntry],
    env: { VIBE_PACKAGE_URL: "http://127.0.0.1:4174" },
  };
  const home = os.homedir();
  const candidates = [
    { name: "Claude Desktop", file: path.join(home, "Library/Application Support/Claude/claude_desktop_config.json"), key: "mcpServers" },
    { name: "Claude Code", file: path.join(home, ".claude.json"), key: "mcpServers" },
    { name: "Cursor", file: path.join(home, ".cursor/mcp.json"), key: "mcpServers" },
  ];
  for (const target of candidates) {
    if (!fs.existsSync(target.file)) {
      console.log(`- ${target.name}: skipped (${target.file} not found)`);
      continue;
    }
    if (dryRun) {
      console.log(`- ${target.name}: would register "vibe-package" in ${target.file}`);
      continue;
    }
    const raw = fs.readFileSync(target.file, "utf8");
    const backup = `${target.file}.vibe-package.bak`;
    fs.writeFileSync(backup, raw, "utf8");
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const map = (parsed[target.key] && typeof parsed[target.key] === "object"
      ? (parsed[target.key] as Record<string, unknown>)
      : {}) as Record<string, unknown>;
    map["vibe-package"] = serverEntry;
    parsed[target.key] = map;
    fs.writeFileSync(target.file, JSON.stringify(parsed, null, 2) + "\n", "utf8");
    console.log(`- ${target.name}: configured "vibe-package" (backup: ${backup})`);
  }
}

const args = process.argv.slice(2);
const cmd = args[0] || "serve";

if (cmd === "--help" || cmd === "-h" || cmd === "help") {
  printHelp();
  process.exit(0);
}

if (cmd === "score") {
  const title = parseArg(args, "--title") || "";
  const thumbText = parseArg(args, "--thumb-text") || "";
  const job = (parseArg(args, "--job", "browse") || "browse") as "browse" | "business" | "search";
  const stage = (parseArg(args, "--stage", "growing") || "growing") as "small" | "growing" | "established";
  const image = parseArg(args, "--image");
  const format = parseArg(args, "--format") as "long" | "shorts" | undefined;
  const telemetry = image ? (await inspectImage(image)).telemetry : null;
  const report = scorePackage({ title, format, telemetry, thumbnailText: thumbText, videoJob: job, channelStage: stage });
  console.log(JSON.stringify(report, null, 2));
  process.exit(0);
}

if (cmd === "setup-mcp") {
  setupMcpConfigs(args.includes("--dry-run"));
  process.exit(0);
}

if (cmd === "compare") {
  const files = args.slice(1).filter((arg, i) => !arg.startsWith("--") && !["--port", "--workspace"].includes(args[i]));
  const port = Number(parseArg(args, "--port", process.env.VIBE_PACKAGE_PORT || "4174"));
  const url = `http://127.0.0.1:${port}`;
  const workspaceDir = path.resolve(parseArg(args, "--workspace", process.cwd()) || process.cwd());
  let server: ReturnType<typeof serve> | undefined;
  try {
    if (!files.length || files.length > 4) throw new Error("Choose one to four images.");
    for (const file of files) await inspectImage(file);
    let response;
    try {
      response = await fetch(url + "/api/health", { signal: AbortSignal.timeout(3000), redirect: "error" });
    } catch (err) {
      if ((err as { cause?: { code?: string } }).cause?.code !== "ECONNREFUSED") throw err;
      const { app } = createApp({ workspaceDir, artifactHtmlPath: defaultArtifactHtml });
      server = serve({ fetch: app.fetch, hostname: "127.0.0.1", port });
      await new Promise<void>((resolve, reject) => server!.once("listening", resolve).once("error", reject));
      response = await fetch(url + "/api/health");
    }
    const health = await response.json();
    if (health.service !== "vibe-package" || (args.includes("--workspace") && health.workspaceDir !== workspaceDir)) {
      throw new Error("A different service or workspace is open. Choose another --port.");
    }
    if (health.variants + files.length > 4) throw new Error("There are not enough free slots. Remove an image in Studio.");
    for (const [i, file] of files.entries()) {
      const saved = await fetch(url + "/api/variants", {
        method: "POST", headers: { "Content-Type": "application/json" }, redirect: "error",
        body: JSON.stringify({ filePath: path.resolve(file), openView: i === files.length - 1 ? "compare" : undefined }),
      });
      if (!saved.ok) throw new Error((await saved.json()).error);
    }
    console.log(`Comparison ready at ${url}${server ? ". Press Ctrl+C to stop Studio." : ""}`);
    if (!args.includes("--no-open")) openBrowser(url);
  } catch (err) {
    server?.close();
    console.error(err instanceof Error ? err.message : "Could not compare these images.");
    process.exitCode = 1;
  }
} else if (cmd === "serve") {
  const port = Number(parseArg(args, "--port", process.env.VIBE_PACKAGE_PORT || "4174"));
  const workspaceDir = path.resolve(parseArg(args, "--workspace", process.cwd()) || process.cwd());
  const noOpen = args.includes("--no-open");
  const { app } = createApp({ workspaceDir, artifactHtmlPath: defaultArtifactHtml });
  serve({ fetch: app.fetch, hostname: "127.0.0.1", port }, () => {
    const url = `http://127.0.0.1:${port}`;
    console.log(`Vibe Package Studio live at ${url} (workspace: ${workspaceDir})`);
    if (!noOpen) openBrowser(url);
  });
} else {
  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exit(1);
}
