import Message from 'tdesign-miniprogram/message/index';
import request from '~/api/request';

// 获取应用实例
// const app = getApp()

Page({
  data: {
    enable: false,//控制下拉刷新是否启用。
    swiperList: [],//存储轮播图的数据。
    cardInfo: [],//存储卡片的数据。
    // 发布
    motto: 'Hello World',//这是一个字符串，表示一个口号，通常用于展示在页面上。
    userInfo: {},//用于存储用户信息。
    hasUserInfo: false,//是否有用户信息
    canIUse: wx.canIUse('button.open-type.getUserInfo'),//判断当前小程序是否支持获取用户信息的功能。
    canIUseGetUserProfile: false,//判断是否支持获取用户头像和昵称。
    canIUseOpenData: wx.canIUse('open-data.type.userAvatarUrl') && wx.canIUse('open-data.type.userNickName'), // 如需尝试获取用户信息可改为false
  },
  // 生命周期
  async onReady() {//onReady：在页面渲染完成后执行
    //使用 Promise.all 并行请求两个接口：获取卡片信息 (/home/cards) 和获取轮播图信息 (/home/swipers)。
    const [cardRes, swiperRes] = await Promise.all([
      request('/home/cards').then((res) => res.data),
      request('/home/swipers').then((res) => res.data),
    ]);

    //当请求完成后，通过 this.setData 更新页面的数据：cardInfo 和 swiperList。
    this.setData({
      cardInfo: cardRes.data,
      focusCardInfo: cardRes.data.slice(0, 3),
      swiperList: swiperRes.data,
    });
  },
  onLoad(option) {//onLoad：在页面加载时执行。
    if (wx.getUserProfile) {//判断当前小程序是否支持获取用户资料。
      this.setData({
        canIUseGetUserProfile: true,
      });
    }
    if (option.oper) {//如果 option.oper 存在，根据不同的操作类型（release 或 save），显示对应的操作成功消息。
      let content = '';
      if (option.oper === 'release') {
        content = '发布成功';
      } else if (option.oper === 'save') {
        content = '保存成功';
      }
      this.showOperMsg(content);
    }
  },
  onRefresh() {//这是绑定到下拉刷新事件的方法，调用 refresh 方法来执行刷新操作。
    this.refresh();
  },
  async refresh() {//执行下拉刷新逻辑。
    this.setData({
      enable: true,//设置 enable: true，表示刷新开始。
    });
    const [cardRes, swiperRes] = await Promise.all([//使用 Promise.all 并行请求卡片和轮播图的数据。
      request('/home/cards').then((res) => res.data),
      request('/home/swipers').then((res) => res.data),
    ]);

    //请求完成后，延时 1.5 秒后通过 this.setData 更新页面数据，并将 enable 设置为 false，表示刷新结束。
    setTimeout(() => {
      this.setData({
        enable: false,
        cardInfo: cardRes.data,
        swiperList: swiperRes.data,
      });
    }, 1500);
  },
  showOperMsg(content) {//使用 tdesign-miniprogram 提供的 Message.success 方法，显示操作成功的提示消息。
    Message.success({
      context: this,//设置消息的上下文为当前页面实例。
      offset: [120, 32],//设置消息的偏移位置。
      duration: 4000,//设置消息显示的时长为 4 秒。
      content,//显示的内容是传入的操作成功消息。
    });
  },
  goRelease() {//这是一个点击发布按钮时触发的事件，使用 wx.navigateTo 跳转到发布页面（/pages/release/index）。
    wx.navigateTo({
      url: '/pages/release/index',
    });
  },
});
