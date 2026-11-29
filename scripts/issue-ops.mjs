// 投稿 Issue 写入收件箱；维护者口令才允许 promote / reject。不自动收录。
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { commentOnIssue } from './github-issue.mjs';
import { auditGithubRepo, promoteById, rejectById } from './review.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function isMaintainer(association) {
  return association === 'OWNER' || association === 'COLLABORATOR';
}

export function shouldApplyCommand(association, body) {
  return isMaintainer(association) && Boolean(parseMaintainerCommand(body));
}

export function parseSubmission(body) {
  const text = String(body || '');
  const match = /https:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/.exec(text);
  if (!match) return null;
  const owner = match[1];
  const repo = match[2].replace(/\.git$/i, '');
  const summaryMatch = /###\s*中文简介[^\n]*\n([\s\S]*?)(?=\n###\s|$)/.exec(text);
  return {
    id: `${owner}/${repo}`.toLowerCase(),
    name: repo,
    repo: `https://github.com/${owner}/${repo}`,
    description: summaryMatch ? summaryMatch[1].trim() : '',
    source: 'submission',
    stars: null,
    lastPushedAt: null,
    license: null,
  };
}

export function parseMaintainerCommand(text) {
  const line = String(text || '').trim();
  const promote = /^\/promote(?:\s+(\S+))?\s*$/.exec(line);
  if (promote) return { action: 'promote', id: promote[1] ? promote[1].toLowerCase() : null, reason: null };
  const reject = /^\/reject(?:\s+([\s\S]+))?\s*$/.exec(line);
  if (!reject) return null;
  const rest = (reject[1] || '').trim();
  const idMatch = /^([^/\s]+\/[^/\s]+)(?:\s+([\s\S]+))?$/.exec(rest);
  if (idMatch) {
    return { action: 'reject', id: idMatch[1].toLowerCase(), reason: (idMatch[2] || '人工审核拒绝').trim() };
  }
  return { action: 'reject', id: null, reason: rest || '人工审核拒绝' };
}

function loadJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function saveJson(path, data) {
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function setOutput(key, value) {
  if (!process.env.GITHUB_OUTPUT) return;
  appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`);
}

async function reply(body) {
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
  const repository = process.env.GITHUB_REPOSITORY || '';
  const number = process.env.ISSUE_NUMBER || '';
  if (!token || !repository || !number) {
    console.log(body);
    return;
  }
  await commentOnIssue({ token, repository, number, body });
}

async function ingest() {
  const candidate = parseSubmission(process.env.ISSUE_BODY || '');
  if (!candidate) {
    await reply('未能从投稿中解析 GitHub 仓库地址，未写入收件箱。');
    setOutput('changed', 'false');
    return;
  }
  const registry = loadJson(resolve(ROOT, 'data/registry.json'));
  const blocklist = loadJson(resolve(ROOT, 'data/blocklist.json'));
  const inbox = loadJson(resolve(ROOT, 'data/inbox.json'));
  const key = candidate.id.toLowerCase();
  if ((registry.items || []).some((item) => String(item.id).toLowerCase() === key)) {
    await reply(`\`${candidate.id}\` 已在正式目录中，未重复收录。`);
    setOutput('changed', 'false');
    return;
  }
  if ((blocklist.excludedRepos || []).some((item) => String(item.id).toLowerCase() === key)) {
    await reply(`\`${candidate.id}\` 已在黑名单中，未写入收件箱。`);
    setOutput('changed', 'false');
    return;
  }
  const exists = (inbox.candidates || []).some((item) => String(item.id).toLowerCase() === key);
  if (!exists) {
    inbox.candidates = inbox.candidates || [];
    inbox.candidates.push(candidate);
    inbox.updatedAt = new Date().toISOString();
    saveJson(resolve(ROOT, 'data/inbox.json'), inbox);
    setOutput('changed', 'true');
  } else {
    setOutput('changed', 'false');
  }
  let auditText = '静态审计未完成。';
  try {
    const report = auditGithubRepo(candidate.repo);
    auditText = `静态审计：形态 ${(report.kinds || []).join('、') || '未识别'}，风险 ${report.riskLevel}，标签 ${(report.riskFlags || []).join('、')}。未执行该仓库代码，也未写入正式目录。`;
  } catch (error) {
    auditText = `静态审计没有完成：${error.message}。未写入正式目录。`;
  }
  await reply(exists
    ? `\`${candidate.id}\` 已在收件箱。${auditText}`
    : `已把 \`${candidate.id}\` 放入收件箱。${auditText}`);
}

async function applyCommand() {
  if (!shouldApplyCommand(process.env.AUTHOR_ASSOCIATION || '', process.env.COMMENT_BODY || '')) {
    setOutput('changed', 'false');
    console.log('忽略非维护者口令');
    return;
  }
  const parsed = parseMaintainerCommand(process.env.COMMENT_BODY || '');
  if (!parsed) {
    setOutput('changed', 'false');
    return;
  }
  const id = parsed.id || parseSubmission(process.env.ISSUE_BODY || '')?.id;
  if (!id) {
    await reply('没有找到要审核的 owner/repo。');
    setOutput('changed', 'false');
    return;
  }
  if (parsed.action === 'reject') {
    const result = rejectById(ROOT, id, parsed.reason);
    setOutput('changed', result.ok ? 'true' : 'false');
    await reply(result.ok ? `已拒绝 \`${result.removed.id}\`：${parsed.reason}` : result.message);
    return;
  }
  const result = promoteById(ROOT, id);
  setOutput('changed', result.ok ? 'true' : 'false');
  await reply(result.ok
    ? `已收录 \`${result.entry.id}\`，风险等级 ${result.entry.riskLevel}。未执行该仓库代码。`
    : result.message);
}

const isCli = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isCli) {
  const command = process.argv[2];
  if (command === 'ingest') await ingest();
  else if (command === 'command') await applyCommand();
  else {
    console.error('用法：node scripts/issue-ops.mjs ingest | command');
    process.exitCode = 1;
  }
}
