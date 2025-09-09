Page({
    data: {
        devices: [],        // 设备列表
        showAddPanel: false,// 是否显示“添加设备”面板
        scanResult: '',     // 扫码结果（二维码里的信息）
        newName: '',        // 新设备名称
        newEnabled: true,   // 新设备是否启用
        enableRefresh: false // 下拉刷新状态
    },
  
    //页面加载时，从 本地缓存读取已保存的设备列表
    onLoad() {
      const cache = wx.getStorageSync('devices') || [];
      this.setData({ devices: cache });
    },
  
    onRefresh() {
      // 模拟刷新逻辑,后面要改成真实的逻辑
      this.setData({ enableRefresh: true });
      setTimeout(() => {
        wx.showToast({ title: '刷新完成', icon: 'success' });
        this.setData({ enableRefresh: false });
      }, 1000);
    },
  
    //扫码添加设备
    scanDevice() {
      wx.scanCode({//微信扫码接口
        success: (res) => {
          this.setData({
            scanResult: res.result,
            newName: '',
            newEnabled: true,
            showAddPanel: true
          });
        },
        fail: () => {
          wx.showToast({ title: '扫码失败', icon: 'none' });
        }
      });
    },
  
    //输入事件
    onNameInput(e) { this.setData({ newName: e.detail.value }); },
    onNewEnabledChange(e) { this.setData({ newEnabled: e.detail.value }); },
  
    //添加设备到列表
    joinList() {
      const { newName, newEnabled, devices } = this.data;
      if (!newName) {
        wx.showToast({ title: '请输入设备名', icon: 'none' });
        return;
      }
      devices.push({ name: newName, enabled: newEnabled });
      this.setData({ devices, showAddPanel: false, newName: '', newEnabled: true, scanResult: '' });
      wx.setStorageSync('devices', devices);
    },
  
    //删除设备
    deleteDevice(e) {
      const index = e.currentTarget.dataset.index;
      const devices = this.data.devices;
      devices.splice(index, 1);
      this.setData({ devices });
      wx.setStorageSync('devices', devices);
    },
  
    //切换启用状态
    toggleEnabled(e) {
      const index = e.currentTarget.dataset.index;
      const devices = this.data.devices;
      devices[index].enabled = e.detail.value;
      this.setData({ devices });
      wx.setStorageSync('devices', devices);
    }
  });
  