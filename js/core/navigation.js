/**
 * ============================================================================
 * BỘ ĐIỀU PHỐI CHUYỂN MÀN HÌNH (NAVIGATION MANAGER)
 * ============================================================================
 * Quản lý chuyển cảnh mượt mà giữa đúng 4 màn hình mà không tải lại trang
 * và giữ nguyên trạng thái nhạc nền xuyên suốt hành trình.
 */
(function (global) {
  'use strict';

  var GalaxyApp = (global.GalaxyApp = global.GalaxyApp || {});

  var Navigation = {
    currentScreen: 1,
    isTransitioning: false,
    screens: {},
    controllers: {},
    veilEl: null,

    init: function (controllers) {
      this.controllers = controllers || {};
      this.veilEl = document.getElementById('transition-veil');
      for (var i = 1; i <= 4; i++) {
        this.screens[i] = document.getElementById('screen-' + i);
      }
      this._activateScreenDOM(1);
      if (this.controllers[1] && this.controllers[1].onEnter) {
        this.controllers[1].onEnter();
      }
    },

    _activateScreenDOM: function (targetNum) {
      for (var i = 1; i <= 4; i++) {
        var el = this.screens[i];
        if (!el) continue;
        if (i === targetNum) {
          el.classList.add('is-active');
          el.setAttribute('aria-hidden', 'false');
        } else {
          el.classList.remove('is-active');
          el.setAttribute('aria-hidden', 'true');
        }
      }
    },

    goTo: function (targetNum) {
      if (this.isTransitioning || targetNum === this.currentScreen) return;
      if (targetNum < 1 || targetNum > 4) return;

      var fromNum = this.currentScreen;
      this.isTransitioning = true;
      var self = this;

      var prevCtrl = this.controllers[fromNum];
      if (prevCtrl && prevCtrl.onLeave) {
        prevCtrl.onLeave();
      }

      // 1 -> 2: Warp xuyên thiên hà + tự động bật nhạc nền
      if (fromNum === 1 && targetNum === 2) {
        GalaxyApp.Audio.ensureStartedOnJourney();
        var s1 = this.screens[1];
        if (s1) s1.classList.add('is-warping-out');
        if (this.veilEl) this.veilEl.classList.add('is-warp');

        GalaxyApp.GalaxyEngine.playWarpToMemories(function () {
          if (s1) s1.classList.remove('is-warping-out');
          if (self.veilEl) self.veilEl.classList.remove('is-warp');
          self._finishSwitch(2);
        });
        return;
      }

      // 2 -> 3: Hệ hành tinh chuyển hóa thành dải bụi sao sang Màn hình Thiệp
      if (fromNum === 2 && targetNum === 3) {
        var s2 = this.screens[2];
        if (s2) s2.classList.add('is-fading-out');
        if (this.veilEl) this.veilEl.classList.add('is-soft');

        GalaxyApp.GalaxyEngine.playSwirlToFlowers(function () {
          if (s2) s2.classList.remove('is-fading-out');
          self._finishSwitch(3);
          global.setTimeout(function () {
            if (self.veilEl) self.veilEl.classList.remove('is-soft');
          }, 260);
        });
        return;
      }

      // Các chuyển cảnh mượt khác (2 -> 1, 3 -> 2, 3 -> 4, 4 -> 3)
      if (this.veilEl) this.veilEl.classList.add('is-soft');
      var curEl = this.screens[fromNum];
      if (curEl) curEl.classList.add('is-fading-out');

      global.setTimeout(function () {
        if (curEl) curEl.classList.remove('is-fading-out');
        var modeMap = { 1: 'opening', 2: 'memories', 3: 'flowers', 4: 'letter' };
        GalaxyApp.GalaxyEngine.setMode(modeMap[targetNum], true);
        self._finishSwitch(targetNum);

        global.setTimeout(function () {
          if (self.veilEl) self.veilEl.classList.remove('is-soft');
        }, 280);
      }, 420);
    },

    _finishSwitch: function (targetNum) {
      this.currentScreen = targetNum;
      this._activateScreenDOM(targetNum);
      GalaxyApp.Effects2D.setScreenMode(targetNum);

      var nextCtrl = this.controllers[targetNum];
      if (nextCtrl && nextCtrl.onEnter) {
        nextCtrl.onEnter();
      }
      this.isTransitioning = false;
    }
  };

  GalaxyApp.Navigation = Navigation;
})(window);
