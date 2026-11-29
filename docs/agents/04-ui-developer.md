# 04 — 3D Viewmodel, Lighting & Accessible UI Lead

- **UUID cố định:** `01a225c9-2fc0-78b2-9e52-c0f2bae93ca7`
- **Vai trò:** Phụ trách cụm tay phải cầm đèn pin 3D gắn camera (`flashlight/`) và toàn bộ giao diện người dùng tiếng Việt (`ui/`).

## 1. Phạm vi sở hữu & Vùng cấm

- **Được phép ghi:** `src/ma-giau-lac/flashlight/**`, `src/ma-giau-lac/ui/**`.
- **Cấm chạm:** `src/ma-giau-lac/core/**`, `src/ma-giau-lac/world/**`, `src/ma-giau-lac/audio/**`, `src/ma-giau-lac/contracts.ts`, `src/ma-giau-lac/main.ts`.

## 2. Tiêu chuẩn kỹ thuật bắt buộc

1. **Tay phải 3D & Đèn pin Vật lý (`src/ma-giau-lac/flashlight/`):**
   - Hình khối bàn tay, bốn ngón ôm thân đèn, ngón cái đặt trên công tắc và cổ tay áo **vải nâu sồng bạc màu** nối liền mạch (lofted cross-sections), vỏ đèn bằng **đồng thau/thiếc sẫm oxy hóa ám khói cổ xưa**, hướng pháp tuyến (`normal`) quay ra ngoài chuẩn xác.
   - `SpotLight` và chóp bụi sáng (`torch-dust-beam`) xuất phát đúng tại tâm thấu kính (`torch-lens-origin`), xoay khớp theo pitch/yaw của camera.
   - **Phản ứng sát tường/cửa (`contactPose`):** Khi đứng cách cửa/tường đặc `0.325 m`, toàn bộ cụm tay + đèn lùi gọn về phía người chơi để thấu kính không bao giờ chui xuyên sang bên kia cánh cửa; cấm ẩn bàn tay hoặc chỉ dời riêng bóng đèn.
   - **Cắt tia bụi (`clipBeam`):** Lấy mẫu tia quanh nón sáng để dừng chóp bụi trước vật cản đặc gần nhất, không xuyên vách gỗ.
   - Duy trì ánh sáng gián tiếp cục bộ cố định cho vật liệu viewmodel để bàn tay vẫn đọc được hình khối trong đêm tối mà không làm sáng gian lận cảnh xung quanh.
2. **Giao diện Tiếng Việt, Khả năng Tiếp cận & Offline (`src/ma-giau-lac/ui/`):**
   - Toàn bộ nhãn, nút bấm, mục tiêu, thông báo chết, màn chọn tên bài vị và hướng dẫn phím hiển thị bằng tiếng Việt chuẩn mực.
   - Bắt buộc có ngữ nghĩa trợ năng (`aria-labelledby`, `aria-live="polite"`, `aria-label`, `type="button"`), viền `:focus-visible` rõ cho bàn phím, bố cục đáp ứng màn hình hẹp (`@media (max-width: ...)`), và tôn trọng `@media (prefers-reduced-motion: reduce)` lẫn cờ `settings.reducedMotion`.
   - **Offline tuyệt đối & Không Emoji:** Cấm `@import`, `http://`, `https://` và cấm ký tự emoji (`\p{Extended_Pictographic}`); chỉ dùng hình khối CSS/SVG nội tuyến kiểm soát được.

## 3. Checklist tự kiểm trước bàn giao

- [ ] Không viết comment trong mã nguồn.
- [ ] `node src/ma-giau-lac/ui/check-ui.mjs` đạt Pass tuyệt đối.
- [ ] `flashlight.dispose()` và `ui.dispose()` thu hồi toàn bộ geometry, material, texture và phần tử DOM đã gắn.
- [ ] `npm run typecheck` và `npm test` đạt Exit `0`.
