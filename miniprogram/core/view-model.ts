import type { ResourceItem, Viewer } from './types';
import { STATUS_LABEL, STATUS_THEME } from './constants';
import { expiryView, formatDate } from './expiry';
import { actionsFor } from './status';
import { isColleague, COLLEAGUE_BADGE_TEXT } from './permissions';

export interface ActionVM {
  key: string;
  label: string;
  primary: boolean;
  danger: boolean;
}

export interface ListItemVM {
  id: string;
  title: string;
  typeLabel: string;
  categoryLabel: string;
  statusText: string;
  statusTheme: string;
  viewsText: string;
  intentsText: string;
  metaText: string;
  timeLabel: string;
  timeText: string;
  expiryText: string;
  expiryTone: string;
  expiringSoon: boolean;
  colleague: boolean;
  colleagueText: string;
  rejectReason: string;
  actions: ActionVM[];
}

/** 浏览量 / 对接意向数：超过 1 万折算为「x.x万」 */
export function formatMetric(value: number): string {
  if (!Number.isFinite(value) || value < 0) {
    return '0';
  }
  if (value >= 10000) {
    const wan = value / 10000;
    const text = wan.toFixed(1);
    return text.replace(/\.0$/, '') + '万';
  }
  return String(Math.floor(value));
}

function timeOf(item: ResourceItem): { label: string; text: string } {
  if (item.status === 'draft' || item.status === 'rejected') {
    return { label: '更新', text: formatDate(item.updatedAt) };
  }
  if (item.publishedAt) {
    return { label: '发布', text: formatDate(item.publishedAt) };
  }
  return { label: '更新', text: formatDate(item.updatedAt) };
}

export function buildListItem(item: ResourceItem, viewer: Viewer, now: Date): ListItemVM {
  const expiry = expiryView(item.expiresAt, now);
  const time = timeOf(item);
  const colleague = isColleague(item.ownerId, viewer);
  return {
    id: item.id,
    title: item.title,
    typeLabel: item.typeLabel,
    categoryLabel: item.categoryLabel,
    statusText: STATUS_LABEL[item.status],
    statusTheme: STATUS_THEME[item.status],
    viewsText: formatMetric(item.views),
    intentsText: formatMetric(item.intents),
    metaText: '浏览 ' + formatMetric(item.views) + ' · 意向 ' + formatMetric(item.intents),
    timeLabel: time.label,
    timeText: time.text,
    expiryText: expiry.dateText,
    expiryTone: expiry.tone,
    expiringSoon: expiry.expiringSoon,
    colleague,
    colleagueText: colleague ? COLLEAGUE_BADGE_TEXT : '',
    rejectReason: item.rejectReason || '',
    actions: actionsFor(item.status).map((action) => ({
      key: action.key,
      label: action.label,
      primary: action.primary,
      danger: action.danger,
    })),
  };
}

export function buildList(items: ResourceItem[], viewer: Viewer, now: Date): ListItemVM[] {
  return items.map((item) => buildListItem(item, viewer, now));
}
