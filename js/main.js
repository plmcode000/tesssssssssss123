/**
 * ============================================================================
 * ĐIỂM KHỞI CHẠY CHÍNH (MAIN BOOTSTRAP) - THE GALAXY OF 18 FLOWERS
 * ============================================================================
 */
(function (global) {
  'use strict';

  var GalaxyApp = (global.GalaxyApp = global.GalaxyApp || {});

  document.addEventListener('DOMContentLoaded', function () {
    // 1. Khởi tạo hệ thống âm thanh dùng chung
    GalaxyApp.Audio.init();

    // 2. Khởi tạo lớp hiệu ứng 2D (cánh hoa, bướm, sao băng, pháo hoa)
    var fxCanvas = document.getElementById('fx-canvas');
    if (fxCanvas) {
      GalaxyApp.Effects2D.init(fxCanvas);
    }

    // 3. Khởi tạo động cơ 3D Three.js
    var webglCanvas = document.getElementById('webgl-canvas');
    if (webglCanvas && global.THREE) {
      GalaxyApp.GalaxyEngine.init(webglCanvas, GalaxyApp.MEMORIES, {
        onFocusChange: function (index, memory) {
          GalaxyApp.Screen2.handleFocusChange(index, memory);
        }
      });
    }

    // 4. Khởi tạo 4 màn hình
    GalaxyApp.Screen1.init();
    GalaxyApp.Screen2.init();
    GalaxyApp.Screen3.init();
    GalaxyApp.Screen4.init();

    // 5. Khởi tạo bộ điều hướng xuyên suốt 4 màn hình
    GalaxyApp.Navigation.init({
      1: GalaxyApp.Screen1,
      2: GalaxyApp.Screen2,
      3: GalaxyApp.Screen3,
      4: GalaxyApp.Screen4
    });
  });
})(window);
