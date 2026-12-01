# Bàn giao Owner02 — PRE07 pointer ownership

**STOPWRITE mã nguồn** sau full checks. Chỉ sửa `src/ma-giau-lac/main.ts` trong worktree b306. Không commit/push/merge; không ghi main checkout.

PRE07 proposal SHA256 `18f6a39c66da03189af1bcade50fe247c1b9dc3b6897249017c8324aa3345e90`; root đã xác nhận Claude PASS, ledger và QA RED trước khi mở write.

## Delta nhỏ so với freeze1

- `beginCutscene`: thay clear keys/Q/peek bằng `releaseInput()` có sẵn, sau durable claim và snapshot; cinematic trả pointer lock cho DOM.
- Cuối `begin`: chỉ request pointer lock khi không có active cutscene; storage failure/missing presenter trả gameplay vẫn giữ hành vi Begin trước đây.
- Thêm document pointerlockchange handler để nhả late grant chỉ khi cinematic active và canvas đang sở hữu; gỡ đúng handler trong stop.
- Không tự request lock khi end/skip; không sửa player, core, AI, door, trigger, schema, UI hoặc tests.

Narrow diff +12/-7; reverse delta được xác minh SHA256 khớp chính xác freeze1, giữ CRLF khi so hash.

- Trước: `771f96ab2efff6089c17419326f395eb003b0c169917acc625d7018f15cc6fb8`
- Sau: `6b19dd29e0ca0c0d4ee7fc1452c0aafe6fe32f989f3332ab675716ef89921e1f`
- Diff: `10-owner02-main-delta.patch`, SHA256 `bd5a27b1dede0fc4aa7e45133ac9bfc318edbe495f21dc572ce8f6a566c72eb8`.

## Bằng chứng thực chạy

| Lệnh | Kết quả | Log |
|---|---|---|
| `npm run typecheck` | Exit 0 | `10-owner02-typecheck.log` |
| `npm test` | Exit 0; 15 files / 276 passed / 0 failed | `10-owner02-unit.log` |
| `node src/ma-giau-lac/ui/check-ui.mjs` | Exit 0 | `10-owner02-ui.log` |
| `npm run build` | Exit 0 | `10-owner02-build.log` |
| `git diff --check` | Exit 0 | `10-owner02-diff-check.log` |

Build 44 modules. Source/hash được đọc lại sau sửa và sau checks; main ổn định, core/test giữ nguyên theo freeze1. UI do04 sở hữu, hash trong manifest được ghi lại làm mốc freeze2.

## Handoff tiếp

- QA RED trước sửa đã có tại `docs/qa/ma-giau-lac/cam02-lifecycle/10-qa-red-report.md`; Owner02 không sửa test để tránh mouse Skip.
- QA05/root chạy lại lifecycle bằng click chuột, guard/pointer lock và component focus trên freeze2; Owner02 chưa chạy browser/capture/visual trong phần này.
- Full checks xanh không thay Gate/fairness/campaign approval; các blocker baseline và cửa ngoài phạm vi vẫn giữ nguyên.
