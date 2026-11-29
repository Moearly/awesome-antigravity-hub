// 按语言表生成 GitHub Pages。每种语言一套发现页，不读取收件箱。
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildRankings, loadSnapshots } from './collect.mjs';
import { CATEGORY_ORDER, LOCALES, summaryFor } from './locales.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const CSS = `
:root { color-scheme: light; --ink: #17211c; --muted: #5c675f; --line: #d7e2db; --paper: #f3f7f4; --card: #ffffff; --accent: #0f6b4c; }
* { box-sizing: border-box; }
body { margin: 0; font: 16px/1.55 "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; color: var(--ink); background-color: var(--paper); background-image: linear-gradient(rgba(15,107,76,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(15,107,76,.05) 1px, transparent 1px); background-size: 28px 28px; }
a { color: var(--accent); }
.topbar { position: sticky; top: 0; z-index: 2; background: rgba(243,247,244,.94); border-bottom: 1px solid var(--line); backdrop-filter: blur(8px); }
.topbar-inner, main, .footer-inner { width: min(1080px, calc(100% - 32px)); margin: 0 auto; }
.topbar-inner { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; padding: 12px 0; }
.brand { color: var(--ink); font-weight: 700; text-decoration: none; }
nav, .lang { display: flex; flex-wrap: wrap; gap: 14px; }
nav a, .lang a { color: var(--ink); text-decoration: none; }
nav a:hover, .lang a:hover { color: var(--accent); }
main { padding: 28px 0 8px; }
h1 { font-size: 2rem; line-height: 1.25; margin: 0 0 8px; }
h2 { font-size: 1.25rem; margin: 28px 0 8px; }
.muted { color: var(--muted); }
.hero { max-width: 760px; }
.search { display: flex; gap: 8px; margin: 16px 0; }
.search input { flex: 1; border: 1px solid var(--line); border-radius: 999px; padding: 12px 16px; font: inherit; background: var(--card); }
.search button, .submit { background: var(--accent); color: white; border: 0; border-radius: 999px; padding: 10px 16px; font: inherit; text-decoration: none; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 16px; }
.chip { display: inline-block; border: 1px solid var(--line); background: var(--card); color: var(--ink); text-decoration: none; border-radius: 999px; padding: 4px 12px; }
.stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 20px 0; }
.stat, .card, .rank, .metric-grid { background: var(--card); border: 1px solid var(--line); border-radius: 16px; }
.stat { padding: 16px; }
.stat span { color: var(--muted); }
.stat strong { display: block; font-size: 1.7rem; margin-top: 4px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px; }
.card { padding: 14px; }
.card h3, .card p { margin: 0; }
.card-top { display: flex; justify-content: space-between; gap: 8px; color: var(--muted); font-size: .9rem; }
.tags { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
.tag { font-size: .78rem; border-radius: 999px; padding: 2px 8px; background: #e7f3ec; color: var(--accent); }
.tag.risk-high { background: #fde8e4; color: #9f2a1f; }
.tag.risk-medium { background: #fff4d6; color: #7a5b00; }
.tag.risk-low { background: #e7f0fb; color: #1f4f8a; }
.tag.risk-safe { background: #e7f3ec; color: var(--accent); }
.rank { display: grid; grid-template-columns: 3rem 1fr; gap: 4px 12px; padding: 12px 14px; margin: 8px 0; }
.rank .n { font-variant-numeric: tabular-nums; color: var(--muted); }
.rank p { margin: 4px 0 0; }
.metric-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; padding: 12px; margin: 12px 0; }
.metric-grid div { display: flex; flex-direction: column; }
.metric-grid strong { font-size: 1.05rem; }
pre { white-space: pre-wrap; background: #eef3ef; padding: 10px 12px; border-radius: 8px; }
.spark { width: min(100%, 420px); color: var(--accent); }
table { width: 100%; border-collapse: collapse; background: var(--card); }
th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid var(--line); }
.banner { background: #fde8e4; border-radius: 12px; padding: 12px 14px; }
footer { margin-top: 28px; background: #e7f0ea; border-top: 1px solid var(--line); }
.footer-inner { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; padding: 28px 0 40px; }
.footer-inner h2 { margin-top: 0; font-size: 1rem; }
.footer-inner a { display: block; margin: 4px 0; }
@media (max-width: 800px) {
  .stat-grid, .footer-inner { grid-template-columns: 1fr 1fr; }
}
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

function categoryRel(id) {
  return `c/${id}/index.html`;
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

function submitHref(repository) {
  if (!repository) return '';
  return `${String(repository).replace(/\/$/, '')}/issues/new?template=submit-plugin.yml`;
}

function navLink(pageRel, locale, rel, label) {
  return `<a href="${relLink(pageRel, pageFile(locale, rel))}">${escapeHtml(label)}</a>`;
}

function page({ locale, pageRel, title, body, pagesUrl, repository }) {
  const text = locale.strings;
  const alternates = LOCALES.map((item) => {
    const href = absolutePage(pagesUrl, pageFile(item, pageRel.slice(sitePrefix(locale).length)));
    return href ? `<link rel="alternate" hreflang="${item.htmlLang}" href="${escapeHtml(href)}">` : '';
  }).filter(Boolean).join('\n  ');
  const xDefault = absolutePage(pagesUrl, pageFile(LOCALES[0], pageRel.slice(sitePrefix(locale).length)));
  const submit = submitHref(repository);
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
<div class="topbar"><div class="topbar-inner">
  <a class="brand" href="${relLink(pageRel, pageFile(locale, 'index.html'))}">${escapeHtml(text.siteTitle)}</a>
  <nav>
    ${navLink(pageRel, locale, 'index.html', text.navDiscover)}
    ${navLink(pageRel, locale, 'plugins/index.html', text.navPlugins)}
    ${navLink(pageRel, locale, 'rankings/index.html', text.navRank)}
    ${navLink(pageRel, locale, 'categories/index.html', text.navCategories)}
    <a href="${relLink(pageRel, 'plugins.json')}">${escapeHtml(text.navData)}</a>
    ${submit ? `<a class="submit" href="${escapeHtml(submit)}">${escapeHtml(text.navSubmit)}</a>` : ''}
  </nav>
  <div class="lang">${languageNav(locale, pageRel)}</div>
</div></div>
<main>
${body}
</main>
<footer><div class="footer-inner">
  <div>
    <h2>${escapeHtml(text.footerBrowse)}</h2>
    ${navLink(pageRel, locale, 'index.html', text.navDiscover)}
    ${navLink(pageRel, locale, 'plugins/index.html', text.navPlugins)}
    ${navLink(pageRel, locale, 'rankings/index.html', text.navRank)}
    ${navLink(pageRel, locale, 'categories/index.html', text.navCategories)}
  </div>
  <div>
    <h2>${escapeHtml(text.footerHow)}</h2>
    <p>${escapeHtml(text.howShort)}</p>
    ${submit ? `<a href="${escapeHtml(submit)}">${escapeHtml(text.navSubmit)}</a>` : ''}
  </div>
  <div>
    <h2>${escapeHtml(text.footerData)}</h2>
    <a href="${relLink(pageRel, 'plugins.json')}">${escapeHtml(text.navData)}</a>
    <p>${escapeHtml(text.footer)}</p>
  </div>
</div></footer>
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

function byStars(items) {
  return items.slice().sort((a, b) => (b.stars || 0) - (a.stars || 0) || String(a.name).localeCompare(String(b.name)));
}

function riskClass(level) {
  if (level === 'high-caution') return 'tag risk-high';
  if (level === 'medium-caution') return 'tag risk-medium';
  if (level === 'low-caution') return 'tag risk-low';
  if (level === 'safe') return 'tag risk-safe';
  return 'tag';
}

function pluginCard(item, pageRel, locale) {
  const text = locale.strings;
  const category = locale.categories[item.category]?.title || item.category || text.unrated;
  const risk = locale.risk[item.riskLevel]?.short || text.unrated;
  const stars = typeof item.stars === 'number' ? `${formatCount(item.stars, locale)} Star` : locale.missing;
  return `<article class="card" data-id="${escapeHtml(item.id)}" data-category="${escapeHtml(item.category || '')}">
  <div class="card-top"><span>${escapeHtml(item.id)}</span><strong>${escapeHtml(stars)}</strong></div>
  <h3>${itemLink(item, pageRel, locale)}</h3>
  <div class="tags"><span class="${riskClass(item.riskLevel)}">${escapeHtml(risk)}</span><span class="tag">${escapeHtml(category)}</span></div>
  <p>${summary(item, locale)}</p>
</article>`;
}

function cardGrid(items, pageRel, locale) {
  return `<div class="grid">${byStars(items).map((item) => pluginCard(item, pageRel, locale)).join('\n')}</div>`;
}

function chips(pageRel, locale, active) {
  const text = locale.strings;
  const all = `<a class="chip" href="${relLink(pageRel, pageFile(locale, 'plugins/index.html'))}">${escapeHtml(text.navPlugins)}</a>`;
  const rest = CATEGORY_ORDER.filter((id) => active.some((item) => item.category === id)).map((id) => {
    const href = `${relLink(pageRel, pageFile(locale, 'plugins/index.html'))}?category=${encodeURIComponent(id)}`;
    return `<a class="chip" href="${href}">${escapeHtml(locale.categories[id].title)}</a>`;
  }).join('');
  return `<div class="chips">${all}${rest}</div>`;
}

function searchForm(pageRel, locale) {
  const text = locale.strings;
  const action = relLink(pageRel, pageFile(locale, 'plugins/index.html'));
  return `<form class="search" action="${action}" method="get">
  <input id="search" type="search" name="q" placeholder="${escapeHtml(text.searchPlaceholder)}">
  <button type="submit">${escapeHtml(text.searchButton)}</button>
</form>`;
}

function filterScript(pageRel) {
  const json = relLink(pageRel, 'plugins.json');
  return `<script>
const root = document.querySelector('[data-catalog]');
const empty = document.querySelector('[data-empty]');
const params = new URLSearchParams(location.search);
const q = (params.get('q') || '').trim().toLowerCase();
const category = params.get('category') || '';
fetch(${JSON.stringify(json)}).then((res) => res.json()).then((data) => {
  const allowed = new Set((data.plugins || []).filter((item) => {
    const blob = [item.name, item.id, item.summaryEn, item.summaryZh, item.category].join(' ').toLowerCase();
    if (category && item.category !== category) return false;
    if (q && !blob.includes(q)) return false;
    return true;
  }).map((item) => String(item.id).toLowerCase()));
  let shown = 0;
  for (const card of root.querySelectorAll('[data-id]')) {
    const ok = allowed.has(String(card.dataset.id || '').toLowerCase());
    card.hidden = !ok;
    if (ok) shown += 1;
  }
  if (empty) empty.hidden = shown > 0;
}).catch(() => { if (empty) empty.hidden = true; });
</script>`;
}

function within30(date, today) {
  const end = Date.parse(`${today}T00:00:00Z`);
  const start = Date.parse(`${String(date || '').slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(end) || Number.isNaN(start)) return false;
  const diff = (end - start) / 86400000;
  return diff >= 0 && diff <= 30;
}

function rankList(rows, pageRel, locale, metric) {
  if (!rows.length) return `<p class="muted">${escapeHtml(locale.strings.emptyBoard)}</p>`;
  return rows.map((item, index) => `<article class="rank"><span class="n">${String(index + 1).padStart(2, '0')}</span><div>${itemLink(item, pageRel, locale)} <span class="muted">${metric(item)}</span><p>${summary(item, locale)}</p></div></article>`).join('\n');
}

function deltaList(rows, pageRel, locale, noun) {
  if (!rows.length) return `<p class="muted">${escapeHtml(locale.strings.emptyDelta)}</p>`;
  return rows.map((row, index) => `<article class="rank"><span class="n">${String(index + 1).padStart(2, '0')}</span><div>${itemLink(row.item, pageRel, locale)} <span class="muted">${formatDelta(row.delta, locale)} (${formatCount(row.previous, locale)} → ${formatCount(row.current, locale)} ${escapeHtml(noun)})</span><p>${summary(row.item, locale)}</p></div></article>`).join('\n');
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
  const targets = (item.targets || []).map((target) => locale.targets[target] || target);
  const flags = (item.riskFlags || []).map((flag) => locale.flags[flag] || flag);
  const history = historyFor(snapshots, item.id);
  const rows = history.slice(-8).map((point) => `<tr><td>${escapeHtml(point.date)}</td><td>${unavailable ? escapeHtml(text.hiddenStars) : formatCount(point.stars, locale)}</td></tr>`).join('');
  const openvsxPage = openVsxPageUrl(item.openvsx);
  const openvsx = openvsxPage ? `<a href="${escapeHtml(openvsxPage)}">${escapeHtml(item.openvsx)}</a>` : escapeHtml(locale.missing);
  const risk = locale.risk[item.riskLevel]?.short || text.unrated;
  const category = locale.categories[item.category]?.title || item.category || text.unrated;
  const tags = [risk, category, ...targets, ...flags].map((tag, index) => `<span class="${index === 0 ? riskClass(item.riskLevel) : 'tag'}">${escapeHtml(tag)}</span>`).join('');
  return `${unavailable ? `<p class="banner">${escapeHtml(text.unavailableIntro)}</p>` : ''}
<h1>${escapeHtml(item.name)}</h1>
<p>${summary(item, locale)}</p>
<div class="tags">${tags}</div>
<p class="muted">${escapeHtml(text.added)} ${escapeHtml(item.addedAt || locale.missing)}</p>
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

function writePage(docsDir, rel, html) {
  mkdirSync(dirname(join(docsDir, rel)), { recursive: true });
  writeFileSync(join(docsDir, rel), html, 'utf8');
}

function writeLocale(locale, ctx) {
  const { docsDir, pagesUrl, repository, active, rankings, today, snapshots, items } = ctx;
  const text = locale.strings;
  const shell = (pageRel, title, body) => page({ locale, pageRel, title, body, pagesUrl, repository });
  const verified = active.filter((item) => item.verified === true).length;
  const caution = active.filter((item) => item.riskLevel === 'medium-caution' || item.riskLevel === 'high-caution').length;
  const recent = active.filter((item) => within30(item.lastPushedAt, today)).length;
  const homeRel = pageFile(locale, 'index.html');
  writePage(docsDir, homeRel, shell(homeRel, text.siteTitle, `<section class="hero">
<h1>${escapeHtml(text.heroTitle)}</h1>
<p>${escapeHtml(text.heroLead)}</p>
${searchForm(homeRel, locale)}
${chips(homeRel, locale, active)}
</section>
<section class="stat-grid">
  <article class="stat"><span>${escapeHtml(text.activeStat)}</span><strong>${active.length}</strong></article>
  <article class="stat"><span>${escapeHtml(text.verifiedStat)}</span><strong>${verified}</strong></article>
  <article class="stat"><span>${escapeHtml(text.cautionStat)}</span><strong>${caution}</strong></article>
  <article class="stat"><span>${escapeHtml(text.recentStat)}</span><strong>${recent}</strong></article>
</section>
<p class="muted">${escapeHtml(text.asOf)} ${escapeHtml(today)}</p>
<h2>${escapeHtml(text.featuredHeading)}</h2>
${cardGrid(active, homeRel, locale)}`));

  const pluginsRel = pageFile(locale, 'plugins/index.html');
  writePage(docsDir, pluginsRel, shell(pluginsRel, `${text.navPlugins} · ${text.siteTitle}`, `<h1>${escapeHtml(text.navPlugins)}</h1>
${searchForm(pluginsRel, locale)}
${chips(pluginsRel, locale, active)}
<div data-catalog>
${cardGrid(active, pluginsRel, locale)}
</div>
<p class="muted" data-empty hidden>${escapeHtml(text.filterEmpty)}</p>
${filterScript(pluginsRel)}`));

  const categoriesRel = pageFile(locale, 'categories/index.html');
  const categoryList = CATEGORY_ORDER.filter((id) => active.some((item) => item.category === id)).map((id) => {
    const count = active.filter((item) => item.category === id).length;
    return `<article class="card"><h3><a href="${relLink(categoriesRel, pageFile(locale, categoryRel(id)))}">${escapeHtml(locale.categories[id].title)}</a></h3><p class="muted">${escapeHtml(locale.categories[id].desc)} ${count}</p></article>`;
  }).join('\n');
  writePage(docsDir, categoriesRel, shell(categoriesRel, `${text.navCategories} · ${text.siteTitle}`, `<h1>${escapeHtml(text.categoriesHeading)}</h1>
<div class="grid">${categoryList}</div>`));

  for (const id of CATEGORY_ORDER) {
    const matched = active.filter((item) => item.category === id);
    if (!matched.length) continue;
    const rel = pageFile(locale, categoryRel(id));
    writePage(docsDir, rel, shell(rel, `${locale.categories[id].title} · ${text.siteTitle}`, `<h1>${escapeHtml(locale.categories[id].title)}</h1>
<p class="muted">${escapeHtml(locale.categories[id].desc)}</p>
${cardGrid(matched, rel, locale)}`));
  }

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
  writePage(docsDir, rankRel, shell(rankRel, `${text.rankTitle} · ${text.siteTitle}`, rankingsBody));

  for (const item of items) {
    const rel = pageFile(locale, detailRelPath(item.id));
    writePage(docsDir, rel, shell(rel, `${item.name} · ${text.siteTitle}`, detailBody(item, snapshots, locale)));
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
