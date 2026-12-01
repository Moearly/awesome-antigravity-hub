// 收件箱审核：列出、拒绝进黑名单、浅克隆后只做静态审计再收入正式目录。
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { auditLocalDirectory } from './audit.mjs';
import { renderTriageMarkdown, sortCandidates } from './collect.mjs';
import { renderHubDocs } from './render-readme.mjs';
import { renderSite } from './render-site.mjs';
import { buildCandidateEntry } from './summarize.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function githubCloneUrl(repo) {
  const match = /^https:\/\/github\.com\/([^/]+)\/([^/#?]+)/i.exec(String(repo || ''));
  if (!match) return null;
  return `https://github.com/${match[1]}/${match[2].replace(/\.git$/i, '')}.git`;
}

export function formatInboxLine(candidate) {
  const stars = typeof candidate.stars === 'number' ? `★${candidate.stars}` : '无 Star';
  const source = candidate.source || '未知来源';
  const desc = String(candidate.description || '').replace(/\s+/g, ' ').slice(0, 80);
  return `${candidate.id}  ${source}  ${stars}  ${desc}`;
}

export function rejectCandidate(inbox, blocklist, id, reason = '人工审核拒绝') {
  const key = String(id || '').toLowerCase();
  const candidates = inbox.candidates || [];
  const index = candidates.findIndex((item) => String(item.id || '').toLowerCase() === key);
  if (index < 0) return { ok: false, message: `收件箱中没有 ${id}` };
  const [removed] = candidates.splice(index, 1);
  const excluded = blocklist.excludedRepos || [];
  blocklist.excludedRepos = excluded;
  if (!excluded.some((item) => String(item.id || '').toLowerCase() === key)) {
    excluded.push({ id: removed.id, reason });
  }
  return { ok: true, removed };
}

export function entryFromAudit(candidate, report) {
  const entry = buildCandidateEntry({
    ...candidate,
    kinds: report.kinds,
    riskFlags: report.riskFlags,
    riskLevel: report.riskLevel,
    summaryZh: candidate.description || candidate.summaryZh,
  });
  entry.verified = true;
  entry.unavailable = false;
  return entry;
}

export function auditGithubRepo(repo, auditImpl = auditLocalDirectory) {
  const url = githubCloneUrl(repo);
  if (!url) throw new Error('没有可克隆的 GitHub 地址，不能做静态审计');
  const dir = mkdtempSync(join(tmpdir(), 'agy-review-'));
  try {
    execFileSync('git', ['clone', '--depth=1', url, dir], { stdio: 'ignore', timeout: 20000 });
    return auditImpl(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function loadJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function saveJson(path, data) {
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function printUsage() {
  console.error('用法：node scripts/review.mjs list | reject <id> [--reason 原因] | promote <id>');
}

export function rejectById(root, id, reason) {
  const inboxPath = resolve(root, 'data/inbox.json');
  const blocklistPath = resolve(root, 'data/blocklist.json');
  const inbox = loadJson(inboxPath);
  const blocklist = loadJson(blocklistPath);
  const result = rejectCandidate(inbox, blocklist, id, reason);
  if (!result.ok) return result;
  inbox.updatedAt = new Date().toISOString();
  saveJson(inboxPath, inbox);
  saveJson(blocklistPath, blocklist);
  writeFileSync(resolve(root, 'data/inbox-triage.md'), renderTriageMarkdown(inbox.candidates, inbox.updatedAt), 'utf8');
  return { ok: true, removed: result.removed };
}

export function promoteById(root, id) {
  const inboxPath = resolve(root, 'data/inbox.json');
  const registryPath = resolve(root, 'data/registry.json');
  const inbox = loadJson(inboxPath);
  const key = String(id || '').toLowerCase();
  const candidate = (inbox.candidates || []).find((item) => String(item.id || '').toLowerCase() === key);
  if (!candidate) return { ok: false, message: `收件箱中没有 ${id}` };
  const registry = loadJson(registryPath);
  if ((registry.items || []).some((item) => String(item.id || '').toLowerCase() === key)) {
    return { ok: false, message: `${id} 已在正式目录中` };
  }
  let report;
  try {
    report = auditGithubRepo(candidate.repo);
  } catch (error) {
    return { ok: false, message: error.message };
  }
  const entry = entryFromAudit(candidate, report);
  entry.addedAt = new Date().toISOString().slice(0, 10);
  registry.items.push(entry);
  registry.updatedAt = new Date().toISOString();
  inbox.candidates = inbox.candidates.filter((item) => String(item.id || '').toLowerCase() !== key);
  inbox.updatedAt = new Date().toISOString();
  saveJson(registryPath, registry);
  saveJson(inboxPath, inbox);
  writeFileSync(resolve(root, 'data/inbox-triage.md'), renderTriageMarkdown(inbox.candidates, inbox.updatedAt), 'utf8');
  renderHubDocs(root);
  renderSite(root);
  return { ok: true, entry };
}

const isCli = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isCli) {
  const [command, id] = process.argv.slice(2);
  const inbox = loadJson(resolve(ROOT, 'data/inbox.json'));

  if (command === 'list') {
    const lines = sortCandidates(inbox.candidates || []).map(formatInboxLine);
    console.log(lines.join('\n'));
    console.error(`共 ${lines.length} 条待审核`);
    process.exit(0);
  }

  if (command === 'reject') {
    if (!id) {
      printUsage();
      process.exit(1);
    }
    const reasonIdx = process.argv.indexOf('--reason');
    const reason = reasonIdx >= 0 ? process.argv[reasonIdx + 1] : undefined;
    const result = rejectById(ROOT, id, reason);
    if (!result.ok) {
      console.error(result.message);
      process.exit(1);
    }
    console.log(`已拒绝 ${result.removed.id}，并写入黑名单`);
    process.exit(0);
  }

  if (command === 'promote') {
    if (!id) {
      printUsage();
      process.exit(1);
    }
    const result = promoteById(ROOT, id);
    if (!result.ok) {
      console.error(result.message);
      process.exit(1);
    }
    console.log(`已收录 ${result.entry.id}，风险等级 ${result.entry.riskLevel}，未执行该仓库代码`);
    process.exit(0);
  }

  printUsage();
  process.exit(1);
}
