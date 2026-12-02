# Bàn giao: B02-CORE — Bộ điều khiển cutscene mở đầu thuần

- **Agent:** 02 Gameplay Systems, State & Fair Ghost AI Lead, UUID `01a225c9-2ec1-7b02-8b4a-2ddd750903a4`.
- **Trạng thái:** **READY_FOR_REVIEW / OWNER_CHECKS_PASS / STOPWRITE / STOPRUN**.
- **Ngày:** 2026-12-02. Canonical root `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`; không ghi original Documents.

## 1. Tệp đã tạo / chỉnh sửa

Chỉ hai tệp mới thuộc lease02 và limited-thaw hiện tại:

| Tệp | SHA256 | Thay đổi |
| --- | --- | --- |
| `src/ma-giau-lac/core/opening.ts` | `7eea686df4f56389b78b7a72c2448f331e453ca4f445b8ed3d44bc6662494ba1` | Bốn runtime exports, CS1 pure state machine, plan validation và current projection; byte-exact candidate. |
| `src/ma-giau-lac/core/opening.test.ts` | `0691f6d49a3b234ba0fee0402f2183665f2edc6bb987f12347cdf3b22adaffac` | 127 expanded tests; sửa đúng ba identity comparisons ở một dòng sang Object.is sau TS2367; nghĩa no-alias giữ nguyên. |

PRE v2/v3 OVERALL PASS đã đọc thực tế: `docs/coordination/narrative-campaign/mgl-opening-runtime-01/02-core-v3-pre-review.md` SHA89552eb32b06b9f9242ec630e4405d58fed7cbadf6c274ee61172a30b4aa45b0. Candidate exact hai tệp đã apply trước focused run. Không đổi đề xuất, contracts, main hoặc bất kỳ production path khác. Không tự mở lease từ PASS; authority trước apply là LIMITED_THAW_OPENING_CORE_B02 do00 ghi.

## 2. Ràng buộc & bất biến đã kiểm tra

- Module mới không có import, DOM, Three.js, audio, camera, timer, Promise, storage, gameplay mutation hoặc network. Bốn exports đúng `createOpeningState`, `validateOpeningPlan`, `reduceOpening`, `getOpeningView`; named type exports readonly.
- R0–R12/C0–C11 và source đã được đọc lại. Dense own-data windows canonical-copy, không invoke input getter/iterator/method; trusted state do module tạo, không giả parser/provenance hoặc chứng thực token freshness.
- Các branches deep-own state/context/plan/exit, effects mới; returning giữ hold tới restored ACK. Reason/target/focus/actualStarted/watchedToEnd tách đúng.
- Explicit tests đã chạy cho tick và ready tại5000/5000.001, preparing budget30000/30000.001, request được accept đúngage5000 rồi same-now tick timeout. Có clock gap1000/1001, media0.5s không clamp, cue half-open, legacyC exact, stale/duplicate isolation và skip-before-ready.
- Guard cuối xác minh **47/47 metadata SHA256 + mtime_ns + size giữ nguyên**, namespace đúng34→36 và chỉ hai additions. Không ghi deps/config/save/geometry/resource; không tạo tài nguyên cần dispose trong pure scope.
- Consumer inventory toàn `src/ma-giau-lac` và `tests` chỉ thấy module và test của nó. **Main chưa dùng**; không thay behavior game đang chạy.

## 3. Lệnh kiểm chứng thực tế

Cwd luôn canonical root; raw command/start/end/wall/exit lưu theo stage result.json.

| Stage | Lệnh | Kết quả |
| --- | --- | --- |
| 01 | `npm test -- src/ma-giau-lac/core/opening.test.ts` | Exit0, **127/127**, exact candidate trước sửa assertion. |
| 02 | `npm run typecheck` | **Exit1**, ba TS2367 cùng dòng151 trong test: so reference giữa raw mutable shape và canonical readonly tuples. Failure giữ nguyên. |
| 06 | `npm run typecheck` sau fix | **Exit0**. |
| 07 | `npm test` | **Exit0, 545/545 tests, 16/16 files**, gồm127 opening trên final source. |
| 08 | `node src/ma-giau-lac/ui/check-ui.mjs` | **Exit0**, static contract check. |
| 09 | `git diff --check` | **Exit0**; patch hai untracked source mới được lưu riêng. |

Sửa sau stage02 chỉ `expect(a === b).toBe(false)` → `expect(Object.is(a,b)).toBe(false)` đúng ba comparisons. Không cast, không hạ assertion, runtime không đổi. Toàn bộ checks final bắt đầu04:47:29Z và kết thúc04:47:34Z ngày02/12/2026; không báo wrapperExit0 là pass của stage02. Không replay stage đã hoàn tất để lấy số mới.

## 4. Artifacts

Thư mục `/tmp/mgl-opening-core01-implementation/`:

- `before-guard.json`, `apply.json`, `final-guard.json`: actual guards và exact additions; Python integer nanosecond.
- `01-focused.*`, `02-typecheck.*`, `06-typecheck-after-identity-fix.*`, `07-full-tests.*`, `08-ui-check.*`, `09-diff-check.*`: raw stdout/stderr + result.json.
- `typecheck-fix.json`, `candidate-to-final-test.patch`: actual failure repair duy nhất.
- `opening.ts`, `opening.test.ts`, `opening.final.patch`: source copy exact và full two-new-file patch.
- `consumer-inventory.*`, `git-status.*`, `git-diff-stat.*`: no production integration và review trạng thái.
- `artifact-hashes.json`: SHA256/size của artifact để Root archive/readback; không chứa node_modules.

## 5. Giới hạn / rủi ro

Đây là controller thuần đã compile/test, **chưa cutscene thật hoạt động**. Chưa media master B06, actual voice readiness/child/natural audition, measured20–30s Start→FPS, shot geometry/light proof, mask/camera/input/return integration, prepareRunDoors contract/consumer, native opening E2E, save/campaign activation hoặc Gate/VIS/Windows acceptance. Fake24s test fixture không phải measured production plan. Không browser/screenshot/trace/video trong scope pure unused này, không cần ảnh để nghiệm thu module thuần. P1 torch/contact/visual và Gate2 giữ mở theo authority.

## 6. Đầu vào cho bước tiếp theo

Người nhận00/02 integration (với PRE riêng). Bốn public functions/types sẵn cho consumer tương lai; chưa tạo caller hoặc shared contract mới. Root có thể guard49 metadata/inventory36 khi đóng băng/handoff tiếp. **Không process test/browser/worker job còn chạy; STOPWRITE / STOPRUN.** Root tự quyết authority tiếp theo sau readback;02 không chỉnh source/ledger/authority hoặc phát lệnh agent khác.
