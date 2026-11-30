# Báo cáo Kiểm toán Hình học, Tầm nhìn & Vật liệu — MA GIẤU — LẠC (`M2`)

- **Người thực hiện:** Agent 07 — Spatial Geometry, Sightline & Fairness Auditor
- **Phạm vi kiểm toán:** `src/ma-giau-lac/world/index.ts`, `src/ma-giau-lac/world/doors.ts`, `src/ma-giau-lac/flashlight/index.ts`, `src/ma-giau-lac/main.ts`
- **Phương pháp:** Đọc trực tiếp toàn bộ mã nguồn và đo đạc `THREE.Box3(..., true)` / thuộc tính `Material` trên runtime Three.js bằng `npx tsx` (81 colliders, 376 occluders).
- **Kết luận chung:** **`CLEARED`** *(Tái kiểm toán sau vòng sửa: toàn bộ 11 lỗi `P1` và 5 lỗi `P2` đã được khắc phục sạch, 0 lỗi `P0`/`P1` còn tồn đọng).*

---

## 0. Kết quả Tái kiểm toán (Sau vòng sửa)

| Hạng mục | Kết quả đo thực tế sau sửa | Trạng thái |
| --- | --- | --- |
| #1 `house-yard-stepping-stone-0..4` | `z ∈ [-4.08, -1.77]`, `min.y = -0.065`, `intersectsPorch = false`, `intersectsPlinth = false` | **FIXED** |
| #2 `house-door-hanging-shroud` | `z ∈ [2.5744, 2.6056]` (trước mặt tường `z_max = 2.51` và cột cửa `z_max = 2.55`) | **FIXED** |
| #3 `house-eave-fascia-front` vs `timber` | `z ∈ [3.06, 3.22]` vs `z ∈ [2.92, 3.04]` (tách nhau `0.02 m`, hết Z-fighting) | **FIXED** |
| #4 Cửa `house-front` khi đóng `0°` | Lá cửa `x ∈ [-0.5644, 0.54]` khớp mép trong khung cửa `±0.54`, hết khe hở `5 cm` | **FIXED** |
| #5 Đèn dầu cổng & cột chỉ đường | Có `gate-warm-lantern-hanger` (`y ∈ [3.14, 3.32]`) & `route-marker-oil-lantern-hanger` (`y ∈ [1.2061, 1.4835]`) | **FIXED** |
| #6 Hàng rào tre ngoài lề đường | `bamboo-fence-post-*-1..2`, `slat-*-2..8`: `min.y = -0.067..-0.0658` (lệch `≤ 0.002 m` so với `ground -0.065`) | **FIXED** |
| #7 Mặt nước ao & lá sen | `pond-earth-bank` `max.y = 0.02`, `pond-water` `y = 0.025` (`Δy = +0.005 m ≤ 0.01 m`), `pond-lily-pad-0` `y = 0.03` | **FIXED** |
| #8 & #14 Bánh xe kéo (`precise = true`) | `cart-wooden-wheel-left` & `cart-broken-wheel-right`: cả hai có `min.y = 0.0550` (`Δy = 0.000 m` trên `lane 0.055`) | **FIXED** |
| #9 Vật phát sáng (`lanternFlame`, `haunterGlint`, `torch-emitter`) | Đều có `receiveShadow = false`, `depthWrite = false`, `outlineParameters.visible = false` | **FIXED** |
| #10 `torch-glass-lens` | Đã loại bỏ hoàn toàn `MeshStandardMaterial` (`0` mesh dùng `MeshStandardMaterial` trong toàn scene) | **FIXED** |
| #11 `world.dispose()` | Đã gọi `moon.dispose()`, `hemiLight.dispose()`, `item.light.dispose()`, và xóa sạch `lanternLights`/`candleFlames`/`incenseEmbers`/`incenseSmoke` | **FIXED** |
| #12 `house-front-door-frame` vs `door-post` | `house-door-post-1` dời ra `x ∈ [0.63, 0.79]`, không còn lồng trùng vào khung cửa `[0.54, 0.63]` | **FIXED** |
| #13 `route-marker-well-stone-1` | `max.x = 0.9932`, lối bên phải tới mép đường `1.95` rộng `0.9568 m ≥ 0.90 m` | **FIXED** |
| #14 `house-clay-water-jar` | `min.y = 0.1600` (khớp `porchTop = 0.16`, `Δy = 0.000 m`) | **FIXED** |
| #15 Màu tối `< 0x353535` | `sootStone`, `boardedPlankMat`, `deadVine`, `rubber` đã nâng sáng `≥ 0x353535` | **FIXED** |
| #16 `canvas` `pointerdown` listener | `main.ts:467` đã gọi `canvas.removeEventListener('pointerdown', onPointerDown)` trong `stop()` | **FIXED** |

---

## 1. Bảng đo đạc định lượng (`Box3` & Thông thủy — Trước vòng sửa)

### 1.1. Tiếp đất (`min.y` so với mặt đỡ chuẩn)

Mặt đỡ chuẩn: `village-ground` tại `y = -0.065`; `lane-packed-earth` & `lane-left/right-verge` tại `y = 0.055`; trong `village-house` (local): `floorTop = 0.20`, `porchTop = 0.16`, `altar shelfTopY = 0.95` (`1.15` trong local nhà).

| Cụm / Vật thể | Vị trí `(x, y, z)` | `Box3.min.y` đo được | Mặt đỡ (`y`) | Sai số (`Δy`) | Đánh giá |
| --- | --- | --- | --- | --- | --- |
| `bamboo-fence-post-*-1..2`, `slat-*-2..8` | `x = ±2.4..±4.9, z = -1.35` | `-0.0020` | `-0.065` (ground) | `+0.063 m` | **Lơ lửng (`P1`)** |
| `cart-broken-wheel-right` | `[-0.92, 0.005, 1.25]` | `+0.0050` | `+0.055` (lane) | `-0.050 m` | **Chìm vào đường (`P1`)** |
| `cart-wooden-wheel-left` | `[-1.96, 0.0367, 1.00]` | `+0.0367` | `+0.055` (lane) | `-0.0183 m` | **Chìm nhẹ (`P2`)** |
| `gate-warm-lantern-cage` | `[0, 2.91, -1.35]` | `max.y = 3.115` | `3.285` (crossbar min) | `-0.170 m` | **Lơ lửng không móc (`P1`)** |
| `route-marker-oil-lantern-cage` | `[0.25, 0.96, -9.83]` | `max.y = 1.165` | `1.4475` (crossbar min) | `-0.2825 m` | **Lơ lửng không móc (`P1`)** |
| `pond-water` & `pond-lily-pad-*` | `[-7.4, 0.09, -10.2]` | `+0.0900` | `+0.080` (`pond-earth-bank` max) | `+0.010 m` | **Nổi trên mô đất (`P1`)** |
| `house-clay-water-jar` | `[-2.85, 0.16, 3.12]` (house) | `+0.1700` (house) | `+0.160` (`porchTop`) | `+0.010 m` | Sát ngưỡng (`P2`) |
| `house-bamboo-cot` | `[2.4, 0.16, 3.04]` (house) | `+0.1600` (house) | `+0.160` (`porchTop`) | `0.000 m` | Đạt |
| `house-altar-*` (bình, bát hương, nến, mâm, gương) | `[0, 0.2, -3.68]` (house) | `+1.1500` (house) | `+1.150` (shelf top) | `0.000 m` | Đạt |
| `yard-old-haystack` | `[9.4, -0.065, -5.4]` | `-0.0700` | `-0.065` (ground) | `-0.005 m` | Đạt (`≤ 0.01 m`) |
| Trees & Bananas (6 cụm) | Nhiều vị trí | `-0.0650` | `-0.065` (ground) | `0.000 m` | Đạt |
| `distant-village-hut-0..2` | `z = -18.8..-23.4` | `-0.065` (wall) / `-0.285` (móng) | `-0.065` (ground) | `0.000 m` | Đạt |

### 1.2. Cửa bản lề (`village-gate` & `house-front`)

| Cửa | Trạng thái | Khoảng thông thủy / Khe hở | Va chạm `Box3` & Occluder | Đánh giá |
| --- | --- | --- | --- | --- |
| `village-gate` | `0°` (đóng) | Khe giữa 2 cánh `0.000 m` | Chặn kín; `leaf` nằm trong `occluders` | Đạt |
| `village-gate` | `18°` (hé `Q`) | Khe giữa 2 cánh: `Δx = 0.117 m`, `Δz = 0.439 m` | `Box3` chặn thân (`0.23 m`); ray qua khe xuyên được | Đạt |
| `village-gate` | `90°` (mở `E`) | Lòng thông thủy `2.77 m ≥ 0.90 m` | `Box3` xoay gọn sang hai bên | Đạt |
| `house-front` | `0°` (đóng) | **Khe hở `0.05 m` mỗi bên** giữa lá cửa (`0.98 m`) và khung (`1.08 m`) | Tia nhìn/đèn pin lọt khe khi cửa đang đóng! | **Lỗi `P1`** |
| `house-front` | `18°` (hé `Q`) | Khe mở chéo cạnh cửa–khung `≈ 0.262 m` | Chặn thân (`0.23 m`), tia nhìn qua khe hợp lệ | Đạt |
| `house-front` | `90°` (mở `E`) | Lòng thông thủy `0.99 m ≥ 0.90 m` | `Box3` xoay gọn ra hiên (`x ∈ [-0.53, -0.45]`) | Đạt |

---

## 2. Danh sách lỗi phát hiện (`P0` / `P1` / `P2`)

### Mức `P1` — Cần sửa trước khi qua Gate 2/3

1. **[P1] Đá bước chân (`house-yard-stepping-stone-2..4`) đâm xuyên bậc hiên và chìm trong nền nhà**
   - **Tệp:** `src/ma-giau-lac/world/index.ts:1257-1269` (giao `03`)
   - **Chi tiết & Tọa độ:**
     - `house-porch-rammed-earth-step` chiếm `z ∈ [-5.360, -4.202], y ∈ [-0.404, 0.234]`; `house-earthen-mound-plinth` chiếm `z ∈ [-12.135, -5.067]`.
     - `house-yard-stepping-stone-2` (`z ∈ [-4.39, -3.70]`) cắt vào mép hiên; `stone-3` (`x ∈ [2.77, 3.51], z ∈ [-5.10, -4.36], max.y = 0.075`) và `stone-4` (`x ∈ [3.03, 3.79], z ∈ [-5.79, -5.03], max.y = 0.075`) **nằm lọt hoàn toàn bên trong khối bậc hiên và nền nhà**, bị chôn vùi không thể nhìn thấy.

2. **[P1] Vải rủ trước cửa (`house-door-hanging-shroud`) cắt xuyên tường và cột cửa nhà**
   - **Tệp:** `src/ma-giau-lac/world/index.ts:1012-1014` (giao `03`)
   - **Chi tiết & Tọa độ (local nhà):**
     - `house-door-hanging-shroud` có `Box3` `x ∈ [0.6342, 1.1458], y ∈ [1.62, 2.52], z ∈ [2.4235, 2.5165]`.
     - `house-front-wall-right` chiếm `x ∈ [0.67, 3.43], z ∈ [2.29, 2.51]` và `house-door-post-1` chiếm `x ∈ [0.51, 0.67], z ∈ [2.37, 2.55]`. Tấm vải bị cắt nửa thân vào mặt tường và cột bê tông.

3. **[P1] Hai thanh diềm mái trước (`house-eave-fascia-front` & `house-eave-fascia-timber-front`) chồng lấn nhau**
   - **Tệp:** `src/ma-giau-lac/world/index.ts:779` và `1062` (giao `03`)
   - **Chi tiết & Tọa độ (local nhà):**
     - `house-eave-fascia-front`: `y ∈ [3.05, 3.19], z ∈ [3.06, 3.22]`.
     - `house-eave-fascia-timber-front`: `y ∈ [3.065, 3.175], z ∈ [2.98, 3.10]`.
     - Chồng lấn hình học tại `z ∈ [3.06, 3.10]` gây Z-fighting dọc toàn bộ mặt tiền mái hiên.

4. **[P1] Cửa `house-front` hở khe `5 cm` hai bên khi đang đóng (`0°`)**
   - **Tệp:** `src/ma-giau-lac/world/index.ts:718, 964-965, 989-993` (giao `03`)
   - **Chi tiết:** Khung cửa `house-front-door-frame-left/right` đặt mép trong tại `x = ±0.54` (lọt lòng `1.08 m`), nhưng lá cửa `house-front` chỉ rộng `doorWidth - 0.1 = 0.98 m` (`x ∈ [-0.49, 0.49]`). Khi đóng `0°`, tia nhìn và ánh sáng đèn pin có thể lọt qua khe hở `0.05 m` ở cả hai cạnh bên.

5. **[P1] Hai đèn dầu (`gate-warm-lantern`, `route-marker-oil-lantern`) bay lơ lửng không có móc/dây treo**
   - **Tệp:** `src/ma-giau-lac/world/index.ts:488-491` và `1146, 1166-1170` (giao `03`)
   - **Chi tiết:**
     - `gate-warm-lantern-cage` (`max.y = 3.115`) cách `gate-crossbar-lantern-hanger` (`min.y = 3.285`) một khoảng trống **`0.170 m`** không có dây/thanh treo (khác với `house-porch-oil-lantern-hanger` có thanh sắt nối).
     - `route-marker-oil-lantern-cage` (`max.y = 1.165`) cách `route-marker-well-crossbar` (`min.y = 1.4475`) khoảng trống **`0.2825 m`** không có dây/móc nối.

6. **[P1] Hàng rào tre ngoài lề đường (`bamboo-fence-post-*-1..2`, `slat-*-2..8`) lơ lửng trên mặt đất**
   - **Tệp:** `src/ma-giau-lac/world/index.ts:474-486` (giao `03`)
   - **Chi tiết:** Các cọc và nan tre đặt ở `min.y ≈ 0.00`, nhưng ngoài phạm vi đường mòn (`|x| > 2.26`) mặt đất `village-ground` nằm ở `y = -0.065`. Các cọc `x = ±2.80, ±4.05` và nan rào ngoài bị **lơ lửng `+0.063 m` (`6.3 cm`)** trên không.

7. **[P1] Mặt nước ao (`pond-water`) và lá sen (`pond-lily-pad-*`) nổi lơ lửng trên mô đất (`pond-earth-bank`)**
   - **Tệp:** `src/ma-giau-lac/world/index.ts:1183-1199` (giao `03`)
   - **Chi tiết:** `pond-earth-bank` có `max.y = 0.08`, trong khi `pond-water` đặt phẳng ở `y = 0.09` và `pond-lily-pad-*` ở `y = 0.095`, không có lòng trũng hay bờ đắp cao hơn mặt nước (`+0.01 m` nổi trên mô đất).

8. **[P1] Bánh xe gãy (`cart-broken-wheel-right`) chìm `5 cm` xuống mặt đường mòn**
   - **Tệp:** `src/ma-giau-lac/world/index.ts:631-637` (giao `03`)
   - **Chi tiết:** `cart-broken-wheel-right` có `min.y = 0.005` trên nền đường `lane-packed-earth` (`y = 0.055`), bị chìm `0.050 m` vào mặt đường.

9. **[P1] Vật phát sáng (`lanternFlame`, `haunterGlint`, `torch-emitter`) còn `receiveShadow = true` và `depthWrite: true` nên bị vẽ viền mực đè lên**
   - **Tệp:** `src/ma-giau-lac/world/index.ts:319, 392, 410-413, 948-951` (giao `03`) và `src/ma-giau-lac/flashlight/index.ts:42, 48, 179` (giao `04`)
   - **Chi tiết:**
     - `gate-warm-lantern-flame`, `house-porch-oil-lantern-flame`, `route-marker-oil-lantern-flame` (`lanternFlameMat`) và `house-watching-glint-*` (`haunterGlint`) đều có `receiveShadow = true` (do hàm `mesh()` gán mặc định) và `depthWrite: true` trên vật liệu. Do `main.ts:436-447` chỉ ẩn `outlineParameters.visible === false` khỏi pass `normalTarget` chứ không ẩn khỏi `beautyTarget`, `depthWrite: true` vẫn ghi vào `tDepth` và bị `inkSepiaPass` vẽ viền mực đen đè lên.
     - `torch-emitter` (`flashlight/index.ts:179`) có `receiveShadow = true`, `depthWrite: true`, và thiếu `userData.outlineParameters = { visible: false }`.

10. **[P1] Còn sót `MeshStandardMaterial` trên thấu kính đèn pin (`torch-glass-lens`)**
    - **Tệp:** `src/ma-giau-lac/flashlight/index.ts:214-225` (giao `04`)
    - **Chi tiết:** `glass` vẫn dùng `new THREE.MeshStandardMaterial(...)` thay vì `MeshToonMaterial`/`MeshBasicMaterial`, đồng thời `glassMesh` kế thừa `receiveShadow = true` từ `mesh()`.

11. **[P1] `world.dispose()` chưa gọi `.dispose()` cho `DirectionalLight` (`moon`), `HemisphereLight`, các `PointLight`, và chưa xóa mảng tham chiếu nội bộ**
    - **Tệp:** `src/ma-giau-lac/world/index.ts:420-430, 1384-1399` (giao `03`)
    - **Chi tiết:** `world.dispose()` gọi `scene.clear()` nhưng bỏ qua `moon.dispose()` (giải phóng `shadow.map` RenderTarget `1024×1024`), `hemiLight.dispose()`, `item.light.dispose()` cho `lanternLights`, và không `.length = 0` trên `lanternLights`, `candleFlames`, `incenseEmbers`, `incenseSmoke`.

---

### Mức `P2` — Cần dọn sạch để đạt chuẩn hoàn thiện

12. **[P2] Khung cửa gỗ (`house-front-door-frame-left/right`) lồng trùng vào cột cửa bê tông (`house-door-post-*`)**
    - **Tệp:** `src/ma-giau-lac/world/index.ts:961, 964-965` (giao `03`)
    - **Chi tiết (local nhà):** `house-door-post--1` (`x ∈ [-0.67, -0.51], z ∈ [2.37, 2.55]`) bao trọn `house-front-door-frame-left` (`x ∈ [-0.63, -0.54], z ∈ [2.37, 2.55]`), gây Z-fighting trên mặt trước/sau khung cửa.

13. **[P2] Đá chặn bên cột chỉ đường (`route-marker-well-stone-1`) thu hẹp lối nhìn bên phải đường mòn**
    - **Tệp:** `src/ma-giau-lac/world/index.ts:1142, 1175-1177` (giao `03`)
    - **Chi tiết:** `route-marker-well` đặt tại `x = 0.25, z = -10.0`; `route-marker-well-stone-1` chiếm tới `x = 1.1532`, khiến phần đường mòn bên phải (`x = 1.95`) chỉ còn rộng `0.797 m < 0.90 m` (dù không có collider).

14. **[P2] Chum nước (`house-clay-water-jar`) hở `0.01 m` và bánh trái xe kéo (`cart-wooden-wheel-left`) chìm `0.018 m`**
    - **Tệp:** `src/ma-giau-lac/world/index.ts:1075, 1085-1086` và `631-634` (giao `03`)
    - **Chi tiết:** `jarProfile[0].y = 0.01` làm chum cách mặt hiên `0.010 m`; `cart-wooden-wheel-left` có `min.y = 0.0367` trên mặt đường `0.055`.

15. **[P2] Màu tối `< 0x353535` trên một số vật liệu không có texture hoặc chi tiết tay cầm**
    - **Tệp:** `src/ma-giau-lac/world/index.ts:294-296, 316, 374, 378-379, 387, 390-391` và `src/ma-giau-lac/flashlight/index.ts:38` (giao `03`, `04`)
    - **Chi tiết:** Ngoài đất/đường/tán cây/chữ viết/vết cháy (`village-ground` `0x11110f`, `lane-packed-earth` `0x1c1915`, `ink` `0x2e251c`, `ashPile` `0x191713`), các vật liệu `sootStone` (`0x312e29` — bát hương, đá chân cổng), `boardedPlankMat` (`0x241d15`), `deadVine` (`0x241f16`), `rubber` (`0x32281f` trên công tắc/gioăng đèn pin) đều `< 0x353535`, dễ bết đen hoàn toàn khi đi qua bảng lượng tử hoá cel-shading trong `inkSepiaPass`.

16. **[P2] `pointerdown` listener trên `canvas` chưa gỡ tường minh trong `main.ts:stop()`**
    - **Tệp:** `src/ma-giau-lac/main.ts:375, 457-480` (giao `02`)
    - **Chi tiết:** `canvas.addEventListener('pointerdown', ...)` không lưu handler để gọi `removeEventListener` trong `stop()` trước `canvas.remove()`.

---

## 3. Phân công xử lý đề xuất cho `00 Coordinator`

- **Giao Agent `03` (`world/**`):** Lỗi `P1` #1, #2, #3, #4, #5, #6, #7, #8, #9 (phần `world`), #11 và `P2` #12, #13, #14, #15 (phần `world`).
- **Giao Agent `04` (`flashlight/**`):** Lỗi `P1` #9 (`torch-emitter`), #10 (`torch-glass-lens`) và `P2` #15 (`rubber`).
- **Giao Agent `02` (`main.ts`):** Lỗi `P2` #16 (`pointerdown` cleanup).
