import type { ListResponse, ResourceItem } from './types';

export interface PagingState {
  items: ResourceItem[];
  total: number;
  page: number;
  hasMore: boolean;
  loading: boolean;
}

export function initialPagingState(): PagingState {
  return { items: [], total: 0, page: 0, hasMore: true, loading: false };
}

/** 追加一页：按 id 去重，防止上拉加载重复请求时出现重复行 */
export function appendPage(state: PagingState, page: ListResponse): PagingState {
  const seen: Record<string, boolean> = {};
  const merged: ResourceItem[] = [];
  state.items.concat(page.items).forEach((item) => {
    if (!seen[item.id]) {
      seen[item.id] = true;
      merged.push(item);
    }
  });
  return {
    items: merged,
    total: page.total,
    page: page.page,
    hasMore: page.hasMore,
    loading: false,
  };
}

/** 下拉刷新：丢弃旧数据，只保留第一页 */
export function replacePage(page: ListResponse): PagingState {
  return {
    items: page.items.slice(),
    total: page.total,
    page: page.page,
    hasMore: page.hasMore,
    loading: false,
  };
}

export function canLoadMore(state: PagingState): boolean {
  return state.hasMore && !state.loading;
}
