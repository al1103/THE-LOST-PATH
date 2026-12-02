**Một sentence trước:** Tôi review đề xuất MGL-RENDERER-NATIVE-REGRESSION-CAPTURE-01 như một văn bản thuần (không chạy tool/test/chụp ảnh nào).

## Điểm mạnh (giảm rủi ro false-proof)

- Tách rõ Pha A (Native10 hồi quy, không đổi assertion) và Pha B (6 PNG hành trình thật) — không lẫn "unit test xanh" với "bằng chứng hình ảnh".
- Có câu chặn tường minh: *"Native10 PASS không là VIS/Gate PASS"* và *"Mocktests không là GPU proof"* — đúng yêu cầu không được lấy 644 unit test + build success làm bằng chứng visual/native.
- Nhà/nội thất bị đánh dấu `UNVERIFIED` tường minh, không được "đóng lỗi nhà từ ảnh ngoài" — đúng phản hồi người dùng, không giấu phần chưa kiểm.
- GPU/listener lifecycle bị đánh dấu `UNPROVEN` tường minh ở Mục 6, không dùng page.reload/close để giả làm bằng chứng dispose — tránh false-proof vòng đời tài nguyên.
- Freeze/hash drift → STOP, không fallback âm thầm; PASS cũ (QA02) không được tái dùng thay kiểm tra sau refactor.
- Không gửi ảnh cho Claude, bắt buộc 05 và Root tự mở ảnh gốc bằng image viewer — đúng chỉ đạo người dùng.

## Mơ hồ cần làm rõ (không đủ để BLOCK, nhưng nên ghi chú vào ledger)

1. **Phạm vi hạt của UNVERIFIED trong một ảnh:** Mục 5 kết luận "từng view" (một nhãn/ảnh), nhưng Mục 3 (shot 03) lại nói "nếu xe không thấy đủ thì UNVERIFIED cho xe" — tức theo từng *subject* trong ảnh. Cần chốt quy tắc: nếu bất kỳ subject bắt buộc trong ảnh không rõ, toàn bộ view đó nhận UNVERIFIED (hướng bảo thủ), hay cho phép verdict hỗn hợp trong cùng một ảnh? Hiện chưa viết rõ ràng rule này.
2. **Ngưỡng "đủ rõ" mang tính chủ quan:** không có tiêu chí định lượng (độ phủ pixel, kích thước subject trong khung) cho khi nào coi là UNVERIFIED thay vì PASS/FAIL — chấp nhận được vì đây là đánh giá thị giác của con người (đúng tinh thần "không grep"), nhưng nên ghi rõ đây là judgment call của 05/Root, không phải lỗi thiếu sót của đề xuất.
3. **Shot 06 (nhà/cây) phụ thuộc thời lượng giữ phím cố định (1700ms):** không đảm bảo luôn đến đúng vị trí thấy nhà/cây sau refactor; được xử lý đúng cách bằng fallback UNVERIFIED, nhưng nên lưu ý đây là điểm dễ phải lặp lại capture.
4. **Phân loại P0/P1:** ghi "severity" từng lỗi nhưng không định nghĩa lại ranh giới P0/P1 trong chính đề xuất này (dựa vào `QUALITY-GATES.md` bên ngoài) — chấp nhận được vì đề xuất tham chiếu tài liệu đã có, nhưng cần Root/05 xác nhận đang dùng đúng bản `QUALITY-GATES.md` hiện hành khi gán severity.

## Không phát hiện rủi ro false-proof nghiêm trọng

Không có bước nào trong đề xuất cho phép dùng kết quả Native10/unit test/build success để thay thế kết luận visual, không có injection pose/camera giả, không teleport, không chỉnh ảnh hậu kỳ, không gửi ảnh cho Claude — đúng yêu cầu của người dùng.

## Kết luận

**OVERALL PASS** cho đúng phương pháp này như đã viết, kèm 4 điểm mơ hồ ở trên nên được Root/05 chốt thành quy tắc tường minh (đặc biệt điểm 1 — hạt UNVERIFIED theo subject hay theo ảnh) trước khi thực thi, để tránh hai người tự diễn giải khác nhau khi phân loại kết quả ảnh thật.
