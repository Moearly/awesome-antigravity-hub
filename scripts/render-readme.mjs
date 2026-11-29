// 按语言表渲染 README.md、README.zh.md 和分类页。正文随 registry 生成，不手改。
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CATEGORY_ORDER, LOCALES, summaryFor } from './locales.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function isUnavailable(item) {
  return item?.unavailable === true;
}

function readSite(rootDir) {
  try {
    return JSON.parse(readFileSync(join(rootDir, 'data/site.json'), 'utf8'));
  } catch {
    return {};
  }
}

function languageLine(locale) {
  return LOCALES.map((item) => (item.code === locale.code ? item.label : `[${item.label}](${item.readme})`)).join(' | ');
}

function targetsOf(item, locale) {
  return (item.targets || []).map((target) => locale.targets[target] || target).join(', ');
}

const RISK_COLOR = {
  safe: '2da44e',
  'low-caution': '0969da',
  'medium-caution': 'd4a017',
  'high-caution': 'cf222e',
};

function riskShort(item, locale) {
  return locale.risk[item.riskLevel]?.short || item.riskLevel || locale.strings.unrated;
}

function shieldPath(value) {
  return encodeURIComponent(String(value).replaceAll('-', '--').replaceAll('_', '__').replaceAll(' ', '_'));
}

function staticBadge(label, message, color) {
  const url = `https://img.shields.io/badge/${shieldPath(label)}-${shieldPath(message)}-${color}?style=flat-square`;
  return `![${label}: ${message}](${url})`;
}

function githubParts(repo) {
  const match = String(repo || '').match(/github\.com\/([^/\s]+)\/([^/\s#?]+)/i);
  if (!match) return null;
  return { owner: match[1], name: match[2].replace(/\.git$/, '') };
}

function statBadges(item) {
  const gh = githubParts(item.repo);
  if (!gh) return '';
  const parts = [];
  if (typeof item.stars === 'number') {
    parts.push(`![stars](https://img.shields.io/github/stars/${gh.owner}/${gh.name}?style=flat-square)`);
  }
  if (typeof item.forks === 'number') {
    parts.push(`![forks](https://img.shields.io/github/forks/${gh.owner}/${gh.name}?style=flat-square)`);
  }
  if (typeof item.openvsxDownloads === 'number') {
    parts.push(staticBadge('Open VSX', String(item.openvsxDownloads), '0969da'));
  }
  parts.push(`![last commit](https://img.shields.io/github/last-commit/${gh.owner}/${gh.name}?style=flat-square)`);
  return parts.join(' ');
}

function labelBadges(item, locale) {
  const text = locale.strings;
  const form = targetsOf(item, locale) || locale.missing;
  const category = locale.categories[item.category]?.title || item.category || text.unrated;
  return [
    staticBadge(text.badgeRisk, riskShort(item, locale), RISK_COLOR[item.riskLevel] || '8b949e'),
    staticBadge(text.badgeForm, form, '57606a'),
    staticBadge(text.badgeCategory, category, '0f6b4c'),
  ].join(' ');
}

function bullet(item, locale) {
  const summary = summaryFor(item, locale.code).replace(/\s+/g, ' ');
  return `- [${item.name}](${item.repo}) ${statBadges(item)}\n\n  ${labelBadges(item, locale)} ${summary}`;
}

function catalogBadges(locale, { activeCount, missingCount, updatedAt, site }) {
  const text = locale.strings;
  const home = siteHome(site.pagesUrl, locale) || '#catalog';
  const date = String(updatedAt || '').slice(0, 10) || locale.missing;
  const link = (label, message, color) => `[${staticBadge(label, message, color)}](${home})`;
  return [
    link(text.activeStat, String(activeCount), '0f6b4c'),
    link(text.missingStat, String(missingCount), '8b949e'),
    link(text.asOf, date, '0969da'),
  ].join(' ');
}

function fill(template, values) {
  return template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
}

function section(id, title, level = 2) {
  return `<a id="${id}"></a>\n\n${'#'.repeat(level)} ${title}`;
}

function siteHome(pagesUrl, locale) {
  if (!pagesUrl) return '';
  const base = String(pagesUrl).replace(/\/$/, '');
  return locale.siteDir ? `${base}/${locale.siteDir}/` : `${base}/`;
}

export function renderLocaleReadme(locale, { active, missing, site, updatedAt }) {
  const text = locale.strings;
  const used = CATEGORY_ORDER.filter((id) => active.some((item) => item.category === id));
  const toc = [
    `- [${text.riskHeading}](#risk)`,
    `- [${text.catalogHeading}](#catalog)`,
    ...used.map((id) => `  - [${locale.categories[id].title}](#${id})`),
    `- [${text.unavailableHeading}](#unavailable)`,
    `- [${text.howHeading}](#how)`,
    `- [${text.disclaimerHeading}](#disclaimer)`,
  ].join('\n');
  const sections = used.map((id) => {
    const category = locale.categories[id];
    const rows = active
      .filter((item) => item.category === id)
      .slice()
      .sort((a, b) => (b.stars || 0) - (a.stars || 0) || String(a.name).localeCompare(String(b.name)))
      .map((item) => bullet(item, locale));
    return `${section(id, category.title, 3)}\n\n${category.desc}\n\n${rows.join('\n')}`;
  }).join('\n\n');
  const unavailable = missing.length
    ? missing.map((item) => {
      const reason = item.unavailableReason === 'github-404' ? text.unavailable404 : text.unavailableOther;
      return `- [${item.name}](${item.repo}) — \`${item.id}\`. ${reason}`;
    }).join('\n')
    : text.missing;
  const links = [
    `[${text.dataLink}](./data/registry.json)`,
    site.pagesUrl ? `[${text.siteLink}](${siteHome(site.pagesUrl, locale)})` : '',
  ].filter(Boolean).join(' · ');
  return `# ${text.title}

${languageLine(locale)}

${text.tagline}

${catalogBadges(locale, { activeCount: active.length, missingCount: missing.length, updatedAt, site })}

${fill(text.countLine, { active: String(active.length), missing: String(missing.length) })} ${links}

${text.listingNote}

${section('contents', text.contents)}

${toc}

${section('risk', text.riskHeading)}

${text.riskIntro}

| ${locale.code === 'zh' ? '标签' : 'Label'} | ${locale.code === 'zh' ? '含义' : 'Meaning'} |
| :--- | :--- |
${Object.entries(locale.risk).map(([, value]) => `| ${value.short} | ${value.detail} |`).join('\n')}

${section('catalog', text.catalogHeading)}

${sections}

${section('unavailable', text.unavailableHeading)}

${text.unavailableIntro}

${unavailable}

${section('how', text.howHeading)}

${text.howBody}

${section('disclaimer', text.disclaimerHeading)}

${text.disclaimer}
`;
}

export function renderHubDocs(rootDir = ROOT) {
  const registry = JSON.parse(readFileSync(join(rootDir, 'data/registry.json'), 'utf8'));
  const site = readSite(rootDir);
  const items = registry.items || [];
  const active = items.filter((item) => !isUnavailable(item));
  const missing = items.filter((item) => isUnavailable(item));
  for (const locale of LOCALES) {
    writeFileSync(join(rootDir, locale.readme), renderLocaleReadme(locale, { active, missing, site, updatedAt: registry.updatedAt }), 'utf8');
    for (const id of CATEGORY_ORDER) {
      const matched = active.filter((item) => item.category === id);
      if (!matched.length) continue;
      const dir = locale.siteDir ? join(rootDir, 'categories', locale.siteDir) : join(rootDir, 'categories');
      mkdirSync(dir, { recursive: true });
      const page = `# ${locale.categories[id].title}

${locale.categories[id].desc}

${matched
  .slice()
  .sort((a, b) => (b.stars || 0) - (a.stars || 0) || String(a.name).localeCompare(String(b.name)))
  .map((item) => bullet(item, locale))
  .join('\n')}

[${locale.strings.back}](${locale.siteDir ? `../../${locale.readme}` : `../${locale.readme}`})
`;
      writeFileSync(join(dir, `${id}.md`), page, 'utf8');
    }
  }
  return { total: active.length, unavailable: missing.length, categories: CATEGORY_ORDER.filter((id) => active.some((item) => item.category === id)).length, locales: LOCALES.map((locale) => locale.code) };
}

const isCli = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isCli) {
  const res = renderHubDocs(ROOT);
  console.log(`已渲染 ${res.locales.join('、')} README 与 ${res.categories} 个分类（${res.total} 个可访问项目）`);
}
