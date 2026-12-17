# ThreeStick Education — Web học từ vựng tiếng Anh phong cách Minecraft

Ứng dụng web học từ vựng tiếng Anh kết hợp **Gamified Learning Dashboard** và thẩm mỹ **Minecraft Pixel Art**, chạy trực tiếp bằng **HTML / CSS / JS thuần** (không cần Node.js hay công cụ build) và lưu toàn bộ dữ liệu trên `LocalStorage`.

## 1. Tính năng chính

- **Trang chủ Gamified Dashboard:** Hồ sơ học viên & cấp độ XP, mục tiêu lượt học mỗi ngày, chuỗi ngày học liên tiếp (`Streak`), mascot Cú Học Giả pixel art, Hero Banner Bàn Phù Phép, biểu đồ hoạt động 14 ngày, thẻ ôn tập SRS hôm nay và thao tác nhanh.
- **Quản lý bộ từ vựng & thẻ (CRUD):** Tạo, sửa, xoá bộ thẻ theo màu sắc; tìm kiếm, lọc và sắp xếp bộ thẻ; quản lý từng thẻ theo trạng thái (`Mới`, `Đang học`, `Đã thuộc`).
- **Học Flashcard 3D & Lặp lại ngắt quãng (SRS):** Sách phép thuật lật 3D mượt mà, đánh giá 3 mức độ nhớ (`Chưa nhớ`, `Nhớ mang máng`, `Đã thuộc`) để tự động lên lịch ôn tập.
- **Phát âm tiếng Anh (Web Speech API):** Nghe phát âm từ vựng và câu ví dụ với giọng **Anh-Mỹ (US)** hoặc **Anh-Anh (UK)** và tuỳ chỉnh tốc độ đọc.
- **Chế độ Quiz trắc nghiệm 4 đáp án:** Đảo chiều **Anh → Việt** và **Việt → Anh**, chấm điểm tức thì, thưởng XP và tổng hợp các từ trả lời sai.
- **Thống kê & Thành tựu:** Theo dõi tiến độ chi tiết từng bộ thẻ, 9 huy hiệu thành tựu mở khoá theo dữ liệu thực và sao lưu / khôi phục dữ liệu JSON.
- **Nhập thẻ hàng loạt:** Dán trực tiếp danh sách văn bản (`|`, Tab, `;`, `,`) hoặc kéo thả file `.csv` (UTF-8).

## 2. Cách chạy dự án

Không cần cài đặt thư viện hay máy chủ phức tạp — chọn một trong hai cách:

1. **Mở trực tiếp:** Nháy đúp vào file `index.html` để mở bằng trình duyệt (Chrome, Edge, Firefox…).
2. **Dùng VS Code Live Server:** Mở thư mục `flashcard-app` trong VS Code → chuột phải vào `index.html` → chọn **Open with Live Server**.

## 3. Cấu trúc thư mục

```text
flashcard-app/
├── index.html                  # Khung ứng dụng chính & thanh điều hướng Minecraft
├── README.md                   # Tài liệu hướng dẫn
├── sample-import.csv           # File CSV mẫu (15 từ chủ đề Công nghệ & Lập trình)
├── assets/
│   └── logo.svg                # Logo pixel-art 3 cây gậy Minecraft
├── css/
│   └── styles.css              # Design system phong cách Minecraft (Cave Dark / Overworld Light)
└── js/
    ├── app.js                  # Hash Router, thông báo học tập, menu mobile & phím tắt
    ├── illustrations.js        # Logo 3 gậy, avatar, mascot cú mèo & bàn phù phép pixel art
    ├── store.js                # Quản lý state, LocalStorage, XP, thành tựu & sao lưu JSON
    ├── srs.js                  # Thuật toán lặp lại ngắt quãng (Spaced Repetition)
    ├── speech.js               # Phát âm tiếng Anh qua Web Speech API
    ├── mockData.js             # 4 bộ thẻ mẫu dựng sẵn
    ├── utils.js                # Tiện ích chung & bộ phân tích văn bản/CSV
    ├── components/
    │   ├── modal.js            # Hộp thoại & hộp xác nhận dùng chung
    │   └── forms.js            # Form bộ thẻ, form thẻ & nhập hàng loạt
    └── views/
        ├── dashboard.js        # Trang chủ Gamified Dashboard
        ├── deckList.js         # Danh sách bộ từ vựng (tìm kiếm, lọc, sắp xếp)
        ├── deckDetail.js       # Chi tiết bộ thẻ & danh sách thẻ
        ├── study.js            # Màn hình học Flashcard 3D
        ├── quiz.js             # Màn hình ôn tập trắc nghiệm 4 đáp án
        ├── stats.js            # Màn hình thống kê chi tiết
        ├── achievements.js     # Màn hình thành tựu & huy hiệu
        └── settings.js         # Cài đặt hồ sơ, âm thanh, giao diện & sao lưu
```

## 4. Bảng phím tắt

| Màn hình | Phím tắt | Chức năng |
|---|---|---|
| **Chi tiết bộ thẻ** | `/` | Tập trung vào ô tìm kiếm thẻ |
| | `N` | Mở hộp thoại thêm thẻ mới |
| **Học Flashcard** | `Space` / `↑` / `↓` | Lật thẻ |
| | `1` / `2` / `3` | Đánh giá: Chưa nhớ / Nhớ mang máng / Đã thuộc |
| | `←` / `→` | Chuyển thẻ trước / thẻ tiếp theo |
| | `S` | Nghe phát âm từ (hoặc câu ví dụ ở mặt sau) |
| | `Enter` | Học lại khi đã hoàn thành phiên học |
| **Quiz** | `1` – `4` | Chọn đáp án tương ứng |
| | `Enter` / `Space` / `→` | Sang câu hỏi tiếp theo (hoặc làm lại khi xong) |
| | `S` | Nghe phát âm từ vựng |
| **Chung** | `Esc` | Đóng hộp thoại / menu đang mở |

## 5. Định dạng dữ liệu nhập hàng loạt

Mỗi dòng tương ứng với một thẻ, thứ tự các cột:

```text
từ vựng | phiên âm | nghĩa | ví dụ | dịch ví dụ | loại từ
```

- **Bắt buộc:** `từ vựng` và `nghĩa`. Các cột còn lại là tuỳ chọn.
- **Dấu phân cách hỗ trợ:** `|` (gạch đứng), `Tab` (dán từ Excel/Google Sheets), `;` (chấm phẩy) hoặc `,` (phẩy).
- **File CSV:** Lưu ở định dạng **UTF-8**, có thể kèm dòng tiêu đề `word,ipa,meaning,example,example_vi,pos` (xem mẫu tại `sample-import.csv`). Với giá trị có chứa dấu phẩy `,`, hãy bọc trong dấu ngoặc kép `"..."`.
