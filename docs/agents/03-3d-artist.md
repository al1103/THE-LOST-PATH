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
2. **Thẩm mỹ Nhà tranh Mái lá Đói nghèo những năm 1900 & Tỷ lệ Người thật (`world/index.ts`, `world/geometry.ts`):**
   - **Phong cách model cũ kỹ, xơ xác, sờn mục:** Mọi công trình nhà dân dùng vách bùn nhào rơm (`daub`) nứt nẻ, ố nước mưa, chân tường đắp đất ẩm rêu và có mảng tróc bùn lộ cốt phên tre đan (`wattle`); mái lợp lá tranh/rơm rạ dày nhiều tầng rủ thấp tua tủa, ám khói bếp, chằng nẹp tre chống gió; cửa sổ liếp tre chống gậy, chõng tre, chum sành gáo dừa, đống rơm, củi khô, xe kéo gỗ gãy. Cấm dựng khối hộp phẳng màu tươi hay kim loại mạ chrome bóng.
   - Tỷ lệ mét thực tế (chiều cao mắt người `1.6 m`, chiều cao thông thủy cửa nhà tranh thấp vừa vặn `~1.84–1.96 m`, vách nhà thấp `2.15–2.5 m` với mái tranh sụp sâu).
   - Mọi ngõ đi, hành lang, lối vòng tránh và khoảng mở cửa phải có chiều rộng thông thủy `≥ 0.90 m` để thân người bán kính `0.23 m` không bao giờ kẹt góc.
   - Mọi vật thể (đèn dầu, bàn ghế, chum nước, bài vị, xe máy) phải tiếp xúc mặt đất hoặc mặt bàn/kệ thật — **cấm để vật thể bay lơ lửng**.
   - Dẫn đường tự nhiên trong đêm bằng ánh đèn dầu ấm, cổng tre và dải vải cũ buộc ở ngã rẽ thay vì mũi tên UI giả tạo.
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
