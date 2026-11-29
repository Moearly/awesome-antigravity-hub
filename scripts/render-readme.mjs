// 读取 data/registry.json 并自动渲染中文 README.md 与分目录索引 categories/*.md。
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CATEGORIES, FLAG_TEXT, RISK_BADGE, TARGET_TEXT } from './labels.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export { CATEGORIES };

export function isUnavailable(item) {
  return item?.unavailable === true;
}

function renderTable(items) {
  const header = '| 项目 | 适配端 | 安全评级 | 风险标签 | 简介 |\n| :--- | :--- | :--- | :--- | :--- |';
  const rows = items.map((item) => {
    const link = `[${item.name}](${item.repo})`;
    const targets = (item.targets || []).map((t) => TARGET_TEXT[t] || t).join(' / ');
    const badge = RISK_BADGE[item.riskLevel] || item.riskLevel;
    const flags = (item.riskFlags || []).map((f) => `\`${FLAG_TEXT[f] || f}\``).join(' ');
    const starsText = typeof item.stars === 'number' && !isUnavailable(item) ? `（★ ${item.stars}）` : '';
    return `| ${link}${starsText} | ${targets} | ${badge} | ${flags} | ${item.summaryZh} |`;
  });
  return [header, ...rows].join('\n');
}

function renderUnavailable(items) {
  if (!items.length) return '';
  const header = '| 项目 | 标识 | 说明 |\n| :--- | :--- | :--- |';
  const rows = items.map((item) => {
    const reason = item.unavailableReason === 'github-404' ? 'GitHub 仓库不存在（404），不显示 Star' : '仓库已失效，不显示 Star';
    return `| [${item.name}](${item.repo}) | \`${item.id}\` | ${reason} |`;
  });
  return `## 失效条目\n\n以下仓库在同步时无法访问，不计入上面的分类数量，也不显示 Star。\n\n${[header, ...rows].join('\n')}\n\n---\n\n`;
}

function readSite(rootDir) {
  try {
    return JSON.parse(readFileSync(join(rootDir, 'data/site.json'), 'utf8'));
  } catch {
    return {};
  }
}

export function renderHubDocs(rootDir = ROOT) {
  const registry = JSON.parse(readFileSync(join(rootDir, 'data/registry.json'), 'utf8'));
  const site = readSite(rootDir);
  const items = registry.items || [];
  const active = items.filter((item) => !isUnavailable(item));
  const missing = items.filter((item) => isUnavailable(item));
  const catDir = join(rootDir, 'categories');
  mkdirSync(catDir, { recursive: true });

  const sections = [];
  const tocLines = [];

  for (const cat of CATEGORIES) {
    const matched = active.filter((item) => item.category === cat.id);
    if (!matched.length) continue;
    tocLines.push(`- [${cat.title}](./categories/${cat.file})（${matched.length} 个）— ${cat.desc}`);
    const table = renderTable(matched);
    sections.push(`## ${cat.title}\n\n${cat.desc}\n\n${table}`);
    const catDoc = `# ${cat.title}\n\n${cat.desc}\n\n${table}\n\n[返回总览](../README.md)\n`;
    writeFileSync(join(catDir, cat.file), catDoc, 'utf8');
  }

  const readme = `# Antigravity 插件与扩展中文聚合中心（awesome-antigravity-hub）

一个面向 **Google Antigravity** 生态的**全形态、自动化追踪、带静态安全风险评级**的中文插件聚合仓库，统一覆盖原生 \`plugin.json\` / Sidecar、Standalone IDE 扩展（Open VSX）、CLI 工具以及 \`SKILL.md\` 技能库。

> 共收录 **${active.length}** 个仍可访问的项目${missing.length ? `，另有 **${missing.length}** 个仓库已失效` : ''} · 数据源：[data/registry.json](./data/registry.json)${site.pagesUrl ? ` · 公开站点：${site.pagesUrl}` : ''}

---

## 安全评级图例

- ${RISK_BADGE.safe}：无外部请求、不改 Antigravity 本体文件、不开启调试端口
- ${RISK_BADGE['low-caution']}：包含常规外网 API 调用或执行受控本地 CLI 命令
- ${RISK_BADGE['medium-caution']}：需要开启本地 CDP 调试端口，或会修补客户端本地文件
- ${RISK_BADGE['high-caution']}：涉及非官方认证或协议代理，可能随更新失效或触及风控，仅供学习研究

---

## 分类导航

${tocLines.join('\n')}

---

${sections.join('\n\n---\n\n')}

---

${renderUnavailable(missing)}
## 自动化收录与安全审计机制

- **每日收集**：[scripts/daily.mjs](./scripts/daily.mjs) 同步 Star、Fork、最近推送、Release、近 30 天提交和 Open VSX 下载，把当天数字写入 [data/history/](./data/history)，并把 GitHub / Open VSX 新候选合并进 [data/inbox.json](./data/inbox.json)。候选不自动进入正式目录。接口失败时保留原数字，不把缺失写成 0。
- **审核命令**：[scripts/review.mjs](./scripts/review.mjs) 的 \`list\` / \`reject\` / \`promote\`。\`promote\` 只做浅克隆和静态扫描，不执行候选仓库里的代码。
- **静态安全扫描**：[scripts/audit.mjs](./scripts/audit.mjs) 在不执行第三方代码的前提下识别插件清单类型，并静态打标风险标签。
- **人工收录**：\`promote\` 写入 [data/registry.json](./data/registry.json) 后渲染本页和静态站。社区投稿走 [插件投稿模板](./.github/ISSUE_TEMPLATE/submit-plugin.yml)。维护者可在 Issue 评论 \`/promote\` 或 \`/reject 原因\`。
- **公开站点**：Actions 按正式目录生成总览、六张榜和详情页，发布到 GitHub Pages。未审核收件箱不进站点。周增量要有至少 7 天前的快照，否则页面写「窗口不足」。
`;

  writeFileSync(join(rootDir, 'README.md'), readme, 'utf8');
  return { total: active.length, unavailable: missing.length, categories: tocLines.length };
}

const isCli = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isCli) {
  const res = renderHubDocs(ROOT);
  console.log(`已渲染 README.md 与 ${res.categories} 个分类文档（共 ${res.total} 个项目）`);
}
