// 按语言表生成 GitHub Pages。每种语言一套发现页，不读取收件箱。
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildRankings, loadSnapshots } from './collect.mjs';
import { CATEGORY_ORDER, LOCALES, summaryFor } from './locales.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const CSS = `
:root { color-scheme: light; --ink: #121317; --muted: #45474d; --line: #e4e7ef; --paper: #f5f7fb; --card: #ffffff; --accent: #3186ff; --green: #00b95c; --gold: #fbbc04; --red: #fc413d; --ink-btn: #121317; }
* { box-sizing: border-box; }
body { margin: 0; font: 16px/1.55 "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; color: var(--ink); background-color: var(--paper); }
body::before { content: ""; position: fixed; inset: -18vh 0 auto; height: 78vh; z-index: -1; pointer-events: none; background: radial-gradient(ellipse 38% 46% at 8% 18%, rgba(49,134,255,.30), transparent 70%), radial-gradient(ellipse 32% 40% at 86% 0%, rgba(252,65,61,.16), transparent 68%), radial-gradient(ellipse 34% 40% at 96% 42%, rgba(0,185,92,.16), transparent 70%), radial-gradient(ellipse 26% 30% at 46% 6%, rgba(255,228,50,.24), transparent 72%); animation: ag-glow 16s ease-in-out infinite alternate; }
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
.topbar { position: sticky; top: 0; z-index: 2; background: rgba(255,255,255,.88); border-bottom: 1px solid var(--line); backdrop-filter: blur(10px); }
svg.icon { width: 16px; height: 16px; min-width: 16px; min-height: 16px; max-width: 16px; max-height: 16px; flex: 0 0 16px; display: block; overflow: hidden; }
.icon-fill { fill: currentColor; stroke: none; }
.mark { width: 28px; height: 28px; flex: none; display: block; }
.topbar-inner, main, .footer-inner { width: min(1080px, calc(100% - 32px)); margin: 0 auto; }
.topbar-inner { display: flex; flex-wrap: wrap; align-items: center; column-gap: 22px; row-gap: 8px; padding: 12px 0; }
.brand { display: inline-flex; align-items: center; gap: 8px; flex: none; color: var(--ink); font-weight: 700; text-decoration: none; white-space: nowrap; }
.brand:hover { text-decoration: none; color: var(--ink); }
nav { display: flex; flex: 1 1 auto; flex-wrap: wrap; align-items: center; gap: 16px; min-width: 0; }
nav a, .gh, .footer-inner a { display: inline-flex; align-items: center; gap: 6px; }
.bar-end { display: flex; flex: none; flex-wrap: nowrap; align-items: center; gap: 14px; margin-left: auto; }
.lang { display: flex; flex: none; flex-wrap: nowrap; align-items: center; gap: 10px; margin-left: 2px; padding-left: 14px; border-left: 1px solid var(--line); white-space: nowrap; }
.lang span { color: var(--ink); font-weight: 650; }
nav a, .lang a, .bar-end > a, .lang span { white-space: nowrap; }
nav a, .lang a, .bar-end > a:not(.submit) { color: var(--ink); text-decoration: none; transition: color .16s ease; }
nav a:hover, .lang a:hover, .bar-end > a:not(.submit):hover { color: var(--accent); }
.submit { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; line-height: 1; background: var(--ink-btn); transition: background .16s ease, transform .16s ease; }
.submit:hover { color: #fff; background: var(--accent); text-decoration: none; transform: translateY(-1px); }
main { padding: 28px 0 8px; }
h1 { font-size: 2rem; line-height: 1.25; margin: 0 0 8px; }
h2 { font-size: 1.25rem; margin: 28px 0 8px; }
.muted { color: var(--muted); }
.hero { max-width: 760px; }
.search { display: flex; align-items: center; gap: 8px; margin: 12px 0; padding: 4px 4px 4px 14px; background: var(--card); border: 1px solid var(--line); border-radius: 999px; transition: border-color .16s ease, box-shadow .16s ease; }
.search:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(49,134,255,.16); }
.search .icon { color: var(--muted); }
.search input { flex: 1; min-width: 0; border: 0; background: transparent; padding: 10px 0; font: inherit; outline: none; }
.search button, .submit { color: white; border: 0; border-radius: 999px; padding: 10px 16px; font: inherit; text-decoration: none; }
.search button { background: var(--ink-btn); transition: background .16s ease; }
.search button:hover { background: var(--accent); }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 16px; }
.chip { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--line); background: var(--card); color: var(--ink); text-decoration: none; border-radius: 999px; padding: 5px 12px; transition: border-color .16s ease, background .16s ease, transform .16s ease; }
.chip:hover { border-color: var(--cat, var(--accent)); color: var(--ink); text-decoration: none; transform: translateY(-1px); }
.chip .icon { color: var(--cat, var(--accent)); }
.stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 20px 0; }
.stat, .card, .rank, .metric-grid { background: var(--card); border: 1px solid var(--line); border-radius: 16px; }
.stat { padding: 16px; transition: transform .16s ease, box-shadow .16s ease, border-color .16s ease; }
.stat span { color: var(--muted); }
.stat-ico { width: 28px; height: 28px; min-width: 28px; display: inline-flex; align-items: center; justify-content: center; overflow: hidden; border-radius: 8px; background: rgba(49,134,255,.12); color: var(--accent); margin-bottom: 8px; }
.stat strong { display: block; font-size: 1.7rem; margin-top: 4px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px; align-items: stretch; }
.card { display: flex; flex-direction: column; padding: 14px 14px 14px 16px; min-width: 0; position: relative; overflow: hidden; transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease; }
.card::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--cat, var(--accent)); }
.card:hover, .stat:hover, .rank:hover { transform: translateY(-3px); box-shadow: 0 14px 30px rgba(18,19,23,.08); border-color: #c9d7f5; text-decoration: none; }
.cat-monitor-quota { --cat: #3186ff; }
.cat-cli-statusline { --cat: #00b95c; }
.cat-workflow-ui-enhance { --cat: #fc413d; }
.cat-skills-rules-hooks { --cat: #e0a100; }
.cat-dev-tools-mcp { --cat: #749bff; }
.cat-aggregator-directory { --cat: #537fc4; }
.cat-sdk-proxy-experimental { --cat: #45474d; }
.card h3, .card p { margin: 0; }
.card h3 { overflow-wrap: anywhere; }
.card h3 a, .card-actions a, .actions a { display: inline-flex; align-items: center; gap: 6px; }
.card-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; color: var(--muted); font-size: .85rem; }
.repo-id { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.stars { display: inline-flex; align-items: center; gap: 4px; flex: none; white-space: nowrap; font-variant-numeric: tabular-nums; color: var(--ink); }
.stars .icon { color: var(--gold); }
.summary { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.tags { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
.tag { font-size: .78rem; border-radius: 999px; padding: 2px 8px; background: #e8f1ff; color: #1d4f91; }
.tag.risk-high { background: #fde8e6; color: #b42318; }
.tag.risk-medium { background: #fff4d6; color: #7a5b00; }
.tag.risk-low { background: #e8f1ff; color: #1d4f91; }
.tag.risk-safe { background: #e5f8ee; color: #067647; }
.rank { display: grid; grid-template-columns: 3rem 1fr; gap: 4px 12px; padding: 12px 14px; margin: 8px 0; transition: transform .16s ease, box-shadow .16s ease, border-color .16s ease; }
.rank .n { font-variant-numeric: tabular-nums; color: var(--muted); }
.rank .metric { margin-left: .45rem; white-space: nowrap; }
.rank p { margin: 4px 0 0; }
.metric-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; padding: 12px; margin: 12px 0; }
.metric-grid div { display: flex; flex-direction: column; }
.metric-grid strong { font-size: 1.05rem; }
pre { white-space: pre-wrap; background: #eef2f8; padding: 10px 12px; border-radius: 8px; }
.spark { width: min(100%, 420px); color: var(--accent); }
table { width: 100%; border-collapse: collapse; background: var(--card); }
th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid var(--line); }
.banner { background: #fde8e4; border-radius: 12px; padding: 12px 14px; }
footer { margin-top: 28px; background: #eef2f8; border-top: 1px solid var(--line); }
.footer-inner { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; padding: 28px 0 40px; }
.footer-inner h2 { margin-top: 0; font-size: 1rem; }
.footer-inner a { display: flex; margin: 4px 0; }
.stat, .stat strong { color: inherit; text-decoration: none; }
.stat { display: block; }
.stat:hover { text-decoration: none; }
.stat strong { color: var(--accent); }
.chip.on { background: var(--ink); color: #fff; border-color: var(--ink); }
.chip.on .icon { color: #fff; }
.toolbar { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
.toolbar select, .board-tabs button, main button { font: inherit; border: 1px solid var(--line); background: var(--card); border-radius: 999px; padding: 8px 12px; }
.board-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0; }
.board-tabs button { transition: background .16s ease, color .16s ease, border-color .16s ease; }
.board-tabs button[aria-pressed="true"] { background: var(--ink); color: #fff; border-color: var(--ink); }
.actions, .card-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.card p.card-actions { margin-top: auto; padding-top: 8px; }
@media (max-width: 800px) {
  .bar-end { margin-left: 0; }
  .stat-grid, .footer-inner { grid-template-columns: 1fr 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  body::before, .card, .stat, .rank, .chip, .submit, .search, .board-tabs button, nav a { animation: none; transition: none; }
}
@keyframes ag-glow { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(2%, 12px, 0); } }
`;

const ICON_PATHS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  discover: '<circle cx="12" cy="12" r="9"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3 6.3-2.1z"/>',
  plugins: '<path d="M9 7V3h6v4"/><path d="M8 7h8v5a4 4 0 0 1-8 0V7z"/><path d="M12 16v5"/>',
  rank: '<path d="M4 19h16"/><path d="M7 16V9"/><path d="M12 16V5"/><path d="M17 16v-6"/>',
  categories: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
  data: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
  'monitor-quota': '<path d="M5 19a9 9 0 1 1 14 0"/><path d="m12 13 3-4"/>',
  'cli-statusline': '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="m8 9 3 2-3 2"/><path d="M13 15h4"/>',
  'workflow-ui-enhance': '<path d="M4 6h9"/><path d="M8 6v12"/><path d="M14 10h6"/><path d="M17 10v8"/>',
  'skills-rules-hooks': '<path d="M5 19.5A2.5 2.5 0 0 1 7.5 17H20"/><path d="M7.5 2H20v15H7.5A2.5 2.5 0 0 0 5 19.5V4.5A2.5 2.5 0 0 1 7.5 2z"/>',
  'dev-tools-mcp': '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4L15 12l-3-3 2.7-2.7z"/>',
  'aggregator-directory': '<path d="M8 6h12"/><path d="M8 12h12"/><path d="M8 18h12"/><path d="M4 6h.01"/><path d="M4 12h.01"/><path d="M4 18h.01"/>',
  'sdk-proxy-experimental': '<rect x="5" y="8" width="14" height="8" rx="1"/><path d="M8 8V5"/><path d="M12 8V5"/><path d="M16 8V5"/><path d="M8 19v-3"/><path d="M12 19v-3"/><path d="M16 19v-3"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>',
  shield: '<path d="M12 3 5 6v6c0 4.2 2.8 7.2 7 9 4.2-1.8 7-4.8 7-9V6l-7-3z"/><path d="m9 12 2 2 4-4"/>',
  alert: '<path d="M12 4 3 19h18L12 4z"/><path d="M12 9v5"/><path d="M12 17h.01"/>',
  pulse: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  star: '<path d="m12 3 2.6 5.4 6 .9-4.3 4.2 1 5.9L12 16.8 6.7 19.4l1-5.9L3.4 9.3l6-.9L12 3z"/>',
  github: '<path d="M12 .5C5.6.5.5 5.6.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.2.8-.6v-2.1c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.6-1.3-1.6-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.6 18.4.5 12 .5z"/>',
};
const FILL_ICONS = new Set(['star', 'github']);

function icon(name) {
  const body = ICON_PATHS[name];
  if (!body) return '';
  const fill = FILL_ICONS.has(name);
  return `<svg class="icon${fill ? ' icon-fill' : ''}" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"${fill ? ' fill="currentColor"' : ' fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"'}>${body}</svg>`;
}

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

function repoBase(repository) {
  return String(repository || '').replace(/\/$/, '');
}

function repoFile(repository, path) {
  const base = repoBase(repository);
  return base ? `${base}/blob/main/${path}` : '';
}

function submitHref(repository) {
  const base = repoBase(repository);
  return base ? `${base}/issues/new?template=submit-plugin.yml` : '';
}

function navLink(pageRel, locale, rel, label, iconName) {
  return `<a href="${relLink(pageRel, pageFile(locale, rel))}">${icon(iconName)}<span>${escapeHtml(label)}</span></a>`;
}

function page({ locale, pageRel, title, body, pagesUrl, repository }) {
  const text = locale.strings;
  const alternates = LOCALES.map((item) => {
    const href = absolutePage(pagesUrl, pageFile(item, pageRel.slice(sitePrefix(locale).length)));
    return href ? `<link rel="alternate" hreflang="${item.htmlLang}" href="${escapeHtml(href)}">` : '';
  }).filter(Boolean).join('\n  ');
  const xDefault = absolutePage(pagesUrl, pageFile(LOCALES[0], pageRel.slice(sitePrefix(locale).length)));
  const submit = submitHref(repository);
  const base = repoBase(repository);
  const github = base ? `<a class="gh" href="${escapeHtml(base)}">${icon('github')}<span>${escapeHtml(text.navGithub)}</span></a>` : '';
  const mark = relLink(pageRel, 'antigravity-icon.svg');
  const readme = repoFile(repository, locale.readme);
  const registryFile = repoFile(repository, 'data/registry.json');
  const triageFile = repoFile(repository, 'data/inbox-triage.md');
  const dailyWorkflow = base ? `${base}/actions/workflows/daily.yml` : '';
  return `<!DOCTYPE html>
<html lang="${locale.htmlLang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <link rel="icon" href="${mark}" type="image/svg+xml">
  <link rel="stylesheet" href="${relLink(pageRel, 'style.css')}?v=3">
  ${alternates}
  ${xDefault ? `<link rel="alternate" hreflang="x-default" href="${escapeHtml(xDefault)}">` : ''}
</head>
<body>
<div class="topbar"><div class="topbar-inner">
  <a class="brand" href="${relLink(pageRel, pageFile(locale, 'index.html'))}"><img class="mark" src="${mark}" alt="" width="28" height="28"><span>${escapeHtml(text.siteTitle)}</span></a>
  <nav>
    ${navLink(pageRel, locale, 'index.html', text.navDiscover, 'discover')}
    ${navLink(pageRel, locale, 'plugins/index.html', text.navPlugins, 'plugins')}
    ${navLink(pageRel, locale, 'rankings/index.html', text.navRank, 'rank')}
    ${navLink(pageRel, locale, 'categories/index.html', text.navCategories, 'categories')}
    <a href="${relLink(pageRel, 'plugins.json')}">${icon('data')}<span>${escapeHtml(text.navData)}</span></a>
  </nav>
  <div class="bar-end">
    ${github}
    ${submit ? `<a class="submit" href="${escapeHtml(submit)}">${icon('plus')}<span>${escapeHtml(text.navSubmit)}</span></a>` : ''}
    <div class="lang">${languageNav(locale, pageRel)}</div>
  </div>
</div></div>
<main>
${body}
</main>
<footer><div class="footer-inner">
  <div>
    <h2>${escapeHtml(text.footerBrowse)}</h2>
    ${navLink(pageRel, locale, 'index.html', text.navDiscover, 'discover')}
    ${navLink(pageRel, locale, 'plugins/index.html', text.navPlugins, 'plugins')}
    ${navLink(pageRel, locale, 'rankings/index.html', text.navRank, 'rank')}
    ${navLink(pageRel, locale, 'categories/index.html', text.navCategories, 'categories')}
  </div>
  <div>
    <h2>${escapeHtml(text.footerHow)}</h2>
    <p>${escapeHtml(text.howShort)}</p>
    ${submit ? `<a href="${escapeHtml(submit)}">${escapeHtml(text.navSubmit)}</a>` : ''}
  </div>
  <div>
    <h2>${escapeHtml(text.footerData)}</h2>
    ${github}
    ${readme ? `<a href="${escapeHtml(readme)}">${escapeHtml(text.readmeLink)}</a>` : ''}
    ${registryFile ? `<a href="${escapeHtml(registryFile)}">${escapeHtml(text.dataLink)}</a>` : ''}
    ${triageFile ? `<a href="${escapeHtml(triageFile)}">${escapeHtml(text.triageLink)}</a>` : ''}
    ${dailyWorkflow ? `<a href="${escapeHtml(dailyWorkflow)}">${escapeHtml(text.dailyWorkflow)}</a>` : ''}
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
  const github = item.repo ? `<a href="${escapeHtml(item.repo)}">${icon('github')}<span>${escapeHtml(text.navGithub)}</span></a>` : '';
  const cat = item.category ? ` cat-${escapeHtml(item.category)}` : '';
  return `<article class="card${cat}" data-id="${escapeHtml(item.id)}" data-name="${escapeHtml(item.name || '')}" data-category="${escapeHtml(item.category || '')}" data-stars="${typeof item.stars === 'number' ? String(item.stars) : ''}" data-pushed="${escapeHtml(item.lastPushedAt || '')}" data-risk="${escapeHtml(item.riskLevel || '')}" data-verified="${item.verified === true ? '1' : '0'}">
  <div class="card-top"><span class="repo-id">${escapeHtml(item.id)}</span><strong class="stars">${icon('star')}<span>${escapeHtml(stars)}</span></strong></div>
  <h3>${itemLink(item, pageRel, locale)}</h3>
  <div class="tags"><span class="${riskClass(item.riskLevel)}">${escapeHtml(risk)}</span><span class="tag">${escapeHtml(category)}</span></div>
  <p class="summary">${summary(item, locale)}</p>
  <p class="card-actions">${github}</p>
</article>`;
}

function cardGrid(items, pageRel, locale) {
  return `<div class="grid">${byStars(items).map((item) => pluginCard(item, pageRel, locale)).join('\n')}</div>`;
}

function chips(locale, active) {
  const text = locale.strings;
  const all = `<a class="chip" data-chip="" href="?">${icon('plugins')}<span>${escapeHtml(text.navPlugins)}</span></a>`;
  const rest = CATEGORY_ORDER.filter((id) => active.some((item) => item.category === id)).map((id) => {
    return `<a class="chip cat-${escapeHtml(id)}" data-chip="${escapeHtml(id)}" href="?category=${encodeURIComponent(id)}">${icon(id)}<span>${escapeHtml(locale.categories[id].title)}</span></a>`;
  }).join('');
  return `<div class="chips">${all}${rest}</div>`;
}

function searchForm(locale) {
  const text = locale.strings;
  return `<form class="search" method="get">
  ${icon('search')}
  <input id="search" type="search" name="q" placeholder="${escapeHtml(text.searchPlaceholder)}">
  <button type="submit">${escapeHtml(text.searchButton)}</button>
</form>
<label class="toolbar">${escapeHtml(text.sortLabel)}
  <select id="sort" name="sort">
    <option value="stars">${escapeHtml(text.sortStars)}</option>
    <option value="pushed">${escapeHtml(text.sortPushed)}</option>
    <option value="risk">${escapeHtml(text.sortRisk)}</option>
    <option value="name">${escapeHtml(text.sortName)}</option>
  </select>
</label>
<p class="muted" data-count data-count-template="${escapeHtml(text.resultCount)}"></p>`;
}

function catalogScript(pageRel) {
  const json = relLink(pageRel, 'plugins.json');
  return `<script>
const root = document.querySelector('[data-catalog]');
const empty = document.querySelector('[data-empty]');
const countEl = document.querySelector('[data-count]');
const input = document.querySelector('#search');
const sortEl = document.querySelector('#sort');
const grid = root && root.querySelector('.grid');
const RISK_RANK = { 'high-caution': 0, 'medium-caution': 1, 'low-caution': 2, safe: 3 };
function withinDays(date, today) {
  const end = Date.parse(today + 'T00:00:00Z');
  const start = Date.parse(String(date || '').slice(0, 10) + 'T00:00:00Z');
  if (Number.isNaN(end) || Number.isNaN(start)) return false;
  const diff = (end - start) / 86400000;
  return diff >= 0 && diff <= 30;
}
function writeParams(params) {
  const qs = params.toString();
  history.replaceState(null, '', qs ? location.pathname + '?' + qs : location.pathname);
}
function cardRecord(card) {
  const stars = card.dataset.stars;
  return {
    id: card.dataset.id || '',
    name: card.dataset.name || '',
    category: card.dataset.category || '',
    summaryEn: '',
    summaryZh: '',
    stars: stars === '' ? null : Number(stars),
    lastPushedAt: card.dataset.pushed || null,
    riskLevel: card.dataset.risk || '',
    verified: card.dataset.verified === '1',
  };
}
function apply(records) {
  if (!root || !grid) return;
  const params = new URLSearchParams(location.search);
  const q = (params.get('q') || '').trim().toLowerCase();
  const category = params.get('category') || '';
  const sort = params.get('sort') || 'stars';
  const verifiedOnly = params.get('verified') === '1';
  const cautionOnly = params.get('risk') === 'caution';
  const recentOnly = params.get('recent') === '1';
  const today = root.dataset.today || '';
  if (input && document.activeElement !== input) input.value = params.get('q') || '';
  if (sortEl) sortEl.value = ['stars', 'pushed', 'risk', 'name'].includes(sort) ? sort : 'stars';
  for (const chip of document.querySelectorAll('[data-chip]')) {
    chip.classList.toggle('on', (chip.dataset.chip || '') === category);
  }
  const byId = records || new Map();
  const shown = [];
  for (const card of root.querySelectorAll('[data-id]')) {
    const item = byId.get(String(card.dataset.id || '').toLowerCase()) || cardRecord(card);
    const blob = [item.name, item.id, item.summaryEn, item.summaryZh, item.category, card.textContent].join(' ').toLowerCase();
    let ok = true;
    if (category && item.category !== category) ok = false;
    if (q && !blob.includes(q)) ok = false;
    if (verifiedOnly && item.verified !== true) ok = false;
    if (cautionOnly && item.riskLevel !== 'medium-caution' && item.riskLevel !== 'high-caution') ok = false;
    if (recentOnly && !withinDays(item.lastPushedAt, today)) ok = false;
    card.hidden = !ok;
    if (ok) shown.push({ card, item });
  }
  shown.sort((a, b) => {
    if (sort === 'name') return String(a.item.name).localeCompare(String(b.item.name));
    if (sort === 'risk') return (RISK_RANK[a.item.riskLevel] ?? 9) - (RISK_RANK[b.item.riskLevel] ?? 9);
    if (sort === 'pushed') return String(b.item.lastPushedAt || '').localeCompare(String(a.item.lastPushedAt || ''));
    return (b.item.stars || 0) - (a.item.stars || 0);
  });
  for (const row of shown) grid.appendChild(row.card);
  if (countEl) countEl.textContent = String(countEl.dataset.countTemplate || '').replace('{n}', String(shown.length));
  if (empty) empty.hidden = shown.length > 0;
}
function boot(records) {
  apply(records);
  document.querySelector('form.search')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const params = new URLSearchParams(location.search);
    const q = (input?.value || '').trim();
    if (q) params.set('q', q); else params.delete('q');
    writeParams(params);
    apply(records);
  });
  input?.addEventListener('input', () => {
    const params = new URLSearchParams(location.search);
    const q = input.value.trim();
    if (q) params.set('q', q); else params.delete('q');
    writeParams(params);
    apply(records);
  });
  sortEl?.addEventListener('change', () => {
    const params = new URLSearchParams(location.search);
    if (sortEl.value && sortEl.value !== 'stars') params.set('sort', sortEl.value); else params.delete('sort');
    writeParams(params);
    apply(records);
  });
  for (const chip of document.querySelectorAll('[data-chip]')) {
    chip.addEventListener('click', (event) => {
      event.preventDefault();
      const params = new URLSearchParams(location.search);
      const value = chip.dataset.chip || '';
      if (value) params.set('category', value); else params.delete('category');
      writeParams(params);
      apply(records);
    });
  }
}
fetch(${JSON.stringify(json)}).then((res) => res.json()).then((data) => {
  const records = new Map((data.plugins || []).map((item) => [String(item.id).toLowerCase(), item]));
  boot(records);
}).catch(() => boot(null));
</script>`;
}

function statLink(pageRel, locale, query, label, value, iconName) {
  const href = `${relLink(pageRel, pageFile(locale, 'plugins/index.html'))}${query ? `?${query}` : ''}`;
  return `<a class="stat" href="${href}"><span class="stat-ico">${icon(iconName)}</span><span>${escapeHtml(label)}</span><strong>${value}</strong></a>`;
}

function funnelLine(locale, status, repository) {
  if (!status || typeof status.registryCount !== 'number' || typeof status.inboxCount !== 'number') return '';
  const text = locale.strings.funnel
    .replace('{listed}', String(status.registryCount))
    .replace('{inbox}', String(status.inboxCount));
  const triage = repoFile(repository, 'data/inbox-triage.md');
  const daily = repoBase(repository) ? `${repoBase(repository)}/actions/workflows/daily.yml` : '';
  const links = [
    triage ? `<a href="${escapeHtml(triage)}">${escapeHtml(locale.strings.triageLink)}</a>` : '',
    daily ? `<a href="${escapeHtml(daily)}">${escapeHtml(locale.strings.dailyWorkflow)}</a>` : '',
  ].filter(Boolean).join(' · ');
  return `<p class="funnel">${escapeHtml(text)}${links ? ` ${links}` : ''}</p>`;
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
  return rows.map((item, index) => `<article class="rank"><span class="n">${String(index + 1).padStart(2, '0')}</span><div>${itemLink(item, pageRel, locale)}<span class="muted metric">${metric(item)}</span><p>${summary(item, locale)}</p></div></article>`).join('\n');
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

function detailBody(item, snapshots, locale, pageRel, active) {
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
  const buttons = [`<a class="submit" href="${escapeHtml(item.repo || '')}">${icon('github')}<span>${escapeHtml(text.openGithub)}</span></a>`];
  if (openvsxPage) buttons.push(`<a class="submit" href="${escapeHtml(openvsxPage)}">${escapeHtml(text.openVsx)}</a>`);
  const related = byStars((active || []).filter((other) => other.id !== item.id && other.category && other.category === item.category)).slice(0, 3);
  const relatedHtml = related.length ? `<h2>${escapeHtml(text.related)}</h2>${cardGrid(related, pageRel, locale)}` : '';
  return `${unavailable ? `<p class="banner">${escapeHtml(text.unavailableIntro)}</p>` : ''}
<h1>${escapeHtml(item.name)}</h1>
<p>${summary(item, locale)}</p>
<div class="actions">${buttons.join('')}</div>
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
<p><button type="button" data-copy>${escapeHtml(text.copyInstall)}</button></p>
<pre id="install-cmd">${escapeHtml(item.installCmd || text.seeReadme)}</pre>
<script>
document.querySelector('[data-copy]')?.addEventListener('click', () => {
  const cmd = document.querySelector('#install-cmd')?.textContent || '';
  const button = document.querySelector('[data-copy]');
  navigator.clipboard?.writeText(cmd).then(() => { if (button) button.textContent = ${JSON.stringify(text.copied)}; }).catch(() => {});
});
</script>
<p>${escapeHtml(text.notExecuted)}${item.archived ? ` ${escapeHtml(text.archived)}` : ''}</p>
<p>${escapeHtml(text.openVsx)}: ${openvsx}${item.releaseTag ? ` · ${escapeHtml(text.latestRelease)} ${escapeHtml(item.releaseTag)}` : ''}</p>
${relatedHtml}`;
}

function writePage(docsDir, rel, html) {
  mkdirSync(dirname(join(docsDir, rel)), { recursive: true });
  writeFileSync(join(docsDir, rel), html, 'utf8');
}

function catalogBlock(pageRel, locale, active, today) {
  return `${searchForm(locale)}
${chips(locale, active)}
<div data-catalog data-today="${escapeHtml(today)}">
${cardGrid(active, pageRel, locale)}
</div>
<p class="muted" data-empty hidden>${escapeHtml(locale.strings.filterEmpty)}</p>
${catalogScript(pageRel)}`;
}

function boardScript() {
  return `<script>
const tabs = document.querySelectorAll('[data-board]');
const panels = document.querySelectorAll('[data-board-panel]');
function showBoard(id) {
  for (const tab of tabs) tab.setAttribute('aria-pressed', tab.dataset.board === id ? 'true' : 'false');
  for (const panel of panels) panel.hidden = panel.dataset.boardPanel !== id;
}
for (const tab of tabs) tab.addEventListener('click', () => showBoard(tab.dataset.board));
</script>`;
}

function writeLocale(locale, ctx) {
  const { docsDir, pagesUrl, repository, active, rankings, today, snapshots, items, status } = ctx;
  const text = locale.strings;
  const shell = (pageRel, title, body) => page({ locale, pageRel, title, body, pagesUrl, repository });
  const verified = active.filter((item) => item.verified === true).length;
  const caution = active.filter((item) => item.riskLevel === 'medium-caution' || item.riskLevel === 'high-caution').length;
  const recent = active.filter((item) => within30(item.lastPushedAt, today)).length;
  const homeRel = pageFile(locale, 'index.html');
  writePage(docsDir, homeRel, shell(homeRel, text.siteTitle, `<section class="hero">
<h1>${escapeHtml(text.heroTitle)}</h1>
<p>${escapeHtml(text.heroLead)}</p>
${funnelLine(locale, status, repository)}
</section>
<section class="stat-grid">
  ${statLink(homeRel, locale, '', text.activeStat, active.length, 'plugins')}
  ${statLink(homeRel, locale, 'verified=1', text.verifiedStat, verified, 'shield')}
  ${statLink(homeRel, locale, 'risk=caution', text.cautionStat, caution, 'alert')}
  ${statLink(homeRel, locale, 'recent=1', text.recentStat, recent, 'pulse')}
</section>
<p class="muted">${escapeHtml(text.asOf)} ${escapeHtml(today)}</p>
<h2>${escapeHtml(text.featuredHeading)}</h2>
${catalogBlock(homeRel, locale, active, today)}`));

  const pluginsRel = pageFile(locale, 'plugins/index.html');
  writePage(docsDir, pluginsRel, shell(pluginsRel, `${text.navPlugins} · ${text.siteTitle}`, `<h1>${escapeHtml(text.navPlugins)}</h1>
${catalogBlock(pluginsRel, locale, active, today)}`));

  const categoriesRel = pageFile(locale, 'categories/index.html');
  const categoryList = CATEGORY_ORDER.filter((id) => active.some((item) => item.category === id)).map((id) => {
    const count = active.filter((item) => item.category === id).length;
    return `<article class="card cat-${escapeHtml(id)}"><h3><a href="${relLink(categoriesRel, pageFile(locale, categoryRel(id)))}">${icon(id)}<span>${escapeHtml(locale.categories[id].title)}</span></a></h3><p class="muted">${escapeHtml(locale.categories[id].desc)} ${count}</p></article>`;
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
  const boards = [
    ['stars', text.starsBoard, rankList(rankings.stars, rankRel, locale, (item) => `${formatCount(item.stars, locale)} Star`)],
    ['star-week', text.starWeek, `${windowNote(rankings, locale)}${rankings.windowOk ? deltaList(rankings.starWeek, rankRel, locale, 'Star') : ''}`],
    ['openvsx', text.openvsxBoard, rankings.openvsx.length ? rankList(rankings.openvsx, rankRel, locale, (item) => `${formatCount(item.openvsxDownloads, locale)} ${text.downloads}`) : `<p class="muted">${escapeHtml(text.noOpenVsx)}</p>`],
    ['openvsx-week', text.openvsxWeek, `${windowNote(rankings, locale)}${rankings.windowOk ? deltaList(rankings.openvsxWeek, rankRel, locale, text.downloads) : ''}`],
    ['activity', text.activityBoard, rankList(rankings.activity, rankRel, locale, (item) => `${text.pushed} ${item.lastPushedAt || locale.missing} · ${text.commits} ${commitsValue(item, locale)}`)],
    ['newest', text.newestBoard, rankList(rankings.newest, rankRel, locale, (item) => `${text.added} ${item.addedAt || locale.missing}`)],
    ['risk', text.riskBoard, `<p class="muted">${escapeHtml(text.riskBoardNote)}</p>${rankList(rankings.risk, rankRel, locale, (item) => locale.risk[item.riskLevel]?.short || text.unrated)}`],
  ];
  const rankingsBody = `<h1>${escapeHtml(text.rankTitle)}</h1>
<p class="muted">${escapeHtml(text.asOf)} ${escapeHtml(today)}. ${escapeHtml(text.rankLead)}</p>
<div class="board-tabs">${boards.map(([id, label], index) => `<button type="button" data-board="${id}" aria-pressed="${index === 0 ? 'true' : 'false'}">${escapeHtml(label)}</button>`).join('')}</div>
${boards.map(([id, label, body], index) => `<section id="${id}" data-board-panel="${id}"${index === 0 ? '' : ' hidden'}><h2>${escapeHtml(label)}</h2>${body}</section>`).join('\n')}
${boardScript()}`;
  writePage(docsDir, rankRel, shell(rankRel, `${text.rankTitle} · ${text.siteTitle}`, rankingsBody));

  for (const item of items) {
    const rel = pageFile(locale, detailRelPath(item.id));
    writePage(docsDir, rel, shell(rel, `${item.name} · ${text.siteTitle}`, detailBody(item, snapshots, locale, rel, active)));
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
  copyFileSync(join(ROOT, 'assets/antigravity-icon.svg'), join(docsDir, 'antigravity-icon.svg'));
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
    status: readJson(join(rootDir, 'data/daily-status.json'), null),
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
      verified: item.verified === true,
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
