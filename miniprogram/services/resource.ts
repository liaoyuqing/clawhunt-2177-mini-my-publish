import type { ListResponse, ResourceItem } from '../core/types';
import type { ResourceStatus } from '../core/constants';
import type { OpResult } from '../core/mock/store';
import {
  createMockStore,
  queryMine,
  deleteResource,
  offlineResource,
  renewResource,
  renewExpiredResource,
  resubmitResource,
  reviseResource,
  findResource,
} from '../core/mock/store';

export interface QueryParams {
  tab: ResourceStatus;
  page: number;
  pageSize?: number;
}

export interface ResourceService {
  queryMine(params: QueryParams): Promise<ListResponse>;
  deleteResource(id: string): Promise<OpResult>;
  offlineResource(id: string, reason: string): Promise<OpResult>;
  renewResource(id: string): Promise<OpResult>;
  renewExpiredResource(id: string): Promise<OpResult>;
  resubmitResource(id: string): Promise<OpResult>;
  reviseResource(id: string): Promise<OpResult>;
  getResource(id: string): Promise<ResourceItem | null>;
}

/**
 * mock 实现：接口对接点在 README「接口对接点」一节；
 * 替换为真实后端时只改本文件，页面与纯逻辑模块不动。
 */
export function createResourceService(now: Date): ResourceService {
  const store = createMockStore(now);
  return {
    queryMine(params) {
      return Promise.resolve(queryMine(store, { tab: params.tab, page: params.page, pageSize: params.pageSize, now }));
    },
    deleteResource(id) {
      return Promise.resolve(deleteResource(store, id, now));
    },
    offlineResource(id, reason) {
      return Promise.resolve(offlineResource(store, id, reason, now));
    },
    renewResource(id) {
      return Promise.resolve(renewResource(store, id, now));
    },
    renewExpiredResource(id) {
      return Promise.resolve(renewExpiredResource(store, id, now));
    },
    resubmitResource(id) {
      return Promise.resolve(resubmitResource(store, id, now));
    },
    reviseResource(id) {
      return Promise.resolve(reviseResource(store, id, now));
    },
    getResource(id) {
      return Promise.resolve(findResource(store, id));
    },
  };
}
