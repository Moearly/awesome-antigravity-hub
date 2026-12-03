# Awesome Antigravity Hub

English | [中文](README.zh.md)

A curated list of plugins, IDE extensions, CLI tools, and skill packs for Google Antigravity. Each row has a static risk label from a source scan. The scan does not run the plugin.

[![Reachable: 20](https://img.shields.io/badge/Reachable-20-0f6b4c?style=flat-square)](https://moearly.github.io/awesome-antigravity-hub/) [![Unavailable: 1](https://img.shields.io/badge/Unavailable-1-8b949e?style=flat-square)](https://moearly.github.io/awesome-antigravity-hub/) [![As of: 2026-12-03](https://img.shields.io/badge/As_of-2026--12--03-0969da?style=flat-square)](https://moearly.github.io/awesome-antigravity-hub/)

**20** reachable repositories, **1** unavailable. [Registry](./data/registry.json) · [Website](https://moearly.github.io/awesome-antigravity-hub/)

A listing is not an endorsement. High-risk rows are here so the label is visible.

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

- [vscode-antigravity-cockpit](https://github.com/jlcodes99/vscode-antigravity-cockpit) ![stars](https://img.shields.io/github/stars/jlcodes99/vscode-antigravity-cockpit?style=flat-square) ![forks](https://img.shields.io/github/forks/jlcodes99/vscode-antigravity-cockpit?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/jlcodes99/vscode-antigravity-cockpit?style=flat-square)

  ![risk: Low](https://img.shields.io/badge/risk-Low-0969da?style=flat-square) ![form: IDE](https://img.shields.io/badge/form-IDE-57606a?style=flat-square) ![category: Quota and context](https://img.shields.io/badge/category-Quota_and_context-0f6b4c?style=flat-square) Webview quota board, Quick Pick view, quota groups, and multi-account management.
- [antigravity-panel](https://github.com/n2ns/antigravity-panel) ![stars](https://img.shields.io/github/stars/n2ns/antigravity-panel?style=flat-square) ![forks](https://img.shields.io/github/forks/n2ns/antigravity-panel?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/n2ns/antigravity-panel?style=flat-square)

  ![risk: Low](https://img.shields.io/badge/risk-Low-0969da?style=flat-square) ![form: IDE](https://img.shields.io/badge/form-IDE-57606a?style=flat-square) ![category: Quota and context](https://img.shields.io/badge/category-Quota_and_context-0f6b4c?style=flat-square) Quota monitor and cache cleaner for the Antigravity IDE, including estimated exhaustion time and Brain cache cleanup.
- [antigravity-usage-monitor](https://github.com/yuhuan-dev/antigravity-usage-monitor) ![stars](https://img.shields.io/github/stars/yuhuan-dev/antigravity-usage-monitor?style=flat-square) ![forks](https://img.shields.io/github/forks/yuhuan-dev/antigravity-usage-monitor?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/yuhuan-dev/antigravity-usage-monitor?style=flat-square)

  ![risk: Local](https://img.shields.io/badge/risk-Local-2da44e?style=flat-square) ![form: Desktop, IDE](https://img.shields.io/badge/form-Desktop%2C_IDE-57606a?style=flat-square) ![category: Quota and context](https://img.shields.io/badge/category-Quota_and_context-0f6b4c?style=flat-square) Local monitor for token use, context-window health, tokens per second, and sub-agent counts.
- [agy-capsule](https://github.com/Lumidarin/agy-capsule) ![stars](https://img.shields.io/github/stars/Lumidarin/agy-capsule?style=flat-square) ![forks](https://img.shields.io/github/forks/Lumidarin/agy-capsule?style=flat-square) ![Open VSX: 577](https://img.shields.io/badge/Open_VSX-577-0969da?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/Lumidarin/agy-capsule?style=flat-square)

  ![risk: Medium](https://img.shields.io/badge/risk-Medium-d4a017?style=flat-square) ![form: Desktop, IDE](https://img.shields.io/badge/form-Desktop%2C_IDE-57606a?style=flat-square) ![category: Quota and context](https://img.shields.io/badge/category-Quota_and_context-0f6b4c?style=flat-square) Shows context composition, multi-model quota, tokens per second, an effort slider, and a token heatmap in the composer and sidebar.
- [agy-context-dashboard](https://github.com/wycocoyu/agy-context-dashboard) ![stars](https://img.shields.io/github/stars/wycocoyu/agy-context-dashboard?style=flat-square) ![forks](https://img.shields.io/github/forks/wycocoyu/agy-context-dashboard?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/wycocoyu/agy-context-dashboard?style=flat-square)

  ![risk: Local](https://img.shields.io/badge/risk-Local-2da44e?style=flat-square) ![form: Desktop](https://img.shields.io/badge/form-Desktop-57606a?style=flat-square) ![category: Quota and context](https://img.shields.io/badge/category-Quota_and_context-0f6b4c?style=flat-square) Context view plus daily and weekly token heatmaps, broken down by model.
- [Quota: AI Usage Tracker](https://github.com/pinkpixel-dev/quota) ![stars](https://img.shields.io/github/stars/pinkpixel-dev/quota?style=flat-square) ![forks](https://img.shields.io/github/forks/pinkpixel-dev/quota?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/pinkpixel-dev/quota?style=flat-square)

  ![risk: Low](https://img.shields.io/badge/risk-Low-0969da?style=flat-square) ![form: IDE](https://img.shields.io/badge/form-IDE-57606a?style=flat-square) ![category: Quota and context](https://img.shields.io/badge/category-Quota_and_context-0f6b4c?style=flat-square) Sidebar that shows quota percent and reset countdown for Antigravity, Claude Code, Codex, and Copilot.

<a id="cli-statusline"></a>

### CLI status line

Status line and helpers for the Antigravity CLI (agy).

- [agy-capsule-cli](https://github.com/Lumidarin/agy-capsule-cli) ![stars](https://img.shields.io/github/stars/Lumidarin/agy-capsule-cli?style=flat-square) ![forks](https://img.shields.io/github/forks/Lumidarin/agy-capsule-cli?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/Lumidarin/agy-capsule-cli?style=flat-square)

  ![risk: Local](https://img.shields.io/badge/risk-Local-2da44e?style=flat-square) ![form: CLI](https://img.shields.io/badge/form-CLI-57606a?style=flat-square) ![category: CLI status line](https://img.shields.io/badge/category-CLI_status_line-0f6b4c?style=flat-square) Status line for the Antigravity CLI (agy): context use, cache state, and the current model's quota.

<a id="workflow-ui-enhance"></a>

### Interface and localization

Effort controls, client localization, and interaction changes.

- [Antigravity-Chinese-Localization](https://github.com/antigravity-cn-community/Antigravity-Chinese-Localization) ![stars](https://img.shields.io/github/stars/antigravity-cn-community/Antigravity-Chinese-Localization?style=flat-square) ![forks](https://img.shields.io/github/forks/antigravity-cn-community/Antigravity-Chinese-Localization?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/antigravity-cn-community/Antigravity-Chinese-Localization?style=flat-square)

  ![risk: Medium](https://img.shields.io/badge/risk-Medium-d4a017?style=flat-square) ![form: Desktop](https://img.shields.io/badge/form-Desktop-57606a?style=flat-square) ![category: Interface and localization](https://img.shields.io/badge/category-Interface_and_localization-0f6b4c?style=flat-square) Community Chinese translation of the desktop client UI. Reapply after client updates.
- [antigravity2-cn](https://github.com/qqxpee/antigravity2-cn) ![stars](https://img.shields.io/github/stars/qqxpee/antigravity2-cn?style=flat-square) ![forks](https://img.shields.io/github/forks/qqxpee/antigravity2-cn?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/qqxpee/antigravity2-cn?style=flat-square)

  ![risk: Medium](https://img.shields.io/badge/risk-Medium-d4a017?style=flat-square) ![form: Desktop](https://img.shields.io/badge/form-Desktop-57606a?style=flat-square) ![category: Interface and localization](https://img.shields.io/badge/category-Interface_and_localization-0f6b4c?style=flat-square) Chinese localization for Antigravity 2.x.
- [antigravity-Codex-Claude-effort-slider](https://github.com/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider) ![stars](https://img.shields.io/github/stars/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider?style=flat-square) ![forks](https://img.shields.io/github/forks/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider?style=flat-square)

  ![risk: Medium](https://img.shields.io/badge/risk-Medium-d4a017?style=flat-square) ![form: Desktop](https://img.shields.io/badge/form-Desktop-57606a?style=flat-square) ![category: Interface and localization](https://img.shields.io/badge/category-Interface_and_localization-0f6b4c?style=flat-square) Adds an effort slider to the model switcher.

<a id="skills-rules-hooks"></a>

### Skills, rules, and hooks

SKILL.md packs, AGENTS.md rules, and lifecycle hooks.

- [superpowers](https://github.com/obra/superpowers) ![stars](https://img.shields.io/github/stars/obra/superpowers?style=flat-square) ![forks](https://img.shields.io/github/forks/obra/superpowers?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/obra/superpowers?style=flat-square)

  ![risk: Local](https://img.shields.io/badge/risk-Local-2da44e?style=flat-square) ![form: Desktop, IDE, CLI](https://img.shields.io/badge/form-Desktop%2C_IDE%2C_CLI-57606a?style=flat-square) ![category: Skills, rules, and hooks](https://img.shields.io/badge/category-Skills%2C_rules%2C_and_hooks-0f6b4c?style=flat-square) Composable agent-skills workflow for coding, debugging, planning, and verification. Works with Antigravity.
- [agentic-awesome-skills](https://github.com/sickn33/agentic-awesome-skills) ![stars](https://img.shields.io/github/stars/sickn33/agentic-awesome-skills?style=flat-square) ![forks](https://img.shields.io/github/forks/sickn33/agentic-awesome-skills?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/sickn33/agentic-awesome-skills?style=flat-square)

  ![risk: Local](https://img.shields.io/badge/risk-Local-2da44e?style=flat-square) ![form: Desktop, IDE, CLI](https://img.shields.io/badge/form-Desktop%2C_IDE%2C_CLI-57606a?style=flat-square) ![category: Skills, rules, and hooks](https://img.shields.io/badge/category-Skills%2C_rules%2C_and_hooks-0f6b4c?style=flat-square) Large reusable skills and MCP list (formerly antigravity-awesome-skills), also used with Claude Code and Cursor.
- [antigravity-skills](https://github.com/rmyndharis/antigravity-skills) ![stars](https://img.shields.io/github/stars/rmyndharis/antigravity-skills?style=flat-square) ![forks](https://img.shields.io/github/forks/rmyndharis/antigravity-skills?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/rmyndharis/antigravity-skills?style=flat-square)

  ![risk: Local](https://img.shields.io/badge/risk-Local-2da44e?style=flat-square) ![form: Desktop, IDE, CLI](https://img.shields.io/badge/form-Desktop%2C_IDE%2C_CLI-57606a?style=flat-square) ![category: Skills, rules, and hooks](https://img.shields.io/badge/category-Skills%2C_rules%2C_and_hooks-0f6b4c?style=flat-square) Skill vault that adapts existing agent workflows to Antigravity.
- [antigravity-awesome-skills](https://github.com/ar27111994/antigravity-awesome-skills) ![stars](https://img.shields.io/github/stars/ar27111994/antigravity-awesome-skills?style=flat-square) ![forks](https://img.shields.io/github/forks/ar27111994/antigravity-awesome-skills?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/ar27111994/antigravity-awesome-skills?style=flat-square)

  ![risk: Local](https://img.shields.io/badge/risk-Local-2da44e?style=flat-square) ![form: Desktop, IDE, CLI](https://img.shields.io/badge/form-Desktop%2C_IDE%2C_CLI-57606a?style=flat-square) ![category: Skills, rules, and hooks](https://img.shields.io/badge/category-Skills%2C_rules%2C_and_hooks-0f6b4c?style=flat-square) Selected SKILL.md playbooks for tests, debugging, and engineering constraints.

<a id="dev-tools-mcp"></a>

### Developer tools and MCP

Review, data collection, and external tool integrations.

- [Apify Antigravity Plugin](https://github.com/apify/apify-antigravity-plugin) ![stars](https://img.shields.io/github/stars/apify/apify-antigravity-plugin?style=flat-square) ![forks](https://img.shields.io/github/forks/apify/apify-antigravity-plugin?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/apify/apify-antigravity-plugin?style=flat-square)

  ![risk: Low](https://img.shields.io/badge/risk-Low-0969da?style=flat-square) ![form: Desktop, CLI](https://img.shields.io/badge/form-Desktop%2C_CLI-57606a?style=flat-square) ![category: Developer tools and MCP](https://img.shields.io/badge/category-Developer_tools_and_MCP-0f6b4c?style=flat-square) Connects Antigravity to the Apify Store over remote MCP so the agent can run Actors.

<a id="aggregator-directory"></a>

### Directories

Lists, guides, and indexes of other Antigravity projects.

- [awesome-Antigravity](https://github.com/ZhangYu-zjut/awesome-Antigravity) ![stars](https://img.shields.io/github/stars/ZhangYu-zjut/awesome-Antigravity?style=flat-square) ![forks](https://img.shields.io/github/forks/ZhangYu-zjut/awesome-Antigravity?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/ZhangYu-zjut/awesome-Antigravity?style=flat-square)

  ![risk: Local](https://img.shields.io/badge/risk-Local-2da44e?style=flat-square) ![form: Desktop, IDE, CLI](https://img.shields.io/badge/form-Desktop%2C_IDE%2C_CLI-57606a?style=flat-square) ![category: Directories](https://img.shields.io/badge/category-Directories-0f6b4c?style=flat-square) Chinese-community notes on configuration, rate limits, and workflows.
- [awesome-antigravity](https://github.com/MichaelZelbel/awesome-antigravity) ![stars](https://img.shields.io/github/stars/MichaelZelbel/awesome-antigravity?style=flat-square) ![forks](https://img.shields.io/github/forks/MichaelZelbel/awesome-antigravity?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/MichaelZelbel/awesome-antigravity?style=flat-square)

  ![risk: Local](https://img.shields.io/badge/risk-Local-2da44e?style=flat-square) ![form: Desktop, IDE](https://img.shields.io/badge/form-Desktop%2C_IDE-57606a?style=flat-square) ![category: Directories](https://img.shields.io/badge/category-Directories-0f6b4c?style=flat-square) Community list of extensions, workflows, and tips.
- [Google_Antigravity_Plugins](https://github.com/smartworldarafath/Google_Antigravity_Plugins) ![stars](https://img.shields.io/github/stars/smartworldarafath/Google_Antigravity_Plugins?style=flat-square) ![forks](https://img.shields.io/github/forks/smartworldarafath/Google_Antigravity_Plugins?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/smartworldarafath/Google_Antigravity_Plugins?style=flat-square)

  ![risk: Local](https://img.shields.io/badge/risk-Local-2da44e?style=flat-square) ![form: Desktop, CLI](https://img.shields.io/badge/form-Desktop%2C_CLI-57606a?style=flat-square) ![category: Directories](https://img.shields.io/badge/category-Directories-0f6b4c?style=flat-square) Directory of 50+ native Antigravity plugins: sub-agents, skills, hooks, and MCP.

<a id="sdk-proxy-experimental"></a>

### SDKs and protocol bridges

Unofficial SDKs and bridges to the local language server. Research use.

- [Antigravity-Tools-LS](https://github.com/lbjlaq/Antigravity-Tools-LS) ![stars](https://img.shields.io/github/stars/lbjlaq/Antigravity-Tools-LS?style=flat-square) ![forks](https://img.shields.io/github/forks/lbjlaq/Antigravity-Tools-LS?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/lbjlaq/Antigravity-Tools-LS?style=flat-square)

  ![risk: High](https://img.shields.io/badge/risk-High-cf222e?style=flat-square) ![form: CLI](https://img.shields.io/badge/form-CLI-57606a?style=flat-square) ![category: SDKs and protocol bridges](https://img.shields.io/badge/category-SDKs_and_protocol_bridges-0f6b4c?style=flat-square) Unofficial bridge around the local language server. May break on updates and can affect account risk. Use with care.
- [antigravity-client](https://github.com/jkfujinami/antigravity-client) ![stars](https://img.shields.io/github/stars/jkfujinami/antigravity-client?style=flat-square) ![forks](https://img.shields.io/github/forks/jkfujinami/antigravity-client?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/jkfujinami/antigravity-client?style=flat-square)

  ![risk: High](https://img.shields.io/badge/risk-High-cf222e?style=flat-square) ![form: CLI](https://img.shields.io/badge/form-CLI-57606a?style=flat-square) ![category: SDKs and protocol bridges](https://img.shields.io/badge/category-SDKs_and_protocol_bridges-0f6b4c?style=flat-square) Unofficial TypeScript ConnectRPC SDK that talks to the local language server without opening the IDE. Research only.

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
