import Message from 'tdesign-miniprogram/message/index';

Page({
  data: {
    brushSize: 4,
    brushColor: '#000000',
    isEraser: false,
    showColor: false,

    canvasTop: 170,           // 固定画布 top
    canvasCssHeight: 500,     // 固定画布高度

    canvasWidthPx: 0,
    canvasHeightPx: 0,
    dpr: 1,

    ctx: null,
    currentWorkId: null,
    currentWorkImage: '',

    drawing: false,           // 是否在绘画
    lastPoint: null           // 上一个触摸点
  },

  onLoad(options) {
    this.setData({ currentWorkId: options.workId || null });
  },

  onReady() {
    const sys = wx.getSystemInfoSync();
    const dpr = sys.pixelRatio || 1;
    const cssWidth = sys.windowWidth;
    const cssHeight = this.data.canvasCssHeight;

    this.setData({
      dpr,
      canvasWidthPx: Math.floor(cssWidth * dpr),
      canvasHeightPx: Math.floor(cssHeight * dpr)
    }, () => {
      const ctx = wx.createCanvasContext('drawCanvas', this);
      ctx.scale(dpr, dpr);
      ctx.setLineCap('round');
      ctx.setLineJoin('round');
      ctx.setLineWidth(this.data.brushSize);
      ctx.setStrokeStyle(this.data.brushColor);
      this.setData({ ctx });

      // 如果是编辑已有作品，加载图片
      if (this.data.currentWorkId) {
        const works = wx.getStorageSync('works') || [];
        const found = works.find(w => w.id === this.data.currentWorkId);
        if (found && found.image) {
          this.setData({ currentWorkImage: found.image });
          setTimeout(() => this._drawImageToCanvas(found.image), 60);
        }
      }
    });
  },

  /* ----------------- 绘画 ----------------- */
  touchStart(e) {
    const t = e.touches[0];
    const x = t.x;
    const y = t.y - this.data.canvasTop;

    if (y < 0 || y > this.data.canvasCssHeight) return;

    const ctx = this.data.ctx;
    ctx.beginPath();
    ctx.moveTo(x, y);

    ctx.setLineWidth(this.data.brushSize);
    ctx.setStrokeStyle(this.data.isEraser ? '#FFFFFF' : this.data.brushColor);

    this.setData({
      drawing: true,
      lastPoint: { x, y }
    });

    // 确保点击点能显示
    ctx.lineTo(x + 0.01, y + 0.01);
    ctx.stroke();
    ctx.draw(true);
  },

  touchMove(e) {
    if (!this.data.drawing) return;

    const t = e.touches[0];
    const x = t.x;
    const y = t.y - this.data.canvasTop;
    if (y < 0 || y > this.data.canvasCssHeight) return;

    const ctx = this.data.ctx;
    ctx.setLineWidth(this.data.brushSize);
    ctx.setStrokeStyle(this.data.isEraser ? '#FFFFFF' : this.data.brushColor);

    const lp = this.data.lastPoint;
    ctx.beginPath();
    ctx.moveTo(lp.x, lp.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.draw(true);

    this.setData({ lastPoint: { x, y } });
  },

  touchEnd() {
    this.setData({ drawing: false, lastPoint: null });
  },

  /* ----------------- 工具 ----------------- */
  toggleEraser() { this.setData({ isEraser: !this.data.isEraser }); },
  onSizeChanging(e) { this.setData({ brushSize: e.detail.value }); },
  changeSize(e) { this.setData({ brushSize: e.detail.value }); },
  showColorPicker() { this.setData({ showColor: true }); },
  closeColorPicker() { this.setData({ showColor: false }); },

  changeColor(e) {
    if (e.detail && e.detail.color) {
      this.setData({ brushColor: e.detail.color, isEraser: false, showColor: false });
    } else {
      this.setData({ showColor: false });
    }
  },

  importImage() {
    wx.chooseImage({
      count: 1,
      success: (res) => {
        const p = res.tempFilePaths[0];
        this._drawImageToCanvas(p);
        this.setData({ currentWorkImage: p });
      }
    });
  },

  _drawImageToCanvas(src) {
    const ctx = this.data.ctx;
    const cssW = wx.getSystemInfoSync().windowWidth;
    const cssH = this.data.canvasCssHeight;

    wx.getImageInfo({
      src,
      success: (info) => {
        ctx.clearRect(0, 0, cssW, cssH);
        ctx.drawImage(info.path, 0, 0, cssW, cssH);
        ctx.draw();
      }
    });
  },

  /* ----------------- 保存 / 发布 ----------------- */
  saveWork() { this._exportCanvas((img) => {
    let works = wx.getStorageSync('works') || [];
    if (this.data.currentWorkId) {
      const idx = works.findIndex(w => w.id === this.data.currentWorkId);
      if (idx >= 0) works[idx].image = img;
      else works.push({ id: this.data.currentWorkId, image: img });
    } else {
      const id = Date.now();
      works.push({ id, image: img });
      this.setData({ currentWorkId: id });
    }
    wx.setStorageSync('works', works);
    Message.success({ context: this, content: '保存成功', duration: 1500 });
    this.setData({ currentWorkImage: img });
  }); },

  goRelease() { this._exportCanvas((img) => {
    let works = wx.getStorageSync('works') || [];
    if (this.data.currentWorkId) {
      const idx = works.findIndex(w => w.id === this.data.currentWorkId);
      if (idx >= 0) works[idx].image = img;
      else works.push({ id: this.data.currentWorkId, image: img });
    } else {
      const id = Date.now();
      works.push({ id, image: img });
      this.setData({ currentWorkId: id });
    }
    wx.setStorageSync('works', works);
    wx.navigateTo({ url: `/pages/release/index?image=${encodeURIComponent(img)}` });
  }); },

  _exportCanvas(callback) {
    const sys = wx.getSystemInfoSync();
    const dpr = this.data.dpr;
    const cssW = sys.windowWidth;
    const cssH = this.data.canvasCssHeight;

    wx.canvasToTempFilePath({
      canvasId: 'drawCanvas',
      width: Math.floor(cssW * dpr),
      height: Math.floor(cssH * dpr),
      destWidth: Math.floor(cssW * dpr),
      destHeight: Math.floor(cssH * dpr),
      success(res) { callback(res.tempFilePath); },
      fail(err) { console.error('导出失败', err); Message.error({ content:'操作失败'}); }
    }, this);
  },

  goBack() { wx.navigateBack(); }
});
