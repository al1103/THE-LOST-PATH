# Báo cáo Kiểm toán Hình học, Hành lang & Công bằng — 8 Màn Campaign (`2026-12-01`)

- **Người thực hiện:** Agent 07 — Spatial Geometry, Sightline & Fairness Auditor
- **Phạm vi kiểm toán:** `src/ma-giau-lac/world/levels/01-cong-tre.ts` → `08-loi-ra.ts`, `layout.ts`, `context.ts`, `apron.ts`, `index.ts` (commit nền `98db4df`, dựa trên `600918d` + `0b4c537`), cùng cách các target `level02-well-paper` / `level03-yard-notice` / `level05-pond-house-letter` được nối vào `core/progression.ts` qua `main.ts`.
- **Phương pháp:** Đọc trực tiếp toàn bộ mã nguồn 8 file màn (tổng ~7100 dòng) + `npm run typecheck` (Exit 0) + `npx vitest run --config vitest.ma-giau-lac.config.ts` (11 test file / 160 test, Exit 0) + script phân tích độc lập chạy bằng `npx vite-node` gọi trực tiếp `createWorld()`, gom toàn bộ `world.colliders` theo từng `LEVEL_ZONES[i]` (lọc theo tâm `Box3` nằm trong rect của zone), rồi tính tỉ lệ thể tích giao nhau trên thể tích hộp nhỏ hơn để lọc chồng lấn có ý nghĩa (loại nhiễu từ các cụm rào/tre ghép nối chủ ý).
- **Kết luận chung:** **`CLEARED`** cho 8 màn campaign hiện tại — không phát hiện lỗi `P0`. Có 1 phát hiện `P1` (thiếu cơ chế cửa bản lề thật cho các khung cửa trong `level-05`/`level-07`, ảnh hưởng tiêu chí Gate 2) và một số `P2` cần xác nhận lại bằng ảnh chụp thật dưới hậu kỳ toon/chiaroscuro.

---

## 0. Bối cảnh quan trọng cần lưu ý cho điều phối

`createWorld()` trong `world/index.ts` vẫn dựng **song song** cảnh cũ viết tay (cổng tre `village-gate`, `broken-wooden-cart`, `village-house` + bàn thờ, các `distant-village-hut`) **và** 8 zone campaign mới (`campaign-levels` group, dòng 1370+). Cả hai cùng tồn tại trong một `scene`/`colliders`/`occluders`. Tôi đã đối chiếu toạ độ và xác nhận:

- Không có chồng lấn AABB giữa footprint `village-house` (`x ∈ [0.1, 7.5]`, `z ∈ [-11.9, -5.3]` xấp xỉ) và bất kỳ `LEVEL_ZONES` nào (gần nhất là `level-01` với `z ∈ [-0.6, 5.8]` — không giao).
- Cửa `village-gate` (đóng mặc định `0°`, 2 lá rộng `1.42 m` mỗi lá, chắn `x ∈ [-1.42, 1.42]` tại `z ≈ -1.35`) nằm **trong** `HAMLET_LANE_RECT` (`x ∈ [-1.9, 1.9]`, `z ∈ [-26, 5]`) — đây là ngưỡng cửa đầu xóm hợp lệ (có hàng rào tre hai bên bịt kín phần `x ∈ [1.42, 1.9]` và `[-1.9, -1.42]` để không có đường vòng), spawn người chơi tại `(0, 1.6, 4.4)` nằm phía bắc cổng — đúng như narrative "phải mở cổng mới vào được xóm". Đây **không phải lỗi** nhưng tôi khuyến nghị `00`/`03` xác nhận lại rằng đây vẫn là chủ đích thiết kế (hai khái niệm "cổng tre" khác nhau: cổng-cửa vật lý cũ ở ngưỡng lối vào, và màn `level-01 (cong-tre)` mới chỉ là khu sân trang trí không có cửa, nằm lệch bên hông ở `x ∈ [3.2, 9.6]`).
- `layout.test.ts` ("keeps a walkable channel through every connecting corridor") chỉ xác minh các đoạn `LEVEL_LINKS` khai báo tường minh, **không** xác minh toàn bộ chiều dài `HAMLET_LANE_RECT` liên tục. Tôi đã tự rà thủ công các cụm vật thể cũ (`tree()`, `bananaPlant()`, `haystack()`, `distant-village-hut`) nằm ngoài `x ∈ [-1.9, 1.9]` — không có vật nào lấn vào lõi làn đường chính. Khuyến nghị bổ sung 1 test dài hơi quét toàn bộ `HAMLET_LANE_RECT` (không chỉ các đoạn nối) để khóa bất biến này về lâu dài, tránh lặp lại kiểu lỗi "cụm cổng gãy chặn ngõ" từng xảy ra ở màn 4.

---

## 1. Kiểm toán chồng lấn `Box3` theo từng màn (script độc lập, ngưỡng tỉ lệ giao > 50% thể tích hộp nhỏ hơn)

| Màn | Số collider trong zone | Chồng lấn tỉ lệ cao | Đánh giá |
| --- | --- | --- | --- |
| `level-01 cong-tre` | 32 | 1 (`ratio 0.78`, 2 đoạn tre `clampSegment` của cụm `collapsed-fence-run` tại `x ∈ [-0.02, 0.79]`, `z ∈ [1.18, 1.8]`) | Chủ đích — cây tre đổ chồng lên nhau trong đống rào sập, không chắn lối đi (nằm ngoài mọi `LEVEL_LINKS` segment) |
| `level-02 gieng` | 22 | 0 | Sạch |
| `level-03 san-dinh` | 34 | 0 | Sạch |
| `level-04 ngo-sau-dinh` | 37 | 5 | Tất cả đều là giao cắt chủ đích: (a) `level04-west-ruin-pillar-nw/se` lồng vào chân tường góc `level04-west-ruin-north-wall-*`/`east-wall` (cột góc đỡ tường — kiến trúc đúng); (b) `level04-west-ruin-fallen-roof-slab` (xoay `rotation.x = -0.85`) rơi chéo qua ô cửa sổ `level04-west-ruin-window-sill` — đúng chủ đích "mái sập đổ qua cửa sổ"; (c) `level04-collapsed-wall-standing-stub-west` lồng `63%` vào `level04-collapsed-wall-rubble-berm` — trụ tường còn đứng cắm trong đống gạch vụn, hợp lý về thẩm mỹ phế tích. **Không có vật nào trong 5 chồng lấn này nằm trên `LEVEL_LINKS` segment `communal-yard-to-back-alley` / `back-alley-west-return-to-lane`**, đã xác minh bằng toạ độ. |
| `level-05 nha-ben-ao` | 24 | 0 | Sạch |
| `level-06 ben-ao` | 12 | 0 | Sạch |
| `level-07 mieu` | 34 | 1 (`ratio 0.73`, `rotted-plank-leaning` tựa vào `boundary-wall-side-west-north` tại `x ≈ -3.1..-3.4`, `z ≈ -0.5..-0.95`) | Chủ đích — tấm ván mục dựng nghiêng tựa tường bao, không chắn lối |
| `level-08 loi-ra` | 37 | 0 | Sạch |

Kết luận mục này: **không phát hiện lỗi hình học kiểu "cột xuyên ghế"** (overlap vô lý giữa hai vật thể độc lập không có quan hệ kiến trúc/vật lý) ở bất kỳ màn nào trong 8 màn. Mọi chồng lấn tỉ lệ cao đều là composite cảnh phế tích/đổ nát có chủ đích (cột-trong-tường, mái sập, rào đổ, ván tựa tường).

---

## 2. Kiểm toán hành lang thông thủy (`MIN_WALKABLE_CLEARANCE = 0.90 m`)

- Toàn bộ 10 `LEVEL_LINKS` trong `layout.ts` đã qua test tự động `keeps a walkable channel through every connecting corridor` (lấy mẫu từng `0.05 m` dọc bề ngang mỗi segment, dùng `world.colliders` thật) — **Exit 0**, không màn nào tái diễn kiểu lỗi "cụm cổng gãy chặn ngõ" của màn 4 trước đây.
- Đối chiếu thủ công các điểm biên nhạy cảm khác ngoài phạm vi test (nơi vật trang trí đặt sát mép `LEVEL_LINKS`/`LEVEL_ZONES`):
  - `level-04`: cụm phế tích (`westRuin`, `collapse`, hàng rào chuồng lợn `pen`, củi `firewood`, bánh xe `brokenWheel`) đều có toạ độ cục bộ `x ≤ 0.8` hoặc `z` nằm ngoài dải `[-11.2, -9.2]`/`[-16.2, -14.6]` của hai corridor liên quan — xác nhận không áp sát biên.
  - `level-01`: hai hàng rào tre (`SOUTH_FENCE_Z = -1.75`, `NORTH_FENCE_Z = 0.75`) chừa khoảng sân giữa `2.5 m ≥ 0.90 m`; corridor `lane-shoulder-to-gate-yard` (`z ∈ [0.4, 3.8]`) nằm phía bắc `NORTH_FENCE_Z`, không bị rào cắt ngang.
  - `level-05`: cửa trước/sau/trong nhà chỉ là khung tường mở (`doorwayFrame`), không có lá cửa — bề rộng thực đo `frontDoorMaxX - frontDoorMinX = 1.1 m` và `rearDoorMaxX - rearDoorMinX = 1.1 m`, đều `≥ 0.90 m`.
  - `level-07`: cửa miếu `doorHalfWidth = 0.57 m` → bề rộng thực `1.14 m ≥ 0.90 m`, không có lá cửa chắn.
  - `level-08`: cổng thoát có 2 cánh cổng tĩnh đã **được đặt sẵn ở trạng thái mở** (`buildGateLeaf` gán `rotation.y = swing` cố định `≈ 84°`/`≈ 98°`, label "Cánh cổng mục đã mở sẵn"), `Box3` được tính bằng `addColliderFrom(leaf)` **sau khi** áp góc xoay — collider khớp đúng hình học đã xoay, không lệch mesh. Phù hợp chủ đích "cổng đã mục, bật sẵn" (không phải cơ chế bản lề `E`/`Q`).
- **Không tìm thấy** hành lang nào có khoảng thông thủy `< 0.90 m` ngoài các đoạn đã được test tự động bao phủ.

---

## 3. Kiểm toán Cửa Bản lề `0°`/`18°`/`90°` — Phát hiện `P1`

`createDoor()` (`world/doors.ts`) — cơ chế bản lề thật với `Box3`/`occluders` đồng bộ theo góc xoay — **chỉ được dùng hai lần trong toàn bộ `createWorld()`**: `village-gate` và `house-front`, cả hai thuộc cảnh viết tay cũ (`world/index.ts`), **không file nào trong 8 file `levels/*.ts` gọi `createDoor`**. Các "cửa" trong 8 màn campaign thực chất là:

- `level-05 (nha-ben-ao)`: 3 khung cửa (`front`, `rear`, `inner`) dựng bằng `doorwayFrame()` — chỉ là lỗ hổng tường có khung gỗ trang trí, **không có lá cửa, không có collider chắn, không có occluder che tầm nhìn khi "đóng"**.
- `level-07 (mieu)`: cửa chính miếu cũng là khung tường mở tĩnh (`pierWidth`/`doorHalfWidth`), không có lá cửa.
- `level-08 (loi-ra)`: có lá cổng (`buildGateLeaf`) nhưng là **tĩnh, luôn ở trạng thái mở cố định**, không nhận input `E`/`Q`, không có 3 trạng thái góc.

**Tác động:** `docs/QUALITY-GATES.md` Gate 2 yêu cầu "nhà 2 phòng với cửa `0°`/`18°`/`90°`" là tiêu chí nghiệm thu bắt buộc. Nếu `level-05 (nhà bên ao)` được kỳ vọng là "nhà 2 phòng" đáp ứng tiêu chí này, **hiện trạng chưa đáp ứng**: không có cửa vật lý nào trong 8 màn mới dùng cơ chế bản lề đã có sẵn ở `doors.ts`. Đây không phải lỗi hình học (khung cửa 1.1 m vẫn thông thủy, không chắn lối, không vi phạm an toàn/công bằng) mà là **khoảng trống chức năng** so với bất biến kiến trúc — xếp mức `P1` vì chặn tiêu chí Gate 2 nếu phạm vi "cửa 3D" được kỳ vọng nằm trong các màn mới. Đề nghị `00` xác nhận với `02`/`03`: nếu cửa bản lề vẫn dự kiến ở cảnh nhà cũ (`village-house`/`house-front`) chứ không phải 8 màn mới thì có thể hạ xuống `P2`/ghi nhận là chưa trong phạm vi đợt này; nếu không, cần giao `03` gắn `createDoor()` vào ít nhất một khung cửa của `level-05` hoặc `level-07` trước khi đóng Gate 2 cho nội dung 8 màn.

---

## 4. Đồ thị ẩn nấp của thực thể ma (Ghost hiding graph)

Đã `grep` toàn bộ `src/ma-giau-lac/core/**` và `src/ma-giau-lac/world/**`: **chưa tồn tại** `core/ghost.ts`, `ghost-actor.ts`, hay bất kỳ cấu trúc "node ẩn nấp"/`doorId`-gated edge nào trong codebase hiện tại. AI ma (mục `core/ghost.ts` được mô tả trong `docs/ARCHITECTURE.md`) **chưa được triển khai**, kể cả trong 8 màn campaign. Do đó mục kiểm toán bắt buộc "mọi node ẩn nấp có ≥ 1 đường rút lui hợp lệ, cạnh qua cửa gắn đúng `doorId`" **không áp dụng được (N/A)** ở thời điểm kiểm toán này — không phải `CLEARED` theo nghĩa đã kiểm tra và sạch, mà là chưa có đối tượng để kiểm. Ghi nhận rõ để tránh hiểu nhầm là đã nghiệm thu AI ma cho 8 màn mới.

---

## 5. Nến / Nhang / Khói — `receiveShadow` & `outlineParameters`

Đã rà toàn bộ lệnh gọi `addCandleFlame`/`addIncenseEmber`/`addIncenseSmoke` trong `01-cong-tre.ts`, `03-san-dinh.ts`, `05-nha-ben-ao.ts`, `06-ben-ao.ts`, `07-mieu.ts`. **100% các mesh lửa nến/đầu nhang đỏ/khói hương đều có `castShadow = false`, `receiveShadow = false`, `userData.outlineParameters = { visible: false }`**, đúng bất biến. Không phát hiện vi phạm.

---

## 6. Mảng tối sau bàn thờ / điểm đọc manh mối (`< 0x383530`)

Vật liệu nền tường ngay sau bàn thờ/chỗ đọc manh mối ở `level-03` (`back-wall` dùng `P.concreteWall = 0x9b9487`, các mảng ố dùng `P.concreteMold = 0x3a3731` hoặc `P.charScar = 0x46423c`) và `level-07` (`shrine-inner-back-panel` dùng `P.concreteDark = 0x5d5950`, dải mốc `shrine-inner-back-mold-band` dùng `P.concreteMold = 0x3a3731`) đều có từng kênh màu **cao hơn** ngưỡng `0x383530` (`56, 53, 48`):

- `concreteMold = 0x3a3731` → `(58, 55, 49)` — cao hơn ngưỡng nhưng chỉ **+2/+2/+1** mỗi kênh, biên độ rất mỏng.

**Khuyến nghị `P2`:** biên độ `concreteMold` so với ngưỡng cấm quá mỏng (`≤ 2/255` mỗi kênh). Dưới hậu kỳ cel-shading lượng tử 3 bậc + sương mù/vignette tối và ánh sáng đèn pin là nguồn chính (Mục 4 `AGENTS.md`), giá trị hiển thị thực tế sau tonemap có thể tụt xuống dưới `0x383530` tại các mảng này dù giá trị vật liệu gốc đạt. Đây là tiêu chí **thị giác**, không thể kết luận chỉ bằng grep màu — đề nghị `03`/người dùng tự chụp ảnh gameplay thật tại `level-03 back-wall` và `level-07 shrine-inner-back-panel` dưới điều kiện đèn pin thực tế để xác nhận mảng mốc không bị ăn đen thành mảng tối phẳng che mất chi tiết bàn thờ/manh mối.

---

## 7. Tiếp đất (`min.y` vs mặt đỡ, sai số `≤ 0.01 m`)

Lấy mẫu các vật thể "đặt trên mặt sàn" rõ ràng (không phải vật treo tường/mái):

| Vật thể | Màn | Mặt đỡ | `min.y` tính toán | Đánh giá |
| --- | --- | --- | --- | --- |
| `level01-marker-pillar-*-flared-stone-footing` | `level-01` | `surfaceY` | `surfaceY - 0.03` (chân đế hình nón hơi cắm vào đất) | Chấp nhận được — kiểu dáng đế đá loe cố ý lún nhẹ vào nền, không phải "bay lơ lửng"/"chìm nửa thân" |
| `level01-torn-basket-standing` | `level-01` | `surfaceY` | khớp `surfaceY` (đáy hình trụ đặt tại `y=0.16` local, bán kính đáy tiếp xúc) | Đạt |
| `level04-collapsed-wall-standing-stub-west/east` | `level-04` | `groundY` | khớp `groundY` (box cao `1.45/1.95`, tâm `groundY+0.725/0.975`) | Đạt |
| `level08-gate-pillar-plinth-lower-*` | `level-08` | `groundY` | khớp `groundY + 0.075` trừ nửa chiều cao `0.15/2` = `groundY` | Đạt |

Không phát hiện vật thể tĩnh nào có khoảng hở nhìn thấy được (bay lơ lửng) hoặc chìm quá nửa thân so với mặt đỡ khai báo. **Lưu ý phạm vi:** đây là kiểm chứng toán học trên toạ độ khai báo trong mã nguồn, không thay thế xác nhận bằng ảnh chụp gameplay thật (mục 4 `AGENTS.md` yêu cầu nghiệm thu hình ảnh bằng mắt, không phải bằng grep).

---

## 8. Kết luận theo mức độ lỗi

- **`P0`:** Không có.
- **`P1`:**
  1. 8 màn campaign mới (`level-05`, `level-07`, `level-08`) không sử dụng cơ chế cửa bản lề thật `createDoor()` — mọi "cửa" chỉ là khung tường mở hoặc cổng tĩnh đã-mở-sẵn. Nếu Gate 2 kỳ vọng tiêu chí "nhà 2 phòng với cửa `0°/18°/90°`" áp dụng cho nội dung 8 màn này, tiêu chí chưa đạt. Cần `00` xác nhận phạm vi trước khi đóng Gate 2 cho nhánh nội dung này.
  2. Đồ thị ẩn nấp/rút lui của AI ma (`core/ghost.ts` theo kiến trúc) chưa tồn tại trong codebase — mục kiểm toán tương ứng là **N/A**, không được tính là đã `CLEARED`.
- **`P2`:**
  1. Biên độ màu `concreteMold (0x3a3731)` dùng làm mảng ố ngay sau bàn thờ/manh mối ở `level-03`/`level-07` chỉ cao hơn ngưỡng cấm `0x383530` vài đơn vị — cần xác nhận lại bằng ảnh chụp gameplay thật dưới hậu kỳ cel-shading/chiaroscuro.
  2. Nên bổ sung 1 test tự động quét liên tục toàn bộ chiều dài `HAMLET_LANE_RECT` (không chỉ các đoạn `LEVEL_LINKS`) để khóa vĩnh viễn bất biến "làn đường chính không bao giờ bị cụm vật thể trang trí (cũ hoặc mới) chặn", tránh tái diễn lỗi kiểu "cụm cổng gãy chặn ngõ màn 4".
  3. Đề nghị `00`/`03` xác nhận chủ đích rằng `village-gate` (cửa vật lý cũ ở ngưỡng lối vào xóm) và `level-01 (cổng tre)` mới (khu trang trí không cửa) là hai thực thể khác nhau trong cùng câu chuyện, tránh gây hiểu nhầm/trùng lặp nội dung khi polish.

**Kết luận chung cho 8 màn campaign (hình học thuần tuý, Mục 1–2 và 5–7):** `CLEARED`.
**Kết luận cho toàn bộ tiêu chí Gate 2 liên quan đến cửa bản lề và AI ma áp dụng lên 8 màn mới:** `NEEDS_FIX` (chưa có đối tượng để đạt tiêu chí, không phải đã kiểm và lỗi).
