import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildRankings, findBaseline, mergeInbox, renderTriageMarkdown, selfRepoSlugs, shiftDate, sortCandidates, triageCandidate, writeSnapshot } from '../scripts/collect.mjs';
import { hasTodaySnapshot } from '../scripts/daily.mjs';
import { GITHUB_QUERIES, mentionsAntigravity } from '../scripts/discover.mjs';
import { scanDecay } from '../scripts/decay.mjs';
import { isMaintainer, parseMaintainerCommand, parseSubmission, shouldApplyCommand } from '../scripts/issue-ops.mjs';
import { renderSite } from '../scripts/render-site.mjs';
import { syncRegistryMetadata } from '../scripts/sync-metadata.mjs';

test('收件箱合并保留未再出现的候选，并去掉已收录和黑名单', () => {
  const previous = { candidates: [
    { id: 'keep/old', repo: 'https://github.com/keep/old', description: '旧候选' },
    { id: 'known/item', repo: 'https://github.com/known/item' },
    { id: 'blocked/item', repo: 'https://github.com/blocked/item' },
  ] };
  const discovered = [{ id: 'new/plugin', repo: 'https://github.com/new/plugin', description: '新插件', stars: 3 }];
  const merged = mergeInbox(previous, discovered, {
    knownIds: new Set(['known/item']),
    blockedIds: new Set(['blocked/item']),
    knownRepos: new Set(),
  });
  assert.deepEqual(merged.candidates.map((item) => item.id), ['keep/old', 'new/plugin']);
  assert.equal(merged.added.length, 1);
});

test('搜索查询限定在 Antigravity，同一仓库的不同写法合并成一条', () => {
  assert.equal(GITHUB_QUERIES.some((item) => /\bOR\b/.test(item.q)), false);
  assert.equal(GITHUB_QUERIES.every((item) => /antigravity|\bagy\b|topic:antigravity/.test(item.q)), true);
  assert.equal(mentionsAntigravity({ description: 'skills for cooking' }), false);
  assert.equal(mentionsAntigravity({ name: 'agy-capsule', description: '' }), true);
  const merged = mergeInbox(
    { candidates: [{ id: 'lumidarin.agy-capsule', repo: 'https://github.com/Lumidarin/agy-capsule.git', description: 'openvsx' }] },
    [{ id: 'lumidarin/agy-capsule', repo: 'https://github.com/lumidarin/agy-capsule', description: 'github', stars: 10 }],
    { knownIds: new Set(), blockedIds: new Set(), knownRepos: new Set() },
  );
  assert.deepEqual(merged.candidates.map((item) => item.id), ['lumidarin/agy-capsule']);
  assert.equal(merged.candidates[0].stars, 10);
  const listed = mergeInbox(
    { candidates: [] },
    [{ id: 'ns.ext', repo: 'https://github.com/Known/Item/', description: 'antigravity plugin' }],
    { knownIds: new Set(), blockedIds: new Set(), knownRepos: new Set(['https://github.com/known/item']) },
  );
  assert.equal(listed.candidates.length, 0);
});

test('分拣区分像插件、弱相关和没有 GitHub 地址', () => {
  assert.equal(triageCandidate({ id: 'a/b', repo: 'https://github.com/a/b', description: 'Antigravity IDE plugin' }), 'likely');
  assert.equal(triageCandidate({ id: 'a/b', repo: 'https://github.com/a/b', description: 'physics demo' }), 'weak');
  assert.equal(triageCandidate({ id: 'ns.name', repo: 'https://open-vsx.org/extension/ns/name', description: 'plugin' }), 'no-github');
});

test('只有当天快照时周榜窗口不足，有 7 天前快照时计算增量', () => {
  const registry = { items: [
    { id: 'a/plugin', name: 'Plugin', repo: 'https://github.com/a/plugin', stars: 12, openvsx: 'a.plugin', openvsxDownloads: 30, unavailable: false, riskLevel: 'safe', addedAt: '2026-11-29', lastPushedAt: '2026-11-29', summaryZh: '说明' },
  ] };
  const today = '2026-11-29';
  assert.equal(findBaseline([{ date: today, items: [] }], today, 7), null);
  const early = buildRankings(registry, [{ date: today, items: [{ id: 'a/plugin', stars: 12 }] }], today);
  assert.equal(early.windowOk, false);
  const baselineDate = shiftDate(today, -8);
  const later = buildRankings(registry, [{
    date: baselineDate,
    items: [{ id: 'a/plugin', stars: 5, openvsxDownloads: 10 }],
  }], today);
  assert.equal(later.windowOk, true);
  assert.equal(later.starWeek[0].delta, 7);
  assert.equal(later.openvsxWeek[0].delta, 20);
});

test('站点在窗口不足时写明，并且不渲染收件箱', () => {
  const root = mkdtempSync(join(tmpdir(), 'agy-site-'));
  mkdirSync(join(root, 'data'), { recursive: true });
  const registry = {
    updatedAt: '2026-11-29T00:00:00.000Z',
    items: [{
      id: 'a/plugin',
      name: 'Plugin',
      repo: 'https://github.com/a/plugin',
      category: 'monitor-quota',
      targets: ['standalone-ide'],
      stars: 4,
      riskLevel: 'high-caution',
      riskFlags: ['unofficial-auth-proxy'],
      summaryZh: '只出现在正式目录',
      addedAt: '2026-11-29',
      installCmd: '参见仓库 README',
    }],
  };
  writeFileSync(join(root, 'data/registry.json'), JSON.stringify(registry), 'utf8');
  writeFileSync(join(root, 'data/site.json'), JSON.stringify({ repository: 'https://github.com/Moearly/awesome-antigravity-hub' }), 'utf8');
  writeFileSync(join(root, 'data/inbox.json'), JSON.stringify({ candidates: [{ id: 'secret/inbox', description: '不该出现' }] }), 'utf8');
  writeSnapshot(join(root, 'data/history'), registry, '2026-11-29');
  renderSite(root);
  const home = readFileSync(join(root, 'docs/index.html'), 'utf8');
  const homeZh = readFileSync(join(root, 'docs/zh/index.html'), 'utf8');
  const rankings = readFileSync(join(root, 'docs/rankings/index.html'), 'utf8');
  const rankingsZh = readFileSync(join(root, 'docs/zh/rankings/index.html'), 'utf8');
  const detail = readFileSync(join(root, 'docs/p/a/plugin/index.html'), 'utf8');
  const detailZh = readFileSync(join(root, 'docs/zh/p/a/plugin/index.html'), 'utf8');
  const plugins = readFileSync(join(root, 'docs/plugins.json'), 'utf8');
  assert.match(home, /type="search"/);
  assert.match(home, /class="stat-grid"/);
  assert.match(home, /<a class="stat"/);
  assert.match(home, /https:\/\/github\.com\/Moearly\/awesome-antigravity-hub/);
  assert.match(home, /Static scan/);
  assert.equal(home.includes('secret/inbox'), false);
  assert.match(homeZh, /已静态核验/);
  assert.equal(home.includes('不该出现'), false);
  assert.equal(homeZh.includes('不该出现'), false);
  assert.match(rankings, /Not enough history/);
  assert.match(rankings, /href="\.\.\/zh\/rankings\/index\.html"/);
  assert.match(rankingsZh, /窗口不足/);
  assert.match(rankingsZh, /风险/);
  assert.equal(rankings.includes('不该出现'), false);
  assert.equal(rankingsZh.includes('不该出现'), false);
  assert.match(detail, /was not executed/);
  assert.match(detailZh, /未执行该仓库代码/);
  assert.match(plugins, /a\/plugin/);
});

test('详情同步会写入 Fork、提交数和 Open VSX 下载，失败不写成 0', async () => {
  const registry = { items: [{ id: 'a/b', repo: 'https://github.com/a/b', openvsx: 'a.b', stars: 1 }] };
  const fetchImpl = async (url) => {
    if (url.endsWith('/repos/a/b')) {
      return { ok: true, status: 200, json: async () => ({ stargazers_count: 9, forks_count: 2, open_issues_count: 1, pushed_at: '2026-11-20T00:00:00Z', license: null, topics: [], homepage: '', created_at: '2026-01-01T00:00:00Z' }) };
    }
    if (url.includes('/releases/latest')) return { ok: false, status: 404 };
    if (url.includes('/commits?')) return { ok: true, status: 200, json: async () => [{ sha: '1' }, { sha: '2' }] };
    if (url.includes('open-vsx.org')) {
      return { ok: true, status: 200, json: async () => ({ downloadCount: 8, version: '1.2.3' }) };
    }
    return { ok: false, status: 500 };
  };
  const result = await syncRegistryMetadata(registry, { fetchImpl, details: true });
  assert.equal(result.updated, 1);
  assert.equal(registry.items[0].forks, 2);
  assert.equal(registry.items[0].commits30d, 2);
  assert.equal(registry.items[0].stars, 9);
  assert.equal(registry.items[0].openvsxDownloads, 8);
  assert.equal(registry.items[0].openvsxVersion, '1.2.3');
});

test('失效扫描把 404 标出，接口错误不标', async () => {
  const fetchImpl = async (url) => {
    if (url.endsWith('/repos/gone/repo')) return { ok: false, status: 404 };
    return { ok: false, status: 500 };
  };
  const findings = await scanDecay([
    { id: 'gone/repo', repo: 'https://github.com/gone/repo' },
    { id: 'flaky/repo', repo: 'https://github.com/flaky/repo' },
  ], { fetchImpl });
  assert.deepEqual(findings.map((item) => item.id), ['gone/repo']);
});

test('旁人的审核口令不会进入维护者路径', () => {
  assert.equal(isMaintainer('NONE'), false);
  assert.equal(isMaintainer('MEMBER'), false);
  assert.equal(isMaintainer('OWNER'), true);
  assert.equal(shouldApplyCommand('NONE', '/reject 同名无关'), false);
  assert.equal(shouldApplyCommand('OWNER', '/reject 同名无关'), true);
  assert.deepEqual(parseMaintainerCommand('/reject foo/bar 同名无关'), { action: 'reject', id: 'foo/bar', reason: '同名无关' });
  assert.equal(parseMaintainerCommand('hello'), null);
  const submission = parseSubmission('### GitHub 仓库地址\n\nhttps://github.com/Octo/Widget.git\n\n### 中文简介与使用说明\n\n一个插件\n');
  assert.equal(submission.id, 'octo/widget');
  assert.equal(submission.description, '一个插件');
});

test('收件箱分拣与列表按 Star 降序排列，无 Star 排在最后', () => {
  const sorted = sortCandidates([
    { id: 'a/zero', repo: 'https://github.com/a/zero', stars: 0, description: 'antigravity plugin' },
    { id: 'a/none', repo: 'https://github.com/a/none', description: 'antigravity plugin' },
    { id: 'a/high', repo: 'https://github.com/a/high', stars: 200, description: 'antigravity plugin' },
    { id: 'a/mid', repo: 'https://github.com/a/mid', stars: 15, lastPushedAt: '2026-11-30', description: 'antigravity plugin' },
  ]);
  assert.deepEqual(sorted.map((item) => item.id), ['a/high', 'a/mid', 'a/zero', 'a/none']);
  const md = renderTriageMarkdown(sorted, '2026-12-01T00:00:00.000Z');
  assert.ok(md.indexOf('a/high') < md.indexOf('a/mid'));
  assert.ok(md.indexOf('a/mid') < md.indexOf('a/zero'));
  assert.ok(md.indexOf('a/zero') < md.indexOf('a/none'));
});

test('selfRepoSlugs 可提取 site.json 与环境变量中的自身仓库', () => {
  const root = mkdtempSync(join(tmpdir(), 'agy-self-'));
  mkdirSync(join(root, 'data'), { recursive: true });
  writeFileSync(join(root, 'data/site.json'), JSON.stringify({ repository: 'https://github.com/Moearly/awesome-antigravity-hub' }), 'utf8');
  assert.deepEqual(selfRepoSlugs(root, ''), ['moearly/awesome-antigravity-hub']);
  assert.deepEqual(selfRepoSlugs(root, 'Other/Repo'), ['other/repo', 'moearly/awesome-antigravity-hub']);
});

test('hasTodaySnapshot 能正确判断当天快照是否存在', () => {
  const dir = mkdtempSync(join(tmpdir(), 'agy-snap-'));
  assert.equal(hasTodaySnapshot(dir, '2026-12-01'), false);
  writeSnapshot(dir, { items: [] }, '2026-12-01');
  assert.equal(hasTodaySnapshot(dir, '2026-12-01'), true);
});
