# Awesome Antigravity Hub

[English](README.md) | 中文

Google Antigravity 的插件、IDE 扩展、CLI 工具和技能包清单。每一行都有静态风险标签，标签来自源码扫描，扫描不运行插件。

仍可访问 **20** 个仓库，失效 **1** 个。 [注册表](./data/registry.json) · [网站](https://moearly.github.io/awesome-antigravity-hub/zh/)

收录不是推荐。高风险条目留在这里，是为了让标签看得见。

Star 和周榜在网站上。本文件是目录，不是排行榜。

<a id="contents"></a>

## 目录

- [风险标签](#risk)
- [分类](#catalog)
  - [上下文与配额](#monitor-quota)
  - [CLI 状态栏](#cli-statusline)
  - [界面与汉化](#workflow-ui-enhance)
  - [Skills、规则与钩子](#skills-rules-hooks)
  - [开发工具与 MCP](#dev-tools-mcp)
  - [目录与导航](#aggregator-directory)
  - [SDK 与协议桥](#sdk-proxy-experimental)
- [失效条目](#unavailable)
- [如何收录](#how)
- [免责声明](#disclaimer)

<a id="risk"></a>

## 风险标签

标签是对仓库的静态阅读，不是渗透测试。

| 标签 | 含义 |
| :--- | :--- |
| 本地 | 没有外网请求，不改 Antigravity 安装文件，也不开调试端口。 |
| 低 | 常规外网请求，或执行本地命令。 |
| 中 | 开启 CDP 调试端口，或修改客户端安装文件。 |
| 高 | 非官方认证或协议代理。可能随更新失效，也可能影响账号。 |

<a id="catalog"></a>

## 分类

<a id="monitor-quota"></a>

### 上下文与配额

上下文占比、Token 数量、生成速度和配额监控。

- [vscode-antigravity-cockpit](https://github.com/jlcodes99/vscode-antigravity-cockpit) — Antigravity Cockpit 驾驶舱扩展，提供 Webview 配额看板、QuickPick 视图、配额分组与多账号管理功能。 `低 · IDE`
- [antigravity-panel](https://github.com/n2ns/antigravity-panel) — 面向 Antigravity IDE 的配额监控与缓存清理面板，支持预测 Gemini/Claude/GPT 配额耗尽时间与 Brain 缓存清理。 `低 · IDE`
- [antigravity-usage-monitor](https://github.com/yuhuan-dev/antigravity-usage-monitor) — 实时监控 Antigravity Token 消耗、上下文窗口健康度、生成速度（TPS）及子 Agent 统计数据的监控插件。 `本地 · 桌面, IDE`
- [agy-capsule](https://github.com/Lumidarin/agy-capsule) — 在输入框底栏与侧栏实时展示上下文构成、多模型配额、生成速度（TPS）、思考强度滑条与 Token 用量热力图。 `中 · 桌面, IDE`
- [agy-context-dashboard](https://github.com/wycocoyu/agy-context-dashboard) — Antigravity 上下文与每日/每周 Token 活动热力图及按模型统计用量仪表盘。 `本地 · 桌面`
- [Quota: AI Usage Tracker](https://github.com/pinkpixel-dev/quota) — 多平台 AI 用量追踪侧边栏扩展，统一展示 Antigravity、Claude Code、Codex、Copilot 的配额百分比与重置倒计时。 `低 · IDE`

<a id="cli-statusline"></a>

### CLI 状态栏

Antigravity CLI（agy）的状态行和辅助工具。

- [agy-capsule-cli](https://github.com/Lumidarin/agy-capsule-cli) — 面向 Antigravity CLI（agy）的可定制终端 statusline 工具，支持显示上下文占用、缓存状态与当前模型配额。 `本地 · CLI`

<a id="workflow-ui-enhance"></a>

### 界面与汉化

思考强度、客户端汉化和交互改动。

- [Antigravity-Chinese-Localization](https://github.com/antigravity-cn-community/Antigravity-Chinese-Localization) — Antigravity 客户端中文本地化汉化补丁，翻译桌面端主界面与菜单文案（客户端更新后需随版本同步）。 `中 · 桌面`
- [antigravity2-cn](https://github.com/qqxpee/antigravity2-cn) — 面向 Antigravity 2.x 的社区中文汉化补丁方案，与 agy-capsule 实测兼容。 `中 · 桌面`
- [antigravity-Codex-Claude-effort-slider](https://github.com/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider) — 为 Antigravity 模型切换器增加高颜值思考强度（Effort）滑条与星尘/点阵/液态流体动效。 `中 · 桌面`

<a id="skills-rules-hooks"></a>

### Skills、规则与钩子

SKILL.md、AGENTS.md 和生命周期钩子。

- [superpowers](https://github.com/obra/superpowers) — 高星可组合 Agent Skills 工作流框架，规范 AI 编码、调试、计划与验证前的技能检索与执行流程，原生兼容 Antigravity。 `本地 · 桌面, IDE, CLI`
- [agentic-awesome-skills](https://github.com/sickn33/agentic-awesome-skills) — 大规模可复用 Agent Skills 与 MCP 清单仓库（原 antigravity-awesome-skills），兼容 Antigravity / Claude Code / Cursor。 `本地 · 桌面, IDE, CLI`
- [antigravity-skills](https://github.com/rmyndharis/antigravity-skills) — Antigravity Skill Vault：将多套成熟 Agent 架构与工作流迁移适配为原生 Antigravity 技能集合。 `本地 · 桌面, IDE, CLI`
- [antigravity-awesome-skills](https://github.com/ar27111994/antigravity-awesome-skills) — 面向 Antigravity 的精选 SKILL.md 剧本合集，覆盖测试、调试与工程规范约束，支持快速安装。 `本地 · 桌面, IDE, CLI`

<a id="dev-tools-mcp"></a>

### 开发工具与 MCP

代码评审、数据采集和外部工具集成。

- [Apify Antigravity Plugin](https://github.com/apify/apify-antigravity-plugin) — 通过远程 MCP 将 Antigravity 连接到 Apify Store，在 Agent 对话中直接调用网页抓取与数据提取 Actor。 `低 · 桌面, CLI`

<a id="aggregator-directory"></a>

### 目录与导航

其他 Antigravity 项目的清单、指南和索引。

- [awesome-Antigravity](https://github.com/ZhangYu-zjut/awesome-Antigravity) — 偏中文社区实践的 Antigravity 指南合集，整理配置优化、限流管理与工作流提效技巧。 `本地 · 桌面, IDE, CLI`
- [awesome-antigravity](https://github.com/MichaelZelbel/awesome-antigravity) — 社区整理的新兴 Antigravity 精选列表，涵盖 IDE 扩展、自定义工作流与效率技巧。 `本地 · 桌面, IDE`
- [Google_Antigravity_Plugins](https://github.com/smartworldarafath/Google_Antigravity_Plugins) — 收录 50+ 原生规范化 Antigravity 插件的精选目录仓库，涵盖子 Agent、Skills、Hooks 与 MCP 集成。 `本地 · 桌面, CLI`

<a id="sdk-proxy-experimental"></a>

### SDK 与协议桥

非官方 SDK，以及连接本地 Language Server 的桥。仅供研究。

- [Antigravity-Tools-LS](https://github.com/lbjlaq/Antigravity-Tools-LS) — 围绕本地 Language Server 的非官方协议转码/本地代理桥接工具（存在随更新失效与账号风控风险，谨慎使用）。 `高 · CLI`
- [antigravity-client](https://github.com/jkfujinami/antigravity-client) — 非官方 TypeScript ConnectRPC SDK，演示不打开 IDE 时直接与本地 Language Server 通信（仅建议研究学习）。 `高 · CLI`

<a id="unavailable"></a>

## 失效条目

这些仓库在同步时没有响应。它们不计入上面的数量，也不显示 Star。

- [CodeRabbit Antigravity Plugin](https://github.com/coderabbitai/antigravity-plugin) — `coderabbitai/antigravity-plugin`. GitHub 返回 404。

<a id="how"></a>

## 如何收录

GitHub 搜索和 Open VSX 的候选合并进 [`data/inbox.json`](./data/inbox.json)。维护者执行 `promote` 之后才会进入本清单。`promote` 只浅克隆并扫描文件，不运行其中的代码。`reject` 写入 [`data/blocklist.json`](./data/blocklist.json)。

用[投稿表单](./.github/ISSUE_TEMPLATE/submit-plugin.yml)开 Issue。仓库所有者或协作者可以评论 `/promote` 或 `/reject 原因`。其他人的评论不会改目录。

GitHub Actions 会刷新 Star、Fork、最新 Release、近 30 天提交和 Open VSX 下载量，并按天写入 [`data/history/`](./data/history)。请求失败时保留原数字，不把缺失写成 0。周增量至少需要一份 7 天前的快照。在那之前，网站写明窗口不足。

<a id="disclaimer"></a>

## 免责声明

各仓库由其作者维护。出现在这里只说明它符合上面的收录规则。安装会在你的机器上运行第三方代码。
