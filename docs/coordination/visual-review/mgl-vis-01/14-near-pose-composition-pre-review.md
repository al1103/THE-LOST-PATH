# PRE04C — chỉ đề xuất mã

**PRE_MGL_VIS_04C: PASS** (kèm điều kiện áp dụng khi triển khai)

**Phạm vi & ràng buộc:** Rõ ràng, hợp lý — chỉ chỉnh tham số `contactCandidates` (vị trí/góc) trong `flashlight/index.ts`, giữ nguyên toàn bộ logic `blocked`/`place`/binary-search/clipBeam, không đụng hình học, scale, camera, world, ánh sáng, UI. Đây là thay đổi tham số hẹp, rủi ro lan sang module khác thấp vì lease đã đúng chủ (04).

**Điểm cần làm rõ trước khi code (bắt buộc, nếu bỏ qua sẽ thành mơ hồ khi nghiệm thu):**

1. **Ký hiệu ".23 / .325" phải được định nghĩa tường minh là gì** — hiểu đây là giá trị `amount` (0→1) trong hàm nội suy `place(amount, candidate)` mô phỏng tiến trình chạm tường, chứ không phải animationTime hay step index. Trước khi viết test, ghi rõ trong code/test comment ngắn (không phải docstring dài) rằng đây là mốc nội suy tư thế, để người đọc sau không nhầm với thời gian.
2. **Định nghĩa phép đo "bounds clipped"**: phải là chiếu đỉnh thật (world-space vertices, không phải 8 góc AABB gần đúng) của palm+finger+torchBody qua ma trận camera thực tế ở viewport cố định (khuyến nghị đúng 1280×800 để khớp ảnh root tự xem), sau đó clamp vào NDC [-1,1]/viewport, tính diện tích phần nằm trong khung hình. Dùng AABB 8 góc có thể sai lệch nếu mesh xoay — chấp nhận dùng bbox làm hồi quy phụ như đã nêu, nhưng chỉ tiêu chính phải là diện tích chiếu thực hoặc số liệu bảo thủ hơn nếu mesh bị cắt rìa, đúng như đã tự nêu.
3. **Baseline 04A phải được chốt bằng số liệu cụ thể** (ảnh chụp + con số diện tích/tỷ lệ che màn hình ở .23 và .325) trước khi tune, để "giảm ≥30%" có mốc so sánh khách quan, không chỉ cảm tính.
4. **Không được nới lỏng test vật lý hiện có để đổi lấy composition đẹp hơn** — nếu phát hiện xung đột giữa giữ physics (23 test cũ) và giảm che màn hình trong phạm vi candidate hiện tại, phải báo cáo số đo cụ thể (ví dụ: "không thể giảm quá 15% nếu giữ nguyên clearance X") thay vì tự hạ tiêu chí 30% hoặc bỏ test.
5. **Ảnh nghiệm thu của root phải bao gồm nhiều góc đã nêu** (thẳng, tường nghiêng, góc, rời tường/far pose) — không chỉ 1 ảnh gần tường là đủ để kết luận PASS thị giác.

**Rủi ro nhỏ cần theo dõi khi tự làm:** việc đổi yaw/roll của candidate có thể vô tình unblock contact pose ở các góc tường khác với góc đã test corner — vì không đổi hình học nên 23 test cũ vẫn là lưới an toàn hợp lý, nhưng nên tự thêm ít nhất 1 test projection mới ở .23 và .325 như yêu cầu để bắt hồi quy composition trong tương lai, không chỉ dựa vào ảnh thủ công mỗi lần.

**Kết luận:** Được phép triển khai ngay theo cách đã mô tả (dò 2–4 candidate bằng pitch/yaw/roll/position, giữ nguyên safe-search logic), miễn tuân 5 điều kiện làm rõ ở trên trong lúc viết code/test. Root tự chụp và tự xem ảnh gameplay thật để chốt đạt/không đạt thị giác — không dùng kết quả test số làm bằng chứng thay ảnh.
