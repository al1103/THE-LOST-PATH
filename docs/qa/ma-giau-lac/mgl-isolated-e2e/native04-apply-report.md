# Bàn giao QA05 — MGL-QA-NATIVE-04 đã apply exact PRE22

- **Agent:** 05 — QA, Playthrough & Release Verification, UUID `01a225c9-2f81-7ff0-b57b-561c4dff8a9a`.
- **Trạng thái implementation:** **READY_FOR_REVIEW / STOPWRITE**, đúng ba tệp đã duyệt; toàn bộ năm kiểm tra thực tế Exit `0` ở lần đầu. **Chưa chạy E2E sau write.**
- **Worktree duy nhất:** `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`.
- **Authority đã đọc trước write:** `LIMITED_THAW_QA_NATIVE04_ONLY`, `permittedWrites.05` đúng ba tệp dưới đây. Ledger ghi PRE22 PASS và limited thaw, không phải tự lift source freeze của QA05.
- **Claude PRE22:** actual CLI Exit `0`, `OVERALL PASS`, evidence `docs/coordination/visual-review/mgl-vis-01/22-qa-native04-pre-{result.json,review.md}`. Proposal SHA `501a7b024a0fb8bd9661db03a49cb5c9f8cdebbcf02e6615a9a934b5aa3bbd66`; exact patch SHA `fc9553b88c8a6e239bcf3086ea2dce9ab8d85a7b0c016c3430c42fd37dad3e23`.

## 1. Tệp ghi và scope

| Tệp | SHA256 sau apply, byte-exact candidate |
| --- | --- |
| `tests/e2e/ma-giau-lac/doors.spec.ts` | `129388b46cb40b2bedc2b896a6d5ceda372092fa77fbb8d1f37f5e58f8461f97` |
| `tests/e2e/ma-giau-lac/ui.spec.ts` | `5c9142e2b9c04195ce9b7a424e1b42255ee0f8547b7d32791805cf916fda639a` |
| `tests/e2e/ma-giau-lac/native-door-aim.ts` | `c4531239470eb5c5f9c12d3cd8587b8691bbd0308f1321c75dcdc3b88fb2f115` |

Đã fresh-read hai spec ngay trước `git apply`, đối chiếu đúng before SHA và helper mới ABSENT; `git apply --check` Exit `0`, sau đó `git apply` đúng patch Exit `0` từ `2026-11-30T10:48:17.868267+00:00` đến `2026-11-30T10:48:17.939815+00:00`. Sau write đã đọc raw ba tệp, so sánh byte với candidate và kiểm đúng ba SHA ở trên. Không có sửa tay hoặc delta ngoài patch.

Hai before SHA: doors `a4266c1598c821e7c5d0047fe64184be2993cbc636c665b7d29bfda9da5dee28`; UI `a709d2847d9a62ac4e4add6c39c026f64adce5134fa2be2ab14db86a23cd0895`. `test-support.ts` giữ nguyên `1178cfac7e1de8a2ee62cb9bf09431ec452c66650972d63631ddf8b55c0eaf96`.

Patch giữ W2200, Q220→E ở tâm không pre-aim, saved-open thật; thêm prompt hidden/E khe no-op; bounded native mouse aim đến cánh thật rồi reverse chính chuỗi tọa độ về origin. Doors giữ close/reopen/Q-ignored/W1700 và mọi assertion cũ; UI giữ byte-exact full hàm cùng-node focus12RAF trước Enter rồi mới aim để assert closePrompt. Bài paused Retry cũng byte-exact; không đổi runtime/UI/config/timeout/duration hoặc fixture whitelist.

## 2. Bất biến và hash guard

- Before: **37/37** tệp khớp freeze3 manifest, runtime inventory25/configSHA đúng; helper mới không tồn tại.
- After: chỉ hai spec cũ đổi đúng SHA đã duyệt, helper được thêm đúng một tệp. **35/35 tệp còn lại** trong freeze3 giữ nguyên **SHA và mtime**, gồm toàn bộ 25 runtime files và các config/test khác. Không thêm/bớt runtime file.
- Sau toàn bộ checks và trước báo cáo, ba tệp được phép giữ nguyên after SHA **và mtime kể từ apply**; 35 tệp còn lại vẫn nguyên SHA/mtime. Không có dấu hiệu writer ngoài phiên ghi đè trong khoảng apply → bàn giao.
- `/tmp/mgl-isolated-qa.config.ts` SHA `9328ef77c72c79ee4323e72125560790bf072dcabb271d3c1366183905f670b9` nguyên trạng; repo config cũng nằm trong tập 35 nguyên trạng. Snapshot manifest freeze3 SHA `fda346afe5ba2bf0681985f556c55710f8db1a17e65bf2685bb06d363ecf63f0`.
- Không ghi runtime, không thay contracts/save/doors/flashlight/dispose/offline behavior. Các thuộc tính sản phẩm đó không được coi là đã kiểm visual/Gate từ patch test này.
- Không đụng thư mục chính, không restart/kill server5174/5173, không commit/push. Chỉ ba test files và hồ sơ QA05 được ghi. Không E2E hoặc diagnostic native nào chạy sau apply trong tác vụ này.

## 3. Lệnh kiểm chứng thực tế

Tất cả chạy tuần tự trong worktree trên, mỗi lệnh **một lần**, không retry hoặc thay timeout/config:

| Kiểm tra | Exit | Wall time | UTC |
| --- | --- | --- | --- |
| `typecheck` | `0` | 3.449443 s | `2026-11-30T10:48:17.978847+00:00` → `2026-11-30T10:48:21.428146+00:00` |
| `unit-tests` | `0` | 18.672450 s | `2026-11-30T10:48:21.620813+00:00` → `2026-11-30T10:48:40.262606+00:00` |
| `ui-checker` | `0` | 0.351208 s | `2026-11-30T10:48:40.304359+00:00` → `2026-11-30T10:48:40.655566+00:00` |
| `strict-actual-test-typecheck` | `0` | 1.516959 s | `2026-11-30T10:48:40.656341+00:00` → `2026-11-30T10:48:42.173217+00:00` |
| `diff-check` | `0` | 0.033232 s | `2026-11-30T10:48:42.174316+00:00` → `2026-11-30T10:48:42.207414+00:00` |

Lệnh cụ thể:

```sh
npm run typecheck
npm test
node src/ma-giau-lac/ui/check-ui.mjs
node node_modules/typescript/bin/tsc --ignoreConfig --noEmit --strict --target ES2022 --module ESNext --moduleResolution Bundler --lib DOM,ES2022 --skipLibCheck /Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/tests/e2e/ma-giau-lac/doors.spec.ts /Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/tests/e2e/ma-giau-lac/ui.spec.ts /Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/tests/e2e/ma-giau-lac/native-door-aim.ts
git diff --check
```

`npm test`: **10 test files / 174 tests PASS**, Vitest duration16.28s. UI checker báo nhãn/phase actions/snapshot fields/accessibility/offline styling hợp đồng qua. Strict check dùng **ba file thực tế trong repo sau apply**, không phải candidate `/tmp`. Diff check Exit0; helper mới byte-exact source đã PRE và được strict check. Không dùng những kiểm tra này để tuyên bố 10 E2E đã qua.

## 4. Artifacts và raw readback

Bản gốc `/tmp/mgl-qa-native04-apply/`, bản sao hồ sơ lâu dài `docs/qa/ma-giau-lac/mgl-isolated-e2e/native04-apply-artifacts/`:

- `apply-result.json`, `apply-stdout.log`, `apply-stderr.log`, `apply-check-*`: mã thoát, thời gian và exact candidate hashes.
- `before/**`, `after/**`, `actual-tracked-tests.diff`, `approved.patch`, `approved-proposal.md`: fresh original, raw write/readback và bản đã duyệt. New helper trong `after/**` được lưu riêng vì là tệp mới chưa tracked.
- `hashes-before.json`, `hashes-immediately-after.json`, `hashes-after-checks.json`, `hashes-final.json`: 37 frozen file hashes/mtime, ba target hashes, runtime inventory và config.
- `typecheck-*`, `unit-tests-*`, `ui-checker-*`, `strict-actual-test-typecheck-*`, `diff-check-*`: stdout/stderr raw cho từng lệnh; `checks-result.json` có đầy đủ argv/cwd/start/end/exit.
- `summary.json`, `git-status-{before,after,final}.txt`: tổng hợp và trạng thái để đối chiếu phạm vi.
- `artifact-hashes.json`: hash report và mọi artifact, trừ chính manifest.

## 5. Giới hạn / rủi ro còn lại

- Native10 sau apply **CHƯA CHẠY**; attempt3 vẫn **8 PASS / 2 FAIL, Exit1**, không được đổi nhãn vì static/unit checks xanh.
- Scan native có giới hạn biên viewport và yêu cầu pointer lock thật; failure phải FAIL đóng. Diagnostic trước PRE là bằng chứng proposal, không thay fixture E2E thật sau write. Trả hướng bằng input đối xứng cần được kiểm lại dưới runner/frozen source.
- Cụm reviewer “10 lượt rerun” đã được Root chốt là **một suite gồm10 bài**, không lặp suite10lần, không tự rerun khi fail.
- P1 đèn pin vẫn mở. Không ký visual, Gate, hếtP0/P1, campaign/cutscene runtime, AI/hành trình hoặc bản Windows forced-offline `file://`.

## 6. Đầu vào bàn giao Root / 00

Ba after hashes ở §1 cùng 35 frozen file hashes nguyên trạng đủ để Root lập **SOURCE FREEZE4 gồm38 tệp** và runtime inventory25/configSHA. QA05 đã **STOPWRITE/STOPRUN**, chưa tự lập manifest hoặc chạy E2E. Sau Root kiểm/readback và freeze4, Root mới giao **một lượt 10 E2E native** ở Chrome/cổng5174 với nguyên timeouts/durations, hash guard trước/sau và fixture errors thật. Nếu fail giữ assert step/mã thoát; không sửa source/test trong freeze hoặc tự retry để đổi kết quả.
