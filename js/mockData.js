/* ==========================================================================
   mockData.js — 2 bộ thẻ mẫu để trải nghiệm ngay
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  FC.mockData = {
    decks: [
      {
        name: 'Giao tiếp cơ bản',
        description: 'Từ vựng thông dụng cho các cuộc hội thoại hằng ngày.',
        color: '#5b5bf0',
        cards: [
          { word: 'appreciate', ipa: '/əˈpriːʃieɪt/', pos: 'v', meaning: 'cảm kích, trân trọng', example: 'I really appreciate your help.', exampleVi: 'Tôi thực sự cảm kích sự giúp đỡ của bạn.' },
          { word: 'convenient', ipa: '/kənˈviːniənt/', pos: 'adj', meaning: 'thuận tiện', example: 'Is tomorrow morning convenient for you?', exampleVi: 'Sáng mai có thuận tiện cho bạn không?' },
          { word: 'recommend', ipa: '/ˌrekəˈmend/', pos: 'v', meaning: 'giới thiệu, gợi ý', example: 'Can you recommend a good restaurant nearby?', exampleVi: 'Bạn có thể gợi ý một nhà hàng ngon gần đây không?' },
          { word: 'familiar', ipa: '/fəˈmɪliər/', pos: 'adj', meaning: 'quen thuộc', example: 'Your face looks familiar.', exampleVi: 'Trông bạn quen quen.' },
          { word: 'apologize', ipa: '/əˈpɑːlədʒaɪz/', pos: 'v', meaning: 'xin lỗi', example: 'I apologize for being late.', exampleVi: 'Tôi xin lỗi vì đã đến muộn.' },
          { word: 'neighborhood', ipa: '/ˈneɪbərhʊd/', pos: 'n', meaning: 'khu phố, khu vực lân cận', example: 'I grew up in this neighborhood.', exampleVi: 'Tôi lớn lên ở khu phố này.' },
          { word: 'schedule', ipa: '/ˈskedʒuːl/', pos: 'n', meaning: 'lịch trình', example: 'My schedule is quite busy this week.', exampleVi: 'Lịch trình của tôi khá bận trong tuần này.' },
          { word: 'delicious', ipa: '/dɪˈlɪʃəs/', pos: 'adj', meaning: 'ngon', example: 'This soup is absolutely delicious!', exampleVi: 'Món súp này ngon tuyệt!' },
          { word: 'borrow', ipa: '/ˈbɑːroʊ/', pos: 'v', meaning: 'mượn', example: 'Can I borrow your pen for a moment?', exampleVi: 'Tôi có thể mượn bút của bạn một chút không?' },
          { word: 'direction', ipa: '/dəˈrekʃn/', pos: 'n', meaning: 'phương hướng, sự chỉ đường', example: 'Could you give me directions to the station?', exampleVi: 'Bạn có thể chỉ đường cho tôi đến nhà ga không?' },
        ],
      },
      {
        name: 'Tiếng Anh công sở',
        description: 'Từ vựng thiết yếu cho môi trường làm việc chuyên nghiệp.',
        color: '#10b981',
        cards: [
          { word: 'deadline', ipa: '/ˈdedlaɪn/', pos: 'n', meaning: 'hạn chót', example: 'We must meet the deadline on Friday.', exampleVi: 'Chúng ta phải kịp hạn chót vào thứ Sáu.' },
          { word: 'colleague', ipa: '/ˈkɑːliːɡ/', pos: 'n', meaning: 'đồng nghiệp', example: 'She is my colleague from the marketing team.', exampleVi: 'Cô ấy là đồng nghiệp của tôi ở nhóm marketing.' },
          { word: 'negotiate', ipa: '/nɪˈɡoʊʃieɪt/', pos: 'v', meaning: 'đàm phán, thương lượng', example: 'We need to negotiate a better price.', exampleVi: 'Chúng ta cần đàm phán một mức giá tốt hơn.' },
          { word: 'agenda', ipa: '/əˈdʒendə/', pos: 'n', meaning: 'chương trình nghị sự', example: "What's on the agenda for today's meeting?", exampleVi: 'Cuộc họp hôm nay có những nội dung gì?' },
          { word: 'efficient', ipa: '/ɪˈfɪʃnt/', pos: 'adj', meaning: 'hiệu quả, năng suất', example: 'This new system is much more efficient.', exampleVi: 'Hệ thống mới này hiệu quả hơn nhiều.' },
          { word: 'postpone', ipa: '/poʊstˈpoʊn/', pos: 'v', meaning: 'trì hoãn, dời lại', example: 'The meeting has been postponed until next week.', exampleVi: 'Cuộc họp đã được dời sang tuần sau.' },
          { word: 'responsibility', ipa: '/rɪˌspɑːnsəˈbɪləti/', pos: 'n', meaning: 'trách nhiệm', example: 'It is my responsibility to manage the budget.', exampleVi: 'Quản lý ngân sách là trách nhiệm của tôi.' },
          { word: 'promotion', ipa: '/prəˈmoʊʃn/', pos: 'n', meaning: 'sự thăng chức', example: 'He got a promotion after two years.', exampleVi: 'Anh ấy được thăng chức sau hai năm.' },
          { word: 'collaborate', ipa: '/kəˈlæbəreɪt/', pos: 'v', meaning: 'hợp tác, cộng tác', example: 'Our teams collaborate closely on this project.', exampleVi: 'Các nhóm của chúng tôi hợp tác chặt chẽ trong dự án này.' },
          { word: 'feedback', ipa: '/ˈfiːdbæk/', pos: 'n', meaning: 'phản hồi, góp ý', example: 'Thank you for your helpful feedback.', exampleVi: 'Cảm ơn bạn vì những góp ý hữu ích.' },
        ],
      },
      {
        name: 'IELTS Academic',
        description: 'Từ vựng học thuật thiết yếu thường gặp trong bài thi IELTS.',
        color: '#8b5cf6',
        cards: [
          { word: 'ubiquitous', ipa: '/juːˈbɪkwɪtəs/', pos: 'adj', meaning: 'phổ biến khắp nơi, có mặt mọi nơi', example: 'Smartphones have become ubiquitous in modern society.', exampleVi: 'Điện thoại thông minh đã trở nên phổ biến khắp nơi trong xã hội hiện đại.' },
          { word: 'mitigate', ipa: '/ˈmɪtɪɡeɪt/', pos: 'v', meaning: 'làm dịu, giảm nhẹ', example: 'Governments must act to mitigate the effects of climate change.', exampleVi: 'Chính phủ phải hành động để giảm nhẹ tác động của biến đổi khí hậu.' },
          { word: 'exacerbate', ipa: '/ɪɡˈzæsərbeɪt/', pos: 'v', meaning: 'làm trầm trọng thêm', example: 'Heavy traffic can exacerbate air pollution in big cities.', exampleVi: 'Giao thông đông đúc có thể làm trầm trọng thêm ô nhiễm không khí ở các thành phố lớn.' },
          { word: 'phenomenon', ipa: '/fəˈnɑːmɪnən/', pos: 'n', meaning: 'hiện tượng', example: 'Urbanization is a global phenomenon in this century.', exampleVi: 'Đô thị hóa là một hiện tượng toàn cầu trong thế kỷ này.' },
          { word: 'sustainable', ipa: '/səˈsteɪnəbl/', pos: 'adj', meaning: 'bền vững', example: 'We need sustainable energy sources for the future.', exampleVi: 'Chúng ta cần các nguồn năng lượng bền vững cho tương lai.' },
          { word: 'significant', ipa: '/sɪɡˈnɪfɪkənt/', pos: 'adj', meaning: 'đáng kể, quan trọng', example: 'There was a significant increase in online sales last year.', exampleVi: 'Năm ngoái có một sự gia tăng đáng kể về doanh số trực tuyến.' },
          { word: 'discrepancy', ipa: '/dɪˈskrepənsi/', pos: 'n', meaning: 'sự khác biệt, sự chênh lệch', example: 'There is a discrepancy between the two survey results.', exampleVi: 'Có sự chênh lệch giữa hai kết quả khảo sát.' },
          { word: 'predominantly', ipa: '/prɪˈdɑːmɪnəntli/', pos: 'adv', meaning: 'chủ yếu, phần lớn', example: 'The workforce in this region is predominantly young.', exampleVi: 'Lực lượng lao động ở khu vực này chủ yếu là người trẻ.' },
          { word: 'fluctuate', ipa: '/ˈflʌktʃueɪt/', pos: 'v', meaning: 'dao động, biến động', example: 'Fuel prices tend to fluctuate throughout the year.', exampleVi: 'Giá nhiên liệu có xu hướng biến động suốt cả năm.' },
          { word: 'in the long run', ipa: '/ɪn ðə lɔːŋ rʌn/', pos: 'phr', meaning: 'về lâu dài', example: 'Investing in education pays off in the long run.', exampleVi: 'Đầu tư vào giáo dục sẽ mang lại lợi ích về lâu dài.' },
        ],
      },
      {
        name: 'Tiếng Anh du lịch',
        description: 'Từ vựng và cụm từ hữu ích khi đi sân bay, khách sạn và tham quan.',
        color: '#0ea5e9',
        cards: [
          { word: 'itinerary', ipa: '/aɪˈtɪnəreri/', pos: 'n', meaning: 'lịch trình chuyến đi', example: 'Let me check our itinerary for tomorrow.', exampleVi: 'Để tôi kiểm tra lịch trình chuyến đi ngày mai của chúng ta.' },
          { word: 'boarding pass', ipa: '/ˈbɔːrdɪŋ pæs/', pos: 'n', meaning: 'thẻ lên máy bay', example: 'Please have your passport and boarding pass ready.', exampleVi: 'Vui lòng chuẩn bị sẵn hộ chiếu và thẻ lên máy bay.' },
          { word: 'accommodation', ipa: '/əˌkɑːməˈdeɪʃn/', pos: 'n', meaning: 'chỗ ở, nơi lưu trú', example: 'We booked our accommodation near the beach.', exampleVi: 'Chúng tôi đã đặt chỗ ở gần bãi biển.' },
          { word: 'departure', ipa: '/dɪˈpɑːrtʃər/', pos: 'n', meaning: 'sự khởi hành', example: 'Our departure time is six in the morning.', exampleVi: 'Giờ khởi hành của chúng tôi là sáu giờ sáng.' },
          { word: 'reservation', ipa: '/ˌrezərˈveɪʃn/', pos: 'n', meaning: 'sự đặt chỗ trước', example: 'I have a reservation under the name Minh.', exampleVi: 'Tôi có đặt chỗ trước dưới tên Minh.' },
          { word: 'customs', ipa: '/ˈkʌstəmz/', pos: 'n', meaning: 'hải quan', example: 'It took twenty minutes to go through customs.', exampleVi: 'Mất hai mươi phút để làm thủ tục qua hải quan.' },
          { word: 'landmark', ipa: '/ˈlændmɑːrk/', pos: 'n', meaning: 'địa danh nổi tiếng', example: 'The Eiffel Tower is a famous landmark in Paris.', exampleVi: 'Tháp Eiffel là một địa danh nổi tiếng ở Paris.' },
          { word: 'currency', ipa: '/ˈkɜːrənsi/', pos: 'n', meaning: 'tiền tệ', example: 'Where can I exchange foreign currency here?', exampleVi: 'Tôi có thể đổi ngoại tệ ở đâu tại đây?' },
          { word: 'scenic', ipa: '/ˈsiːnɪk/', pos: 'adj', meaning: 'có cảnh đẹp, nên thơ', example: 'We took the scenic route along the coast.', exampleVi: 'Chúng tôi đã đi tuyến đường có cảnh đẹp dọc bờ biển.' },
          { word: 'check in', ipa: '/tʃek ɪn/', pos: 'phr', meaning: 'làm thủ tục nhận phòng / lên máy bay', example: 'You can check in at the hotel after two o’clock.', exampleVi: 'Bạn có thể làm thủ tục nhận phòng khách sạn sau hai giờ.' },
        ],
      },
    ],
  };
})(window.FC);
