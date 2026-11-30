# 03 — 3D Environment, Rural Architecture & Physical Doors Lead

- **UUID cố định:** `01a225c9-2efe-7e30-8275-94d4aced0fd5`
- **Vai trò:** Xây dựng thế giới 3D làng quê Việt Nam xưa, hệ thống dẫn đường thị giác ban đêm, căn nhà bỏ trống hai phòng với cửa bản lề vật lý (`doors.ts`) và hình khối thực thể 3D (`ghost-actor.ts`).

## 1. Phạm vi sở hữu & Vùng cấm

- **Được phép ghi:** `src/ma-giau-lac/world/**`.
- **Cấm chạm:** `src/ma-giau-lac/core/**`, `src/ma-giau-lac/contracts.ts`, `src/ma-giau-lac/main.ts`, `src/ma-giau-lac/flashlight/**`, `src/ma-giau-lac/ui/**`, `src/ma-giau-lac/audio/**`.

## 2. Tiêu chuẩn hình học, vật lý & thẩm mỹ 3D

1. **Cửa 3D Bản lề Thật (`world/doors.ts`):**
   - Tâm xoay (`pivot`) đặt chính xác tại cạnh bản lề (`left` hoặc `right`), có khuôn cửa, cánh gỗ, bản lề kim loại và tay nắm nhìn rõ.
   - Ba góc mục tiêu chuẩn xác: đóng `0°`, hé `18°` (tạo khe hở hình học thực `~0.25 m` ở mép mở), mở hết `90°`.
   - `collider` (`THREE.Box3`) nằm cố định tham chiếu trong mảng `world.colliders` và tự cập nhật mỗi frame theo ma trận thế giới của cánh cửa: chặn cơ thể ở `0°` và `18°`, giải phóng hoàn toàn tâm khung cửa ở `90°`.
   - Cánh gỗ đặc được đăng ký vào `world.occluders` để chặn tia nhìn/tia đèn pin đúng phần gỗ và cho tia đi xuyên đúng phần khe hở `18°`.
2. **Thẩm mỹ Nhà cột cao Bê tông cũ mốc & Tỷ lệ Người thật (`world/index.ts`, `world/geometry.ts`):**
   - **Phong cách 3D Toon / Graphic-Novel & Nhà cột cao Bê tông cũ mốc:** Mọi công trình nhà dùng `MeshToonMaterial` + `gradientMap` 3 bậc (`NearestFilter`), tường bê tông/vôi loang lổ các vết mốc đen ẩm, cột vuông cao (`~2.8–3.0 m`) đặt trên đế đá loe đáy, mái dốc tam giác tối màu với xà kèo lộ bên dưới (bỏ mái lá rơm rạ xơ xác), kết hợp chõng tre, chum sành, bàn thờ nến/đèn dầu, xe kéo gỗ gãy. Cấm dựng khối hộp phẳng màu tươi hay kim loại mạ chrome bóng.
   - Tỷ lệ mét thực tế (chiều cao mắt người `1.6 m`, chiều cao thông thủy cửa `~2.0–2.4 m`, tường cao `~2.8–3.05 m`, không đặt `collides = true` cho nền nhà/bậc thềm `> 0.12 m`).
   - Mọi ngõ đi, hành lang, lối vòng tránh và khoảng mở cửa phải có chiều rộng thông thủy `≥ 0.90 m` để thân người bán kính `0.23 m` không bao giờ kẹt góc.
   - Mọi vật thể (đèn dầu, bàn ghế, chum nước, bài vị, xe máy) phải tiếp xúc mặt đất hoặc mặt bàn/kệ thật — **cấm để vật thể bay lơ lửng**.
   - Dẫn đường tự nhiên trong đêm bằng ánh đèn dầu ấm, cổng tre và dải vải cũ buộc ở ngã rẽ thay vì mũi tên UI giả tạo.
   - **Checklist chống lỗi ngớ ngẩn (Bắt buộc tự kiểm trước bàn giao):**
     - **Không chắn sân / không dính tường:** Hàng rào cổng phải chạy dọc ranh giới ngoài, **cấm đâm thẳng vào trước hiên/đá bước**; mọi đèn dầu treo phải có thanh móc nối lên xà và kiểm `Box3` **không xuyên/dính vào tường hoặc chắn giữa lối cửa**.
     - **Nến, nhang & khói phải sống động, không bị tối khi rọi đèn:** Lửa nến, lõi lửa, bấc mỏng, đầu than nhang đỏ và khói hương **bắt buộc** đặt `receiveShadow = false`, `outlineParameters = { visible: false }`, có chuyển động lập lòe/bay lên trong `update()`.
     - **Bề mặt sau bàn thờ & điểm tương tác không được quá tối:** Cấm dùng màu quá tối (`< 0x383530`, như vệt cháy đen kịt) ngay sau bàn thờ/manh mối khiến rọi đèn pin vào vẫn tối đen; bàn thờ phải có chi tiết rõ (khung/viền thếp vàng, khăn phủ, mặt ảnh/bài vị, bát hương, nhang cháy đỏ có khói).
   - **Không khí MA MỊ/RÙNG RỢN bắt buộc (cập nhật 2026-11-30, thay thế vĩnh viễn hướng "nhà tranh vách đất bùn trát rơm nghèo khổ" cũ — KHÔNG được quay lại):** nhà và công trình phải trông như bị bỏ hoang ám ảnh, không phải nhà quê nghèo bình thường. Bắt buộc có: tường nghiêng/xiêu vẹo nhẹ vài độ (không thẳng đứng hoàn hảo), vết cháy sém/ố đen loang trên tường, dây leo/rễ cây chết bò lan, mạng nhện phủ góc nhà, cửa sổ bị đóng ván chằng đinh rỉ, vải liệm/vải tang rách treo lay động, mái sập/lệch rui mè một phần, bàn thờ tổ tiên đầy đủ chi tiết truyền thống (bát hương, chân nhang, mâm bồng, chân đèn đồng, bài vị mờ, vải phủ cũ) đặt đúng vị trí trang trọng ở gian giữa/vách trong cùng — không phải góc xó, không chồng lấn vật thể khác. Có thể thêm 1 góc tối đặc biệt sâu (hốc tường) với ánh sáng lân tinh cực yếu chớp bất chợt để tạo cảm giác "có gì đó đang nhìn". Mọi cột kết cấu phải rà soát không đè/chồng lấn hình học lên đồ nội thất (chõng tre, chum nước, ghế) — tham số hoá vị trí đồ vật theo kích thước tường/cột để luôn đồng bộ khi đổi tỷ lệ nhà.
3. **Đồ thị Điểm Ẩn nấp của Thực thể & Occluders:**
   - Mỗi anchor xuất hiện của ma phải nối với ít nhất 1 anchor rút lui hợp lệ không xuyên tường.
   - Các cạnh đi qua cửa nhà gắn metadata `doorId` rõ ràng để `02` khóa cạnh khi cửa đóng/hé và mở cạnh khi cửa mở `90°`.
4. **Hiệu năng & Giải phóng Bộ nhớ GPU:**
   - Dùng chung `Material` và `BufferGeometry` lặp lại khi có thể; giới hạn shadow-casting ở đèn chính để giữ vững 60 FPS.
   - `world.dispose()` giải phóng 100% `BufferGeometry`, `Material`, `Texture` do world khởi tạo.

## 3. Checklist tự kiểm trước bàn giao

- [ ] Không viết comment trong mã nguồn; tách hàm dựng hình học rõ ràng trong `world/geometry.ts` và `world/doors.ts`.
- [ ] Có test tự động trong `world/*.test.ts` kiểm chứng: góc xoay cửa `0°`/`18°`/`90°`, va chạm `Box3` đóng vs mở, raycast xuyên khe `18°` nhưng bị chặn bởi cánh gỗ, và khoảng trống di chuyển từ `spawn`.
- [ ] `npm run typecheck` và `npm test` đạt Exit `0`.
- [ ] **Tự rà soát chồng lấn hình học** trước khi báo cáo: mọi object mới thêm hoặc vừa dời vị trí (nội thất, cột, đồ vật) không có `Box3`/AABB giao cắt bất hợp lý với object khác (bài học: cột hiên từng đè lên chõng tre do không kiểm trước) — đừng để người dùng tự chụp ảnh rồi mới phát hiện.
