PASS

Đánh giá nhanh theo scope/invariants/tiêu chí/an toàn geometry:

**Scope đúng & bị khoá chặt**
- Thay đổi gói gọn: 1 callsite `06-ben-ao.ts`, cylinder → box cho đúng pawl, giữ rotation/parent/name/center/material. Có liệt kê rõ ràng những gì KHÔNG được đụng (palette/post/renderer/torch/ambient/AI/state/save/door/content/UI/audio/contracts, không dời vật/đèn/player, không đổi mesh khác để "lách" test). Đây là rào chắn chống leo scope tốt.
- Đúng tinh thần hướng dẫn: không điều tra/khẳng định GPU rootcause, chỉ thử hình dạng, và nếu fail thì chuyển sang PRE diagnostic GPU thay vì thử thêm shape/hex — khớp yêu cầu review.

**Invariants được giữ minh bạch, có số đo cụ thể**
- Camera A2: toạ độ/khoảng cách ≤1e-6m, look giữ nguyên — đủ chặt để bắt drift.
- Material: `contactMetal 0xb39b79`, đúng 2 users, không emissive/texture/object mới.
- Lever collider: yêu cầu test Box3 union theo mesh con (không pawn) + collider cụ thể bằng leverBox, không chỉ đếm resource count — tránh false-negative kiểu "đếm cho đủ" khi geometry type đổi (Cylinder→Box).
- Consumers: đã liệt kê rg qua toàn bộ các điểm tiêu thụ (definition, cutscenes union, cutscenes test, world test reach/material), không đổi tên/type export/hợp đồng dùng chung.

**Tiêu chí nghiệm thu đo được, có phương pháp rõ**
- TDD: 2 case (hai aspect ratio), đo thickness vuông góc trục màn hình theo đúng phương pháp PRE29 (không phải suy diễn mới), ngưỡng ≥16px, yêu cầu finite/in-frustum — red (cylinder) phải fail, green (box) phải pass. Đây là tiêu chí falsifiable, nhất quán với phép đo cũ nên so sánh được.
- Không dùng "pixelthickness" tự nhận là visual proof — đúng, tách bạch đo hình học khỏi nghiệm thu hình ảnh (ảnh root/QA tự xem riêng).

**An toàn geometry/collider**
- Tự kiểm AABB với các neighbor cụ thể (ratchetplate/collar/woodpost/arm/grip/bridgeleaf), có ngưỡng penetration ≤0.005m cho collar, và phân biệt rõ arm có thể false-positive do xiên (fact vs proxy) — tránh kết luận ẩu.
- Yêu cầu dispose test chạy thật (không tái dùng log cũ) phù hợp vì đổi geometry type có thể đổi resource cache.

**Kỷ luật lease/bằng chứng**
- STOPWRITE đa bên (03/05/07C/peer), đọc lại file/LEASES/rg ngay trước write, baseline hash freeze7→freeze8 có kiểm soát ghi đè, QA đổi prefix route spec có rename rõ ràng và bảo vệ hash các artifact cũ, không rerun log cũ để giả bằng chứng.
- Không ảnh Claude cho QA hình ảnh — đúng chỉ đạo người dùng 2026-11-30 đã ghi trong AGENTS.md (tự chụp tự review, không gửi Claude).
- Có đường thoát rõ khi fail: giữ P1 OPEN, không tự tăng size/hex/light, không blind rerun, báo cáo rồi dừng.

**Điểm nhỏ cần lưu ý (không đủ để BLOCK)**
- Giá trị độ dày box 0.065m không kèm diễn giải định lượng tại sao chọn đúng số này (ngoài so sánh với ngưỡng ink 2.6px/PRE29); chấp nhận được vì đây là lần thử hình dạng có giới hạn rõ (fail thì dừng, không thử thêm), không phải vòng lặp mở.
- Ngưỡng 16px cũng không có công thức suy ra tường minh nhưng nhất quán phương pháp đo cũ nên vẫn kiểm chứng được khách quan.

Kết luận: phạm vi hẹp đúng một thay đổi hình học, bất biến (camera/collider/material/consumers) được ràng buộc bằng số đo cụ thể và test thực thi được, có cơ chế chống thử-sai vô hạn và đúng quy trình STOPWRITE/bằng chứng thật theo AGENTS.md. Không phát hiện vi phạm hoặc lỗ hổng tiêu chí đáng kể.