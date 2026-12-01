# CS6 A/B — Consumers và ranh giới trước proposal implementation

Đọc source hiện hành trong phase19, chỉ ghi chú điều phối; chưa cấp runtime write.

## Kết quả tìm toàn bộ src và tests

Lệnh `rg -n 'buildCs6|createCutscenePresenter|level06-bridge-lever-grip|level06-bridge-lever-pawl|level06-fold-bridge-leaf|level05-flood-line-front-west|level05-house-front-doorway-lintel' src/ma-giau-lac tests` Exit0:

```text
src/ma-giau-lac\world\cutscenes.ts:180:  const doorway = resolveAnchor(scene, targets, { objectName: 'level05-house-front-doorway-lintel' }, lamp);
src/ma-giau-lac\world\cutscenes.ts:202:const buildCs6: ShotBuilder = (scene, targets, pose) => {
src/ma-giau-lac\world\cutscenes.ts:205:  const floodLine = resolveAnchor(scene, targets, { objectName: 'level05-flood-line-front-west' }, lever);
src/ma-giau-lac\world\cutscenes.ts:206:  const pondDoorway = resolveAnchor(scene, targets, { objectName: 'level05-house-front-doorway-lintel' }, floodLine);
src/ma-giau-lac\world\cutscenes.ts:276:  cs6: buildCs6,
src/ma-giau-lac\world\cutscenes.ts:289:export function createCutscenePresenter(
src/ma-giau-lac\world\index.ts:3:import { createCutscenePresenter } from './cutscenes';
src/ma-giau-lac\world\index.ts:1519:  const cutscenePresenter = createCutscenePresenter(scene, targets, animateCosmetics);
src/ma-giau-lac\world\levels\06-ben-ao.ts:194:  const leaf = ctx.group('level06-fold-bridge-leaf', [0, 0.04, 0], bridge);
src/ma-giau-lac\world\levels\06-ben-ao.ts:259:    'level06-bridge-lever-grip',
src/ma-giau-lac\world\levels\06-ben-ao.ts:269:  const pawl = ctx.cylinder('level06-bridge-lever-pawl', 0.02, 0.02, 0.26, [-0.06, 1.14, 0.12], ctx.palette.rustedIron, lever, 6);
src/ma-giau-lac\world\levels\05-nha-ben-ao.ts:237:    ['level05-flood-line-front-west', [2.21, 0.085, 0.02], [-1.105, waterLineY, frontWallZ + 0.1]],
```

## Ranh giới phụ thuộc

- Shotplan nội bộ buildCs6 trong world/cutscenes.ts, factory được world/index.ts gọi, camera qua main.ts RenderPass; không cần đổi sharedcontracts nếu chỉ sửa offset/look A/B. Owner03 vẫn phải đọc/grep lại ngay trước write sau PREimplementation.
- Hình học lever/bridge/facade/doorframe do các level builders tạo. Giữ tên/transform/occluders/collider/state trong sửa camera; không lấy việc đổi camera làm lý do dời mô hình.
- Main lấy clue từ ba targetIDs level02-well-paper/level03-yard-notice/level05-pond-house-letter. ChainCS2→CS5 và các narrativegates phải được earned bằng đường thật; không dùng cờ seen giả để tới CS6.
- Culling hiện world/index.ts:1564–1571 dùng khoảng cách playerPosition tới zoneRect, margin10, không lấy cinematiccamera. AutoCS6 trongzone06 vẫn cần đọc runtime visible của targetroots, không chỉ số đo bareworld. Replay từ khu xa có rủi ro culling riêng: chưa claim đã chứng minh/khắc phục trong phase19 hay LIGHT01. Không force root.visible từ harness.
- Capture-worlds/preview-world là xem module, không startGame/presenter proof. Chỉ actualroute và composer/rendercamera thực đáp ứng mục tiêu QA19.
- State cầu và pond-door/fallback/wholeCS6lighting còn mở theo audit12; camera A/B không nhận quyền ghi contracts/state/main dưới danh nghĩa đo ứng viên. Nếu cần, root gửi PRE riêng và phối hợp thứ tự02→03.
