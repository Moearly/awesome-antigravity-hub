// 每周扫描失效、归档和长期未推送。只写入跟踪 Issue，不删除正式条目。
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { upsertIssueByTitle } from './github-issue.mjs';
import { DECAY_ISSUE_TITLE } from './labels.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DORMANT_MS = 30.44 * 6 * 86400000;

function githubPath(repo) {
  const match = /^https:\/\/github\.com\/([^/]+\/[^/#?]+)/i.exec(repo || '');
  return match ? match[1] : null;
}

export async function scanDecay(items, { token = '', fetchImpl = fetch, now = Date.now() } = {}) {
  const findings = [];
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'awesome-antigravity-hub',
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  for (const item of items || []) {
    const path = githubPath(item.repo);
    if (!path) continue;
    let res;
    try {
      res = await fetchImpl(`https://api.github.com/repos/${path}`, {
        headers,
        signal: AbortSignal.timeout(10000),
      });
    } catch {
      continue;
    }
    if (res.status === 404) {
      findings.push({ id: item.id, kind: '无法访问', detail: '仓库返回 404' });
      continue;
    }
    if (!res.ok) continue;
    const body = await res.json();
    if (body.archived) {
      findings.push({ id: item.id, kind: '已归档', detail: `最近推送 ${body.pushed_at?.slice(0, 10) || '暂无'}` });
      continue;
    }
    const pushed = Date.parse(body.pushed_at || '');
    if (Number.isFinite(pushed) && now - pushed >= DORMANT_MS) {
      findings.push({ id: item.id, kind: '长期未推送', detail: `最近推送 ${body.pushed_at.slice(0, 10)}` });
    }
  }
  return findings;
}

export function renderDecayBody(findings, ranAt) {
  const lines = findings.map((item) => `- \`${item.id}\` ${item.kind}：${item.detail}`);
  return [
    `# ${DECAY_ISSUE_TITLE}`,
    '',
    `扫描时间：${ranAt}`,
    '',
    '本扫描只标记，不从正式目录删除。',
    '',
    findings.length ? lines.join('\n') : '本次扫描没有需要复核的条目。',
    '',
  ].join('\n');
}

const isCli = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isCli) {
  const registry = JSON.parse(readFileSync(resolve(ROOT, 'data/registry.json'), 'utf8'));
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
  const ranAt = new Date().toISOString();
  const findings = await scanDecay(registry.items, { token });
  const body = renderDecayBody(findings, ranAt);
  console.log(body);
  const repository = process.env.GITHUB_REPOSITORY || '';
  if (!token || !repository) {
    console.error('没有 GITHUB_REPOSITORY 或 token，跳过 Issue 更新');
  } else {
    const result = await upsertIssueByTitle({ token, repository, title: DECAY_ISSUE_TITLE, body });
    console.log(JSON.stringify(result));
  }
}
