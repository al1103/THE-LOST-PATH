# MGL-OPENING-UI-01 B04 — Handoff đã áp nguồn và tự kiểm

- Lead04 UUID `01a225c9-2fc0-78b2-9e52-c0f2bae93ca7`; 2026-12-01; authority `LIMITED_THAW_OPENING_UI_B04`.
- Workspace duy nhất `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Baseline B01 SHA256 `d829cdf21549d68b60d3b193085fb30fdda83e9b568442f57bd911e9e4a97d3c`, contracts giữ `8e00d8ee5fa4f313c44b100f7d2b9a0bf6e58b089b9c108455905f476750670b`.
- Chỉ đúng năm tệp được dispatch. Fresh-read/hash/mtime/size ngay trước ghi; đã đọc lại patch và bytes nguồn sau ghi. UI v2 + Root v3 actual B PASS là scope implementation; không main activation.

## Nội dung đã áp

- Presentation trong root UI hiện có, nền transparent, Skip node ổn định/hook `skip-presentation`, type button/name `Bỏ qua`; subtitle/caption textContent theo cue signatures, không local media timer hoặc muted-hide.
- Delegated named click handler duy nhất với clickHandlerBound bookkeeping; readiness kiểm session mounted, per-session entry latch, live connectivity/visibility/callback/target44. Query không focus/mutate và không polling trong update. Replay một nút pause theo optional flag/callback; không auto-unpause hoặc quyền truyện tự suy.
- Thêm CSS riêng cho presentation/Skip/cue, giữ nguyên toàn bộ CSS baseline trước phần append, dùng tokens cũ; reduced-motion OS/settings. Không đổi menu/HUD layout, palette hoặc nội dung truyện.
- Mask recursive toàn bộ Mesh trừ đúng beam identity; mixed visibility snapshot/restore, repeated acquire/release/cancel/dispose và late calls idempotent. Không ẩn Group/lens/light/target/beam; rig update/contact block giữ byte-exact. Không sửa geometry/material/camera/FOV/battery/solver.

## Kiểm tra thực tế

| Lệnh | Kết quả |
| --- | --- |
| `npm test -- src/ma-giau-lac/flashlight/presentation-visibility.test.ts` | Exit 0; 9/9 |
| `npm run typecheck` | Exit 0 |
| `npm test` | Exit 0; 418/418, 15/15 tệp, gồm 9 mask tests mới |
| `node src/ma-giau-lac/ui/check-ui.mjs` sau sửa checker | Exit 0; static checks |
| `git diff --check` | Exit 0 |

Lần UI checker đầu Exit 1: regex static chưa nhận TypeScript return annotation `: boolean` của readiness. Đã giữ stdout/stderr và source checker trước sửa trong `raw-failures/`; sửa đúng hai regex presence/constant-stub để nhận annotation, không thay UI/rig behavior hoặc hạ tiêu chí. Chạy lại UI checker Exit 0 và diff-check Exit 0. Typecheck/full 418/mask 9 đã hoàn tất trên các tệp TypeScript có SHA giữ nguyên đến handoff; không lặp các stage xanh sau thay đổi riêng file checker .mjs.

Log đầy đủ, timestamps và cả lần fail giữ trong `checks.json` / `logs/` / `raw-failures/`. Không chạy browser, component/native QA, Claude, render/capture hoặc subagent.

## Guard và artifact

- 42 tệp existing ngoài scope giữ nguyên SHA256 + mtime_ns + size; bốn existing thuộc04 thay đổi có chủ đích. Inventory 33 → 34, chỉ thêm presentation-visibility.test.ts; producer01 hai tệp được giữ nguyên.
- `after-guard.json`: full hashes/metadata của 47 tệp existing+new, inventory34, own-file hashes, checks và phạm vi chưa nghiệm thu.
- `candidate-exact.patch` + `candidate/`: bản cuối khớp chính xác nguồn đã bàn giao; `initial-candidate-exact.patch` + `candidate-origin-manifest.json` giữ bản áp đầu trước sửa regex checker.
- `before/`, `before-guard.json`, `baseline-source-b01.json`, `apply-readback.json`, `checker-regex-fix.json`: lịch sử before/apply/fix/readback.

| Tệp đã ghi | SHA256 |
| --- | --- |
| `src/ma-giau-lac/ui/index.ts` | `79ec62216e7dda4aae7c52e6502498df72e52dd64774425d4a168b5b6959b862` |
| `src/ma-giau-lac/ui/style.css` | `5f81fbd43cdfab2a0522cd6c284c1c8bc2a4c3200ab97716903099d25a7e6ec3` |
| `src/ma-giau-lac/ui/check-ui.mjs` | `558dc660c00d2e8bfc344cf56c50d84093783714340f5039b0786e3f1b2d9de5` |
| `src/ma-giau-lac/flashlight/index.ts` | `4a0255876b5af6452734f7028ea177aad4a6782621e216e8abc03e72bc73a0a5` |
| `src/ma-giau-lac/flashlight/presentation-visibility.test.ts` | `5e0b333a1689671b03ce09d800085f95d799b0f21d2056957a391584deb4aa19` |

## STOP và giới hạn

**STOPWRITE / STOPRUN.** Đây là owner-checked source consumer B04, chưa real-DOM readiness/focus/44px QA, chưa native opening, media-B/VO, camera/shot proof, visual hoặc Gate PASS. Main không thay đổi và chưa tiêu thụ APIs mới; không nhận đã có opening chạy hoặc full campaign. P1 torch/contact/visual và Gate2 vẫn mở. Root/05 nhận bước DOM/public-API harness riêng; không dùng UI checker static làm true-path proof.
