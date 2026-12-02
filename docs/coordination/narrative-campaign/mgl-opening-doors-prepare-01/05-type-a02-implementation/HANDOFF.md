# Bàn giao: A02 — Contract chuẩn bị cửa trước begin

- **Agent:** 02 Gameplay Systems, State & Fair Ghost AI Lead, UUID `01a225c9-2ec1-7b02-8b4a-2ddd750903a4`.
- **Trạng thái:** **READY_FOR_REVIEW / OWNER_CHECKS_PASS / STOPWRITE / STOPRUN**.
- Ngày02/12/2026. Canonical duy nhất `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`; không ghi original Documents.

## 1. Tệp đã tạo / chỉnh sửa

Chỉ `src/ma-giau-lac/contracts.ts`, trong lease02 và authority `LIMITED_THAW_OPENING_DOOR_TYPE_A02`. Thêm duy nhất sau dispose của GameWorld:

```ts
prepareRunDoors?(doors: Readonly<Record<DoorId, Readonly<DoorState>>>): boolean;
```

SHA256 cũ `8e00d8ee5fa4f313c44b100f7d2b9a0bf6e58b089b9c108455905f476750670b` → mới **`54b330a7f8f3e17585ef9bb21c7bfe7d84772ce1a5618b4bcf8fac7b4f06980d`**. Readback byte-level xác nhận bỏ đúng dòng trên thì toàn tệp bằng baseline; không đổi field/type/update/save nào khác.

Đã đọc actual A02 PASS trong `docs/coordination/narrative-campaign/mgl-opening-doors-prepare-01/01-v1-pre-review.md`, cùng A unchanged PASS và D03 OVERALL PASS tại `03-v2-pre-review.md`, proposal §2 literal. Không suy overall v1 BLOCKED thành PASS cho world.00 đã ledger/thaw đúng phần trước dispatch.

## 2. Ràng buộc và bất biến

- Không sửa DoorId, DoorState, WorldContext, GameWorld.update, save key/schema hoặc import; chỉ optional signature.
- Không tạo stub world, không caller/main hoặc runtime behavior; capability chưa tồn tại. Main tương lai phải kiểm method thật và boolean, không fallback update0.
- Đã `rg` **toàn src và tests** trước/sau cho GameWorld/DoorId/DoorState/prepareRunDoors, lưu raw inventory. GameWorld liên quan của sản phẩm là declarationcontracts và factoryworld/index; các src/contracts, src/world, src/player, tests/e2e/v2, tests/state hits là namespace legacy riêng, không đổi chúng. Main tạo world bằng factory nên liên quan transitively dù không import tênGameWorld trực tiếp.
- Sau sửa, `prepareRunDoors` chỉ xuất hiện ở một declaration mới; chưa có implementation hoặc consumer.
- Final guard: **48/48 tệp khác SHA256 + mtime_ns + size giữ nguyên**, namespace đúng36/36 theo baseline49. Hai core opening files giữ nguyên hash/metadata từ handoff trước.
- Thay đổi type-only không cấp phát resource/DOM/Three/audio hoặc listener, không có dispose mới; không ảnh hưởng cửa/đèn pin/gameplay và không cấp quyền Gate.

## 3. Lệnh thực và kết quả

Cwd canonical root; đúng một lượt mỗi check, không failure/retry.

| Lệnh | Kết quả thực tế |
| --- | --- |
| `npm run typecheck` | **Exit0**, 04:51:08.161→04:51:08.520UTC. |
| `npm test` | **Exit0, 545/545 tests, 16/16 files**, 04:51:08.520→04:51:13.237UTC. |
| `node src/ma-giau-lac/ui/check-ui.mjs` | **Exit0**, static contract check. |
| `git diff --check` | **Exit0**. |

Raw stdout/stderr và exact command/cwd/start/end/wall/exit nằm trong stage result.json. Đây compile/full regression trên contract mới, không phải D03 hoặc native runtime QA.

## 4. Artifacts

Thư mục `/tmp/mgl-opening-door-type-a02-implementation/`:

- `contracts.before.ts`, `contracts.after.ts`, `contracts.exact.patch`, `git-diff-contracts.stdout.log`: exact one-line delta và raw diff.
- `before-guard.json`, `apply.json`, `final-guard.json`: fresh prewrite baseline49/inventory36, final48untouched; nanosecond bằng Python integer.
- `all-shared-consumers-before.*`, `world-consumers-before.*`, `all-shared-consumers-after.*`, `method-consumers-after.*`: toàn bộ consumer inventory trước/sau.
- `01-typecheck.*`, `02-full-tests.*`, `03-ui-check.*`, `04-diff-check.*`: bốn checks thực tế.
- `git-status.*`, `artifact-hashes.json`: trạng thái và SHA256/size artifacts.

## 5. Giới hạn / rủi ro

Chưa D03 implementation/readiness/commit/collider/actions, chưa main actual begin caller hoặc warm-reentry native QA. Optional **không chứng minh capability sẵn sàng**. Không E2E/browser/screenshot/trace/video trong task type-only chưa dùng này; không tự nhận Gate/VIS hoặc P1 đã đóng. Không sửa ARCHITECTURE vì thuộc00; **00 cần cập nhật mô tả contract mới theo docs/README trước/đồng thời bàn giao03**, nêu rõ optional chưa triển khai và false-before-mutation vs throw-midcommit do D03 định nghĩa.

## 6. Đầu vào cho Agent tiếp theo

Người nhận00→03 D03. Signature nguyên văn sẵn sàng và full typecheck/tests xanh. Root verify new contracts hash và48unchanged/inventory36 trước thaw03 đúng bốn world files;02 chưa sửa/giả implementation hoặc bắt đầu renderer refactor. Chỉ00 đổi authority/ledger/ARCHITECTURE. **STOPWRITE / STOPRUN**, không process test/browser đang chạy.
