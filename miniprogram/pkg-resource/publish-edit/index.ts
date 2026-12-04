import { createResourceService } from '../../services/resource';
import { formatDate } from '../../core/expiry';

const pageConfig: any = {
  data: {
    step: 2,
    mode: 'edit',
    loaded: false,
    title: '',
    typeLabel: '',
    categoryLabel: '',
    expireText: '长期有效',
    description: '本条资源详情由发布页第 2 步维护，这里回显已保存的内容。',
    rejectReason: '',
    statusText: '',
    readonly: false,
  },

  async onLoad(query: Record<string, string>) {
    const id = query.id || '';
    const step = Number(query.step || 2);
    const mode = query.mode === 'view' ? 'view' : 'edit';
    this.service = createResourceService(new Date());
    const item = await this.service.getResource(id);
    if (!item) {
      this.setData({ loaded: true });
      wx.showToast({ title: '资源不存在', icon: 'none' });
      return;
    }
    this.setData({
      loaded: true,
      step: step === 1 ? 1 : 2,
      mode,
      readonly: mode === 'view',
      title: item.title,
      typeLabel: item.typeLabel,
      categoryLabel: item.categoryLabel,
      expireText: item.expiresAt ? formatDate(item.expiresAt) : '长期有效',
      rejectReason: item.rejectReason || '',
      statusText: item.status,
    });
  },

  onTitleInput(event: any) {
    this.setData({ title: event.detail.value });
  },

  onSubmit() {
    if (this.data.readonly) {
      wx.navigateBack();
      return;
    }
    wx.showToast({ title: '演示：已保存并提交审核', icon: 'none' });
    setTimeout(() => wx.navigateBack(), 800);
  },

  onBack() {
    wx.navigateBack();
  },
};

Page(pageConfig);
