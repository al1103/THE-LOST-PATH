# Claude PRE — MGL-GATE-02I

CLI Exit 0

# Đánh giá độc lập PRE — MGL-GATE-02I

**Kết luận: PASS** (có điều kiện — xem các điểm bắt buộc làm rõ bên dưới trước khi triển khai).

## Đối chiếu nguồn

Hash `main.ts` và `contracts.ts` dán kèm khớp với SHA nêu trong proposal (`7c9038b...`, `e693001...`). `world/index.ts` dán kèm là `b48d40ce...` — đúng là hash SAU-03I được proposal xác nhận là nguồn hiện tại (proposal có nói rõ hash `0bc7052f...` trong mục 1 là dữ liệu chẩn đoán TRƯỚC-03I, không phải nguồn dùng để triển khai — điểm này nhất quán, không phải lỗi). Cấu trúc `doors.ts`/`world/index.ts` khớp với giả định của API (occluder là `panel` mesh con của `leafGroup` bên trong `group` — `group` chính là `target.object` cho `house-front`, còn với `village-gate` `target.object` là `gateDoors` (cha của cả hai `group`) nên phép duyệt "leaf là descendant của intent.object" hoạt động đúng với cả hai dạng.

## Điểm mạnh

- API `resolvePeekTarget`/`PeekIntent`/`PeekContext` tách bạch, không đụng DOM/world/UI, chỉ nhận tham chiếu qua context — đúng ranh giới lease.
- Quy tắc "chỉ giữ lại target đã Q nhận từ exact findTarget, không tự acquire mới từ proximity" được đặc tả rõ và nhất quán với hành vi Q hiện có trong `main.ts` (`peekingDoorId = promptTarget.id` chỉ khi đã có `promptTarget` từ ray thật).
- Dùng **min riêng từng leaf**, không union Box3 — đúng, vì union sẽ lấp khoảng trống giữa hai cánh cổng và làm sai kết quả "trong khe nhưng không trong hitbox nào".
- Bộ test cases liệt kê (qHeld=false, non-playing, open, target removed/replaced, hidden ancestor, detached, action thiếu, occluder bị xoá, eye non-finite, các chuỗi acquire→peek→open→invalid...) khá đầy đủ, bao được phần lớn nhánh invalid thực tế.
- Phần 6 không che giấu giới hạn đã biết (aim center vào physical leaf sau khi mở 90°) mà giao đúng cho QA/E2E xem xét riêng, không mở rộng phạm vi 02I để "fix" bằng proxy/sticky-target — đúng tinh thần AGENTS.md.
- Probe reach (`/tmp/mgl-gate-peek-reach-probe.json`) dùng `createWorld` thật, không mock hitbox mới, và các ca boundary ±1e-6 cho thấy ngưỡng `<=` hoạt động đúng ý đồ.

## Điểm mơ hồ / rủi ro cần làm rõ trước khi code (không đủ nghiêm trọng để BLOCKED nhưng PHẢI chốt cách hiểu)

1. **Vị trí validate trong vòng frame bị diễn đạt mâu thuẫn.** Mục 4 ghi "Mỗi frame trước world.update và sau movement: validate intent" — nhưng trong `main.ts` hiện tại, thứ tự thật trong `frame()` là `world.update(...)` → `advancePlayer` (movement) → `flashlight.update` → tính `promptTarget`. Không có một điểm nào vừa "trước world.update" vừa "sau movement" trong cùng một frame. Cách hiểu hợp lý nhất (và khớp với cách `peekingDoorId` hiện đang là biến đóng gói cập nhật bất đồng bộ qua keydown/keyup) là: validate **ngay sau `advancePlayer`/`flashlight.update`, trước khi gán `promptTarget`**, dùng pose mới nhất; kết quả hợp lệ/không hợp lệ cập nhật biến `peekIntent`/`peekingDoorId` dùng cho lệnh gọi `world.update` của **frame kế tiếp** (độ trễ 1 frame ~16ms, không ảnh hưởng vì góc cửa đang được `damp` nội suy). Đề nghị ghi rõ cách hiểu này vào ledger trước khi `02` triển khai, để tránh người viết chọn đặt validate ở một vị trí khác (ví dụ trước `world.update` dùng pose cũ của frame trước) dẫn đến hành vi sai lệch tinh vi khó phát hiện qua test.
2. **Occlusion do hình học khác (không phải chính cửa) không được kiểm.** Spec chỉ kiểm ancestor-visibility của leaf, không kiểm xem có vật thể khác (tường, cổng...) chắn đường ngắm giữa `eye` và leaf hay không. Với bán kính reach 2.45 m và bố cục hiện tại rủi ro này gần như không khai thác được, nhưng nên ghi nhận là giới hạn đã chấp nhận (not a raycast-based "line of sight" check), để không bị hiểu nhầm là lỗ hổng bỏ sót khi QA đối chiếu.
3. **Độ trễ một frame giữa "giữ Q" và khi world.update áp dụng `peekingDoorId`** nên được nêu tường minh trong tiêu chí nghiệm thu unit test (ví dụ: test "frame đầu tiên sau keydown Q, trước khi world.update chạy lại, góc cửa chưa đổi" hay tương đương) để không bị xem là bug khi review ảnh/video sau này.

## Những gì proposal làm đúng và không cần thay đổi

Phạm vi ghi (`main.ts` + file mới `core/door-input.ts`/`.test.ts`), writer order (03 xong trước, 02 sau, 05 QA sau cùng trên SOURCE FREEZE), ràng buộc không đụng `findTarget`/ray chung/ngưỡng cửa, và việc không serialize `peekIntent` vào save đều phù hợp bất biến ở `docs/ARCHITECTURE.md` và nguyên tắc single-writer.

**Tóm lại:** `00`/`02` có thể tự động triển khai theo proposal này, nhưng trước khi viết code phải chốt cách hiểu điểm (1) ở trên (vị trí validate trong vòng frame) và ghi lại quyết định đó vào `TASK-LEDGER.md` cùng kết luận PASS, vì đây là phần duy nhất đủ mơ hồ để hai người triển khai có thể hiểu khác nhau.
