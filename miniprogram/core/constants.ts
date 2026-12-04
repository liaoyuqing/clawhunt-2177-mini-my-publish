/** 资源状态：与需求原文的六个状态 Tab 一一对应 */
export const RESOURCE_STATUS = {
  Draft: 'draft',
  Reviewing: 'reviewing',
  Published: 'published',
  Rejected: 'rejected',
  Offline: 'offline',
  Expired: 'expired',
} as const;

export type ResourceStatus = (typeof RESOURCE_STATUS)[keyof typeof RESOURCE_STATUS];

export const ALL_STATUSES: ResourceStatus[] = [
  RESOURCE_STATUS.Draft,
  RESOURCE_STATUS.Reviewing,
  RESOURCE_STATUS.Published,
  RESOURCE_STATUS.Rejected,
  RESOURCE_STATUS.Offline,
  RESOURCE_STATUS.Expired,
];

export interface StatusTab {
  key: ResourceStatus;
  label: string;
  emptyText: string;
  emptyHint: string;
}

/** Tab 顺序、文案与独立空态文案（每个 Tab 一条，互不重复） */
export const STATUS_TABS: StatusTab[] = [
  {
    key: RESOURCE_STATUS.Draft,
    label: '草稿',
    emptyText: '还没有草稿，去发布一条资源吧',
    emptyHint: '草稿只保存在你这里，提交审核后才会展示给同事',
  },
  {
    key: RESOURCE_STATUS.Reviewing,
    label: '审核中',
    emptyText: '暂无审核中的资源',
    emptyHint: '提交或重新提交后，资源会先进入审核，通过后才会上架',
  },
  {
    key: RESOURCE_STATUS.Published,
    label: '已上架',
    emptyText: '暂无已上架的资源',
    emptyHint: '审核通过的资源会出现在这里，可下架或续期',
  },
  {
    key: RESOURCE_STATUS.Rejected,
    label: '已驳回',
    emptyText: '没有被驳回的资源',
    emptyHint: '被驳回时会写明原因，按原因修改后可重新提交',
  },
  {
    key: RESOURCE_STATUS.Offline,
    label: '已下架',
    emptyText: '暂无已下架的资源',
    emptyHint: '下架后不再对外展示，可修改内容重新提交审核',
  },
  {
    key: RESOURCE_STATUS.Expired,
    label: '已过期',
    emptyText: '没有已过期的资源',
    emptyHint: '超过有效期会自动转为已过期，续期后需重新审核',
  },
];

export const STATUS_LABEL: Record<ResourceStatus, string> = {
  draft: '草稿',
  reviewing: '审核中',
  published: '已上架',
  rejected: '已驳回',
  offline: '已下架',
  expired: '已过期',
};

/** 状态标签色：success 绿色 / warning 橙色 / danger 红色 / default 灰色 */
export const STATUS_THEME: Record<ResourceStatus, string> = {
  draft: 'default',
  reviewing: 'warning',
  published: 'success',
  rejected: 'danger',
  offline: 'default',
  expired: 'default',
};

/** 到期预警阈值：剩余天数 <= 7 天即「即将到期」 */
export const EXPIRY_SOON_DAYS = 7;

/** 单页条数 */
export const PAGE_SIZE = 10;

/** 「我的」页与 tabBar 角标共用同一存储键 */
export const BADGE_STORAGE_KEY = 'my_publish_badge_v1';

export function isResourceStatus(value: string): value is ResourceStatus {
  return (ALL_STATUSES as string[]).indexOf(value) >= 0;
}
