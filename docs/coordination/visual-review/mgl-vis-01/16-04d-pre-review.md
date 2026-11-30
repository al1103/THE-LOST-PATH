# 16-04d-pre-review

Exit 0

**Kết luận: BLOCKED**

Lý do cụ thể (không phải lặp lại yêu cầu, mà là thiếu sót cần bổ sung trước khi viết code):

1. **Công thức "y bù pitch" chưa cụ thể.** Đề xuất chỉ mô tả bằng lời ("tương ứng grip depth .10–.14m, clamp ±.30, 3 biến thể Y lân cận") chứ không cho công thức/khoảng giá trị rời rạc rõ ràng để lập trình. Cần một hàm tường minh `y = f(pitch, gripDepth)` (hoặc bảng tra cố định 3 giá trị) trước khi viết test, nếu không mỗi lần implement sẽ tự suy diễn khác nhau.

2. **Xung đột cơ chế nội suy.** Pipeline đo đạc endpoint bằng quaternion (`qWorld = qYaw·Euler(1.1,0,-.13)`, `qLocal = qCamera⁻¹·qWorld`) nhưng cơ chế `contactPose()` hiện tại nội suy tuyến tính (`MathUtils.lerp`) trực tiếp trên từng thành phần Euler `pitch/yaw/roll` của `candidate`, không phải slerp quaternion. Nếu chuyển endpoint tính bằng quaternion về lại Euler rồi lerp từng thành phần, đường đi giữa base pose và candidate có thể không khớp với đường quaternion đã đo đạc an toàn (M-dạng cua, có thể cắt qua vùng chưa verify). Đề xuất chưa nói rõ: (a) có thay `place()` sang slerp quaternion hay không, (b) nếu giữ lerp Euler, có verify lại toàn bộ đường interpolation (không chỉ 2 đầu mút) để đảm bảo an toàn không.

3. **Dữ liệu bán kính hull chưa đủ cho cả 3 giá trị z.** Chỉ có 2 số đo (`-.1,-.02` → .196436 và `-.075,-.02` → .207716), trong khi tập z đề xuất là `{-.02, 0, .02}` × x `{-.075,-.1,-.125}` = 9 tổ hợp cho mỗi y. Cần đo đủ (hoặc nêu rõ đây là ước lượng biên trên, chấp nhận rủi ro) trước khi khẳng định "player .23m clearance luôn đủ margin".

4. **Chưa định nghĩa khi nào kích hoạt full 27-endpoint search vs fastpath cache**, cụ thể điều kiện "reverify" (mỗi frame re-raycast toàn bộ cache hay chỉ khi occluder thay đổi/pose cache fail) — cần nêu rõ để đạt mục tiêu runtime (≤4ms p95 incremental).

Các phần còn lại (giữ 04C/candidate cũ, không đổi hình học/gameplay, tiêu chí test vertices/bbox, fallback "report unresolvable", phạm vi ghi file) đã đủ rõ và hợp lý — không cần sửa.

Yêu cầu: bổ sung công thức y rời rạc cụ thể, chốt phương án nội suy (Euler lerp hay quaternion slerp) kèm cam kết verify toàn tuyến chứ không chỉ 2 đầu mút, và đo đủ bán kính hull cho mọi tổ hợp x×z trước khi gửi lại.
