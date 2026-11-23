/**
 * ============================================================================
 * CONTROLLER MÀN HÌNH 4 - A MESSAGE FOR 18 FLOWERS (LỜI CHÚC CHUNG 11B)
 * ============================================================================
 */
(function (global) {
  'use strict';

  var GalaxyApp = (global.GalaxyApp = global.GalaxyApp || {});

  var Screen4 = {
    init: function () {
      this._renderLetterContent();
      this._setupDecor();
      this._initHeartConstellation();
      this._bindControls();
    },

    _renderLetterContent: function () {
      var data = GalaxyApp.GENERAL_LETTER;
      var titleEl = document.getElementById('s4-title');
      var subEl = document.getElementById('s4-subtitle');
      var bodyEl = document.getElementById('general-letter-body');

      if (titleEl) titleEl.textContent = data.title;
      if (subEl) subEl.textContent = data.subtitle;

      if (bodyEl) {
        bodyEl.innerHTML = '';
        data.paragraphs.forEach(function (para) {
          var p = document.createElement('p');
          p.textContent = para;
          bodyEl.appendChild(p);
        });

        var ribbonP = document.createElement('p');
        ribbonP.className = 'letter-highlight-band';
        ribbonP.textContent = data.highlightedParagraph;
        bodyEl.appendChild(ribbonP);

        var closingWrap = document.createElement('div');
        closingWrap.className = 'letter-closing-sign';
        closingWrap.innerHTML =
          '<p class="closing-main">' + data.closingLine1 + '</p>' +
          '<p class="closing-sub">' + data.closingLine2 + '</p>';
        bodyEl.appendChild(closingWrap);
      }
    },

    _setupDecor: function () {
      var bowEl = document.getElementById('s4-letter-bow');
      var leftFlora = document.getElementById('s4-floral-left');
      var rightFlora = document.getElementById('s4-floral-right');
      if (bowEl) bowEl.src = GalaxyApp.ASSETS.backgrounds.pinkRibbonBow;
      if (leftFlora) leftFlora.src = GalaxyApp.ASSETS.backgrounds.rosesLeft;
      if (rightFlora) rightFlora.src = GalaxyApp.ASSETS.backgrounds.rosesRight;
    },

    _initHeartConstellation: function () {
      var canvas = document.getElementById('heart-constellation-canvas');
      var tooltip = document.getElementById('constellation-tooltip');
      if (!canvas) return;

      var names = [GalaxyApp.TEACHER.displayName];
      GalaxyApp.STUDENTS.forEach(function (st) {
        names.push(st.name);
      });

      GalaxyApp.HeartConstellation.init(canvas, tooltip, names);
    },

    _bindControls: function () {
      var btnBackToFlowers = document.getElementById('btn-back-to-flowers');
      var btnAudio = document.getElementById('s4-btn-music');
      var heartBubbles = document.querySelectorAll('.heart-bubble');

      if (btnBackToFlowers) {
        btnBackToFlowers.addEventListener('click', function () {
          // Quay về đúng Màn hình 3 (Trang Thiệp), không quay về Mở đầu, giữ nguyên nhạc
          GalaxyApp.Navigation.goTo(3);
        });
      }

      if (btnAudio) {
        btnAudio.addEventListener('click', function () {
          GalaxyApp.Audio.toggle();
        });
      }

      heartBubbles.forEach(function (bubble) {
        bubble.addEventListener('click', function () {
          var rect = bubble.getBoundingClientRect();
          GalaxyApp.Effects2D.spawnSparkle(
            rect.left + rect.width * 0.5,
            rect.top + rect.height * 0.5,
            14
          );
          bubble.classList.add('is-popped');
          global.setTimeout(function () {
            bubble.classList.remove('is-popped');
          }, 480);
        });
      });

      global.addEventListener('galaxy:audio-change', function (e) {
        var st = e.detail;
        if (btnAudio) {
          btnAudio.classList.toggle('is-active', st.isPlaying);
          btnAudio.innerHTML = st.isPlaying
            ? '<span>♪</span><span>Đang phát</span>'
            : '<span>♪</span><span>Bật nhạc</span>';
        }
      });
    },

    onEnter: function () {
      GalaxyApp.HeartConstellation.setActive(true);
    },

    onLeave: function () {
      GalaxyApp.HeartConstellation.setActive(false);
    }
  };

  GalaxyApp.Screen4 = Screen4;
})(window);
