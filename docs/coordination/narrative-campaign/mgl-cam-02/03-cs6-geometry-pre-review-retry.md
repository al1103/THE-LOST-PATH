1. **Scope fidelity**

Đúng phạm vi yêu cầu: đây là đề xuất read-only cho Lead 03 + Auditor 07, không chạm src/world, không đổi CAM-02 spec, không có ảnh gửi kèm, không triển khai scene/runtime/contracts/UI/audio. Proposal tự nhận diện đúng giới hạn — không giả định geometry chưa tồn tại là đã có. Phù hợp với yêu cầu "nếu thiếu hình học hoặc source provenance không đủ, phải BLOCKED thay vì chấp nhận shot giả".

2. **Findings**

**BLOCKER:**
- Track A (chốt/cầu): Proposal xác nhận đúng — không có object nào cho bridge hoặc chốt bến trong source snapshot đã hash. Việc từ chối dùng village-gate latch thay thế là đúng, vì latch này gắn với cổng làng, không phải chốt bến — không cùng vai trò/vị trí semantic. Không có cách nào đo primary/fallback khi không có geometry/collider/occluder target. BLOCKED hợp lý, không có cách sửa trong phạm vi task này.
- Track C (miếu/mép lối): Không có shrine/miếu object hay path edge nào trong source. Route-marker lantern (0.5) chỉ là đèn, không phải kiến trúc miếu — kết luận "không được suy diễn marker lantern là miếu" đúng nguyên tắc chống giả định. BLOCKED hợp lý.
- Track B (water-mark): Xác nhận đúng là pond-water (mục 2) là nước mặt ao, không phải dấu nước trên facade nhà; house-water-jar-water là nước trong chum — cả hai đều không phải "dấu nước trên nhà" theo mô tả §2.2/§8. Không có object nào khớp. Kết luận không PASS là đúng.

**IMPORTANT:**
- Đề xuất không nêu rõ ai/khi nào xác định "cùng vai trò" cho geometry tương lai (bến, dấu nước, miếu) sẽ được đặt ở đâu trong world — nếu không có ràng buộc vị trí tương đối rõ trong bàn giao lease tới 03, có rủi ro 03 tự quyết định toạ độ không khớp với ý đồ staging trong §2.2 (ví dụ khoảng cách tới camera, line-of-sight từ vị trí An). Nên ghi rõ trong điều kiện mở lại rằng 01/09 (narrative) cần xác nhận lại ý nghĩa/văn cảnh của ba cận này trước khi 03 dựng, không chỉ 03+07.
- Không thấy đề cập ai chịu trách nhiệm cập nhật DoorId/contracts nếu bến/miếu cần cửa hoặc checkpoint mới (liên quan nguyên tắc cross-lease ở AGENTS.md mục 3) — nên bổ sung một dòng rằng nếu geometry mới kéo theo thay đổi contracts.ts thì phải theo đúng thứ tự 00 chỉ định, tránh để 03 tự ý mở rộng.
- Phần "fallback cục bộ cùng vai trò" được nêu như nguyên tắc nhưng không định nghĩa tiêu chí "cùng vai trò" cụ thể (ví dụ: cùng loại ánh sáng, cùng khoảng cách, cùng hướng nhìn) — nên làm rõ khi đo thật để 07 có chuẩn chấm.

**MINOR:**
- Hash nguồn ghi 4 tệp (world/index.ts, world.test.ts, doors.ts, flashlight/index.ts) nhưng không nêu rõ đã kiểm tra contracts.ts (liên quan DoorId/checkpoint) — nên liệt kê thêm để đảm bảo đã rà soát đủ "consumer" theo nguyên tắc cross-lease, dù phần 5 mục "Dữ liệu" đã nói đúng là current contracts chỉ có village-gate/house-front/shrine checkpoint.
- Không có timestamp/ngày giờ cụ thể cho hai lần hash "cách nhau 2 giây" — nên ghi mốc thời gian tuyệt đối để làm bằng chứng provenance mạnh hơn khi hồ sơ này được tham chiếu sau này (khớp nguyên tắc "freeze + ổn định mtime" của AGENTS.md).

3. **Có thể đo gì ngay / không được giả định**

Đo được ngay: ánh sáng hiện có (porch lantern, interior ambient, altar candle, route-marker lantern) với base intensity/range đã liệt kê; vị trí/kích thước house group và pond group; sự tồn tại cửa house-front với collider/occluder thật. Đây là dữ liệu xác thực, có thể dùng để xác nhận KHÔNG đủ căn cứ cho cả 3 track.

Không được giả định: không được coi village-gate latch = chốt bến; không được coi marker lantern = miếu; không được coi pond-water hoặc water-jar-water = water-mark trên nhà; không được giả định house-front door/porch đã đóng vai trò "gian ngoài nhà ao" khi spec §2.2 mô tả một địa điểm khác (ao); không được dùng ảnh/test của source hash cũ (ca1dc58f) để ký bất kỳ track nào — proposal đã tuân thủ đúng các giới hạn này.

4. **Kết luận**

BLOCKED
