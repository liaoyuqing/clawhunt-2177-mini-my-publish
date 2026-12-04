import type { SummaryCounts } from '../core/types';
import { BADGE_STORAGE_KEY } from '../core/constants';
import { buildBadgeState, syncBadge } from '../core/badge';

/** tabBar 中「我的」的下标 */
export const TABBAR_MY_INDEX = 1;

export function syncMineBadge(counts: SummaryCounts, now: Date) {
  return syncBadge(buildBadgeState(counts, now), {
    storage: {
      read(key: string) {
        return wx.getStorageSync(key) || null;
      },
      write(key: string, value) {
        wx.setStorageSync(key, value);
      },
    },
    tabBar: {
      set(text: string) {
        wx.setTabBarBadge({ index: TABBAR_MY_INDEX, text, fail() {} });
      },
      remove() {
        wx.removeTabBarBadge({ index: TABBAR_MY_INDEX, fail() {} });
      },
    },
  });
}

export function readMineBadge() {
  return wx.getStorageSync(BADGE_STORAGE_KEY) || null;
}
