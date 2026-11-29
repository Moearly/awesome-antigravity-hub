// 由正式目录和按日快照生成 GitHub Pages 静态站。不读取收件箱。
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildRankings, loadSnapshots } from './collect.mjs';
import { CATEGORIES, FLAG_TEXT, RISK_BADGE, TARGET_TEXT } from './labels.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const CSS = `
:root { color-scheme: light; --ink: #1c1915; --muted: #5c564c; --line: #e4ddd2; --paper: #f7f4ee; --card: #fffdf8; --accent: #0f6b4c; }
* { box-sizing: border-box; }
body { margin: 0; font: 16px/1.55 "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; color: var(--ink); background: var(--paper); }
a { color: var(--accent); text-decoration-thickness: 1px; }
header, main, footer { width: min(920px, calc(100% - 32px)); margin: 0 auto; }
header { padding: 28px 0 8px; }
nav { display: flex; gap: 16px; margin-top: 8px; }
h1 { font-size: 1.8rem; line-height: 1.25; margin: 0 0 8px; }
h2 { font-size: 1.25rem; margin: 32px 0 8px; }
.muted, footer { color: var(--muted); }
.stats { display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0; }
.stats span, .pill { display: inline-block; border: 1px solid var(--line); background: var(--card); border-radius: 999px; padding: 2px 10px; }
.legend { padding-left: 1.2rem; }
.card, .rank, .metric-grid { background: var(--card); border: 1px solid var(--line); border-radius: 12px; }
.card { padding: 12px 14px; margin: 8px 0; }
.rank { display: grid; grid-template-columns: 3rem 1fr; gap: 4px 12px; padding: 12px 14px; margin: 8px 0; }
.rank .n { font-variant-numeric: tabular-nums; color: var(--muted); }
.rank p, .card p { margin: 4px 0 0; }
.metric { color: var(--muted); }
.metric-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; padding: 12px; margin: 12px 0; }
.metric-grid div { display: flex; flex-direction: column; }
.metric-grid strong { font-size: 1.05rem; }
pre { white-space: pre-wrap; background: #f3efe6; padding: 10px 12px; border-radius: 8px; }
.spark { width: min(100%, 420px); color: var(--accent); }
table { width: 100%; border-collapse: collapse; background: var(--card); }
th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid var(--line); }
.banner { background: #fde8e4; border-radius: 12px; padding: 12px 14px; }
footer { padding: 28px 0 40px; font-size: 0.92rem; }
`;

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function formatCount(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return '暂无';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  if (abs < 10000) return sign + String(abs);
  return `${sign}${(abs / 10000).toFixed(1)} 万`;
}

export function formatDelta(value) {
  if (typeof value !== 'number') return '暂无';
  return `${value > 0 ? '+' : ''}${formatCount(value)}`;
}

export function detailRelPath(id) {
  const [owner, name] = String(id || '').split('/');
  const safe = (part) => String(part || '').replace(/[^a-zA-Z0-9._-]/g, '');
  return `p/${safe(owner)}/${safe(name)}/index.html`;
}

function readJson(path, fallback) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return fallback;
  }
}

function page({ title, depth, body }) {
  const prefix = '../'.repeat(depth);
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="${prefix}style.css">
</head>
<body>
<header>
  <a href="${prefix}index.html">Antigravity 插件榜</a>
  <nav>
    <a href="${prefix}index.html">总览</a>
    <a href="${prefix}rankings/index.html">榜单</a>
    <a href="${prefix}plugins.json">数据</a>
  </nav>
</header>
<main>
${body}
</main>
<footer>数字来自每日公开采集。没有快照或接口失败时显示「暂无」或「窗口不足」，不估算。静态风险标签来自源码扫描，未执行插件代码。未审核候选不在本站展示。</footer>
</body>
</html>
`;
}

function itemLink(item, depth) {
  return `<a href="${'../'.repeat(depth)}${detailRelPath(item.id)}">${escapeHtml(item.name)}</a>`;
}

function summary(item) {
  return escapeHtml(String(item.summaryZh || '').replace(/\s+/g, ' '));
}

function rankList(rows, depth, metric) {
  if (!rows.length) return '<p class="muted">这一榜暂无条目。</p>';
  return rows.map((item, index) => `<article class="rank"><span class="n">${String(index + 1).padStart(2, '0')}</span><div>${itemLink(item, depth)} <span class="metric">${metric(item)}</span><p>${summary(item)}</p></div></article>`).join('\n');
}

function deltaList(rows, depth, noun) {
  if (!rows.length) return '<p class="muted">这一榜暂无可以对照的数字。</p>';
  return rows.map((row, index) => `<article class="rank"><span class="n">${String(index + 1).padStart(2, '0')}</span><div>${itemLink(row.item, depth)} <span class="metric">${formatDelta(row.delta)}（${formatCount(row.previous)} → ${formatCount(row.current)} ${noun}）</span><p>${summary(row.item)}</p></div></article>`).join('\n');
}

function windowNote(rankings) {
  if (rankings.windowOk) return `<p class="muted">对照 ${escapeHtml(rankings.baselineDate)} 的快照。</p>`;
  return '<p class="banner">窗口不足。周增量至少需要一份 7 天前或更早的快照，当前不估算。</p>';
}

function commitsText(item) {
  if (typeof item.commits30d !== 'number') return '近 30 天提交暂无';
  return `近 30 天提交 ${item.commits30dCapped ? '100+' : item.commits30d}`;
}

function sparkline(points) {
  const nums = points.filter((point) => typeof point.stars === 'number');
  if (nums.length < 2) return '<p class="muted">采样不足，暂无折线。</p>';
  const width = 420;
  const height = 72;
  const pad = 6;
  const min = Math.min(...nums.map((point) => point.stars));
  const max = Math.max(...nums.map((point) => point.stars));
  const span = max - min || 1;
  const step = (width - pad * 2) / (nums.length - 1);
  const coords = nums.map((point, index) => {
    const x = pad + index * step;
    const y = height - pad - ((point.stars - min) / span) * (height - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  return `<svg class="spark" viewBox="0 0 ${width} ${height}" role="img" aria-label="Star 采样折线"><polyline fill="none" stroke="currentColor" stroke-width="2" points="${coords}"/></svg>`;
}

function openVsxPageUrl(openvsx) {
  const raw = String(openvsx || '');
  const dot = raw.indexOf('.');
  if (dot <= 0 || dot === raw.length - 1) return null;
  return `https://open-vsx.org/extension/${raw.slice(0, dot)}/${raw.slice(dot + 1)}`;
}

function historyFor(snapshots, id) {
  const key = String(id).toLowerCase();
  return snapshots.slice(-30).map((snapshot) => {
    const row = (snapshot.items || []).find((item) => String(item.id || '').toLowerCase() === key);
    return { date: snapshot.date, stars: typeof row?.stars === 'number' ? row.stars : null };
  });
}

function detailBody(item, snapshots) {
  const unavailable = item.unavailable === true;
  const targets = (item.targets || []).map((target) => TARGET_TEXT[target] || target).join(' / ');
  const flags = (item.riskFlags || []).map((flag) => FLAG_TEXT[flag] || flag).join('、');
  const history = historyFor(snapshots, item.id);
  const rows = history.slice(-8).map((point) => `<tr><td>${escapeHtml(point.date)}</td><td>${unavailable ? '不显示' : formatCount(point.stars)}</td></tr>`).join('');
  const openvsxPage = openVsxPageUrl(item.openvsx);
  const openvsx = openvsxPage
    ? `<a href="${escapeHtml(openvsxPage)}">${escapeHtml(item.openvsx)}</a>`
    : '暂无';
  return `${unavailable ? '<p class="banner">仓库已失效，不显示 Star，也不参与榜单。</p>' : ''}
<h1>${escapeHtml(item.name)}</h1>
<p>${summary(item)}</p>
<p><span class="pill">${escapeHtml(RISK_BADGE[item.riskLevel] || item.riskLevel || '未评级')}</span> ${escapeHtml(flags)}</p>
<p class="muted">${escapeHtml(targets)} · 收录于 ${escapeHtml(item.addedAt || '暂无')}</p>
<section class="metric-grid">
  <div><span class="muted">Star</span><strong>${unavailable ? '不显示' : formatCount(item.stars)}</strong></div>
  <div><span class="muted">Fork</span><strong>${unavailable ? '不显示' : formatCount(item.forks)}</strong></div>
  <div><span class="muted">Open VSX 下载</span><strong>${unavailable ? '不显示' : formatCount(item.openvsxDownloads)}</strong></div>
  <div><span class="muted">近 30 天提交</span><strong>${unavailable ? '不显示' : escapeHtml(commitsText(item).replace('近 30 天提交 ', ''))}</strong></div>
  <div><span class="muted">最近推送</span><strong>${escapeHtml(item.lastPushedAt || '暂无')}</strong></div>
  <div><span class="muted">许可证</span><strong>${escapeHtml(item.license || '暂无')}</strong></div>
</section>
<h2>Star 采样</h2>
${unavailable ? '<p class="muted">失效条目不画 Star。</p>' : sparkline(history)}
<table><thead><tr><th>日期</th><th>Star</th></tr></thead><tbody>${rows || '<tr><td colspan="2">暂无快照</td></tr>'}</tbody></table>
<h2>安装</h2>
<pre>${escapeHtml(item.installCmd || '参见仓库 README')}</pre>
<p>静态扫描，未执行该仓库代码。${item.archived ? ' 仓库已归档。' : ''}</p>
<p><a href="${escapeHtml(item.repo)}">仓库</a> · Open VSX：${openvsx}${item.releaseTag ? ` · 最新 Release ${escapeHtml(item.releaseTag)}` : ''}</p>`;
}

export function renderSite(rootDir = ROOT) {
  const registry = readJson(join(rootDir, 'data/registry.json'), { items: [] });
  const site = readJson(join(rootDir, 'data/site.json'), {});
  const snapshots = loadSnapshots(join(rootDir, 'data/history'));
  const today = snapshots.at(-1)?.date || new Date().toISOString().slice(0, 10);
  const rankings = buildRankings(registry, snapshots, today);
  const items = registry.items || [];
  const active = items.filter((item) => item.unavailable !== true);
  const missing = items.filter((item) => item.unavailable === true);
  const docsDir = join(rootDir, 'docs');
  rmSync(docsDir, { recursive: true, force: true });
  mkdirSync(docsDir, { recursive: true });
  writeFileSync(join(docsDir, 'style.css'), CSS.trim() + '\n', 'utf8');

  const catBlocks = CATEGORIES.map((category) => {
    const matched = active.filter((item) => item.category === category.id);
    if (!matched.length) return '';
    const rows = matched
      .slice()
      .sort((a, b) => (b.stars || 0) - (a.stars || 0))
      .map((item) => `<article class="card">${itemLink(item, 0)} <span class="metric">${item.unavailable ? '' : formatCount(item.stars)} Star · ${escapeHtml(RISK_BADGE[item.riskLevel] || '')}</span><p>${summary(item)}</p></article>`)
      .join('\n');
    return `<h2 id="${category.id}">${escapeHtml(category.title)}</h2><p class="muted">${escapeHtml(category.desc)} ${matched.length} 个。</p>${rows}`;
  }).join('\n');

  const repoLine = site.repository ? `<p><a href="${escapeHtml(site.repository)}">目录仓库</a></p>` : '';
  const index = page({
    title: 'Antigravity 插件榜',
    depth: 0,
    body: `<h1>Antigravity 插件榜</h1>
<p>Google Antigravity 生态的中文插件目录。正式条目带静态安全评级，榜单随每日采集更新。</p>
${repoLine}
<div class="stats"><span>可访问 ${active.length}</span><span>失效 ${missing.length}</span><span>数据日期 ${escapeHtml(today)}</span></div>
<h2>安全评级</h2>
<ul class="legend">${Object.values(RISK_BADGE).map((label) => `<li>${escapeHtml(label)}</li>`).join('')}</ul>
${catBlocks}`,
  });
  writeFileSync(join(docsDir, 'index.html'), index, 'utf8');

  const rankingsBody = `<h1>榜单</h1>
<p class="muted">数据日期 ${escapeHtml(today)}。失效条目不参与名次。</p>
<h2 id="stars">Star 总榜</h2>
${rankList(rankings.stars, 1, (item) => `${formatCount(item.stars)} Star`)}
<h2 id="star-week">Star 周增量</h2>
${windowNote(rankings)}
${rankings.windowOk ? deltaList(rankings.starWeek, 1, 'Star') : ''}
<h2 id="openvsx">Open VSX 下载总榜</h2>
${rankings.openvsx.length ? rankList(rankings.openvsx, 1, (item) => `${formatCount(item.openvsxDownloads)} 次下载`) : '<p class="muted">暂无已核对的 Open VSX 下载数。</p>'}
<h2 id="openvsx-week">Open VSX 下载周增量</h2>
${windowNote(rankings)}
${rankings.windowOk ? deltaList(rankings.openvsxWeek, 1, '次下载') : ''}
<h2 id="activity">活跃榜</h2>
${rankList(rankings.activity, 1, (item) => `最近推送 ${escapeHtml(item.lastPushedAt || '暂无')} · ${escapeHtml(commitsText(item))}`)}
<h2 id="newest">新收录榜</h2>
${rankList(rankings.newest, 1, (item) => `收录于 ${escapeHtml(item.addedAt || '暂无')}`)}
<h2 id="risk">安全关注榜</h2>
<p class="muted">高注意和中等注意靠前。这是风险排序，不是推荐安装顺序。</p>
${rankList(rankings.risk, 1, (item) => escapeHtml(RISK_BADGE[item.riskLevel] || '未评级'))}`;
  mkdirSync(join(docsDir, 'rankings'), { recursive: true });
  writeFileSync(join(docsDir, 'rankings/index.html'), page({ title: '榜单 · Antigravity 插件榜', depth: 1, body: rankingsBody }), 'utf8');

  for (const item of items) {
    const rel = detailRelPath(item.id);
    const file = join(docsDir, rel);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, page({ title: `${item.name} · Antigravity 插件榜`, depth: 3, body: detailBody(item, snapshots) }), 'utf8');
  }

  const plugins = {
    name: 'awesome-antigravity-hub',
    repository: site.repository || null,
    pagesUrl: site.pagesUrl || null,
    updatedAt: registry.updatedAt || null,
    count: active.length,
    unavailableCount: missing.length,
    plugins: active.map((item) => ({
      id: item.id,
      name: item.name,
      repo: item.repo,
      page: detailRelPath(item.id).replace(/index\.html$/, ''),
      category: item.category,
      summaryZh: item.summaryZh,
      stars: typeof item.stars === 'number' ? item.stars : null,
      forks: typeof item.forks === 'number' ? item.forks : null,
      openvsx: item.openvsx || null,
      openvsxDownloads: typeof item.openvsxDownloads === 'number' ? item.openvsxDownloads : null,
      riskLevel: item.riskLevel,
      riskFlags: item.riskFlags || [],
      addedAt: item.addedAt || null,
      lastPushedAt: item.lastPushedAt || null,
    })),
  };
  writeFileSync(join(docsDir, 'plugins.json'), JSON.stringify(plugins, null, 2) + '\n', 'utf8');
  return { total: active.length, today, windowOk: rankings.windowOk };
}

const isCli = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isCli) {
  const result = renderSite(ROOT);
  console.log(`已渲染站点：${result.total} 个可访问项目，数据日期 ${result.today}`);
}
