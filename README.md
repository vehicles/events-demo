# Events Demo

Web app demo sự kiện, clone từ F30N. Khác bản gốc:

- **Logo, địa chỉ, liên hệ là dữ liệu demo** (`assets/logo-demo.png`, chân trang trong `index.html`).
- **BTC đổi được màu giao diện**: đăng nhập BTC → Công cụ BTC → *Màu giao diện*. Chọn bảng màu có sẵn
  hoặc 3 màu riêng (chủ đạo, nút chính, màu nhấn), xem thử trên máy mình, bấm **Lưu** để áp cho mọi người.
  Màu lưu ở Firebase `config/theme`.

## Cách đổi màu hoạt động

- `tools/themeize.js` gắn biến CSS cho mọi mã màu thuộc 3 họ (teal, cam, vàng):
  `#00979C` → `var(--th-00979c,#00979C)`. Chưa chọn màu thì giao diện y như gốc.
- `theme.js` tính màu mới cho từng biến theo màu BTC chọn, giữ độ sáng tương đối của từng sắc độ.
- Sau khi thêm màu mới vào HTML/CSS/JS, chạy `node tools/build-css.mjs` (tự gọi `themeize.js`).

## Firebase

`APP_ENV = 'demo'` trong `app-fixed.js`. Điền cấu hình project Firebase demo vào khối `demo` của `FIREBASE_CONFIGS`,
rồi dán `database.rules.delegates.json` vào Rules. Xem thêm `docs/TACH-BAN-DEMO.md`.
