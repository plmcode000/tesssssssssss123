/**
 * ============================================================================
 * CONTROLLER MÀN HÌNH 2 - THE GALAXY OF MEMORIES (HỆ HÀNH TINH & 18 KỶ NIỆM)
 * ============================================================================
 */
(function (global) {
  'use strict';

  var GalaxyApp = (global.GalaxyApp = global.GalaxyApp || {});

  var Screen2 = {
    hudEl: null,
    currentIdx: -1,
    currentUniqueIdx: -1,
    _showTimer: null,

    init: function () {
      var self = this;
      this.hudEl = document.getElementById('memory-focus-hud');

      var btnBack = document.getElementById('s2-btn-back');
      var btnAuto = document.getElementById('s2-btn-autorotate');
      var btnShape = document.getElementById('s2-btn-shape');
      var btnMusic = document.getElementById('s2-btn-music');
      var volSlider = document.getElementById('s2-volume-slider');
      var btnNextScreen = document.getElementById('btn-to-flowers');

      var btnCloseHud = document.getElementById('memory-hud-close');
      var btnPrevMem = document.getElementById('memory-hud-prev');
      var btnNextMem = document.getElementById('memory-hud-next');

      if (btnBack) {
        btnBack.addEventListener('click', function () {
          GalaxyApp.Navigation.goTo(1);
        });
      }

      if (btnAuto) {
        btnAuto.addEventListener('click', function () {
          var nextState = !GalaxyApp.GalaxyEngine.autoRotate;
          GalaxyApp.GalaxyEngine.setAutoRotate(nextState);
          btnAuto.classList.toggle('is-active', nextState);
          btnAuto.innerHTML = nextState
            ? '<span class="ctrl-ico">⏸</span><span>Tự xoay</span>'
            : '<span class="ctrl-ico">▶</span><span>Tiếp tục xoay</span>';
        });
      }

      if (btnShape) {
        btnShape.addEventListener('click', function () {
          var isHeart = GalaxyApp.GalaxyEngine.planetShape === 'heart';
          var nextShape = isHeart ? 'sphere' : 'heart';
          GalaxyApp.GalaxyEngine.setPlanetShape(nextShape);
          btnShape.classList.toggle('is-active', nextShape === 'heart');
          btnShape.innerHTML =
            nextShape === 'heart'
              ? '<span class="ctrl-ico">✦</span><span>Hành tinh</span>'
              : '<span class="ctrl-ico">♡</span><span>Trái tim</span>';
        });
      }

      if (btnMusic) {
        btnMusic.addEventListener('click', function () {
          GalaxyApp.Audio.toggle();
        });
      }

      if (volSlider) {
        volSlider.value = Math.round(GalaxyApp.Audio.volume * 100);
        volSlider.addEventListener('input', function () {
          GalaxyApp.Audio.setVolume(Number(volSlider.value) / 100);
        });
      }

      if (btnNextScreen) {
        btnNextScreen.addEventListener('click', function () {
          GalaxyApp.Navigation.goTo(3);
        });
      }

      if (btnCloseHud) {
        btnCloseHud.addEventListener('click', function () {
          GalaxyApp.GalaxyEngine.closeFocusedMemory();
        });
      }

      if (btnPrevMem) {
        btnPrevMem.addEventListener('click', function () {
          var list = GalaxyApp.UNIQUE_MEMORIES || GalaxyApp.MEMORIES;
          var total = list.length;
          var prevUnique = (self.currentUniqueIdx - 1 + total) % total;
          GalaxyApp.GalaxyEngine.focusUniqueMemory(prevUnique);
        });
      }

      if (btnNextMem) {
        btnNextMem.addEventListener('click', function () {
          var list = GalaxyApp.UNIQUE_MEMORIES || GalaxyApp.MEMORIES;
          var total = list.length;
          var nextUnique = (self.currentUniqueIdx + 1) % total;
          GalaxyApp.GalaxyEngine.focusUniqueMemory(nextUnique);
        });
      }

      global.addEventListener('keydown', function (e) {
        if (GalaxyApp.Navigation.currentScreen !== 2) return;
        if (self.currentIdx < 0) return;
        var list = GalaxyApp.UNIQUE_MEMORIES || GalaxyApp.MEMORIES;
        var total = list.length;
        if (e.key === 'Escape') {
          GalaxyApp.GalaxyEngine.closeFocusedMemory();
        } else if (e.key === 'ArrowLeft') {
          var prevUnique = (self.currentUniqueIdx - 1 + total) % total;
          GalaxyApp.GalaxyEngine.focusUniqueMemory(prevUnique);
        } else if (e.key === 'ArrowRight') {
          var nextUnique = (self.currentUniqueIdx + 1) % total;
          GalaxyApp.GalaxyEngine.focusUniqueMemory(nextUnique);
        }
      });

      global.addEventListener('galaxy:audio-change', function (e) {
        var st = e.detail;
        if (btnMusic) {
          btnMusic.classList.toggle('is-active', st.isPlaying);
          btnMusic.querySelector('.ctrl-label').textContent = st.isPlaying ? 'Đang phát' : 'Bật nhạc';
        }
        if (volSlider) {
          volSlider.value = Math.round(st.volume * 100);
        }
      });
    },

    handleFocusChange: function (index, memory) {
      var self = this;
      this.currentIdx = index;
      this.currentUniqueIdx = memory && typeof memory.uniqueIndex === 'number' ? memory.uniqueIndex : index;
      if (this._showTimer) {
        global.clearTimeout(this._showTimer);
        this._showTimer = null;
      }

      if (index < 0 || !memory) {
        if (this.hudEl) this.hudEl.classList.remove('is-visible');
        return;
      }

      var badge = document.getElementById('memory-hud-badge');
      var title = document.getElementById('memory-hud-title');
      var caption = document.getElementById('memory-hud-caption');
      var count = document.getElementById('memory-hud-count');
      var uniqueList = GalaxyApp.UNIQUE_MEMORIES || GalaxyApp.MEMORIES;

      if (badge) badge.textContent = memory.dateLabel;
      if (title) title.textContent = memory.title;
      if (caption) caption.textContent = memory.caption;
      if (count) {
        count.textContent =
          String(this.currentUniqueIdx + 1).padStart(2, '0') + ' / ' + uniqueList.length;
      }

      // Chờ khung ảnh bay gần tới chính giữa mới hiện nhẹ nhàng phần mô tả bên dưới
      this._showTimer = global.setTimeout(function () {
        if (self.currentIdx >= 0 && self.hudEl) {
          self.hudEl.classList.add('is-visible');
        }
      }, 280);
    },

    onEnter: function () {
      var screenEl = document.getElementById('screen-2');
      if (screenEl) screenEl.classList.add('is-entered');
    },

    onLeave: function () {
      this.handleFocusChange(-1, null);
    }
  };

  GalaxyApp.Screen2 = Screen2;
})(window);
