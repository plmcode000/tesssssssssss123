/**
 * ============================================================================
 * DỮ LIỆU 12 KHOẢNH KHẮC KỶ NIỆM THẬT CỦA LỚP 11B (MÀN HÌNH 2)
 * ============================================================================
 * Mỗi bức ảnh thật xuất hiện ĐÚNG 1 LẦN duy nhất quanh 3 vòng quỹ đạo 3D
 * (4 ảnh mỗi vòng, phân bố xen kẽ đều theo góc vàng — không lặp lại ảnh).
 */
(function (global) {
  'use strict';

  var GalaxyApp = (global.GalaxyApp = global.GalaxyApp || {});
  var photos = GalaxyApp.ASSETS.memoryPhotos;

  var rawUniqueMemories = [
    {
      id: 1,
      uniqueIndex: 0,
      title: 'Tập Thể 11B Rạng Rỡ Sau Tiết Mục Sân Khấu',
      dateLabel: 'Kỷ niệm #01 · Sân khấu THPT Gia Lộc',
      caption: 'Cả lớp tụ họp trên bậc thềm sân khấu trường THPT Gia Lộc sau buổi biểu diễn văn nghệ — nụ cười rạng rỡ của một tập thể gắn kết.',
      orientation: 'landscape',
      palette: ['#4b2078', '#e87cc4', '#ffe8f5'],
      photo: photos[0]
    },
    {
      id: 2,
      uniqueIndex: 1,
      title: 'Hội Thi Giai Điệu Tuổi Hồng',
      dateLabel: 'Kỷ niệm #02 · Văn nghệ 11B',
      caption: 'Khoảnh khắc đồng đều đầy cảm xúc của tập thể 11B trên sân khấu Giai Điệu Tuổi Hồng — bao ngày tập luyện cùng nhau cuối cùng cũng tỏa sáng.',
      orientation: 'landscape',
      palette: ['#3d1c72', '#dc7ed4', '#ffeedd'],
      photo: photos[1]
    },
    {
      id: 3,
      uniqueIndex: 2,
      title: 'Lễ Kỷ Niệm Ngày Nhà Giáo Việt Nam 20/11',
      dateLabel: 'Kỷ niệm #03 · Tri ân thầy cô',
      caption: 'Cả lớp 11B rạng rỡ cùng những món quà nhỏ gửi trao yêu thương trong ngày lễ 20/11 đáng nhớ dưới mái trường THPT Gia Lộc.',
      orientation: 'landscape',
      palette: ['#342270', '#ca88f2', '#ffeaf6'],
      photo: photos[2]
    },
    {
      id: 4,
      uniqueIndex: 3,
      title: 'Tập Thể Lớp 11B & Cô Giáo Trong Lớp Học',
      dateLabel: 'Kỷ niệm #04 · Mái ấm 11B',
      caption: 'Khung hình đầy ắp tiếng cười bên bảng xanh, bàn ghế thân quen cùng cô giáo tà áo dài đỏ dịu dàng giữa lòng lớp học.',
      orientation: 'landscape',
      palette: ['#4d1e6d', '#f582be', '#fff3ea'],
      photo: photos[3]
    },
    {
      id: 5,
      uniqueIndex: 4,
      title: 'Hội Nam Sinh 11B Với Món Quà Siêu Đáng Yêu',
      dateLabel: 'Kỷ niệm #05 · Những mảnh ghép hài hước',
      caption: 'Những chiếc "vòng cổ" snack đầy ắp đồ ăn vặt và tiếng cười giòn tan làm nên nét duyên cực riêng không thể trộn lẫn của lớp 11B.',
      orientation: 'landscape',
      palette: ['#351d70', '#dc84ec', '#fff5e0'],
      photo: photos[4]
    },
    {
      id: 6,
      uniqueIndex: 5,
      title: 'Cô Phùng Thị Kiều & 17 Bông Hoa Của 11B',
      dateLabel: 'Kỷ niệm #06 · Những đóa hoa 11B',
      caption: 'Bức ảnh kỷ niệm thật ấm áp của cô Phùng Thị Kiều và các cô gái lớp 11B bên những bó quà nhỏ xinh ngay tại bục giảng thân thương.',
      orientation: 'landscape',
      palette: ['#4f1c73', '#ff82c7', '#ffeff8'],
      photo: photos[5]
    },
    {
      id: 7,
      uniqueIndex: 6,
      title: 'Đoàn Xe Áo Đỏ 11B Trên Cung Đường Thanh Xuân',
      dateLabel: 'Kỷ niệm #07 · Đồng hành cùng nhau',
      caption: 'Sắc áo đồng phục đỏ rực nối đuôi nhau trên con đường tan trường — chỉ cần đi cùng nhau, đoạn đường nào cũng hóa kỷ niệm đẹp.',
      orientation: 'portrait',
      palette: ['#441a6d', '#f77eb4', '#ffe7f0'],
      photo: photos[6]
    },
    {
      id: 8,
      uniqueIndex: 7,
      title: 'Chuyến Xe Đẩy Kỷ Niệm Trước Cổng Trường',
      dateLabel: 'Kỷ niệm #08 · Khoảnh khắc siêu lầy',
      caption: 'Những trò đùa hồn nhiên hết nấc sau giờ học bên chiếc xe đẩy sân trường — tuổi học trò vui nhất là khi có đám bạn chịu quậy cùng nhau.',
      orientation: 'portrait',
      palette: ['#3c1d6b', '#ef7ec0', '#fff0e6'],
      photo: photos[7]
    },
    {
      id: 9,
      uniqueIndex: 8,
      title: 'Kỷ Niệm Happy Boy’s Day Trên Cầu Thang Đầy Nắng',
      dateLabel: 'Kỷ niệm #09 · Thanh xuân rực rỡ',
      caption: 'Tấm banner đầy ắp ảnh thuở nhỏ dễ thương cùng những hộp quà tự chuẩn bị cho các bạn nam trên bậc cầu thang ngập nắng.',
      orientation: 'landscape',
      palette: ['#381f74', '#d882eb', '#ffe9f6'],
      photo: photos[8]
    },
    {
      id: 10,
      uniqueIndex: 9,
      title: 'Kỷ Niệm 44 Năm Ngày Nhà Giáo Việt Nam 20/11',
      dateLabel: 'Kỷ niệm #10 · Bức ảnh tập thể 11B',
      caption: 'Cả tập thể 11B cùng quây quần dưới sân khấu lễ kỷ niệm 20/11 — lưu giữ một mùa thu áo đồng phục xanh thật đẹp bên nhau.',
      orientation: 'landscape',
      palette: ['#2e2273', '#b88cf5', '#ffeaf6'],
      photo: photos[9]
    },
    {
      id: 11,
      uniqueIndex: 10,
      title: 'Tiệc Trà Sữa & Xem Phim Ngay Trong Lớp Học',
      dateLabel: 'Kỷ niệm #11 · Giờ giải lao 11B',
      caption: 'Mỗi bàn một ly trà sữa mát lạnh, cùng nhau ăn bánh kẹo và xem phim trên màn hình lớp — những buổi liên hoan nhỏ mà vui hết ý.',
      orientation: 'portrait',
      palette: ['#481a69', '#f67cb8', '#fff2e8'],
      photo: photos[10]
    },
    {
      id: 12,
      uniqueIndex: 11,
      title: 'Khoảnh Khắc Học Nhóm Chân Thực Trong Giờ Học',
      dateLabel: 'Kỷ niệm #12 · Góc bàn học quen thuộc',
      caption: 'Chút chăm chú ghi bài, chút mệt nhoài gật gù bên khung cửa sổ lớp — những điều bình dị nhất hóa ra lại là thứ ta nhớ nhất mai sau.',
      orientation: 'square',
      palette: ['#3a1f6e', '#e380d4', '#fff0f6'],
      photo: photos[11]
    }
  ];

  // Sắp xếp vòng quỹ đạo xen kẽ đều (không lặp ảnh, mỗi ảnh xuất hiện đúng 1 lần)
  var goldenAngle = 2.399963229728653;

  GalaxyApp.MEMORIES = rawUniqueMemories.map(function (base, idx) {
    var shell = idx % 3; // 3 lớp khoảng cách: mỗi vòng có 4 ảnh khác nhau
    var slotInShell = Math.floor(idx / 3); // 0..3
    var semiMajor = 7.2 + shell * 2.6 + (slotInShell % 2) * 0.35;
    var semiMinor = semiMajor * (0.8 + (shell === 1 ? 0.08 : 0.03));

    var inclX = ((idx % 4) - 1.5) * 0.3 + (shell === 2 ? 0.14 : -0.08);
    var inclZ = ((idx % 3) - 1) * 0.28;
    // Phân bổ đều quanh 360 độ trong từng vòng cộng góc lệch theo shell
    var phase = ((slotInShell / 4) * Math.PI * 2 + shell * 0.78 + idx * 0.08 * goldenAngle) % (Math.PI * 2);
    var speed = (0.13 - shell * 0.018) * (idx % 2 === 0 ? 1 : 0.92);

    return {
      id: base.id,
      uniqueIndex: base.uniqueIndex,
      title: base.title,
      dateLabel: base.dateLabel,
      caption: base.caption,
      orientation: base.orientation,
      palette: base.palette,
      photo: base.photo,
      orbit: {
        a: semiMajor,
        b: semiMinor,
        inclX: inclX,
        inclZ: inclZ,
        phase: phase,
        speed: speed,
        yWaveAmp: 0.44 + shell * 0.16
      }
    };
  });

  GalaxyApp.UNIQUE_MEMORIES = GalaxyApp.MEMORIES;
})(window);
