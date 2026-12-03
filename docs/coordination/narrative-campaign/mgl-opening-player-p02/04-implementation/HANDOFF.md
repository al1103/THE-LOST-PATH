# Bàn giao: P02V2 — Vòng đời input và pointer request owner

- **Agent thực hiện:** 02 — Gameplay Systems, State & Ghost AI Lead; UUID `01a225c9-2ec1-7b02-8b4a-2ddd750903a4`.
- **Trạng thái:** READY_FOR_REVIEW (source + unit/static checks); **FORMAL STOPWRITE / STOPRUN**.
- **Canonical:** `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`.
- **Đóng hồ sơ UTC:** 2026-12-03T05:26:48.521016+00:00.

### 1. Tệp đã chỉnh sửa — đúng ba đường dẫn được cấp lease

- `src/ma-giau-lac/core/player.ts`: thêm một private current-attachment slot và đúng một public `requestPointerLock(): Promise<void> | void`; đổi attachbody để retire owner cũ, reset input/local state và guard callback muộn. Không thêm shared contracts hoặc debug API.
- `src/ma-giau-lac/core/player.test.ts`: giữ nguyên toàn bộ 2711 byte của file cũ (ba test cũ), append 23 test cases; tổng 26 cases.
- `src/ma-giau-lac/main.ts`: đổi đúng một `const result = canvas.requestPointerLock();` sang `const result = player.requestPointerLock();`; mọi byte khác giữ nguyên, kể cả actual `if (result)` guard và try/catch.

Phạm vi được Root cấp ở dispatch `65e2b437b3c6da4c2ee3f0d4ee97cd64009e70d9de8c0d9e38ef41355a918fa7`; authority lúc apply `LIMITED_THAW_PLAYER_P02_02`, SHA `2fa7de050994c227e67ac215a30a2fb2fe04f3de46dd87f56db45401bacafa76`. Exact proposal V2 `4d7e3575800855d3a5700381d3db303c81dbfce1c4835a12a21d3608ad55a1cb` đã actual Claude PASS; đã áp dụng note `4f0a7e249e744adeb1f43801cc0aa6b2a7e3d7872c35d29d63d052fcc5639952`. Không gửi Claude lại phần đã PASS.

### 2. Ràng buộc và bất biến đã kiểm tra

- Snapshot trước/sau và byteproof: toàn bộ player prefix trước attach, sau khi loại đúng private field + public method mới, byte-equal baseline. Vì vậy constants, old fields và bodies shouldCaptureGameplayKey/advancePlayer/constructor/reset/clear/look/queueLook/pose/update nguyên byte; không đổi physics/pose/clamp/shorttap/sensitivity.
- Request token tạo trước nativecall: `{ attachment: owner, epoch, kind }`. Matching yêu cầu attachment còn active, current owner slot đúng owner, record.attachment đúng owner, pending identity đúng record và record.epoch đúng epoch. Callback stale không mutate input của owner B.
- Closure clear/blur/detach invalidate epoch và pending trước khi reset dragging/fallback/lastXY và clear keys/taps/queuedlook/moving/sprinting. Public clear vẫn giữ body cũ và không được suy là closure lifecycle API. Attach B retire A trước bind B. Old disposer idempotent, không clear B sau B đã nhận input.
- Start và canvaspointerdown dùng cùng public owner entry; native Promise identity trả nguyên vẹn, mỗi invocation tối đa một nativecall. Current Promise rejection/sync throw/unsupported/void+error giữ fallback Start usable; fulfillment không tự arm fallback. Void pending không bị retire bởi synthetic Promise.resolve(void).
- Main-like test dùng đúng literal try/if của main, bốn native modes: rawPromise, void+error, synchronous throw và unsupported. OuterCaught=0, public yaw sau hai mousemoves, nativecallcount (unsupported0, còn lại1), no timer, đúng9 listeners và no unhandled rejection. Không fake unguarded catch/TypeError hoặc private boolean counters.
- Disposer chronology test thật: attach A → attach B/retire A → B nhận held W và queued look → gọi disposer A lại → public update B vẫn di chuyển/quay → dispose B. Listener spies chứng minh remove A9 trước add B9, old disposer không remove B và final remove B9 đúng một lần.
- Các cases khác giữ fallback canvas100→140 của test cũ, superseded A resolve/reject, Promise-mode globalerror ignored, old-attachment rejection/globalerror không arm B chưa request, observed blur/disabled/detach, void pending qua microtasks, noowner/disabled/afterdetach, pose preservation tức thời và actual document-lock fixture movementX/Y.
- Quét ALL src/ma-giau-lac và tests trước/sau: `consumers-before.txt` + `consumers-after.txt`. Native production call duy nhất còn ở `core/player.ts:203`; main gọi public player entry. Rig/world regression consumers nằm trong full suite. Legacy player/testInfo.attach không bị sửa.
- Baseline `45dd438c8c3443574c9a0706f8c556559b7c4308b6711b55b4485c30afffd386`: 54 metadata được kiểm trước apply; 51 metadata ngoài ba tệp giữ nguyên cả SHA/size/mtime_ns sau checks. Inventory41 exact-equal; icon supplement giữ nguyên. Không có external writer drift trong ba source files: actual after bytes bằng cả ba candidate đã bàn giao, mtime và git diff đã lưu.
- Không thêm runtime import/timer/network/asset hoặc đổi renderer/audio/UI/world/contracts/save/GamePhase. Test đọc node:fs chỉ để kiểm literal main, không import/khởi chạy main. Không build/dist/browser/capture/Native10/VO/PCM/commit/push.

### 3. Lệnh kiểm chứng thực tế và kết quả

| Giai đoạn | Lệnh thực tế | Exit | Kết quả | Thời gian |
| --- | --- | ---: | --- | ---: |
| 02-old-api-red | `npm test -- src/ma-giau-lac/core/player.test.ts -t 'OLDAPI RED'` | 1 | 4 failed,22 skipped; RED có chủ đích trên player/main cũ | 0.588877s |
| 04-focused-green | `npm test -- src/ma-giau-lac/core/player.test.ts` | 0 | 26/26 tests passed | 0.495648s |
| 05-typecheck | `npm run typecheck` | 0 | Không lỗi TypeScript | 0.352876s |
| 06-full-tests | `npm test` | 0 | 753/753 tests,18/18 files passed | 9.997791s |
| 07-ui-check | `node src/ma-giau-lac/ui/check-ui.mjs` | 0 | Static UI contract PASS; không phải runtime/visual | 0.051230s |
| 08-diff-check | `git diff --check` | 0 | Không whitespace errors | 0.013708s |

RED actual chạy trước sourcefix, player/main còn baseline: held W và shorttap W vẫn làm z=-0.03 sau detach; queued look làm yaw=-0.08 sau detach; fallback sau blur làm yaw=-0.16 thay vì giữ -0.08. Đây là bốn semantic assertion failures (ba failure groups), không phải missing-method/compile/TypeError. Raw failure không bị xóa. Sau sourcefix focused GREEN ngay, không có failure biên dịch/test ngoài RED dự kiến và không sửa thresholds/test cũ để xanh.

Raw command argv, cwd, start/end UTC, elapsed, exit và log path đều lưu tại `logs/*.json`; stdout/stderr nguyên bản ở `logs/*.log`; tổng hợp ở `commands.json`. CPU cuối kết thúc 2026-12-03T05:24:41.966529+00:00. Không chạy test:e2e/build do ngoài GO này; không gắn Exit0 giả cho chúng.

### 4. Bằng chứng đầu ra và hash

- Toàn bộ hồ sơ: `/tmp/mgl-opening-player-p02-implementation`; `artifact-index.json` gồm 36 artifacts với size/SHA256, SHA `f43fe1d4e6d02350ebf6b8c5b0a7d1daf899cd8484c8de95261fade81f252d52`.
- Exact incremental patch từ snapshot input (không dựa giả định git HEAD sạch): `exact-source.patch`, SHA `75ec458c14df151f42cbb5cb8f612976a0e4c0b2dc804c8671187c544bd9e1db`. Khớp candidate patch đã Root nhận.
- `byteproof.json`, SHA `6f527a3e7339f99fbe44d69f37d11178a2122c3b6413b9cf487b8ab5aa727765`.
- `final-guard.json`, SHA `e50ee11232f3056fab903b5eb0c69072e9a6c790f9947f8d59976e234c23f209`; `baseline-readback.json`, `source-baseline-manifest.json`, `source-authority-before.json`.
- Raw before/after: `before/{core/player.ts,core/player.test.ts,main.ts}` và `after/{core/player.ts,core/player.test.ts,main.ts}`.
- Git status/diff trước/sau: `git-status-*.txt`, `git-diff-*.patch`; source-stage readbacks ở `stages/`; dừng chính thức ở `FORMAL-STOP.json`.

| Tệp | Trước SHA256 | Sau SHA256 |
| --- | --- | --- |
| `core/player.ts` | `a4c980147e6a18f265fb579ba3e04ea2c1199f1268b11882d16844030bade7e9` | `da986dbe91c4b168fc214273584c79fc61610d9dd6ba8fc0568867ab7e669f10` |
| `core/player.test.ts` | `541cc150453c49dc88832a9c6ba5be30c8b54f898e91d44958c770261fe602f1` | `6df15deb1fe773c8c4dc9af7dd5ec1cfc8535a8670198261dca9d2be13ffdef3` |
| `main.ts` | `e4343dbd391c4b40d521f4e9f6fc22d966ca7959362b5618fbc8c81861ab1530` | `bfd4cf677dbc9f952535fea8a3d41e04a35f0fa6a361f32589aa9edfd5895189` |

### 5. Giới hạn còn lại và rủi ro đã biết

- Native void change/error events không mang request token; nếu B đã có fresh pending void request, stale A error đồng thời không thể được phân biệt tuyệt đối. Matching chỉ là ownership policy có giới hạn, không phải provenance tuyệt đối.
- Native Promise không hardcancel; late actual browser grant vẫn có thể thay document.pointerLockElement. P02 giữ locked movement theo browser actual state, không exitPointerLock/hardabort hoặc tự đưa ra main/run authority.
- enabled là getter; false→true hoàn toàn không được callback quan sát không phải boundary mà P02 tự biết. C02 vẫn phải detach/reattach ở ownership boundary; public clear không thay nghĩa vụ đó.
- Node EventTarget/mocked native API chứng minh unit orchestration/public outcomes, không chứng minh user activation, actual browser timing/lock provenance hoặc integration/native/GPU/visual/Gate. Cần Root build và QA05 theo source freeze mới.
- Old Native13 favicon FAIL vẫn OPEN, root cause UNKNOWN. P02 không sửa, whitelist, retry hoặc nhận công đóng lỗi đó. C02 phim, media ready/assets/VO/camera activation và các P1/Gate khác không được đóng từ handoff này.

### 6. Đầu vào bàn giao cho Agent tiếp theo

- **Người nhận:** Root/00 đọc full patch, tests và evidence; Root owns build, freeze14 và giao QA05 theo phương pháp đã duyệt.
- Public `player.requestPointerLock(): Promise<void> | void` sẵn sàng cho caller đang có active+enabled attachment; main Start đã chuyển đúng một callsite. Không phải readiness Promise, game command, focus/retry hoặc quyền activate cutscene.
- Root dùng source after hashes, exact patch, source54 metadata/51 guard và inventory41 để bind build/new QA; không reuse unit PASS thành native/GPU/VIS/Gate PASS.

**02 FORMAL STOPWRITE / STOPRUN. Đã hoàn tất đúng source GO P02V2 và bàn giao; không còn compiler/test/browser/build session của 02.**
