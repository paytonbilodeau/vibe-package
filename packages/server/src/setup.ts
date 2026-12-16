import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { applyEdits, modify, parse, type ParseError } from "jsonc-parser";
import { parse as parseToml } from "smol-toml";

const name = "vibe-package";
const home = os.homedir();
const appData = process.platform === "darwin" ? path.join(home, "Library/Application Support")
  : process.platform === "win32" ? process.env.APPDATA || path.join(home, "AppData/Roaming") : path.join(home, ".config");
const clients = {
  "claude-code": path.join(home, ".claude.json"),
  "claude-desktop": path.join(appData, "Claude/claude_desktop_config.json"),
  codex: path.join(home, ".codex/config.toml"),
  cursor: path.join(home, ".cursor/mcp.json"),
  windsurf: path.join(home, ".codeium/windsurf/mcp_config.json"),
  vscode: path.join(appData, "Code/User/mcp.json"),
  antigravity: path.join(home, ".gemini/config/mcp_config.json"),
  "grok-build": path.join(home, ".grok/config.toml"),
};
type Entry = { command: string; args: string[] };

export function launcher(root: string): Entry {
  const entry = path.join(root, "packages/mcp/dist/stdio.js");
  if (process.platform === "win32") {
    // Prefer the stable installer link over the current version manager directory.
    const node = path.join(process.env.ProgramFiles || "C:\\Program Files", "nodejs/node.exe");
    return { command: fs.existsSync(node) ? node : process.execPath, args: [entry] };
  }
  return { command: "/bin/sh", args: [path.join(root, "scripts/launch-mcp.sh"), entry, process.execPath] };
}

function editJson(raw: string, key: string, entry: Entry) {
  const errors: ParseError[] = [];
  const data = parse(raw, errors, { allowTrailingComma: true });
  const object = (v: unknown) => !!v && typeof v === "object" && !Array.isArray(v);
  if (errors.length || !object(data) || (key in data && !object(data[key]))) throw new Error("Invalid JSON config.");
  const current = data[key]?.[name];
  if (current && !object(current)) throw new Error("Invalid server entry.");
  if (current?.command === entry.command && JSON.stringify(current.args) === JSON.stringify(entry.args)) return raw;
  if (current?.url || current?.serverUrl) throw new Error("A remote server already uses this name.");
  const changes = modify(raw, [key, name], { ...current, ...entry }, { formattingOptions: { insertSpaces: true, tabSize: 2 } });
  const updated = applyEdits(raw, changes);
  if (parse(updated, errors, { allowTrailingComma: true })?.[key]?.[name]?.command !== entry.command || errors.length)
    throw new Error("Could not verify the MCP entry.");
  return updated;
}

function editToml(raw: string, entry: Entry) {
  const read = (text: string) => (parseToml(text).mcp_servers as Record<string, Entry> | undefined)?.[name];
  const current = read(raw);
  const block = `[mcp_servers.vibe-package]\ncommand = ${JSON.stringify(entry.command)}\nargs = ${JSON.stringify(entry.args)}\n`;
  if (current && current.command === entry.command && JSON.stringify(current.args) === JSON.stringify(entry.args)) return raw;
  let next = raw + (raw ? "\n" : "") + block;
  if (current) {
    // Keep unrelated tables, comments and custom options byte for byte.
    const header = /^\s*\[mcp_servers\.vibe-package\][ \t]*(?:#.*)?$/m.exec(raw);
    if (!header || !current.command) throw new Error("Use the manual entry for this TOML layout.");
    const end = header.index + header[0].length;
    const tail = raw.slice(end);
    const boundary = tail.search(/^[ \t]*\[/m);
    const body = boundary < 0 ? tail : tail.slice(0, boundary);
    const changed = body.replace(/^[ \t]*command\s*=.*$/m, () => `command = ${JSON.stringify(entry.command)}`)
      .replace(/^[ \t]*args\s*=\s*\[.*\][ \t]*(?:#.*)?$/m, () => `args = ${JSON.stringify(entry.args)}`);
    next = raw.slice(0, end) + changed + tail.slice(body.length);
  }
  const checked = read(next);
  if (checked?.command !== entry.command || JSON.stringify(checked.args) !== JSON.stringify(entry.args))
    throw new Error("Use the manual entry for this TOML layout.");
  return next;
}

function save(file: string, raw: string | undefined, next: string, dry: boolean) {
  if (raw === next) return "already installed";
  if (dry) return raw === undefined ? "would create" : "would update";
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (raw !== undefined) {
    let backup = file + ".vibe-package.bak";
    for (let i = 1; fs.existsSync(backup); i++) backup = `${file}.vibe-package.bak.${i}`;
    fs.writeFileSync(backup, raw, { mode: 0o600, flag: "wx" });
    console.log("Backup", backup);
  }
  const temp = `${file}.vibe-package-${process.pid}.tmp`;
  fs.writeFileSync(temp, next, { mode: 0o600, flag: "wx" });
  if ((fs.existsSync(file) ? fs.readFileSync(file, "utf8") : undefined) !== raw) throw new Error("Config changed. Run setup again.");
  fs.renameSync(temp, file);
  return "installed";
}

export function setupMcp(root: string, dry: boolean, client?: string, config?: string) {
  const entry = launcher(root);
  const selected = client === "grok" ? "grok-build" : client;
  if (selected && !Object.hasOwn(clients, selected)) throw new Error(`Choose --client ${Object.keys(clients).join("|")}.`);
  if (config && !selected) throw new Error("Choose one --client for --config.");
  if (!dry && !fs.existsSync(path.join(root, "packages/mcp/dist/stdio.js"))) throw new Error("Run npm run build first.");
  for (const [id, defaultFile] of Object.entries(clients)) {
    if (selected && id !== selected) continue;
    const file = config ? path.resolve(config) : defaultFile;
    const toml = id === "codex" || id === "grok-build";
    const key = id === "vscode" ? "servers" : "mcpServers";
    const manual = () => console.log(toml ? editToml("", entry) : JSON.stringify({ [key]: { [name]: entry } }, null, 2));
    if (!fs.existsSync(file) && !config && (!selected || id === "vscode")) {
      console.log(id, id === "vscode" ? "Run MCP: Open User Configuration. Use --client vscode --config <path> or add this entry:"
        : `No config. Use setup-mcp --client ${id} to create ${file} or add this entry:`);
      manual();
      continue;
    }
    try {
      if (fs.existsSync(file) && !fs.lstatSync(file).isFile()) throw new Error("Choose a regular config file.");
      const raw = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : undefined;
      const next = toml ? editToml(raw ?? "", entry) : editJson(raw ?? "{}", key, entry);
      console.log(id, save(file, raw, next, dry), file);
    } catch {
      console.error(id, "Could not update this config. Check the file and add the entry manually.", file);
      manual();
      process.exitCode = 1;
    }
  }
}

export function installSkills(root: string, dry: boolean, all: boolean, target = path.join(home, ".agents/skills")) {
  const names = all ? [name, "vibe-package-audit", "vibe-package-ideate", "vibe-package-radar"] : [name];
  for (const skill of names) {
    const source = path.join(root, "skills", skill, "SKILL.md");
    const file = path.resolve(target, skill, "SKILL.md");
    const raw = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : undefined;
    console.log(save(file, raw, fs.readFileSync(source, "utf8"), dry), file);
  }
}
