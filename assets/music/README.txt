HƯỚNG DẪN THÊM NHẠC NỀN (TÙY CHỌN)
====================================

Hiện tại website đã tích hợp sẵn bộ tổng hợp Piano & Cosmic Pad (Web Audio API)
để phát bản nhạc nhẹ nhàng, lãng mạn ngay cả khi chạy offline hoặc chưa có file MP3.

Nếu bạn muốn dùng một bản nhạc MP3 riêng (ví dụ nhạc piano không lời 8/3):
1. Chép file nhạc vào thư mục này và đặt tên là: theme.mp3
2. Hoặc sửa đường dẫn `music.src` trong file `js/config/assets-config.js`.

Website sẽ ưu tiên phát file `theme.mp3` nếu tồn tại, và tự động fallback sang
nhạc Piano tích hợp nếu không tìm thấy file.
