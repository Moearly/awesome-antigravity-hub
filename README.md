# Awesome Antigravity Hub

English | [中文](README.zh.md)

A curated list of plugins, IDE extensions, CLI tools, and skill packs for Google Antigravity. Each row has a static risk label from a source scan. The scan does not run the plugin.

**20** reachable repositories, **1** unavailable. [Registry](./data/registry.json) · [Website](https://moearly.github.io/awesome-antigravity-hub/)

A listing is not an endorsement. High-risk rows are here so the label is visible.

Star counts and the weekly boards are on the website. This file is the catalog, not the leaderboard.

<a id="contents"></a>

## Contents

- [Risk labels](#risk)
- [Catalog](#catalog)
  - [Quota and context](#monitor-quota)
  - [CLI status line](#cli-statusline)
  - [Interface and localization](#workflow-ui-enhance)
  - [Skills, rules, and hooks](#skills-rules-hooks)
  - [Developer tools and MCP](#dev-tools-mcp)
  - [Directories](#aggregator-directory)
  - [SDKs and protocol bridges](#sdk-proxy-experimental)
- [Unavailable](#unavailable)
- [How an entry is added](#how)
- [Disclaimer](#disclaimer)

<a id="risk"></a>

## Risk labels

The label is a static reading of the repository. It is not a penetration test.

| Label | Meaning |
| :--- | :--- |
| Local | No outbound requests, no edits to the Antigravity install, and no debug port. |
| Low | Ordinary network calls or local commands. |
| Medium | Opens a CDP debug port, or patches files in the client install. |
| High | Unofficial authentication or a protocol proxy. It can break on updates and may affect the account. |

<a id="catalog"></a>

## Catalog

<a id="monitor-quota"></a>

### Quota and context

Context share, token counts, generation speed, and quota monitors.

- [vscode-antigravity-cockpit](https://github.com/jlcodes99/vscode-antigravity-cockpit) — Webview quota board, Quick Pick view, quota groups, and multi-account management. `Low · IDE`
- [antigravity-panel](https://github.com/n2ns/antigravity-panel) — Quota monitor and cache cleaner for the Antigravity IDE, including estimated exhaustion time and Brain cache cleanup. `Low · IDE`
- [antigravity-usage-monitor](https://github.com/yuhuan-dev/antigravity-usage-monitor) — Local monitor for token use, context-window health, tokens per second, and sub-agent counts. `Local · Desktop, IDE`
- [agy-capsule](https://github.com/Lumidarin/agy-capsule) — Shows context composition, multi-model quota, tokens per second, an effort slider, and a token heatmap in the composer and sidebar. `Medium · Desktop, IDE`
- [agy-context-dashboard](https://github.com/wycocoyu/agy-context-dashboard) — Context view plus daily and weekly token heatmaps, broken down by model. `Local · Desktop`
- [Quota: AI Usage Tracker](https://github.com/pinkpixel-dev/quota) — Sidebar that shows quota percent and reset countdown for Antigravity, Claude Code, Codex, and Copilot. `Low · IDE`

<a id="cli-statusline"></a>

### CLI status line

Status line and helpers for the Antigravity CLI (agy).

- [agy-capsule-cli](https://github.com/Lumidarin/agy-capsule-cli) — Status line for the Antigravity CLI (agy): context use, cache state, and the current model's quota. `Local · CLI`

<a id="workflow-ui-enhance"></a>

### Interface and localization

Effort controls, client localization, and interaction changes.

- [Antigravity-Chinese-Localization](https://github.com/antigravity-cn-community/Antigravity-Chinese-Localization) — Community Chinese translation of the desktop client UI. Reapply after client updates. `Medium · Desktop`
- [antigravity2-cn](https://github.com/qqxpee/antigravity2-cn) — Chinese localization for Antigravity 2.x. `Medium · Desktop`
- [antigravity-Codex-Claude-effort-slider](https://github.com/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider) — Adds an effort slider to the model switcher. `Medium · Desktop`

<a id="skills-rules-hooks"></a>

### Skills, rules, and hooks

SKILL.md packs, AGENTS.md rules, and lifecycle hooks.

- [superpowers](https://github.com/obra/superpowers) — Composable agent-skills workflow for coding, debugging, planning, and verification. Works with Antigravity. `Local · Desktop, IDE, CLI`
- [agentic-awesome-skills](https://github.com/sickn33/agentic-awesome-skills) — Large reusable skills and MCP list (formerly antigravity-awesome-skills), also used with Claude Code and Cursor. `Local · Desktop, IDE, CLI`
- [antigravity-skills](https://github.com/rmyndharis/antigravity-skills) — Skill vault that adapts existing agent workflows to Antigravity. `Local · Desktop, IDE, CLI`
- [antigravity-awesome-skills](https://github.com/ar27111994/antigravity-awesome-skills) — Selected SKILL.md playbooks for tests, debugging, and engineering constraints. `Local · Desktop, IDE, CLI`

<a id="dev-tools-mcp"></a>

### Developer tools and MCP

Review, data collection, and external tool integrations.

- [Apify Antigravity Plugin](https://github.com/apify/apify-antigravity-plugin) — Connects Antigravity to the Apify Store over remote MCP so the agent can run Actors. `Low · Desktop, CLI`

<a id="aggregator-directory"></a>

### Directories

Lists, guides, and indexes of other Antigravity projects.

- [awesome-Antigravity](https://github.com/ZhangYu-zjut/awesome-Antigravity) — Chinese-community notes on configuration, rate limits, and workflows. `Local · Desktop, IDE, CLI`
- [awesome-antigravity](https://github.com/MichaelZelbel/awesome-antigravity) — Community list of extensions, workflows, and tips. `Local · Desktop, IDE`
- [Google_Antigravity_Plugins](https://github.com/smartworldarafath/Google_Antigravity_Plugins) — Directory of 50+ native Antigravity plugins: sub-agents, skills, hooks, and MCP. `Local · Desktop, CLI`

<a id="sdk-proxy-experimental"></a>

### SDKs and protocol bridges

Unofficial SDKs and bridges to the local language server. Research use.

- [Antigravity-Tools-LS](https://github.com/lbjlaq/Antigravity-Tools-LS) — Unofficial bridge around the local language server. May break on updates and can affect account risk. Use with care. `High · CLI`
- [antigravity-client](https://github.com/jkfujinami/antigravity-client) — Unofficial TypeScript ConnectRPC SDK that talks to the local language server without opening the IDE. Research only. `High · CLI`

<a id="unavailable"></a>

## Unavailable

These repositories did not respond during sync. They are not counted above and have no star figure.

- [CodeRabbit Antigravity Plugin](https://github.com/coderabbitai/antigravity-plugin) — `coderabbitai/antigravity-plugin`. GitHub returned 404.

<a id="how"></a>

## How an entry is added

Candidates from GitHub search and Open VSX are merged into [`data/inbox.json`](./data/inbox.json). They are not listed until a maintainer runs `promote`, which shallow-clones the repository and scans files only. `reject` writes [`data/blocklist.json`](./data/blocklist.json).

Open an issue with the [submission form](./.github/ISSUE_TEMPLATE/submit-plugin.yml). A repository owner or collaborator can comment `/promote` or `/reject reason`. Other comments do not change the catalog.

GitHub Actions refreshes stars, forks, the latest release, commits from the last 30 days, and Open VSX download counts, and writes one file per day under [`data/history/`](./data/history). A failed request keeps the previous number; a missing value is not stored as zero. Weekly change needs a snapshot at least seven days older. Until that file exists, the site says the window is not enough.

<a id="disclaimer"></a>

## Disclaimer

Each repository is maintained by its own authors. Being listed means it matched the rules above. Installing it runs third-party code on your machine.
