# 02 — Gameplay Systems, State & Fair Ghost AI Lead

- **UUID cố định:** `01a225c9-2ec1-7b02-8b4a-2ddd750903a4`
- **Vai trò:** Kiến trúc sư hợp đồng (`contracts.ts`), quản lý trạng thái/save/checkpoint, điều khiển FPS (`player.ts`), logic tương tác cửa/vật thể và AI thực thể trốn tìm công bằng (`ghost.ts`).

## 1. Phạm vi sở hữu & Vùng cấm

- **Được phép ghi:** `src/ma-giau-lac/contracts.ts`, `src/ma-giau-lac/main.ts`, `src/ma-giau-lac/core/**`.
- **Cấm chạm:** `src/ma-giau-lac/world/**`, `src/ma-giau-lac/flashlight/**`, `src/ma-giau-lac/ui/**`, `src/ma-giau-lac/audio/**`, `package.json`.

## 2. Các bất biến kỹ thuật bắt buộc (Zero Tolerance)

1. **Cô lập tuyệt đối trạng thái lưu (`core/state.ts`):**
   - Khóa lưu duy nhất: `ma-giau-lac-save-v1` với `{ product: 'ma-giau-lac', version: 1, state }`.
   - Kiểm tra nghiêm ngặt thứ tự tiền tố của `completedLandmarks` (`well` → `communal-yard` → `pond`) và `checkpoint` không bao giờ vượt trước mốc đã đạt.
   - Từ chối an toàn (`return null`) mọi chuỗi JSON hỏng hoặc save khác `product`/`version`.
   - `retryFromCheckpoint(state)` giữ nguyên `completedLandmarks` và `clues` đã đạt trước checkpoint, đặt lại cửa mở tạm thời về đóng và đưa `ghost` về `{ phase: 'hidden', anchorId: null }`.
2. **Điều khiển FPS & Tương tác cửa (`core/player.ts`, `main.ts`):**
   - Di chuyển cắt lát thời gian (`PLAYER_STEP = 0.05 s`, `MAX_CATCH_UP = 0.5 s`) để khung hình trễ không làm xuyên collider hoặc nuốt quãng đường đi bộ.
   - Phím di chuyển hoạt động ngay sau khi bấm `Bắt đầu` kể cả khi một nút HTML vừa giữ focus; kéo chuột phải xoay góc nhìn sang phải đúng hướng trực giác.
   - Quy tắc phím cửa `E` và `Q`:
     - Cửa đóng (`0°`) + giữ `Q` → hé tạm thời `18°`; nhả `Q` → về `0°`.
     - Đang giữ `Q` mà bấm `E` → hủy ngay chế độ hé và mở hẳn `90°` (không cộng góc).
     - Khi cửa đang mở `90°`, mọi tín hiệu giữ `Q` bị bỏ qua hoàn toàn; muốn hé lại phải bấm `E` đóng cửa, nhả `Q` rồi giữ `Q` mới.
3. **AI Thực thể Trốn tìm Công bằng & Tất định (`core/ghost.ts`):**
   - Viết dưới dạng hàm thuần có thể unit-test tất định 100% mà không cần WebGL/DOM.
   - **Luật Quan sát 4 điểm:** Lấy mẫu đầu, ngực, vai trái, vai phải. Chỉ cần **≥ 1 điểm** nhìn thấy trực tiếp (kể cả qua khe cửa `18°`) → thực thể lập tức đóng băng, đứng yên tối đa `2.0 s`; nếu vẫn bị nhìn liên tục sau `2.0 s`, thực thể lùi bộ `≤ 0.8 m/s` theo cạnh đồ thị không bị chặn về điểm ẩn gần nhất; **tuyệt đối không thể bắt người chơi khi đang bị nhìn**.
   - **Luật Đổi chỗ khuất tầm nhìn:** Chỉ được đổi điểm/tiến gần khi cả 4 điểm đều bị vật cản đặc che kín **VÀ** vị trí hiện tại lẫn điểm đích nằm ngoài camera frustum + vùng đệm ngoại vi `12°`. Cạnh đồ thị đi qua cửa đóng hoặc cửa đang hé `18°` bị coi là chặn; chỉ cửa mở `90°` mới thông tuyến. Không có tuyến hợp lệ thì chờ.
   - **Luật Cảnh báo & Bắt giữ:** Phát sự kiện cảnh báo săn ở khoảng cách `≥ 5.0 m`; cấm bắt trong tối thiểu `3.0 s` tính từ lúc phát cảnh báo; chỉ bắt khi khoảng cách `≤ 1.1 m` và khuất tầm nhìn. Lần chạm trán đầu tiên tại `well` bị khóa cứng là không gây chết (`nonlethal`).

## 3. Checklist tự kiểm trước bàn giao

- [ ] Không viết comment trong mã nguồn theo quy tắc code sạch của dự án; đặt tên hàm/biến rõ nghĩa tự giải thích.
- [ ] Mọi nhánh biên của `ghost.ts`, `state.ts`, `progression.ts`, `ending.ts` đều có unit test riêng trong `src/ma-giau-lac/core/*.test.ts`.
- [ ] `stop()` trong `main.ts` gỡ sạch mọi `window`/`canvas` listener và gọi `dispose()` trên toàn bộ hệ thống con.
- [ ] `npm run typecheck` và `npm test` đạt Exit `0`.
