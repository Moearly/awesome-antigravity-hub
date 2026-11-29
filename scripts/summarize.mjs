// 候选项目中文摘要与分类生成脚本（内置规则推断，配置 LLM_API_KEY 后可调用模型增强）。
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function inferCategory(candidate = {}) {
  const text = `${candidate.name || ''} ${candidate.description || ''} ${(candidate.kinds || []).join(' ')}`.toLowerCase();
  if (/quota|usage|context|token|capsule|monitor|cockpit|panel/.test(text)) return 'monitor-quota';
  if (/statusline|cli/.test(text)) return 'cli-statusline';
  if (/slider|localization|chinese|auto-accept|theme/.test(text)) return 'workflow-ui-enhance';
  if (/skill|rule|hook|superpowers/.test(text)) return 'skills-rules-hooks';
  if (/proxy|client|connectrpc|bridge/.test(text)) return 'sdk-proxy-experimental';
  if (/awesome|directory|plugins/.test(text)) return 'aggregator-directory';
  return 'dev-tools-mcp';
}

export function buildCandidateEntry(candidate) {
  const riskFlags = candidate.riskFlags?.length ? candidate.riskFlags : ['pure-local'];
  const riskLevel = candidate.riskLevel || 'safe';
  return {
    id: candidate.id,
    name: candidate.name,
    repo: candidate.repo,
    kind: candidate.kinds?.length ? candidate.kinds : [candidate.source === 'open-vsx' ? 'ide-extension' : 'native-plugin'],
    category: inferCategory(candidate),
    targets: candidate.source === 'open-vsx' ? ['standalone-ide'] : ['desktop-app', 'standalone-ide'],
    version: candidate.version || null,
    stars: candidate.stars ?? null,
    lastPushedAt: candidate.lastPushedAt ?? null,
    license: candidate.license || null,
    riskFlags,
    riskLevel,
    summaryZh: candidate.summaryZh || candidate.description || '待补充中文简介',
    openvsx: candidate.openvsx || null,
    installCmd: candidate.openvsx ? `在 Open VSX 搜索 ${candidate.openvsx}` : `参见仓库 README 安装`,
    verified: false,
  };
}

const isCli = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isCli) {
  console.error('summarize.mjs 不再作为收录入口。收件箱用 node scripts/review.mjs list，拒绝用 reject，核对后用 promote。');
  process.exit(1);
}
