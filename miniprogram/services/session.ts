import type { Viewer } from '../core/types';

/** 演示登录态：企业管理员，可看到同事发布的资源；真实项目由登录态接口下发 */
export const DEMO_VIEWER: Viewer = {
  userId: 'u-me',
  role: 'admin',
  orgName: '会员空间平台',
};

export function getViewer(): Viewer {
  return { ...DEMO_VIEWER };
}
