import { describe, it, expect } from 'vitest';
import { createResourceService } from '../miniprogram/services/resource';
import { ALL_STATUSES } from '../miniprogram/core/constants';
import { normalizeCounts, totalOf } from '../miniprogram/core/summary';
import { buildBadgeState, syncBadge } from '../miniprogram/core/badge';
import type { BadgeState } from '../miniprogram/core/types';

const NOW = new Date(2026, 11, 4, 10, 0, 0);

function newService() {
  return createResourceService(NOW);
}

describe('列表与 summary 接口（mock）', () => {
  it('六个状态各自分页返回，summary 与真实条数一致', async () => {
    const service = newService();
    let total = 0;
    let summary: any = null;
    for (const status of ALL_STATUSES) {
      const response = await service.queryMine({ tab: status, page: 1, pageSize: 50 });
      total += response.items.length;
      expect(response.items.every((item) => item.status === status)).toBe(true);
      summary = response.summary;
    }
    expect(total).toBe(18);
    expect(totalOf(normalizeCounts(summary.counts))).toBe(18);
    expect(normalizeCounts(summary.counts)).toEqual({
      draft: 2,
      reviewing: 1,
      published: 12,
      rejected: 1,
      offline: 1,
      expired: 1,
    });
  });

  it('分页：每页 1 条时第一页 hasMore 为 true', async () => {
    const service = newService();
    const first = await service.queryMine({ tab: 'draft', page: 1, pageSize: 1 });
    const second = await service.queryMine({ tab: 'draft', page: 2, pageSize: 1 });
    expect(first.items.length).toBe(1);
    expect(first.hasMore).toBe(true);
    expect(second.items.length).toBe(1);
    expect(second.hasMore).toBe(false);
    expect(first.items[0].id).not.toBe(second.items[0].id);
  });

  it('列表按更新时间倒序（草稿 tab）', async () => {
    const service = newService();
    const response = await service.queryMine({ tab: 'draft', page: 1, pageSize: 10 });
    expect(response.items[0].id).toBe('res-draft-01');
    expect(response.items[1].id).toBe('res-draft-02');
  });
});

describe('删除草稿', () => {
  it('删除成功后草稿减一、总数减一，列表不再返回该条', async () => {
    const service = newService();
    const result = await service.deleteResource('res-draft-02');
    expect(result.ok).toBe(true);
    expect(result.removed).toBe(true);
    const counts = normalizeCounts(result.summary.counts);
    expect(counts.draft).toBe(1);
    expect(totalOf(counts)).toBe(17);
    const list = await service.queryMine({ tab: 'draft', page: 1, pageSize: 10 });
    expect(list.items.length).toBe(1);
    expect(list.items[0].id).toBe('res-draft-01');
  });

  it('非草稿状态不允许删除', async () => {
    const service = newService();
    const result = await service.deleteResource('res-pub-01');
    expect(result.ok).toBe(false);
    expect(result.message).toBe('只有草稿可以删除');
  });

  it('资源不存在时返回失败而不是抛错', async () => {
    const service = newService();
    const result = await service.deleteResource('no-such-id');
    expect(result.ok).toBe(false);
    expect(result.message).toBe('资源不存在');
  });
});

describe('下架（选原因 + 二次确认后执行）', () => {
  it('下架后已上架减一、已下架加一，并记录原因', async () => {
    const service = newService();
    const result = await service.offlineResource('res-pub-02', 'pause');
    expect(result.ok).toBe(true);
    expect(result.item!.status).toBe('offline');
    expect(result.item!.offlineReason).toBe('pause');
    const counts = normalizeCounts(result.summary.counts);
    expect(counts.published).toBe(11);
    expect(counts.offline).toBe(2);
    const published = await service.queryMine({ tab: 'published', page: 1, pageSize: 20 });
    expect(published.items.length).toBe(11);
    expect(published.items.some((item) => item.id === 'res-pub-02')).toBe(false);
  });

  it('已下架资源不能再次下架', async () => {
    const service = newService();
    const result = await service.offlineResource('res-offline-01', 'pause');
    expect(result.ok).toBe(false);
  });
});

describe('续期', () => {
  it('已上架续期延长 30 天且状态不变', async () => {
    const service = newService();
    const before = await service.getResource('res-pub-01');
    const beforeExpiry = before!.expiresAt!;
    const result = await service.renewResource('res-pub-01');
    expect(result.ok).toBe(true);
    expect(result.item!.status).toBe('published');
    const delta = Math.round(
      (new Date(result.item!.expiresAt!).getTime() - new Date(beforeExpiry).getTime()) / 86400000
    );
    expect(delta).toBe(30);
    const counts = normalizeCounts(result.summary.counts);
    expect(counts.published).toBe(12);
  });

  it('已过期续期进入审核中，并提示需重新审核', async () => {
    const service = newService();
    const result = await service.renewExpiredResource('res-expired-01');
    expect(result.ok).toBe(true);
    expect(result.nextStatus).toBe('reviewing');
    const counts = normalizeCounts(result.summary.counts);
    expect(counts.expired).toBe(0);
    expect(counts.reviewing).toBe(2);
  });

  it('已过期资源不能走普通续期', async () => {
    const service = newService();
    const result = await service.renewResource('res-expired-01');
    expect(result.ok).toBe(false);
  });
});

describe('重新提交与驳回修改', () => {
  it('已下架重新提交进入审核中', async () => {
    const service = newService();
    const result = await service.resubmitResource('res-offline-01');
    expect(result.ok).toBe(true);
    expect(result.nextStatus).toBe('reviewing');
    const counts = normalizeCounts(result.summary.counts);
    expect(counts.offline).toBe(0);
    expect(counts.reviewing).toBe(2);
  });

  it('已驳回修改回到草稿并保留可编辑内容', async () => {
    const service = newService();
    const result = await service.reviseResource('res-rejected-01');
    expect(result.ok).toBe(true);
    expect(result.item!.status).toBe('draft');
    const counts = normalizeCounts(result.summary.counts);
    expect(counts.rejected).toBe(0);
    expect(counts.draft).toBe(3);
  });

  it('已驳回资源仍可读取到驳回原因（供第 2 步回显）', async () => {
    const service = newService();
    const item = await service.getResource('res-rejected-01');
    expect(item!.rejectReason).toBe('缺少服务案例与资质说明，请补充后重新提交');
  });
});

describe('AC3：操作成功后 Tab 计数与角标同步', () => {
  it('删除一条草稿：计数减少，角标从 4 变 3，存储键被写入', async () => {
    const service = newService();
    const initial = await service.queryMine({ tab: 'draft', page: 1, pageSize: 10 });
    const beforeBadge = buildBadgeState(normalizeCounts(initial.summary.counts), NOW);
    expect(beforeBadge.count).toBe(4);

    const writes: Array<{ key: string; value: BadgeState }> = [];
    const tabBar: string[] = [];
    const ports = {
      storage: {
        read() {
          return null;
        },
        write(key: string, value: BadgeState) {
          writes.push({ key, value });
        },
      },
      tabBar: {
        set(text: string) {
          tabBar.push('set:' + text);
        },
        remove() {
          tabBar.push('remove');
        },
      },
    };

    const result = await service.deleteResource('res-draft-01');
    const afterBadge = syncBadge(buildBadgeState(normalizeCounts(result.summary.counts), NOW), ports);

    expect(afterBadge.count).toBe(3);
    expect(writes.length).toBe(1);
    expect(writes[0].key).toBe('my_publish_badge_v1');
    expect(writes[0].value.counts.draft).toBe(1);
    expect(tabBar).toEqual(['set:3']);
  });

  it('下架一条已上架资源：角标不变（已上架不属于待处理），计数互换', async () => {
    const service = newService();
    const result = await service.offlineResource('res-pub-01', 'matched');
    const counts = normalizeCounts(result.summary.counts);
    const badge = buildBadgeState(counts, NOW);
    expect(badge.count).toBe(4);
    expect(counts.published).toBe(11);
    expect(counts.offline).toBe(2);
  });
});
