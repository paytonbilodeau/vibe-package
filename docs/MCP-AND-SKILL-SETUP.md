# Use Vibe Package with your AI

## Try it in a tab

Open [the page](https://claude.ai/artifact/98WuK2yd9jo1yGYh1XohER) or [the offline file](../artifacts/vibe-package/index.html). Use **Try Sample** or **Choose images**. Open **Score → Video context → Copy AI Context Prompt** to request a summary from your AI. Choose **Paste AI brief** to bring it back. In **Feedback**, draw on the image, choose **Add note**, then **Copy brief**. Save the review before reloading.

## Connect the local Studio

Install Node 20.9 or later. From the repo folder, run the following commands. Substitute your client for `codex` and use `--target` if your AI looks for skills elsewhere.

```bash
npm install
npm run build
node packages/server/dist/cli.js setup-mcp --client codex --dry-run
node packages/server/dist/cli.js install-skills --dry-run
```

Check the proposed paths. With permission, repeat the last two commands without `--dry-run`. Restart the client, run `npm start` and check `vibe_package_health`. Leave Studio running during MCP work. Its default URL is `http://127.0.0.1:4174`. Set `VIBE_PACKAGE_URL` in the client environment if you choose another port. The MCP process and Studio must see the same local files.

`install-skills` installs only `vibe-package` into `~/.agents/skills`. Use `install-skills --target ~/.claude/skills` for Claude Code. Use `install-skills all` to add audit, ideate and radar. For a client that cannot read skill folders, attach [the instructions](../skills/vibe-package/SKILL.md) to the chat.

## Client paths

Without `--client`, setup checks all listed paths and updates existing files only. Selecting one client can create its missing config. Review the dry run first. For a custom profile, specify both `--client` and `--config <path>`. Keep the repo in place. On macOS and Linux an absolute shell launcher checks stable Node links and the installation used for setup. Windows uses the installer link when present. Rerun setup if you move the repo or change Node managers.

| Client | Config or manual step |
| --- | --- |
| [claude-code](https://code.claude.com/docs/en/mcp) | `~/.claude.json` |
| [claude-desktop](https://modelcontextprotocol.io/docs/develop/connect-local-servers) | `Claude/claude_desktop_config.json` under macOS Application Support, Windows `%APPDATA%` or Linux `~/.config` |
| [codex](https://developers.openai.com/codex/mcp/) | `~/.codex/config.toml` |
| [cursor](https://docs.grok.com/build/agents-window/mcp) | `~/.cursor/mcp.json` |
| [windsurf](https://docs.devin.ai/windsurf/plugins/cascade/mcp) | `~/.codeium/windsurf/mcp_config.json` |
| [vscode](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) | Existing default profile `Code/User/mcp.json`. Run **MCP: Open User Configuration** to locate another profile and pass `--config`. This uses the editor's `servers` map. |
| [antigravity](https://antigravity.google/docs/mcp) | `~/.gemini/config/mcp_config.json` |
| [grok-build](https://docs.grok.com/build/features/mcp-servers) | Terminal UI uses `~/.grok/config.toml`. For the Agents Window use the Cursor entry above. |

Setup keeps numbered backup files beside changed files. If a config cannot be edited safely, use the printed entry in the client's own settings. For [OpenCode](https://opencode.ai/docs/mcp-servers/) and other manual clients, add a local stdio server named `vibe-package`. Use the absolute command and arguments printed by `setup-mcp --client cursor --dry-run`. If your client takes a single command array, put the command first followed by each argument in order.

## Generate and compare

```bash
node packages/server/dist/cli.js compare one.png two.jpg
node packages/server/dist/cli.js score --title "How I Built a Greenhouse in 3 Days" --image one.png --stage growing
```

`compare` uses free slots and opens **A/B Compare**. It starts Studio if necessary. Use `--no-open` for a headless session, `--workspace <folder>` for a separate board or `--port <number>` for another server. For a vertical image, `score` detects Shorts automatically. Use `--format shorts` or `--format long` to override it. Without an image, `totalScore` is `null`. The separate `titleScore` rates only the wording.

| MCP tool | Use |
| --- | --- |
| `vibe_package_health` | Confirm the workspace and available slots. |
| `vibe_package_get_session` | Read the full session when necessary. |
| `vibe_package_load_variant` | Supply an absolute `filePath` or image `dataUrl`. Give the final image `openView` of `compare`, `blind`, `phone` or `shorts`. |
| `vibe_package_remove_variant` | Remove a slot by ID or label, including its notes. The image file stays on disk. |
| `vibe_package_update_title` | Set the shared title. |
| `vibe_package_set_video_context` | Set the summary, evidence, audience, opening or `format`. |
| `vibe_package_score` | Request the active package checks. |
| `vibe_package_get_feedback` | Use `onlyOpen` for unresolved notes and match `variantId`. |
| `vibe_package_apply_revision` | Send a `summary`, a revised title or image, and only the IDs of notes addressed. Accepts the same image sources and views as loading. |
| `vibe_package_add_permanent_rule` | Save a reusable rule with the creator's agreement. |

Slots are `A`, `B`, `C` and `D`, in either case. Both image tools accept `replaceSlot` to replace the image in a filled slot. An empty slot returns an error, so use `label` on `vibe_package_load_variant` to choose a free slot. The revision tool also accepts the older `variantLabel`. Replacing a slot keeps its notes attached for verification. A mutation returns the changed object and a summary. Ask for the full session only when you need it.
