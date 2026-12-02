# HANDOFF — MGL-OPENING-TYPES-A02

Lead02 · 2026-12-01 · owner self-check READY_FOR_ROOT_REVIEW. Source duy nhất: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Authority đọc trước write: LIMITED_THAW_OPENING_TYPES_A02, permittedWrites02 duy nhất contracts.ts. Không thao tác original repo.

## Scope đã hoàn tất

Chỉ sửa `src/ma-giau-lac/contracts.ts`. Ba text types append byte-exact từ producer01v4 SHA00c0d2b968e3f9f938f69ddc57ab90cd234ec973de2cae438fcc51a738a50b7a; union đúng8 cue IDs, giữ legacy C=`cs-text-01-a`. Không thêm mapping runtime cue→intro; mapping thuộc private dictionary của01. Sáu optional members đúng UIv2 §2 SHA7c9a65a09743af983d77e6a3bf70ed0dd7e5945c96da02b6530705d4a1e1c5c5:

- `UISnapshot`: `presentation?: Readonly<{ sessionId: string; subtitle?: Readonly<{ cueId: string; text: string }>; caption?: Readonly<{ cueId: string; text: string }> }>;`
- `UISnapshot`: `canReplayOpening?: boolean;`
- `UICallbacks`: `onSkipPresentation?(): void;`
- `UICallbacks`: `onReplayOpening?(): void;`
- `GameUI`: `isPresentationReady?(): boolean;`
- `FlashlightRig`: `setViewmodelHidden?(hidden: boolean): void;`

Ba exports sẵn cho01: `CutsceneTextCueId`, `CutsceneTextCue`, `CutsceneTextBoard`; `CutsceneTextBoard.introId` tham chiếu CampaignIntroId hiện có, cues readonly. Exact declarations có trong after/contracts.ts và input-bindings.json. Không đổi export/literal/shape hiện hữu; reverse đúng các insertions khôi phục toàn bộ base bytes. Không thêm runtime code/comment hoặc implementation readiness/mask. UI B vẫn BLOCKED theo verdict riêng, không giả lập nó; A đã PASS riêng.

Không GameWorld.prepareRunDoors, GameAudio delta, new core/opening, main/producer/UI/world/audio/source khác, activation, save/campaign/AI/physics. B02 core PASS riêng không được dùng làm quyền coding trong dispatch này.

## Source hashes / guard

- Trước: `fc543ed9ddb333fe1b3ff6ee55959ee470808b9b83305a0d5bcc72f937ce6e1f`.
- Sau/readback: `8e00d8ee5fa4f313c44b100f7d2b9a0bf6e58b089b9c108455905f476750670b`.
- Freeze8 manifest SHA `eb8f692cab414d603dae2d3a6496734a951166da1fcd2f91e1bcfa55253f0dbd`.
- Trước write44/44 SHA+mtime_ns+size exact; sau write và sau checks **43/43 unrelated metadata exact**. Runtime entry inventory **31/31** nguyên. Raw after source bytes/hash/mtime/size đọc lại sau checks, bằng own after snapshot; contracts là path duy nhất đổi. Nanosecond dùng Python integer.

## Lệnh chạy thực tế

| Lệnh | Kết quả | Wall time |
| --- | --- | --- |
| `npm run typecheck` | Exit0 | 0.429s |
| `npm test` | Exit0 | 4.755s |
| `node src/ma-giau-lac/ui/check-ui.mjs` | Exit0 | 0.056s |
| `git diff --check` | Exit0 | 0.015s |

`npm test`: **13/13 test files, 290/290 tests PASS**. Cả bốn stage chạy tuần tự một lần; không failure/rerun, không extra tests cho type-only change. Raw stdout/stderr và command/UTC/exit/duration nằm trong01..04 logs/result JSON. `git diff --no-index` chỉ tạo raw before-after patch, Exit1 có nghĩa differences present như dự kiến; nó không phải stage diff-check thất bại. Actual `git diff --check` Exit0.

## Full consumers trước/sau

`rg -n` toàn bộ src+tests dùng đầy đủ tên ba types, bốn existing interfaces và sáu new members; trước30 matching lines, sau41, cùng12 paths. Output không truncate trong artifacts. Các path:

- `src/contracts.ts`
- `src/ma-giau-lac/contracts.ts`
- `src/ma-giau-lac/core/campaign-intros.test.ts`
- `src/ma-giau-lac/flashlight/index.ts`
- `src/ma-giau-lac/main.ts`
- `src/ma-giau-lac/ui/index.ts`
- `src/main.ts`
- `src/ui/INTEGRATION-V2.md`
- `src/ui/INTEGRATION.md`
- `src/ui/V2-PLAN.md`
- `src/ui/check-ui-v2.mjs`
- `src/ui/index.ts`

Additive optional declarations không buộc consumer hiện hữu đổi; typecheck toàn project và full tests xác nhận tương thích biên dịch/kiểm thử hiện hữu. Chưa có runtime consumer/VO/video/camera/UI presentation để claim opening chơi được hoặc Gate đạt.

## Artifacts và bàn giao tiếp

- before/contracts.ts, after/contracts.ts: raw exact source snapshots.
- contracts.exact.patch: hunk diff chỉ phần mới với canonical source path; contracts.raw-git-diff.log/stderr: actual no-index Git diff của hai raw snapshots.
- before-guard.json, after-guard.json, final-source-guard.json: complete hashes/mtime_ns/size/inventory.
- consumers-before/after.stdout.log, stderr.log và result.json: toàn bộ consumer inventory.
- input-bindings.json, apply-result.json, checks-summary.json và01..04 artifacts: requirements/declarations/apply/actual checks.
- artifacts-sha256.json: artifact digest index, loại chính index để tránh self-reference.

Root đọc/verify/archive theo lease; sau hash này mới giao01 producer trước các bước tiếp theo. Không tự sửa coordination docs/TASK-LEDGER hoặc mở source lease cho04/B02/main. Không browser/render/Claude/subagent/build/commit/push. **STOPWRITE / STOPRUN sau handoff.**
