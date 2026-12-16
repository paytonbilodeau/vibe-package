# Vibe Package: MCP Server, Skills & Multi-AI Setup

**Vibe Package** works with any AI subscription you already pay for (**Claude Code, Claude Desktop, Claude Web Artifacts, Codex, Antigravity, Cursor, OpenCode, or Grok Build**) with zero extra API keys.

## Option 1: Zero-Install Claude Artifact / Offline HTML
- Open the published **Vibe Package** Claude Artifact (or double-click `artifacts/vibe-package/index.html` offline in any browser).
- Click **Try Sample** or drag/paste (`Cmd+V`) up to 4 thumbnails.
- In Tab 2 (**Score**), click **Copy AI Context Prompt**, paste it into any AI chat with your script/outline, and paste the returned JSON back into **Import AI Brief**.
- Circle visual issues in Tab 3 (**Feedback**) and click **Copy Auto-Apply Prompt** to hand the exact coordinates, score weaknesses, and truth boundaries to your AI.

## Option 2: Local Live-Sync Studio + 9-Tool MCP Server (Zero Copy-Paste)
Run locally on `http://127.0.0.1:4174` so your coding/creative AI can load thumbnails, read circled feedback + annotated PNGs, and push `v2` revisions straight into your live preview over SSE:

```bash
git clone https://github.com/paytonbilodeau/vibe-package.git
cd vibe-package
npm install && npm run build
npm start
```

### Register the MCP Server Automatically
Preview what will be updated first:
```bash
node packages/server/dist/cli.js setup-mcp --dry-run
```
Apply (automatically backs up existing config files before editing):
```bash
node packages/server/dist/cli.js setup-mcp
```

Or add manually to any MCP client config:
```json
{
  "mcpServers": {
    "vibe-package": {
      "command": "node",
      "args": ["/path/to/vibe-package/packages/mcp/dist/stdio.js"],
      "env": {
        "VIBE_PACKAGE_URL": "http://127.0.0.1:4174"
      }
    }
  }
}
```

### Included MCP Tools (9)
| Tool | Purpose |
| --- | --- |
| `vibe_package_health` | Verify local studio server health and open feedback count |
| `vibe_package_get_session` | Read active title, up to 4 variants, video context, feedback, and history |
| `vibe_package_load_variant` | Load any local PNG/JPG/WebP thumbnail straight into the live YouTube preview |
| `vibe_package_update_title` | Update the live YouTube title and optionally save to Title Candidates |
| `vibe_package_set_video_context` | Populate Video Summary, Verified Proof, Target Viewer, Anchor/Bet/Tension, and Opening 15s |
| `vibe_package_score` | Run the deterministic 100-point BENS+IS + Multi-Expert Score Calculator |
| `vibe_package_get_feedback` | Read all circled `[x, y]` feedback notes, annotated PNG path, permanent rules, and score fixes |
| `vibe_package_apply_revision` | Push an AI-revised title and/or new thumbnail `v2` live into the preview and resolve notes; pass `variantLabel` to replace that slot |
| `vibe_package_remove_variant` | Free a slot (by id or label A-D) when all four are in use |
| `vibe_package_add_permanent_rule` | Save a permanent Bike Method packaging rule for future uploads |

### Install the 4 Portable Cross-AI Skills
Copy `skills/vibe-package*` into your agent's skills directory (`.claude/skills/`, `.agents/skills/`, or Cursor rules):
- `skills/vibe-package/SKILL.md`: Main interactive studio, artifact launcher, and auto-apply revision loop.
- `skills/vibe-package-audit/SKILL.md`: Deep 100-point multi-expert packaging critique.
- `skills/vibe-package-ideate/SKILL.md`: Package-first title & 3-concept thumbnail ideation forge.
- `skills/vibe-package-radar/SKILL.md`: Weekly packaging research radar refresh.
