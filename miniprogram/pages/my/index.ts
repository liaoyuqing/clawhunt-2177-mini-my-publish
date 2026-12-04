import { BADGE_STORAGE_KEY, STATUS_TABS } from '../../core/constants';
import { normalizeCounts, tabsWithCounts, totalOf } from '../../core/summary';
import { getViewer } from '../../services/session';

Page({
  data: {
    viewer: getViewer(),
    badgeText: '',
    badgeCount: 0,
    updatedAt: '',
    total: 0,
    tabs: [] as Array<{ key: string; label: string; count: number; countText: string }>,
  },
  onShow() {
    const badge = wx.getStorageSync(BADGE_STORAGE_KEY) || null;
    const counts = normalizeCounts(badge && badge.counts);
    this.setData({
      badgeText: badge ? badge.text : '',
      badgeCount: badge ? badge.count : 0,
      updatedAt: badge ? badge.updatedAt : '',
      total: totalOf(counts),
      tabs: tabsWithCounts(STATUS_TABS, counts),
    });
  },
  goMyPublish() {
    wx.navigateTo({ url: '/pkg-resource/my-publish/index' });
  },
});
