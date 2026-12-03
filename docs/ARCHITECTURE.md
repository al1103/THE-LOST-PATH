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
├── world/                # (03) Cảnh 3D Three.js xóm quê bỏ hoang, nhà cột cao bê tông cũ mốc, mái dốc xà lộ, cửa bản lề & actor ma
│   ├── index.ts          # createWorld(): scene, spawn, targets, colliders[], occluders[], update(), dispose()
│   ├── geometry.ts       # Hàm dựng hình học nhà cột cao bê tông cũ mốc, mái dốc xà lộ & đạo cụ làng quê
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

### 2.1. Hợp đồng truyện và tiến trình vật chứng — MGL-NAR-02A

- `contracts.ts` định nghĩa `StoryClueId`, `RunClueId`, `LANDMARK_CLUES`, `ClueDefinition`, `NameChoiceId` và `NameChoiceDefinition`. Ba vật chứng lần lượt là `clue-well-youngest` tại `well`, `clue-yard-household` tại `communal-yard`, `clue-pond-brothers` tại `pond`. `paper-map` là họa đồ tùy chọn, không phải vật chứng thứ tư và không khóa việc đọc giấy giếng.
- `core/progression.ts` xuất `collectStoryClue(state, id)`. Hàm sao chép độc lập state, không sửa đầu vào; kiểm tra phase trước, rồi đã nhận, rồi dấu mốc kế tiếp. Kết quả là `unavailable`, `repeat`, `collected` hoặc `out-of-order`. Chỉ `collected` thêm đúng một vật chứng, một dấu mốc và cập nhật checkpoint tương ứng; dấu mốc cuối là `pond`, không tự chuyển sang `shrine`. Hàm không chứa văn bản hiển thị, DOM, Three.js, âm thanh hoặc tác dụng phụ.
- Save giữ nguyên khóa `ma-giau-lac-save-v1`, product và version `1`. `completedLandmarks` phải là tiền tố đúng thứ tự; tập story clue phải khớp chính xác các dấu mốc ấy, không thiếu, thừa, lạ hoặc trùng. Thứ tự trong mảng `clues` không quyết định tiến trình; `paper-map` có thể có hoặc không và ở bất kỳ vị trí nào. Save gate do bản runtime trước tạo vẫn hợp lệ; không chuyển ID ngoại lai thành vật chứng.
- `cloneRunState()` được xuất từ `core/state.ts` để progression dùng lại; state không import ngược progression. Retry giữ vật chứng, dấu mốc, checkpoint và thời gian đã kiếm, đồng thời đặt lại cửa, nguy hiểm tạm và lý do chết. Vị trí hồi sinh đúng checkpoint, reader/nhật ký, tương tác vật chứng, ma, miếu và kết thúc vẫn cần các phần tích hợp cùng kiểm thử riêng; tầng dữ liệu này không chứng minh hành trình đã hoạt động hoặc Gate đã đạt.
- Các lựa chọn tên chỉ có ID và nhãn; dữ liệu cho UI không mang `isCorrect`. Văn bản thuần dữ liệu thuộc `content/**` do `01` sở hữu sau khi hợp đồng đã chốt. Không truyền toàn bộ nội dung chưa mở khóa vào snapshot hiển thị.

### 2.2. Nền chiến dịch tám màn — MGL-CAM-03A v2

- Phạm vi vừa được Claude PRE duyệt là **hợp đồng bổ sung và ba module thuần chưa được runtime sử dụng**: `campaign-progress`, `campaign-save`, `campaign-intros` cùng unit tests. Trạng thái triển khai/bằng chứng theo TASK-LEDGER; không coi mục này là campaign, cutscene hoặc Gate đã hoạt động. Giữ toàn bộ API legacy/NAR02A/B và `main.ts` hiện hành.
- `CampaignProgress` là authority chiến dịch riêng: prefix tám mission, ba giấy, checkpoint riêng, tutorial/resolved, route facts, receipt intro đã bắt đầu và suppression autoplay. Không nhồi tám màn vào ba LandmarkId hoặc giữ hai checkpoint authority. Khóa/product/version save vẫn `ma-giau-lac-save-v1` / `ma-giau-lac` / `1`, thêm discriminator `schema: campaign-1` chỉ cho entry mới.
- Raw guard mới kiểm own schema trước parser/adapter, reject mixed/reserved structures, không fallback schema lạ hoặc mang extra fields/references qua canonical output. Chỉ migrate legacy cổng/giếng; legacy nâng cao/ending bị chặn chuyển nhưng bảo toàn bytes. Parser/default Continue legacy hiện hành chưa được harden hoặc thay bởi các module mới.
- Một bảng requirements dùng chung reducer/restore/save kiểm input, post-event và từng state đích. `resolvedExitState` (apply/restore cổng mở) khác `realPlayerExitTrigger` (body trigger). Thiếu capability làm rollback toàn call về clone input, không partial progress/save hoặc mất giấy đã owned.
- Hai màn đầu nonlethal; receipt tutorial không đến từ CS2/giấy/CPwell. `shrine-resolved` chỉ tới n7/màn8, không tiêu exit trong cùng call; call reevaluate riêng sau commit/trả input mới xét body thật. Freshness/provenance giữa call là trách nhiệm trusted caller ở PRE integration, không được nhận là pure API đã chứng minh.
- Provided intro là đã bắt đầu cung cấp, không đã xem hết; Continue/Retry suppress cơ hội cũ, không giả receipt hoặc queue phim lịch sử. Replay chỉ nội dung đã mở, không quest credit. Chưa camera/timeline/input hold/AI/audio/actual spawn trong phần nền này.
- Dependency phải một chiều: contracts → progress; intros có thể dùng progress; save có thể dùng progress/intros và adapter legacy state, không import ngược tạo vòng. Giữ core không DOM/Three.js/world/UI/audio/storage side effects. Shared consumers chỉ cập nhật sau bàn giao API/PRE riêng, đúng thứ tự owner và chưa activation trước dependencies/Gate.

### 2.3. Chuẩn bị cửa tại ranh giới lượt chơi — A02/D03

`GameWorld.prepareRunDoors?(doors: Readonly<Record<DoorId, Readonly<DoorState>>>): boolean` là capability bổ sung, chưa có caller trong main. D03 được giao triển khai riêng sau type handoff: prevalidate đủ hai cánh cổng và cửa nhà, rồi đặt ngay endpoint đóng/mở và đồng bộ matrix/Box3/actions trước input/render/save của lượt mới. `false` chỉ dùng trước mutation; lỗi native sau khi commit bắt đầu phải throw và caller không tiếp tục world có thể đã đổi một phần. Không đổi `update(0)` thành bước reset, không gọi preparation trong replay/frame/pause/skip. Chưa có implementation/native evidence thì không coi optional method là readiness đã đạt.

### 2.4. Pipeline render dùng chung — Renderer01

`core/render-pipeline.ts` giữ một implementation renderer/normal-depth/ink-sepia; main dùng cùng factory. Đây là module render phụ thuộc Three, không làm các reducer thuần phụ thuộc ngược vào world/UI/audio. Mỗi frame normal và beauty dùng cùng camera; near/far, aspect và kích thước target đồng bộ. Shader/settings đã di chuyển nguyên byte, không thay mỹ thuật hoặc kích hoạt cutscene.

Factory sở hữu renderer/targets/material/pass/timer, mượn scene/camera/canvas; dispose không thu hồi world hoặc DOM của caller. Optional readback đọc canvas cuối ngay sau composer trong cùng stack, không đọc composer.readBuffer thay ảnh cuối hoặc bật preserveDrawingBuffer. Readback lỗi làm instance faulted; mocks kiểm orchestration, không thay realGPU/ảnh gameplay hoặc nghiệm thu thị giác.

### 2.5. Cơ chế media mở đầu — B06, bundle mặc định chưa có

`GameAudio.opening?` là capability bổ sung với `getTimeline/prepare/arm/sample/cancel`. `audio/opening.ts` dùng private bridge vào đúng AudioContext/cue bus của game; không nhận URL, context hoặc buffer tùy ý từ main. Bundle production tại `audio/opening-bundle.ts` hiện **null**: timeline null và prepare unavailable, không tạo context để giả readiness, không có thoại/caption hoặc opening được kích hoạt. B0/B1 còn chưa audition và chưa được chọn.

Deadline/gesture dùng `performance.now()` theo ms; epoch/lịch bốn clip/elapsed dùng cùng `AudioContext.currentTime` theo giây. Một native pipeline có thể chưa settle sau hủy; public result/timeout và quyền chơi tiếp độc lập, không queue/retry tự động hoặc tạo graph thay thế. Hủy giữ giới hạn tài nguyên và chặn callback muộn. MainC02 còn phải ghép recovery/Resume, generation, camera/input/restore và arm→core-ready; capability hoặc unit fixtures không thay chứng cứ tích hợp.

DSP/gain/bed/cap ngoài opening giữ nguyên;16 oneshot legacy+3bed hoặc4media+3bed là hai chế độ loại trừ. Pause hủy media đang phát trước cached early-return. Dispose/clearGraph invalidates worker/cache và thu hồi node ứng dụng; không tuyên bố hard-cancel native promises. Bộ kiểm cơ chế đã728/728 toàn dự án; chưa auditory/nativeWindows/file://, asset promotion, film hoặc Gate acceptance.

### 2.6. Vòng đời điều khiển và pointer lock — P02

`PlayerController.requestPointerLock()` là entry công khai dùng chung cho Start trong main và pointer-down của canvas. Mỗi lần `attach` sở hữu một bộ listener và pending request riêng; thay attachment retire owner trước. Detach, blur và lần quan sát enabled=false xóa phím giữ/tap, queued look, drag/fallback/baseline và vô hiệu callback pending của owner cũ. Disposer cũ gọi lại không xóa input của owner mới. Không có timer, request retry hoặc native monkeypatch.

Native Promise được trả nguyên identity; rejection chỉ bật fallback cho đúng request/owner/epoch còn hiệu lực. Native void giữ pending cho document event hợp lệ; global error không pending hoặc của Promise mode không tự bật fallback. Main giữ literal `if (result)` và catch hiện hữu; chỉ đổi callee sang owned entry. Constants, camera/pose và toàn bộ math advancePlayer/update cũ nguyên byte; save/cửa/render/rig/audio không đổi. Bằng chứng P02:4 semantic RED trước sửa→26 focused (25 hành vi+1 source-binding guard),753/753 toàn dự án18files/typecheck/UI/diff và Rootbuild Exit0;08 component review không finding mới.

**Giới hạn phải giữ khi tích hợp C02:** document void events không mang request token; stale event lúc owner mới có fresh pending void có thể không phân biệt tuyệt đối. Promise không hard-cancel hoặc tự exit native lock grant muộn. Getter false→true chưa callback nào quan sát không tự tạo epoch boundary. `clear/reset` không thay thế detach/reattach ở boundary ownership. Unit EventTarget/Promise doubles và source guard không chứng minh native permission, actual Start main, late actual grant hoặc deny/unsupported trên browser. Native QA phiên bản mới, opening/input recovery và Gate vẫn cần bằng chứng riêng. Main vẫn vào FPS trực tiếp, chưa kích hoạt phim từ P02.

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
3. **Bối cảnh & Thẩm mỹ 3D Toon / Graphic-Novel & Nhà cột cao Bê tông cũ mốc:**
   - Kiến trúc chủ đạo là **nhà cột cao bê tông cũ mốc**: tường bê tông/vôi xám kem loang lổ các vết mốc đen ẩm, cột vuông cao đặt trên đế đá loe đáy, mái dốc tam giác tối màu với xà kèo lộ bên dưới (không dựng mái lá rơm rạ xơ xác), cửa ván gỗ xỉn màu chốt sắt rỉ.
   - Đạo cụ đúng đời sống làng quê xưa: cổng phên tre, xe kéo tay bằng gỗ gãy bánh, quang gánh thúng rách, họa đồ giấy dó mực nho, phản/chõng tre, chum sành, bàn thờ với nến/đèn dầu leo lét.
   - **Cấm tuyệt đối** xe máy, ô tô, nhựa, chrome sáng bóng hoặc thiết bị điện tử hiện đại.
   - Mọi vật liệu 3D dùng **`MeshToonMaterial` + `gradientMap` 3 bậc (`NearestFilter`)**, kết hợp texture loang mốc/sờn cũ và hậu kỳ **viền mực đen toàn cảnh (Sobel normal+depth) + bảng màu sepia→đen (`NoToneMapping`)**.
