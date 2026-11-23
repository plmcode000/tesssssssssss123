# THE GALAXY OF 18 FLOWERS — Chúc mừng 8/3 Tập thể 11B

Website trải nghiệm 4 màn hình 3D tương tác dành tặng **cô Phùng Thị Kiều** và **17 bạn nữ lớp 11B** nhân ngày Quốc tế Phụ nữ 8/3.

## Cách chạy website
- **Cách 1 (Khuyên dùng):** Mở terminal trong thư mục dự án và chạy:
  ```bash
  python -m http.server 8765
  ```
  Sau đó truy cập `http://localhost:8765` (hoặc dùng Live Server trong VS Code).
- **Cách 2:** Mở trực tiếp file `index.html` bằng trình duyệt bất kỳ.

## Hướng dẫn thay thế ảnh thật & nhạc nền
Tất cả đường dẫn ảnh và nhạc đều được gom về file `js/config/assets-config.js`:

1. **Ảnh cô Phùng Thị Kiều:** Chép ảnh vào `assets/teacher/` rồi cập nhật `teacherPhoto` trong `js/config/assets-config.js`.
2. **Ảnh 17 bạn nữ:** Chép ảnh vào `assets/photos/students/` và cập nhật đường dẫn tương ứng trong `studentPhotos`.
3. **18 ảnh kỷ niệm lớp 11B (Màn hình 2):** Chép ảnh vào `assets/photos/memories/` và cập nhật mảng `memoryPhotos`.
4. **Nhạc nền (tùy chọn):** Chép file nhạc MP3 vào `assets/music/theme.mp3`. Khi chưa có file MP3, website tự động phát bản piano & cosmic pad tổng hợp bằng Web Audio API.
