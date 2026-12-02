# QA05 — Tự mở và review sáu ảnh main gốc

05 đã mở đầy đủ từng PNG gốc bằng image viewer trong lượt này; không gửi ảnh cho Claude, không sửa PNG. Kết luận dưới đây chỉ theo góc quan sát, chờ Root mở ảnh và đánh giá độc lập. Severity dùng QUALITY-GATES SHA509a3f7b0e39e0af76a7b7a4b7dcd59c426758f98f19b6b1956ac828d37c3949.

## 01-spawn-f-off.png — PASS_OBSERVED_VIEW

- Artifact: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/docs/qa/ma-giau-lac/mgl-renderer-native-regression-capture01/attempt-01/capture/images/01-spawn-f-off.png`
- PNG SHA256: `59700bc80ddd4a1e17c7b6a5dd353673a24dca97072e3f9524d9a229181bfc93`
- Đã mở: `/tmp/mgl-renderer-native-regression-capture01/capture/images/01-spawn-f-off.png` (cùnghash).

Đã mở PNG gốc. Góc spawn mắt người chơi có cổng giữa ảnh, xe kéo bên trái, nhà phía phải và viewmodel tiền cảnh. Viền đen rõ, các mảng nâu/đen phẳng; cảnh tối nhưng các subject chính vẫn đọc được. Không thấy framebuffer đen/toàn cảnh mất hoặc méo aspect trong góc này.

Giới hạn: Chưa kiểm contact0.325m, nội thất hoặc chỗ cây/vật phụ xuyên nhà; viewmodel chỉ hiện diện, không chứng nhận hình học bàn tay đạt mọi tiêu chí.

## 02-spawn-f-on.png — PASS_OBSERVED_VIEW

- Artifact: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/docs/qa/ma-giau-lac/mgl-renderer-native-regression-capture01/attempt-01/capture/images/02-spawn-f-on.png`
- PNG SHA256: `1328d7b5affdec09a795a9f59f29ed476e6115035c63c29b89ffb51fc032f6cf`
- Đã mở: `/tmp/mgl-renderer-native-regression-capture01/capture/images/02-spawn-f-on.png` (cùnghash).

Đã mở PNG gốc. Cùng góc spawn, xuất hiện mảng sáng sepia tập trung trên cánh cổng so với01; vùng ngoài tối. Ink/cel vẫn hiện trên cổng/xe/nhà/viewmodel. Không thấy mất tay/đèn hoặc frame đen trong góc này.

Giới hạn: Không suy ra beam occlusion/contact safe; không chứng nhận mọi vật ở vùng tối hoặc toàn cảnh đạt.

## 03-gate-cart-f-on.png — UNVERIFIED

- Artifact: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/docs/qa/ma-giau-lac/mgl-renderer-native-regression-capture01/attempt-01/capture/images/03-gate-cart-f-on.png`
- PNG SHA256: `49b89f67295290bd2bab598c2abe825af4d5222bd98f1ce14837c8aa52563b6b`
- Đã mở: `/tmp/mgl-renderer-native-regression-capture01/capture/images/03-gate-cart-f-on.png` (cùnghash).

Đã mở PNG gốc. Cổng đóng chiếm gần toàn khung, có hotspot chiếu sáng, viền/lan tre/prompt và viewmodel hiện rõ.

Giới hạn: Subject xe kéo bắt buộc không thấy đủ trong khung cận này. Theo clarification02, toàn bộ view UNVERIFIED, không PASS riêng cổng để che phần thiếu. Không tự chụp góc khác hoặc đổi route.

## 04-gate-peek-f-on.png — PASS_OBSERVED_VIEW

- Artifact: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/docs/qa/ma-giau-lac/mgl-renderer-native-regression-capture01/attempt-01/capture/images/04-gate-peek-f-on.png`
- PNG SHA256: `df1844cb548ab8054a292a1329da8320eb1f4759e96844a01459e9c252f0b024`
- Đã mở: `/tmp/mgl-renderer-native-regression-capture01/capture/images/04-gate-peek-f-on.png` (cùnghash).

Đã mở PNG gốc. Hai cánh cổng nghiêng, có khe đứng tối giữa hai mép, khác ảnh03 đóng; các mảng sáng/outline còn theo bề mặt cổng và viewmodel vẫn có.

Giới hạn: Ảnh không đo chính xác18độ hoặc0.25m, không chứng minh mọi light leak/collider/AI hay cảnh sau khe đã đủ sáng.

## 05-gate-open-leaf-f-on.png — PASS_OBSERVED_VIEW

- Artifact: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/docs/qa/ma-giau-lac/mgl-renderer-native-regression-capture01/attempt-01/capture/images/05-gate-open-leaf-f-on.png`
- PNG SHA256: `4554d7109021bfcf898aa0f16d7301c617de864f29dc1dd5295ca9627df84307`
- Đã mở: `/tmp/mgl-renderer-native-regression-capture01/capture/images/05-gate-open-leaf-f-on.png` (cùnghash).

Đã mở PNG gốc. Thấy cánh cổng xoay cạnh trụ/bản lề, hotspot trên leaf và promptĐóngcửa, viewmodel vẫn hiện. Đường nativeaim đã tới đúng public action.

Giới hạn: Không kết luận góc90độ bằng ảnh riêng, không thay spatialaudit/Box3/contactsafe; phần xa tối không được coi là đã kiểm.

## 06-house-exterior-f-on.png — UNVERIFIED

- Artifact: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/docs/qa/ma-giau-lac/mgl-renderer-native-regression-capture01/attempt-01/capture/images/06-house-exterior-f-on.png`
- PNG SHA256: `33bd17467a8a6320a47b908bd6e1e3c2eb7c21fb295392e4176e421183282e63`
- Đã mở: `/tmp/mgl-renderer-native-regression-capture01/capture/images/06-house-exterior-f-on.png` (cùnghash).

Đã mở PNG gốc. Thấy tường nhà, khung/cột có đế loe, xà mái, cửa, đèn dầu và chum/gáo/vật phụ phía hiên; các mảng sepia/đen và nét viền hiển thị.

Giới hạn: Không có góc đủ rõ để xác nhận mối nối tán cây/vật phụ với vỏ nhà; vùng dưới/chân vật bị crop/tối và phối cảnh che khuất nên không phân xử được phản hồi xuyên nhà. Cửa còn đóng, không vào nội thất; readability trong nhà vẫn UNVERIFIED. Toàn view UNVERIFIED theo subject rule.

## Lỗi/P1 và tình trạng còn mở

Không ghi nhận P0 frame đen/lỗi render hoặc một P1 hình ảnh mới đủ rõ để kết luận từ sáu góc này. Đây không là bằng chứng vắng P1: torch/contact vốn mở chưa được kiểm đúng khoảng cách, phản hồi cây/vật phụ xuyên nhà và nội thất tối vẫn chưa được phân xử. Không có baseline PNG trước refactor cùng input để quy lỗi visual cho refactor; nếu phát hiện defect ở góc bổ sung phải để REGRESSION_UNDETERMINED cho đến khi có evidence phù hợp. Source geometry không đổi không tự thành visual equivalence.

View03 và06 UNVERIFIED do thiếu subject/junction, vì vậy cả bộ ảnh chưa đủ nghiệm thu visual scope. Root phải mở từng PNG; nếu Root thấy lỗi hoặc bất đồng thì giữ OPEN và giao đúngowner, không lấy nhận xét05 thay thế. Không wholeVIS/Gate/opening/media/nativeGPUdisposal PASS.
