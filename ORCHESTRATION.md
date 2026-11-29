# Orchestration — MA GIẤU — LẠC (0.1.0)

Sản phẩm hiện hành: **MA GIẤU — LẠC** (`vn.magiau.lac`), runtime độc lập trong `src/ma-giau-lac/`.

## Luồng triển khai theo mốc

1. **Mốc 1 — Vertical slice mở đầu:** contracts, state/save (`ma-giau-lac-save-v1`), menu/HUD tiếng Việt, cảnh xe máy hỏng cạnh cổng tre, bộ điều khiển FPS và đèn pin 3D vật lý trong `src/ma-giau-lac/`.
2. **Mốc 2 — Tuyến làng và cửa nhà 3D:** ba dấu mốc tuần tự (`well` → `communal-yard` → `pond`), nhà bỏ trống hai phòng với cửa xoay bản lề thật (`0°` / `18°` Q-peek / `90°`), va chạm và chắn tia nhìn/ánh sáng khớp hình học.
3. **Mốc 3 — Thực thể trốn tìm, miếu nhỏ và kết thúc:** AI di chuyển theo graph điểm ẩn nấp khi khuất tầm nhìn và ngoài frustum + `12°`, cảnh báo săn công bằng (`≥5 m`, `≥3 s`), giải tên tại bài vị ở miếu và mở cổng ra tỉnh lộ.
4. **Mốc 4 — Tích hợp, kiểm thử E2E và đóng gói Windows:** xác minh offline `file://` và xuất bộ cài vào `release/ma-giau-lac/0.1.0/`.
