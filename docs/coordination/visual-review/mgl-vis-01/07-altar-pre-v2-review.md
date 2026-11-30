# Claude — B4 V2 PASS

Exit0; chỉtext,khôngảnhmới.

**Kết luận: PASS** cho kế hoạch PRE_REVIEW_MGL_VIS_01B4_V2.

Nhận xét theo từng điểm:

1. **Local-space rõ ràng**: Việc chốt mọi giá trị .95/.92/holder là toạ độ local của altar, đo tiếp xúc trong altar-frame (không cộng `altar.position.y`, không dùng world AABB minY) đã giải quyết đúng mơ hồ của V1 — hợp lý vì altar kế thừa nghiêng từ `house.rotation` nhưng bản thân không có local rotation, nên mặt bàn phẳng trong hệ local là giả định đúng.

2. **Phụ thuộc B3 → B4 tường minh**: Nêu rõ B4 chỉ chỉnh `altar.position.y` theo `floorTop` của B3 để 4 chân khớp sàn, còn toạ độ local của props giữ nguyên — tách bạch đúng trách nhiệm, tránh lẫn lộn giữa "đặt bàn thờ lên sàn" và "đặt đồ vật trên bàn".

3–4. **Holder/nến/mâm/bát/nhang/tro**: Các công thức bottom-top nối tiếp (holder→candle→flame, tray→fruit, bowl/stick, ash=.95) đều quy về `shelfTopY` nhất quán, dung sai ±.01 áp dụng đều — không còn circular hay số liệu vênh nhau như V1.

5. **Bài vị/gương/vải**: Có điểm tựa thật (bệ gỗ, điểm móc) thay vì mô tả trôi nổi; cho phép chôn tablet trong bệ ≤.01 là hợp lý về mặt thị giác (chân đế ôm khít).

**Một điểm cần làm rõ khi triển khai (không đủ để block)**: câu "Urn nghiêng ground bằng precise bounds với shelfTop" hơi mơ hồ — chưa rõ urn tựa lên sàn nhà (floorTop của B3) hay lên mặt bàn thờ (`shelfTopY`). Vì đây chỉ là khác biệt về *mặt đỡ tham chiếu*, không ảnh hưởng tới cấu trúc test (tolerance-derived, không hardcode pose), Agent 03 nên tự xác định rõ bề mặt đỡ của urn trước khi code, không cần gửi lại review.

Các ràng buộc còn lại (không đổi nameIDs/cơ chế khác, tests dẫn xuất hình học, dispose, phạm vi owner-03) đã đủ rõ để triển khai.
