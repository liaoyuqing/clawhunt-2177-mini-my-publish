Page({
  data: {
    viewerName: '林一舟',
  },
  goMyPublish() {
    wx.navigateTo({ url: '/pkg-resource/my-publish/index' });
  },
});
