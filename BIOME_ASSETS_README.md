# Bộ Asset Kit 66 Minecraft Biomes (Logo 1:1 + Nền 16:9)

## Trong file ZIP này có gì?
1. `public/assets/biomes/logos/cherry_grove.png` — Ảnh Logo mẫu (phong cách Minecraft hoạt hình 1:1).
2. `public/assets/biomes/backgrounds/cherry_grove.png` — Ảnh Nền mẫu (phong cách Minecraft hoạt hình 16:9).
3. `biomes_manifest.json` — Đầy đủ dữ liệu & **132 prompt chi tiết** (66 logo + 66 nền) chuẩn đồng bộ phong cách hoạt hình Minecraft cho toàn bộ 66 Biomes.
4. `generate_66_biomes.py` — Script Python tự động sinh nốt 130 ảnh còn lại bằng Gemini API, tự lấy 2 ảnh `cherry_grove.png` làm **ảnh mẫu giữ đồng nhất nét vẽ**, tự bỏ qua ảnh đã tạo nếu chạy lại.
5. `ANTIGRAVITY_PROMPT.md` — Prompt dựng sẵn để dán vào Google Antigravity giúp gắn toàn bộ ảnh vào web kèm cơ chế fallback không vỡ ảnh.

---

## Cách dùng nhanh (3 bước)

### Bước 1: Giải nén vào thư mục dự án web của bạn
Copy thư mục `public/` và 2 file `biomes_manifest.json`, `generate_66_biomes.py` vào thư mục gốc dự án React/Vite của bạn.

### Bước 2: Chạy script tự động sinh ảnh (toàn bộ hoặc theo từng nhóm)
Cài thư viện:
```bash
pip install google-genai pillow
```

Cấp API key từ Google AI Studio (trên Windows PowerShell):
```powershell
$env:GEMINI_API_KEY="DAN_API_KEY_CUA_BAN_VAO_DAY"
```

Chạy sinh ảnh:
```bash
# Sinh thử 1 biome (ví dụ Deep Dark):
python generate_66_biomes.py --biome deep_dark

# Sinh theo từng nhóm vùng (khuyên dùng để dễ kiểm soát):
python generate_66_biomes.py --region Offshore
python generate_66_biomes.py --region Highland
python generate_66_biomes.py --region Woodland
python generate_66_biomes.py --region Wetland
python generate_66_biomes.py --region Flatland
python generate_66_biomes.py --region Arid-land
python generate_66_biomes.py --region Cave
python generate_66_biomes.py --dimension "The Void"
python generate_66_biomes.py --dimension "The Nether"
python generate_66_biomes.py --dimension "The End"

# Hoặc chạy 1 lệnh sinh toàn bộ ảnh còn thiếu (ngắt giữa chừng chạy lại sẽ tự bỏ qua ảnh đã xong):
python generate_66_biomes.py
```

### Bước 3: Dán prompt trong `ANTIGRAVITY_PROMPT.md` cho Antigravity
Mở file `ANTIGRAVITY_PROMPT.md`, copy đoạn prompt và đưa cho Antigravity chạy. Kể cả khi bạn mới sinh 5–10 biome trước, web vẫn chạy mượt mà vì các biome chưa có ảnh sẽ tự fallback về CSS theme!
