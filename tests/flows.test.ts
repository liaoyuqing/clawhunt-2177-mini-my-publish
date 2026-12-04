import { describe, it, expect } from 'vitest';
import {
  OFFLINE_REASONS,
  offlineReasonLabel,
  validateOfflineReason,
  buildDeleteConfirm,
  buildOfflineConfirm,
  renewHint,
  successToast,
} from '../miniprogram/core/flows';

describe('下架原因', () => {
  it('提供四个原因选项', () => {
    expect(OFFLINE_REASONS.length).toBe(4);
    expect(OFFLINE_REASONS.map((reason) => reason.label)).toEqual([
      '资源已完成对接',
      '暂停对外展示',
      '信息有误需修正',
      '其他原因',
    ]);
  });

  it('未选择原因时校验失败并给出提示', () => {
    const result = validateOfflineReason('');
    expect(result.ok).toBe(false);
    expect(result.message).toBe('请先选择下架原因');
  });

  it('选择合法原因后校验通过', () => {
    expect(validateOfflineReason('pause').ok).toBe(true);
    expect(offlineReasonLabel('pause')).toBe('暂停对外展示');
  });
});

describe('二次确认文案（AC2）', () => {
  it('删除确认包含标题与不可恢复提示', () => {
    const confirm = buildDeleteConfirm({ title: '3 号会议室 半日场地包' });
    expect(confirm.title).toBe('删除草稿');
    expect(confirm.content.indexOf('3 号会议室 半日场地包') >= 0).toBe(true);
    expect(confirm.content.indexOf('删除后不可恢复') >= 0).toBe(true);
    expect(confirm.confirmText).toBe('删除');
    expect(confirm.cancelText).toBe('再想想');
    expect(confirm.tone).toBe('danger');
  });

  it('下架确认带上已选原因', () => {
    const confirm = buildOfflineConfirm({ title: '共享前台与商务接待 月租' }, 'info');
    expect(confirm.title).toBe('下架资源');
    expect(confirm.content.indexOf('信息有误需修正') >= 0).toBe(true);
    expect(confirm.confirmText).toBe('确认下架');
  });
});

describe('续期提示与成功文案', () => {
  it('已过期续期提示需重新审核', () => {
    expect(renewHint('expired')).toBe('续期后需重新审核，审核通过才会重新展示');
    expect(renewHint('published')).toBe('续期 30 天，到期前仍可继续展示');
  });

  it('各类操作成功文案', () => {
    expect(successToast('delete')).toBe('已删除');
    expect(successToast('offline')).toBe('已下架');
    expect(successToast('renew')).toBe('已续期 30 天');
    expect(successToast('renewExpired')).toBe('已续期，等待重新审核');
  });
});
