# Chốt thực thi Native Regression / Capture 01

00, 2026-12-02T06:43:49.295022+00:00

Claude PRE thực tế `01-native-v1-pre-review.md`: **OVERALL PASS**, CLI Exit 0. Đúng đề xuất SHA `8a680d9fef451af9c626453eac79f83188a6f41fa3b2e97e21f47f5b8f2e3317`, không thay scope/route/assertion/timeout.

1. Ghi nhận từng subject, nhưng nếu một subject bắt buộc chưa thấy đủ rõ thì **toàn bộ view UNVERIFIED**; không cho PASS hỗn hợp để che phần thiếu. Lỗi P0/P1 nhìn thấy vẫn ghi riêng và chặn dù view chưa đủ.
2. Mức đủ rõ do 05 và 00 tự mở PNG gốc và đánh giá trực quan; không dùng grep, số pixel hay test xanh thay việc xem. Bất đồng giữ OPEN.
3. Shot06 dùng đúng route và giới hạn đã đề xuất; nếu chưa thấy chỗ nối nhà/cây thì UNVERIFIED. Không chỉnh pose, không tự đổi route; phần chụp bổ sung được giao riêng sau. Nội thất vẫn UNVERIFIED.
4. Severity theo `docs/QUALITY-GATES.md` hiện hành, SHA `509a3f7b0e39e0af76a7b7a4b7dcd59c426758f98f19b6b1956ac828d37c3949`. 00 đã đọc đủ; không hạ P0/P1 hoặc đóng lỗi cũ từ ảnh không tương ứng.

Freeze11 giữ nguyên authority/manifest: 51 tệp metadata, inventory38. 00 guard trực tiếp trước GO sạch. Server5174 health 5/5 HTTP200; 05 phải kiểm lại ngay trước run và STOP nếu lỗi, không tự restart. All source writers STOP; không compiler/inference khi browser chạy.

00 cấp GO cho 05 thực hiện đúng phaA Native10 một lần; chỉ 10/10PASS và guard nguyên mới phaB sáu ảnh + public lifecycle smoke. Phạm vi ghi /tmp và docs/qa/ma-giau-lac/mgl-renderer-native-regression-capture01/**. 05 tự mở từng ảnh; 00 mở ảnh sau handoff; không gửi ảnh Claude. Không opening/media/wholeVIS/Gate/Windows acceptance.
