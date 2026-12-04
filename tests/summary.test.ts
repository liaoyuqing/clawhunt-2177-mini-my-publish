import { describe, it, expect } from 'vitest';
import {
  emptyCounts,
  normalizeCounts,
  totalOf,
  actionRequiredCount,
  badgeText,
  applyOperation,
  countsFromItems,
  tabsWithCounts,
} from '../miniprogram/core/summary';
import { STATUS_TABS } from '../miniprogram/core/constants';
import { createMockStore } from '../miniprogram/core/mock/store';

describe('summary 计数规整', () => {
  it('缺失字段补 0，负数与非法值归零', () => {
    const counts = normalizeCounts({ draft: 2, published: -3, expired: NaN as unknown as number });
    expect(counts.draft).toBe(2);
    expect(counts.published).toBe(0);
    expect(counts.expired).toBe(0);
    expect(totalOf(counts)).toBe(2);
  });

  it('null 输入返回全零', () => {
    expect(totalOf(normalizeCounts(null))).toBe(0);
  });
});

describe('待处理数量与角标文案', () => {
  it('待处理 = 草稿 + 已驳回 + 已过期', () => {
    const counts = { ...emptyCounts(), draft: 2, rejected: 1, expired: 1, published: 9 };
    expect(actionRequiredCount(counts)).toBe(4);
  });

  it('0 不显示角标，超过 99 显示 99+', () => {
    expect(badgeText(0)).toBe('');
    expect(badgeText(7)).toBe('7');
    expect(badgeText(99)).toBe('99');
    expect(badgeText(100)).toBe('99+');
  });
});

describe('操作后的计数修正', () => {
  it('删除草稿：源状态减一，总数减一', () => {
    const before = { ...emptyCounts(), draft: 2 };
    const after = applyOperation(before, 'draft', null, true);
    expect(after.draft).toBe(1);
    expect(totalOf(after)).toBe(1);
    expect(before.draft).toBe(2); // 不可变，原计数不被改写
  });

  it('下架：已上架减一、已下架加一', () => {
    const before = { ...emptyCounts(), published: 3, offline: 1 };
    const after = applyOperation(before, 'published', 'offline', false);
    expect(after.published).toBe(2);
    expect(after.offline).toBe(2);
  });

  it('同状态续期不重复计数', () => {
    const before = { ...emptyCounts(), published: 3 };
    const after = applyOperation(before, 'published', 'published', false);
    expect(after.published).toBe(3);
  });

  it('过期续期：已过期减一、审核中加一', () => {
    const before = { ...emptyCounts(), expired: 1, reviewing: 1 };
    const after = applyOperation(before, 'expired', 'reviewing', false);
    expect(after.expired).toBe(0);
    expect(after.reviewing).toBe(2);
  });

  it('计数不会减到负数', () => {
    const after = applyOperation({ ...emptyCounts(), draft: 0 }, 'draft', null, true);
    expect(after.draft).toBe(0);
  });
});

describe('Tab 计数与数据一致性', () => {
  it('六个 Tab 顺序固定且各自带数量', () => {
    const counts = { ...emptyCounts(), draft: 2, reviewing: 1, published: 3, rejected: 1, offline: 1, expired: 1 };
    const tabs = tabsWithCounts(STATUS_TABS, counts);
    expect(tabs.map((tab) => tab.label)).toEqual(['草稿', '审核中', '已上架', '已驳回', '已下架', '已过期']);
    expect(tabs.map((tab) => tab.count)).toEqual([2, 1, 3, 1, 1, 1]);
    expect(tabs[0].countText).toBe('2');
  });

  it('mock 数据的实际条数与 summary 计数一致', () => {
    const store = createMockStore(new Date(2026, 11, 4, 10, 0, 0));
    const counts = countsFromItems(store.items);
    expect(store.items.length).toBe(18);
    expect(counts).toEqual({ draft: 2, reviewing: 1, published: 12, rejected: 1, offline: 1, expired: 1 });
  });
});
