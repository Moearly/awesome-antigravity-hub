// 目录、站点与 README 共用的中文标签。
export const CATEGORIES = [
  { id: 'monitor-quota', title: '上下文与配额监控面板', file: 'monitor-quota.md', desc: '上下文占比、Token 统计、生成速度与多模型配额监控工具。' },
  { id: 'cli-statusline', title: 'CLI 终端状态栏', file: 'cli-statusline.md', desc: '面向 Antigravity CLI（agy）的终端状态行与辅助工具。' },
  { id: 'workflow-ui-enhance', title: '界面增强、滑条与汉化', file: 'workflow-ui-enhance.md', desc: '思考强度滑条、客户端汉化与交互体验增强。' },
  { id: 'skills-rules-hooks', title: 'Agent Skills / 规则与钩子库', file: 'skills-rules-hooks.md', desc: '开箱即用的 SKILL.md、AGENTS.md 与生命周期工作流集合。' },
  { id: 'dev-tools-mcp', title: '开发工具与 MCP 集成', file: 'dev-tools-mcp.md', desc: '代码评审、数据采集与外部工具生态插件。' },
  { id: 'aggregator-directory', title: '插件目录与导航合集', file: 'aggregator-directory.md', desc: '社区精选导航、教程指南与原生插件仓库目录。' },
  { id: 'sdk-proxy-experimental', title: '底层 SDK 与实验性代理', file: 'sdk-proxy-experimental.md', desc: '非官方 ConnectRPC SDK 与协议桥接工具（含风控提示，仅供研究）。' },
];

export const RISK_BADGE = {
  safe: '🟢 纯本地只读',
  'low-caution': '🔵 低风险（含外网/命令）',
  'medium-caution': '🟡 中等注意（CDP/补丁）',
  'high-caution': '🔴 高注意（非官方认证/代理）',
};

export const RISK_ORDER = {
  'high-caution': 0,
  'medium-caution': 1,
  'low-caution': 2,
  safe: 3,
};

export const FLAG_TEXT = {
  'pure-local': '纯本地',
  'uses-cdp': '开启 CDP',
  'network-update-check': '更新检查',
  'network-external': '外网请求',
  'shell-exec': '本地命令',
  'ide-patch': '改宿主文件',
  'unofficial-auth-proxy': '非官方代理',
};

export const TARGET_TEXT = {
  'desktop-app': '桌面 App',
  'standalone-ide': 'IDE 扩展',
  cli: 'CLI',
};

export const CATALOG_BASELINE_DATE = '2026-11-29';
export const DIGEST_ISSUE_TITLE = '每日候选简报';
export const DECAY_ISSUE_TITLE = '失效扫描：需要复核的条目';
