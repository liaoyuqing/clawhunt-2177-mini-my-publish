import { describe, it, expect } from 'vitest';
import { buildBadgeState, syncBadge, readBadge } from '../miniprogram/core/badge';
import { BADGE_STORAGE_KEY } from '../miniprogram/core/constants';
import type { SummaryCounts, BadgeState } from '../miniprogram/core/types';

const NOW = new Date(2026, 11, 4, 10, 0, 0);

function counts(overrides: Partial<SummaryCounts>): SummaryCounts {
  return { draft: 0, reviewing: 0, published: 0, rejected: 0, offline: 0, expired: 0, ...overrides };
}

function makePorts(initial: BadgeState | null = null) {
  const writes: Array<{ key: string; value: BadgeState }> = [];
  const tabCalls: string[] = [];
  let stored = initial;
  const ports = {
    storage: {
      read() {
        return stored;
      },
      write(key: string, value: BadgeState) {
        stored = value;
        writes.push({ key, value });
      },
    },
    tabBar: {
      set(text: string) {
        tabCalls.push('set:' + text);
      },
      remove() {
        tabCalls.push('remove');
      },
    },
  };
  return { ports, writes, tabCalls };
}

describe('角标状态构建', () => {
  it('角标数量 = 草稿 + 已驳回 + 已过期', () => {
    const state = buildBadgeState(counts({ draft: 2, rejected: 1, expired: 1, published: 3 }), NOW);
    expect(state.count).toBe(4);
    expect(state.text).toBe('4');
    expect(state.updatedAt).toBe(NOW.toISOString());
  });

  it('没有待处理时角标文案为空', () => {
    const state = buildBadgeState(counts({ published: 3 }), NOW);
    expect(state.text).toBe('');
    expect(state.count).toBe(0);
  });

  it('计数快照被深拷贝，后续修改不影响角标', () => {
    const source = counts({ draft: 1 });
    const state = buildBadgeState(source, NOW);
    source.draft = 9;
    expect(state.counts.draft).toBe(1);
  });
});

describe('角标同步（AC3：我的页 + tabBar）', () => {
  it('写固定存储键并调用 tabBar.set', () => {
    const { ports, writes, tabCalls } = makePorts();
    syncBadge(buildBadgeState(counts({ draft: 2, rejected: 1, expired: 1 }), NOW), ports);
    expect(writes.length).toBe(1);
    expect(writes[0].key).toBe(BADGE_STORAGE_KEY);
    expect(writes[0].value.count).toBe(4);
    expect(tabCalls).toEqual(['set:4']);
  });

  it('清空后移除 tabBar 角标但仍写存储', () => {
    const { ports, writes, tabCalls } = makePorts();
    syncBadge(buildBadgeState(counts({ published: 5 }), NOW), ports);
    expect(tabCalls).toEqual(['remove']);
    expect(writes[0].value.text).toBe('');
  });

  it('操作后再次同步会覆盖为最新值', () => {
    const { ports, tabCalls } = makePorts();
    syncBadge(buildBadgeState(counts({ draft: 2, rejected: 1, expired: 1 }), NOW), ports);
    syncBadge(buildBadgeState(counts({ draft: 1, rejected: 1, expired: 1 }), NOW), ports);
    expect(tabCalls).toEqual(['set:4', 'set:3']);
  });

  it('可读回上一次写入的角标', () => {
    const { ports } = makePorts();
    const state = buildBadgeState(counts({ draft: 3 }), NOW);
    syncBadge(state, ports);
    expect(readBadge(ports)!.count).toBe(3);
  });
});
