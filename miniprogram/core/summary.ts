import type { ResourceItem, SummaryCounts } from './types';
import { ALL_STATUSES, type ResourceStatus } from './constants';

export function emptyCounts(): SummaryCounts {
  return {
    draft: 0,
    reviewing: 0,
    published: 0,
    rejected: 0,
    offline: 0,
    expired: 0,
  };
}

/** 把 summary 接口返回值规整为 6 个非负整数，缺字段按 0 处理 */
export function normalizeCounts(input: Partial<SummaryCounts> | null | undefined): SummaryCounts {
  const out = emptyCounts();
  if (!input) {
    return out;
  }
  ALL_STATUSES.forEach((status) => {
    const raw = (input as Record<string, unknown>)[status];
    const num = typeof raw === 'number' ? raw : Number(raw);
    out[status] = Number.isFinite(num) && num > 0 ? Math.floor(num) : 0;
  });
  return out;
}

export function totalOf(counts: SummaryCounts): number {
  return ALL_STATUSES.reduce((sum, status) => sum + counts[status], 0);
}

/** 需要用户处理的数量：草稿 + 已驳回 + 已过期 */
export function actionRequiredCount(counts: SummaryCounts): number {
  return counts.draft + counts.rejected + counts.expired;
}

export function badgeText(count: number): string {
  if (count <= 0) {
    return '';
  }
  return count > 99 ? '99+' : String(count);
}

/** 操作成功后本地即时修正计数：源状态 -1，目标状态 +1；删除只减不加 */
export function applyOperation(
  counts: SummaryCounts,
  from: ResourceStatus,
  next: ResourceStatus | null,
  removed: boolean
): SummaryCounts {
  if (!removed && next === from) {
    return { ...counts };
  }
  const out: SummaryCounts = { ...counts };
  out[from] = Math.max(0, out[from] - 1);
  if (!removed && next) {
    out[next] = out[next] + 1;
  }
  return out;
}

export function countsFromItems(items: ResourceItem[]): SummaryCounts {
  const out = emptyCounts();
  items.forEach((item) => {
    if (out[item.status] !== undefined) {
      out[item.status] = out[item.status] + 1;
    }
  });
  return out;
}

export function tabsWithCounts(
  tabs: Array<{ key: ResourceStatus; label: string; emptyText: string }>,
  counts: SummaryCounts
) {
  return tabs.map((tab) => ({
    ...tab,
    count: counts[tab.key] || 0,
    countText: badgeText(counts[tab.key] || 0),
  }));
}
