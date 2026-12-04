/**
 * 部署配置：只从环境变量读取，缺少必需项即抛 ConfigError，不提供任何默认值。
 * 小程序运行时没有 process.env，因此本模块同时被构建期脚本（scripts/gen-config.mjs）
 * 与单元测试调用，作为「环境变量 → 配置对象」的唯一入口。
 */

export class ConfigError extends Error {
  readonly missing: string[];

  constructor(message: string, missing: string[] = []) {
    super(message);
    this.name = 'ConfigError';
    this.missing = missing;
  }
}

export const REQUIRED_KEYS = ['MINI_APP_API_BASE', 'MINI_APP_ENV'] as const;

export type ConfigKey = (typeof REQUIRED_KEYS)[number];

export interface AppConfig {
  apiBase: string;
  env: 'dev' | 'test' | 'prod';
}

export type EnvSource = Record<string, string | undefined>;

const ALLOWED_ENVS = ['dev', 'test', 'prod'];

function nonEmpty(raw: string | undefined): string | null {
  if (typeof raw !== 'string') {
    return null;
  }
  const value = raw.trim();
  return value === '' ? null : value;
}

/** 读取并校验配置；任何缺失或非法都抛 ConfigError，绝不回退到内置默认值 */
export function readEnvConfig(env: EnvSource): AppConfig {
  const missing: string[] = [];
  REQUIRED_KEYS.forEach((key) => {
    if (nonEmpty(env[key]) === null) {
      missing.push(key);
    }
  });
  if (missing.length > 0) {
    throw new ConfigError('缺少必需的环境变量：' + missing.join('、'), missing);
  }
  const apiBase = nonEmpty(env.MINI_APP_API_BASE) as string;
  const rawEnv = nonEmpty(env.MINI_APP_ENV) as string;
  if (ALLOWED_ENVS.indexOf(rawEnv) < 0) {
    throw new ConfigError('MINI_APP_ENV 只能是 ' + ALLOWED_ENVS.join(' / ') + '，实际为 ' + rawEnv);
  }
  if (!/^https:\/\//.test(apiBase)) {
    throw new ConfigError('MINI_APP_API_BASE 必须是 https 地址');
  }
  return { apiBase, env: rawEnv as AppConfig['env'] };
}

/** 展示用：把配置里的主机名换成固定占位，避免日志里出现完整地址 */
export function maskConfig(config: AppConfig): { apiBaseHost: string; env: string } {
  const host = config.apiBase.replace(/^https:\/\//, '').split('/')[0];
  return { apiBaseHost: host, env: config.env };
}
