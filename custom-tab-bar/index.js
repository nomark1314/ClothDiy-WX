const app = getApp();                     // 取到小程序全局实例（App 实例），方便访问 globalData 或自建的 eventBus。
                                           // 注意：getApp() 只能在 app.js 执行后使用。

Component({                                 // 定义一个自定义组件（这里就是你的自定义 tabBar）。
  data: {                                   // 组件的响应式数据区（setData 更新后会触发视图重渲染）。
    value: '',                              // 当前选中的 tab 标识。先设为空，避免首次渲染时选中态闪烁。
    unreadNum: 0,                           // 全局“未读消息”数量（用于在“消息”tab 上显示角标等）。
    list: [                                 // tab 列表，决定渲染出哪些 tab 项。
      {                                     // —— 第 1 个 tab
        icon: 'home',                       //   图标名（看你的 UI 库而定，如 tdesign-mini 的 <t-tabbar>）。
        value: 'index',                     //   此 tab 的“值”，常用作路由映射的键。这里是用于页面跳转导航路径
        label: '首页',                       //   文本标签。
      },
      {                                     // —— 第 2 个 tab
        icon: 'device',
        value: 'device',
        label: '设备',
      },
      {                                     // —— 第 3 个 tab
        icon: 'create',
        value: 'create',
        label: '创作',
      },
      {                                     // —— 第 4 个 tab
        icon: 'chat',
        value: 'notice',
        label: '消息',
      },
      {                                     // —— 第 5 个 tab
        icon: 'user',
        value: 'my',
        label: '我的',
      },
    ],
  },
  lifetimes: {                              // 组件生命周期声明对象（与 behaviors/lifetimes 语义一致）。
    ready() {                               // ready：组件布局完成、节点可用时触发（比 attached 晚一点）。
      const pages = getCurrentPages();      // 取得当前页面栈（数组），最后一个是当前展示的页面。
      const curPage = pages[pages.length - 1]; // 拿到栈顶页面（当前页的 Page 实例）。
      if (curPage) {                        // 防御性判断，确保当前页存在。
        const nameRe = /pages\/(\w+)\/index/.exec(curPage.route);
                                            // 用正则从当前页的路由中提取“文件夹名”作为页面名。
                                            // 例如 route='pages/home/index'，捕获组(\w+)得到 'home'。
                                            // \w 仅匹配字母数字下划线，文件夹名若含短横线会匹配失败（见下方“坑”）。
        if (nameRe === null) return;        // 匹配失败就直接返回，避免后续访问 nameRe[1] 报错。
        if (nameRe[1] && nameRe) {          // 冗余的双重判空（有 nameRe 就一定有 nameRe[1]）。
          this.setData({
            value: nameRe[1],               // 把当前页的目录名写入 value，用来高亮对应 tab。
          });
        }
      }

      // —— 以下是“未读数”的同步逻辑 ——
      // 同步全局未读消息数量（假设你在 app.globalData.unreadNum 里维护了它）。
      this.setUnreadNum(app.globalData.unreadNum);

      app.eventBus.on('unread-num-change', (unreadNum) => {
        this.setUnreadNum(unreadNum);       // 监听全局事件总线：未读数变化时，更新到组件数据里。
      });                                   // 注意：建议在组件 detached 时 off 掉，防止内存泄漏/重复绑定。
    },
  },
  methods: {                                // 组件方法区（供事件绑定调用）。
    handleChange(e) {                       // tab 变更事件的回调（由 UI 组件触发，e.detail 携带选中值）。
      const { value } = e.detail;           // 解构拿到被选中的 tab 的 value。
      wx.switchTab({ url: `/pages/${value}/index` });
                                            // 使用 switchTab 跳转到对应 tabBar 页面。
                                            // 注意：switchTab 只能跳到“被登记为 tabBar 的页面”。
                                            // 这里用 value 直接拼接路径，要求 value 必须等于页面目录名（如 'home'）。
    },

    /** 设置未读消息数量 */
    setUnreadNum(unreadNum) {               // 小封装：统一通过 setData 设置 unreadNum。
      this.setData({ unreadNum });
    },
  },
});
