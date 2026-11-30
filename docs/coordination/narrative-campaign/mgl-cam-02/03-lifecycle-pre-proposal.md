# CAM-02 / 02 Lifecycle — PRE proposal cho Lead 02

- **Phạm vi:** hợp đồng và lifecycle runtime cho tám cutscene CAM-02: mission eligibility, cờ đã xem, migration save, input ownership, pause đồng hồ nguy hiểm, snapshot/restore pose, skip, replay, Continue/Retry, viewmodel-only visibility và bàn giao Q-peek/E.
- **Chủ sở hữu đề xuất:** `02`; chỉ tạo artifact PRE, chưa ghi `src/`.
- **Nguồn đọc ngay trước proposal:**
  - `docs/superpowers/specs/2026-11-30-ma-giau-lac-cutscenes.md` — SHA256 `3F776C3ABBF96598E17564DC7DE4AD1C90ED8B7DD3A05C41499CBF1A5014944C`.
  - `src/ma-giau-lac/contracts.ts` — SHA256 `E71EB993FBC1311E36945676A16BB67309FF9F925F6524442959ED64EF3DBAE3`.
  - `src/ma-giau-lac/core/state.ts` — SHA256 `E79EEE840A426D9C16C1D636DACB93031665EF73C694E41AEBE0BA924C9125CE`.
  - `src/ma-giau-lac/core/player.ts` — SHA256 `A4C980147E6A18F265FB579BA3E04EA2C1199F1268B11882D16844030BADE7E9`.
  - `src/ma-giau-lac/core/door-input.ts` — SHA256 `CC4D727D964BF9170EF87632B7FAD80FD2DA59C5C0DDBC672541AE67B4F0DF8A`.
  - `src/ma-giau-lac/main.ts` — SHA256 `F4CBC921385B1F3B1F236B65F48EF5196DDE0BE47559D4F8E483B7DE0355119D`.
- **Hiện trạng liên quan:** `RunState` hiện chỉ có `phase`, ba `completedLandmarks`, `clues`, `checkpoint`, cửa, ma, `playTimeSeconds`, `deathReason`; `SaveData` giữ product `ma-giau-lac`, version `1`, key `ma-giau-lac-save-v1`. `main.ts` đang dùng `state.phase === 'playing'` để cho phép cả player input và tất cả update; `PlayerController.attach()` có listener input riêng; `FlashlightRig` hiện chỉ công khai `group`, `lens`, `light`, `update`, `getLensPose`, `dispose`.

## 1. Mô hình dữ liệu đề xuất

Không đổi `SaveData.product`, `SaveData.version` hoặc `SAVE_KEY`. Không thêm save key và không dùng version 2. Mở rộng `RunState` bằng một nhánh dữ liệu bắt buộc sau khi normalize:

```ts
type MissionId =
  | 'gate'
  | 'well'
  | 'communal-yard'
  | 'back-alley'
  | 'pond-house'
  | 'pond-bank'
  | 'shrine'
  | 'exit';

type CutsceneId = 'cs1' | 'cs2' | 'cs3' | 'cs4' | 'cs5' | 'cs6' | 'cs7' | 'cs8';

interface CampaignState {
  currentMission: MissionId | null;
  completedMissions: MissionId[];
  seenCutscenes: CutsceneId[];
}
```

`completedMissions` luôn là prefix của `MISSION_ORDER`, `currentMission` là phần tử kế tiếp hoặc `null` sau khi hoàn thành `exit`, và `seenCutscenes` chỉ chứa ID thuộc mission đã mở. `CampaignState` là dữ liệu bền vững; session camera không bao giờ nằm trong save.

Mỗi lần mở mission phải tạo event một lần từ tầng progression, ví dụ `{ kind: 'mission-opened', missionId, source: 'fresh' | 'progression' }`. Không suy ra event bằng polling vị trí, khoảng cách đạo cụ, `checkpoint` hoặc mỗi frame. Consumer 02 nhận event rồi gọi hàm pure `claimAutoCutscene(state, event)`: nếu mission đã mở và cutscene chưa có trong `seenCutscenes`, thêm cờ vào bản sao state, trả session descriptor và lưu state **trước** khi bắt đầu camera. `Continue`, `Retry` và migration không phát event mở mission.

Fresh run bắt đầu với `currentMission: 'gate'`, `completedMissions: []`, `seenCutscenes: []`; `onStart` phát event `mission-opened(gate, fresh)` sau khi phase chuyển sang `playing`. Khi hoàn thành mission hiện tại, progression ghi mission vào prefix và mở phần tử kế tiếp; chỉ transition này mới có thể tạo event cho CS tiếp theo. Việc người chơi đi sớm tới khu sau không chạm `CampaignState`.

## 2. Migration save v1 cũ

Save v1 không có `campaign` được nhận nếu phần state cũ đã qua validator hiện hành. Migration phải là hàm pure, chạy sau parse cấu trúc cũ và trước khi consumer nhận state. Nếu `campaign` có mặt nhưng sai kiểu, sai prefix, ID lạ, cờ tương lai hoặc `currentMission` không khớp prefix thì từ chối save; không âm thầm hạ tiến trình.

Bảng ánh xạ bảo toàn ngữ nghĩa checkpoint cũ trong khi không ép phim mới phát khi Continue. Bảng chỉ áp dụng cho state cũ hợp lệ; `completedLandmarks`/`checkpoint` mâu thuẫn vẫn bị từ chối như hiện tại:

| Checkpoint cũ | `completedMissions` sau migration | `currentMission` sau migration |
| --- | --- | --- |
| `gate` | `[]` | `gate` |
| `well` | `['gate', 'well']` | `communal-yard` |
| `communal-yard` | `['gate', 'well', 'communal-yard']` | `back-alley` |
| `pond` | `['gate', 'well', 'communal-yard', 'back-alley', 'pond-house']` | `pond-bank` |
| `shrine` | `['gate', 'well', 'communal-yard', 'back-alley', 'pond-house', 'pond-bank']` | `shrine` |

Migration đánh dấu `cs1..csN` đã xem tới mission hiện tại (`N` là index của `currentMission`) để một save cũ không tự phát phim đã đi qua hoặc xếp hàng loạt phim khi Continue. Các mission tương lai vẫn chưa có cờ; khi người chơi thật sự hoàn thành mission hiện tại và mở mission sau, event progression mới có thể phát một cutscene mới. Replay thủ công chỉ được phép cho mission đã mở, kể cả save đã migrate. Migration không ghi camera pose, không đổi clue/checkpoint cũ, không tạo clue/checkpoint tương lai và không nhận save ngoại lai.

Nếu migration không thể xác định một dòng trong bảng, trả `null` và để Continue báo save không hợp lệ; không đoán theo vị trí người chơi.

## 3. Eligibility, auto-play và replay

- Auto-play chỉ nhận `mission-opened` từ `fresh` hoặc transition progression trong lượt đang chơi, phase `playing`, không có reader/pause/modal/cutscene khác.
- Cờ `seenCutscenes` được ghi và persist trước frame camera đầu tiên. Crash/đóng app giữa phim vì vậy không tạo auto-play lặp khi Continue.
- `Retry` giữ `CampaignState`, clue, checkpoint và cờ seen; reset cửa/ma/death như hợp đồng hiện hành, không phát lại cutscene.
- `Continue` normalize/migrate state, khôi phục gameplay checkpoint bằng resolver riêng, rồi trả điều khiển; không tự gọi `claimAutoCutscene`.
- Replay là hành động người chơi chọn sau khi mission đã mở, chỉ khi không có reader/pause/modal/cutscene và không có danger session đang hoạt động. Replay không đổi `CampaignState`, không gọi progression, không cấp clue/checkpoint, không mở cửa/cầu, không làm sống lại săn và không được lưu session camera.
- Không cho replay mission tương lai hoặc dùng replay để xem nội dung chưa mở. Replay cũng dùng cùng snapshot/restore, pause clock, input clear, viewmodel và cleanup như auto-play.

## 4. Session trình bày không serialize

Dùng một `CutsceneSession` runtime ngoài `RunState`:

```ts
interface CutsceneSession {
  id: CutsceneId;
  source: 'auto' | 'replay';
  elapsed: number;
  snapshot: {
    pose: PlayerSpawn;
    fov: number;
    zoom: number;
    aspect: number;
    near: number;
    far: number;
    gameplayFocused: boolean;
    pointerLocked: boolean;
    viewmodelVisibility: unknown;
  };
}
```

`viewmodelVisibility` phải là snapshot do `FlashlightRig` cung cấp, không tự quét rồi sửa toàn bộ `group.visible`. Session có thể kết thúc bởi hết timeline, skip, lỗi, blur/stop hoặc dispose; mọi nhánh đều đi qua một hàm idempotent `finishCutscene(reason)`.

Camera cinematic là `PerspectiveCamera` riêng. Camera này không được dùng để đánh giá frustum/visibility của AI và không được gán làm camera gameplay. Player camera vẫn giữ pose đã chụp, không teleport và không xoay theo shot.

Snapshot pose phải lấy từ `player.pose()` ngay trước khi clear input, gồm vị trí camera thực tế, yaw, pitch, `crouching` và chiều cao hiện thời. Snapshot projection phải giữ `fov`, `zoom`, `aspect`, `near`, `far`; khi kết thúc gọi `player.reset(snapshot.pose)`, khôi phục toàn bộ projection rồi `updateProjectionMatrix()` và `updateMatrixWorld(true)` trước khi danger resume. Không để sway/bob hoặc một frame movement chen giữa restore và render gameplay đầu tiên.

Focus được chụp dưới hai cờ: canvas đang là `activeElement` và canvas đang giữ pointer lock. Khi vào phim, clear keys/look/Q-peek rồi thoát pointer lock. Khi kết thúc, focus canvas trước; chỉ yêu cầu lại pointer lock nếu snapshot cho biết nó đã có và phase vẫn `playing`. Không tự focus lại một nút UI/reader vì những context đó không được phép mở cutscene.

## 5. Input ownership và bàn giao Q/E

`main.ts` phải có `inputMode: 'gameplay' | 'cutscene' | 'ui'`; callback `PlayerController.attach()` chỉ enabled ở `gameplay`, không dùng riêng `state.phase === 'playing'`. Khi `cutscene` active, listener ưu tiên branch phim trước Escape/gameplay:

- Escape hoặc nút UI “Bỏ qua” có hiệu lực ngay từ frame đầu, gọi `finishCutscene('skip')` và `preventDefault`/tiêu thụ event; không hỏi xác nhận.
- W/A/S/D, Shift, C/Ctrl, mouse-look, Q, E, F, J và tương tác UI gameplay đều bị chặn/tiêu thụ trong thời gian giữ input. Không cho một keydown dùng để mở mission lọt thành hành động sau phim.
- `player.clear()`, `qHeld = false`, `peekIntent = null`, `peekingDoorId = null` được gọi trước camera, khi skip, khi kết thúc và khi lỗi; keyup trễ chỉ là no-op. Không lưu phím giữ vào session.
- Khi E vừa hoàn tất một cửa và transition mission phát cutscene, state cửa vẫn giữ nguyên theo gameplay; session không gọi `onInteract` lần nữa. Khi Q đang hé, session clear intent nhưng không tự đóng/mở cửa; mesh/collider/occluder tiếp tục theo state và `dt=0`. Sau restore, frame đầu chỉ cập nhật pose/world; chỉ một input Q/E mới của người chơi được reacquire target.
- Mouse move không queue look khi `inputMode !== 'gameplay'`; pointerdown trong phim không xin pointer lock.

## 6. Dừng đồng hồ gameplay

Tạo một cổng duy nhất `gameplayActive = state.phase === 'playing' && session === null` và dùng nó cho mọi update:

- Khi session active, truyền `dt=0` cho `world.update`, `advancePlayer`, `flashlight.update`; giữ `time`, `stepTime`, `playTimeSeconds`, charge/toggle/replacement và mọi accumulator nguy hiểm ở giá trị trước trigger.
- Ghost AI, relocation, exposure/frustum, cảnh báo, bắt giữ, cửa tween/collider, pin/sạc, survival/play timer không được chạy hoặc cộng bù. Không thay state phase thành `paused`, vì cutscene không phải pause UI và không được gọi `onResume` ngầm.
- Đồng hồ trình bày là `session.elapsed` riêng, chỉ dùng để chạy camera/crossfade/cosmetic. `world.update` không nhận presentation time để tránh biến cosmetic clock thành danger clock; nếu cần chuyển động mỹ thuật, controller dùng transform/cosmetic riêng đã được PRE.
- Gameplay audio được pause bằng API hiện có trước camera; audio cutscene là track/cue riêng của 06. Khi finish, focus/input restore xong rồi mới mở gameplay audio và danger.
- Sau finish/skip/error đặt `previous = performance.now()` để frame tiếp theo không tạo một `dt` bù lớn. Không cộng thời gian phim vào `playTimeSeconds`.

## 7. Visibility viewmodel-only

02 không tự đụng mesh flashlight. Hợp đồng cần chuyển tuần tự cho 04 là hai thao tác kiểu `captureViewmodelVisibility()` và `setViewmodelGeometryVisible(visible)`, hoặc API tương đương. API phải chỉ ẩn/khôi phục mesh tay, vỏ đèn và hình học viewmodel được tag; không đổi `world.scene`, occluder, actor ma, cửa, đèn dầu, `SpotLight`, lens pose hoặc beam thật. `group.visible = false` là không hợp lệ vì sẽ tắt cả nguồn sáng/beam và vi phạm CAM-02.

Khi camera cinematic dùng scene thật, viewmodel geometry được ẩn theo snapshot nhưng đèn pin/beam thật vẫn giữ trạng thái `torch.on`, charge và hướng pose trước phim. Khi hết/skip/replay/lỗi, restore visibility đúng từng object, kể cả object đã invisible trước trigger. Cleanup không dispose rig; chỉ session camera/cue/listener tạm được dọn.

## 8. Thứ tự triển khai sau PRE

1. `02`: chốt types, prefix validator, migration pure function, mission event/claim pure functions và unit tests; grep toàn bộ consumer trước đổi `contracts.ts`.
2. `02`: thêm `CutsceneSession`/lifecycle controller và tests cho auto/replay/skip, snapshot restore, first-frame skip, clear input, no clock advance, Q/E handoff, Continue/Retry.
3. `04`: PRE riêng API visibility, camera render handoff, nút skip/focus/reduced-motion; 06 PRE riêng cue/audio lifetime; 03/07 PRE shot geometry.
4. `02`: chỉ sau các PRE trên mới nối `main.ts`: camera render target, inputMode, gameplayActive, event consumption, save-before-camera và checkpoint resolver.
5. `05/07/08`: source freeze rồi E2E tám trigger, old-save migration, save giữa phim, skip đầu/giữa/cuối, replay, muted/reduced-motion, Q/E, capture và Gate review.

## 9. Tiêu chí nghiệm thu bắt buộc cho phần 02

- Save mới tự phát đúng một CS khi mission mở; save cũ không auto-queue khi Continue; mission tương lai không phát khi chỉ đi sớm.
- Parser giữ đúng key/discriminator/version, reject foreign/malformed/future campaign state, migrate old checkpoint theo bảng và không mất clue/checkpoint.
- Skip ở frame đầu, giữa và cuối đều trả cùng pose/FOV/crouch/focus/pointer-lock/viewmodel; không input lọt và không replay tự động.
- Snapshot trước/sau chứng minh `state`, clue/checkpoint/doors/ghost/torch/charge, `playTimeSeconds`, Q/E transients và các danger clock không đổi ngoài cờ seen được commit trước auto-play.
- Trong session, world/player/ghost/door/flashlight/audio gameplay không tiến; sau finish không có `dt` bù, không bắt lại nguy hiểm hoặc tự mở cửa.
- Replay chỉ tới mission đã mở, không mutate state và bị từ chối khi reader/pause/danger/session khác đang giữ quyền.
- `group.visible` không bị dùng để che viewmodel; API chỉ đổi geometry viewmodel, giữ beam/light/world thật.
- Dispose/stop idempotent: camera, listener, cue và tài nguyên tạm được giải phóng; rig/world/audio chính không bị dispose bởi một cutscene.

**Ranh giới:** Đây chỉ là PRE hợp đồng/lifecycle của Lead 02. Chưa sửa `contracts.ts`, `state.ts`, `main.ts`, `player.ts`, `flashlight/**`, `ui/**`, world, content, audio hoặc E2E.
