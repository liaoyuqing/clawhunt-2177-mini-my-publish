import { describe, it, expect } from 'vitest';
import { daysUntil, isExpiringSoon, expiryView, formatDate, pad2 } from '../miniprogram/core/expiry';

const NOW = new Date(2026, 11, 4, 10, 0, 0); // 2026-12-04 10:00 本地时间

function day(offset: number, hour = 10): string {
  const d = new Date(2026, 11, 4, hour, 0, 0);
  d.setDate(d.getDate() + offset);
  return d.toISOString();
}

describe('到期天数计算', () => {
  it('今天到期按 0 天处理', () => {
    expect(daysUntil(day(0), NOW)).toBe(0);
  });

  it('按自然日计算，不受时刻影响', () => {
    expect(daysUntil(day(7, 23), NOW)).toBe(7);
    expect(daysUntil(day(-1, 1), NOW)).toBe(-1);
  });

  it('无到期时间或非法时间返回 null', () => {
    expect(daysUntil(null, NOW)).toBeNull();
    expect(daysUntil(undefined, NOW)).toBeNull();
    expect(daysUntil('not-a-date', NOW)).toBeNull();
  });
});

describe('7 天内到期判定（即将到期）', () => {
  it('剩余 0 到 7 天为即将到期', () => {
    [0, 1, 6, 7].forEach((offset) => {
      expect(isExpiringSoon(day(offset), NOW)).toBe(true);
    });
  });

  it('第 8 天不再算即将到期', () => {
    expect(isExpiringSoon(day(8), NOW)).toBe(false);
  });

  it('已过期资源不再显示即将到期', () => {
    expect(isExpiringSoon(day(-1), NOW)).toBe(false);
    expect(isExpiringSoon(null, NOW)).toBe(false);
  });
});

describe('列表到期展示', () => {
  it('无到期时间显示长期有效', () => {
    const view = expiryView(null, NOW);
    expect(view.dateText).toBe('长期有效');
    expect(view.tone).toBe('normal');
  });

  it('3 天后到期：橙色预警 + 到期日期', () => {
    const view = expiryView(day(3), NOW);
    expect(view.dateText).toBe('到期 2026-12-07');
    expect(view.expiringSoon).toBe(true);
    expect(view.tone).toBe('warning');
    expect(view.daysLeft).toBe(3);
  });

  it('30 天后到期为普通样式', () => {
    const view = expiryView(day(30), NOW);
    expect(view.expiringSoon).toBe(false);
    expect(view.tone).toBe('normal');
  });

  it('已过期标灰并标记 expired', () => {
    const view = expiryView(day(-5), NOW);
    expect(view.expired).toBe(true);
    expect(view.tone).toBe('muted');
    expect(view.daysLeft).toBe(-5);
  });
});

describe('日期格式化', () => {
  it('按月日补零', () => {
    expect(pad2(3)).toBe('03');
    expect(pad2(11)).toBe('11');
    expect(formatDate('2026-01-05T10:00:00+08:00')).toBe('2026-01-05');
  });
});
