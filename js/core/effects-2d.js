/**
 * ============================================================================
 * HIỆU ỨNG ATMOSPHERIC 2D & CHÒM SAO TRÁI TIM 18 BÔNG HOA (EFFECTS 2D)
 * ============================================================================
 * Quản lý lớp canvas phủ nhẹ:
 * - Cánh hoa hồng bay lượn 3D dịu dàng
 * - Bướm ánh sáng hồng-trắng bay (Màn hình 3 & 4)
 * - Sao băng ngân hà
 * - Pháo hoa rose-gold / hồng khi nhấn nút Pháo hoa
 * - Chòm sao Trái Tim 18 điểm sáng cho Màn hình 4 (có tooltip tên khi chạm/hover)
 */
(function (global) {
  'use strict';

  var GalaxyApp = (global.GalaxyApp = global.GalaxyApp || {});

  var Effects2D = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    dpr: 1,
    activeScreen: 1,
    running: false,
    lastTime: 0,

    petals: [],
    butterflies: [],
    meteors: [],
    fireworks: [],
    sparkles: [],

    _meteorCooldown: 2.2,
    _lastSparkleSpawn: 0,

    init: function (canvasEl) {
      this.canvas = canvasEl;
      this.ctx = canvasEl.getContext('2d');
      this.resize();

      var self = this;
      global.addEventListener('resize', function () {
        self.resize();
      });

      global.addEventListener(
        'pointermove',
        function (e) {
          var now = performance.now();
          if (now - self._lastSparkleSpawn > 55) {
            self._lastSparkleSpawn = now;
            self.spawnSparkle(e.clientX, e.clientY, 1);
          }
        },
        { passive: true }
      );

      this._seedPetals();
      this._seedButterflies();
      this.running = true;
      this.lastTime = performance.now();
      this._loop(this.lastTime);
    },

    resize: function () {
      if (!this.canvas) return;
      this.dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.width = global.innerWidth;
      this.height = global.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = this.width + 'px';
      this.canvas.style.height = this.height + 'px';
      if (this.ctx) {
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      }
    },

    setScreenMode: function (screenNum) {
      this.activeScreen = screenNum;
    },

    _seedPetals: function () {
      this.petals = [];
      var count = this.width < 768 ? 16 : 26;
      for (var i = 0; i < count; i++) {
        this.petals.push(this._makePetal(true));
      }
    },

    _makePetal: function (randomY) {
      var hues = ['#ffb4d9', '#ff8ac6', '#ffd2ea', '#f79ad3', '#ffc2dd'];
      return {
        x: Math.random() * Math.max(this.width, 800),
        y: randomY ? Math.random() * Math.max(this.height, 600) : -30 - Math.random() * 60,
        size: 6 + Math.random() * 7.5,
        vy: 18 + Math.random() * 24,
        vx: -14 + Math.random() * 28,
        swayFreq: 0.7 + Math.random() * 1.1,
        swayAmp: 14 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 1.3,
        color: hues[Math.floor(Math.random() * hues.length)],
        alpha: 0.45 + Math.random() * 0.4
      };
    },

    _seedButterflies: function () {
      this.butterflies = [];
      var count = this.width < 768 ? 5 : 9;
      for (var i = 0; i < count; i++) {
        this.butterflies.push({
          x: Math.random() * Math.max(this.width, 800),
          y: this.height * (0.35 + Math.random() * 0.55),
          vx: (Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 18),
          vy: (Math.random() - 0.5) * 12,
          size: 8 + Math.random() * 6,
          wingPhase: Math.random() * Math.PI * 2,
          wingSpeed: 7.5 + Math.random() * 3.5,
          wanderPhase: Math.random() * Math.PI * 2,
          hue: i % 2 === 0 ? '#ffdcf3' : '#f3c4ff'
        });
      }
    },

    spawnMeteor: function (fromTopRight) {
      var w = this.width || 1200;
      var h = this.height || 800;
      var dirRight = !fromTopRight;
      var startX = dirRight ? w * (0.08 + Math.random() * 0.35) : w * (0.62 + Math.random() * 0.35);
      var startY = h * (0.04 + Math.random() * 0.2);
      var angle = dirRight ? 0.48 + Math.random() * 0.16 : Math.PI - (0.48 + Math.random() * 0.16);
      var speed = 580 + Math.random() * 260;
      this.meteors.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.95 + Math.random() * 0.4,
        len: 110 + Math.random() * 90
      });
    },

    spawnSparkle: function (x, y, count) {
      var n = count || 4;
      for (var i = 0; i < n; i++) {
        this.sparkles.push({
          x: x + (Math.random() - 0.5) * 18,
          y: y + (Math.random() - 0.5) * 18,
          vx: (Math.random() - 0.5) * 28,
          vy: -12 - Math.random() * 26,
          size: 2.5 + Math.random() * 3.5,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.35,
          color: Math.random() > 0.4 ? '#ffe2f4' : '#f9d4a6'
        });
      }
    },

    launchFireworks: function (burstCount) {
      var count = burstCount || 5;
      var w = this.width || 1200;
      var h = this.height || 800;
      var self = this;

      var createBurst = function (bx, by) {
        var palette = ['#ff7cc9', '#ffd1ea', '#f8c99b', '#d094ff', '#ffffff'];
        var numParticles = 54;
        for (var i = 0; i < numParticles; i++) {
          var ang = (Math.PI * 2 * i) / numParticles + (Math.random() - 0.5) * 0.15;
          var spd = 75 + Math.random() * 175;
          self.fireworks.push({
            x: bx,
            y: by,
            px: bx,
            py: by,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 0,
            maxLife: 1.05 + Math.random() * 0.55,
            size: 1.8 + Math.random() * 2.1,
            color: palette[Math.floor(Math.random() * palette.length)]
          });
        }
      };

      for (var b = 0; b < count; b++) {
        (function (idx) {
          global.setTimeout(function () {
            var bx = w * (0.16 + Math.random() * 0.68);
            var by = h * (0.14 + Math.random() * 0.42);
            createBurst(bx, by);
          }, idx * 240);
        })(b);
      }
    },

    _loop: function (now) {
      if (!this.running) return;
      var dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;

      this._update(dt, now / 1000);
      this._draw();

      var self = this;
      global.requestAnimationFrame(function (t) {
        self._loop(t);
      });
    },

    _update: function (dt, t) {
      var w = this.width;
      var h = this.height;

      // 1. Petals (giảm bớt opacity ở màn hình 2 để không che ảnh 3D)
      for (var i = 0; i < this.petals.length; i++) {
        var p = this.petals[i];
        p.y += p.vy * dt;
        p.x += (p.vx + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp) * dt;
        p.rot += p.rotSpeed * dt;
        if (p.y > h + 30 || p.x < -60 || p.x > w + 60) {
          this.petals[i] = this._makePetal(false);
        }
      }

      // 2. Butterflies (hiển thị chủ yếu trên Màn hình 3 & 4)
      if (this.activeScreen === 3 || this.activeScreen === 4) {
        for (var j = 0; j < this.butterflies.length; j++) {
          var b = this.butterflies[j];
          b.wingPhase += b.wingSpeed * dt;
          b.wanderPhase += 1.4 * dt;
          b.x += b.vx * dt;
          b.y += (b.vy + Math.sin(b.wanderPhase) * 18) * dt;

          if (b.x < -40) b.x = w + 35;
          if (b.x > w + 40) b.x = -35;
          if (b.y < h * 0.25) b.vy = Math.abs(b.vy) + 4;
          if (b.y > h * 0.92) b.vy = -Math.abs(b.vy) - 4;
        }
      }

      // 3. Meteors
      this._meteorCooldown -= dt;
      if (this._meteorCooldown <= 0) {
        this._meteorCooldown = this.activeScreen === 1 ? 3.8 + Math.random() * 2.5 : 5.5 + Math.random() * 4;
        this.spawnMeteor(this.activeScreen === 4);
      }

      for (var m = this.meteors.length - 1; m >= 0; m--) {
        var mt = this.meteors[m];
        mt.life += dt;
        mt.x += mt.vx * dt;
        mt.y += mt.vy * dt;
        if (mt.life >= mt.maxLife) {
          this.meteors.splice(m, 1);
        }
      }

      // 4. Fireworks
      for (var f = this.fireworks.length - 1; f >= 0; f--) {
        var fw = this.fireworks[f];
        fw.life += dt;
        fw.px = fw.x;
        fw.py = fw.y;
        fw.vy += 120 * dt; // Trọng lực nhẹ
        fw.vx *= 0.985;
        fw.vy *= 0.985;
        fw.x += fw.vx * dt;
        fw.y += fw.vy * dt;
        if (fw.life >= fw.maxLife) {
          this.fireworks.splice(f, 1);
        }
      }

      // 5. Micro sparkles
      for (var s = this.sparkles.length - 1; s >= 0; s--) {
        var sp = this.sparkles[s];
        sp.life += dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        if (sp.life >= sp.maxLife) {
          this.sparkles.splice(s, 1);
        }
      }
    },

    _draw: function () {
      var ctx = this.ctx;
      if (!ctx) return;
      ctx.clearRect(0, 0, this.width, this.height);

      var petalMul = this.activeScreen === 2 ? 0.35 : 0.95;

      // Petals
      for (var i = 0; i < this.petals.length; i++) {
        var p = this.petals[i];
        var tumble = 0.45 + 0.55 * Math.abs(Math.cos(p.rot * 1.6));
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, tumble);
        ctx.globalAlpha = p.alpha * petalMul;
        ctx.fillStyle = p.color;
        ctx.shadowColor = 'rgba(255, 160, 215, 0.55)';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(p.size * 0.9, -p.size * 0.55, p.size * 0.85, p.size * 0.75, 0, p.size * 0.95);
        ctx.bezierCurveTo(-p.size * 0.85, p.size * 0.75, -p.size * 0.9, -p.size * 0.55, 0, -p.size);
        ctx.fill();
        ctx.restore();
      }

      // Butterflies (Screens 3 & 4)
      if (this.activeScreen === 3 || this.activeScreen === 4) {
        for (var j = 0; j < this.butterflies.length; j++) {
          var b = this.butterflies[j];
          var flap = 0.25 + 0.75 * Math.abs(Math.sin(b.wingPhase));
          var dirAngle = Math.atan2(b.vy, b.vx) * 0.25;
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(dirAngle);
          ctx.globalAlpha = 0.84;
          ctx.shadowColor = 'rgba(255, 190, 238, 0.9)';
          ctx.shadowBlur = 14;
          ctx.fillStyle = b.hue;

          // Cánh trái & phải
          for (var side = -1; side <= 1; side += 2) {
            ctx.save();
            ctx.scale(side * flap, 1);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(b.size * 1.1, -b.size * 1.1, b.size * 1.45, -b.size * 0.1, 0, b.size * 0.22);
            ctx.bezierCurveTo(b.size * 1.15, b.size * 0.35, b.size * 0.85, b.size * 1.15, 0, b.size * 0.45);
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        }
      }

      // Meteors
      for (var m = 0; m < this.meteors.length; m++) {
        var mt = this.meteors[m];
        var prog = mt.life / mt.maxLife;
        var alpha = Math.sin(prog * Math.PI);
        var spd = Math.hypot(mt.vx, mt.vy) || 1;
        var tx = mt.x - (mt.vx / spd) * mt.len;
        var ty = mt.y - (mt.vy / spd) * mt.len;

        var grad = ctx.createLinearGradient(mt.x, mt.y, tx, ty);
        grad.addColorStop(0, 'rgba(255, 248, 255, ' + alpha.toFixed(3) + ')');
        grad.addColorStop(0.35, 'rgba(255, 165, 224, ' + (alpha * 0.65).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(175, 105, 255, 0)');

        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(mt.x, mt.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 255, 255, ' + alpha.toFixed(3) + ')';
        ctx.shadowColor = '#ffd0f0';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(mt.x, mt.y, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Fireworks
      if (this.fireworks.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (var f = 0; f < this.fireworks.length; f++) {
          var fw = this.fireworks[f];
          var fa = Math.max(0, 1 - fw.life / fw.maxLife);
          ctx.strokeStyle = fw.color;
          ctx.globalAlpha = fa * 0.92;
          ctx.lineWidth = fw.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(fw.px, fw.py);
          ctx.lineTo(fw.x, fw.y);
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(fw.x, fw.y, fw.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Sparkles
      for (var s = 0; s < this.sparkles.length; s++) {
        var sp = this.sparkles[s];
        var sa = Math.sin((sp.life / sp.maxLife) * Math.PI);
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.globalAlpha = sa * 0.85;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.moveTo(0, -sp.size);
        ctx.lineTo(sp.size * 0.25, -sp.size * 0.25);
        ctx.lineTo(sp.size, 0);
        ctx.lineTo(sp.size * 0.25, sp.size * 0.25);
        ctx.lineTo(0, sp.size);
        ctx.lineTo(-sp.size * 0.25, sp.size * 0.25);
        ctx.lineTo(-sp.size, 0);
        ctx.lineTo(-sp.size * 0.25, -sp.size * 0.25);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  };

  /**
   * Chòm sao Trái Tim 18 Điểm Sáng (Màn hình 4)
   * Vẽ cung ánh sáng hình trái tim lớn vòm qua đỉnh bức thư cùng 18 bông hoa-ngôi sao
   * tượng trưng cho Cô Phùng Thị Kiều và 17 bạn nữ lớp 11B.
   */
  var HeartConstellation = {
    canvas: null,
    ctx: null,
    tooltipEl: null,
    active: false,
    nodes: [],
    dust: [],
    hoveredIdx: -1,
    width: 0,
    height: 0,
    _raf: null,

    init: function (canvasEl, tooltipEl, memberNames) {
      this.canvas = canvasEl;
      this.ctx = canvasEl.getContext('2d');
      this.tooltipEl = tooltipEl;
      this.memberNames = memberNames || [];
      this._buildHeartNodes();
      this._buildDust();
      this.resize();

      var self = this;
      global.addEventListener('resize', function () {
        if (self.active) self.resize();
      });

      var onPointer = function (e) {
        if (!self.active || !self.canvas) return;
        var rect = self.canvas.getBoundingClientRect();
        var px = e.clientX - rect.left;
        var py = e.clientY - rect.top;
        self._hitTest(px, py);
      };

      this.canvas.addEventListener('pointermove', onPointer);
      this.canvas.addEventListener('pointerdown', onPointer);
      this.canvas.addEventListener('pointerleave', function () {
        self.hoveredIdx = -1;
        if (self.tooltipEl) self.tooltipEl.classList.remove('is-visible');
      });
    },

    setActive: function (isActive) {
      this.active = isActive;
      if (isActive) {
        this.resize();
        this._startLoop();
      } else if (this._raf) {
        global.cancelAnimationFrame(this._raf);
        this._raf = null;
      }
    },

    resize: function () {
      if (!this.canvas) return;
      var parent = this.canvas.parentElement;
      if (!parent) return;
      var rect = parent.getBoundingClientRect();
      this.width = Math.max(320, rect.width);
      this.height = Math.max(400, rect.height);
      var dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this._layoutNodes();
    },

    _buildHeartNodes: function () {
      // 18 tham số dọc theo đường cong trái tim chuẩn (0 = đỉnh lõm phía trên -> cô giáo)
      // Lưu ý: đặt node 0 tại t=0 (đỉnh vòm trung tâm cho Cô Phùng Thị Kiều),
      // 17 node còn lại rải đều quanh 2 cánh trái tim
      this.nodes = [];
      for (var i = 0; i < 18; i++) {
        var t = (i / 18) * Math.PI * 2;
        this.nodes.push({
          t: t,
          x: 0,
          y: 0,
          name: this.memberNames[i] || 'Hoa 11B #' + (i + 1),
          phase: i * 0.55
        });
      }
    },

    _heartPoint: function (t, cx, cy, scaleX, scaleY) {
      var sx = 16 * Math.pow(Math.sin(t), 3);
      var sy = -(
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)
      );
      return {
        x: cx + (sx / 16) * scaleX,
        y: cy + (sy / 15) * scaleY
      };
    },

    _layoutNodes: function () {
      var w = this.width;
      var h = this.height;
      var cx = w * 0.5;
      var cy = h * 0.38;
      var scaleX = Math.min(w * 0.43, 520);
      var scaleY = Math.min(h * 0.36, 310);

      for (var i = 0; i < this.nodes.length; i++) {
        var pt = this._heartPoint(this.nodes[i].t, cx, cy, scaleX, scaleY);
        this.nodes[i].x = pt.x;
        this.nodes[i].y = pt.y;
      }
    },

    _buildDust: function () {
      this.dust = [];
      for (var i = 0; i < 110; i++) {
        this.dust.push({
          t: (i / 110) * Math.PI * 2,
          jitterX: (Math.random() - 0.5) * 20,
          jitterY: (Math.random() - 0.5) * 18,
          r: 1.0 + Math.random() * 2.1,
          speed: 0.035 + Math.random() * 0.03,
          phase: Math.random() * Math.PI * 2
        });
      }
    },

    _hitTest: function (px, py) {
      var found = -1;
      var bestDist = 26;
      for (var i = 0; i < this.nodes.length; i++) {
        var n = this.nodes[i];
        var d = Math.hypot(px - n.x, py - n.y);
        if (d < bestDist) {
          bestDist = d;
          found = i;
        }
      }
      this.hoveredIdx = found;
      if (this.tooltipEl) {
        if (found >= 0) {
          var node = this.nodes[found];
          this.tooltipEl.textContent = '❀ ' + node.name;
          this.tooltipEl.style.left = node.x + 'px';
          this.tooltipEl.style.top = Math.max(28, node.y - 26) + 'px';
          this.tooltipEl.classList.add('is-visible');
        } else {
          this.tooltipEl.classList.remove('is-visible');
        }
      }
    },

    _startLoop: function () {
      var self = this;
      if (this._raf) return;
      var draw = function (ms) {
        if (!self.active) return;
        self._render(ms / 1000);
        self._raf = global.requestAnimationFrame(draw);
      };
      this._raf = global.requestAnimationFrame(draw);
    },

    _render: function (t) {
      var ctx = this.ctx;
      if (!ctx || !this.width) return;
      ctx.clearRect(0, 0, this.width, this.height);

      var cx = this.width * 0.5;
      var cy = this.height * 0.38;
      var scaleX = Math.min(this.width * 0.43, 520);
      var scaleY = Math.min(this.height * 0.36, 310);

      // 1. Vẽ dải sáng liên kết hình trái tim
      ctx.save();
      ctx.beginPath();
      for (var s = 0; s <= 120; s++) {
        var ang = (s / 120) * Math.PI * 2;
        var p = this._heartPoint(ang, cx, cy, scaleX, scaleY);
        if (s === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255, 194, 232, 0.36)';
      ctx.lineWidth = 2.2;
      ctx.shadowColor = 'rgba(255, 128, 210, 0.85)';
      ctx.shadowBlur = 18;
      ctx.stroke();

      // Viền mảnh vàng hồng bên trong
      ctx.strokeStyle = 'rgba(255, 236, 214, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // 2. Hạt bụi sao chạy dọc trái tim
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var d = 0; d < this.dust.length; d++) {
        var ds = this.dust[d];
        var pt = this._heartPoint(ds.t + t * ds.speed, cx, cy, scaleX, scaleY);
        var pulse = 0.45 + 0.55 * Math.sin(t * 2.4 + ds.phase);
        ctx.fillStyle = d % 3 === 0 ? 'rgba(255, 224, 195, ' + (0.65 * pulse) + ')' : 'rgba(255, 165, 224, ' + (0.72 * pulse) + ')';
        ctx.beginPath();
        ctx.arc(pt.x + ds.jitterX * 0.45, pt.y + ds.jitterY * 0.45, ds.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 3. Vẽ 18 điểm sáng bông hoa
      for (var i = 0; i < this.nodes.length; i++) {
        var n = this.nodes[i];
        var isHover = i === this.hoveredIdx;
        var glowPulse = 0.72 + 0.28 * Math.sin(t * 2.8 + n.phase);
        var radius = isHover ? 9.5 : 5.6 + glowPulse * 1.4;

        ctx.save();
        ctx.translate(n.x, n.y);

        // Vầng sáng mềm
        var rad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 3.1);
        rad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        rad.addColorStop(0.35, 'rgba(255, 168, 225, 0.65)');
        rad.addColorStop(1, 'rgba(255, 110, 195, 0)');
        ctx.fillStyle = rad;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 3.1, 0, Math.PI * 2);
        ctx.fill();

        // Hoa 5 cánh / sao nhỏ ở tâm
        ctx.fillStyle = isHover ? '#fff6e8' : '#ffe8f6';
        for (var pIdx = 0; pIdx < 5; pIdx++) {
          var pa = (pIdx / 5) * Math.PI * 2 + t * 0.4;
          ctx.beginPath();
          ctx.ellipse(
            Math.cos(pa) * radius * 0.55,
            Math.sin(pa) * radius * 0.55,
            radius * 0.48,
            radius * 0.28,
            pa,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  };

  GalaxyApp.Effects2D = Effects2D;
  GalaxyApp.HeartConstellation = HeartConstellation;
})(window);
