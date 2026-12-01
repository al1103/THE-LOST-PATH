PASS

Nhận xét độc lập (text-only) cho phần PRE42 CAM02-BRIDGE-WORLD:

**1. Walkable-deck navigation-collider role vs door collision — đúng bất biến.**
Đề xuất tách rõ hai khái niệm: (a) occluder/visibility của mesh cầu — giữ nguyên, không remove/hide/re-register; (b) navigation collider trong `world.colliders` — chỉ gỡ box của leaf khi `bridgeReleased=true`, dựa trên quy ước thực tế đã nêu của `core/player.ts:127–138` (Box có maxY>.12 là tường chặn XZ, không có step-height/terrain floor). Đề xuất minh thị loại trừ cửa ra khỏi policy này ("Doorskhôngnằmtrongpolicy này: mọi cửa vẫn fullBox 0/18/90 invariant"), nên không vi phạm bất biến cửa trong AGENTS.md. Đây là một ngoại lệ có giới hạn, khớp với các case đã có (floor-slab/porchDeck/ground không có navigation collider), không tự chế convention mới. Hợp lý.

**2. Pawl fixed lower-hinge swing −90°Y / lever Box sync.**
Hinge = lower-cap-center cố định (rest position + (0,−h/2,0) xoay theo restQuaternion của pawl, h lấy từ BoxGeometry thực .26) — công thức chuẩn để tìm tâm mặt đáy trong hệ cục bộ, với giả định ngầm BoxGeometry không bị dịch tâm (center tại origin cục bộ). Đây là giả định hợp lý nhưng không được xác minh trong văn bản — nên coi là rủi ro cần agent 03 tự kiểm tra thực tế khi code (không phải lỗi logic của đề xuất). Công thức xoay quanh hinge (`newPos=hinge+delta*(restPos−hinge)`, `newQuat=delta*restQuat`) là phép xoay cứng chuẩn quanh một điểm cố định, đúng toán học, re-entrant nếu luôn tính lại từ giá trị rest cache (đã nêu rõ, tránh drift tích lũy) thay vì cộng dồn. leverBox cập nhật theo pose thực (không đóng băng bounds cũ) khi pawl mở — đúng vì pawl xoay có thể đổi bounds của lever.

**3. Held-eye open framing.**
Số liệu offset (1.084393305704022 / 1.21109025931476) khớp đúng phép trừ oldClosedEye − gripWorld đã cho (kiểm tra số học: -14.825606694295978-(-15.91)=1.084393305704022; -15.68890974068524-(-16.9)=1.21109025931476) — nhất quán nội bộ. Việc neo theo world origin của grip mesh (không dùng Box3 center do hình học không đối xứng "7 mặt") là lựa chọn hợp lý và minh bạch. Có điều kiện dừng rõ ràng nếu 8-corner/pixel test fail ("STOP report, không tự đổi offset/threshold") — không tự nhận là đã verify hình ảnh, đúng yêu cầu không coi đây là visual proof.

**4. TDD/G0/QA deferred.**
Đề xuất minh thị không set flag, không claim E hoạt động, không đóng loop QA, giữ P1 nếu fail thay vì tự nhận Gate — đúng tinh thần "không tự coi là visual proof" và đúng ràng buộc PRE42 chỉ chuẩn bị cơ cấu, để PRE43 nối thực.

**Rủi ro cần nêu (không đủ để BLOCKED):**
- Giả định BoxGeometry của pawl có tâm tại local origin dọc trục cao — cần agent 03 tự xác minh thực tế geometry trước khi áp công thức hinge, vì văn bản không chứng minh điều này.
- Trục xoay Y (ngang) cho "lẫy" nghe có vẻ là cơ cấu rơi/lật — nhưng mô tả minh thị "swing... về bên trái trụ" (xoay ngang) nên nhất quán với chọn trục Y, không mâu thuẫn nội tại.

Không phát hiện vi phạm bất biến vật lý cốt lõi (cửa, lưu game, dispose, occluder) trong phạm vi đề xuất đã nêu; phạm vi, ranh giới ghi file, và điều kiện dừng khi fail đều rõ ràng và thận trọng.