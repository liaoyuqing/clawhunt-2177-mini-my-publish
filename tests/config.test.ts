import { describe, it, expect } from 'vitest';
import { ConfigError, readEnvConfig, maskConfig } from '../miniprogram/core/config';

const GOOD = { MINI_APP_API_BASE: 'https://api.example.test/v1', MINI_APP_ENV: 'test' };

describe('部署配置只从环境变量读取', () => {
  it('两个键齐全时返回配置对象', () => {
    const config = readEnvConfig({ ...GOOD });
    expect(config.apiBase).toBe('https://api.example.test/v1');
    expect(config.env).toBe('test');
  });

  it('缺 MINI_APP_API_BASE 抛 ConfigError 而不是使用默认值', () => {
    try {
      readEnvConfig({ MINI_APP_ENV: 'test' });
      expect.unreachable('应当抛出 ConfigError');
    } catch (error) {
      expect(error).toBeInstanceOf(ConfigError);
      expect((error as ConfigError).missing).toEqual(['MINI_APP_API_BASE']);
      expect((error as ConfigError).message).toContain('MINI_APP_API_BASE');
    }
  });

  it('两个键都缺时一次性列出全部缺失项', () => {
    try {
      readEnvConfig({});
      expect.unreachable('应当抛出 ConfigError');
    } catch (error) {
      expect((error as ConfigError).missing).toEqual(['MINI_APP_API_BASE', 'MINI_APP_ENV']);
    }
  });

  it('空字符串与纯空白等同于缺失，不会退化成默认值', () => {
    expect(() => readEnvConfig({ ...GOOD, MINI_APP_API_BASE: '' })).toThrow(ConfigError);
    expect(() => readEnvConfig({ ...GOOD, MINI_APP_ENV: '   ' })).toThrow(ConfigError);
  });

  it('环境名不在枚举内时抛 ConfigError', () => {
    try {
      readEnvConfig({ ...GOOD, MINI_APP_ENV: 'staging' });
      expect.unreachable('应当抛出 ConfigError');
    } catch (error) {
      expect((error as ConfigError).message).toContain('MINI_APP_ENV');
    }
  });

  it('接口基地址必须是 https', () => {
    expect(() => readEnvConfig({ ...GOOD, MINI_APP_API_BASE: 'http://api.example.test' })).toThrow(ConfigError);
  });

  it('脱敏后只保留主机名与环境名', () => {
    const masked = maskConfig(readEnvConfig({ ...GOOD }));
    expect(masked).toEqual({ apiBaseHost: 'api.example.test', env: 'test' });
  });
});
