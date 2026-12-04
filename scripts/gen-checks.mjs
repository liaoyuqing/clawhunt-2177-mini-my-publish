// 生成 docs/checks 下的类型检查与单元测试证据：真实执行、记录 exit_code 与真实末行。
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..');
const out = path.join(repo, 'docs', 'checks');
fs.mkdirSync(out, { recursive: true });

const TSC = path.join(repo, 'node_modules', 'typescript', 'bin', 'tsc');
const VITEST = path.join(repo, 'node_modules', 'vitest', 'vitest.mjs');

function runNode(arg0, args) {
  try {
    const text = execFileSync(process.execPath, [arg0, ...args], {
      cwd: repo,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { code: 0, text };
  } catch (error) {
    const e = error;
    return { code: typeof e.status === 'number' ? e.status : 1, text: (e.stdout || '') + (e.stderr || '') };
  }
}

function lines(text) {
  return text.split(/\r?\n/).filter((line) => line.trim() !== '');
}

const tsc = runNode(TSC, ['--noEmit', '-p', 'tsconfig.json']);
const tscLines = lines(tsc.text);
const tscLog = [
  '# 类型检查证据',
  '',
  '命令：node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json',
  '工作目录：仓库根',
  'exit_code=' + tsc.code,
  'stdout 行数=' + tscLines.length,
  '真实末行：' + (tscLines.length > 0 ? tscLines[tscLines.length - 1] : '(无输出)'),
  '',
].join('\n');
fs.writeFileSync(path.join(out, '01-typecheck.log'), tscLog, 'utf8');

const test = runNode(VITEST, ['run']);
const testLines = lines(test.text);
const fileLine = testLines.find((line) => line.startsWith(' Test Files')) || '(未找到 Test Files 行)';
const caseLine = testLines.find((line) => /(^|\s)Tests\s/.test(line)) || '(未找到 Tests 行)';
const testLog = [
  '# 单元测试证据',
  '',
  '命令：node node_modules/vitest/vitest.mjs run',
  '工作目录：仓库根',
  'exit_code=' + test.code,
  '文件统计行：' + fileLine.trim(),
  '用例统计行：' + caseLine.trim(),
  '真实末行：' + testLines[testLines.length - 1].trim(),
  '',
].join('\n');
fs.writeFileSync(path.join(out, '02-test.log'), testLog, 'utf8');

process.stdout.write(tscLog + '\n' + testLog);
