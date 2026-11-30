# Claude PRE — MGL-GATE-03I

CLI Exit 0

Đánh giá task **MGL-GATE-03I** dựa trên dữ liệu đã cho.

## Điểm hợp lý

- Chẩn đoán đúng nguyên nhân: hai panel `BoxGeometry(width,...)` với `width=1.42` (double) đặt tâm tại `±0.71`, nhưng do `Math.fround` lượng tử hoá nội bộ của three.js khi build geometry/Box3, biên thực tế lệch nhau `~4.29e-8 m` quanh seam X=0 — khớp với số liệu probe (`-2.1457672083613488e-8` / `2.1457672083613488e-8`).
- Giải pháp (seed một `const gateLeafWidth=Math.fround(1.42)` dùng chung cho cả width và offset tâm `±gateLeafWidth/2`) được xác nhận bằng `floatWidthCandidate` trong `mgl-gate-secondary-probe.json`: hai collider chạm đúng `0` (`max:0` / `min:0`), và center ray hit cả hai panel ở cùng khoảng cách `1.7549999998509882`. Đây là bằng chứng thực nghiệm hợp lệ, không phải suy luận lý thuyết suông.
- Phạm vi ghi giới hạn đúng `world/index.ts` + `world/world.test.ts`, không đụng `createDoor`/hinge/swing/collider-occluder registration logic — khớp lease của `03`.
- Không nới reach/timing/epsilon-overlap, không fuzz ray — đúng yêu cầu giữ nguyên bất biến fairness.

## Rủi ro / thiếu sót cần bổ sung trước khi triển khai

1. **Vị trí offset dùng `gateLeafWidth/2` cũng phải `Math.fround`-hoá nhất quán với cách BoxGeometry nội suy**: đề xuất viết `position: [-gateLeafWidth/2, 0, 0]` — nhưng `gateLeafWidth/2` là phép chia double, kết quả `0.70999997...` đã là arithmetic trên giá trị float32-rounded, không tự động bằng `Math.fround(0.71)`. Cần xác nhận rằng tâm dùng đúng cùng giá trị đã dùng trong probe (`centerHits` ở secondary-probe dùng geometry width = `Math.fround(1.42)` nhưng không rõ probe có fround lại center hay chỉ halving trực tiếp). Nếu `03` chỉ "dùng cùng width này cho cả hai createDoor và vị trí tâm ±gateLeafWidth/2" mà không làm rõ công thức chính xác (gồm cả việc `createDoor` nội bộ tự tính `centerX = width/2` dựa theo `hinge`), có nguy cơ đưa vào 2 giá trị half-width khác nhau (một ở lời gọi ngoài position, một ở trong `createDoor`). Cần yêu cầu `03` xác minh bằng cách đọc kỹ `createDoor`: `group.position` lệch theo `spec.position[0] ± spec.width/2` VÀ nội bộ `centerX = spec.hinge==='left'? spec.width/2 : -spec.width/2` — tức là **width dùng để lệch group và width dùng để định panel center đã nhất quán tự nhiên** (cùng `spec.width`), nên chỉ cần truyền đúng MỘT `gateLeafWidth` value cho `width` và `position[0]` ở lời gọi `createWorld`, không cần thêm biến offset riêng. Đây là điểm cần làm rõ trong code thực tế, không phải chỉ trong mô tả PRE.

2. **Current code đã truyền `position:[-0.71,0,0]` và `position:[0.71,0,0]`, width:1.42 (literal)** — đề xuất thay bằng `gateLeafWidth` cho cả `width` và các con số `-0.71`/`0.71`. Cần chắc rằng `0.71` được thay bằng `gateLeafWidth/2` (biểu thức), không phải một literal `0.71` gõ tay khác — nếu không hai độ lệch sẽ lại vênh float khác với probe đã đo. Đây là chi tiết triển khai, không phải lỗ hổng kế hoạch, nhưng nên được nêu rõ ràng trong code review sau khi `03` sửa.

3. **Hồi quy test đề xuất "trên actual geometry"**: task yêu cầu thêm test khẳng định `closed bounds trái maxX≈0 / phải minX≈0 (exact 0 hoặc rất sát)`, nhưng chưa nêu rõ ngưỡng assert (bao nhiêu epsilon cho phép, nếu có) — cần `03` tự quyết định dùng `toBeCloseTo` hay exact `toBe(0)`. Dữ liệu probe cho thấy với width đã fround, hai biên chạm đúng `0`/`-0` (tức `0` và dấu âm của 0, về mặt số học bằng nhau) — nên assert `toBe(0)` hoặc `Math.abs(x) < Number.EPSILON` là hợp lý và nên ghi rõ trong test để tránh test lỏng giả định pass nhầm.

4. **Chưa đề cập ảnh hưởng tới `gateThatchHood`, `gate-crossbar-lantern-hanger` và các phần tử khác định vị cố định tại literal 3.55/3.75 (không phụ thuộc leaf width)** — những phần này độc lập, không bị ảnh hưởng, nên không cần sửa; chỉ cần xác nhận `03` không "tiện tay" đổi các con số không liên quan.

5. Phạm vi không đề cập `house-front` door (dùng `doorWidth-0.1`, không phải `gateLeafWidth`) — đúng, không cần sửa, vì bug chỉ ở cổng hai cánh đối xứng.

## Kết luận

Cách làm có cơ sở thực nghiệm vững (bằng chứng `floatWidthCandidate` khớp chính xác giả thuyết), phạm vi ghi hẹp, đúng nguyên tắc chỉ sửa "số học khe hở" không đụng cơ chế khác. Một điểm cần làm rõ trước khi code (ghi chú cho `03`): dùng **một biến `gateLeafWidth` duy nhất** truyền thẳng cho cả `width` và `position[0]` của hai lời gọi `createDoor` (không tạo biến offset riêng rẽ có thể vênh làm tròn), và test hồi quy nên assert bằng `toBe(0)`/epsilon rất nhỏ cố định thay vì lỏng tay.

**Kết luận: PASS** cho MGL-GATE-03I, với điều kiện `03` khi implement phải tuân thủ đúng cách dùng một biến `gateLeafWidth` thống nhất cho cả hai đại lượng (width và vị trí tâm) như đã nêu ở điểm 1–2, và viết assertion bounds-seam bằng giá trị số chính xác đã đo (không nới lỏng ngưỡng). Không PASS/duyệt phần 02I trong lượt này.
