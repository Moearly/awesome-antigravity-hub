// 收件箱合并、分拣、按日快照和榜单计算。缺数据保持 null，不估成 0。
import { mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CATALOG_BASELINE_DATE, RISK_ORDER } from './labels.mjs';

export function shiftDate(isoDate, days) {
  const t = Date.parse(`${isoDate}T00:00:00.000Z`);
  return new Date(t + days * 86400000).toISOString().slice(0, 10);
}

export function ensureAddedAt(registry, baseline = CATALOG_BASELINE_DATE) {
  let changed = 0;
  for (const item of registry.items || []) {
    if (!item.addedAt) {
      item.addedAt = baseline;
      changed += 1;
    }
  }
  return changed;
}

export function triageCandidate(candidate) {
  const repo = String(candidate.repo || '');
  if (!/^https:\/\/github\.com\/[^/]+\/[^/#?]+/i.test(repo)) return 'no-github';
  const text = `${candidate.name || ''} ${candidate.description || ''} ${candidate.id || ''}`;
  if (/(plugin|extension|skill|vscode|\bide\b|sidecar|quota|mcp|hook|statusline|agy-)/i.test(text)) {
    return 'likely';
  }
  return 'weak';
}

export const TRIAGE_LABEL = {
  likely: '像插件',
  weak: '弱相关',
  'no-github': '没有 GitHub 地址',
};

export function githubSlug(url) {
  const match = String(url || '').match(/github\.com\/([^/\s]+)\/([^/\s#?]+)/i);
  if (!match) return '';
  return `${match[1]}/${match[2].replace(/\.git$/i, '')}`.toLowerCase();
}

export function canonicalRepo(url) {
  const slug = githubSlug(url);
  return slug ? `https://github.com/${slug}` : String(url || '').trim().replace(/\/+$/, '').toLowerCase();
}

function inboxKey(item) {
  return githubSlug(item?.repo) || String(item?.id || '').toLowerCase();
}

function sameRepo(left, right) {
  const a = canonicalRepo(left);
  const b = canonicalRepo(right);
  return Boolean(a) && a === b && a.startsWith('https://github.com/');
}

function isListed(item, knownIds, blockedIds, knownRepos) {
  const id = String(item?.id || '').toLowerCase();
  const slug = githubSlug(item?.repo);
  if (!id && !slug) return true;
  if ((id && (knownIds.has(id) || blockedIds.has(id))) || (slug && (knownIds.has(slug) || blockedIds.has(slug)))) {
    return true;
  }
  for (const known of knownRepos) {
    if (sameRepo(known, item?.repo)) return true;
  }
  return false;
}

function preferId(previous, next) {
  const left = String(previous?.id || '');
  const right = String(next?.id || '');
  if (left.includes('/') && !right.includes('/')) return left;
  if (right.includes('/') && !left.includes('/')) return right;
  return left || right;
}

export function mergeInbox(previous, discovered, { knownIds, blockedIds, knownRepos = new Set() }) {
  const map = new Map();
  for (const item of previous?.candidates || []) {
    if (isListed(item, knownIds, blockedIds, knownRepos)) continue;
    const key = inboxKey(item);
    if (key) map.set(key, item);
  }
  const added = [];
  for (const item of discovered || []) {
    if (isListed(item, knownIds, blockedIds, knownRepos)) continue;
    const key = inboxKey(item);
    if (!key) continue;
    if (!map.has(key)) added.push(item);
    const prev = map.get(key);
    map.set(key, prev ? { ...prev, ...item, id: preferId(prev, item) } : item);
  }
  return { candidates: [...map.values()], added };
}

export function sortCandidates(candidates) {
  return (candidates || []).slice().sort((a, b) => {
    const aHas = typeof a?.stars === 'number';
    const bHas = typeof b?.stars === 'number';
    if (aHas !== bHas) return aHas ? -1 : 1;
    if (aHas && bHas && b.stars !== a.stars) return b.stars - a.stars;
    const pushed = String(b?.lastPushedAt || '').localeCompare(String(a?.lastPushedAt || ''));
    if (pushed !== 0) return pushed;
    return String(a?.id || '').localeCompare(String(b?.id || ''));
  });
}

export function selfRepoSlugs(rootDir, envRepo = process.env.GITHUB_REPOSITORY || '') {
  const slugs = new Set();
  const envClean = String(envRepo || '').trim().toLowerCase();
  if (/^[^/\s]+\/[^/\s]+$/.test(envClean)) slugs.add(envClean);
  try {
    const site = JSON.parse(readFileSync(join(rootDir, 'data/site.json'), 'utf8'));
    const slug = githubSlug(site?.repository);
    if (slug) slugs.add(slug);
  } catch {
    // 忽略缺少或不可读的 site.json
  }
  return [...slugs];
}

export function renderTriageMarkdown(candidates, updatedAt) {
  const groups = { likely: [], weak: [], 'no-github': [] };
  for (const candidate of candidates || []) {
    const kind = triageCandidate(candidate);
    groups[kind].push(candidate);
  }
  const line = (candidate) => {
    const stars = typeof candidate.stars === 'number' ? `Star ${candidate.stars}` : 'Star 暂无';
    const desc = String(candidate.description || '').replace(/\s+/g, ' ').slice(0, 90);
    return `- \`${candidate.id}\` ${stars} — ${desc || '无简介'}`;
  };
  const section = (kind) => `## ${TRIAGE_LABEL[kind]}\n\n${groups[kind].length ? sortCandidates(groups[kind]).map(line).join('\n') : '（无）'}`;
  return [
    '# 收件箱分拣',
    '',
    `更新时间：${updatedAt}`,
    '',
    `待审 ${candidates.length} 条。像插件 ${groups.likely.length}，弱相关 ${groups.weak.length}，没有 GitHub 地址 ${groups['no-github'].length}。`,
    '',
    '未审核候选不会进入正式目录，也不会出现在公开站点。',
    '',
    section('likely'),
    '',
    section('weak'),
    '',
    section('no-github'),
    '',
  ].join('\n');
}

function numericOrNull(item, key, blocked) {
  if (blocked) return null;
  return typeof item[key] === 'number' ? item[key] : null;
}

export function buildSnapshot(registry, date) {
  return {
    date,
    items: (registry.items || []).map((item) => ({
      id: item.id,
      stars: numericOrNull(item, 'stars', item.unavailable),
      forks: numericOrNull(item, 'forks', item.unavailable),
      openvsxDownloads: numericOrNull(item, 'openvsxDownloads', item.unavailable),
      lastPushedAt: item.lastPushedAt || null,
    })),
  };
}

export function writeSnapshot(historyDir, registry, date) {
  mkdirSync(historyDir, { recursive: true });
  const snapshot = buildSnapshot(registry, date);
  writeFileSync(join(historyDir, `${date}.json`), JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
  return snapshot;
}

export function loadSnapshots(historyDir) {
  let files = [];
  try {
    files = readdirSync(historyDir);
  } catch {
    return [];
  }
  return files
    .filter((name) => /^\d{4}-\d{2}-\d{2}\.json$/.test(name))
    .sort()
    .map((name) => JSON.parse(readFileSync(join(historyDir, name), 'utf8')));
}

export function pruneHistory(historyDir, today, keepDays = 120) {
  const cutoff = shiftDate(today, -keepDays);
  let removed = 0;
  let files = [];
  try {
    files = readdirSync(historyDir);
  } catch {
    return removed;
  }
  for (const name of files) {
    if (!/^\d{4}-\d{2}-\d{2}\.json$/.test(name)) continue;
    if (name.slice(0, 10) < cutoff) {
      unlinkSync(join(historyDir, name));
      removed += 1;
    }
  }
  return removed;
}

export function findBaseline(snapshots, today, days = 7) {
  const target = shiftDate(today, -days);
  const eligible = (snapshots || []).filter((snapshot) => snapshot.date && snapshot.date <= target);
  eligible.sort((a, b) => b.date.localeCompare(a.date));
  return eligible[0] || null;
}

function byId(snapshot) {
  const map = new Map();
  for (const item of snapshot?.items || []) map.set(String(item.id || '').toLowerCase(), item);
  return map;
}

function deltaRows(items, baseline, field) {
  if (!baseline) return [];
  const previous = byId(baseline);
  const rows = [];
  for (const item of items) {
    const past = previous.get(String(item.id).toLowerCase());
    const current = item[field];
    const before = past?.[field];
    if (typeof current !== 'number' || typeof before !== 'number') continue;
    rows.push({ item, delta: current - before, previous: before, current });
  }
  rows.sort((a, b) => b.delta - a.delta || (b.current || 0) - (a.current || 0));
  return rows;
}

export function buildRankings(registry, snapshots, today) {
  const active = (registry.items || []).filter((item) => item.unavailable !== true);
  const baseline = findBaseline(snapshots, today, 7);
  const stars = active
    .filter((item) => typeof item.stars === 'number')
    .sort((a, b) => b.stars - a.stars || String(a.id).localeCompare(String(b.id)));
  const openvsx = active
    .filter((item) => item.openvsx && typeof item.openvsxDownloads === 'number')
    .sort((a, b) => b.openvsxDownloads - a.openvsxDownloads || String(a.id).localeCompare(String(b.id)));
  const activity = active.slice().sort((a, b) => {
    const pushed = String(b.lastPushedAt || '').localeCompare(String(a.lastPushedAt || ''));
    if (pushed !== 0) return pushed;
    return (b.commits30d || 0) - (a.commits30d || 0);
  });
  const newest = active.slice().sort((a, b) => {
    const added = String(b.addedAt || '').localeCompare(String(a.addedAt || ''));
    if (added !== 0) return added;
    return (b.stars || 0) - (a.stars || 0);
  });
  const risk = active.slice().sort((a, b) => {
    const level = (RISK_ORDER[a.riskLevel] ?? 9) - (RISK_ORDER[b.riskLevel] ?? 9);
    if (level !== 0) return level;
    return (b.stars || 0) - (a.stars || 0);
  });
  return {
    today,
    baselineDate: baseline?.date || null,
    windowOk: Boolean(baseline),
    stars,
    starWeek: deltaRows(active, baseline, 'stars'),
    openvsx,
    openvsxWeek: deltaRows(active, baseline, 'openvsxDownloads'),
    activity,
    newest,
    risk,
  };
}
