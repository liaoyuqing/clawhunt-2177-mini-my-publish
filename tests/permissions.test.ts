import { describe, it, expect } from 'vitest';
import { isColleague, canManage, COLLEAGUE_BADGE_TEXT } from '../miniprogram/core/permissions';

const admin = { userId: 'u-me', role: 'admin' as const, orgName: '会员空间平台' };
const member = { userId: 'u-me', role: 'member' as const, orgName: '会员空间平台' };

describe('同事发布标记', () => {
  it('企业管理员看到他人资源标「同事发布」', () => {
    expect(isColleague('u-colleague', admin)).toBe(true);
    expect(COLLEAGUE_BADGE_TEXT).toBe('同事发布');
  });

  it('管理员看自己的资源不标', () => {
    expect(isColleague('u-me', admin)).toBe(false);
  });

  it('普通成员视角一律不标', () => {
    expect(isColleague('u-colleague', member)).toBe(false);
    expect(isColleague('u-me', member)).toBe(false);
  });
});

describe('管理权限', () => {
  it('管理员可管理全部资源', () => {
    expect(canManage('u-colleague', admin)).toBe(true);
  });

  it('普通成员只能管理本人资源', () => {
    expect(canManage('u-me', member)).toBe(true);
    expect(canManage('u-colleague', member)).toBe(false);
  });
});
