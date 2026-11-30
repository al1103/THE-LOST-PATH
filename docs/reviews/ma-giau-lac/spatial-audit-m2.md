# Báo cáo Kiểm toán Không gian 3D & Công bằng — Mốc M2 (`MA GIẤU — LẠC`)

- **Người kiểm toán:** Agent 07 — Spatial Geometry, Sightline & Fairness Auditor (`01a22810-4b16-7a02-9c12-7b50c3020007`)
- **Ngày kiểm toán:** 2026-11-30
- **Phạm vi mã nguồn đã đọc:**
  - `src/ma-giau-lac/world/index.ts`
  - `src/ma-giau-lac/world/doors.ts`
  - `src/ma-giau-lac/core/player.ts`
  - `src/ma-giau-lac/world/world.test.ts`
  - `src/ma-giau-lac/world/doors.test.ts`
- **Lưu ý môi trường thực thi:** Lệnh `npm test` chưa thể chạy trực tiếp trong workspace hiện tại (`sh: vitest: command not found` do chưa cài `node_modules`); toàn bộ số liệu dưới đây được kiểm toán định lượng trực tiếp từ tọa độ, kích thước hình học và logic `Box3` trong mã nguồn.
- **Kết luận cuối cùng:** **`CLEARED`** *(Không phát hiện lỗi `P0` hoặc `P1`; ghi nhận 4 điểm `P2` ở rìa cảnh để `03` tinh chỉnh).*

---

## 1. Kiểm toán Lối đi Thông thủy & Collider Nền/Thềm (`spawn` → `inner-room`)

Tham số người chơi từ `src/ma-giau-lac/core/player.ts`:
- Bán kính cơ thể: `0.23 m` (đường kính `0.46 m`).
- Chiều cao mắt đứng: `1.60 m`; cúi: `0.95 m`.
- Ngưỡng gờ bước qua: `c.max.y <= 0.12 || c.min.y >= height` (chỉ collider có `max.y > 0.12 m` và `min.y < 1.60 m` mới chặn người chơi).

| Đoạn tuyến / Điểm nút | Tọa độ thế giới `(x, y, z)` | Yếu tố giới hạn & Collider | Khoảng thông thủy đo được | Yêu cầu | Đánh giá |
| --- | --- | --- | --- | --- | --- |
| `spawn` → `village-gate` | `(0, 1.6, 4.4)` → `(0, 1.6, -1.35)` | `broken-wooden-cart` ở `(-1.04, 0, 0.94)` (`max.x ≈ 0.00 m`); lối bên phải trống tới trụ cổng `x = +1.24 m` / mép đường `+1.95 m` | **`≥ 1.24 m`** | `≥ 0.90 m` | **ĐẠT** |
| Cửa `village-gate` (mở `90°`) | `(0, 0..1.88, -1.35)` | Hai trụ `gate-post-±1` (`x = ±1.42`, `r = 0.155`, nghiêng `0.018 rad`) giới hạn lòng cổng ở `x ∈ [-1.24, +1.24]`; hai cánh cửa xoay `±90°` về `z ∈ [-2.77, -1.35]` | **`2.48 m`** (cao `≥ 2.09 m` dưới đèn) | `≥ 0.90 m`, cao `> 1.60 m` | **ĐẠT** |
| Ngõ hàng rào sau cổng | `z ∈ [-2.25, -5.75]` | Hai hàng rào `bamboo-fence-*` tại `x = ±1.62` (`colliders = true`) | **`3.10 m`** | `≥ 0.90 m` | **ĐẠT** |
| Đường rẽ vào hiên nhà | `(2.32, 0, -2.7)` → `(3.8, 0, -4.62)` | Đá bước chân `max.y = 0.075 m` (`colliders = false`); hai cột hiên `house-porch-post-±1` tại `x = 3.8 ± 1.66` (`colliders = true`) | **`3.12 m`** | `≥ 0.90 m` | **ĐẠT** |
| Nền nhà, thềm hiên, ngưỡng cửa | `house` tại `(3.8, 0, -7.7)` | `house-earthen-mound-plinth` (`max.y = 0.20 m`), `house-porch-rammed-earth-step` (`max.y = 0.16 m`), `house-front-door-threshold` (`max.y = 0.24 m`) đều có **`colliders = false`** | Không có `Box3` sàn/thềm `max.y > 0.12 m` chặn lối | Không chặn lối vào nhà | **ĐẠT** |
| Cửa `house-front` (mở `90°`) | `(3.8, 0.18..1.90, -5.21)` | Khe tường `doorWidth = 1.08 m` (`x_local ∈ [-0.54, +0.54]`); cánh cửa rộng `0.98 m`, dày `0.08 m`, xoay `-90°` nằm ở `x_local ∈ [-0.53, -0.45]`; lintel `min.y = 1.96 m` | **`0.99 m`** (cao `1.96 m`) | `≥ 0.90 m`, cao `> 1.60 m` | **ĐẠT** |
| Cửa `inner-room` (mở `90°`) | `(3.8, 0.12..1.70, -8.32)` | Khe vách `interiorDoorWidth = 0.98 m` (`x_local ∈ [-0.49, +0.49]`); cánh cửa rộng `0.90 m`, dày `0.07 m`, xoay `+90°` nằm ở `x_local ∈ [+0.415, +0.485]`; lintel `min.y = 1.70 m` | **`0.905 m`** (cao `1.70 m`) | `≥ 0.90 m`, cao `> 1.60 m` | **ĐẠT** |

---

## 2. Kiểm toán Cửa Bản lề (`0°`, `18°`, `90°`) & Đồng bộ Mesh – `Box3` – `occluders`

Cả 3 cửa dùng chung `createDoor()` (`src/ma-giau-lac/world/doors.ts`):
- `refreshCollider()` gọi `group.updateWorldMatrix(true, true)` và `collider.setFromObject(panel)` sau mỗi bước `update()`.
- `spec.colliders` chứa `collider`; `spec.occluders` chứa chính `panel` (`THREE.Mesh`).

| Cửa (`DoorId`) | Kích thước cánh `(W × H × T)` | Trạng thái `0°` (Đóng) | Trạng thái `18°` (Hé `Q`) | Trạng thái `90°` (Mở `E`) | Đồng bộ `colliders` / `occluders` |
| --- | --- | --- | --- | --- | --- |
| `village-gate` (2 cánh) | `1.42 × 1.88 × 0.07 m` / cánh | Khép kín `x ∈ [-1.42, +1.42]`, chặn `0.23 m` & raycast | Mỗi cánh mở sâu `0.439 m` theo `-Z`, tạo khe giữa 2 mép `0.139 m`; `Box3` chặn thân người; `panel` cho tia nhìn xuyên khe giữa | Quay `-Z` áp trụ cổng, thông thủy **`2.48 m`** | **ĐẠT** (cả 2 `panel` đều trong `colliders[]` và `occluders[]`) |
| `house-front` | `0.98 × 1.72 × 0.08 m` | Chắn kín khung `1.08 m`, chặn `0.23 m` & raycast | Dịch chuyển đầu cánh `0.303 m` theo `+Z`, khe mở mép cửa `~0.25–0.318 m`; `Box3` phủ ngang khung chặn thân người; raycast xuyên đúng khe | Xoay `-90°` về `+Z`, thông thủy **`0.99 m`** | **ĐẠT** |
| `inner-room` | `0.90 × 1.58 × 0.07 m` | Chắn kín khung `0.98 m`, chặn `0.23 m` & raycast | Dịch chuyển đầu cánh `0.278 m` theo `+Z`, khe mở mép cửa `~0.25–0.28 m`; `Box3` chặn thân người; raycast xuyên đúng khe | Xoay `+90°` về `+Z`, thông thủy **`0.905 m`** | **ĐẠT** |

---

## 3. Kiểm toán Tiếp xúc Mặt đất / Bàn đỡ, Chất cảm 1900 & Đồ thị Thực thể

### 3.1. Tiếp xúc mặt đất / bàn đỡ (chuẩn sai số `≤ 0.01 m`)
- **Đạt chuẩn (`≤ 0.01 m`):**
  - `lane-cart-rut-*`: `min.y = 0.052 m` trên mặt đường `lane-packed-earth` (`max.y = 0.055 m`).
  - `gate-post-*`, `bamboo-fence-*`, `route-marker-well-*`: `min.y = 0.00–0.005 m` cắm vào mặt đường `0.055 m`.
  - `broken-wooden-cart`: bánh trái (`min.y ≈ -0.022 m`), bánh gãy phải (`min.y ≈ 0.00 m`) và đầu càng xe (`y ≈ 0.056 m`) chạm mặt đường `0.055 m`; `map-note` (`min.y ≈ 0.603 m`) đặt trên mặt ván xe (`0.5925 m`).
  - `house-clay-water-jar` (`min.y = 0.17 m`) và `house-bamboo-cot` (`min.y = 0.16 m`) tiếp xúc mặt thềm hiên `house-porch-rammed-earth-step` (`max.y = 0.16 m`).
  - `house-earthen-mound-plinth` (`min.y = -0.02 m`), `house-porch-rammed-earth-step` (`min.y = 0.00 m`), tường nhà (`min.y = 0.12 m` cắm vào nền `0.20 m`).
- **Sai lệch `P2` ở rìa cảnh (không chặn lối đi / không phá va chạm):** xem mục 4.

### 3.2. Chất cảm năm 1900 & Tầm đọc ban đêm
- Vật liệu dùng `matte()` với `roughness: 0.94 ≥ 0.85`, `metalness: 0.03`, kết hợp procedural `DataTexture` (`daub`, `thatch`, `wattle`, `timber`, `earth`). Không có vật thể hiện đại hay bề mặt kim loại/nhựa bóng.
- Tầm đọc trong đêm: từ `spawn` (`z = 4.4`) nhìn thấy trực tiếp đèn dầu cổng làng (`z = -1.35`) và họa đồ giấy dó; qua cổng thấy đèn dầu hiên nhà (`z = -4.96`) và đèn dầu cột chỉ đường có dải vải (`z = -10.0`). **Đạt.**

### 3.3. Đồ thị Ẩn nấp & Đường rút lui của Thực thể
- Trong `src/ma-giau-lac/world/` hiện mới có `index.ts` và `doors.ts`; **chưa có** `ghost-actor.ts` hay đồ thị node/edge ẩn nấp của thực thể. Hạng mục này sẽ được kiểm toán chính thức ở mốc tiếp theo khi tích hợp AI thực thể.

---

## 4. Danh sách Vấn đề (`P0` / `P1` / `P2`)

- **`P0` (Chặn mốc):** *Không có.*
- **`P1` (Chặn mốc):** *Không có.*
- **`P2` (Khuyến nghị sửa để hoàn thiện thẩm mỹ hình học):**
  1. **`P2-01` — Đống củi hở nền đất:** Trong `src/ma-giau-lac/world/index.ts` dòng 787, `house-firewood-stack` đặt tại local `[-2.35, 0.16, 2.74]` (nằm ngoài mép thềm hiên `x = -2.10` và ngoài mép nền nhà `z = +2.63`), làm đáy hàng củi (`y = 0.158 m`) lơ lửng phía trên mặt đất `village-ground` (`y = -0.065 m`) khoảng `0.22 m`. Đề xuất giao `03`: hạ `y` về `-0.065 m` hoặc dịch vào trong mép nền/hiên (`x = -1.90, z = 2.68`).
  2. **`P2-02` — Vật thể rìa đất hở `6.5–7.0 cm`:** `village-ground` nằm ở `y = -0.065 m`, nhưng `yard-old-haystack` (`[8.1, 0, -6.2]`, dòng 871), `tree()` (dòng 885), `bananaPlant()` (dòng 910) và `distant-village-hut-*` (dòng 949) đặt gốc ở `y = 0`, khiến `min.y` hở khỏi mặt cỏ `0.065–0.070 m`. Đề xuất giao `03`: đặt `group.position.y = -0.065` cho các cụm ngoài đường đất.
  3. **`P2-03` — Lá sen nổi nhẹ trên mặt ao:** Trong `src/ma-giau-lac/world/index.ts` dòng 865, `pond-lily-pad-*` đặt ở `y = 0.12 m` trong khi `pond-water` ở `y = 0.09 m` (lệch `0.03 m > 0.01 m`). Đề xuất giao `03`: hạ `pad.position.y` về `0.095 m`.
  4. **`P2-04` — Tham chiếu đại diện cổng đôi:** `doorRuntimes['village-gate']` (dòng 374–377) chỉ gán `leaf` và `collider` trỏ tới cánh trái `gateLeaves[0]`; không ảnh hưởng `colliders[]` hay `occluders[]` (vì cả 2 cánh đều đã đăng ký), nhưng nên lưu ý nếu có logic đọc trực tiếp `doorRuntimes['village-gate'].collider`.

