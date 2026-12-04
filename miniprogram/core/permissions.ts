import type { Viewer } from './types';

/** 企业管理员视角下，非本人发布的资源标记「同事发布」 */
export function isColleague(itemOwnerId: string, viewer: Viewer): boolean {
  return viewer.role === 'admin' && itemOwnerId !== viewer.userId;
}

/** 管理员可管理全部资源，普通成员只能管理本人资源 */
export function canManage(itemOwnerId: string, viewer: Viewer): boolean {
  return viewer.role === 'admin' || itemOwnerId === viewer.userId;
}

export const COLLEAGUE_BADGE_TEXT = '同事发布';
