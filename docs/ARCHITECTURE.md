# Kiến trúc Kỹ thuật & Bất biến Hệ thống — MA GIẤU — LẠC

Tài liệu này khóa chặt ranh giới kiến trúc và các hằng số vật lý/gameplay mà mọi Agent (`01`–`08`) phải tuân thủ tuyệt đối.

## 1. Sơ đồ phân lớp (`src/ma-giau-lac/`)

```text
src/ma-giau-lac/
├── contracts.ts          # Nguồn chân lý kiểu dữ liệu duy nhất (State, World, Door, Ghost, UI, Audio, Flashlight)
├── main.ts               # Bộ điều phối vòng lặp frame, input cấp cao, kết nối World + Player + Flashlight + Ghost + Audio + UI
├── content/              # (01) Dữ liệu tuyến làng, manh mối, bài vị miếu, văn bản tiếng Việt thuần dữ liệu
├── core/                 # (02) Logic thuần & điều khiển
│   ├── state.ts          # RunState, Save/Load ('ma-giau-lac-save-v1'), Retry từ checkpoint
│   ├── player.ts         # FPS camera, di chuyển cắt lát chống xuyên tường, khóa chuột & fallback kéo chuột
│   ├── progression.ts    # Kiểm soát thứ tự 3 dấu mốc (well -> communal-yard -> pond) & mở khóa miếu
│   ├── ghost.ts          # Máy trạng thái thực thể trốn tìm thuần hàm (deterministic, không phụ thuộc DOM)
│   └── ending.ts         # Kiểm tra ghép tên bài vị có điều kiện manh mối & xử lý chọn sai
├── world/                # (03) Cảnh 3D Three.js xóm nghèo năm 1900, nhà tranh vách đất 2 phòng, cửa bản lề & actor ma
│   ├── index.ts          # createWorld(): scene, spawn, targets, colliders[], occluders[], update(), dispose()
│   ├── geometry.ts       # Hàm dựng hình học nhà tranh mái lá, vách bùn phên tre & nông cụ năm 1900
│   ├── doors.ts          # createDoor(): bản lề thật 0° / 18° / 90°, cập nhật Box3 collider & occluders trực tiếp
│   └── ghost-actor.ts    # Hình khối 3D của thực thể, điểm lấy mẫu tầm nhìn (đầu, thân, hai vai)
├── flashlight/           # (04) Tay áo nâu sồng + đèn đồng/thiếc rỉ cổ xưa gắn camera
│   ├── geometry.ts       # Loft bàn tay/ngón tay/cổ tay liền khối, vỏ đồng thau oxy hóa ám bồ hóng
│   └── index.ts          # createFlashlight(): thu tay khi sát tường/cửa, cắt tia bụi theo vật cản đặc
├── ui/                   # (04) Giao diện DOM tiếng Việt (menu, HUD mục tiêu, lời nhắc tương tác, tạm dừng, kết thúc)
│   ├── index.ts
│   ├── style.css
│   └── check-ui.mjs      # Trình kiểm tra hợp đồng UI tự động
└── audio/                # (06 / Root) Âm thanh WebAudio & tệp cục bộ không gian hóa, an toàn offline
    └── index.ts
```

## 2. Quy tắc phụ thuộc một chiều (Zero Circular / Zero Foreign Imports)

- `contracts.ts` chỉ import `type * as THREE from 'three'`.
- `core/state.ts`, `core/ghost.ts`, `core/progression.ts`, `core/ending.ts` **thuần dữ liệu/toán học**, không import `world/`, `ui/`, `flashlight/`, `audio/` hay DOM để test tất định dưới môi trường Node.
- `world/`, `flashlight/`, `ui/`, `audio/` chỉ giao tiếp với nhau thông qua `main.ts` và kiểu dữ liệu trong `contracts.ts`.
- **Cấm tuyệt đối** import bất kỳ tệp nào nằm ngoài `src/ma-giau-lac/` (trừ thư viện `three`).

## 3. Các hằng số vật lý & công bằng bắt buộc (Hard Invariants)

| Hạng mục | Quy tắc / Hằng số bắt buộc | Chủ sở hữu kiểm tra |
| --- | --- | --- |
| Bán kính cơ thể người chơi | `0.23 m`; chiều cao mắt đứng `1.6 m`, cúi `0.95 m` | `02`, `03`, `07` |
| Bề rộng lối đi tối thiểu | Hành lang/ngõ/khung cửa mở phải có khoảng thông thủy `≥ 0.90 m` | `03`, `07` |
| Tầm với tương tác (`reach`) | Mặc định `2.2 m` (raycast tâm màn hình tối đa `2.5 m`) | `02`, `03` |
| Tư thế cửa bản lề (`doors.ts`) | Đóng `0°`; giữ `Q` khi cửa đóng hé `18°` (khe thật `~0.25 m`), nhả `Q` về `0°`; nhấn `E` bật `0° <-> 90°` | `03`, `02`, `05` |
| Ưu tiên phím cửa `E` vs `Q` | Nhấn `E` khi đang giữ `Q` sẽ hủy hé và mở thẳng `90°` (không cộng dồn góc). Khi cửa đang mở `90°`, `Q` bị bỏ qua cho tới khi cửa đóng lại và nhả rồi giữ `Q` mới | `02`, `03`, `05` |
| Va chạm & che khuất cửa | Đóng (`0°`) và hé (`18°`) đều chặn cơ thể người & ma, nhưng tia nhìn/đèn pin đi xuyên đúng khe hở hình học; mở `90°` xoay `Box3` rời khỏi lối đi | `03`, `07`, `05` |
| Điều kiện ma đổi vị trí | Chỉ khi **tất cả 4 điểm mẫu** (đầu, ngực, vai trái, vai phải) bị che bởi `occluders` đặc **VÀ** điểm đích nằm ngoài camera frustum + vùng đệm `12°` | `02`, `07`, `05` |
| Phản ứng khi ma bị nhìn | Bất kỳ 1 trong 4 điểm lộ ra (kể cả qua khe cửa `18°`) -> ma dừng ngay, đứng yên tối đa `2.0 s`, sau đó nếu vẫn bị nhìn liên tục thì lùi bộ `≤ 0.8 m/s` theo cạnh hợp lệ về điểm ẩn gần nhất; **cấm tấn công khi đang bị nhìn** | `02`, `05` |
| Ngưỡng cảnh báo & bắt giữ | Phát tín hiệu cảnh báo săn ở khoảng cách `≥ 5.0 m`; cấm bắt người chơi trong ít nhất `3.0 s` kể từ lúc phát cảnh báo; chỉ bắt khi khoảng cách `≤ 1.1 m` và **đang khuất tầm nhìn**. Lần gặp đầu ở giếng (`well`) là hướng dẫn không gây chết | `02`, `06`, `05` |
| Lưu & Khôi phục (`SaveData`) | Khóa duy nhất `ma-giau-lac-save-v1`, `product: 'ma-giau-lac'`, `version: 1`. Mọi khóa lạ bị bỏ qua. `peekingDoorId` là trạng thái phím tạm thời, không bao giờ ghi vào save | `02`, `05`, `08` |

## 4. Quản lý bộ nhớ, bảo mật & Offline Windows (`file://`)

1. **Giải phóng tài nguyên đầy đủ (`dispose()`):** Mọi `BufferGeometry`, `Material`, `Texture`, `SpotLight`, `AudioContext` và `addEventListener` (`window`, `document`, `canvas`) phải được thu hồi triệt để trong `dispose()` / `stop()`.
2. **Offline 100%:** Không gọi `http://` hay `https://` ở runtime (kể cả Google Fonts, CDN icon, telemetry). Mọi đường dẫn tài nguyên tĩnh phải tương đối theo `import.meta.env.BASE_URL` hoặc `document.baseURI` để chạy dưới `file://` trong `app.asar`.
3. **Bối cảnh & Thẩm mỹ Làng quê Nghèo khổ Cổ xưa những năm 1900:**
   - Kiến trúc chủ đạo là **nhà tranh vách đất mái lá**: tường bùn nhào rơm khô nứt nẻ, ẩm rêu chân tường, tróc mảng lộ cốt phên tre đan (`wattle-and-daub`); mái lợp lá tranh/rơm rạ dày xếp nhiều tầng sụp thấp, xơ xác ám khói bếp, có nẹp tre chằng mái; cửa ván gỗ tạp xỉn màu chốt gỗ/sắt rỉ và cửa sổ liếp tre chống gậy.
   - Đạo cụ đúng đời sống bần nông năm 1900: cổng phên tre, xe kéo tay bằng gỗ gãy bánh, quang gánh thúng rách, họa đồ giấy dó mực nho, chõng tre, chum sành gáo dừa, cây rơm, bó củi khô, đèn dầu leo lét.
   - **Cấm tuyệt đối** xe máy, ô tô, nhựa, chrome sáng bóng, mái ngói đỏ hiện đại, tường sơn phẳng tươi hoặc thiết bị điện tử hiện đại.
   - Mọi vật liệu 3D phải có độ nhám cao (`roughness ≥ 0.85` cho gỗ/đất/lá), có procedural wear/grime/soot/moss texture để model trông cũ kỹ, sờn mục đúng chất xưa.
