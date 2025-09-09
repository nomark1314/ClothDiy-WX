import Message from 'tdesign-miniprogram/message/index';

// 获取全局 app 实例
const app = getApp();

Page({
  data: {
    enableRefresh: false, // 下拉刷新状态
    works: [],            // 瀑布流作品列表
    devices: [],          // 设备列表
    enabledDeviceCount: 0 // 已启用设备数量
  },

  onLoad() {
    this.checkDevice();
    this.loadWorks();
  },

  /** 检查是否有已启用设备 */
  //   假实现，后续要通过websocket来获取，这里的逻辑是从缓存中获取，不可能实时更新
  checkDevice() {
    const devices = wx.getStorageSync('devices') || [];
    const enabledDevices = devices.filter(d => d.enabled);

    if (enabledDevices.length === 0) {
      wx.showToast({ title: '请先连接并启用设备', icon: 'none' });
      wx.redirectTo({ url: '/pages/device/index' });
      return;
    }

    this.setData({ 
      devices,
      enabledDeviceCount: enabledDevices.length
    });
  },

  /** 初次加载作品列表 */
  async loadWorks() {
    const works = wx.getStorageSync('works') || [];
    this.setData({ works });
  },

  /** 下拉刷新触发 */
  onRefresh() {
    this.refresh();
  },

  /** 异步刷新逻辑 */
  async refresh() {
    this.setData({ enableRefresh: true });

    try {
      const works = await new Promise((resolve) => {
        setTimeout(() => {
          resolve(wx.getStorageSync('works') || []);
        }, 1000);
      });

      setTimeout(() => {
        this.setData({
          enableRefresh: false,
          works
        });
        Message.success({
          context: this,
          content: '刷新完成',
          duration: 1500
        });
      }, 1500);
    } catch (err) {
      this.setData({ enableRefresh: false });
      Message.error({ context: this, content: '刷新失败' });
    }
  },

  /** 点击创作按钮进入绘画页面 */
  createWork() {
    wx.navigateTo({ url: '/pages/draw/index' });
  },

  /** 点击已有作品 */
  openWork(e) {
    const { index } = e.currentTarget.dataset;
    const works = this.data.works;
    wx.navigateTo({
      url: `/pages/draw/index?workId=${works[index].id}`
    });
  }
});
