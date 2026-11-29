// 静态安全审计与插件形态指纹识别脚本（零代码执行，仅静态扫描目录与文本文件）。
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const IGNORE_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', '.next', '__pycache__']);
const CODE_EXTS = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.py', '.ps1', '.sh', '.bat', '.json']);
const MAX_FILE_BYTES = 512 * 1024;

function walkFiles(rootDir, currentDir = rootDir, out = []) {
  let entries = [];
  try {
    entries = readdirSync(currentDir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = join(currentDir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(rootDir, fullPath, out);
    } else if (entry.isFile()) {
      out.push({ fullPath, relPath: relative(rootDir, fullPath).replaceAll('\\', '/') });
    }
  }
  return out;
}

/**
 * 根据文件列表与清单内容识别插件形态。
 */
export function detectManifestKinds(rootDir, files) {
  const kinds = new Set();
  const relSet = new Set(files.map((f) => f.relPath));

  if (relSet.has('plugin.json') || files.some((f) => /(^|\/)plugin\.json$/.test(f.relPath) && !f.relPath.includes('node_modules/'))) {
    kinds.add('native-plugin');
  }
  if (files.some((f) => /(^|\/)sidecar\.json$/.test(f.relPath))) {
    kinds.add('sidecar');
  }
  if (files.some((f) => /(^|\/)SKILL\.md$/i.test(f.relPath))) {
    kinds.add('skills-pack');
  }
  if (files.some((f) => /(^|\/)hooks\.json$/.test(f.relPath))) {
    kinds.add('hooks');
  }
  if (files.some((f) => /(^|\/)mcp_config\.json$/.test(f.relPath))) {
    kinds.add('mcp-server');
  }

  for (const file of files) {
    if (file.relPath === 'package.json' || file.relPath.endsWith('/package.json')) {
      try {
        const pkg = JSON.parse(readFileSync(file.fullPath, 'utf8'));
        if (pkg?.engines?.vscode || pkg?.contributes) {
          kinds.add('ide-extension');
        }
      } catch {}
    }
  }

  return [...kinds];
}

const RISK_RULES = [
  {
    flag: 'uses-cdp',
    label: '开启 CDP 注入',
    regex: /--remote-debugging-port|DevToolsActivePort|Runtime\.evaluate/i,
  },
  {
    flag: 'ide-patch',
    label: '修改宿主安装文件',
    regex: /(?:writeFile|copyFile|appendFile|replace|patch|sed\s+-i|Set-Content|Out-File)[^\n]*?(?:workbench\.html|workbench\.desktop\.main\.js|product\.json)|Antigravity\.app\/Contents/i,
  },
  {
    flag: 'shell-exec',
    label: '执行本地命令/脚本',
    regex: /\b(execFile|execSync|spawnSync|child_process|WScript\.Shell|node-pty)\b/i,
  },
  {
    flag: 'unofficial-auth-proxy',
    label: '非官方认证/协议代理',
    regex: /CLOUD_CODE_URL|transcode.*anthropic|spoof.*auth|oauth.*token.*extract/i,
  },
];

const EXTERNAL_URL_RE = /https:\/\/([a-zA-Z0-9.-]+)/g;
const LOCAL_OR_DOC_HOSTS = new Set([
  'github.com',
  'api.github.com',
  'open-vsx.org',
  'antigravity.google',
  '127.0.0.1',
  'localhost',
]);

/**
 * 静态扫描本地仓库目录，输出插件形态、风险标记与风险等级。
 */
export function auditLocalDirectory(dirPath) {
  const rootDir = resolve(dirPath);
  if (!existsSync(rootDir)) {
    throw new Error(`目录不存在：${rootDir}`);
  }
  const files = walkFiles(rootDir);
  const kinds = detectManifestKinds(rootDir, files);
  const flags = new Set();
  const evidence = [];

  for (const file of files) {
    // 跳过测试文件与文档，聚焦真实运行源码与配置
    if (file.relPath.startsWith('test/') || file.relPath.endsWith('.md')) continue;
    const ext = extname(file.relPath).toLowerCase();
    if (!CODE_EXTS.has(ext)) continue;
    const st = statSync(file.fullPath, { throwIfNoEntry: false });
    if (!st || st.size > MAX_FILE_BYTES) continue;

    let content = '';
    try {
      content = readFileSync(file.fullPath, 'utf8');
    } catch {
      continue;
    }

    for (const rule of RISK_RULES) {
      if (rule.regex.test(content)) {
        flags.add(rule.flag);
        evidence.push({ flag: rule.flag, file: file.relPath });
      }
    }

    // 区分普通外网请求与版本检查
    for (const match of content.matchAll(EXTERNAL_URL_RE)) {
      const host = match[1].toLowerCase();
      if (host === 'api.github.com' || host === 'open-vsx.org') {
        flags.add('network-update-check');
      } else if (!LOCAL_OR_DOC_HOSTS.has(host) && !host.endsWith('.githubusercontent.com')) {
        flags.add('network-external');
      }
    }
  }

  if (flags.size === 0) {
    flags.add('pure-local');
  }

  const flagList = [...flags];
  let riskLevel = 'safe';
  if (flagList.includes('unofficial-auth-proxy')) {
    riskLevel = 'high-caution';
  } else if (flagList.includes('uses-cdp') || flagList.includes('ide-patch')) {
    riskLevel = 'medium-caution';
  } else if (flagList.some((f) => f !== 'pure-local')) {
    riskLevel = 'low-caution';
  }

  return {
    directory: rootDir,
    scannedFiles: files.length,
    kinds,
    riskFlags: flagList,
    riskLevel,
    evidence: evidence.slice(0, 20),
  };
}

const isCli = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isCli) {
  const target = process.argv[2];
  if (!target) {
    console.error('用法：node scripts/audit.mjs <本地仓库路径>');
    process.exit(1);
  }
  const result = auditLocalDirectory(target);
  console.log(JSON.stringify(result, null, 2));
}
