import { describe, it, expect } from 'vitest';
import { buildListItem, buildList, formatMetric } from '../miniprogram/core/view-model';
import { createMockStore } from '../miniprogram/core/mock/store';
import type { Viewer } from '../miniprogram/core/types';

const NOW = new Date(2026, 11, 4, 10, 0, 0);
const viewer: Viewer = { userId: 'u-me', role: 'admin', orgName: '会员空间平台' };
const store = createMockStore(NOW);

function item(id: string) {
  const hit = store.items.filter((row) => row.id === id);
  if (!hit.length) throw new Error('mock item not found: ' + id);
  return hit[0];
}

describe('指标格式化', () => {
  it('一万以下原样显示', () => {
    expect(formatMetric(0)).toBe('0');
    expect(formatMetric(57)).toBe('57');
    expect(formatMetric(1286)).toBe('1286');
  });

  it('一万及以上折算为万', () => {
    expect(formatMetric(10000)).toBe('1万');
    expect(formatMetric(12345)).toBe('1.2万');
    expect(formatMetric(230000)).toBe('23万');
  });
});

describe('列表项展示模型', () => {
  it('已上架资源：标题、类型、分类、状态、浏览量、意向数、发布时间', () => {
    const vm = buildListItem(item('res-pub-01'), viewer, NOW);
    expect(vm.title).toBe('共享前台与商务接待 月租');
    expect(vm.typeLabel).toBe('服务');
    expect(vm.categoryLabel).toBe('商务服务');
    expect(vm.statusText).toBe('已上架');
    expect(vm.statusTheme).toBe('success');
    expect(vm.metaText).toBe('浏览 1286 · 意向 34');
    expect(vm.timeLabel).toBe('发布');
    expect(vm.timeText).toBe('2026-11-22');
  });

  it('3 天后到期：橙色预警，文案含「到期」', () => {
    const vm = buildListItem(item('res-pub-01'), viewer, NOW);
    expect(vm.expiringSoon).toBe(true);
    expect(vm.expiryTone).toBe('warning');
    expect(vm.expiryText).toBe('到期 2026-12-07');
  });

  it('26 天后到期不做预警', () => {
    const vm = buildListItem(item('res-pub-02'), viewer, NOW);
    expect(vm.expiringSoon).toBe(false);
    expect(vm.expiryTone).toBe('normal');
  });

  it('管理员看同事资源带「同事发布」标记', () => {
    const vm = buildListItem(item('res-pub-02'), viewer, NOW);
    expect(vm.colleague).toBe(true);
    expect(vm.colleagueText).toBe('同事发布');
  });

  it('本人资源不带「同事发布」标记', () => {
    const vm = buildListItem(item('res-pub-03'), viewer, NOW);
    expect(vm.colleague).toBe(false);
    expect(vm.colleagueText).toBe('');
  });

  it('草稿用更新时间，且带删除与继续编辑', () => {
    const vm = buildListItem(item('res-draft-01'), viewer, NOW);
    expect(vm.timeLabel).toBe('更新');
    expect(vm.actions.map((action) => action.label)).toEqual(['继续编辑', '删除']);
    expect(vm.actions[1].danger).toBe(true);
  });

  it('已驳回资源带驳回原因', () => {
    const vm = buildListItem(item('res-rejected-01'), viewer, NOW);
    expect(vm.rejectReason.indexOf('缺少服务案例') >= 0).toBe(true);
    expect(vm.actions[0].label).toBe('查看原因并修改');
  });

  it('批量构建保持顺序与数量', () => {
    const published = store.items.filter((row) => row.status === 'published');
    const list = buildList(published, viewer, NOW);
    expect(list.length).toBe(12);
    expect(list[0].id).toBe('res-pub-01');
  });
});
