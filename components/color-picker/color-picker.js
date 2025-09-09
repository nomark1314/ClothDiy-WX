Component({
    properties: {
      show: { type: Boolean, value: false, observer(newVal) {
        if (newVal) {
          // 延迟一点，确保 canvas 节点已渲染
          setTimeout(() => this._drawPalette(), 50);
        }
      }},
      width: { type: Number, value: 300 }, // rpx not used; adapt below
      height: { type: Number, value: 300 }
    },
  
    data: {
      selectedColor: '#000000'
    },
  
    methods: {
      onClose() {
        this.triggerEvent('close');
      },
  
      onConfirm() {
        this.triggerEvent('change', { color: this.data.selectedColor });
      },
  
      onTouchStart(e) {
        // 获取触摸点（canvas 事件里 touches[0] 有 x/y）
        const touch = e.touches && e.touches[0];
        if (!touch) return;
        const x = touch.x;
        const y = touch.y;
  
        // canvasGetImageData 需要 canvas 已被绘制过
        // 直接读取像素值
        wx.canvasGetImageData({
          canvasId: 'colorCanvas',
          x: Math.floor(x),
          y: Math.floor(y),
          width: 1,
          height: 1,
          success: (res) => {
            const d = res.data; // Uint8ClampedArray [r,g,b,a]
            if (!d || d.length < 4) return;
            const r = d[0], g = d[1], b = d[2], a = d[3];
            const alpha = +(a / 255).toFixed(2);
            const color = alpha < 1 ? `rgba(${r},${g},${b},${alpha})` : rgbToHex(r, g, b);
            this.setData({ selectedColor: color });
          },
          fail(err) {
            console.error('canvasGetImageData failed', err);
          }
        });
      },
  
      _drawPalette() {
        // 绘制带横向色相 + 纵向白->透明 的色盘
        const query = this.createSelectorQuery();
        query.select('#colorCanvas').fields({ node: true, size: true }).exec((res) => {
          const node = res && res[0] && res[0].node;
          const size = res && res[0];
          if (!node) {
            // 兼容 simpler case: use wx.createCanvasContext fallback
            const ctx = wx.createCanvasContext('colorCanvas', this);
            this._drawPaletteFallback(ctx);
            return;
          }
          // Usually for small program we can also use createCanvasContext
          const ctx = wx.createCanvasContext('colorCanvas', this);
          this._drawPaletteFallback(ctx);
        });
      },
  
      _drawPaletteFallback(ctx) {
        const width = 300;
        const height = 300;
        // draw horizontal hue gradient
        const grd = ctx.createLinearGradient(0, 0, width, 0);
        grd.addColorStop(0, 'red');
        grd.addColorStop(0.17, 'orange');
        grd.addColorStop(0.33, 'yellow');
        grd.addColorStop(0.5, 'green');
        grd.addColorStop(0.67, 'cyan');
        grd.addColorStop(0.83, 'blue');
        grd.addColorStop(1, 'magenta');
        ctx.setFillStyle(grd);
        ctx.fillRect(0, 0, width, height);
  
        // overlay vertical white->transparent
        const whiteGrad = ctx.createLinearGradient(0, 0, 0, height);
        whiteGrad.addColorStop(0, 'rgba(255,255,255,1)');
        whiteGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.setFillStyle(whiteGrad);
        ctx.fillRect(0, 0, width, height);
  
        ctx.draw();
      }
    }
  });
  
  // helper: rgb -> hex
  function componentToHex(c) {
    const hex = c.toString(16);
    return hex.length == 1 ? '0' + hex : hex;
  }
  function rgbToHex(r, g, b) {
    return '#' + componentToHex(r) + componentToHex(g) + componentToHex(b);
  }
  