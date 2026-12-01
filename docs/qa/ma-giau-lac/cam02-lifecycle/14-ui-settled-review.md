# QA05 — Bổ sung xác minh menu sau animation

Ngày 2026-12-01. Đây là followup có lý do mới cho hạn chế ảnh 03 trong hồ sơ 11, không chạy lại full suite và không sửa CSS/source/tests/config. Giữ nguyên ảnh 03 và toàn bộ báo cáo 11; kết luận mới dưới đây làm rõ quan sát trước.

## Kết luận sau khi mở xem hai ảnh mới

**Nhận xét menu tối/xuyên nền trước đó khớp trạng thái giữa fade `mgl-arrive`, không tái hiện lỗi tương phản ở trạng thái ổn định opacity 1 trong cảnh đã chụp.**

Ảnh mới chụp ngay sau mouse Skip tái hiện đúng hiện tượng tối và nền xuyên như ảnh 03. Ảnh chụp sau khi chờ tối thiểu 350 ms và animation thực sự finished cho thấy panel nền đậm, tiêu đề/nội dung/các nút đọc rõ; không còn cảnh/linework lấn qua chữ trong panel. Resume giữ focus và phase vẫn paused trong cả bốn mẫu style. Không có F9 hoặc toast telemetry ở hai ảnh followup.

Không kết luận Gate, art toàn game hoặc kiểm định định lượng độ tương phản. Kết quả chỉ loại bỏ việc suy từ snapshot giữa fade thành lỗi steady-state ở menu này.

## Luồng và kiểm soát nguồn

Dùng browser Chrome và Vite riêng do QA khởi chạy bằng stdin JavaScript, port5197 `--strictPort`, không reuse server khác. Luồng thật: fresh Bắt đầu → mouse Skip CS1 → Escape → click replay CS1 đã earned → mouse Skip → chụp ngay → chờ animation → chụp settled. Không inject game state, gọi nội bộ game, F9 hoặc ghi storage trực tiếp; game tự lưu tiến độ thật như bình thường.

Manifest frozen67files giữ SHA-256 `ae0ff7341666736b4c3989e671e4a19109c14f913ed53e98cd5a94185852e575`; hash trước/sau không đổi. Exit0; không lỗi runtime/WebGL/request ngoài; browser và server do QA sở hữu đã dừng, port5197 được kiểm tra rảnh sau capture.

## Style/timing thực đo

| Mẫu | Opacity screen | Current time animation | Trạng thái animation | Resume focus |
| --- | ---: | ---: | --- | --- |
| Trước ảnh immediate | 0 | 0 / 210 ms | running, pending | Có |
| Sau ảnh immediate | 0.659106 | 100.077 / 210 ms | running | Có |
| Trước ảnh settled | 1 | 210 / 210 ms | finished | Có |
| Sau ảnh settled | 1 | 210 / 210 ms | finished | Có |

Mẫu settled trước ảnh được lấy khoảng 493 ms sau `animation.startTime`, vượt 300 ms. CSS `animation-name: mgl-arrive`, `animation-duration: 0.21s`, fill both. Dialog/title/Resume có opacity riêng 1 suốt thời gian; opacity của screen cha làm cả nội dung mờ trong fade.

Màu computed không đổi trước/sau: screen background `rgba(3, 5, 6, 0.73)`; dialog background `rgba(13, 10, 8, 0.94)`; title `rgb(241, 238, 229)`; Resume background `rgb(232, 188, 125)`, chữ `rgb(23, 19, 15)`.

## Artifact giữ lại

- `14-ui-settled-menu-immediate.png`, SHA-256 `2dcdeb6ad6eb2f48e2e770fcb1ecc72bfd82a60e9cd8ed007cfd1c18b0936870`.
- `14-ui-settled-menu-after-animation.png`, SHA-256 `fa3d8807b29df27cfbc8aafb44d98d41e0bb8cca6bcfd4a220dd75c5845ab9f2`.
- `14-ui-settled-capture.json`: raw computed styles/timings của screen/dialog/title/Resume trước và sau từng screenshot.
- `14-ui-settled-capture.log`, `14-ui-settled-result.json`, `14-ui-settled-source-before.json`, `14-ui-settled-source-after.json`, `14-ui-settled-review.json`.

Ảnh 03 gốc vẫn có SHA-256 `839063f15b76012b347a2c5bfc266e3c5307ba4a2b0bb0724c895fe17c3237e5`. Không ghi đè ảnh 03/báo cáo 11, không xử lý hậu kỳ để thay bằng chứng.

QA05 STOPWRITE source/tests/config; không có sửa sản phẩm từ lượt xác minh này.
