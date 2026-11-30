# Claude — B4 vòng 1 BLOCKED

## PRE-REVIEW MGL-VIS-01B4

**Điểm mơ hồ / rủi ro:**

1. **"shelfTopY=.95 (local)" mâu thuẫn số liệu hiện tại:** mã hiện có `shelf-top` tại y=0.92 kích thước 0.06 → mặt trên thật = 0.95 (local trong group altar, chưa cộng altar.position.y=0.16). Cần làm rõ **tất cả số đo trong đề xuất đều là local-space của group `altar`** (trước khi cộng offset 0.16 và houseBackZ), nếu không người thực thi có thể cộng nhầm world-Y khi so sánh với "altarFloor". Đề xuất chưa nói rõ group `altar` hiện không có world rotation/tilt nào khác bàn thờ chính nó — cần xác nhận mặt bàn phẳng ngang (không nghiêng) để "mặt phẳng nghiêng" chỉ áp dụng cho tablet/mirror, không áp cho tray/bowl/holder.

2. **"altar group y.16,...B3 sẽ đảm bảo nền phủ 4 chân altar":** đây là phụ thuộc ngoài phạm vi lease hiện giao (world/index.ts B4) — nếu B3 chưa thực sự bàn giao xong nền dưới chân altar tại thời điểm thực thi, phần "gap<=.01m giữa leg-bottom và floor" không thể nghiệm thu được. Cần chốt rõ: nếu B3 chưa merge, task này **chỉ sửa tiếp xúc nội tại trên mặt bàn** (tray/bowl/holder/candle/tablet/ash/urn), còn leg-floor contact để lại cho bước tích hợp sau khi B3 xác nhận, tránh BLOCKED giả do thiếu phụ thuộc không do B4 gây ra.

3. **Nến/chân đèn (`candle` vs `candle-holder`):** đề xuất "nến cùng trục XZ của holder, bottom trên holder-top" — nhưng mã gốc đặt holder tại `z=-0.04`, nến tại `z=0.02`, lệch trục Z 0.06, đúng như audit đã phát hiện. Cần chỉ rõ: sửa z của **candle** về khớp holder (không di chuyển holder vì holder đã neo theo layout mirror/tablet phía sau) — nếu không nêu rõ bên nào là tham chiếu cố định, implementer có thể dời sai thứ gây lệch bố cục tổng thể bàn thờ.

4. **Incense sticks cắm vào bowl:** đề xuất ghi "nhang có đầu cắm vào bát hương nhưng không xuyên mặt bàn" — nhưng vị trí stick hiện tại là `y=1.12` (giữa trục), bowl miệng ở khoảng `0.99+0.08/2≈1.03`. Cần quy ước rõ "penetration có ý nghĩa" chỉ tính từ **đáy bowl xuống mặt bàn** (bat hương chân đế lên mặt bàn, không xuyên) và từ **đáy stick lên trong lòng bowl** — không tính phần stick cắm trong bowl là lỗi, để tránh nhầm với tiêu chí chung "AABB overlap vô lý" nêu ở cuối.

5. **Ash pile nằm trong mặt bàn (center=.935, height=.015 → top=.9425 < shelfTop=.95):** đây là lỗi rõ ràng (ash pile chìm dưới mặt bàn 0.0075–0.02m), đề xuất đã nêu đúng nhưng chưa cho công thức đích — cần ấn định `ashPile bottom = shelfTopY` (0.95) để implementer không tự đoán.

6. **Regression test "không chỉ assert tên/position cứng":** cần nói rõ chấp nhận assert **khoảng dung sai (tolerance ±0.01m)** thay vì so khớp số thực chính xác tuyệt đối, vì số liệu có thể làm tròn khác nhau giữa lần sửa.

**Thiếu tiêu chí:** chưa có ngưỡng dung sai cụ thể cho "lệch trục XZ" của candle/holder (đề xuất chỗ khác dùng 0.01m cho gap — nên áp dụng thống nhất, ví dụ |Δx|,|Δz| ≤ 0.005m).

**Kết luận: BLOCKED** — không phải vì hướng sai, mà vì (a) chưa khẳng định rõ phạm vi local-space và neo tham chiếu cố định (holder vs candle), (b) phụ thuộc B3 (floor dưới 4 chân) chưa rõ nếu chưa merge thì có loại khỏi tiêu chí nghiệm thu của B4 hay không, (c) thiếu công thức đích cho ash-pile và ngưỡng dung sai thống nhất. Sửa 3 điểm trên rồi gửi lại bản rút gọn là có thể PASS.
