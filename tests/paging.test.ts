import { describe, it, expect } from 'vitest';
import { initialPagingState, appendPage, replacePage, canLoadMore } from '../miniprogram/core/paging';
import type { ListResponse, ResourceItem } from '../miniprogram/core/types';

function row(id: string): ResourceItem {
  return {
    id,
    title: '资源 ' + id,
    typeKey: 'space',
    typeLabel: '场地',
    categoryKey: 'office',
    categoryLabel: '办公空间',
    status: 'published',
    views: 0,
    intents: 0,
    publishedAt: null,
    updatedAt: '2026-12-01T00:00:00.000Z',
    expiresAt: null,
    ownerId: 'u-me',
    ownerName: '林一舟',
    rejectReason: null,
    offlineReason: null,
  };
}

function page(items: ResourceItem[], pageNo: number, hasMore: boolean): ListResponse {
  return {
    items,
    total: 25,
    page: pageNo,
    pageSize: 10,
    hasMore,
    summary: { counts: { draft: 0, reviewing: 0, published: 25, rejected: 0, offline: 0, expired: 0 }, updatedAt: '2026-12-04T00:00:00.000Z' },
  };
}

describe('上拉加载与下拉刷新', () => {
  it('初始状态允许加载', () => {
    const state = initialPagingState();
    expect(state.items).toEqual([]);
    expect(canLoadMore(state)).toBe(true);
  });

  it('下拉刷新只保留第一页', () => {
    const state = replacePage(page([row('a'), row('b')], 1, true));
    expect(state.items.length).toBe(2);
    expect(state.page).toBe(1);
    expect(state.loading).toBe(false);
  });

  it('上拉加载追加并对重复 id 去重', () => {
    let state = replacePage(page([row('a'), row('b')], 1, true));
    state = appendPage(state, page([row('b'), row('c')], 2, false));
    expect(state.items.map((item) => item.id)).toEqual(['a', 'b', 'c']);
    expect(state.page).toBe(2);
    expect(state.hasMore).toBe(false);
  });

  it('没有更多或加载中时不再请求', () => {
    const state = replacePage(page([row('a')], 1, false));
    expect(canLoadMore(state)).toBe(false);
    const loading = { ...replacePage(page([row('a')], 1, true)), loading: true };
    expect(canLoadMore(loading)).toBe(false);
  });
});
