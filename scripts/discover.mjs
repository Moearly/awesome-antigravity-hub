// 多源发现脚本：查询 GitHub Search API 与 Open VSX API，过滤已收录与黑名单仓库。
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { canonicalRepo, githubSlug, selfRepoSlugs } from './collect.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PAGE_SIZE = 100;
const MAX_PAGES = 3;
const REQUEST_GAP_MS = 2100;

// 限定词必须包住整个查询。`a OR b in:name` 会被 GitHub 解析成 (a) OR (b in:name)。
export const GITHUB_QUERIES = [
  { q: 'antigravity in:name,description,topics', sort: 'stars' },
  { q: 'antigravity in:name,description,topics', sort: 'updated' },
  { q: 'agy in:name,description,topics', sort: 'updated' },
  { q: 'topic:antigravity', sort: 'stars' },
];

export function mentionsAntigravity(item) {
  const topics = Array.isArray(item?.topics) ? item.topics.join(' ') : '';
  const text = `${item?.name || ''} ${item?.id || ''} ${item?.description || ''} ${item?.repo || ''} ${topics}`.toLowerCase();
  return /antigravity|\bagy\b/.test(text);
}

function sleep(ms) {
  return new Promise((done) => setTimeout(done, ms));
}

async function githubGet(url, token) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'awesome-antigravity-hub',
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  let res = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
  if (res.status === 403 || res.status === 429) {
    await sleep(REQUEST_GAP_MS);
    res = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
  }
  return res;
}

async function searchGitHub(query, sort, token, page) {
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=${encodeURIComponent(sort)}&per_page=${PAGE_SIZE}&page=${page}`;
  const res = await githubGet(url, token);
  if (!res.ok) throw new Error(`GitHub 搜索失败 (${res.status}): ${query}`);
  const data = await res.json();
  const items = (data.items || []).map((repo) => ({
    id: String(repo.full_name || '').toLowerCase(),
    name: repo.name,
    repo: repo.html_url,
    stars: repo.stargazers_count,
    lastPushedAt: repo.pushed_at?.slice(0, 10) || null,
    license: repo.license?.spdx_id || null,
    description: repo.description || '',
    topics: repo.topics || [],
    source: 'github',
  }));
  return { items, total: Number(data.total_count) || items.length };
}

async function searchQuery(query, sort, token) {
  const all = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    if (page > 1) await sleep(REQUEST_GAP_MS);
    const { items, total } = await searchGitHub(query, sort, token, page);
    all.push(...items);
    if (items.length < PAGE_SIZE || page * PAGE_SIZE >= total) break;
  }
  return all;
}

async function searchOpenVsx() {
  const all = [];
  for (let offset = 0; offset < 200; offset += 50) {
    if (offset > 0) await sleep(400);
    const url = `https://open-vsx.org/api/-/search?query=antigravity&size=50&offset=${offset}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`Open VSX 搜索失败 (${res.status})`);
    const data = await res.json();
    const items = (data.extensions || []).map((ext) => ({
      id: `${ext.namespace}.${ext.name}`.toLowerCase(),
      name: ext.displayName || ext.name,
      openvsx: `${ext.namespace}.${ext.name}`,
      repo: ext.repository || `https://open-vsx.org/extension/${ext.namespace}/${ext.name}`,
      version: ext.version || null,
      description: ext.description || '',
      source: 'open-vsx',
    }));
    all.push(...items);
    if (items.length < 50) break;
  }
  return all;
}

function preferId(previous, next) {
  const left = String(previous?.id || '');
  const right = String(next?.id || '');
  if (left.includes('/') && !right.includes('/')) return left;
  if (right.includes('/') && !left.includes('/')) return right;
  return left || right;
}

export async function runDiscovery({ registryPath = join(ROOT, 'data/registry.json'), blocklistPath = join(ROOT, 'data/blocklist.json'), dryRun = false } = {}) {
  const registry = JSON.parse(readFileSync(registryPath, 'utf8'));
  const blocklist = JSON.parse(readFileSync(blocklistPath, 'utf8'));
  const knownIds = new Set((registry.items || []).map((item) => String(item.id).toLowerCase()));
  const knownRepos = new Set((registry.items || []).map((item) => canonicalRepo(item.repo)));
  const blockedIds = new Set([
    ...(blocklist.excludedRepos || []).map((item) => String(item.id).toLowerCase()),
    ...selfRepoSlugs(resolve(dirname(registryPath), '..')),
  ]);

  if (dryRun) {
    return { dryRun: true, knownCount: knownIds.size, blockedCount: blockedIds.size, candidates: [], discoverError: null };
  }

  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
  const discovered = new Map();
  const errors = [];

  const isKnown = (item) => {
    const id = String(item.id || '').toLowerCase();
    const slug = githubSlug(item.repo);
    if ((id && (knownIds.has(id) || blockedIds.has(id))) || (slug && (knownIds.has(slug) || blockedIds.has(slug)))) {
      return true;
    }
    const canon = canonicalRepo(item.repo);
    return Boolean(canon) && knownRepos.has(canon);
  };

  const absorb = (item) => {
    if (!mentionsAntigravity(item) || isKnown(item)) return;
    const key = githubSlug(item.repo) || String(item.id || '').toLowerCase();
    if (!key) return;
    const prev = discovered.get(key);
    if (!prev) {
      discovered.set(key, item);
      return;
    }
    discovered.set(key, {
      ...prev,
      ...item,
      id: preferId(prev, item),
      name: prev.name || item.name,
      repo: githubSlug(prev.repo) ? prev.repo : item.repo,
      stars: typeof item.stars === 'number' ? item.stars : prev.stars,
      description: item.description || prev.description,
      openvsx: item.openvsx || prev.openvsx,
      source: prev.source === 'github' || item.source === 'github' ? 'github' : item.source,
    });
  };

  for (let index = 0; index < GITHUB_QUERIES.length; index += 1) {
    const query = GITHUB_QUERIES[index];
    try {
      if (index > 0) await sleep(REQUEST_GAP_MS);
      const items = await searchQuery(query.q, query.sort, token);
      for (const item of items) absorb(item);
    } catch (error) {
      errors.push(error.message);
    }
  }

  try {
    await sleep(400);
    for (const item of await searchOpenVsx()) absorb(item);
  } catch (error) {
    errors.push(error.message);
  }

  return {
    dryRun: false,
    knownCount: knownIds.size,
    blockedCount: blockedIds.size,
    candidates: [...discovered.values()],
    discoverError: errors.join('；') || null,
  };
}

const isCli = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isCli) {
  const dryRun = process.argv.includes('--dry-run');
  const outIdx = process.argv.indexOf('--out');
  const outPath = outIdx >= 0 ? process.argv[outIdx + 1] : '';
  const result = await runDiscovery({ dryRun });
  if (outPath) {
    writeFileSync(outPath, JSON.stringify(result, null, 2) + '\n', 'utf8');
    console.log(`已写入 ${result.candidates.length} 个候选项目到 ${outPath}`);
  } else {
    console.log(JSON.stringify(result, null, 2));
  }
}
