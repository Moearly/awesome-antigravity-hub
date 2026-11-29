# Antigravity 插件与扩展中文聚合中心（awesome-antigravity-hub）

一个面向 **Google Antigravity** 生态的**全形态、自动化追踪、带静态安全风险评级**的中文插件聚合仓库，统一覆盖原生 `plugin.json` / Sidecar、Standalone IDE 扩展（Open VSX）、CLI 工具以及 `SKILL.md` 技能库。

> 共收录 **20** 个仍可访问的项目，另有 **1** 个仓库已失效 · 数据源：[data/registry.json](./data/registry.json) · 公开站点：https://moearly.github.io/awesome-antigravity-hub/

---

## 安全评级图例

- 🟢 纯本地只读：无外部请求、不改 Antigravity 本体文件、不开启调试端口
- 🔵 低风险（含外网/命令）：包含常规外网 API 调用或执行受控本地 CLI 命令
- 🟡 中等注意（CDP/补丁）：需要开启本地 CDP 调试端口，或会修补客户端本地文件
- 🔴 高注意（非官方认证/代理）：涉及非官方认证或协议代理，可能随更新失效或触及风控，仅供学习研究

---

## 分类导航

- [上下文与配额监控面板](./categories/monitor-quota.md)（6 个）— 上下文占比、Token 统计、生成速度与多模型配额监控工具。
- [CLI 终端状态栏](./categories/cli-statusline.md)（1 个）— 面向 Antigravity CLI（agy）的终端状态行与辅助工具。
- [界面增强、滑条与汉化](./categories/workflow-ui-enhance.md)（3 个）— 思考强度滑条、客户端汉化与交互体验增强。
- [Agent Skills / 规则与钩子库](./categories/skills-rules-hooks.md)（4 个）— 开箱即用的 SKILL.md、AGENTS.md 与生命周期工作流集合。
- [开发工具与 MCP 集成](./categories/dev-tools-mcp.md)（1 个）— 代码评审、数据采集与外部工具生态插件。
- [插件目录与导航合集](./categories/aggregator-directory.md)（3 个）— 社区精选导航、教程指南与原生插件仓库目录。
- [底层 SDK 与实验性代理](./categories/sdk-proxy-experimental.md)（2 个）— 非官方 ConnectRPC SDK 与协议桥接工具（含风控提示，仅供研究）。

---

## 上下文与配额监控面板

上下文占比、Token 统计、生成速度与多模型配额监控工具。

| 项目 | 适配端 | 安全评级 | 风险标签 | 简介 |
| :--- | :--- | :--- | :--- | :--- |
| [agy-capsule](https://github.com/Lumidarin/agy-capsule)（★ 416） | 桌面 App / IDE 扩展 | 🟡 中等注意（CDP/补丁） | `开启 CDP` `更新检查` `本地命令` | 在输入框底栏与侧栏实时展示上下文构成、多模型配额、生成速度（TPS）、思考强度滑条与 Token 用量热力图。 |
| [antigravity-panel](https://github.com/n2ns/antigravity-panel)（★ 950） | IDE 扩展 | 🔵 低风险（含外网/命令） | `本地命令` | 面向 Antigravity IDE 的配额监控与缓存清理面板，支持预测 Gemini/Claude/GPT 配额耗尽时间与 Brain 缓存清理。 |
| [vscode-antigravity-cockpit](https://github.com/jlcodes99/vscode-antigravity-cockpit)（★ 4868） | IDE 扩展 | 🔵 低风险（含外网/命令） | `外网请求` | Antigravity Cockpit 驾驶舱扩展，提供 Webview 配额看板、QuickPick 视图、配额分组与多账号管理功能。 |
| [Quota: AI Usage Tracker](https://github.com/pinkpixel-dev/quota)（★ 39） | IDE 扩展 | 🔵 低风险（含外网/命令） | `外网请求` | 多平台 AI 用量追踪侧边栏扩展，统一展示 Antigravity、Claude Code、Codex、Copilot 的配额百分比与重置倒计时。 |
| [antigravity-usage-monitor](https://github.com/yuhuan-dev/antigravity-usage-monitor)（★ 721） | 桌面 App / IDE 扩展 | 🟢 纯本地只读 | `纯本地` | 实时监控 Antigravity Token 消耗、上下文窗口健康度、生成速度（TPS）及子 Agent 统计数据的监控插件。 |
| [agy-context-dashboard](https://github.com/wycocoyu/agy-context-dashboard)（★ 279） | 桌面 App | 🟢 纯本地只读 | `纯本地` | Antigravity 上下文与每日/每周 Token 活动热力图及按模型统计用量仪表盘。 |

---

## CLI 终端状态栏

面向 Antigravity CLI（agy）的终端状态行与辅助工具。

| 项目 | 适配端 | 安全评级 | 风险标签 | 简介 |
| :--- | :--- | :--- | :--- | :--- |
| [agy-capsule-cli](https://github.com/Lumidarin/agy-capsule-cli)（★ 3） | CLI | 🟢 纯本地只读 | `纯本地` | 面向 Antigravity CLI（agy）的可定制终端 statusline 工具，支持显示上下文占用、缓存状态与当前模型配额。 |

---

## 界面增强、滑条与汉化

思考强度滑条、客户端汉化与交互体验增强。

| 项目 | 适配端 | 安全评级 | 风险标签 | 简介 |
| :--- | :--- | :--- | :--- | :--- |
| [antigravity-Codex-Claude-effort-slider](https://github.com/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider)（★ 15） | 桌面 App | 🟡 中等注意（CDP/补丁） | `开启 CDP` | 为 Antigravity 模型切换器增加高颜值思考强度（Effort）滑条与星尘/点阵/液态流体动效。 |
| [Antigravity-Chinese-Localization](https://github.com/antigravity-cn-community/Antigravity-Chinese-Localization)（★ 3818） | 桌面 App | 🟡 中等注意（CDP/补丁） | `改宿主文件` | Antigravity 客户端中文本地化汉化补丁，翻译桌面端主界面与菜单文案（客户端更新后需随版本同步）。 |
| [antigravity2-cn](https://github.com/qqxpee/antigravity2-cn)（★ 3032） | 桌面 App | 🟡 中等注意（CDP/补丁） | `改宿主文件` | 面向 Antigravity 2.x 的社区中文汉化补丁方案，与 agy-capsule 实测兼容。 |

---

## Agent Skills / 规则与钩子库

开箱即用的 SKILL.md、AGENTS.md 与生命周期工作流集合。

| 项目 | 适配端 | 安全评级 | 风险标签 | 简介 |
| :--- | :--- | :--- | :--- | :--- |
| [superpowers](https://github.com/obra/superpowers)（★ 329472） | 桌面 App / IDE 扩展 / CLI | 🟢 纯本地只读 | `纯本地` | 高星可组合 Agent Skills 工作流框架，规范 AI 编码、调试、计划与验证前的技能检索与执行流程，原生兼容 Antigravity。 |
| [agentic-awesome-skills](https://github.com/sickn33/agentic-awesome-skills)（★ 50535） | 桌面 App / IDE 扩展 / CLI | 🟢 纯本地只读 | `纯本地` | 大规模可复用 Agent Skills 与 MCP 清单仓库（原 antigravity-awesome-skills），兼容 Antigravity / Claude Code / Cursor。 |
| [antigravity-awesome-skills](https://github.com/ar27111994/antigravity-awesome-skills)（★ 16） | 桌面 App / IDE 扩展 / CLI | 🟢 纯本地只读 | `纯本地` | 面向 Antigravity 的精选 SKILL.md 剧本合集，覆盖测试、调试与工程规范约束，支持快速安装。 |
| [antigravity-skills](https://github.com/rmyndharis/antigravity-skills)（★ 2141） | 桌面 App / IDE 扩展 / CLI | 🟢 纯本地只读 | `纯本地` | Antigravity Skill Vault：将多套成熟 Agent 架构与工作流迁移适配为原生 Antigravity 技能集合。 |

---

## 开发工具与 MCP 集成

代码评审、数据采集与外部工具生态插件。

| 项目 | 适配端 | 安全评级 | 风险标签 | 简介 |
| :--- | :--- | :--- | :--- | :--- |
| [Apify Antigravity Plugin](https://github.com/apify/apify-antigravity-plugin)（★ 0） | 桌面 App / CLI | 🔵 低风险（含外网/命令） | `外网请求` | 通过远程 MCP 将 Antigravity 连接到 Apify Store，在 Agent 对话中直接调用网页抓取与数据提取 Actor。 |

---

## 插件目录与导航合集

社区精选导航、教程指南与原生插件仓库目录。

| 项目 | 适配端 | 安全评级 | 风险标签 | 简介 |
| :--- | :--- | :--- | :--- | :--- |
| [Google_Antigravity_Plugins](https://github.com/smartworldarafath/Google_Antigravity_Plugins)（★ 12） | 桌面 App / CLI | 🟢 纯本地只读 | `纯本地` | 收录 50+ 原生规范化 Antigravity 插件的精选目录仓库，涵盖子 Agent、Skills、Hooks 与 MCP 集成。 |
| [awesome-antigravity](https://github.com/MichaelZelbel/awesome-antigravity)（★ 44） | 桌面 App / IDE 扩展 | 🟢 纯本地只读 | `纯本地` | 社区整理的新兴 Antigravity 精选列表，涵盖 IDE 扩展、自定义工作流与效率技巧。 |
| [awesome-Antigravity](https://github.com/ZhangYu-zjut/awesome-Antigravity)（★ 161） | 桌面 App / IDE 扩展 / CLI | 🟢 纯本地只读 | `纯本地` | 偏中文社区实践的 Antigravity 指南合集，整理配置优化、限流管理与工作流提效技巧。 |

---

## 底层 SDK 与实验性代理

非官方 ConnectRPC SDK 与协议桥接工具（含风控提示，仅供研究）。

| 项目 | 适配端 | 安全评级 | 风险标签 | 简介 |
| :--- | :--- | :--- | :--- | :--- |
| [antigravity-client](https://github.com/jkfujinami/antigravity-client)（★ 22） | CLI | 🔴 高注意（非官方认证/代理） | `非官方代理` | 非官方 TypeScript ConnectRPC SDK，演示不打开 IDE 时直接与本地 Language Server 通信（仅建议研究学习）。 |
| [Antigravity-Tools-LS](https://github.com/lbjlaq/Antigravity-Tools-LS)（★ 451） | CLI | 🔴 高注意（非官方认证/代理） | `非官方代理` `外网请求` | 围绕本地 Language Server 的非官方协议转码/本地代理桥接工具（存在随更新失效与账号风控风险，谨慎使用）。 |

---

## 失效条目

以下仓库在同步时无法访问，不计入上面的分类数量，也不显示 Star。

| 项目 | 标识 | 说明 |
| :--- | :--- | :--- |
| [CodeRabbit Antigravity Plugin](https://github.com/coderabbitai/antigravity-plugin) | `coderabbitai/antigravity-plugin` | GitHub 仓库不存在（404），不显示 Star |

---


## 自动化收录与安全审计机制

- **每日收集**：[scripts/daily.mjs](./scripts/daily.mjs) 同步 Star、Fork、最近推送、Release、近 30 天提交和 Open VSX 下载，把当天数字写入 [data/history/](./data/history)，并把 GitHub / Open VSX 新候选合并进 [data/inbox.json](./data/inbox.json)。候选不自动进入正式目录。接口失败时保留原数字，不把缺失写成 0。
- **审核命令**：[scripts/review.mjs](./scripts/review.mjs) 的 `list` / `reject` / `promote`。`promote` 只做浅克隆和静态扫描，不执行候选仓库里的代码。
- **静态安全扫描**：[scripts/audit.mjs](./scripts/audit.mjs) 在不执行第三方代码的前提下识别插件清单类型，并静态打标风险标签。
- **人工收录**：`promote` 写入 [data/registry.json](./data/registry.json) 后渲染本页和静态站。社区投稿走 [插件投稿模板](./.github/ISSUE_TEMPLATE/submit-plugin.yml)。维护者可在 Issue 评论 `/promote` 或 `/reject 原因`。
- **公开站点**：Actions 按正式目录生成总览、六张榜和详情页，发布到 GitHub Pages。未审核收件箱不进站点。周增量要有至少 7 天前的快照，否则页面写「窗口不足」。
