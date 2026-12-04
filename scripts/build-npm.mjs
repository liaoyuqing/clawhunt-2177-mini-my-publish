// 把 tdesign-miniprogram 的构建产物复制到 miniprogram/miniprogram_npm，
// 让工程在未安装 npm 依赖的环境里也能直接编译预览。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..');
const src = path.join(repo, 'node_modules', 'tdesign-miniprogram', 'miniprogram_dist');
const dest = path.join(repo, 'miniprogram', 'miniprogram_npm', 'tdesign-miniprogram');

if (!fs.existsSync(src)) {
  process.stderr.write('未找到 ' + src + '，请先执行 npm install');
  process.exit(1);
}

fs.rmSync(dest, { recursive: true, force: true });
fs.mkdirSync(dest, { recursive: true });
fs.cpSync(src, dest, { recursive: true });
const count = (function walk(dir) {
  let n = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    n += entry.isDirectory() ? walk(path.join(dir, entry.name)) : 1;
  }
  return n;
})(dest);
process.stdout.write('已复制 ' + count + ' 个文件到 miniprogram/miniprogram_npm/tdesign-miniprogram' + '\n');
