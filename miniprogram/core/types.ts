import type { ResourceStatus } from './constants';

export type ViewerRole = 'member' | 'admin';

export interface Viewer {
  userId: string;
  role: ViewerRole;
  orgName: string;
}

/** 会员资源（业务表字段裁剪：id / org_id / created_by / 时间戳保留语义，演示数据全部虚构） */
export interface ResourceItem {
  id: string;
  title: string;
  typeKey: string;
  typeLabel: string;
  categoryKey: string;
  categoryLabel: string;
  status: ResourceStatus;
  views: number;
  intents: number;
  publishedAt: string | null;
  updatedAt: string;
  expiresAt: string | null;
  ownerId: string;
  ownerName: string;
  rejectReason: string | null;
  /** 最近一次下架原因（仅演示字段，真实接口由后端记录） */
  offlineReason: string | null;
}

export type SummaryCounts = Record<ResourceStatus, number>;

export interface SummaryResponse {
  counts: SummaryCounts;
  updatedAt: string;
}

export interface ListResponse {
  items: ResourceItem[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  summary: SummaryResponse;
}

export interface BadgeState {
  text: string;
  count: number;
  counts: SummaryCounts;
  updatedAt: string;
}
