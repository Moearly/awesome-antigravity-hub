// 刷新已收录 GitHub 仓库的详情指标。限流时停住并保留原数字；确认不存在才写 null。
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function headers(token) {
  const result = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'awesome-antigravity-hub',
  };
  if (token) result.Authorization = `Bearer ${token}`;
  return result;
}

async function getJson(url, token, fetchImpl) {
  const res = await fetchImpl(url, { headers: headers(token), signal: AbortSignal.timeout(10000) });
  if (res.status === 403 || res.status === 429) return { stop: true, status: res.status };
  if (!res.ok) return { stop: false, status: res.status, body: null };
  return { stop: false, status: res.status, body: await res.json() };
}

function clearGitHubMetrics(item) {
  item.stars = null;
  item.forks = null;
  item.openIssues = null;
  item.commits30d = null;
  item.commits30dCapped = false;
  item.releaseTag = null;
  item.releaseAt = null;
}

export function openVsxApiUrl(openvsx) {
  const raw = String(openvsx || '');
  const dot = raw.indexOf('.');
  if (dot <= 0 || dot === raw.length - 1) return null;
  return `https://open-vsx.org/api/${raw.slice(0, dot)}/${raw.slice(dot + 1)}`;
}

async function probeDetails(item, fullName, token, fetchImpl) {
  const release = await getJson(`https://api.github.com/repos/${fullName}/releases/latest`, token, fetchImpl);
  if (release.stop) return true;
  if (release.status === 404) {
    item.releaseTag = null;
    item.releaseAt = null;
  } else if (release.body) {
    item.releaseTag = release.body.tag_name || null;
    item.releaseAt = release.body.published_at?.slice(0, 10) || null;
  }

  const since = new Date(Date.now() - 30 * 86400000).toISOString();
  const commits = await getJson(
    `https://api.github.com/repos/${fullName}/commits?since=${encodeURIComponent(since)}&per_page=100`,
    token,
    fetchImpl,
  );
  if (commits.stop) return true;
  if (Array.isArray(commits.body)) {
    item.commits30d = commits.body.length;
    item.commits30dCapped = commits.body.length >= 100;
  }

  const vsxUrl = openVsxApiUrl(item.openvsx);
  if (!vsxUrl) return false;
  const vsxRes = await fetchImpl(vsxUrl, {
    headers: { Accept: 'application/json', 'User-Agent': 'awesome-antigravity-hub' },
    signal: AbortSignal.timeout(10000),
  });
  if (vsxRes.status === 403 || vsxRes.status === 429) return true;
  const vsx = vsxRes.ok
    ? { status: vsxRes.status, body: await vsxRes.json() }
    : { status: vsxRes.status, body: null };
  if (vsx.status === 404) {
    item.openvsxDownloads = null;
    item.openvsxVersion = null;
  } else if (vsx.body) {
    item.openvsxDownloads = typeof vsx.body.downloadCount === 'number' ? vsx.body.downloadCount : null;
    item.openvsxVersion = vsx.body.version || null;
  }
  return false;
}

export async function syncRegistryMetadata(registry, { token = '', fetchImpl = fetch, details = false } = {}) {
  const result = { updated: 0, failed: 0, skipped: 0, errors: [] };
  for (const item of registry.items || []) {
    const match = /^https:\/\/github\.com\/([^/]+\/[^/#?]+)/i.exec(item.repo || '');
    if (!match) {
      result.skipped += 1;
      continue;
    }
    let res;
    try {
      res = await fetchImpl(`https://api.github.com/repos/${match[1]}`, {
        headers: headers(token),
        signal: AbortSignal.timeout(10000),
      });
    } catch (error) {
      result.failed += 1;
      result.errors.push({ id: item.id, status: 0, message: error.message });
      continue;
    }
    if (!res.ok) {
      result.failed += 1;
      result.errors.push({ id: item.id, status: res.status });
      if (res.status === 404) {
        item.unavailable = true;
        item.unavailableReason = 'github-404';
        clearGitHubMetrics(item);
      }
      if (res.status === 403 || res.status === 429) break;
      continue;
    }
    item.unavailable = false;
    item.unavailableReason = null;
    const info = await res.json();
    item.stars = info.stargazers_count;
    item.forks = typeof info.forks_count === 'number' ? info.forks_count : null;
    item.openIssues = typeof info.open_issues_count === 'number' ? info.open_issues_count : null;
    item.lastPushedAt = info.pushed_at?.slice(0, 10) || item.lastPushedAt;
    item.license = info.license?.spdx_id || item.license;
    item.archived = Boolean(info.archived);
    item.topics = Array.isArray(info.topics) ? info.topics : [];
    item.homepage = info.homepage || null;
    item.createdAt = info.created_at?.slice(0, 10) || null;
    item.detailCheckedAt = new Date().toISOString();
    result.updated += 1;
    if (!details) continue;
    try {
      const stopped = await probeDetails(item, match[1], token, fetchImpl);
      if (stopped) break;
    } catch (error) {
      result.errors.push({ id: item.id, status: 0, message: error.message });
    }
  }
  return result;
}

const isCli = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isCli) {
  const registryPath = resolve(ROOT, 'data/registry.json');
  const registry = JSON.parse(readFileSync(registryPath, 'utf8'));
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
  const result = await syncRegistryMetadata(registry, { token, details: true });
  registry.updatedAt = new Date().toISOString();
  writeFileSync(registryPath, JSON.stringify(registry, null, 2) + '\n', 'utf8');
  console.log(`已同步 ${result.updated} 个仓库，失败 ${result.failed}，跳过 ${result.skipped}`);
}
