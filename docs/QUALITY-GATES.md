# Cổng Chất lượng & Quy trình Nghiệm thu — MA GIẤU — LẠC

Mọi tính năng của **MA GIẤU — LẠC** phải đi qua quy trình kiểm soát 4 lớp trước khi được đánh dấu `Done` trong `docs/coordination/TASK-LEDGER.md`.

## 1. Phân loại mức độ lỗi (Severity)

- **P0 — Chặn tuyệt đối (Blocker):**
  - Lỗi biên dịch TypeScript, crash runtime (`pageerror`), màn hình đen hoặc kẹt điều khiển sau khi bấm `Bắt đầu`.
  - Vi phạm bất biến công bằng của ma (teleport trong tầm nhìn, bắt người không có cảnh báo `≥ 5 m` / `≥ 3 s`, xuyên tường/cửa đóng).
  - Cửa 3D lệch giữa hình học hiển thị, `Box3` va chạm và `occluders` chắn tia sáng.
  - Phát sinh bất kỳ request mạng ngoài nào khi chạy offline hoặc đọc nhầm save ngoại lai.
  - Hai Agent cùng sửa đè một tệp ngoài phạm vi `LEASES.json`.
- **P1 — Nghiêm trọng (Major — phải sửa trước khi qua cổng mốc):**
  - Đèn pin xuyên qua cánh cửa đóng hoặc bàn tay biến mất khi đứng sát tường (`0.325 m`).
  - Lối đi hẹp làm kẹt nhân vật, vật thể bay lơ lửng không có chân đỡ, chất liệu model phẳng sạch giả tạo thiếu độ sờn cũ, hoặc chi tiết sai niên đại nghèo khổ những năm 1900 (ví dụ xe cơ giới, kim loại mạ bóng, mái ngói mới).
  - Rò rỉ bộ nhớ GPU (`BufferGeometry`/`Material`/`Texture` không `dispose`) hoặc nhân đôi event listener khi `stop()` -> `startGame()`.
  - Văn bản tiếng Việt thiếu tự nhiên, lỗi hiển thị tiếng Việt, thiếu điều hướng bàn phím/`:focus-visible`/`prefers-reduced-motion`.
- **P2 — Cải thiện (Minor — ghi nhận rõ và xử lý trong đợt polish):**
  - Tinh chỉnh nhịp sương mù, sắc độ vật liệu phụ hoặc bố cục khoảng trắng HUD ở độ phân giải nhỏ.

## 2. Bốn Cổng Mốc Phát triển (Milestone Gates)

| Cổng | Phạm vi nghiệm thu | Lệnh kiểm tra bắt buộc (Exit 0) | Agent ký duyệt |
| --- | --- | --- | --- |
| **Gate 1 — Lát cắt mở đầu** | Menu tiếng Việt, cảnh cổng tre + xe máy hỏng + bản đồ giấy, FPS di chuyển/nhìn phải–trái chuẩn, đèn pin 3D bật/tắt, cô lập save | `npm run typecheck` · `node src/ma-giau-lac/ui/check-ui.mjs` · `npm test` · `npm run test:e2e` | `05` (QA) + `08` (Gate Reviewer) |
| **Gate 2 — Tuyến làng, Cửa 3D & AI Ma** | 3 dấu mốc đúng thứ tự (`well` -> `communal-yard` -> `pond`), nhà 2 phòng với cửa `0°`/`18°`/`90°`, luật ma 4 điểm nhìn + frustum `12°` + cảnh báo `5 m`/`3 s`/`1.1 m`, Retry từ checkpoint | Toàn bộ test `doors`, `world`, `ghost`, `progression` + kiểm toán hình học của `07` + E2E qua cửa & chạm trán ma | `07` (Spatial Auditor) + `05` + `08` |
| **Gate 3 — Miếu nhỏ, Âm thanh & Kết thúc** | Ghép manh mối tên trẻ, chọn tên tại bài vị miếu, chọn sai kích hoạt lượt săn có cảnh báo, chọn đúng mở cổng thoát, âm thanh làng quê offline đầy đủ + phụ đề | Toàn bộ unit test (`ending`, `audio`) + kiểm định âm lượng/offline của `06` + E2E hoàn tất game & nhánh chết -> Retry | `06` (Audio) + `05` + `08` |
| **Gate 4 — Đóng gói & Phát hành Windows** | Build Vite + Electron NSIS x64 tại `release/ma-giau-lac/0.1.0/`, chạy thực thi đóng gói ở chế độ forced-offline `file://`, mã băm SHA256 khớp manifest | `npm run build` · `npm run pack:win` · `npm run verify:win` · `npm run dist:win` | `05` + `08` + `00` (Chief) |

## 3. Quy trình bắt buộc tại mỗi Cổng

1. **Tự kiểm của Lead (`01`–`06`):** Chạy toàn bộ test thuộc phạm vi mình phụ trách, nộp báo cáo theo mẫu `docs/coordination/HANDOFF-TEMPLATE.md`.
2. **Kiểm toán chéo (`07` cho không gian/công bằng, `06` cho âm thanh):** Kiểm tra trên scene và số đo thực tế, không duyệt qua lời mô tả suông.
3. **Kiểm thử thực chiến (`05`):** Chạy test tự động và điều khiển thật trên trình duyệt/Electron.
4. **Đánh giá độc lập chỉ đọc (`08`):** Đối chiếu diff, tài liệu đặc tả, rò rỉ tài nguyên và log kiểm thử; xuất biên bản vào `docs/reviews/ma-giau-lac/milestone-<N>-review.md` với kết luận `PASS` hoặc `BLOCKED`. Không mở mốc kế tiếp khi còn lỗi `P0` hoặc `P1`.
