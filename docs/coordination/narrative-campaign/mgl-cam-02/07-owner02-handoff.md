# Bàn giao Owner02 — PRE06 persistence/session

Trạng thái: **STOPWRITE mã nguồn**. Worktree b306, HEAD `a77d7ff890cbc0dfa8f72829aefbe1a75a3e5ee1`. Không commit/push/merge; không ghi main.

PRE06 proposal SHA256 `bfa05f3b6d13064f44c13e3861317c3404308d89973b46658ee305ebb06c5b00`; triển khai sau Claude PRE06 và cấp lease của 00.

## Phạm vi đã sửa

- `main.ts`: claim durable trước active/input/presenter; queue RAM và latch khi ghi lỗi; chỉ deliberate save rearm, bootstrap save không rearm; retry dùng state hiện tại; giữ vị trí trigger trước bước ma.
- `core/cutscenes.ts`: helper claim có kết quả claimed/duplicate/failed; bounded unique FIFO; pending chỉ bổ sung prerequisite trong RAM; replay chơi/paused; playback giữ returnPhase.
- `core/cutscenes.test.ts`: kiểm storage false/throw/duplicate/isolation; no-RAF-spin/recovery/rearm/current-state/chain/queue-reset; phase matrix; pose/returnPhase; CS3/4/5 vẫn claim ngay trong approaching/warning/exposed khi storage tốt.
- Main cleanup chung bắt missing/begin/update/skip presenter, clear session trước cleanup, trả pose/phase/input và reset baseline thời gian; guard callbacks trong session; queue reset trên begin/menu/death/stop.
- UI do 04 sở hữu, không nằm trong diff Owner02. Hash UI được ghi nhận để đối chiếu freeze.

## Bằng chứng lệnh thực chạy

| Lệnh | Kết quả | Log |
|---|---|---|
| `npm test -- --reporter=verbose src/ma-giau-lac/core/cutscenes.test.ts` | Exit 1; 31 passed / 17 failed | `07-owner02-tdd-red.log` |
| `npm test -- --reporter=verbose src/ma-giau-lac/core/cutscenes.test.ts` | Exit 0; 48 passed / 0 failed | `07-owner02-tdd-green.log` |
| `npm run typecheck` | Exit 0 | `07-owner02-typecheck.log` |
| `npm test` | Exit 0; 276 passed / 0 failed | `07-owner02-unit.log` |
| `node src/ma-giau-lac/ui/check-ui.mjs` | Exit 0 | `07-owner02-ui.log` |
| `npm run build` | Exit 0 | `07-owner02-build.log` |
| `git diff --check` | Exit 0 | `07-owner02-diff-check.log` |

RED có lỗi assertion paused replay/returnPhase và các helper chưa tồn tại; GREEN xác nhận 48/48. Full suite 15 files / 276 tests. Build 44 modules, Exit 0.

## Hash nguồn sau sửa

- `src/ma-giau-lac/main.ts`: `771f96ab2efff6089c17419326f395eb003b0c169917acc625d7018f15cc6fb8`
- `src/ma-giau-lac/core/cutscenes.ts`: `81b7c44ec752c4f0b143433d19d73ca849a33a20b64710a428224e3bf154136c`
- `src/ma-giau-lac/core/cutscenes.test.ts`: `f2bd4598b03cfce6c05085260e8472d71c611bcac58b6bc607ea02ebb895903f`
- `src/ma-giau-lac/ui/index.ts`: `2b9f56d547a8ac080e7b91b5f6edd94f12db94a64c310caf3eecf7ea80797600`

Manifest máy đọc: `07-owner02-source-manifest.json`. Exit/count/hash từng log: `07-owner02-results.json`. Diff riêng ba tệp: `07-owner02-diff.patch` (SHA256 `ab1bbe3d49968d452a08e5bf48633ebc3e3feab02c95b413c109314a212c94d5`).

Đã đọc lại diff và hash sau tác vụ kéo dài; thay đổi ba tệp phù hợp patch vừa thực hiện, không phát hiện ghi đè ngoài phiên ở vùng Owner02.

## Giới hạn / bàn giao tiếp

- Chưa chạy E2E hoặc capture/visual; QA05/root xử lý tiếp trong source freeze.
- Không sửa ghost, clocks policy hoặc scheduling; không tuyên bố fairness/campaign/Gate đã đạt.
- Mission receipts/zone semantics, checkpoint shrine so với resolved-name, legacy recovery và CS6 framing/lighting vẫn ngoài scope.
- At-most-once: crash sau durable claim có thể bỏ dở phim; Continue không tự lặp phim đã claim, người chơi còn replay thủ công theo seen.
- Root yêu cầu STOPWRITE ngay sau full checks; mọi sửa nguồn tiếp cần narrow-fix lease mới.
