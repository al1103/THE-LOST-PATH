# HANDOFF — MGL-CS-DATA-01 B01 producer v4

Lead `01`, UUID `01a225c9-2f3c-75a3-8cc5-f21f0b0637b2`; ngày 2026-12-01. Owner self-check hoàn tất để Root review; không phải Gate hoặc runtime activation PASS.

## Scope và source authority

Chỉ source root `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Authority fresh-read trước write: `LIMITED_THAW_CUTSCENE_TEXT_B01`, permittedWrites01 đúng hai file mới. Chỉ tạo:

- `src/ma-giau-lac/content/cutscene-text.ts` — SHA256 `20ff9ee6547c02dda430121d71c00e4bbf88216fa390724e4c5d1557fd7740e5`.
- `src/ma-giau-lac/content/cutscene-text.test.ts` — SHA256 `9b1fad63fa1713ef21f4d788cb6b44317b1372baa8990e637e8731ed25bc33c2`.

Không original repo, contracts/core/main/UI/world/flashlight/audio/save/spec/asset/literal mới, voice/child-count production hoặc coordination docs write. Không Claude/browser/subagent/build/E2E/commit/push. Không runtime wiring, autoplay, focus, media clock hoặc quest/save side effects.

PRE A02/B01/overall PASS CLI Exit0 đã đọc từ `03-v4-technical-pre-review.md`/result; `04-implementation-clarifications.md` được đọc trước coding và thực hiện đủ: local predicate typeof-string + trusted tuple.some, UTF-8 no BOM/NFC/exact bytes, ID guard trước validator, double validation canonical có chủ ý, fixture factory+actual reducer và expected độc lập. Ba types exact đã được 02 bàn giao ở contracts SHA256 `8e00d8ee5fa4f313c44b100f7d2b9a0bf6e58b089b9c108455905f476750670b`. Baseline manifest SHA256 `16ce64855fa9ee4411d2ed8450e5727485278139e1b05645ac1fc08f8bec8288`.

## Producer đã có

Chỉ một runtime export `getUnlockedCutsceneText(progress, introId)`. Known-ID predicate trước canonical validator; chỉ canonical output truyền earned helper `getCampaignReplayIds`. Dictionary private tám board, tám cue, bốn silent arrays CS2/3/5/7. CS1 một board đúng A/B/legacy C; không duplicate opening/catalog hoặc cue thứ chín. Không title/full book/timing/URL/receipt/correct-answer field. Mỗi lần trả board, array và từng cue object mới với exact whitelisted keys; silent arrays cũng mới. Invalid/locked trả null, silent earned trả board rỗng; query không mutate/freeze input hoặc ghi nhận tiến trình.

Readback/static audit đối chiếu cả tám cue rows với bảng approved v4 exact, đúng thứ tự/speaker/NFC/ba chấm ASCII; chỉ một function export, eight boards. Input proposal v4 SHA giữ nguyên `00c0d2b968e3f9f938f69ddc57ab90cd234ec973de2cae438fcc51a738a50b7a`.

## Test evidence thực tế

| Stage | Lệnh | Kết quả |
| --- | --- | --- |
| 01 focused | `npm test -- src/ma-giau-lac/content/cutscene-text.test.ts` | Exit0, 119/119 tests PASS |
| 02 initial typecheck | `npm run typecheck` | Exit1, một TS2367 tại assertion tham chiếu khác kiểu mảng trong test |
| 03 final typecheck | `npm run typecheck` | Exit0 |
| 04 final full unit | `npm test` | Exit0, 14/14 files và 409/409 tests PASS, gồm 119 producer tests trên source cuối |
| 05 UI | `node src/ma-giau-lac/ui/check-ui.mjs` | Exit0 |
| 06 diff check | `git diff --check` | Exit0 |
| Static new-file readback/encoding/whitespace | Python artifact validation | Exit0 |

Typecheck đầu bắt lỗi phép `===` giữa các kiểu array không overlap trong test no-alias. Chỉ thay một assertion sang `Object.is(...)`, giữ identity semantics và toàn bộ acceptance; production không đổi. Có `test-before-identity-fix.ts` và `identity-assertion-fix.json`; logs Exit1 được giữ nguyên. Focused stage đã qua trước thay đổi assertion; full suite cuối chạy source test đã sửa và chứa toàn bộ 119 test. Không chạy lại stage focused đã hoàn tất chỉ để lấy log mới.

Chín canonical fixtures n0..8 dựng từ create factory qua reducer thực với events giấy/tutorial/boundary/resolved/exit; validate canonical từng bước. Expected rights dùng bảng literal độc lập, không helper earned làm oracle. Matrix đủ 9×8=72 named cases; phần còn lại kiểm map, none/subset/all receipts từ actual API, restore suppression, paper-before-boundary/early-terrain/world facts, exact copy/export/shape/source tags/silent/spoiler, invalid ID/type/prefix/state, own accessor/inherited/sparse/hostile arrays zero-hook, canonical detached copies, frozen input, mutation/no-alias và empty-array isolation. Không test hook/export dictionary hoặc sửa core validator.

Các lệnh git no-index trong08/09 thoát1 đúng nghĩa new-file differences so `/dev/null`, dùng tạo actual patch; không gọi chúng là validation thất bại và không gộp thành tuyên bố mọi command đều Exit0. Consumer rg/read/status là các thao tác đọc trong pack handoff.

## Integrity và artifacts

Trước write: **44/44 existing SHA256 + mtime_ns + size exact** với baseline handoff A02; hai targets ABSENT, inventory31. Sau write, sau checks và final readback: **44/44 existing metadata giữ nguyên**, inventory chỉ **31→33** đúng hai new paths; không file mất/ngoài scope. Hai output hashes/snapshots exact. Metadata nanosecond đọc/ghi bằng Python integer; không roundtrip qua JavaScript Number. Contracts/ba core helpers và NAR-02B nằm trong44 guard, không bị đổi. Đây là guard source, không proof gameplay/voice/camera/UI/Gate.

- `baseline-manifest.json`, `before-guard.json`, `after-guard.json`, `final-source-guard.json`: baseline/complete hashes+mtime_ns+size+inventory.
- `input-bindings.json`: exact PRE/clarifications/proposal/contracts/helpers hashes.
- `after/cutscene-text.ts`, `after/cutscene-text.test.ts`: exact final source snapshots.
- `actual-new-files.patch`: native git diffs của đúng hai new files; raw no-index logs/result kèm actual Exit1 semantics.
- `01`..`06` stdout/stderr/result JSON: commands, UTC start/end, wall time và exit thực; `final-checks-summary.json` giữ bốn checks cuối.
- `static-validation.json`, `apply-result.json`, `identity-assertion-fix.json`, `07-consumers*`, `10-owned-status*`: apply/readback/static/consumer evidence.
- `artifacts-sha256.json`: index hash/size của artifacts, không tự hash chính index.

Source write bắt đầu `2026-12-01T09:45:48.057091+00:00`; handoff/readback hoàn tất `2026-12-01T09:49:01.562849+00:00`. P1 torch/Gate2, actual opening/audio/visual/campaign runtime vẫn chưa được data producer hoặc119 tests chứng nhận.

**STOPWRITE / STOPRUN sau handoff và đọc lại. Chờ Root review/guard/dispatch; không tự làm thêm task hoặc activate.**
