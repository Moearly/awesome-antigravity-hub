import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditLocalDirectory } from '../scripts/audit.mjs';
import { buildDailyStatus } from '../scripts/daily.mjs';
import { runDiscovery } from '../scripts/discover.mjs';
import { renderHubDocs } from '../scripts/render-readme.mjs';
import { entryFromAudit, formatInboxLine, githubCloneUrl, rejectCandidate } from '../scripts/review.mjs';
import { syncRegistryMetadata } from '../scripts/sync-metadata.mjs';

const HUB_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURES = join(HUB_ROOT, 'test/fixtures');

test('auditLocalDirectory 能准确识别混合形态与 CDP/Shell 风险标记', () => {
  const report = auditLocalDirectory(join(FIXTURES, 'mixed-plugin'));
  assert.ok(report.kinds.includes('native-plugin'));
  assert.ok(report.kinds.includes('sidecar'));
  assert.ok(report.kinds.includes('ide-extension'));
  assert.ok(report.riskFlags.includes('uses-cdp'));
  assert.ok(report.riskFlags.includes('shell-exec'));
  assert.equal(report.riskLevel, 'medium-caution');
});

test('auditLocalDirectory 能准确识别纯本地 IDE 扩展', () => {
  const report = auditLocalDirectory(join(FIXTURES, 'safe-extension'));
  assert.deepEqual(report.kinds, ['ide-extension']);
  assert.deepEqual(report.riskFlags, ['pure-local']);
  assert.equal(report.riskLevel, 'safe');
});

test('改宿主文件是中等注意，非官方代理仍是高注意', () => {
  const patch = auditLocalDirectory(join(FIXTURES, 'patch-plugin'));
  assert.ok(patch.riskFlags.includes('ide-patch'));
  assert.equal(patch.riskLevel, 'medium-caution');
  const proxy = auditLocalDirectory(join(FIXTURES, 'proxy-plugin'));
  assert.ok(proxy.riskFlags.includes('unofficial-auth-proxy'));
  assert.equal(proxy.riskLevel, 'high-caution');
});

test('discover --dry-run 与 renderHubDocs 能校验 registry.json 并生成中英文档', async () => {
  const dry = await runDiscovery({ dryRun: true });
  assert.equal(dry.dryRun, true);
  assert.ok(dry.knownCount >= 20);

  const res = renderHubDocs(HUB_ROOT);
  assert.ok(res.total >= 20);
  assert.ok(res.categories >= 5);
  assert.ok(existsSync(join(HUB_ROOT, 'README.md')));
  assert.ok(existsSync(join(HUB_ROOT, 'categories/monitor-quota.md')));
  const readme = readFileSync(join(HUB_ROOT, 'README.md'), 'utf8');
  const readmeZh = readFileSync(join(HUB_ROOT, 'README.zh.md'), 'utf8');
  assert.ok(readme.includes('Awesome Antigravity Hub'));
  assert.ok(readme.includes('README.zh.md'));
  assert.ok(readme.includes('https://github.com/Lumidarin/agy-capsule'));
  assert.match(readme, /img\.shields\.io\/github\/stars\/Lumidarin\/agy-capsule/);
  assert.ok(readmeZh.includes('[English](README.md)'));
  assert.ok(readmeZh.includes('https://github.com/Lumidarin/agy-capsule'));
  assert.match(readmeZh, /img\.shields\.io\/badge\//);
  assert.ok(readmeZh.includes('失效条目'));
  const missingSection = readmeZh.slice(readmeZh.indexOf('## 失效条目'));
  assert.ok(missingSection.includes('coderabbitai/antigravity-plugin'));
  assert.equal(missingSection.includes('img.shields.io/github/stars'), false);
  assert.ok(existsSync(join(HUB_ROOT, 'categories/zh/monitor-quota.md')));
});

test('每日收集状态只统计收件箱，不把候选算进正式目录', () => {
  const status = buildDailyStatus({
    ranAt: '2026-11-29T00:00:00.000Z',
    registryCount: 21,
    sync: { updated: 10, failed: 1, skipped: 2 },
    inboxCount: 4,
    discoverError: null,
  });
  assert.equal(status.registryCount, 21);
  assert.equal(status.inboxCount, 4);
  assert.equal(status.listedPolicy, 'inbox-only');
});

test('拒绝候选会移出收件箱并写入黑名单', () => {
  const inbox = { candidates: [{ id: 'noise/plugin', description: '无关' }] };
  const blocklist = { excludedRepos: [] };
  const result = rejectCandidate(inbox, blocklist, 'Noise/Plugin', '同名无关');
  assert.equal(result.ok, true);
  assert.equal(inbox.candidates.length, 0);
  assert.equal(blocklist.excludedRepos[0].id, 'noise/plugin');
  assert.equal(blocklist.excludedRepos[0].reason, '同名无关');
});

test('静态审计结果生成已核验条目，且没有 GitHub 地址时不能克隆', () => {
  const entry = entryFromAudit(
    { id: 'local-dev/agy-monitor-starter', name: 'AGY', repo: 'https://github.com/local-dev/agy-monitor-starter', description: '只读监控', source: 'github' },
    { kinds: ['ide-extension'], riskFlags: ['pure-local'], riskLevel: 'safe' },
  );
  assert.equal(entry.verified, true);
  assert.equal(entry.unavailable, false);
  assert.deepEqual(entry.kind, ['ide-extension']);
  assert.equal(githubCloneUrl('https://open-vsx.org/extension/a/b'), null);
  assert.equal(formatInboxLine({ id: 'a/b', source: 'github', stars: 2, description: '说明' }).includes('★2'), true);
});

test('GitHub 404 把正式条目标为失效并清空 Star', async () => {
  const registry = { items: [{ id: 'a/b', repo: 'https://github.com/a/b', stars: 9 }] };
  const fetchImpl = async () => ({ ok: false, status: 404 });
  const result = await syncRegistryMetadata(registry, { fetchImpl });
  assert.equal(result.failed, 1);
  assert.equal(registry.items[0].unavailable, true);
  assert.equal(registry.items[0].unavailableReason, 'github-404');
  assert.equal(registry.items[0].stars, null);
  assert.equal(registry.items[0].forks, null);
});
