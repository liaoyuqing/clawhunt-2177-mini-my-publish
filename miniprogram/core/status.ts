import type { ResourceStatus } from './constants';
import { STATUS_TABS } from './constants';

export type ActionKey =
  | 'continueEdit'
  | 'delete'
  | 'view'
  | 'offline'
  | 'renew'
  | 'revise'
  | 'resubmit'
  | 'renewExpired';

export interface ActionDef {
  key: ActionKey;
  label: string;
  primary: boolean;
  danger: boolean;
  /** 需要二次确认（删除 / 下架） */
  needsConfirm: boolean;
  /** 下架需先选原因 */
  requiresReason: boolean;
  /** 点击后跳转发布页的步骤（1 编辑 / 2 回显修改） */
  targetStep: 0 | 1 | 2;
  /** 操作提示（如续期需重新审核） */
  hint: string;
}

function def(partial: Partial<ActionDef> & { key: ActionKey; label: string }): ActionDef {
  return {
    primary: false,
    danger: false,
    needsConfirm: false,
    requiresReason: false,
    targetStep: 0,
    hint: '',
    ...partial,
  };
}

/** 各状态可用操作（需求原文逐条对应） */
const ACTIONS_BY_STATUS: Record<ResourceStatus, ActionDef[]> = {
  draft: [
    def({ key: 'continueEdit', label: '继续编辑', primary: true, targetStep: 1 }),
    def({ key: 'delete', label: '删除', danger: true, needsConfirm: true }),
  ],
  reviewing: [def({ key: 'view', label: '查看', primary: true })],
  published: [
    def({ key: 'offline', label: '下架', danger: true, needsConfirm: true, requiresReason: true }),
    def({ key: 'renew', label: '续期', primary: true, hint: '续期 30 天，到期前仍可继续展示' }),
  ],
  rejected: [def({ key: 'revise', label: '查看原因并修改', primary: true, targetStep: 2 })],
  offline: [def({ key: 'resubmit', label: '修改后重新提交', primary: true, targetStep: 2 })],
  expired: [
    def({ key: 'renewExpired', label: '续期', primary: true, hint: '续期后需重新审核，审核通过才会重新展示' }),
  ],
};

export function actionsFor(status: ResourceStatus): ActionDef[] {
  return (ACTIONS_BY_STATUS[status] || []).map((item) => ({ ...item }));
}

export function findAction(status: ResourceStatus, key: ActionKey): ActionDef | null {
  const hit = (ACTIONS_BY_STATUS[status] || []).filter((item) => item.key === key);
  return hit.length > 0 ? { ...hit[0] } : null;
}

export interface TransitionResult {
  next: ResourceStatus | null;
  removed: boolean;
  reviewRequired: boolean;
  /** 续期天数，0 表示不延长有效期 */
  extendsDays: number;
}

/** 状态机：状态 + 操作 -> 新状态；非法组合返回 null */
export function transition(from: ResourceStatus, action: ActionKey): TransitionResult | null {
  const allowed = findAction(from, action);
  if (!allowed) {
    return null;
  }
  switch (action) {
    case 'delete':
      return { next: null, removed: true, reviewRequired: false, extendsDays: 0 };
    case 'offline':
      return { next: 'offline', removed: false, reviewRequired: false, extendsDays: 0 };
    case 'renew':
      return { next: 'published', removed: false, reviewRequired: false, extendsDays: 30 };
    case 'renewExpired':
      return { next: 'reviewing', removed: false, reviewRequired: true, extendsDays: 30 };
    case 'revise':
      return { next: 'draft', removed: false, reviewRequired: false, extendsDays: 0 };
    case 'resubmit':
      return { next: 'reviewing', removed: false, reviewRequired: true, extendsDays: 0 };
    case 'continueEdit':
      return { next: 'draft', removed: false, reviewRequired: false, extendsDays: 0 };
    case 'view':
      return { next: from, removed: false, reviewRequired: false, extendsDays: 0 };
    default:
      return null;
  }
}

export function isActionAllowed(status: ResourceStatus, action: ActionKey): boolean {
  return transition(status, action) !== null;
}

export function tabByStatus(status: ResourceStatus): string {
  const hit = STATUS_TABS.filter((tab) => tab.key === status);
  return hit.length > 0 ? hit[0].label : '';
}
