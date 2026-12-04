import type { ResourceItem } from './types';
import type { ResourceStatus } from './constants';

export interface ConfirmSpec {
  title: string;
  content: string;
  confirmText: string;
  cancelText: string;
  tone: 'danger' | 'primary';
}

export interface OfflineReason {
  value: string;
  label: string;
}

export const OFFLINE_REASONS: OfflineReason[] = [
  { value: 'matched', label: '资源已完成对接' },
  { value: 'pause', label: '暂停对外展示' },
  { value: 'info', label: '信息有误需修正' },
  { value: 'other', label: '其他原因' },
];

export function offlineReasonLabel(value: string | null | undefined): string {
  if (!value) {
    return '';
  }
  const hit = OFFLINE_REASONS.filter((reason) => reason.value === value);
  return hit.length > 0 ? hit[0].label : '';
}

export function validateOfflineReason(value: string | null | undefined): { ok: boolean; message: string } {
  if (offlineReasonLabel(value)) {
    return { ok: true, message: '' };
  }
  return { ok: false, message: '请先选择下架原因' };
}

/** 删除二次确认（AC2） */
export function buildDeleteConfirm(item: Pick<ResourceItem, 'title'>): ConfirmSpec {
  return {
    title: '删除草稿',
    content: '删除后不可恢复，确定删除「' + item.title + '」吗？',
    confirmText: '删除',
    cancelText: '再想想',
    tone: 'danger',
  };
}

/** 下架二次确认（AC2）：确认文案带上已选原因，避免误操作 */
export function buildOfflineConfirm(
  item: Pick<ResourceItem, 'title'>,
  reasonValue: string
): ConfirmSpec {
  const reason = offlineReasonLabel(reasonValue);
  return {
    title: '下架资源',
    content: '「' + item.title + '」下架后不再展示，原因：' + reason + '。确定下架吗？',
    confirmText: '确认下架',
    cancelText: '取消',
    tone: 'danger',
  };
}

export function renewHint(status: ResourceStatus): string {
  return status === 'expired'
    ? '续期后需重新审核，审核通过才会重新展示'
    : '续期 30 天，到期前仍可继续展示';
}

/** 操作成功提示文案 */
export function successToast(action: string): string {
  switch (action) {
    case 'delete':
      return '已删除';
    case 'offline':
      return '已下架';
    case 'renew':
      return '已续期 30 天';
    case 'renewExpired':
      return '已续期，等待重新审核';
    case 'resubmit':
      return '已重新提交审核';
    default:
      return '操作成功';
  }
}
