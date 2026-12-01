// 每日收集：同步详情指标，合并收件箱，写当天快照，渲染目录和站点。
// 候选不会自动进入 registry.json。
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ensureAddedAt, mergeInbox, pruneHistory, renderTriageMarkdown, selfRepoSlugs, triageCandidate, writeSnapshot } from './collect.mjs';
import { runDiscovery } from './discover.mjs';
import { upsertIssueByTitle } from './github-issue.mjs';
import { DIGEST_ISSUE_TITLE } from './labels.mjs';
import { renderHubDocs } from './render-readme.mjs';
import { renderSite } from './render-site.mjs';
import { syncRegistryMetadata } from './sync-metadata.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function hasTodaySnapshot(historyDir, date) {
  return existsSync(join(historyDir, `${date}.json`));
}

function setOutput(key, value) {
  if (!process.env.GITHUB_OUTPUT) return;
  appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`);
}

export function buildDailyStatus({ ranAt, registryCount, sync, inboxCount, inboxAdded = 0, discoverError, historyDate = null, triage = null }) {
  return {
    ranAt,
    registryCount,
    synced: sync?.updated ?? 0,
    syncFailed: sync?.failed ?? 0,
    syncSkipped: sync?.skipped ?? 0,
    inboxCount,
    inboxAdded,
    discoverError: discoverError || null,
    historyDate,
    triage,
    listedPolicy: 'inbox-only',
  };
}

function loadJson(path, fallback) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return fallback;
  }
}

function saveJson(path, data) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function idSet(items, key) {
  return new Set((items || []).map((item) => String(item[key] || '').toLowerCase()).filter(Boolean));
}

const isCli = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isCli) {
  const historyDate = new Date().toISOString().slice(0, 10);
  const historyDir = resolve(ROOT, 'data/history');
  if (process.argv.includes('--if-missing-today') && hasTodaySnapshot(historyDir, historyDate)) {
    setOutput('skipped', 'true');
    console.log(JSON.stringify({ skipped: true, reason: 'today-snapshot-exists', historyDate }));
    process.exit(0);
  }
  const registryPath = resolve(ROOT, 'data/registry.json');
  const inboxPath = resolve(ROOT, 'data/inbox.json');
  const blocklistPath = resolve(ROOT, 'data/blocklist.json');
  const registry = loadJson(registryPath, { items: [] });
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
  const skipSync = process.argv.includes('--skip-sync');
  const sync = skipSync
    ? { updated: 0, failed: 0, skipped: registry.items.length, errors: [] }
    : await syncRegistryMetadata(registry, { token, details: true });
  ensureAddedAt(registry);
  registry.updatedAt = new Date().toISOString();
  saveJson(registryPath, registry);

  let discoverError = null;
  let discovered = [];
  if (!process.argv.includes('--skip-discover')) {
    try {
      const result = await runDiscovery({ registryPath });
      discovered = result.candidates || [];
      discoverError = result.discoverError || null;
    } catch (error) {
      discoverError = error.message;
    }
  }

  const knownIds = idSet(registry.items, 'id');
  const knownRepos = idSet(registry.items, 'repo');
  const blocklist = loadJson(blocklistPath, { excludedRepos: [] });
  const blockedIds = new Set([...idSet(blocklist.excludedRepos, 'id'), ...selfRepoSlugs(ROOT)]);
  const previous = loadJson(inboxPath, { candidates: [] });
  const merged = mergeInbox(previous, discovered, { knownIds, blockedIds, knownRepos });
  const updatedAt = new Date().toISOString();
  const inbox = {
    updatedAt,
    note: '待人工核对的新候选。确认后再写入 data/registry.json，不要直接把本文件渲染进正式目录。',
    candidates: merged.candidates,
    discoverError,
  };
  saveJson(inboxPath, inbox);
  const triageMarkdown = renderTriageMarkdown(merged.candidates, updatedAt);
  writeFileSync(resolve(ROOT, 'data/inbox-triage.md'), triageMarkdown, 'utf8');
  const triage = { likely: 0, weak: 0, 'no-github': 0 };
  for (const candidate of merged.candidates) triage[triageCandidate(candidate)] += 1;

  writeSnapshot(historyDir, registry, historyDate);
  pruneHistory(historyDir, historyDate);

  const status = buildDailyStatus({
    ranAt: updatedAt,
    registryCount: registry.items.length,
    sync,
    inboxCount: merged.candidates.length,
    inboxAdded: merged.added.length,
    discoverError,
    historyDate,
    triage,
  });
  saveJson(resolve(ROOT, 'data/daily-status.json'), status);
  const rendered = renderHubDocs(ROOT);
  const site = renderSite(ROOT);

  const repository = process.env.GITHUB_REPOSITORY || '';
  if (token && repository) {
    const body = triageMarkdown.length > 60000
      ? `${triageMarkdown.slice(0, 60000)}\n\n（其余见 data/inbox-triage.md）`
      : triageMarkdown;
    try {
      status.digest = await upsertIssueByTitle({ token, repository, title: DIGEST_ISSUE_TITLE, body });
      saveJson(resolve(ROOT, 'data/daily-status.json'), status);
    } catch (error) {
      status.digestError = error.message;
      saveJson(resolve(ROOT, 'data/daily-status.json'), status);
    }
  }

  setOutput('skipped', 'false');
  console.log(JSON.stringify({ ...status, renderedCategories: rendered.categories, siteToday: site.today, windowOk: site.windowOk }, null, 2));
  if (discoverError) process.exitCode = 1;
}
