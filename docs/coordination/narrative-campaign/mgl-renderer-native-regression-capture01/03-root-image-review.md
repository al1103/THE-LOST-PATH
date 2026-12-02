# 00 tự mở và review sáu PNG gameplay — Renderer Native01

UTC ghi nhận: 2026-12-02T06:53:29.137914+00:00

00 đã dùng image viewer mở trực tiếp cả sáu PNG gốc (không chỉ đọc report05/metadata), không chỉnh ảnh hoặc gửi Claude. Review này độc lập với nhận xét05. Nguồn Freeze11 manifestSHA `d78474cd6bbc195dba036e54e20592f2ed9373e66c6db8e582cddd1b475754c3`; guard51metadata/inventory38 sau xem vẫn nguyên.

## 01-spawn-f-off.png — PASS_OBSERVED_VIEW

- Ảnh gốc: `/tmp/mgl-renderer-native-regression-capture01/capture/images/01-spawn-f-off.png`
- SHA256: `59700bc80ddd4a1e17c7b6a5dd353673a24dca97072e3f9524d9a229181bfc93`
- Quan sát: Góc spawn F-off theo inputledger. Đọc được cổng, mái/cột và xe bên trái; vùng tối gần đen, mảng sepia và viền đen rõ. Xe/giấy không là nghiệm thu cận cảnh; cây sau chỉ silhouette.

## 02-spawn-f-on.png — PASS_OBSERVED_VIEW

- Ảnh gốc: `/tmp/mgl-renderer-native-regression-capture01/capture/images/02-spawn-f-on.png`
- SHA256: `1328d7b5affdec09a795a9f59f29ed476e6115035c63c29b89ffb51fc032f6cf`
- Quan sát: Cùng hướng spawn sau F một lần: hotspot sáng xuất hiện trên cổng; tay/vỏ đèn vẫn thấy, bậc sáng tối phẳng. Không chứng minh contact tại0.325m hoặc ánh sáng không xuyên vật.

## 03-gate-cart-f-on.png — UNVERIFIED

- Ảnh gốc: `/tmp/mgl-renderer-native-regression-capture01/capture/images/03-gate-cart-f-on.png`
- SHA256: `49b89f67295290bd2bab598c2abe825af4d5222bd98f1ce14837c8aa52563b6b`
- Quan sát: Cổng đóng và prompt Mở cửa đọc rõ, beam trên cánh. Xe kéo là subject bắt buộc nhưng ngoài khung/không thấy đủ: toàn view UNVERIFIED. Cần góc rộng hoặc native quay về xe; không sửa source chỉ để chữa framing.

## 04-gate-peek-f-on.png — PASS_OBSERVED_VIEW

- Ảnh gốc: `/tmp/mgl-renderer-native-regression-capture01/capture/images/04-gate-peek-f-on.png`
- SHA256: `df1844cb548ab8054a292a1329da8320eb1f4759e96844a01459e9c252f0b024`
- Quan sát: Hai cánh hé tạo khe giữa thấy được, tay/đèn vẫn hiện và hotspot đổi hình theo bề mặt. Không suy góc18 độ hay đồng bộ collider/occluder từ một ảnh; contact P1 vẫn mở.

## 05-gate-open-leaf-f-on.png — PASS_OBSERVED_VIEW

- Ảnh gốc: `/tmp/mgl-renderer-native-regression-capture01/capture/images/05-gate-open-leaf-f-on.png`
- SHA256: `4554d7109021bfcf898aa0f16d7301c617de864f29dc1dd5295ca9627df84307`
- Quan sát: Thấy cạnh cánh mở, cột/bản lề và prompt Đóng cửa. Viền đen/sepia/cel còn rõ; không thấy lỗi xuyên hiển nhiên trong vùng ảnh. Không đủ chứng minh toàn thể không light leak hoặc lifecycle.

## 06-house-exterior-f-on.png — UNVERIFIED

- Ảnh gốc: `/tmp/mgl-renderer-native-regression-capture01/capture/images/06-house-exterior-f-on.png`
- SHA256: `33bd17467a8a6320a47b908bd6e1e3c2eb7c21fb295392e4176e421183282e63`
- Quan sát: Thấy mặt trước nhà, mái/xà, cột/đế loe, chum/gáo và phần chõng/hiên. Nhà bị crop, không thấy đủ lá/tán/ụ rơm với vách/mái để kết luận xuyên; toàn view UNVERIFIED. Cửa gỗ còn đóng, không có ảnh nội thất, không đóng phản hồi tối.

## Kết luận và chuyển bước

Không phát hiện P0/P1 mới được xác nhận trong sáu vùng ảnh đã thấy; thiếu góc không là không có lỗi. Chưa có baseline ảnh tương ứng để gán REGRESSION hay EXISTING cho hình ảnh mới: REGRESSION_UNDETERMINED. Lỗi đèn pin/contact trước đây, phản hồi cây/vật phụ và nội thất tối vẫn OPEN, vẫn chặn visual/Gate theo QUALITY-GATES.01/02/04/05 chỉ PASS_OBSERVED_VIEW, không toàn cảnh/toàn game.03 và06 UNVERIFIED vì thiếu subject bắt buộc.

05 hoàn tất raw/report/copy/guard rồi formalSTOP. Tiếp tục phần nhỏ HOUSE-NATIVE-ROUTE01 theo PRE riêng: đi qua cổng thật, quan sát nhà/cây hai góc, publicprompt mở cửa gỗ và đi vào bằng WASD, cặp ảnh cùng hướng F-off/F-on cho sàn/tường/bàn thờ. Không teleport, không tự thay ánh sáng hoặc tăng exposure.07 chỉ mở ảnh được cấp để bổ sung report, không tự capture/source/probe. Native GPU/listener stop→start proof vẫn UNPROVEN; không opening/media/Gate/Windowsfile acceptance.
