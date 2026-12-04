import type { ListResponse, ResourceItem, SummaryResponse } from '../types';
import type { ResourceStatus } from '../constants';
import { PAGE_SIZE } from '../constants';
import { countsFromItems } from '../summary';

export interface MockStore {
  items: ResourceItem[];
  now: Date;
}

export interface OpResult {
  ok: boolean;
  message: string;
  summary: SummaryResponse;
  item: ResourceItem | null;
  nextStatus: ResourceStatus | null;
  removed: boolean;
}

export interface QueryParams {
  tab: ResourceStatus;
  page?: number;
  pageSize?: number;
  now: Date;
}

function at(base: Date, offsetDays: number, hour: number): string {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate(), hour, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString();
}

function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

/** 演示数据：全部虚构，不含任何真实企业、个人信息 */
export function createMockStore(now: Date): MockStore {
  const me = { ownerId: 'u-me', ownerName: '林一舟' };
  const colleague = { ownerId: 'u-colleague', ownerName: '周予安' };
  const items: ResourceItem[] = [
    {
      id: 'res-draft-01',
      title: '临江路 12 号 独立办公室 200㎡',
      typeKey: 'space',
      typeLabel: '场地',
      categoryKey: 'office',
      categoryLabel: '办公空间',
      status: 'draft',
      views: 0,
      intents: 0,
      publishedAt: null,
      updatedAt: at(now, -1, 16),
      expiresAt: null,
      rejectReason: null,
      offlineReason: null,
      ownerId: me.ownerId,
      ownerName: me.ownerName,
    },
    {
      id: 'res-draft-02',
      title: '3 号会议室 半日场地包',
      typeKey: 'space',
      typeLabel: '场地',
      categoryKey: 'meeting',
      categoryLabel: '会议室',
      status: 'draft',
      views: 0,
      intents: 0,
      publishedAt: null,
      updatedAt: at(now, -3, 11),
      expiresAt: null,
      rejectReason: null,
      offlineReason: null,
      ownerId: me.ownerId,
      ownerName: me.ownerName,
    },
    {
      id: 'res-review-01',
      title: '产业对接沙龙 · 嘉宾席位 8 个',
      typeKey: 'event',
      typeLabel: '活动',
      categoryKey: 'industry',
      categoryLabel: '行业活动',
      status: 'reviewing',
      views: 0,
      intents: 0,
      publishedAt: null,
      updatedAt: at(now, -1, 9),
      expiresAt: null,
      rejectReason: null,
      offlineReason: null,
      ownerId: me.ownerId,
      ownerName: me.ownerName,
    },
    {
      id: 'res-pub-01',
      title: '共享前台与商务接待 月租',
      typeKey: 'service',
      typeLabel: '服务',
      categoryKey: 'biz',
      categoryLabel: '商务服务',
      status: 'published',
      views: 1286,
      intents: 34,
      publishedAt: at(now, -12, 10),
      updatedAt: at(now, -2, 15),
      expiresAt: at(now, 3, 23),
      rejectReason: null,
      offlineReason: null,
      ownerId: me.ownerId,
      ownerName: me.ownerName,
    },
    {
      id: 'res-pub-02',
      title: '园区路演厅 2 小时专场',
      typeKey: 'space',
      typeLabel: '场地',
      categoryKey: 'roadshow',
      categoryLabel: '路演厅',
      status: 'published',
      views: 342,
      intents: 12,
      publishedAt: at(now, -20, 14),
      updatedAt: at(now, -1, 18),
      expiresAt: at(now, 26, 23),
      rejectReason: null,
      offlineReason: null,
      ownerId: colleague.ownerId,
      ownerName: colleague.ownerName,
    },
    {
      id: 'res-pub-03',
      title: '品牌视觉设计 轻量包',
      typeKey: 'service',
      typeLabel: '服务',
      categoryKey: 'design',
      categoryLabel: '设计服务',
      status: 'published',
      views: 57,
      intents: 2,
      publishedAt: at(now, -30, 9),
      updatedAt: at(now, -5, 16),
      expiresAt: at(now, 45, 23),
      rejectReason: null,
      offlineReason: null,
      ownerId: me.ownerId,
      ownerName: me.ownerName,
    },
    {
      id: 'res-pub-04',
      title: '共享工位 4 人间 月租',
      typeKey: 'space',
      typeLabel: '场地',
      categoryKey: 'office',
      categoryLabel: '开放式工位',
      status: 'published',
      views: 88,
      intents: 3,
      publishedAt: at(now, -40, 10),
      updatedAt: at(now, -7, 14),
      expiresAt: at(now, 52, 23),
      rejectReason: null,
      offlineReason: null,
      ownerId: me.ownerId,
      ownerName: me.ownerName,
    },
    {
      id: 'res-pub-05',
      title: '路演厅 LED 屏 与 音响',
      typeKey: 'service',
      typeLabel: '服务',
      categoryKey: 'av',
      categoryLabel: '活动执行',
      status: 'published',
      views: 41,
      intents: 1,
      publishedAt: at(now, -35, 10),
      updatedAt: at(now, -8, 14),
      expiresAt: at(now, 40, 23),
      rejectReason: null,
      offlineReason: null,
      ownerId: colleague.ownerId,
      ownerName: colleague.ownerName,
    },
    {
      id: 'res-pub-06',
      title: '会员专属 商务晚宴 席位',
      typeKey: 'event',
      typeLabel: '活动',
      categoryKey: 'dinner',
      categoryLabel: '会员活动',
      status: 'published',
      views: 276,
      intents: 18,
      publishedAt: at(now, -28, 10),
      updatedAt: at(now, -9, 14),
      expiresAt: at(now, 15, 23),
      rejectReason: null,
      offlineReason: null,
      ownerId: me.ownerId,
      ownerName: me.ownerName,
    },
    {
      id: 'res-pub-07',
      title: '法务咨询 合同审阅 次卡',
      typeKey: 'service',
      typeLabel: '服务',
      categoryKey: 'legal',
      categoryLabel: '咨询服务',
      status: 'published',
      views: 163,
      intents: 9,
      publishedAt: at(now, -50, 10),
      updatedAt: at(now, -10, 14),
      expiresAt: at(now, 60, 23),
      rejectReason: null,
      offlineReason: null,
      ownerId: colleague.ownerId,
      ownerName: colleague.ownerName,
    },
    {
      id: 'res-pub-08',
      title: '独立办公室 半层 300㎡',
      typeKey: 'space',
      typeLabel: '场地',
      categoryKey: 'office',
      categoryLabel: '办公空间',
      status: 'published',
      views: 512,
      intents: 7,
      publishedAt: at(now, -44, 10),
      updatedAt: at(now, -11, 14),
      expiresAt: at(now, 90, 23),
      rejectReason: null,
      offlineReason: null,
      ownerId: me.ownerId,
      ownerName: me.ownerName,
    },
    {
      id: 'res-pub-09',
      title: '品牌摄影 半日棚拍',
      typeKey: 'service',
      typeLabel: '服务',
      categoryKey: 'photo',
      categoryLabel: '设计服务',
      status: 'published',
      views: 95,
      intents: 4,
      publishedAt: at(now, -22, 10),
      updatedAt: at(now, -12, 14),
      expiresAt: at(now, 30, 23),
      rejectReason: null,
      offlineReason: null,
      ownerId: colleague.ownerId,
      ownerName: colleague.ownerName,
    },
    {
      id: 'res-pub-10',
      title: '跨境结算 结算通道 年框',
      typeKey: 'service',
      typeLabel: '服务',
      categoryKey: 'consult',
      categoryLabel: '咨询服务',
      status: 'published',
      views: 320,
      intents: 11,
      publishedAt: at(now, -60, 10),
      updatedAt: at(now, -13, 14),
      expiresAt: at(now, 120, 23),
      rejectReason: null,
      offlineReason: null,
      ownerId: me.ownerId,
      ownerName: me.ownerName,
    },
    {
      id: 'res-pub-11',
      title: '会议室 12 人 全天包场',
      typeKey: 'space',
      typeLabel: '场地',
      categoryKey: 'meeting',
      categoryLabel: '会议室',
      status: 'published',
      views: 604,
      intents: 22,
      publishedAt: at(now, -33, 10),
      updatedAt: at(now, -14, 14),
      expiresAt: at(now, 20, 23),
      rejectReason: null,
      offlineReason: null,
      ownerId: me.ownerId,
      ownerName: me.ownerName,
    },
    {
      id: 'res-pub-12',
      title: '会员沙龙 圆桌 16 席',
      typeKey: 'event',
      typeLabel: '活动',
      categoryKey: 'member',
      categoryLabel: '会员活动',
      status: 'published',
      views: 188,
      intents: 6,
      publishedAt: at(now, -18, 10),
      updatedAt: at(now, -15, 14),
      expiresAt: at(now, 8, 23),
      rejectReason: null,
      offlineReason: null,
      ownerId: colleague.ownerId,
      ownerName: colleague.ownerName,
    },
    {
      id: 'res-rejected-01',
      title: '跨境结算咨询 体验场',
      typeKey: 'service',
      typeLabel: '服务',
      categoryKey: 'consult',
      categoryLabel: '咨询服务',
      status: 'rejected',
      views: 0,
      intents: 0,
      publishedAt: null,
      updatedAt: at(now, -4, 17),
      expiresAt: null,
      rejectReason: '缺少服务案例与资质说明，请补充后重新提交',
      offlineReason: null,
      ownerId: me.ownerId,
      ownerName: me.ownerName,
    },
    {
      id: 'res-offline-01',
      title: '年度会员沙龙 场地联名',
      typeKey: 'event',
      typeLabel: '活动',
      categoryKey: 'member',
      categoryLabel: '会员活动',
      status: 'offline',
      views: 903,
      intents: 21,
      publishedAt: at(now, -25, 10),
      updatedAt: at(now, -6, 12),
      expiresAt: at(now, 10, 23),
      rejectReason: null,
      offlineReason: 'pause',
      ownerId: me.ownerId,
      ownerName: me.ownerName,
    },
    {
      id: 'res-expired-01',
      title: '小型洽谈室 时租',
      typeKey: 'space',
      typeLabel: '场地',
      categoryKey: 'meeting',
      categoryLabel: '会议室',
      status: 'expired',
      views: 611,
      intents: 9,
      publishedAt: at(now, -60, 11),
      updatedAt: at(now, -10, 9),
      expiresAt: at(now, -9, 23),
      rejectReason: null,
      offlineReason: null,
      ownerId: me.ownerId,
      ownerName: me.ownerName,
    },
  ];
  return { items, now };
}

export function summaryOf(store: MockStore, now: Date): SummaryResponse {
  return { counts: countsFromItems(store.items), updatedAt: now.toISOString() };
}

export function queryMine(store: MockStore, params: QueryParams): ListResponse {
  const page = params.page && params.page > 0 ? params.page : 1;
  const pageSize = params.pageSize && params.pageSize > 0 ? params.pageSize : PAGE_SIZE;
  const filtered = store.items
    .filter((item) => item.status === params.tab)
    .slice()
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);
  return {
    items,
    total: filtered.length,
    page,
    pageSize,
    hasMore: start + items.length < filtered.length,
    summary: summaryOf(store, params.now),
  };
}

function okResult(store: MockStore, item: ResourceItem | null, nextStatus: ResourceStatus | null, removed: boolean, message: string, now: Date): OpResult {
  return { ok: true, message, summary: summaryOf(store, now), item, nextStatus, removed };
}

function failResult(store: MockStore, message: string, now: Date): OpResult {
  return { ok: false, message, summary: summaryOf(store, now), item: null, nextStatus: null, removed: false };
}

function findById(store: MockStore, id: string): number {
  for (let i = 0; i < store.items.length; i += 1) {
    if (store.items[i].id === id) {
      return i;
    }
  }
  return -1;
}

export function findResource(store: MockStore, id: string): ResourceItem | null {
  const index = findById(store, id);
  return index < 0 ? null : store.items[index];
}

export function deleteResource(store: MockStore, id: string, now: Date): OpResult {
  const index = findById(store, id);
  if (index < 0) {
    return failResult(store, '资源不存在', now);
  }
  if (store.items[index].status !== 'draft') {
    return failResult(store, '只有草稿可以删除', now);
  }
  store.items.splice(index, 1);
  return okResult(store, null, null, true, '已删除', now);
}

export function offlineResource(store: MockStore, id: string, reason: string, now: Date): OpResult {
  const index = findById(store, id);
  if (index < 0) {
    return failResult(store, '资源不存在', now);
  }
  const item = store.items[index];
  if (item.status !== 'published') {
    return failResult(store, '只有已上架的资源可以下架', now);
  }
  item.status = 'offline';
  item.offlineReason = reason;
  item.updatedAt = now.toISOString();
  return okResult(store, item, 'offline', false, '已下架', now);
}

export function renewResource(store: MockStore, id: string, now: Date): OpResult {
  const index = findById(store, id);
  if (index < 0) {
    return failResult(store, '资源不存在', now);
  }
  const item = store.items[index];
  if (item.status !== 'published') {
    return failResult(store, '只有已上架的资源可以直接续期', now);
  }
  const base = item.expiresAt && new Date(item.expiresAt).getTime() > now.getTime() ? item.expiresAt : now.toISOString();
  item.expiresAt = addDays(base, 30);
  item.updatedAt = now.toISOString();
  return okResult(store, item, 'published', false, '已续期 30 天', now);
}

export function renewExpiredResource(store: MockStore, id: string, now: Date): OpResult {
  const index = findById(store, id);
  if (index < 0) {
    return failResult(store, '资源不存在', now);
  }
  const item = store.items[index];
  if (item.status !== 'expired') {
    return failResult(store, '只有已过期的资源需要重新审核', now);
  }
  item.status = 'reviewing';
  item.expiresAt = addDays(now.toISOString(), 30);
  item.updatedAt = now.toISOString();
  return okResult(store, item, 'reviewing', false, '已续期，等待重新审核', now);
}

export function resubmitResource(store: MockStore, id: string, now: Date): OpResult {
  const index = findById(store, id);
  if (index < 0) {
    return failResult(store, '资源不存在', now);
  }
  const item = store.items[index];
  if (item.status !== 'offline') {
    return failResult(store, '只有已下架的资源可以重新提交', now);
  }
  item.status = 'reviewing';
  item.offlineReason = null;
  item.updatedAt = now.toISOString();
  return okResult(store, item, 'reviewing', false, '已重新提交审核', now);
}

export function reviseResource(store: MockStore, id: string, now: Date): OpResult {
  const index = findById(store, id);
  if (index < 0) {
    return failResult(store, '资源不存在', now);
  }
  const item = store.items[index];
  if (item.status !== 'rejected') {
    return failResult(store, '只有已驳回的资源可以修改', now);
  }
  item.status = 'draft';
  item.updatedAt = now.toISOString();
  return okResult(store, item, 'draft', false, '已转入草稿，可继续修改', now);
}
