// 多源发现脚本：查询 GitHub Search API 与 Open VSX API，过滤已收录与黑名单仓库。
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const GITHUB_QUERIES = [
  'antigravity plugin in:name,description,topics',
  'antigravity-ide in:name,description,topics',
  'agy-capsule in:name,description',
  'antigravity quota OR skills in:name,description',
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function searchGitHub(query, token, page) {
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=updated&per_page=20&page=${page}`;
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'awesome-antigravity-hub',
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  let res = await fetch(url, { headers, signal: AbortSignal.timeout(10000) });
  if ((res.status === 403 || res.status === 429)) {
    await sleep(2000);
    res = await fetch(url, { headers, signal: AbortSignal.timeout(10000) });
  }
  if (!res.ok) throw new Error(`GitHub 搜索失败 (${res.status}): ${query}`);
  const data = await res.json();
  return (data.items || []).map((repo) => ({
    id: repo.full_name.toLowerCase(),
    name: repo.name,
    repo: repo.html_url,
    stars: repo.stargazers_count,
    lastPushedAt: repo.pushed_at?.slice(0, 10) || null,
    license: repo.license?.spdx_id || null,
    description: repo.description || '',
    source: 'github',
  }));
}

async function searchOpenVsx() {
  const url = 'https://open-vsx.org/api/-/search?query=antigravity&size=50';
  const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`Open VSX 搜索失败 (${res.status})`);
  const data = await res.json();
  return (data.extensions || []).map((ext) => ({
    id: `${ext.namespace}.${ext.name}`.toLowerCase(),
    name: ext.displayName || ext.name,
    openvsx: `${ext.namespace}.${ext.name}`,
    repo: ext.repository || `https://open-vsx.org/extension/${ext.namespace}/${ext.name}`,
    version: ext.version || null,
    description: ext.description || '',
    source: 'open-vsx',
  }));
}

export async function runDiscovery({ registryPath = join(ROOT, 'data/registry.json'), blocklistPath = join(ROOT, 'data/blocklist.json'), dryRun = false } = {}) {
  const registry = JSON.parse(readFileSync(registryPath, 'utf8'));
  const blocklist = JSON.parse(readFileSync(blocklistPath, 'utf8'));
  const knownIds = new Set(registry.items.map((item) => item.id.toLowerCase()));
  const knownRepos = new Set(registry.items.map((item) => item.repo.toLowerCase()));
  const blockedIds = new Set((blocklist.excludedRepos || []).map((item) => item.id.toLowerCase()));

  if (dryRun) {
    return { dryRun: true, knownCount: knownIds.size, blockedCount: blockedIds.size, candidates: [] };
  }

  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
  const discovered = new Map();

  for (const query of GITHUB_QUERIES) {
    for (const page of [1, 2]) {
      if (page > 1) await sleep(400);
      const items = await searchGitHub(query, token, page);
      for (const item of items) {
        if (knownIds.has(item.id) || knownRepos.has(item.repo.toLowerCase()) || blockedIds.has(item.id)) continue;
        if (!discovered.has(item.id)) discovered.set(item.id, item);
      }
      if (items.length < 20) break;
    }
  }

  const vsxItems = await searchOpenVsx();
  for (const item of vsxItems) {
    if (knownIds.has(item.id) || knownRepos.has(item.repo.toLowerCase()) || blockedIds.has(item.id)) continue;
    if (!discovered.has(item.id)) discovered.set(item.id, item);
  }

  return {
    dryRun: false,
    knownCount: knownIds.size,
    blockedCount: blockedIds.size,
    candidates: [...discovered.values()],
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
