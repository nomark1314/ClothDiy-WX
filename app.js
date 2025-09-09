// app.js
import config from './config';
import Mock from './mock/index';
import createBus from './utils/eventBus';
import { connectSocket, fetchUnreadNum } from './mock/chat';

//当 config.isMock = true → 调用 Mock() → 所有请求走 Mock。用来模拟请求数据
if (config.isMock) {
  Mock();
}

App({//微信小程序的全局入口函数，只调用一次
  onLaunch() {
    //检测并提示用户是否更新到新版本。
    const updateManager = wx.getUpdateManager();

    updateManager.onCheckForUpdate((res) => {
      // console.log(res.hasUpdate)
    });

    updateManager.onUpdateReady(() => {
      wx.showModal({
        title: '更新提示',
        content: '新版本已经准备好，是否重启应用？',
        success(res) {
          if (res.confirm) {
            updateManager.applyUpdate();
          }
        },
      });
    });

    this.getUnreadNum();//初始化未读消息
    this.connect();//初始化 WebSocket 连接
  },
  globalData: {
    userInfo: null,
    unreadNum: 0, // 未读消息数量
    socket: null, // SocketTask 对象
    devices: wx.getStorageSync('devices') || []
  },

  /** 全局事件总线 */
  eventBus: createBus(),//用于跨页面/组件通信。

  /** 初始化WebSocket */
  connect() {
    const socket = connectSocket();//建立 WebSocket 连接。
    socket.onMessage((data) => {
      data = JSON.parse(data);
      if (data.type === 'message' && !data.data.message.read) this.setUnreadNum(this.globalData.unreadNum + 1);//更新消息数
    });
    this.globalData.socket = socket;
  },

  /** 获取未读消息数量 */
  getUnreadNum() {
    fetchUnreadNum().then(({ data }) => {
      this.globalData.unreadNum = data;
      this.eventBus.emit('unread-num-change', data);//更新全局未读消息数，并通过 事件总线广播
    });
  },

  /** 设置未读消息数量 */
  setUnreadNum(unreadNum) {
    this.globalData.unreadNum = unreadNum;
    this.eventBus.emit('unread-num-change', unreadNum);
  },
});
