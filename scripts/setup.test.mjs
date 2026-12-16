import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { parse } from "smol-toml";
import { parse as jsonc } from "jsonc-parser";

const cli = path.resolve("packages/server/dist/cli.js");
function sandbox(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "vp-home-"));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const env = { ...process.env, HOME: home, USERPROFILE: home, APPDATA: home };
  const run = (...args) => {
    const result = spawnSync(process.execPath, [cli, ...args], { env, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  return { home, env, run };
}

test("core skill by default, optional extra skills and dry run", t => {
  const { run, home, env } = sandbox(t);
  run("install-skills", "--dry-run");
  assert.deepEqual(fs.readdirSync(home), []);
  run("install-skills");
  const dir = path.join(home, ".agents/skills");
  assert.deepEqual(fs.readdirSync(dir), ["vibe-package"]);
  for (const args of [["--dry-run", "all"], ["all", "--dry-run"]]) {
    const preview = run("install-skills", ...args);
    assert.equal(preview.match(/would create/g)?.length, 3, preview);
    assert.match(preview, /vibe-package-radar/);
  }
  assert.deepEqual(fs.readdirSync(dir), ["vibe-package"]);
  run("install-skills", "all");
  assert.equal(fs.readdirSync(dir).length, 4);
  const named = spawnSync(process.execPath, [cli, "install-skills", "--target", "all"], { env, cwd: home, encoding: "utf8" });
  assert.equal(named.status, 0, named.stderr);
  assert.deepEqual(fs.readdirSync(path.join(home, "all")), ["vibe-package"]);
  const other = path.join(home, "custom");
  run("install-skills", "--target", other);
  assert.ok(fs.existsSync(path.join(other, "vibe-package/SKILL.md")));
});

test("client configs retain unrelated settings, original backups and absolute launcher paths", t => {
  const { home, run, env } = sandbox(t);
  const preview = run("setup-mcp", "--dry-run");
  assert.match(preview, /MCP: Open User Configuration/);
  assert.deepEqual(fs.readdirSync(home), []);
  for (const id of ["claude-code", "claude-desktop", "cursor", "windsurf", "antigravity", "vscode", "codex", "grok-build"]) {
    const toml = id === "codex" || id === "grok-build";
    const file = path.join(home, id + (toml ? ".toml" : ".json"));
    const source = toml ? '# keep\n[preferences]\ntheme = "dark"\n' : '{\n  // keep\n  "theme": "dark",\n}';
    fs.writeFileSync(file, source);
    const flags = ["setup-mcp", "--client", id, "--config", file];
    run(...flags, "--dry-run");
    assert.equal(fs.readFileSync(file, "utf8"), source);
    run(...flags);
    const first = fs.readFileSync(file, "utf8");
    assert.match(first, /keep/);
    const map = toml ? parse(first).mcp_servers : jsonc(first)[id === "vscode" ? "servers" : "mcpServers"];
    const entry = map["vibe-package"];
    assert.ok(path.isAbsolute(entry.command));
    assert.ok(entry.args.every(arg => path.isAbsolute(arg)));
    assert.ok(entry.args.some(arg => arg.endsWith("stdio.js")));
    run(...flags);
    assert.equal(fs.readFileSync(file, "utf8"), first);
    assert.equal(fs.readFileSync(file + ".vibe-package.bak", "utf8"), source);
    assert.ok(!fs.existsSync(file + ".vibe-package.bak.1"));
    if (id === "codex") {
      const proc = spawnSync(entry.command, entry.args, { env: { ...env, PATH: "" }, encoding: "utf8", timeout: 5000,
        input: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize",
          params: { protocolVersion: "2025-06-18", clientInfo: { name: "local", version: "1" }, capabilities: {} } }) + "\n" });
      assert.equal(proc.status, 0, proc.stderr);
      assert.match(proc.stdout, /vibe-package/);
    }
  }
});

test("setup only creates a missing config for the selected client and rejects broken input", t => {
  const { home, run, env } = sandbox(t);
  run("setup-mcp", "--client", "codex");
  assert.deepEqual(fs.readdirSync(home), [".codex"]);
  const file = path.join(home, ".codex/config.toml");
  const broken = 'invalid = "unfinished';
  fs.writeFileSync(file, broken);
  const result = spawnSync(process.execPath, [cli, "setup-mcp", "--client", "codex"], { env });
  assert.notEqual(result.status, 0);
  assert.equal(fs.readFileSync(file, "utf8"), broken);
});
