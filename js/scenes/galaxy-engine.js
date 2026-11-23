/**
 * ============================================================================
 * ĐỘNG CƠ ĐỒ HỌA 3D WEBGL (THREE.JS GALAXY ENGINE)
 * ============================================================================
 * Quản lý không gian 3D thống nhất trên toàn bộ 4 màn hình:
 * - Màn hình 1: Thiên hà xoắn ốc hồng-tím, mặt trăng, 2 vòng quỹ đạo ánh sáng
 * - Chuyển cảnh Warp: Camera lao vào tâm thiên hà với các tia sáng tốc độ cao
 * - Màn hình 2: Hành tinh hạt sáng trung tâm (có thể chuyển hình Trái tim Ngân Hà),
 *   dải Ngân Hà xanh-tím chéo, các hạt chuyển động theo nhiều quỹ đạo nghiêng 3D,
 *   và 18 khung ảnh kỷ niệm bay quanh (click tự động bay vào giữa & phóng to,
 *   đóng lại tự thu nhỏ quay về đúng quỹ đạo đang chuyển động)
 * - Màn hình 3 & 4: Bầu trời sao tím hồng sâu thẳm cùng các mặt trăng trang trí
 */
(function (global) {
  'use strict';

  var GalaxyApp = (global.GalaxyApp = global.GalaxyApp || {});

  function createGlowTexture(innerColor, midColor, outerColor) {
    var size = 128;
    var c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, innerColor || 'rgba(255,255,255,1)');
    g.addColorStop(0.28, midColor || 'rgba(255,180,230,0.75)');
    g.addColorStop(0.65, outerColor || 'rgba(170,90,255,0.18)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    var tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createMoonTexture() {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, '#c89bff');
    g.addColorStop(0.45, '#7e48b8');
    g.addColorStop(1, '#2f1157');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle lunar craters
    for (var i = 0; i < 48; i++) {
      var x = Math.random() * 256;
      var y = Math.random() * 256;
      var r = 4 + Math.random() * 22;
      var cg = ctx.createRadialGradient(x, y, 0, x, y, r);
      cg.addColorStop(0, 'rgba(40, 14, 72, 0.35)');
      cg.addColorStop(0.7, 'rgba(180, 130, 240, 0.12)');
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  /** Tạo texture Canvas2D siêu nét cho khung ảnh kỷ niệm thật (hỗ trợ landscape, portrait & square, sáng rõ mặt) */
  function createMemoryCanvasTexture(memory, maxAnisotropy, cache) {
    var orientation = memory.orientation || 'landscape';
    var cacheKey = (memory.photo || memory.title) + '_' + orientation;
    if (cache && cache[cacheKey]) {
      return cache[cacheKey];
    }

    var w = orientation === 'landscape' ? 960 : orientation === 'square' ? 768 : 640;
    var h = orientation === 'landscape' ? 640 : orientation === 'square' ? 768 : 854;
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    var ctx = c.getContext('2d');

    var pal = memory.palette || ['#4b2078', '#ff82cb', '#ffeaf6'];

    function drawFallbackScene() {
      var bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, pal[0]);
      bg.addColorStop(0.58, pal[1]);
      bg.addColorStop(1, pal[2]);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#fff5fb';
      ctx.font = 'bold 48px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('11B ♡', w * 0.5, h * 0.46);
    }

    drawFallbackScene();
    // Lưu ý: Không gắn THREE.sRGBEncoding khi renderer dùng outputEncoding mặc định (Linear)
    // để ảnh hiển thị sáng đúng độ phơi sáng gốc, không bị tối gấp đôi do gamma 2.2.
    var tex = new THREE.CanvasTexture(c);
    if (maxAnisotropy) {
      tex.anisotropy = Math.min(8, maxAnisotropy);
    }
    tex.needsUpdate = true;

    if (cache) {
      cache[cacheKey] = tex;
    }

    if (memory.photo) {
      var img = new Image();
      img.onload = function () {
        try {
          ctx.clearRect(0, 0, w, h);
          var bgFill = ctx.createLinearGradient(0, 0, w, h);
          bgFill.addColorStop(0, pal[0]);
          bgFill.addColorStop(1, pal[1]);
          ctx.fillStyle = bgFill;
          ctx.fillRect(0, 0, w, h);

          // Nền mờ dịu cùng tông nếu tỷ lệ ảnh hơi khác khung
          var coverScale = Math.max(w / (img.width || 1), h / (img.height || 1));
          var cw = img.width * coverScale;
          var ch = img.height * coverScale;
          ctx.save();
          if ('filter' in ctx) {
            ctx.filter = 'blur(14px) brightness(0.92)';
          }
          ctx.drawImage(img, (w - cw) * 0.5, (h - ch) * 0.5, cw, ch);
          ctx.restore();

          // Vẽ ảnh chính theo chế độ contain để giữ trọn vẹn 100% khuôn mặt mọi thành viên
          var fitScale = Math.min(w / (img.width || 1), h / (img.height || 1));
          var dw = img.width * fitScale;
          var dh = img.height * fitScale;
          ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);

          tex.needsUpdate = true;
        } catch (err) {
          // Keep clean fallback scene
        }
      };
      img.src = memory.photo;
    }

    return tex;
  }

  /** Tạo texture viền kính phát sáng cho khung ảnh 3D (landscape, portrait, square) */
  function createFrameGlassTexture(orientation) {
    var w = orientation === 'landscape' ? 384 : orientation === 'square' ? 300 : 256;
    var h = orientation === 'landscape' ? 256 : orientation === 'square' ? 300 : 336;
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    var ctx = c.getContext('2d');

    var g = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, Math.max(w, h) * 0.68);
    g.addColorStop(0, 'rgba(255, 205, 240, 0.16)');
    g.addColorStop(0.75, 'rgba(255, 145, 218, 0.38)');
    g.addColorStop(1, 'rgba(155, 70, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    var pad = 16;
    var rad = 18;
    ctx.strokeStyle = 'rgba(255, 232, 248, 0.96)';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#ff92d4';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(pad + rad, pad);
    ctx.lineTo(w - pad - rad, pad);
    ctx.quadraticCurveTo(w - pad, pad, w - pad, pad + rad);
    ctx.lineTo(w - pad, h - pad - rad);
    ctx.quadraticCurveTo(w - pad, h - pad, w - pad - rad, h - pad);
    ctx.lineTo(pad + rad, h - pad);
    ctx.quadraticCurveTo(pad, h - pad, pad, h - pad - rad);
    ctx.lineTo(pad, pad + rad);
    ctx.quadraticCurveTo(pad, pad, pad + rad, pad);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = '#fff5fa';
    var corners = [
      [pad + 6, pad + 6],
      [w - pad - 6, pad + 6],
      [pad + 6, h - pad - 6],
      [w - pad - 6, h - pad - 6]
    ];
    corners.forEach(function (pt) {
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 5.5, 0, Math.PI * 2);
      ctx.fill();
    });

    var tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  var GalaxyEngine = {
    canvas: null,
    renderer: null,
    scene: null,
    camera: null,

    mode: 'opening', // 'opening' | 'memories' | 'flowers' | 'letter'
    transitionState: null, // { type: 'warp'|'swirl', progress, duration, onComplete }

    // Camera spherical orbit state (Screen 2)
    autoRotate: true,
    planetShape: 'sphere', // 'sphere' | 'heart'
    morphFactor: 0,
    targetMorphFactor: 0,

    orbitTheta: 0.25,
    orbitPhi: 1.38,
    orbitRadius: 21.5,
    targetTheta: 0.25,
    targetPhi: 1.38,
    targetRadius: 21.5,

    mouseNormX: 0,
    mouseNormY: 0,

    // Focus photo state (Screen 2)
    focusedIndex: -1,
    returningIndex: -1,
    frameItems: [],
    hitMeshes: [],
    onFocusChange: null,

    // Scene groups
    starField: null,
    openingGroup: null,
    memoriesGroup: null,
    backdropGroup: null,
    warpLines: null,

    // Planet buffers
    planetPoints: null,
    planetPosAttr: null,
    sphereCoords: null,
    heartCoords: null,
    planetPhases: null,
    heartRing: null,
    orbitDustSystem: null,
    milkyWaySystem: null,

    _clock: null,
    _orbitTime: 0,
    _raycaster: null,
    _pointerDown: false,
    _dragDist: 0,
    _lastPX: 0,
    _lastPY: 0,
    _pinchDist: 0,

    init: function (canvasEl, memories, callbacks) {
      this.canvas = canvasEl;
      this.memories = memories || [];
      this.onFocusChange = callbacks && callbacks.onFocusChange;
      this._clock = new THREE.Clock();
      this._raycaster = new THREE.Raycaster();

      this._setupRenderer();
      this._buildDeepStarfield();
      this._buildOpeningGalaxy();
      this._buildMemoriesGalaxy();
      this._buildBackdropMoons();
      this._buildWarpStreaks();
      this._bindInteractions();

      this.setMode('opening', true);
      this._animate();
    },

    _setupRenderer: function () {
      var w = global.innerWidth;
      var h = global.innerHeight;
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      this.renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h, false);

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0x090318, 0.011);

      this.camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 260);
      this.camera.position.set(0, 2.2, 22);

      var self = this;
      global.addEventListener('resize', function () {
        var nw = global.innerWidth;
        var nh = global.innerHeight;
        self.camera.aspect = nw / nh;
        self.camera.updateProjectionMatrix();
        self.renderer.setSize(nw, nh, false);
        self._adjustResponsiveCameraDistance();
      });
      this._adjustResponsiveCameraDistance();
    },

    _adjustResponsiveCameraDistance: function () {
      var aspect = global.innerWidth / Math.max(1, global.innerHeight);
      if (aspect < 0.8) {
        this.targetRadius = Math.max(this.targetRadius, 26.5);
      } else if (aspect < 1.15) {
        this.targetRadius = Math.max(this.targetRadius, 23.5);
      }
    },

    _createSoftParticleMaterial: function (baseSize) {
      return new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: Math.min(global.devicePixelRatio || 1, 2) },
          uSize: { value: baseSize || 14.0 },
          uOpacity: { value: 1.0 }
        },
        vertexShader: [
          'attribute float aSize;',
          'attribute float aPhase;',
          'varying vec3 vColor;',
          'varying float vTwinkle;',
          'uniform float uTime;',
          'uniform float uPixelRatio;',
          'uniform float uSize;',
          'void main() {',
          '  vColor = color;',
          '  vTwinkle = 0.65 + 0.35 * sin(uTime * 2.1 + aPhase);',
          '  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);',
          '  gl_PointSize = (aSize * uSize * uPixelRatio) / max(1.0, -mvPosition.z);',
          '  gl_Position = projectionMatrix * mvPosition;',
          '}'
        ].join('\n'),
        fragmentShader: [
          'varying vec3 vColor;',
          'varying float vTwinkle;',
          'uniform float uOpacity;',
          'void main() {',
          '  float d = length(gl_PointCoord - vec2(0.5));',
          '  if (d > 0.5) discard;',
          '  float core = smoothstep(0.5, 0.05, d);',
          '  float hot = smoothstep(0.18, 0.0, d);',
          '  vec3 col = mix(vColor, vec3(1.0), hot * 0.65);',
          '  gl_FragColor = vec4(col, core * vTwinkle * uOpacity);',
          '}'
        ].join('\n'),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true
      });
    },

    _buildDeepStarfield: function () {
      var count = 3000;
      var pos = new Float32Array(count * 3);
      var col = new Float32Array(count * 3);
      var sz = new Float32Array(count);
      var ph = new Float32Array(count);

      var palette = [
        new THREE.Color('#ffffff'),
        new THREE.Color('#ffd4ef'),
        new THREE.Color('#c7b3ff'),
        new THREE.Color('#ffe4c4'),
        new THREE.Color('#9cd2ff')
      ];

      for (var i = 0; i < count; i++) {
        var r = 38 + Math.random() * 115;
        var th = Math.random() * Math.PI * 2;
        var phAng = Math.acos(2 * Math.random() - 1);
        pos[i * 3] = r * Math.sin(phAng) * Math.cos(th);
        pos[i * 3 + 1] = r * Math.sin(phAng) * Math.sin(th);
        pos[i * 3 + 2] = r * Math.cos(phAng);

        var c = palette[i % palette.length];
        col[i * 3] = c.r;
        col[i * 3 + 1] = c.g;
        col[i * 3 + 2] = c.b;
        sz[i] = 0.7 + Math.random() * 2.1;
        ph[i] = Math.random() * Math.PI * 2;
      }

      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      geo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
      geo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));

      this.starMat = this._createSoftParticleMaterial(24.0);
      this.starField = new THREE.Points(geo, this.starMat);
      this.scene.add(this.starField);
    },

    _buildOpeningGalaxy: function () {
      this.openingGroup = new THREE.Group();
      this.scene.add(this.openingGroup);

      // 1. Thiên hà xoắn ốc lớn (tham chiếu Ảnh 1)
      var count = 8800;
      var pos = new Float32Array(count * 3);
      var col = new Float32Array(count * 3);
      var sz = new Float32Array(count);
      var ph = new Float32Array(count);

      var cCore = new THREE.Color('#ffe9d1');
      var cMid = new THREE.Color('#ff6ac4');
      var cOuter = new THREE.Color('#7c34ff');

      var branches = 4;
      for (var i = 0; i < count; i++) {
        var radius = Math.pow(Math.random(), 1.35) * 18.5;
        var spinAngle = radius * 0.56;
        var branchAngle = ((i % branches) / branches) * Math.PI * 2;

        var spread = (0.35 + radius * 0.11);
        var rx = Math.pow(Math.random(), 2.2) * (Math.random() < 0.5 ? 1 : -1) * spread;
        var ry = Math.pow(Math.random(), 2.5) * (Math.random() < 0.5 ? 1 : -1) * (0.65 + radius * 0.05);
        var rz = Math.pow(Math.random(), 2.2) * (Math.random() < 0.5 ? 1 : -1) * spread;

        pos[i * 3] = Math.cos(branchAngle + spinAngle) * radius + rx;
        pos[i * 3 + 1] = ry;
        pos[i * 3 + 2] = Math.sin(branchAngle + spinAngle) * radius + rz;

        var mixed = new THREE.Color();
        var t = Math.min(1, radius / 15.5);
        if (t < 0.35) mixed.lerpColors(cCore, cMid, t / 0.35);
        else mixed.lerpColors(cMid, cOuter, (t - 0.35) / 0.65);

        col[i * 3] = mixed.r;
        col[i * 3 + 1] = mixed.g;
        col[i * 3 + 2] = mixed.b;
        sz[i] = 0.8 + Math.random() * 2.4;
        ph[i] = Math.random() * Math.PI * 2;
      }

      var galGeo = new THREE.BufferGeometry();
      galGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      galGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      galGeo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
      galGeo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));

      this.openingGalMat = this._createSoftParticleMaterial(26.0);
      this.openingSpiral = new THREE.Points(galGeo, this.openingGalMat);
      this.openingSpiral.rotation.set(0.56, 0.25, -0.32);
      this.openingSpiral.position.set(1.2, 0.8, -4.5);
      this.openingGroup.add(this.openingSpiral);

      // 2. Hai vòng quỹ đạo ánh sáng vàng hồng nghiêng quanh vùng trung tâm (Ảnh 1)
      var ringTex = createGlowTexture('rgba(255,244,225,1)', 'rgba(255,190,225,0.65)', 'rgba(255,120,210,0)');
      this.openingRings = [];
      var ringConfigs = [
        { rx: 11.5, ry: 4.1, rotZ: -0.18, rotX: 0.24, col: 0xffd2be },
        { rx: 13.8, ry: 5.2, rotZ: 0.22, rotX: -0.18, col: 0xff9cd8 }
      ];
      ringConfigs.forEach(function (rc) {
        var pts = [];
        for (var k = 0; k <= 128; k++) {
          var ang = (k / 128) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(ang) * rc.rx, Math.sin(ang) * rc.ry, 0));
        }
        var lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
        var lineMat = new THREE.LineBasicMaterial({
          color: rc.col,
          transparent: true,
          opacity: 0.45,
          blending: THREE.AdditiveBlending
        });
        var ringLine = new THREE.Line(lineGeo, lineMat);
        ringLine.rotation.set(rc.rotX, 0, rc.rotZ);
        ringLine.position.set(0, 0.5, -2.0);

        // Chấm sáng sao chạy trên quỹ đạo
        var cometSprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: ringTex,
            color: 0xffe8d6,
            transparent: true,
            blending: THREE.AdditiveBlending
          })
        );
        cometSprite.scale.set(1.4, 1.4, 1);
        ringLine.add(cometSprite);
        ringLine.userData = { rx: rc.rx, ry: rc.ry, comet: cometSprite };

        this.openingGroup.add(ringLine);
        this.openingRings.push(ringLine);
      }, this);

      // 3. Mặt trăng tím góc trên phải (Ảnh 1)
      var moonGeo = new THREE.SphereGeometry(1.75, 32, 32);
      var moonMat = new THREE.MeshBasicMaterial({
        map: createMoonTexture(),
        color: 0xe2c4ff
      });
      this.openingMoon = new THREE.Mesh(moonGeo, moonMat);
      this.openingMoon.position.set(11.8, 5.8, -6.5);
      this.openingGroup.add(this.openingMoon);

      var moonHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createGlowTexture('rgba(230,175,255,0.65)', 'rgba(180,95,255,0.22)', 'rgba(0,0,0,0)'),
          transparent: true,
          blending: THREE.AdditiveBlending
        })
      );
      moonHalo.scale.set(6.8, 6.8, 1);
      this.openingMoon.add(moonHalo);
    },

    _buildMemoriesGalaxy: function () {
      this.memoriesGroup = new THREE.Group();
      this.scene.add(this.memoriesGroup);

      // 1. HÀNH TINH HẠT SÁNG TRUNG TÂM (có 2 buffer hình dạng: Hình cầu hạt & Trái tim Ngân Hà Ảnh 2)
      var pCount = 5800;
      this.sphereCoords = new Float32Array(pCount * 3);
      this.heartCoords = new Float32Array(pCount * 3);
      var activePos = new Float32Array(pCount * 3);
      var colors = new Float32Array(pCount * 3);
      var sizes = new Float32Array(pCount);
      var phases = new Float32Array(pCount);

      var cPink = new THREE.Color('#ff9ce0');
      var cLilac = new THREE.Color('#c77dff');
      var cPearl = new THREE.Color('#fff5fb');

      var golden = Math.PI * (3 - Math.sqrt(5));

      for (var i = 0; i < pCount; i++) {
        // --- A. Hình cầu hành tinh có chiều sâu nhiều lớp hạt ---
        var layer = i % 3;
        var baseR = layer === 0 ? 3.2 : layer === 1 ? 2.75 : 3.52;
        var y = 1 - (i / (pCount - 1)) * 2;
        var rSlice = Math.sqrt(Math.max(0, 1 - y * y));
        var theta = golden * i;
        var jitter = (Math.random() - 0.5) * 0.24;
        var rr = baseR + jitter;

        var sx = Math.cos(theta) * rSlice * rr;
        var sy = y * rr;
        var sz = Math.sin(theta) * rSlice * rr;
        this.sphereCoords[i * 3] = sx;
        this.sphereCoords[i * 3 + 1] = sy;
        this.sphereCoords[i * 3 + 2] = sz;

        // --- B. Trái tim 3D phát sáng (Image 2) ---
        var ht = Math.random() * Math.PI * 2;
        var hLayer = Math.pow(Math.random(), 0.24); // tập trung nhiều hơn ra viền bề mặt trái tim
        var hx = 16 * Math.pow(Math.sin(ht), 3);
        var hy = 13 * Math.cos(ht) - 5 * Math.cos(2 * ht) - 2 * Math.cos(3 * ht) - Math.cos(4 * ht);
        var depthScale = (Math.random() - 0.5) * 2.1 * Math.sqrt(Math.max(0.08, 1 - Math.abs(hy) / 18));
        var heartScale = 0.255 * hLayer;

        this.heartCoords[i * 3] = hx * heartScale;
        this.heartCoords[i * 3 + 1] = (hy + 1.8) * heartScale;
        this.heartCoords[i * 3 + 2] = depthScale * 1.45 * (0.45 + 0.55 * hLayer);

        // Khởi đầu ở dạng Hành tinh hạt cầu
        activePos[i * 3] = sx;
        activePos[i * 3 + 1] = sy;
        activePos[i * 3 + 2] = sz;

        var cChoice = i % 5 === 0 ? cPearl : i % 3 === 0 ? cLilac : cPink;
        colors[i * 3] = cChoice.r;
        colors[i * 3 + 1] = cChoice.g;
        colors[i * 3 + 2] = cChoice.b;
        sizes[i] = layer === 2 ? 1.1 + Math.random() * 1.3 : 1.4 + Math.random() * 1.8;
        phases[i] = Math.random() * Math.PI * 2;
      }

      var planetGeo = new THREE.BufferGeometry();
      this.planetPosAttr = new THREE.BufferAttribute(activePos, 3);
      planetGeo.setAttribute('position', this.planetPosAttr);
      planetGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      planetGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
      planetGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
      this.planetPhases = phases;

      this.planetMat = this._createSoftParticleMaterial(24.0);
      this.planetPoints = new THREE.Points(planetGeo, this.planetMat);
      this.memoriesGroup.add(this.planetPoints);

      // Hào quang dịu ở lõi hành tinh để tạo chiều sâu khối cầu
      this.planetCoreGlow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createGlowTexture('rgba(255,215,244,0.82)', 'rgba(255,115,205,0.34)', 'rgba(130,55,245,0)'),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      this.planetCoreGlow.scale.set(10.5, 10.5, 1);
      this.memoriesGroup.add(this.planetCoreGlow);

      // Vòng sáng trắng-hồng nghiêng quanh hành tinh/trái tim + 2 ngôi sao 4 cánh (Ảnh 2)
      this.heartRingGroup = new THREE.Group();
      var ringPts = [];
      for (var r = 0; r <= 128; r++) {
        var ra = (r / 128) * Math.PI * 2;
        ringPts.push(new THREE.Vector3(Math.cos(ra) * 6.3, 0, Math.sin(ra) * 4.5));
      }
      var hRingGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
      var hRingMat = new THREE.LineBasicMaterial({
        color: 0xffdff5,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending
      });
      this.heartRingGroup.add(new THREE.Line(hRingGeo, hRingMat));
      this.heartRingGroup.rotation.set(0.28, 0, -0.14);

      var star4Tex = createGlowTexture('rgba(255,255,255,1)', 'rgba(220,210,255,0.8)', 'rgba(0,0,0,0)');
      var sLeft = new THREE.Sprite(new THREE.SpriteMaterial({ map: star4Tex, blending: THREE.AdditiveBlending }));
      sLeft.scale.set(1.3, 1.3, 1);
      sLeft.position.set(-4.3, 0.7, 1.2);
      var sRight = sLeft.clone();
      sRight.position.set(4.6, -0.5, -0.9);
      this.heartRingGroup.add(sLeft, sRight);
      this.memoriesGroup.add(this.heartRingGroup);

      // 2. DẢI NGÂN HÀ CHÉO XANH-TÍM-TRẮNG (đặc trưng Ảnh 2)
      var mwCount = 3800;
      var mwPos = new Float32Array(mwCount * 3);
      var mwCol = new Float32Array(mwCount * 3);
      var mwSz = new Float32Array(mwCount);
      var mwPh = new Float32Array(mwCount);

      var mwC1 = new THREE.Color('#8cb4ff');
      var mwC2 = new THREE.Color('#a084ff');
      var mwC3 = new THREE.Color('#ffffff');

      for (var m = 0; m < mwCount; m++) {
        var u = (Math.random() - 0.5) * 46;
        var bandSpread = (Math.random() - 0.5) * (3.2 + Math.abs(u) * 0.14);
        var depthZ = -8 - Math.random() * 14;
        mwPos[m * 3] = u;
        mwPos[m * 3 + 1] = -u * 0.24 + bandSpread;
        mwPos[m * 3 + 2] = depthZ + (Math.random() - 0.5) * 4;

        var mc = m % 4 === 0 ? mwC3 : m % 2 === 0 ? mwC1 : mwC2;
        mwCol[m * 3] = mc.r;
        mwCol[m * 3 + 1] = mc.g;
        mwCol[m * 3 + 2] = mc.b;
        mwSz[m] = 0.8 + Math.random() * 1.9;
        mwPh[m] = Math.random() * Math.PI * 2;
      }
      var mwGeo = new THREE.BufferGeometry();
      mwGeo.setAttribute('position', new THREE.BufferAttribute(mwPos, 3));
      mwGeo.setAttribute('color', new THREE.BufferAttribute(mwCol, 3));
      mwGeo.setAttribute('aSize', new THREE.BufferAttribute(mwSz, 1));
      mwGeo.setAttribute('aPhase', new THREE.BufferAttribute(mwPh, 1));
      this.milkyWayMat = this._createSoftParticleMaterial(22.0);
      this.milkyWaySystem = new THREE.Points(mwGeo, this.milkyWayMat);
      this.memoriesGroup.add(this.milkyWaySystem);

      // 3. CÁC HẠT SÁNG CHUYỂN ĐỘNG THEO QUỸ ĐẠO NGHIÊNG KHÁC NHAU
      var dustCount = 1500;
      var dPos = new Float32Array(dustCount * 3);
      var dCol = new Float32Array(dustCount * 3);
      var dSz = new Float32Array(dustCount);
      var dPh = new Float32Array(dustCount);
      this.orbitDustMeta = [];

      for (var d = 0; d < dustCount; d++) {
        var shellA = 5.4 + Math.random() * 10.2;
        var shellB = shellA * (0.76 + Math.random() * 0.18);
        var incX = (Math.random() - 0.5) * 1.25;
        var incZ = (Math.random() - 0.5) * 1.1;
        var angle = Math.random() * Math.PI * 2;
        var spd = (0.1 + Math.random() * 0.22) * (d % 2 === 0 ? 1 : 0.8);

        this.orbitDustMeta.push({
          a: shellA,
          b: shellB,
          incX: incX,
          incZ: incZ,
          phase: angle,
          speed: spd
        });

        var dc = d % 3 === 0 ? cPearl : d % 2 === 0 ? cPink : cLilac;
        dCol[d * 3] = dc.r;
        dCol[d * 3 + 1] = dc.g;
        dCol[d * 3 + 2] = dc.b;
        dSz[d] = 0.85 + Math.random() * 1.7;
        dPh[d] = Math.random() * Math.PI * 2;
      }

      var dustGeo = new THREE.BufferGeometry();
      this.orbitDustPosAttr = new THREE.BufferAttribute(dPos, 3);
      dustGeo.setAttribute('position', this.orbitDustPosAttr);
      dustGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3));
      dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dSz, 1));
      dustGeo.setAttribute('aPhase', new THREE.BufferAttribute(dPh, 1));
      this.orbitDustMat = this._createSoftParticleMaterial(20.0);
      this.orbitDustSystem = new THREE.Points(dustGeo, this.orbitDustMat);
      this.memoriesGroup.add(this.orbitDustSystem);

      // 4. ĐƯỜNG QUỸ ĐẠO MỜ ẢO & CÁC KHUNG ẢNH KỶ NIỆM NỔI 3D (landscape, portrait & square)
      var glassTexLandscape = createFrameGlassTexture('landscape');
      var glassTexPortrait = createFrameGlassTexture('portrait');
      var glassTexSquare = createFrameGlassTexture('square');
      var photoTexCache = {};
      var maxAniso = this.renderer && this.renderer.capabilities ? this.renderer.capabilities.getMaxAnisotropy() : 4;

      this.frameItems = [];
      this.hitMeshes = [];

      var planeGeoLandscape = new THREE.PlaneGeometry(2.36, 1.58);
      var glassGeoLandscape = new THREE.PlaneGeometry(2.64, 1.86);
      var planeGeoPortrait = new THREE.PlaneGeometry(1.62, 2.12);
      var glassGeoPortrait = new THREE.PlaneGeometry(1.90, 2.40);
      var planeGeoSquare = new THREE.PlaneGeometry(1.92, 1.92);
      var glassGeoSquare = new THREE.PlaneGeometry(2.18, 2.18);

      // Vẽ 3 vòng quỹ đạo gợi ý độ sâu không gian
      var ringShells = [
        { a: 7.2, b: 5.8, ix: -0.35, iz: -0.22, op: 0.22 },
        { a: 9.7, b: 8.2, ix: 0.28, iz: 0.18, op: 0.18 },
        { a: 12.2, b: 9.9, ix: -0.18, iz: 0.32, op: 0.14 }
      ];
      ringShells.forEach(function (rs) {
        var rPts = [];
        for (var k = 0; k <= 96; k++) {
          var ang = (k / 96) * Math.PI * 2;
          var vx = Math.cos(ang) * rs.a;
          var vz = Math.sin(ang) * rs.b;
          var v = new THREE.Vector3(vx, 0, vz);
          v.applyEuler(new THREE.Euler(rs.ix, 0, rs.iz));
          rPts.push(v);
        }
        var line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(rPts),
          new THREE.LineBasicMaterial({
            color: 0xffa8e2,
            transparent: true,
            opacity: rs.op,
            blending: THREE.AdditiveBlending
          })
        );
        this.memoriesGroup.add(line);
      }, this);

      this.memories.forEach(function (mem, idx) {
        var orient = mem.orientation || 'landscape';
        var group = new THREE.Group();

        var glassTex =
          orient === 'portrait' ? glassTexPortrait : orient === 'square' ? glassTexSquare : glassTexLandscape;
        var glassGeo =
          orient === 'portrait' ? glassGeoPortrait : orient === 'square' ? glassGeoSquare : glassGeoLandscape;
        var planeGeo =
          orient === 'portrait' ? planeGeoPortrait : orient === 'square' ? planeGeoSquare : planeGeoLandscape;

        var glassMat = new THREE.MeshBasicMaterial({
          map: glassTex,
          transparent: true,
          opacity: 0.94,
          side: THREE.DoubleSide,
          depthWrite: false,
          fog: false
        });
        var glassMesh = new THREE.Mesh(glassGeo, glassMat);
        glassMesh.position.z = -0.02;
        glassMesh.userData.memoryIndex = idx;

        var photoTex = createMemoryCanvasTexture(mem, maxAniso, photoTexCache);
        var photoMat = new THREE.MeshBasicMaterial({
          map: photoTex,
          transparent: true,
          opacity: 1.0,
          side: THREE.DoubleSide,
          fog: false
        });
        var photoMesh = new THREE.Mesh(planeGeo, photoMat);
        photoMesh.userData.memoryIndex = idx;

        group.add(glassMesh);
        group.add(photoMesh);

        this.memoriesGroup.add(group);
        this.hitMeshes.push(photoMesh, glassMesh);
        this.frameItems.push({
          memory: mem,
          orientation: orient,
          frameWidth: orient === 'landscape' ? 2.64 : orient === 'square' ? 2.18 : 1.90,
          group: group,
          photoMesh: photoMesh,
          glassMesh: glassMesh,
          photoMat: photoMat,
          glassMat: glassMat,
          focusProgress: 0,
          orbitEuler: new THREE.Euler(mem.orbit.inclX, 0, mem.orbit.inclZ),
          orbitPos: new THREE.Vector3()
        });
      }, this);
    },

    _buildBackdropMoons: function () {
      this.backdropGroup = new THREE.Group();
      this.scene.add(this.backdropGroup);

      var mTex = createMoonTexture();
      var m1 = new THREE.Mesh(
        new THREE.SphereGeometry(1.45, 28, 28),
        new THREE.MeshBasicMaterial({ map: mTex, color: 0xdfbfff })
      );
      m1.position.set(12.2, 6.2, -10);

      var m2 = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 24, 24),
        new THREE.MeshBasicMaterial({ map: mTex, color: 0xc59eff })
      );
      m2.position.set(-10.8, 5.4, -12);

      this.backdropGroup.add(m1, m2);
    },

    _buildWarpStreaks: function () {
      var streakCount = 260;
      var pos = new Float32Array(streakCount * 6);
      for (var i = 0; i < streakCount; i++) {
        var r = 1.6 + Math.random() * 14;
        var ang = Math.random() * Math.PI * 2;
        var z = -40 + Math.random() * 55;
        var x = Math.cos(ang) * r;
        var y = Math.sin(ang) * r;
        pos[i * 6] = x;
        pos[i * 6 + 1] = y;
        pos[i * 6 + 2] = z;
        pos[i * 6 + 3] = x;
        pos[i * 6 + 4] = y;
        pos[i * 6 + 5] = z + 4.8;
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      this.warpMat = new THREE.LineBasicMaterial({
        color: 0xffd2f4,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending
      });
      this.warpLines = new THREE.LineSegments(geo, this.warpMat);
      this.scene.add(this.warpLines);
    },

    _bindInteractions: function () {
      var self = this;

      global.addEventListener(
        'pointermove',
        function (e) {
          self.mouseNormX = (e.clientX / Math.max(1, global.innerWidth) - 0.5) * 2;
          self.mouseNormY = (e.clientY / Math.max(1, global.innerHeight) - 0.5) * 2;
          if (self.mode === 'memories' && !self._pointerDown && !self.transitionState) {
            var rect = self.canvas.getBoundingClientRect();
            var ndc = new THREE.Vector2(
              ((e.clientX - rect.left) / rect.width) * 2 - 1,
              -((e.clientY - rect.top) / rect.height) * 2 + 1
            );
            self._raycaster.setFromCamera(ndc, self.camera);
            var h = self._raycaster.intersectObjects(self.hitMeshes, false);
            self.canvas.style.cursor = h.length > 0 ? 'pointer' : 'grab';
          } else {
            self.canvas.style.cursor = 'default';
          }
        },
        { passive: true }
      );

      this.canvas.addEventListener('pointerdown', function (e) {
        if (self.mode !== 'memories' || self.transitionState) return;
        self._pointerDown = true;
        self._dragDist = 0;
        self._lastPX = e.clientX;
        self._lastPY = e.clientY;
      });

      global.addEventListener('pointermove', function (e) {
        if (!self._pointerDown || self.mode !== 'memories') return;
        var dx = e.clientX - self._lastPX;
        var dy = e.clientY - self._lastPY;
        self._dragDist += Math.hypot(dx, dy);
        self._lastPX = e.clientX;
        self._lastPY = e.clientY;

        if (self.focusedIndex < 0) {
          self.targetTheta -= dx * 0.0055;
          self.targetPhi = Math.max(0.55, Math.min(2.35, self.targetPhi - dy * 0.0045));
        }
      });

      global.addEventListener('pointerup', function (e) {
        if (!self._pointerDown) return;
        self._pointerDown = false;
        if (self.mode !== 'memories' || self.transitionState) return;

        if (self._dragDist < 8) {
          self._handleCanvasTap(e.clientX, e.clientY);
        }
      });

      this.canvas.addEventListener(
        'wheel',
        function (e) {
          if (self.mode !== 'memories' || self.focusedIndex >= 0) return;
          e.preventDefault();
          self.targetRadius = Math.max(14.5, Math.min(31.5, self.targetRadius + e.deltaY * 0.012));
        },
        { passive: false }
      );

      // Pinch zoom trên mobile
      this.canvas.addEventListener(
        'touchstart',
        function (e) {
          if (e.touches.length === 2 && self.mode === 'memories') {
            self._pinchDist = Math.hypot(
              e.touches[0].clientX - e.touches[1].clientX,
              e.touches[0].clientY - e.touches[1].clientY
            );
          }
        },
        { passive: true }
      );

      this.canvas.addEventListener(
        'touchmove',
        function (e) {
          if (e.touches.length === 2 && self.mode === 'memories' && self.focusedIndex < 0) {
            var nd = Math.hypot(
              e.touches[0].clientX - e.touches[1].clientX,
              e.touches[0].clientY - e.touches[1].clientY
            );
            var diff = self._pinchDist - nd;
            self._pinchDist = nd;
            self.targetRadius = Math.max(14.5, Math.min(31.5, self.targetRadius + diff * 0.045));
          }
        },
        { passive: true }
      );
    },

    _handleCanvasTap: function (clientX, clientY) {
      var rect = this.canvas.getBoundingClientRect();
      var ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      this._raycaster.setFromCamera(ndc, this.camera);
      var hits = this._raycaster.intersectObjects(this.hitMeshes, false);

      if (hits.length > 0) {
        var idx = hits[0].object.userData.memoryIndex;
        if (typeof idx === 'number') {
          if (this.focusedIndex === idx) return;
          this.focusMemory(idx);
        }
      } else if (this.focusedIndex >= 0) {
        this.closeFocusedMemory();
      }
    },

    focusMemory: function (index) {
      if (index < 0 || index >= this.frameItems.length) return;
      if (this.focusedIndex >= 0 && this.focusedIndex !== index) {
        this.returningIndex = this.focusedIndex;
      }
      this.focusedIndex = index;
      if (typeof this.onFocusChange === 'function') {
        this.onFocusChange(index, this.memories[index]);
      }
    },

    /** Chọn trong 2 khung ảnh đối xứng của cùng 1 kỷ niệm, ưu tiên khung gần camera hơn */
    focusUniqueMemory: function (uniqueIdx) {
      var bestIdx = -1;
      var bestDist = Infinity;
      for (var i = 0; i < this.frameItems.length; i++) {
        if (this.frameItems[i].memory.uniqueIndex === uniqueIdx) {
          var d = this.frameItems[i].group.position.distanceTo(this.camera.position);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
      }
      if (bestIdx >= 0) {
        this.focusMemory(bestIdx);
      }
    },

    closeFocusedMemory: function () {
      if (this.focusedIndex < 0) return;
      this.returningIndex = this.focusedIndex;
      this.focusedIndex = -1;
      if (typeof this.onFocusChange === 'function') {
        this.onFocusChange(-1, null);
      }
    },

    setAutoRotate: function (enabled) {
      this.autoRotate = !!enabled;
    },

    setPlanetShape: function (shape) {
      this.planetShape = shape === 'heart' ? 'heart' : 'sphere';
      this.targetMorphFactor = this.planetShape === 'heart' ? 1 : 0;
    },

    setMode: function (mode, immediate) {
      this.mode = mode;
      this.openingGroup.visible = mode === 'opening';
      this.memoriesGroup.visible = mode === 'memories';
      this.backdropGroup.visible = mode === 'flowers' || mode === 'letter';

      if (mode === 'opening' && immediate) {
        this.camera.position.set(0, 1.8, 22);
        this.camera.lookAt(0, 0.3, -2);
      } else if (mode === 'memories') {
        this.closeFocusedMemory();
        this.memoriesGroup.rotation.set(0, 0, 0);
        this.memoriesGroup.updateMatrixWorld(true);
        this.orbitTheta = 0.25;
        this.targetTheta = 0.25;
        this.orbitPhi = 1.38;
        this.targetPhi = 1.38;
        this._adjustResponsiveCameraDistance();
      }
    },

    playWarpToMemories: function (onComplete) {
      var self = this;
      this.transitionState = {
        type: 'warp',
        progress: 0,
        duration: 1.32,
        switched: false,
        onComplete: onComplete
      };
    },

    playSwirlToFlowers: function (onComplete) {
      this.closeFocusedMemory();
      this.transitionState = {
        type: 'swirl',
        progress: 0,
        duration: 0.95,
        switched: false,
        onComplete: onComplete
      };
    },

    _computeOrbitPosition: function (mem, time, targetVec) {
      var angle = mem.orbit.phase + time * mem.orbit.speed;
      var x = Math.cos(angle) * mem.orbit.a;
      var z = Math.sin(angle) * mem.orbit.b;
      var y = Math.sin(angle * 2 + mem.id) * mem.orbit.yWaveAmp;
      targetVec.set(x, y, z);
      targetVec.applyEuler(new THREE.Euler(mem.orbit.inclX, 0, mem.orbit.inclZ));
      return targetVec;
    },

    _animate: function () {
      var self = this;
      global.requestAnimationFrame(function () {
        self._animate();
      });

      var dt = Math.min(0.05, this._clock.getDelta());
      var elapsed = this._clock.elapsedTime;

      this.starMat.uniforms.uTime.value = elapsed;
      this.starField.rotation.y += dt * 0.015;

      // Xử lý chuyển cảnh mượt
      if (this.transitionState) {
        var tr = this.transitionState;
        tr.progress += dt / tr.duration;
        var p = Math.min(1, tr.progress);

        if (tr.type === 'warp') {
          this.warpMat.opacity = Math.sin(p * Math.PI) * 0.85;
          var posArr = this.warpLines.geometry.attributes.position.array;
          for (var w = 0; w < posArr.length; w += 6) {
            posArr[w + 2] += dt * 78;
            posArr[w + 5] += dt * 78;
            if (posArr[w + 2] > 18) {
              posArr[w + 2] = -42;
              posArr[w + 5] = -37.2;
            }
          }
          this.warpLines.geometry.attributes.position.needsUpdate = true;

          if (p < 0.56) {
            var zEase = p / 0.56;
            this.camera.position.z = 22 - zEase * zEase * 24;
            this.openingSpiral.rotation.y += dt * (0.4 + zEase * 2.2);
          } else {
            if (!tr.switched) {
              tr.switched = true;
              this.setMode('memories', true);
              // Bắt đầu từ trạng thái tim nhẹ rồi nở dần thành hành tinh cầu hạt
              this.morphFactor = 0.65;
              this.targetMorphFactor = this.planetShape === 'heart' ? 1 : 0;
            }
            var settle = (p - 0.56) / 0.44;
            var sEase = 1 - Math.pow(1 - settle, 3);
            this.orbitRadius = 32 - sEase * (32 - this.targetRadius);
          }

          if (p >= 1) {
            this.warpMat.opacity = 0;
            var done = tr.onComplete;
            this.transitionState = null;
            if (done) done();
          }
        } else if (tr.type === 'swirl') {
          if (!tr.switched) {
            this.memoriesGroup.rotation.y += dt * 1.45;
            this.orbitRadius += dt * 14;
          }
          if (p >= 0.65 && !tr.switched) {
            tr.switched = true;
            this.memoriesGroup.rotation.set(0, 0, 0);
            this.memoriesGroup.updateMatrixWorld(true);
            this.setMode('flowers', true);
          }
          if (p >= 1) {
            this.memoriesGroup.rotation.set(0, 0, 0);
            this.memoriesGroup.updateMatrixWorld(true);
            var doneSwirl = tr.onComplete;
            this.transitionState = null;
            if (doneSwirl) doneSwirl();
          }
        }
      }

      // Cập nhật từng chế độ màn hình
      if (this.mode === 'opening') {
        this.openingGalMat.uniforms.uTime.value = elapsed;
        this.openingSpiral.rotation.y += dt * 0.085;
        this.openingMoon.rotation.y += dt * 0.04;

        this.openingRings.forEach(function (ring, idx) {
          var ca = elapsed * (0.38 + idx * 0.14) + idx * 2.4;
          ring.userData.comet.position.set(
            Math.cos(ca) * ring.userData.rx,
            Math.sin(ca) * ring.userData.ry,
            0
          );
        });

        if (!this.transitionState) {
          this.camera.position.x += (this.mouseNormX * 1.15 - this.camera.position.x) * 0.04;
          this.camera.position.y += (1.7 - this.mouseNormY * 0.75 - this.camera.position.y) * 0.04;
          this.camera.lookAt(0, 0.35, -2.5);
        }
      } else if (this.mode === 'memories') {
        this._orbitTime += dt;
        this.planetMat.uniforms.uTime.value = elapsed;
        this.milkyWayMat.uniforms.uTime.value = elapsed;
        this.orbitDustMat.uniforms.uTime.value = elapsed;

        // Xoay hành tinh hạt từ từ
        this.planetPoints.rotation.y += dt * 0.14;
        this.heartRingGroup.rotation.y += dt * 0.18;

        // Morph mượt giữa Hình cầu hạt & Trái tim Ngân Hà
        this.morphFactor += (this.targetMorphFactor - this.morphFactor) * Math.min(1, dt * 3.4);
        var pArr = this.planetPosAttr.array;
        var mf = this.morphFactor;
        for (var i = 0; i < pArr.length; i += 3) {
          var pIdx = i / 3;
          var osc = 1 + Math.sin(elapsed * 1.65 + this.planetPhases[pIdx]) * 0.025;
          var tx = this.sphereCoords[i] * (1 - mf) + this.heartCoords[i] * mf;
          var ty = this.sphereCoords[i + 1] * (1 - mf) + this.heartCoords[i + 1] * mf;
          var tz = this.sphereCoords[i + 2] * (1 - mf) + this.heartCoords[i + 2] * mf;
          pArr[i] = tx * osc;
          pArr[i + 1] = ty * osc;
          pArr[i + 2] = tz * osc;
        }
        this.planetPosAttr.needsUpdate = true;

        // Cập nhật 1500 hạt quỹ đạo
        var dArr = this.orbitDustPosAttr.array;
        var tempV = new THREE.Vector3();
        for (var d = 0; d < this.orbitDustMeta.length; d++) {
          var dm = this.orbitDustMeta[d];
          var da = dm.phase + this._orbitTime * dm.speed;
          tempV.set(Math.cos(da) * dm.a, 0, Math.sin(da) * dm.b);
          tempV.applyEuler(new THREE.Euler(dm.incX, 0, dm.incZ));
          dArr[d * 3] = tempV.x;
          dArr[d * 3 + 1] = tempV.y;
          dArr[d * 3 + 2] = tempV.z;
        }
        this.orbitDustPosAttr.needsUpdate = true;

        // Camera orbit mượt
        if (this.autoRotate && !this._pointerDown && this.focusedIndex < 0) {
          this.targetTheta += dt * 0.095;
        }
        this.orbitTheta += (this.targetTheta - this.orbitTheta) * 0.08;
        this.orbitPhi += (this.targetPhi - this.orbitPhi) * 0.08;
        this.orbitRadius += (this.targetRadius - this.orbitRadius) * 0.08;

        this.camera.position.x = this.orbitRadius * Math.sin(this.orbitPhi) * Math.sin(this.orbitTheta);
        this.camera.position.y = this.orbitRadius * Math.cos(this.orbitPhi);
        this.camera.position.z = this.orbitRadius * Math.sin(this.orbitPhi) * Math.cos(this.orbitTheta);
        this.camera.lookAt(0, 0, 0);
        this.camera.updateMatrixWorld(true);
        this.memoriesGroup.updateMatrixWorld(true);

        // Vị trí đích trước mặt camera cho ảnh đang phóng to (quy đổi sang local space của memoriesGroup)
        var camDir = new THREE.Vector3();
        this.camera.getWorldDirection(camDir);
        var camUp = new THREE.Vector3(0, 1, 0).applyQuaternion(this.camera.quaternion);
        var isNarrow = this.camera.aspect < 0.78;
        var focusDist = isNarrow ? 8.4 : 7.0;
        var focusWorldTarget = this.camera.position
          .clone()
          .add(camDir.multiplyScalar(focusDist))
          .add(camUp.multiplyScalar(isNarrow ? 0.52 : 0.45));
        var focusLocalTarget = this.memoriesGroup.worldToLocal(focusWorldTarget.clone());
        var parentWorldQuat = new THREE.Quaternion();
        this.memoriesGroup.getWorldQuaternion(parentWorldQuat);
        var localBillboardQuat = parentWorldQuat.invert().multiply(this.camera.quaternion);

        var halfVisW = focusDist * Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5)) * this.camera.aspect;

        // Cập nhật toàn bộ khung ảnh: nền & các ảnh còn lại vẫn chuyển động liên tục!
        for (var f = 0; f < this.frameItems.length; f++) {
          var item = this.frameItems[f];
          this._computeOrbitPosition(item.memory, this._orbitTime, item.orbitPos);

          var frameW = item.frameWidth || 2.64;
          var maxScaleW = (halfVisW * 2 * 0.86) / frameW;
          var targetScaleDesktop = item.orientation === 'landscape' ? 1.62 : item.orientation === 'square' ? 1.54 : 1.56;
          var targetScaleMobile = item.orientation === 'landscape' ? 1.14 : item.orientation === 'square' ? 1.24 : 1.36;
          var focusScaleTarget = Math.min(isNarrow ? targetScaleMobile : targetScaleDesktop, maxScaleW);

          var isTarget = f === this.focusedIndex;
          var targetP = isTarget ? 1 : 0;
          var rate = isTarget ? dt * 3.1 : dt * 3.4;
          item.focusProgress += (targetP - item.focusProgress) * Math.min(1, rate * 2.2);

          if (Math.abs(item.focusProgress - targetP) < 0.002) {
            item.focusProgress = targetP;
          }

          var ease = item.focusProgress * item.focusProgress * (3 - 2 * item.focusProgress);

          if (ease > 0.005) {
            item.group.position.lerpVectors(item.orbitPos, focusLocalTarget, ease);
            var s = 1 + (focusScaleTarget - 1) * ease;
            item.group.scale.set(s, s, s);
            item.group.quaternion.copy(localBillboardQuat);
            var elevate = ease > 0.18;
            item.photoMat.depthTest = !elevate;
            item.glassMat.depthTest = !elevate;
            item.photoMesh.renderOrder = elevate ? 960 : 0;
            item.glassMesh.renderOrder = elevate ? 959 : 0;
          } else {
            item.group.position.copy(item.orbitPos);
            item.group.scale.set(1, 1, 1);
            item.group.quaternion.copy(localBillboardQuat);
            item.photoMat.depthTest = true;
            item.glassMat.depthTest = true;
            item.photoMesh.renderOrder = 0;
            item.glassMesh.renderOrder = 0;
          }
        }
      } else {
        // Màn hình 3 & 4: nền sao & mặt trăng xoay nhẹ nhàng
        this.camera.position.x += (this.mouseNormX * 0.65 - this.camera.position.x) * 0.03;
        this.camera.position.y += (1.2 - this.mouseNormY * 0.45 - this.camera.position.y) * 0.03;
        this.camera.position.z += (20 - this.camera.position.z) * 0.04;
        this.camera.lookAt(0, 0, -4);
      }

      this.renderer.render(this.scene, this.camera);
    }
  };

  GalaxyApp.GalaxyEngine = GalaxyEngine;
})(window);
