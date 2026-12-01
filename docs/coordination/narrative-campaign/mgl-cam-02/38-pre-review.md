PASS

Phần PRE38 (CAM02-POND-DOOR-PREFLIGHT) về cơ bản đủ cụ thể để triển khai đo lường hình học an toàn, không chạm runtime/door/AI. Tuy nhiên có một số điểm mơ hồ/rủi ro nên ghi nhận và làm rõ trước khi thực thi:

1. **"3 frames" trong scope không được định nghĩa trong thân đề xuất.** Header liệt kê scope "oneworld/3frames/15graphpoint-rays/8floorqueries" nhưng phần thân chỉ mô tả build world một lần + `scene.updateMatrixWorld(true)` một lần, không có đoạn nào giải thích "3 frames" là gì (3 lần update matrix? 3 vòng lặp render? 3 doorway-prefix được xử lý tuần tự?). Nếu không làm rõ, hai agent có thể hiểu khác nhau về số lần cập nhật scene, ảnh hưởng tới tính nhất quán matrixWorld khi đo. Nên chốt rõ "3 frames" ánh xạ cụ thể vào bước nào trước khi chạy.

2. **Quy ước đặt tên "jamb--1" / "jamb-1" dễ gây nhầm lẫn khi map sang left/right.** Công thức clearX dùng "leftjamb"/"rightjamb" nhưng không nêu rõ jamb--1 ứng với left hay right (theo trục X thế giới hay theo trục cục bộ nhà). Nếu house không identity orientation thì đã có fallback UNSUPPORTED, nhưng ngay cả khi identity, cần xác nhận mapping index→left/right trước khi tính minX/maxX kẻo đảo ngược khoảng hở.

3. **Hằng số biên 0.02m (width/height) và thickness 0.07m là giá trị đề xuất không đo được, nhưng nên nêu rõ nguồn gốc/căn cứ** (ví dụ tài liệu ARCHITECTURE.md hay quy ước dự án trước) để tránh bị hiểu nhầm là "số đo thực" — hiện đề xuất đã gắn nhãn "INPUT đềxuất", nên về nguyên tắc chấp nhận được, nhưng report nên nhắc lại rõ ràng đây là hằng số giả định, không phải số đo, ngay tại chỗ xuất giá trị.

4. **Giới hạn "RawJSONbounded≤18000chars" và yêu cầu "không truncate" có thể xung đột khi dữ liệu thực tế (12 mesh × 3 doorway × 8 corners + 15 ray + 8 floor query) vượt ngưỡng.** Đề xuất cho phép "chia finitechunks" nhưng không nêu rõ giao thức chunk (số chunk tối đa, cách đánh số, cách người đọc ghép lại) — nên bổ sung quy tắc chunking tối thiểu để tránh agent tự sáng tạo định dạng không nhất quán giữa các lần chạy.

5. **Định dạng "SHA45d5381d..." (audit37 input)** thiếu khoảng trắng/ký hiệu rõ ràng giữa "SHA" và chuỗi hex — nên viết tách biệt (ví dụ "SHA256: 45d5381...") để tránh nhầm lẫn khi đối chiếu hash thực tế của file.

6. **Thiếu tiêu chí nghiệm thu rõ ràng cho "report hoàn chỉnh"** (không có schema/checklist JSON tối thiểu cho từng trường bắt buộc) — hiện chỉ liệt kê bằng văn xuôi. Nên có danh sách trường bắt buộc tối thiểu (ví dụ: mỗi doorway phải có đủ 12-mesh records, 15 ray records, 8 floor records, world/local corners, clearance, guard hashes) để Root/00 có thể tự kiểm tra report có "đủ" hay chưa mà không phải suy diễn.

Không có mâu thuẫn nào đủ nghiêm trọng để chặn việc thực thi (phạm vi ghi file, invariant không đụng source/door/AI, boundary C35 NONE, fallback UNSUPPORTED khi non-identity, tolerance ray đều đã được định nghĩa rõ). Đề nghị xử lý 6 điểm trên (đặc biệt mục 1 và 4) trước hoặc trong lúc soạn report để tránh phải làm lại.