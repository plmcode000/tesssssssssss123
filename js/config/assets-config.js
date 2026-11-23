/**
 * ============================================================================
 * CẤU HÌNH ĐƯỜNG DẪN TÀI NGUYÊN (ASSETS CONFIG)
 * ============================================================================
 * Bạn có thể dễ dàng thay thế bất kỳ ảnh mẫu hoặc file nhạc nào ở đây
 * mà không cần chỉnh sửa cấu trúc code chính của website.
 *
 * Hướng dẫn thay ảnh thật:
 * 1. Đặt ảnh thật của cô giáo vào thư mục `assets/teacher/` (ví dụ: co-kieu.jpg)
 *    rồi cập nhật đường dẫn ở `teacherPhoto`.
 * 2. Đặt ảnh 17 bạn nữ vào `assets/photos/students/` (giữ đúng thứ tự từ 01 -> 17)
 *    hoặc sửa tên file trong mảng `studentPhotos`.
 * 3. Đặt 18 ảnh kỷ niệm lớp 11B vào `assets/photos/memories/`
 *    rồi cập nhật mảng `memoryPhotos`.
 * 4. Nếu có file nhạc nền MP3/OGG, đặt vào `assets/music/theme.mp3`.
 *    Nếu chưa có file nhạc, website tự động phát bản piano giao hưởng WebAudio tích hợp sẵn.
 */
(function (global) {
  'use strict';

  var GalaxyApp = (global.GalaxyApp = global.GalaxyApp || {});

  GalaxyApp.ASSETS = {
    music: {
      /** Đường dẫn file nhạc nền (để trống hoặc giữ mặc định; tự fallback sang Piano WebAudio nếu chưa có file) */
      src: 'assets/music/theme.mp3',
      title: 'Giai điệu Thanh Xuân 11B'
    },

    backgrounds: {
      rosesLeft: 'assets/backgrounds/roses-corner-left.png',
      rosesRight: 'assets/backgrounds/roses-corner-right.png',
      pinkRibbonBow: 'assets/backgrounds/pink-ribbon-bow.png'
    },

    teacherPhoto: 'assets/teacher/co-phung-thi-kieu.png',

    /** Ảnh của 17 bạn nữ lớp 11B (có thể đổi từ .svg sang .jpg / .png bất kỳ lúc nào) */
    studentPhotos: {
      'do-pham-quynh-anh': 'assets/photos/students/01-do-pham-quynh-anh.svg',
      'nguyen-ngoc-minh-anh': 'assets/photos/students/02-nguyen-ngoc-minh-anh.svg',
      'nguyen-phuong-anh': 'assets/photos/students/03-nguyen-phuong-anh.svg',
      'nguyen-thuy-trang': 'assets/photos/students/04-nguyen-thuy-trang.svg',
      'nguyen-thi-my-duyen': 'assets/photos/students/05-nguyen-thi-my-duyen.svg',
      'ha-thi-hong': 'assets/photos/students/06-ha-thi-hong.svg',
      'dinh-thi-thu-hue': 'assets/photos/students/07-dinh-thi-thu-hue.svg',
      'hoang-thi-huong-tra': 'assets/photos/students/08-hoang-thi-huong-tra.svg',
      'vu-thi-thuy-dung': 'assets/photos/students/09-vu-thi-thuy-dung.svg',
      'doan-phuong-thao': 'assets/photos/students/10-doan-phuong-thao.svg',
      'hoang-phuong-thao': 'assets/photos/students/11-hoang-phuong-thao.svg',
      'do-anh-thu': 'assets/photos/students/12-do-anh-thu.svg',
      'khuc-thu-huong': 'assets/photos/students/13-khuc-thu-huong.svg',
      'tang-thi-ngoc-minh': 'assets/photos/students/14-tang-thi-ngoc-minh.svg',
      'vu-nhu-ngoc': 'assets/photos/students/15-vu-nhu-ngoc.svg',
      'nguyen-trang-nhung': 'assets/photos/students/16-nguyen-trang-nhung.svg',
      'truong-thi-quyen': 'assets/photos/students/17-truong-thi-quyen.svg'
    },

    /** 12 ảnh kỷ niệm thật của tập thể lớp 11B hiển thị trong hệ hành tinh 3D (Màn hình 2) */
    memoryPhotos: [
      'assets/photos/memories/memory-01.jpg',
      'assets/photos/memories/memory-02.jpg',
      'assets/photos/memories/memory-03.jpg',
      'assets/photos/memories/memory-04.jpg',
      'assets/photos/memories/memory-05.jpg',
      'assets/photos/memories/memory-06.jpg',
      'assets/photos/memories/memory-07.jpg',
      'assets/photos/memories/memory-08.jpg',
      'assets/photos/memories/memory-09.jpg',
      'assets/photos/memories/memory-10.jpg',
      'assets/photos/memories/memory-11.jpg',
      'assets/photos/memories/memory-12.jpg'
    ]
  };
})(window);
