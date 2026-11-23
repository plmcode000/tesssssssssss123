/**
 * ============================================================================
 * CONTROLLER MÀN HÌNH 1 - THE BEGINNING (MÀN HÌNH MỞ ĐẦU)
 * ============================================================================
 */
(function (global) {
  'use strict';

  var GalaxyApp = (global.GalaxyApp = global.GalaxyApp || {});

  var Screen1 = {
    init: function () {
      var btnStart = document.getElementById('btn-start-journey');
      var btnMusic = document.getElementById('s1-btn-music');
      var btnVol = document.getElementById('s1-btn-volume');
      var btnFire = document.getElementById('s1-btn-fireworks');
      var btnGift = document.getElementById('s1-btn-gift');
      var volPopover = document.getElementById('s1-volume-popover');
      var volSlider = document.getElementById('s1-volume-slider');
      var giftPopover = document.getElementById('s1-gift-popover');
      var giftClose = document.getElementById('s1-gift-close');

      // Đặt ảnh cụm hoa hai góc
      var leftFloral = document.getElementById('s1-floral-left');
      var rightFloral = document.getElementById('s1-floral-right');
      if (leftFloral) leftFloral.src = GalaxyApp.ASSETS.backgrounds.rosesLeft;
      if (rightFloral) rightFloral.src = GalaxyApp.ASSETS.backgrounds.rosesRight;

      // Nút bắt đầu hành trình
      if (btnStart) {
        btnStart.addEventListener('click', function (e) {
          var rect = btnStart.getBoundingClientRect();
          GalaxyApp.Effects2D.spawnSparkle(
            rect.left + rect.width * 0.5,
            rect.top + rect.height * 0.5,
            16
          );
          if (volPopover) volPopover.classList.remove('is-open');
          if (giftPopover) giftPopover.classList.remove('is-open');
          GalaxyApp.Navigation.goTo(2);
        });
      }

      // 1. Nút bật/tắt nhạc
      if (btnMusic) {
        btnMusic.addEventListener('click', function () {
          GalaxyApp.Audio.toggle();
        });
      }

      // 2. Nút mở thanh âm lượng
      if (btnVol && volPopover) {
        btnVol.addEventListener('click', function (e) {
          e.stopPropagation();
          if (giftPopover) giftPopover.classList.remove('is-open');
          volPopover.classList.toggle('is-open');
        });
      }

      if (volSlider) {
        volSlider.value = Math.round(GalaxyApp.Audio.volume * 100);
        volSlider.addEventListener('input', function () {
          GalaxyApp.Audio.setVolume(Number(volSlider.value) / 100);
        });
      }

      // 3. Nút pháo hoa ngân hà
      if (btnFire) {
        btnFire.addEventListener('click', function () {
          GalaxyApp.Effects2D.launchFireworks(6);
          btnFire.classList.add('is-pulsing');
          global.setTimeout(function () {
            btnFire.classList.remove('is-pulsing');
          }, 700);
        });
      }

      // 4. Nút hộp quà bí mật / bản đồ hành trình
      if (btnGift && giftPopover) {
        btnGift.addEventListener('click', function (e) {
          e.stopPropagation();
          if (volPopover) volPopover.classList.remove('is-open');
          var opened = giftPopover.classList.toggle('is-open');
          if (opened) {
            var r = btnGift.getBoundingClientRect();
            GalaxyApp.Effects2D.spawnSparkle(r.left + 20, r.top + 20, 12);
          }
        });
      }
      if (giftClose && giftPopover) {
        giftClose.addEventListener('click', function () {
          giftPopover.classList.remove('is-open');
        });
      }

      // Đóng popover khi click ra ngoài
      document.addEventListener('click', function (e) {
        if (volPopover && !volPopover.contains(e.target) && e.target !== btnVol) {
          volPopover.classList.remove('is-open');
        }
        if (giftPopover && !giftPopover.contains(e.target) && e.target !== btnGift) {
          giftPopover.classList.remove('is-open');
        }
      });

      // Đồng bộ trạng thái âm thanh
      global.addEventListener('galaxy:audio-change', function (e) {
        var st = e.detail;
        if (btnMusic) {
          btnMusic.classList.toggle('is-active', st.isPlaying);
          btnMusic.setAttribute(
            'aria-label',
            st.isPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'
          );
        }
        if (volSlider) {
          volSlider.value = Math.round(st.volume * 100);
        }
      });
    },

    onEnter: function () {},
    onLeave: function () {
      var volPopover = document.getElementById('s1-volume-popover');
      var giftPopover = document.getElementById('s1-gift-popover');
      if (volPopover) volPopover.classList.remove('is-open');
      if (giftPopover) giftPopover.classList.remove('is-open');
    }
  };

  GalaxyApp.Screen1 = Screen1;
})(window);
