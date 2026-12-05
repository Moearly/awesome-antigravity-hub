# Awesome Antigravity Hub

[English](README.md) | 中文

Google Antigravity 的插件、IDE 扩展、CLI 工具和技能包清单。每一行都有静态风险标签，标签来自源码扫描，扫描不运行插件。

[![可访问: 20](https://img.shields.io/badge/%E5%8F%AF%E8%AE%BF%E9%97%AE-20-0f6b4c?style=flat-square)](https://moearly.github.io/awesome-antigravity-hub/zh/) [![失效: 1](https://img.shields.io/badge/%E5%A4%B1%E6%95%88-1-8b949e?style=flat-square)](https://moearly.github.io/awesome-antigravity-hub/zh/) [![数据日期: 2026-12-05](https://img.shields.io/badge/%E6%95%B0%E6%8D%AE%E6%97%A5%E6%9C%9F-2026--12--05-0969da?style=flat-square)](https://moearly.github.io/awesome-antigravity-hub/zh/)

仍可访问 **20** 个仓库，失效 **1** 个。 [注册表](./data/registry.json) · [网站](https://moearly.github.io/awesome-antigravity-hub/zh/)

收录不是推荐。高风险条目留在这里，是为了让标签看得见。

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

- [vscode-antigravity-cockpit](https://github.com/jlcodes99/vscode-antigravity-cockpit) ![stars](https://img.shields.io/github/stars/jlcodes99/vscode-antigravity-cockpit?style=flat-square) ![forks](https://img.shields.io/github/forks/jlcodes99/vscode-antigravity-cockpit?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/jlcodes99/vscode-antigravity-cockpit?style=flat-square)

  ![风险: 低](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E4%BD%8E-0969da?style=flat-square) ![形态: IDE](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-IDE-57606a?style=flat-square) ![分类: 上下文与配额](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-%E4%B8%8A%E4%B8%8B%E6%96%87%E4%B8%8E%E9%85%8D%E9%A2%9D-0f6b4c?style=flat-square) Antigravity Cockpit 驾驶舱扩展，提供 Webview 配额看板、QuickPick 视图、配额分组与多账号管理功能。
- [antigravity-usage-monitor](https://github.com/yuhuan-dev/antigravity-usage-monitor) ![stars](https://img.shields.io/github/stars/yuhuan-dev/antigravity-usage-monitor?style=flat-square) ![forks](https://img.shields.io/github/forks/yuhuan-dev/antigravity-usage-monitor?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/yuhuan-dev/antigravity-usage-monitor?style=flat-square)

  ![风险: 本地](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E6%9C%AC%E5%9C%B0-2da44e?style=flat-square) ![形态: 桌面, IDE](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-%E6%A1%8C%E9%9D%A2%2C_IDE-57606a?style=flat-square) ![分类: 上下文与配额](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-%E4%B8%8A%E4%B8%8B%E6%96%87%E4%B8%8E%E9%85%8D%E9%A2%9D-0f6b4c?style=flat-square) 实时监控 Antigravity Token 消耗、上下文窗口健康度、生成速度（TPS）及子 Agent 统计数据的监控插件。
- [antigravity-panel](https://github.com/n2ns/antigravity-panel) ![stars](https://img.shields.io/github/stars/n2ns/antigravity-panel?style=flat-square) ![forks](https://img.shields.io/github/forks/n2ns/antigravity-panel?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/n2ns/antigravity-panel?style=flat-square)

  ![风险: 低](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E4%BD%8E-0969da?style=flat-square) ![形态: IDE](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-IDE-57606a?style=flat-square) ![分类: 上下文与配额](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-%E4%B8%8A%E4%B8%8B%E6%96%87%E4%B8%8E%E9%85%8D%E9%A2%9D-0f6b4c?style=flat-square) 面向 Antigravity IDE 的配额监控与缓存清理面板，支持预测 Gemini/Claude/GPT 配额耗尽时间与 Brain 缓存清理。
- [agy-capsule](https://github.com/Lumidarin/agy-capsule) ![stars](https://img.shields.io/github/stars/Lumidarin/agy-capsule?style=flat-square) ![forks](https://img.shields.io/github/forks/Lumidarin/agy-capsule?style=flat-square) ![Open VSX: 617](https://img.shields.io/badge/Open_VSX-617-0969da?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/Lumidarin/agy-capsule?style=flat-square)

  ![风险: 中](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E4%B8%AD-d4a017?style=flat-square) ![形态: 桌面, IDE](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-%E6%A1%8C%E9%9D%A2%2C_IDE-57606a?style=flat-square) ![分类: 上下文与配额](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-%E4%B8%8A%E4%B8%8B%E6%96%87%E4%B8%8E%E9%85%8D%E9%A2%9D-0f6b4c?style=flat-square) 在输入框底栏与侧栏实时展示上下文构成、多模型配额、生成速度（TPS）、思考强度滑条与 Token 用量热力图。
- [agy-context-dashboard](https://github.com/wycocoyu/agy-context-dashboard) ![stars](https://img.shields.io/github/stars/wycocoyu/agy-context-dashboard?style=flat-square) ![forks](https://img.shields.io/github/forks/wycocoyu/agy-context-dashboard?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/wycocoyu/agy-context-dashboard?style=flat-square)

  ![风险: 本地](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E6%9C%AC%E5%9C%B0-2da44e?style=flat-square) ![形态: 桌面](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-%E6%A1%8C%E9%9D%A2-57606a?style=flat-square) ![分类: 上下文与配额](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-%E4%B8%8A%E4%B8%8B%E6%96%87%E4%B8%8E%E9%85%8D%E9%A2%9D-0f6b4c?style=flat-square) Antigravity 上下文与每日/每周 Token 活动热力图及按模型统计用量仪表盘。
- [Quota: AI Usage Tracker](https://github.com/pinkpixel-dev/quota) ![stars](https://img.shields.io/github/stars/pinkpixel-dev/quota?style=flat-square) ![forks](https://img.shields.io/github/forks/pinkpixel-dev/quota?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/pinkpixel-dev/quota?style=flat-square)

  ![风险: 低](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E4%BD%8E-0969da?style=flat-square) ![形态: IDE](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-IDE-57606a?style=flat-square) ![分类: 上下文与配额](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-%E4%B8%8A%E4%B8%8B%E6%96%87%E4%B8%8E%E9%85%8D%E9%A2%9D-0f6b4c?style=flat-square) 多平台 AI 用量追踪侧边栏扩展，统一展示 Antigravity、Claude Code、Codex、Copilot 的配额百分比与重置倒计时。

<a id="cli-statusline"></a>

### CLI 状态栏

Antigravity CLI（agy）的状态行和辅助工具。

- [agy-capsule-cli](https://github.com/Lumidarin/agy-capsule-cli) ![stars](https://img.shields.io/github/stars/Lumidarin/agy-capsule-cli?style=flat-square) ![forks](https://img.shields.io/github/forks/Lumidarin/agy-capsule-cli?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/Lumidarin/agy-capsule-cli?style=flat-square)

  ![风险: 本地](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E6%9C%AC%E5%9C%B0-2da44e?style=flat-square) ![形态: CLI](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-CLI-57606a?style=flat-square) ![分类: CLI 状态栏](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-CLI_%E7%8A%B6%E6%80%81%E6%A0%8F-0f6b4c?style=flat-square) 面向 Antigravity CLI（agy）的可定制终端 statusline 工具，支持显示上下文占用、缓存状态与当前模型配额。

<a id="workflow-ui-enhance"></a>

### 界面与汉化

思考强度、客户端汉化和交互改动。

- [Antigravity-Chinese-Localization](https://github.com/antigravity-cn-community/Antigravity-Chinese-Localization) ![stars](https://img.shields.io/github/stars/antigravity-cn-community/Antigravity-Chinese-Localization?style=flat-square) ![forks](https://img.shields.io/github/forks/antigravity-cn-community/Antigravity-Chinese-Localization?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/antigravity-cn-community/Antigravity-Chinese-Localization?style=flat-square)

  ![风险: 中](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E4%B8%AD-d4a017?style=flat-square) ![形态: 桌面](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-%E6%A1%8C%E9%9D%A2-57606a?style=flat-square) ![分类: 界面与汉化](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-%E7%95%8C%E9%9D%A2%E4%B8%8E%E6%B1%89%E5%8C%96-0f6b4c?style=flat-square) Antigravity 客户端中文本地化汉化补丁，翻译桌面端主界面与菜单文案（客户端更新后需随版本同步）。
- [antigravity2-cn](https://github.com/qqxpee/antigravity2-cn) ![stars](https://img.shields.io/github/stars/qqxpee/antigravity2-cn?style=flat-square) ![forks](https://img.shields.io/github/forks/qqxpee/antigravity2-cn?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/qqxpee/antigravity2-cn?style=flat-square)

  ![风险: 中](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E4%B8%AD-d4a017?style=flat-square) ![形态: 桌面](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-%E6%A1%8C%E9%9D%A2-57606a?style=flat-square) ![分类: 界面与汉化](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-%E7%95%8C%E9%9D%A2%E4%B8%8E%E6%B1%89%E5%8C%96-0f6b4c?style=flat-square) 面向 Antigravity 2.x 的社区中文汉化补丁方案，与 agy-capsule 实测兼容。
- [antigravity-Codex-Claude-effort-slider](https://github.com/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider) ![stars](https://img.shields.io/github/stars/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider?style=flat-square) ![forks](https://img.shields.io/github/forks/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider?style=flat-square)

  ![风险: 中](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E4%B8%AD-d4a017?style=flat-square) ![形态: 桌面](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-%E6%A1%8C%E9%9D%A2-57606a?style=flat-square) ![分类: 界面与汉化](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-%E7%95%8C%E9%9D%A2%E4%B8%8E%E6%B1%89%E5%8C%96-0f6b4c?style=flat-square) 为 Antigravity 模型切换器增加高颜值思考强度（Effort）滑条与星尘/点阵/液态流体动效。

<a id="skills-rules-hooks"></a>

### Skills、规则与钩子

SKILL.md、AGENTS.md 和生命周期钩子。

- [superpowers](https://github.com/obra/superpowers) ![stars](https://img.shields.io/github/stars/obra/superpowers?style=flat-square) ![forks](https://img.shields.io/github/forks/obra/superpowers?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/obra/superpowers?style=flat-square)

  ![风险: 本地](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E6%9C%AC%E5%9C%B0-2da44e?style=flat-square) ![形态: 桌面, IDE, CLI](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-%E6%A1%8C%E9%9D%A2%2C_IDE%2C_CLI-57606a?style=flat-square) ![分类: Skills、规则与钩子](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-Skills%E3%80%81%E8%A7%84%E5%88%99%E4%B8%8E%E9%92%A9%E5%AD%90-0f6b4c?style=flat-square) 高星可组合 Agent Skills 工作流框架，规范 AI 编码、调试、计划与验证前的技能检索与执行流程，原生兼容 Antigravity。
- [agentic-awesome-skills](https://github.com/sickn33/agentic-awesome-skills) ![stars](https://img.shields.io/github/stars/sickn33/agentic-awesome-skills?style=flat-square) ![forks](https://img.shields.io/github/forks/sickn33/agentic-awesome-skills?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/sickn33/agentic-awesome-skills?style=flat-square)

  ![风险: 本地](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E6%9C%AC%E5%9C%B0-2da44e?style=flat-square) ![形态: 桌面, IDE, CLI](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-%E6%A1%8C%E9%9D%A2%2C_IDE%2C_CLI-57606a?style=flat-square) ![分类: Skills、规则与钩子](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-Skills%E3%80%81%E8%A7%84%E5%88%99%E4%B8%8E%E9%92%A9%E5%AD%90-0f6b4c?style=flat-square) 大规模可复用 Agent Skills 与 MCP 清单仓库（原 antigravity-awesome-skills），兼容 Antigravity / Claude Code / Cursor。
- [antigravity-skills](https://github.com/rmyndharis/antigravity-skills) ![stars](https://img.shields.io/github/stars/rmyndharis/antigravity-skills?style=flat-square) ![forks](https://img.shields.io/github/forks/rmyndharis/antigravity-skills?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/rmyndharis/antigravity-skills?style=flat-square)

  ![风险: 本地](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E6%9C%AC%E5%9C%B0-2da44e?style=flat-square) ![形态: 桌面, IDE, CLI](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-%E6%A1%8C%E9%9D%A2%2C_IDE%2C_CLI-57606a?style=flat-square) ![分类: Skills、规则与钩子](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-Skills%E3%80%81%E8%A7%84%E5%88%99%E4%B8%8E%E9%92%A9%E5%AD%90-0f6b4c?style=flat-square) Antigravity Skill Vault：将多套成熟 Agent 架构与工作流迁移适配为原生 Antigravity 技能集合。
- [antigravity-awesome-skills](https://github.com/ar27111994/antigravity-awesome-skills) ![stars](https://img.shields.io/github/stars/ar27111994/antigravity-awesome-skills?style=flat-square) ![forks](https://img.shields.io/github/forks/ar27111994/antigravity-awesome-skills?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/ar27111994/antigravity-awesome-skills?style=flat-square)

  ![风险: 本地](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E6%9C%AC%E5%9C%B0-2da44e?style=flat-square) ![形态: 桌面, IDE, CLI](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-%E6%A1%8C%E9%9D%A2%2C_IDE%2C_CLI-57606a?style=flat-square) ![分类: Skills、规则与钩子](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-Skills%E3%80%81%E8%A7%84%E5%88%99%E4%B8%8E%E9%92%A9%E5%AD%90-0f6b4c?style=flat-square) 面向 Antigravity 的精选 SKILL.md 剧本合集，覆盖测试、调试与工程规范约束，支持快速安装。

<a id="dev-tools-mcp"></a>

### 开发工具与 MCP

代码评审、数据采集和外部工具集成。

- [Apify Antigravity Plugin](https://github.com/apify/apify-antigravity-plugin) ![stars](https://img.shields.io/github/stars/apify/apify-antigravity-plugin?style=flat-square) ![forks](https://img.shields.io/github/forks/apify/apify-antigravity-plugin?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/apify/apify-antigravity-plugin?style=flat-square)

  ![风险: 低](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E4%BD%8E-0969da?style=flat-square) ![形态: 桌面, CLI](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-%E6%A1%8C%E9%9D%A2%2C_CLI-57606a?style=flat-square) ![分类: 开发工具与 MCP](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-%E5%BC%80%E5%8F%91%E5%B7%A5%E5%85%B7%E4%B8%8E_MCP-0f6b4c?style=flat-square) 通过远程 MCP 将 Antigravity 连接到 Apify Store，在 Agent 对话中直接调用网页抓取与数据提取 Actor。

<a id="aggregator-directory"></a>

### 目录与导航

其他 Antigravity 项目的清单、指南和索引。

- [awesome-Antigravity](https://github.com/ZhangYu-zjut/awesome-Antigravity) ![stars](https://img.shields.io/github/stars/ZhangYu-zjut/awesome-Antigravity?style=flat-square) ![forks](https://img.shields.io/github/forks/ZhangYu-zjut/awesome-Antigravity?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/ZhangYu-zjut/awesome-Antigravity?style=flat-square)

  ![风险: 本地](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E6%9C%AC%E5%9C%B0-2da44e?style=flat-square) ![形态: 桌面, IDE, CLI](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-%E6%A1%8C%E9%9D%A2%2C_IDE%2C_CLI-57606a?style=flat-square) ![分类: 目录与导航](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-%E7%9B%AE%E5%BD%95%E4%B8%8E%E5%AF%BC%E8%88%AA-0f6b4c?style=flat-square) 偏中文社区实践的 Antigravity 指南合集，整理配置优化、限流管理与工作流提效技巧。
- [awesome-antigravity](https://github.com/MichaelZelbel/awesome-antigravity) ![stars](https://img.shields.io/github/stars/MichaelZelbel/awesome-antigravity?style=flat-square) ![forks](https://img.shields.io/github/forks/MichaelZelbel/awesome-antigravity?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/MichaelZelbel/awesome-antigravity?style=flat-square)

  ![风险: 本地](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E6%9C%AC%E5%9C%B0-2da44e?style=flat-square) ![形态: 桌面, IDE](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-%E6%A1%8C%E9%9D%A2%2C_IDE-57606a?style=flat-square) ![分类: 目录与导航](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-%E7%9B%AE%E5%BD%95%E4%B8%8E%E5%AF%BC%E8%88%AA-0f6b4c?style=flat-square) 社区整理的新兴 Antigravity 精选列表，涵盖 IDE 扩展、自定义工作流与效率技巧。
- [Google_Antigravity_Plugins](https://github.com/smartworldarafath/Google_Antigravity_Plugins) ![stars](https://img.shields.io/github/stars/smartworldarafath/Google_Antigravity_Plugins?style=flat-square) ![forks](https://img.shields.io/github/forks/smartworldarafath/Google_Antigravity_Plugins?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/smartworldarafath/Google_Antigravity_Plugins?style=flat-square)

  ![风险: 本地](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E6%9C%AC%E5%9C%B0-2da44e?style=flat-square) ![形态: 桌面, CLI](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-%E6%A1%8C%E9%9D%A2%2C_CLI-57606a?style=flat-square) ![分类: 目录与导航](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-%E7%9B%AE%E5%BD%95%E4%B8%8E%E5%AF%BC%E8%88%AA-0f6b4c?style=flat-square) 收录 50+ 原生规范化 Antigravity 插件的精选目录仓库，涵盖子 Agent、Skills、Hooks 与 MCP 集成。

<a id="sdk-proxy-experimental"></a>

### SDK 与协议桥

非官方 SDK，以及连接本地 Language Server 的桥。仅供研究。

- [Antigravity-Tools-LS](https://github.com/lbjlaq/Antigravity-Tools-LS) ![stars](https://img.shields.io/github/stars/lbjlaq/Antigravity-Tools-LS?style=flat-square) ![forks](https://img.shields.io/github/forks/lbjlaq/Antigravity-Tools-LS?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/lbjlaq/Antigravity-Tools-LS?style=flat-square)

  ![风险: 高](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E9%AB%98-cf222e?style=flat-square) ![形态: CLI](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-CLI-57606a?style=flat-square) ![分类: SDK 与协议桥](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-SDK_%E4%B8%8E%E5%8D%8F%E8%AE%AE%E6%A1%A5-0f6b4c?style=flat-square) 围绕本地 Language Server 的非官方协议转码/本地代理桥接工具（存在随更新失效与账号风控风险，谨慎使用）。
- [antigravity-client](https://github.com/jkfujinami/antigravity-client) ![stars](https://img.shields.io/github/stars/jkfujinami/antigravity-client?style=flat-square) ![forks](https://img.shields.io/github/forks/jkfujinami/antigravity-client?style=flat-square) ![last commit](https://img.shields.io/github/last-commit/jkfujinami/antigravity-client?style=flat-square)

  ![风险: 高](https://img.shields.io/badge/%E9%A3%8E%E9%99%A9-%E9%AB%98-cf222e?style=flat-square) ![形态: CLI](https://img.shields.io/badge/%E5%BD%A2%E6%80%81-CLI-57606a?style=flat-square) ![分类: SDK 与协议桥](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-SDK_%E4%B8%8E%E5%8D%8F%E8%AE%AE%E6%A1%A5-0f6b4c?style=flat-square) 非官方 TypeScript ConnectRPC SDK，演示不打开 IDE 时直接与本地 Language Server 通信（仅建议研究学习）。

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
