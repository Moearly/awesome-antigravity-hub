// 按语言表生成 GitHub Pages。每种语言一套完整页面，不读取收件箱。
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildRankings, loadSnapshots } from './collect.mjs';
import { CATEGORY_ORDER, LOCALES, summaryFor } from './locales.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const CSS = `
:root { color-scheme: light; --ink: #1c1915; --muted: #5c564c; --line: #e4ddd2; --paper: #f7f4ee; --card: #fffdf8; --accent: #0f6b4c; }
* { box-sizing: border-box; }
body { margin: 0; font: 16px/1.55 "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; color: var(--ink); background: var(--paper); }
a { color: var(--accent); text-decoration-thickness: 1px; }
header, main, footer { width: min(920px, calc(100% - 32px)); margin: 0 auto; }
header { padding: 28px 0 8px; }
nav, .lang { display: flex; gap: 16px; margin-top: 8px; }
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

export function formatCount(value, locale) {
  const missing = locale?.missing || 'n/a';
  if (typeof value !== 'number' || Number.isNaN(value)) return missing;
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  if (abs < 10000) return sign + String(abs);
  if (locale?.code === 'zh') return `${sign}${(abs / 10000).toFixed(1)} 万`;
  return `${sign}${(abs / 1000).toFixed(1)}k`;
}

export function formatDelta(value, locale) {
  if (typeof value !== 'number') return locale?.missing || 'n/a';
  return `${value > 0 ? '+' : ''}${formatCount(value, locale)}`;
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

function sitePrefix(locale) {
  return locale.siteDir ? `${locale.siteDir}/` : '';
}

function pageFile(locale, rel) {
  return `${sitePrefix(locale)}${rel}`;
}

function relLink(fromFile, toFile) {
  let link = relative(dirname(fromFile), toFile).replaceAll('\\', '/');
  if (!link || link === '.') return './';
  if (!link.startsWith('.')) link = `./${link}`;
  return link;
}

function absolutePage(pagesUrl, rel) {
  if (!pagesUrl) return '';
  return `${pagesUrl.replace(/\/$/, '')}/${rel.replace(/^\//, '')}`;
}

function languageNav(locale, pageRel) {
  return LOCALES.map((item) => {
    if (item.code === locale.code) return `<span>${escapeHtml(item.label)}</span>`;
    const target = pageFile(item, pageRel.slice(sitePrefix(locale).length));
    return `<a href="${relLink(pageRel, target)}">${escapeHtml(item.label)}</a>`;
  }).join('');
}

function page({ locale, pageRel, title, body, pagesUrl }) {
  const text = locale.strings;
  const alternates = LOCALES.map((item) => {
    const href = absolutePage(pagesUrl, pageFile(item, pageRel.slice(sitePrefix(locale).length)));
    return href ? `<link rel="alternate" hreflang="${item.htmlLang}" href="${escapeHtml(href)}">` : '';
  }).filter(Boolean).join('\n  ');
  const xDefault = absolutePage(pagesUrl, pageFile(LOCALES[0], pageRel.slice(sitePrefix(locale).length)));
  return `<!DOCTYPE html>
<html lang="${locale.htmlLang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="${relLink(pageRel, 'style.css')}">
  ${alternates}
  ${xDefault ? `<link rel="alternate" hreflang="x-default" href="${escapeHtml(xDefault)}">` : ''}
</head>
<body>
<header>
  <a href="${relLink(pageRel, pageFile(locale, 'index.html'))}">${escapeHtml(text.siteTitle)}</a>
  <nav>
    <a href="${relLink(pageRel, pageFile(locale, 'index.html'))}">${escapeHtml(text.navHome)}</a>
    <a href="${relLink(pageRel, pageFile(locale, 'rankings/index.html'))}">${escapeHtml(text.navRank)}</a>
    <a href="${relLink(pageRel, 'plugins.json')}">${escapeHtml(text.navData)}</a>
  </nav>
  <div class="lang">${languageNav(locale, pageRel)}</div>
</header>
<main>
${body}
</main>
<footer>${escapeHtml(text.footer)}</footer>
</body>
</html>
`;
}

function itemLink(item, pageRel, locale) {
  return `<a href="${relLink(pageRel, pageFile(locale, detailRelPath(item.id)))}">${escapeHtml(item.name)}</a>`;
}

function summary(item, locale) {
  return escapeHtml(summaryFor(item, locale.code).replace(/\s+/g, ' '));
}

function commitsValue(item, locale) {
  if (typeof item.commits30d !== 'number') return locale.strings.commitsMissing;
  return item.commits30dCapped ? '100+' : String(item.commits30d);
}

function rankList(rows, pageRel, locale, metric) {
  if (!rows.length) return `<p class="muted">${escapeHtml(locale.strings.emptyBoard)}</p>`;
  return rows.map((item, index) => `<article class="rank"><span class="n">${String(index + 1).padStart(2, '0')}</span><div>${itemLink(item, pageRel, locale)} <span class="metric">${metric(item)}</span><p>${summary(item, locale)}</p></div></article>`).join('\n');
}

function deltaList(rows, pageRel, locale, noun) {
  if (!rows.length) return `<p class="muted">${escapeHtml(locale.strings.emptyDelta)}</p>`;
  return rows.map((row, index) => `<article class="rank"><span class="n">${String(index + 1).padStart(2, '0')}</span><div>${itemLink(row.item, pageRel, locale)} <span class="metric">${formatDelta(row.delta, locale)} (${formatCount(row.previous, locale)} → ${formatCount(row.current, locale)} ${escapeHtml(noun)})</span><p>${summary(row.item, locale)}</p></div></article>`).join('\n');
}

function windowNote(rankings, locale) {
  if (rankings.windowOk) return `<p class="muted">${escapeHtml(locale.strings.windowAgainst.replace('{date}', rankings.baselineDate || ''))}</p>`;
  return `<p class="banner">${escapeHtml(locale.strings.window)}</p>`;
}

function sparkline(points, locale) {
  const nums = points.filter((point) => typeof point.stars === 'number');
  if (nums.length < 2) return `<p class="muted">${escapeHtml(locale.strings.sampleShort)}</p>`;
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
  return `<svg class="spark" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(locale.strings.starSample)}"><polyline fill="none" stroke="currentColor" stroke-width="2" points="${coords}"/></svg>`;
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
    const row = (snapshot.items || []).find((entry) => String(entry.id || '').toLowerCase() === key);
    return { date: snapshot.date, stars: typeof row?.stars === 'number' ? row.stars : null };
  });
}

function detailBody(item, snapshots, locale) {
  const text = locale.strings;
  const unavailable = item.unavailable === true;
  const targets = (item.targets || []).map((target) => locale.targets[target] || target).join(' / ');
  const flags = (item.riskFlags || []).map((flag) => locale.flags[flag] || flag).join(', ');
  const history = historyFor(snapshots, item.id);
  const rows = history.slice(-8).map((point) => `<tr><td>${escapeHtml(point.date)}</td><td>${unavailable ? escapeHtml(text.hiddenStars) : formatCount(point.stars, locale)}</td></tr>`).join('');
  const openvsxPage = openVsxPageUrl(item.openvsx);
  const openvsx = openvsxPage ? `<a href="${escapeHtml(openvsxPage)}">${escapeHtml(item.openvsx)}</a>` : escapeHtml(text.missing || locale.missing);
  const risk = locale.risk[item.riskLevel]?.short || text.unrated;
  return `${unavailable ? `<p class="banner">${escapeHtml(text.unavailableIntro)}</p>` : ''}
<h1>${escapeHtml(item.name)}</h1>
<p>${summary(item, locale)}</p>
<p><span class="pill">${escapeHtml(risk)}</span> ${escapeHtml(flags)}</p>
<p class="muted">${escapeHtml(targets)} · ${escapeHtml(text.added)} ${escapeHtml(item.addedAt || locale.missing)}</p>
<section class="metric-grid">
  <div><span class="muted">Star</span><strong>${unavailable ? escapeHtml(text.hiddenStars) : formatCount(item.stars, locale)}</strong></div>
  <div><span class="muted">Fork</span><strong>${unavailable ? escapeHtml(text.hiddenStars) : formatCount(item.forks, locale)}</strong></div>
  <div><span class="muted">${escapeHtml(text.openVsx)}</span><strong>${unavailable ? escapeHtml(text.hiddenStars) : formatCount(item.openvsxDownloads, locale)}</strong></div>
  <div><span class="muted">${escapeHtml(text.commits)}</span><strong>${unavailable ? escapeHtml(text.hiddenStars) : escapeHtml(commitsValue(item, locale))}</strong></div>
  <div><span class="muted">${escapeHtml(text.pushed)}</span><strong>${escapeHtml(item.lastPushedAt || locale.missing)}</strong></div>
  <div><span class="muted">${escapeHtml(locale.code === 'zh' ? '许可证' : 'License')}</span><strong>${escapeHtml(item.license || locale.missing)}</strong></div>
</section>
<h2>${escapeHtml(text.starSample)}</h2>
${unavailable ? `<p class="muted">${escapeHtml(text.noSparkUnavailable)}</p>` : sparkline(history, locale)}
<table><thead><tr><th>${escapeHtml(text.dateCol)}</th><th>${escapeHtml(text.starCol)}</th></tr></thead><tbody>${rows || `<tr><td colspan="2">${escapeHtml(text.noSnapshot)}</td></tr>`}</tbody></table>
<h2>${escapeHtml(text.install)}</h2>
<pre>${escapeHtml(item.installCmd || text.seeReadme)}</pre>
<p>${escapeHtml(text.notExecuted)}${item.archived ? ` ${escapeHtml(text.archived)}` : ''}</p>
<p><a href="${escapeHtml(item.repo)}">${escapeHtml(text.repoLink)}</a> · ${escapeHtml(text.openVsx)}: ${openvsx}${item.releaseTag ? ` · ${escapeHtml(text.latestRelease)} ${escapeHtml(item.releaseTag)}` : ''}</p>`;
}

function writeLocale(locale, ctx) {
  const { docsDir, pagesUrl, active, missing, rankings, today, snapshots } = ctx;
  const text = locale.strings;
  const homeRel = pageFile(locale, 'index.html');
  const catBlocks = CATEGORY_ORDER.map((id) => {
    const matched = active.filter((item) => item.category === id);
    if (!matched.length) return '';
    const category = locale.categories[id];
    const rows = matched
      .slice()
      .sort((a, b) => (b.stars || 0) - (a.stars || 0))
      .map((item) => `<article class="card">${itemLink(item, homeRel, locale)} <span class="metric">${formatCount(item.stars, locale)} Star · ${escapeHtml(locale.risk[item.riskLevel]?.short || text.unrated)}</span><p>${summary(item, locale)}</p></article>`)
      .join('\n');
    return `<h2 id="${id}">${escapeHtml(category.title)}</h2><p class="muted">${escapeHtml(category.desc)} ${matched.length}</p>${rows}`;
  }).join('\n');
  const repoLine = ctx.repository ? `<p><a href="${escapeHtml(ctx.repository)}">${escapeHtml(text.repoLink)}</a></p>` : '';
  mkdirSync(dirname(join(docsDir, homeRel)), { recursive: true });
  writeFileSync(join(docsDir, homeRel), page({
    locale,
    pageRel: homeRel,
    title: text.siteTitle,
    pagesUrl,
    body: `<h1>${escapeHtml(text.siteTitle)}</h1>
<p>${escapeHtml(text.tagline)}</p>
<p>${escapeHtml(text.listingNote)}</p>
${repoLine}
<div class="stats"><span>${escapeHtml(text.activeStat)} ${active.length}</span><span>${escapeHtml(text.missingStat)} ${missing.length}</span><span>${escapeHtml(text.asOf)} ${escapeHtml(today)}</span></div>
<h2 id="risk">${escapeHtml(text.riskHeading)}</h2>
<ul class="legend">${Object.values(locale.risk).map((risk) => `<li><strong>${escapeHtml(risk.short)}</strong> — ${escapeHtml(risk.detail)}</li>`).join('')}</ul>
${catBlocks}`,
  }), 'utf8');

  const rankRel = pageFile(locale, 'rankings/index.html');
  const rankingsBody = `<h1>${escapeHtml(text.rankTitle)}</h1>
<p class="muted">${escapeHtml(text.asOf)} ${escapeHtml(today)}. ${escapeHtml(text.rankLead)}</p>
<h2 id="stars">${escapeHtml(text.starsBoard)}</h2>
${rankList(rankings.stars, rankRel, locale, (item) => `${formatCount(item.stars, locale)} Star`)}
<h2 id="star-week">${escapeHtml(text.starWeek)}</h2>
${windowNote(rankings, locale)}
${rankings.windowOk ? deltaList(rankings.starWeek, rankRel, locale, 'Star') : ''}
<h2 id="openvsx">${escapeHtml(text.openvsxBoard)}</h2>
${rankings.openvsx.length ? rankList(rankings.openvsx, rankRel, locale, (item) => `${formatCount(item.openvsxDownloads, locale)} ${text.downloads}`) : `<p class="muted">${escapeHtml(text.noOpenVsx)}</p>`}
<h2 id="openvsx-week">${escapeHtml(text.openvsxWeek)}</h2>
${windowNote(rankings, locale)}
${rankings.windowOk ? deltaList(rankings.openvsxWeek, rankRel, locale, text.downloads) : ''}
<h2 id="activity">${escapeHtml(text.activityBoard)}</h2>
${rankList(rankings.activity, rankRel, locale, (item) => `${text.pushed} ${item.lastPushedAt || locale.missing} · ${text.commits} ${commitsValue(item, locale)}`)}
<h2 id="newest">${escapeHtml(text.newestBoard)}</h2>
${rankList(rankings.newest, rankRel, locale, (item) => `${text.added} ${item.addedAt || locale.missing}`)}
<h2 id="risk">${escapeHtml(text.riskBoard)}</h2>
<p class="muted">${escapeHtml(text.riskBoardNote)}</p>
${rankList(rankings.risk, rankRel, locale, (item) => locale.risk[item.riskLevel]?.short || text.unrated)}`;
  mkdirSync(dirname(join(docsDir, rankRel)), { recursive: true });
  writeFileSync(join(docsDir, rankRel), page({ locale, pageRel: rankRel, title: `${text.rankTitle} · ${text.siteTitle}`, pagesUrl, body: rankingsBody }), 'utf8');

  for (const item of ctx.items) {
    const rel = pageFile(locale, detailRelPath(item.id));
    mkdirSync(dirname(join(docsDir, rel)), { recursive: true });
    writeFileSync(join(docsDir, rel), page({
      locale,
      pageRel: rel,
      title: `${item.name} · ${text.siteTitle}`,
      pagesUrl,
      body: detailBody(item, snapshots, locale),
    }), 'utf8');
  }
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
  const ctx = {
    docsDir,
    pagesUrl: site.pagesUrl || '',
    repository: site.repository || '',
    active,
    missing,
    rankings,
    today,
    snapshots,
    items,
  };
  for (const locale of LOCALES) writeLocale(locale, ctx);

  const plugins = {
    name: 'awesome-antigravity-hub',
    repository: site.repository || null,
    pagesUrl: site.pagesUrl || null,
    updatedAt: registry.updatedAt || null,
    count: active.length,
    unavailableCount: missing.length,
    locales: LOCALES.map((locale) => ({ code: locale.code, htmlLang: locale.htmlLang, path: locale.siteDir ? `/${locale.siteDir}/` : '/' })),
    plugins: active.map((item) => ({
      id: item.id,
      name: item.name,
      repo: item.repo,
      page: detailRelPath(item.id).replace(/index\.html$/, ''),
      pages: Object.fromEntries(LOCALES.map((locale) => [locale.code, pageFile(locale, detailRelPath(item.id)).replace(/index\.html$/, '')])),
      category: item.category,
      summaryEn: summaryFor(item, 'en'),
      summaryZh: summaryFor(item, 'zh'),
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
  return { total: active.length, today, windowOk: rankings.windowOk, locales: LOCALES.map((locale) => locale.code) };
}

const isCli = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isCli) {
  const result = renderSite(ROOT);
  console.log(`已渲染 ${result.locales.join('、')} 站点：${result.total} 个可访问项目，数据日期 ${result.today}`);
}
