import { EXPIRY_SOON_DAYS } from './constants';

const DAY_MS = 24 * 60 * 60 * 1000;

function dayStartOf(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** 按自然日计算剩余天数：今天到期 = 0，已过期 = 负数；无到期时间 = null */
export function daysUntil(expiresAt: string | null | undefined, now: Date): number | null {
  if (!expiresAt) {
    return null;
  }
  const target = new Date(expiresAt);
  if (Number.isNaN(target.getTime())) {
    return null;
  }
  return Math.round((dayStartOf(target) - dayStartOf(now)) / DAY_MS);
}

export function isExpiringSoon(expiresAt: string | null | undefined, now: Date): boolean {
  const days = daysUntil(expiresAt, now);
  return days !== null && days >= 0 && days <= EXPIRY_SOON_DAYS;
}

export function pad2(value: number): string {
  return value < 10 ? '0' + value : String(value);
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) {
    return '';
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return '';
  }
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

export interface ExpiryView {
  dateText: string;
  expired: boolean;
  expiringSoon: boolean;
  daysLeft: number | null;
  tone: 'normal' | 'warning' | 'muted';
}

/** 列表项到期展示：无到期时间显示「长期有效」；剩余 <= 7 天标橙色「即将到期」 */
export function expiryView(expiresAt: string | null | undefined, now: Date): ExpiryView {
  const daysLeft = daysUntil(expiresAt, now);
  if (daysLeft === null) {
    return { dateText: '长期有效', expired: false, expiringSoon: false, daysLeft: null, tone: 'normal' };
  }
  const expired = daysLeft < 0;
  const expiringSoon = expiringSoonDays(daysLeft);
  return {
    dateText: '到期 ' + formatDate(String(expiresAt)),
    expired,
    expiringSoon,
    daysLeft,
    tone: expired ? 'muted' : expiringSoon ? 'warning' : 'normal',
  };
}

function expiringSoonDays(daysLeft: number): boolean {
  return daysLeft >= 0 && daysLeft <= EXPIRY_SOON_DAYS;
}
