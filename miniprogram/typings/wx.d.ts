// 仅声明本项目实际使用的 wx / App / Page API，避免引入与交付无关的第三方类型包。
interface WxStorageApi {
  getStorageSync(key: string): any;
  setStorageSync(key: string, data: any): void;
  removeStorageSync(key: string): void;
}

interface WxTabBarApi {
  setTabBarBadge(options: { index: number; text: string; success?: () => void; fail?: () => void }): void;
  removeTabBarBadge(options: { index: number; success?: () => void; fail?: () => void }): void;
}

interface WxUiApi {
  showToast(options: { title: string; icon?: 'success' | 'error' | 'none' | 'loading'; duration?: number }): void;
  showLoading(options: { title: string; mask?: boolean }): void;
  hideLoading(): void;
  stopPullDownRefresh(): void;
  navigateTo(options: { url: string; success?: () => void; fail?: () => void }): void;
  navigateBack(options?: { delta?: number }): void;
  setNavigationBarTitle(options: { title: string }): void;
}

declare const wx: WxStorageApi & WxTabBarApi & WxUiApi;
declare function Page(options: any): void;
declare function App<T>(options: T): void;
declare function getApp<T = any>(): T;

interface IAppOption {
  globalData: { viewerId: string; viewerRole: 'member' | 'admin'; orgName: string };
  onLaunch(options?: Record<string, unknown>): void;
  onShow?(options?: Record<string, unknown>): void;
  onError?(message: string): void;
}
