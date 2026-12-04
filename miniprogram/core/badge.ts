import { BADGE_STORAGE_KEY } from './constants';
import type { SummaryCounts, BadgeState } from './types';
import { actionRequiredCount, badgeText } from './summary';

export interface BadgeStoragePort {
  read(key: string): BadgeState | null;
  write(key: string, value: BadgeState): void;
}

export interface TabBarBadgePort {
  set(text: string): void;
  remove(): void;
}

export interface BadgePorts {
  storage: BadgeStoragePort;
  tabBar: TabBarBadgePort;
}

export function buildBadgeState(counts: SummaryCounts, now: Date): BadgeState {
  const count = actionRequiredCount(counts);
  return {
    text: badgeText(count),
    count,
    counts: { ...counts },
    updatedAt: now.toISOString(),
  };
}

/** 一次操作成功后调用：写「我的」页角标存储 + 刷新 tabBar 角标，返回本次落地值 */
export function syncBadge(state: BadgeState, ports: BadgePorts): BadgeState {
  ports.storage.write(BADGE_STORAGE_KEY, state);
  if (state.text) {
    ports.tabBar.set(state.text);
  } else {
    ports.tabBar.remove();
  }
  return state;
}

export function readBadge(ports: BadgePorts): BadgeState | null {
  return ports.storage.read(BADGE_STORAGE_KEY);
}
