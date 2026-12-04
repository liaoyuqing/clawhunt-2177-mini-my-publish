// 构建期把环境变量写进小程序可读的配置文件。缺少必需变量时以非 0 退出并打印缺失项。
// 运行：node scripts/gen-config.mjs（需要 MINI_APP_API_BASE 与 MINI_APP_ENV）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..');

const REQUIRED = ['MINI_APP_API_BASE', 'MINI_APP_ENV'];
const ENVS = ['dev', 'test', 'prod'];

class ConfigError extends Error {
  constructor(message, missing = []) {
    super(message);
    this.name = 'ConfigError';
    this.missing = missing;
  }
}

function readEnvConfig(env) {
  const missing = REQUIRED.filter((key) => typeof env[key] !== 'string' || env[key].trim() === '');
  if (missing.length > 0) {
    throw new ConfigError('缺少必需的环境变量：' + missing.join('、'), missing);
  }
  const apiBase = env.MINI_APP_API_BASE.trim();
  const mode = env.MINI_APP_ENV.trim();
  if (ENVS.indexOf(mode) < 0) {
    throw new ConfigError('MINI_APP_ENV 只能是 ' + ENVS.join(' / ') + '，实际为 ' + mode);
  }
  if (!/^https:\/\//.test(apiBase)) {
    throw new ConfigError('MINI_APP_API_BASE 必须是 https 地址');
  }
  return { apiBase, env: mode };
}

let config;
try {
  config = readEnvConfig(process.env);
} catch (error) {
  process.stderr.write('[ConfigError] ' + error.message + '\n');
  process.exit(1);
}

const body = [
  '// 由 scripts/gen-config.mjs 依据环境变量生成，请勿手改。',
  'export const APP_CONFIG = {',
  '  apiBase: ' + JSON.stringify(config.apiBase) + ',',
  '  env: ' + JSON.stringify(config.env) + ',',
  '} as const;',
  '',
].join('\n');
fs.writeFileSync(path.join(repo, 'miniprogram', 'config.generated.ts'), body, 'utf8');
process.stdout.write('已写入 miniprogram/config.generated.ts（env=' + config.env + '）\n');
