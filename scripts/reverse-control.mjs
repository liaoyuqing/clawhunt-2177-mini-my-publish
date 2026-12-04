// 反向对照：故意改坏三处关键实现，确认用例转红；还原后确认转绿。
// 只在临时副本上操作，不改动工作区文件。
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..');

const CASES = [
  {
    name: 'R1 到期阈值改坏：把 7 天改成 -1（永远不触发「即将到期」）',
    file: 'miniprogram/core/constants.ts',
    from: 'export const EXPIRY_SOON_DAYS = 7;',
    to: 'export const EXPIRY_SOON_DAYS = -1;',
    expect: 'tests/expiry.test.ts',
  },
  {
    name: 'R2 二次确认改坏：删除确认文案里删掉「不可恢复」',
    file: 'miniprogram/core/flows.ts',
    from: '删除后不可恢复',
    to: '删除后仍可找回',
    expect: 'tests/flows.test.ts',
  },
  {
    name: 'R3 角标同步改坏：syncBadge 不再写存储键',
    file: 'miniprogram/core/badge.ts',
    from: '  ports.storage.write(BADGE_STORAGE_KEY, state);',
    to: '  // ports.storage.write(BADGE_STORAGE_KEY, state);',
    expect: 'tests/badge.test.ts',
  },
];

const OUT = path.join(repo, 'docs', 'checks');
fs.mkdirSync(OUT, { recursive: true });
const lines = [];

const VITEST = path.join(repo, 'node_modules', 'vitest', 'vitest.mjs');

function runVitest(cwd, filter) {
  try {
    const stdout = execFileSync(process.execPath, [VITEST, 'run', filter], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { code: 0, text: stdout };
  } catch (error) {
    const e = error;
    const text = (e.stdout || '') + (e.stderr || '');
    return { code: typeof e.status === 'number' ? e.status : 1, text };
  }
}

function lastLines(text, n) {
  return text
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '')
    .slice(-n);
}

/** 从 vitest 输出里抓「Test Files / Tests」统计行，用于记录本次变红的用例数 */
function statsOf(text) {
  const out = [];
  text.split(/\r?\n/).forEach((line) => {
    if (/^\s*(Test Files|Tests)\s/.test(line)) {
      out.push(line.trim());
    }
  });
  return out;
}

lines.push('# 反向对照记录');
lines.push('');
lines.push('做法：把仓库复制到临时目录，逐个改坏一处实现后只跑对应用例文件，确认转红；');
lines.push('再还原该文件，确认转绿。工作区文件自始至终未被修改。');
lines.push('');

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'reverse-2177-'));
lines.push('临时副本：' + work);
lines.push('');

let allPassed = true;

for (const item of CASES) {
  fs.cpSync(path.join(repo, 'miniprogram'), path.join(work, 'miniprogram'), { recursive: true });
  fs.cpSync(path.join(repo, 'tests'), path.join(work, 'tests'), { recursive: true });
  for (const cfg of ['package.json', 'tsconfig.json', 'vitest.config.mjs']) {
    fs.copyFileSync(path.join(repo, cfg), path.join(work, cfg));
  }
  if (!fs.existsSync(path.join(work, 'node_modules'))) {
    fs.symlinkSync(path.join(repo, 'node_modules'), path.join(work, 'node_modules'), 'junction');
  }

  const target = path.join(work, item.file);
  const original = fs.readFileSync(target, 'utf8');
  if (!original.includes(item.from)) {
    lines.push('[' + item.name + '] 失败：未找到待改坏片段');
    allPassed = false;
    continue;
  }
  fs.writeFileSync(target, original.replace(item.from, item.to), 'utf8');
  const broken = runVitest(work, item.expect);
  lines.push('## ' + item.name);
  lines.push('命令：node node_modules/vitest/vitest.mjs run ' + item.expect);
  lines.push('exit_code=' + broken.code + '（期望非 0）');
  statsOf(broken.text).forEach((line) => lines.push('统计：' + line));
  lastLines(broken.text, 6).forEach((line) => lines.push('  ' + line));
  const redOk = broken.code !== 0;

  fs.writeFileSync(target, original, 'utf8');
  const restored = runVitest(work, item.expect);
  lines.push('还原后 exit_code=' + restored.code + '（期望 0）');
  statsOf(restored.text).forEach((line) => lines.push('统计：' + line));
  lastLines(restored.text, 4).forEach((line) => lines.push('  ' + line));
  const greenOk = restored.code === 0;
  lines.push('结论：' + (redOk && greenOk ? '改坏转红、还原转绿，对照成立' : '对照不成立'));
  lines.push('');
  if (!(redOk && greenOk)) {
    allPassed = false;
  }
}

fs.writeFileSync(path.join(OUT, '04-reverse-control.log'), lines.join('\n') + '\n', 'utf8');
fs.rmSync(work, { recursive: true, force: true });
process.stdout.write(lines.slice(-12).join('\n') + '\n');
process.exit(allPassed ? 0 : 1);
