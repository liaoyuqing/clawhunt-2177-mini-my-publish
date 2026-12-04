import { describe, it, expect } from 'vitest';
import { actionsFor, transition, isActionAllowed, findAction } from '../miniprogram/core/status';
import type { ResourceStatus } from '../miniprogram/core/constants';

function labels(status: ResourceStatus): string[] {
  return actionsFor(status).map((action) => action.label);
}

describe('六种状态的操作按钮（需求原文逐条）', () => {
  it('草稿：继续编辑 / 删除', () => {
    expect(labels('draft')).toEqual(['继续编辑', '删除']);
  });

  it('审核中：查看', () => {
    expect(labels('reviewing')).toEqual(['查看']);
  });

  it('已上架：下架 / 续期', () => {
    expect(labels('published')).toEqual(['下架', '续期']);
  });

  it('已驳回：查看原因并修改', () => {
    expect(labels('rejected')).toEqual(['查看原因并修改']);
  });

  it('已下架：修改后重新提交', () => {
    expect(labels('offline')).toEqual(['修改后重新提交']);
  });

  it('已过期：续期', () => {
    expect(labels('expired')).toEqual(['续期']);
  });
});

describe('二次确认标记（AC2）', () => {
  it('删除与下架需要二次确认', () => {
    expect(findAction('draft', 'delete')!.needsConfirm).toBe(true);
    expect(findAction('published', 'offline')!.needsConfirm).toBe(true);
  });

  it('下架必须先选原因', () => {
    expect(findAction('published', 'offline')!.requiresReason).toBe(true);
  });

  it('查看、续期、重新提交不需要二次确认', () => {
    expect(findAction('reviewing', 'view')!.needsConfirm).toBe(false);
    expect(findAction('published', 'renew')!.needsConfirm).toBe(false);
    expect(findAction('offline', 'resubmit')!.needsConfirm).toBe(false);
  });
});

describe('状态机流转', () => {
  it('删除移除资源', () => {
    expect(transition('draft', 'delete')).toEqual({ next: null, removed: true, reviewRequired: false, extendsDays: 0 });
  });

  it('下架 -> 已下架', () => {
    expect(transition('published', 'offline')!.next).toBe('offline');
  });

  it('续期保持已上架并延长 30 天', () => {
    const result = transition('published', 'renew')!;
    expect(result.next).toBe('published');
    expect(result.extendsDays).toBe(30);
  });

  it('过期续期需重新审核，进入审核中', () => {
    const result = transition('expired', 'renewExpired')!;
    expect(result.next).toBe('reviewing');
    expect(result.reviewRequired).toBe(true);
  });

  it('驳回修改回到草稿', () => {
    expect(transition('rejected', 'revise')!.next).toBe('draft');
  });

  it('下架重新提交进入审核中', () => {
    const result = transition('offline', 'resubmit')!;
    expect(result.next).toBe('reviewing');
    expect(result.reviewRequired).toBe(true);
  });

  it('非法操作组合返回 null', () => {
    expect(transition('draft', 'offline')).toBeNull();
    expect(transition('published', 'delete')).toBeNull();
    expect(isActionAllowed('expired', 'renew')).toBe(false);
    expect(isActionAllowed('reviewing', 'renewExpired')).toBe(false);
  });
});
