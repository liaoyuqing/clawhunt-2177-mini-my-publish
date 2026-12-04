import { STATUS_TABS, isResourceStatus, RESOURCE_STATUS, PAGE_SIZE } from '../../core/constants';
import type { ResourceStatus } from '../../core/constants';
import { emptyCounts, normalizeCounts, tabsWithCounts, actionRequiredCount, totalOf } from '../../core/summary';
import { buildList } from '../../core/view-model';
import { initialPagingState, replacePage, appendPage, canLoadMore } from '../../core/paging';
import {
  buildDeleteConfirm,
  buildOfflineConfirm,
  OFFLINE_REASONS,
  validateOfflineReason,
  successToast,
} from '../../core/flows';
import { getViewer } from '../../services/session';
import { createResourceService } from '../../services/resource';
import { syncMineBadge } from '../../services/badge';

function emptyTextOf(tab: ResourceStatus): string {
  const hit = STATUS_TABS.filter((item) => item.key === tab);
  return hit.length > 0 ? hit[0].emptyText : '暂无数据';
}

function emptyHintOf(tab: ResourceStatus): string {
  const hit = STATUS_TABS.filter((item) => item.key === tab);
  return hit.length > 0 ? hit[0].emptyHint : '';
}

const pageConfig: any = {
  data: {
    activeTab: RESOURCE_STATUS.Draft,
    tabs: [] as any[],
    list: [] as any[],
    emptyText: '',
    emptyHint: '',
    total: 0,
    pendingCount: 0,
    loading: true,
    loadingMore: false,
    hasMore: false,
    confirmVisible: false,
    confirm: { title: '', content: '', confirmText: '', cancelText: '', tone: 'danger', action: '', id: '' },
    reasonVisible: false,
    reasons: OFFLINE_REASONS,
    selectedReason: '',
  },

  onLoad(query: Record<string, string>) {
    this.viewer = getViewer();
    this.service = createResourceService(new Date());
    this.paging = initialPagingState();
    const tab = query && query.tab && isResourceStatus(query.tab) ? query.tab : RESOURCE_STATUS.Draft;
    this.setData({
      activeTab: tab,
      tabs: tabsWithCounts(STATUS_TABS, emptyCounts()),
      emptyText: emptyTextOf(tab),
      emptyHint: emptyHintOf(tab),
    });
    this.refresh();
  },

  onPullDownRefresh() {
    this.refresh().then(() => wx.stopPullDownRefresh());
  },

  onReachBottom() {
    this.loadMore();
  },

  onTabChange(event: any) {
    const value = event && event.detail ? event.detail.value : '';
    if (!value || value === this.data.activeTab || !isResourceStatus(value)) {
      return;
    }
    this.paging = initialPagingState();
    this.setData({
      activeTab: value,
      list: [],
      emptyText: emptyTextOf(value),
      emptyHint: emptyHintOf(value),
      loading: true,
      hasMore: false,
    });
    this.refresh();
  },

  async refresh() {
    const tab = this.data.activeTab;
    this.setData({ loading: true });
    const response = await this.service.queryMine({ tab, page: 1, pageSize: PAGE_SIZE });
    this.paging = replacePage(response);
    this.applySummary(response.summary.counts, true);
    this.setData({
      list: buildList(this.paging.items, this.viewer, new Date()),
      loading: false,
      hasMore: this.paging.hasMore,
      total: totalOf(normalizeCounts(response.summary.counts)),
      emptyText: emptyTextOf(tab),
      emptyHint: emptyHintOf(tab),
    });
  },

  async loadMore() {
    if (!canLoadMore(this.paging) || this.data.loading) {
      return;
    }
    this.setData({ loadingMore: true });
    this.paging.loading = true;
    const nextPage = this.paging.page + 1;
    const response = await this.service.queryMine({ tab: this.data.activeTab, page: nextPage, pageSize: PAGE_SIZE });
    this.paging = appendPage(this.paging, response);
    this.setData({
      list: buildList(this.paging.items, this.viewer, new Date()),
      loadingMore: false,
      hasMore: this.paging.hasMore,
    });
  },

  applySummary(rawCounts: any, syncBadge: boolean) {
    const counts = normalizeCounts(rawCounts);
    this.setData({
      tabs: tabsWithCounts(STATUS_TABS, counts),
      pendingCount: actionRequiredCount(counts),
    });
    if (syncBadge) {
      syncMineBadge(counts, new Date());
    }
  },

  findByVm(id: string) {
    const hit = this.data.list.filter((item: any) => item.id === id);
    return hit.length > 0 ? hit[0] : null;
  },

  onAction(event: any) {
    const dataset = event.currentTarget.dataset || {};
    const id = dataset.id;
    const action = dataset.action;
    const vm = this.findByVm(id);
    if (!vm || !action) {
      return;
    }
    if (action === 'delete') {
      this.setData({ confirmVisible: true, confirm: { ...buildDeleteConfirm(vm), action: 'delete', id } });
      return;
    }
    if (action === 'offline') {
      this.setData({ reasonVisible: true, selectedReason: '', id });
      return;
    }
    if (action === 'renew') {
      this.execute('renew', id, '');
      return;
    }
    if (action === 'renewExpired') {
      this.setData({
        confirmVisible: true,
        confirm: {
          title: '续期提示',
          content: '续期后需重新审核，审核通过才会重新展示。确定续期 30 天吗？',
          confirmText: '继续续期',
          cancelText: '取消',
          tone: 'primary',
          action: 'renewExpired',
          id,
        },
      });
      return;
    }
    if (action === 'view' || action === 'continueEdit' || action === 'revise' || action === 'resubmit') {
      const step = action === 'continueEdit' ? 1 : 2;
      const mode = action === 'view' ? 'view' : 'edit';
      wx.navigateTo({ url: '/pkg-resource/publish-edit/index?step=' + step + '&mode=' + mode + '&id=' + id });
    }
  },

  onConfirmCancel() {
    this.setData({ confirmVisible: false });
  },

  onConfirmOk() {
    const confirm = this.data.confirm;
    this.setData({ confirmVisible: false });
    this.execute(confirm.action, confirm.id, this.data.selectedReason);
  },

  onReasonSelect(event: any) {
    this.setData({ selectedReason: event.currentTarget.dataset.value });
  },

  onReasonConfirm() {
    const check = validateOfflineReason(this.data.selectedReason);
    if (!check.ok) {
      wx.showToast({ title: check.message, icon: 'none' });
      return;
    }
    const vm = this.findByVm(this.data.id);
    if (!vm) {
      return;
    }
    this.setData({
      reasonVisible: false,
      confirmVisible: true,
      confirm: { ...buildOfflineConfirm(vm, this.data.selectedReason), action: 'offline', id: this.data.id },
    });
  },

  closeReason() {
    this.setData({ reasonVisible: false });
  },

  async execute(action: string, id: string, reason: string) {
    let result: any = null;
    if (action === 'delete') {
      result = await this.service.deleteResource(id);
    } else if (action === 'offline') {
      result = await this.service.offlineResource(id, reason);
    } else if (action === 'renew') {
      result = await this.service.renewResource(id);
    } else if (action === 'renewExpired') {
      result = await this.service.renewExpiredResource(id);
    }
    if (!result) {
      return;
    }
    if (!result.ok) {
      wx.showToast({ title: result.message, icon: 'none' });
      return;
    }
    this.applySummary(result.summary.counts, true);
    wx.showToast({ title: successToast(action), icon: 'success' });
    await this.refresh();
  },

  noop() {},
};

Page(pageConfig);
