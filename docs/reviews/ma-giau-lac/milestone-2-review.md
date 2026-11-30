# Biên bản Kiểm duyệt Cổng Mốc 2 (Milestone 2 Review) — MA GIẤU — LẠC

- **Người kiểm duyệt:** Agent 08 — Independent Milestone Gate & Code Reviewer (`01a22810-4b16-7a03-9c13-8c60d4030008`)
- **Ngày kiểm duyệt:** 2026-11-30
- **Phạm vi kiểm duyệt:** Đợt sửa collider nhà (`village-house`), bài test chéo `02 × 03`, nâng cấp `scripts/gate.mjs`, và đối chiếu báo cáo kiểm toán của Agent 07 (`docs/reviews/ma-giau-lac/spatial-audit-m2.md`).
- **Kết luận cuối cùng:** **`BLOCKED`**

---

## 1. Kết quả Thực thi Lệnh Kiểm tra Thực tế (`scripts/gate.mjs`)

| Hạng mục | Lệnh thực thi | Kết quả | Ghi chú |
| --- | --- | --- | --- |
| Hợp đồng UI (`04`) | `node scripts/gate.mjs ui` | **Exit 0 (ĐẠT)** | `check-ui.mjs` xác nhận nhãn tiếng Việt, phase actions, snapshot fields, accessibility và offline styling đạt chuẩn. |
| Kiểu TypeScript | `node scripts/gate.mjs typecheck` | **Exit 1 (CHƯA CHẠY ĐƯỢC)** | `sh: tsc: command not found` (thiếu `node_modules` trong workspace). |
| Unit test & Test chéo `02 × 03` | `node scripts/gate.mjs unit` | **Exit 1 (CHƯA CHẠY ĐƯỢC)** | `sh: vitest: command not found` (thiếu `node_modules` trong workspace). |
| Hành trình E2E (`05`) | `node scripts/gate.mjs e2e` | **Exit 1 (CHƯA CHẠY ĐƯỢC)** | `sh: vite: command not found`, `playwright` không khởi động được `webServer`. |
| Kiểm toán hình học (`07`) | Đọc `docs/reviews/ma-giau-lac/spatial-audit-m2.md` | **CLEARED** | 0 `P0`, 0 `P1`, 4 `P2` ở rìa cảnh (cũng ghi nhận chưa chạy được `npm test` do thiếu `node_modules`). |

---

## 2. Thẩm định 6 Trục Bắt buộc (`docs/agents/08-gate-reviewer.md` & `docs/QUALITY-GATES.md`)

1. **Bất biến Cửa `0°` / `18°` / `90°`, Ưu tiên `E` vs `Q` & Tương thích `PlayerController` (`02 × 03`):** **ĐẠT (trên mã nguồn)**
   - `src/ma-giau-lac/world/doors.ts:116-119`: Cửa xoay bản lề đúng `0°` / `18°` / `90°`, `refreshCollider()` gọi `group.updateWorldMatrix(true, true)` và đồng bộ `collider.setFromObject(panel)` cùng `occluders`.
   - `src/ma-giau-lac/main.ts:136-138,175-181`: Nhấn `E` hủy `peekingDoorId = null` và mở thẳng `90°`; nhấn `Q` chỉ kích hoạt hé khi `!state.doors[promptTarget.id].open`.
   - `src/ma-giau-lac/world/index.ts:491,509,550`: Các khối nền nhà (`house-earthen-mound-plinth`), thềm hiên (`house-porch-rammed-earth-step`), và ngưỡng cửa (`house-front-door-threshold`) đều đặt `collider = false`, không còn chặn bước chân `PlayerController` (`src/ma-giau-lac/core/player.ts:132`).
   - `src/ma-giau-lac/world/world.test.ts:173-207`: Đã bổ sung test chéo `PlayerController` + `advancePlayer` đi qua `village-gate`, `house-front`, `inner-room` tới `z < -8.8` khi cửa mở và bị chặn khi cửa đóng.

2. **Cô lập Save (`ma-giau-lac-save-v1`):** **ĐẠT**
   - `src/ma-giau-lac/core/state.ts:14-16,102-110`: Khóa duy nhất `ma-giau-lac-save-v1`, xác thực `product === 'ma-giau-lac'`, `version === 1`, và toàn bộ cấu trúc `isRunState`. `peekingDoorId` không nằm trong `RunState`/`SaveData`.

3. **Giải phóng Tài nguyên (`dispose()` / `stop()`):** **ĐẠT (kèm 1 ghi nhận `P2`)**
   - `src/ma-giau-lac/world/index.ts:984-999` và `src/ma-giau-lac/world/doors.ts:121-131`: Thu hồi đầy đủ `BufferGeometry`, `Material`, `Texture`, `doorRuntimes`, `colliders`, `occluders`, `targets`.
   - `src/ma-giau-lac/main.ts:267-284`: `stop()` hủy `requestAnimationFrame`, gọi `detachPlayer()`, gỡ listener trên `window`, giải phóng `flashlight`, `world`, `audio`, `ui`, `renderer` và xóa DOM nodes.

4. **An toàn Offline `file://` & Không URL mạng ngoài:** **ĐẠT**
   - Quét `src/ma-giau-lac/`, `index.html`, `electron/` không phát hiện liên kết `http://`, `https://` hay `@import` từ mạng ngoài (chỉ có CSP local dev `127.0.0.1` trong `index.html:8`).

5. **Quy chuẩn Code Sạch (Không comment thừa):** **ĐẠT trên các tệp đợt sửa**
   - Các tệp `scripts/gate.mjs`, `src/ma-giau-lac/world/index.ts`, `src/ma-giau-lac/world/world.test.ts`, `src/ma-giau-lac/core/player.ts`, `src/ma-giau-lac/core/state.ts` sạch comment.

6. **Độ đầy đủ Kiểm thử Thực tế & Phạm vi Gate 2:** **CHƯA ĐẠT (Chặn mốc)**
   - Thiếu bằng chứng chạy thực tế của `typecheck`, `unit`, và `e2e` trên mã hiện hành do môi trường thiếu `node_modules`.
   - Ngoài ra, theo `docs/QUALITY-GATES.md` Mục 2, **Gate 2** yêu cầu hoàn thiện và kiểm định cả hệ thống ma (`ghost-actor.ts`, `core/ghost.ts`, `core/progression.ts`), hiện chưa có trong `src/ma-giau-lac/` (như Agent 07 đã ghi nhận tại `docs/reviews/ma-giau-lac/spatial-audit-m2.md:65`).

---

## 3. Phân loại Vấn đề (`P0` / `P1` / `P2`)

### `P0` — Chặn tuyệt đối (Blocker)
- **`P0-01` — Thiếu bằng chứng chạy thực tế `typecheck`, `unit`, `e2e`:**
  - **Vị trí:** `scripts/gate.mjs:48-51`, `package.json`
  - **Chi tiết:** Chạy `node scripts/gate.mjs typecheck unit e2e` thất bại với Exit `1` (`tsc: command not found`, `vitest: command not found`, `vite: command not found`) do chưa cài `node_modules`. Theo `docs/agents/08-gate-reviewer.md:29`, thiếu bằng chứng chạy test thực tế trên mã hiện hành bắt buộc phải phán quyết `BLOCKED`.
  - **Tiêu chí sửa đạt:** Cài đặt `node_modules` và chạy `node scripts/gate.mjs typecheck unit ui e2e` đạt Exit `0` toàn phần.

### `P1` — Nghiêm trọng (Major — phải sửa trước khi qua Gate 2)
- **`P1-01` — Thiếu thành phần AI Ma & Tuyến dấu mốc của Gate 2:**
  - **Vị trí:** `docs/QUALITY-GATES.md:26`, `docs/reviews/ma-giau-lac/spatial-audit-m2.md:65`
  - **Chi tiết:** Gate 2 yêu cầu 3 dấu mốc (`well` -> `communal-yard` -> `pond`), `ghost-actor.ts`, `core/ghost.ts` (4 điểm nhìn + frustum `12°` + cảnh báo `5 m`/`3 s`/`1.1 m`), và E2E chạm trán ma. Hiện mới hoàn thành phần hạ tầng cảnh 3D, cửa bản lề và collider nhà.
  - **Tiêu chí sửa đạt:** Hoàn thiện các module `core/progression.ts`, `core/ghost.ts`, `world/ghost-actor.ts`, có kiểm toán `CLEARED` từ Agent 07 và pass E2E Gate 2 từ Agent 05.
- **`P1-02` — Thiếu đối chiếu ảnh chụp phong cách hình ảnh (`docs/art-reference/`):**
  - **Vị trí:** `AGENTS.md` Mục 4, `scripts/gate.mjs:81-82`
  - **Chi tiết:** Chưa có ảnh chụp màn hình gameplay thực tế đặt cạnh các khung mẫu trong `docs/art-reference/` để `08` / `05` / người dùng xác nhận khớp không khí tối–ấm, ánh sáng nến và viền nhân vật/đồ vật chính.
  - **Tiêu chí sửa đạt:** Chụp màn hình qua `node scripts/capture-worlds.mjs` (hoặc `npm run verify:win`) và nghiệm thu thị giác đạt chuẩn.

### `P2` — Cải thiện (Minor)
- **`P2-01` — Listener `pointerdown` trên `canvas` chưa lưu hàm gỡ tường minh:** `src/ma-giau-lac/main.ts:206` đăng ký inline `canvas.addEventListener('pointerdown', ...)` mà không gọi `removeEventListener` trong `stop()` (tuy `canvas.remove()` đã gỡ node khỏi DOM).
- **`P2-02` — Chuyển tiếp 4 điểm `P2` hình học rìa cảnh từ Agent 07:** `house-firewood-stack` (`src/ma-giau-lac/world/index.ts:787`), `yard-old-haystack`/`tree`/`bananaPlant`/`distant-village-hut` (`index.ts:871,885,910,949`), `pond-lily-pad-*` (`index.ts:865`), và `doorRuntimes['village-gate']` (`index.ts:374-377`).

---

## 4. Phán quyết Cuối cùng

**`BLOCKED`** — Chưa được phép mở Mốc kế tiếp. Cần hoàn tất cài đặt môi trường để chạy xanh `node scripts/gate.mjs typecheck unit ui e2e`, bổ sung đầy đủ các hạng mục còn lại của Gate 2 (AI Ma, tuyến dấu mốc, đối chiếu ảnh mẫu `docs/art-reference/`), sau đó gửi lại để Agent 08 tái kiểm duyệt.

