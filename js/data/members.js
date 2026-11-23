/**
 * ============================================================================
 * DỮ LIỆU THÀNH VIÊN & LỜI CHÚC 8/3 - TẬP THỂ 11B
 * ============================================================================
 * Bao gồm:
 * - TEACHER: Cô Phùng Thị Kiều (vị trí trung tâm)
 * - STUDENTS: Đúng 17 bạn nữ lớp 11B, mỗi bạn 1 khung ảnh và 1 lời chúc riêng
 * - GENERAL_LETTER: Nội dung bức thư chung gửi 18 bông hoa ở Màn hình 4
 */
(function (global) {
  'use strict';

  var GalaxyApp = (global.GalaxyApp = global.GalaxyApp || {});
  var ASSETS = GalaxyApp.ASSETS;

  GalaxyApp.TEACHER = {
    id: 'co-phung-thi-kieu',
    role: 'teacher',
    name: 'Phùng Thị Kiều',
    displayName: 'Cô Phùng Thị Kiều',
    cardTitle: 'GỬI CÔ PHÙNG THỊ KIỀU',
    envelopeSubtitle: 'Cảm ơn cô, người đã luôn đồng hành cùng chúng em! ♡',
    photo: ASSETS.teacherPhoto,
    paragraphs: [
      'Nhân ngày Quốc tế Phụ nữ 8/3, chúng em xin gửi đến cô những lời chúc tốt đẹp và chân thành nhất.',
      'Cảm ơn cô vì đã luôn tận tâm trong từng bài giảng, kiên nhẫn đồng hành cùng chúng em trên hành trình học tập và trưởng thành. Không chỉ truyền đạt những kiến thức bổ ích, cô còn mang đến cho chúng em nhiều bài học ý nghĩa về sự cố gắng, trách nhiệm và cách đối xử với mọi người xung quanh.',
      'Có thể đôi lúc chúng em còn nghịch ngợm, chưa thật sự nghiêm túc hoặc khiến cô phải nhắc nhở nhiều lần, nhưng chúng em luôn trân trọng những điều cô đã dành cho tập thể 11B.',
      'Mong cô luôn mạnh khỏe, hạnh phúc, giữ mãi nụ cười và nhiệt huyết với nghề. Chúc cô có một ngày 8/3 thật nhiều niềm vui và luôn nhận được những điều tốt đẹp nhất.',
      'Cảm ơn cô vì đã là một phần đáng quý trong thanh xuân của chúng em!'
    ],
    highlightLastParagraph: true
  };

  /**
   * 17 bạn nữ lớp 11B sắp xếp theo đúng bố cục vòng cung 3D:
   * - Cụm trái hàng trên (3): L1, L2, L3
   * - Cụm trái hàng giữa (2): L4 (Nguyễn Thùy Trang), L5
   * - Vòng cung hàng dưới (7): B1, B2, B3 (Hoàng Thị Hương Trà), B4 (Vũ Thị Thùy Dung), B5, B6, B7
   * - Cụm phải hàng trên (3): R1, R2, R3 (Vũ Như Ngọc)
   * - Cụm phải hàng giữa (2): R4, R5
   */
  GalaxyApp.STUDENTS = [
    {
      id: 'do-pham-quynh-anh',
      slot: 'L1',
      name: 'Đỗ Phạm Quỳnh Anh',
      photo: ASSETS.studentPhotos['do-pham-quynh-anh'],
      paragraphs: [
        'Chúc Quỳnh Anh một ngày 8/3 ngập tràn tiếng cười, hoa tươi và thật nhiều niềm vui nhỏ xinh từ những người xung quanh!',
        'Ở lớp 11B, lúc nào thấy Quỳnh Anh cũng mang theo nguồn năng lượng ấm áp khiến không khí quanh bàn học trở nên nhẹ nhàng hơn hẳn. Mong rằng năm học này sẽ mang đến cho cậu thật nhiều điểm số như ý, những buổi tan trường rộn ràng tiếng nói cười và cả những ngày bình yên đúng như cậu mong đợi.'
      ]
    },
    {
      id: 'nguyen-ngoc-minh-anh',
      slot: 'L2',
      name: 'Nguyễn Ngọc Minh Anh',
      photo: ASSETS.studentPhotos['nguyen-ngoc-minh-anh'],
      paragraphs: [
        'Happy Women’s Day 8/3 tới Minh Anh nhé! Chúc cô bạn luôn giữ được vẻ rạng rỡ, tự tin và tinh thần tích cực dù bài tập có dày đặc đến đâu.',
        'Cảm ơn Minh Anh vì đã góp vào 11B thật nhiều khoảnh khắc vui vẻ, tự nhiên và đáng nhớ. Mong mọi dự định sắp tới của cậu đều trôi chảy nhẹ nhàng, lúc nào cũng có bạn bè đồng hành và nụ cười luôn nở trên môi.'
      ]
    },
    {
      id: 'nguyen-phuong-anh',
      slot: 'L3',
      name: 'Nguyễn Phương Anh',
      photo: ASSETS.studentPhotos['nguyen-phuong-anh'],
      paragraphs: [
        'Gửi Phương Anh những lời chúc ngọt ngào nhất nhân ngày 8/3! Chúc cậu luôn tươi tắn, may mắn và gặp toàn những điều dễ thương trong cuộc sống.',
        'Thanh xuân lớp 11B thật vui khi có những giờ ra chơi ríu rít chuyện trò cùng cậu. Chúc Phương Anh học tập thật tốt, giữ sức khỏe thật ổn định để cùng tập thể 11B lưu thêm hàng tá kỷ niệm đẹp nữa nhé!'
      ]
    },
    {
      id: 'nguyen-thuy-trang',
      slot: 'L4',
      name: 'Nguyễn Thùy Trang',
      photo: ASSETS.studentPhotos['nguyen-thuy-trang'],
      paragraphs: [
        'Chúc Thùy Trang một ngày 8/3 thật dịu dàng, hạnh phúc và trọn vẹn niềm vui bên thầy cô, gia đình cùng hội bạn 11B!',
        'Cảm ơn Trang vì sự chân thành và tinh tế trong từng điều nhỏ nhặt mỗi ngày ở lớp. Chúc cậu luôn vững bước theo đuổi những điều mình yêu thích, gặp nhiều thuận lợi trong học tập và luôn giữ được ánh sáng riêng thật đẹp của mình.'
      ]
    },
    {
      id: 'nguyen-thi-my-duyen',
      slot: 'L5',
      name: 'Nguyễn Thị Mỹ Duyên',
      photo: ASSETS.studentPhotos['nguyen-thi-my-duyen'],
      paragraphs: [
        'Chúc Mỹ Duyên ngày Quốc tế Phụ nữ 8/3 thật nhiều hoa, thật nhiều lời chúc ấm lòng và một tâm trạng thật phơi phới!',
        'Mong cậu luôn giữ mãi sự duyên dáng, hiền hòa và tinh thần lạc quan đáng quý ấy. Dù có bận rộn với bài vở hay những kỳ thi phía trước, đừng quên dành thời gian yêu thương bản thân và cười thật tươi mỗi ngày cùng 11B nhé!'
      ]
    },
    {
      id: 'ha-thi-hong',
      slot: 'B1',
      name: 'Hà Thị Hồng',
      photo: ASSETS.studentPhotos['ha-thi-hong'],
      paragraphs: [
        'Chúc Hà Thị Hồng có một ngày 8/3 thật đặc biệt, rạng rỡ như một đóa hoa hồng nở đúng mùa nắng đẹp!',
        'Cảm ơn Hồng vì luôn nhiệt tình, hòa đồng và mang đến cho lớp 11B cảm giác gần gũi, dễ mến. Chúc cậu ngày càng tự tin hơn nữa, bứt phá hết mình trong những mục tiêu riêng và luôn bình an, vui vẻ trong suốt chặng đường cấp ba.'
      ]
    },
    {
      id: 'dinh-thi-thu-hue',
      slot: 'B2',
      name: 'Đinh Thị Thu Huệ',
      photo: ASSETS.studentPhotos['dinh-thi-thu-hue'],
      paragraphs: [
        'Nhân ngày 8/3, gửi tới Thu Huệ thật nhiều năng lượng tích cực, niềm vui bất ngờ và những bông hoa xinh xắn nhất!',
        'Những giờ học căng thẳng của 11B dường như dễ thở hơn rất nhiều nhờ những câu chuyện vui và sự thân thiện của cậu. Mong rằng mỗi ngày đến trường với Thu Huệ đều là một ngày đáng nhớ, tràn đầy tiếng cười và những điều tốt lành.'
      ]
    },
    {
      id: 'hoang-thi-huong-tra',
      slot: 'B3',
      name: 'Hoàng Thị Hương Trà',
      photo: ASSETS.studentPhotos['hoang-thi-huong-tra'],
      paragraphs: [
        'Chúc Hương Trà một ngày 8/3 thật ngọt ngào, bình yên và lúc nào cũng giữ được nét nhẹ nhàng, đáng yêu như chính tên gọi của cậu!',
        'Cảm ơn Hương Trà đã luôn là một mảnh ghép ấm áp của 11B, luôn sẵn sàng sẻ chia và lắng nghe mọi người. Chúc cậu luôn khỏe mạnh, học giỏi, giữ trọn niềm đam mê và gặp thật nhiều may mắn trong mọi kỳ thi sắp tới.'
      ]
    },
    {
      id: 'vu-thi-thuy-dung',
      slot: 'B4',
      name: 'Vũ Thị Thùy Dung',
      photo: ASSETS.studentPhotos['vu-thi-thuy-dung'],
      paragraphs: [
        'Happy 8/3 Thùy Dung! Chúc cô bạn luôn giữ được sự tươi tắn, hoạt bát và tràn đầy sức sống trong từng ngày thanh xuân ở 11B.',
        'Mong mọi áp lực bài vở sẽ hóa nhẹ tênh trước sự chăm chỉ và nụ cười rạng rỡ của cậu. Chúc Thùy Dung một ngày lễ thật nhiều quà, thật nhiều tiếng cười và luôn có thật nhiều khoảnh khắc đẹp đẽ bên đại gia đình 11B nhé!'
      ]
    },
    {
      id: 'doan-phuong-thao',
      slot: 'B5',
      name: 'Đoàn Phương Thảo',
      photo: ASSETS.studentPhotos['doan-phuong-thao'],
      paragraphs: [
        'Gửi Đoàn Phương Thảo những lời chúc 8/3 chân thành nhất: chúc cậu luôn vui vẻ, xinh xắn và tự tin tỏa sáng theo cách riêng của mình!',
        'Ở bên Phương Thảo lúc nào cũng thấy sự nhiệt huyết và tinh thần tích cực lan tỏa rất tự nhiên. Chúc cậu gặt hái thật nhiều thành tích ấn tượng trong năm lớp 11 và luôn giữ được trái tim ấm áp, yêu đời như hiện tại.'
      ]
    },
    {
      id: 'hoang-phuong-thao',
      slot: 'B6',
      name: 'Hoàng Phương Thảo',
      photo: ASSETS.studentPhotos['hoang-phuong-thao'],
      paragraphs: [
        'Chúc Hoàng Phương Thảo ngày 8/3 tràn đầy hạnh phúc, nhận được thật nhiều sự quan tâm và những niềm vui nho nhỏ đáng yêu!',
        'Cảm ơn cậu vì đã luôn đồng hành cùng tập thể 11B qua biết bao tiết học, hoạt động phong trào và những buổi tụ tập rộn rã. Mong cậu luôn bình an, giữ mãi sự vui tươi và vững vàng tiến về phía trước cùng những ước mơ của mình.'
      ]
    },
    {
      id: 'do-anh-thu',
      slot: 'B7',
      name: 'Đỗ Anh Thư',
      photo: ASSETS.studentPhotos['do-anh-thu'],
      paragraphs: [
        'Chúc Anh Thư một ngày Quốc tế Phụ nữ 8/3 thật lung linh, ngọt ngào và luôn giữ được phong thái tự tin, bản lĩnh!',
        'Những tiếng cười giòn tan và sự thân thiện của cậu luôn là điểm nhấn khiến lớp học 11B thêm phần sống động. Chúc Anh Thư luôn mạnh khỏe, học tập suôn sẻ, làm chủ mọi môn học khó nhằn và có thật nhiều kỷ niệm không quên năm cấp ba.'
      ]
    },
    {
      id: 'khuc-thu-huong',
      slot: 'R1',
      name: 'Khúc Thu Hương',
      photo: ASSETS.studentPhotos['khuc-thu-huong'],
      paragraphs: [
        'Nhân dịp 8/3, chúc Thu Hương luôn rạng rỡ như ánh nắng mai, lúc nào cũng gặp những chuyện vui và được mọi người yêu mến!',
        'Cảm ơn cậu vì đã luôn mang tới 11B sự chân thành, dí dỏm và nguồn năng lượng rất dễ chịu. Chúc Thu Hương mỗi ngày trôi qua đều tràn đầy hứng khởi, luôn tự tin thể hiện cá tính riêng và đạt được tất cả những mục tiêu cậu đặt ra.'
      ]
    },
    {
      id: 'tang-thi-ngoc-minh',
      slot: 'R2',
      name: 'Tăng Thị Ngọc Minh',
      photo: ASSETS.studentPhotos['tang-thi-ngoc-minh'],
      paragraphs: [
        'Chúc Ngọc Minh ngày 8/3 thật nhiều hoa đẹp, những lời chúc tốt lành và một trái tim luôn rộn ràng niềm vui!',
        'Cảm ơn Ngọc Minh đã góp thêm cho 11B thật nhiều tiếng cười và những khoảnh khắc gắn kết đáng trân trọng. Mong rằng cậu sẽ luôn giữ được sự lạc quan, tinh thần cầu tiến và mãi là cô gái vui vẻ, đáng yêu trong ký ức thanh xuân của cả lớp.'
      ]
    },
    {
      id: 'vu-nhu-ngoc',
      slot: 'R3',
      name: 'Vũ Như Ngọc',
      photo: ASSETS.studentPhotos['vu-nhu-ngoc'],
      paragraphs: [
        'Chào mừng Ngọc đến với đại gia đình 11B! Mỗi người đều có một cách riêng để tạo nên những dấu ấn đẹp trong tập thể. Mong rằng Ngọc sẽ luôn tự tin, cởi mở, thoải mái chia sẻ những suy nghĩ của mình và mạnh dạn tham gia vào những hoạt động chung của lớp. Đừng ngại bắt đầu những cuộc trò chuyện mới hay tạo thêm những kỷ niệm cùng mọi người nhé!',
        'Hy vọng rằng theo thời gian, 11B sẽ trở thành một nơi thật thân thuộc, nơi Ngọc luôn cảm thấy được chào đón, được lắng nghe và có những người bạn đồng hành đáng quý. Chúc Ngọc có một ngày 8/3 thật vui vẻ, luôn giữ nụ cười trên môi và có thật nhiều điều tuyệt vời đang chờ phía trước!'
      ]
    },
    {
      id: 'nguyen-trang-nhung',
      slot: 'R4',
      name: 'Nguyễn Trang Nhung',
      photo: ASSETS.studentPhotos['nguyen-trang-nhung'],
      paragraphs: [
        'Chúc Trang Nhung một ngày 8/3 thật ấm áp, dịu dàng và tràn ngập những điều bất ngờ dễ thương!',
        'Sự chu đáo và tinh thần trách nhiệm của cậu luôn khiến cả lớp cảm thấy yên tâm trong mỗi hoạt động chung. Mong cậu luôn giữ được sức khỏe dồi dào, tâm hồn thư thái để vừa học tốt lại vừa tận hưởng trọn vẹn từng ngày tươi đẹp cùng 11B.'
      ]
    },
    {
      id: 'truong-thi-quyen',
      slot: 'R5',
      name: 'Trương Thị Quyên',
      photo: ASSETS.studentPhotos['truong-thi-quyen'],
      paragraphs: [
        'Happy Women’s Day 8/3 tới Trương Thị Quyên! Chúc cậu luôn vui tươi, may mắn và giữ mãi nụ cười ấm áp của mình!',
        'Cảm ơn Quyên vì đã luôn hòa đồng, nhiệt tình và cùng mọi người viết nên thật nhiều kỷ niệm đáng nhớ dưới mái trường này. Chúc cậu luôn tràn đầy năng lượng tích cực, tự tin theo đuổi những điều mình thích và gặt hái thật nhiều niềm vui.'
      ]
    }
  ];

  GalaxyApp.GENERAL_LETTER = {
    title: 'GỬI 18 BÔNG HOA CỦA 11B ♡',
    subtitle: 'Cảm ơn vì đã cùng nhau tạo nên những kỷ niệm tuyệt đẹp!',
    paragraphs: [
      'Nhân ngày Quốc tế Phụ nữ 8/3, xin gửi những lời chúc tốt đẹp nhất đến cô Phùng Thị Kiều và 17 cô gái tuyệt vời của tập thể 11B.',
      'Cảm ơn cô vì đã luôn tận tâm, đồng hành và truyền đạt cho chúng em không chỉ kiến thức mà còn cả những bài học quý giá trong cuộc sống. Cảm ơn 17 cô gái vì đã góp thêm những sắc màu riêng, những tiếng cười và những khoảnh khắc đáng nhớ để tạo nên một tập thể 11B thật đặc biệt.',
      'Mong rằng mỗi người sẽ luôn tự tin theo đuổi ước mơ, giữ được sự nhiệt huyết, lòng tốt và nụ cười của mình. Dù mỗi người có một cá tính, một con đường và những dự định khác nhau, hy vọng chúng ta vẫn luôn trân trọng những khoảnh khắc được học tập, vui đùa và trưởng thành bên nhau.',
      'Chúc cô luôn mạnh khỏe, hạnh phúc và thành công. Chúc 17 cô gái luôn vui vẻ, bình an và gặp thật nhiều điều may mắn. Mong rằng mỗi người sẽ luôn có đủ dũng khí để theo đuổi điều mình yêu thích và đủ niềm tin để vượt qua những thử thách phía trước.'
    ],
    highlightedParagraph:
      'Cảm ơn vì đã cùng nhau tạo nên một phần thanh xuân mang tên 11B. Mong rằng sau này, khi nhìn lại, chúng ta vẫn có thể mỉm cười vì đã từng có một tập thể tuyệt vời như thế!',
    closingLine1: 'HAPPY WOMEN’S DAY – 8/3',
    closingLine2: 'WITH LOVE, 11B! ♡'
  };
})(window);
