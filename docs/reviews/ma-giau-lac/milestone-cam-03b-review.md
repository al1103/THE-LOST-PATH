# MGL-CAM03B-ARRAY-01 — Recheck DATA độc lập của 08

- Ngày 2026-12-01; reviewer `08`, UUID `01a22810-4b16-7a03-9c13-8c60d4030008`.
- **Phán quyết: PASS trong phạm vi DATA recheck. DATA-B1-01 CLOSED trên đúng nguồn Freeze 6 bên dưới; không phát hiện P0/P1 mới trong phạm vi đã kiểm.**
- Báo cáo `milestone-cam-03-data-review.md` vẫn giữ nguyên kết luận BLOCKED cho nguồn cũ, SHA256 `2c8208da103e0f6fd56785f8701c6e66804659749882063e6a4d5ff0a318e2e1`, không sửa bytes/mtime/size.
- PASS này **không phải Gate 2, visual, P1 đèn pin, audio, campaign runtime, eight tracks, actual world/spawn/AI/camera/input hoặc Windows/file:// acceptance**. Nền campaign vẫn chưa được `main.ts` sử dụng.

## 1. Authority và nguồn thực tế

Chỉ dùng `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Root phát GO sau khi 02 STOPWRITE/STOPRUN; source authority đọc là `SOURCE_FREEZE_6_CAM03B_DATA_RECHECK`. 08 chỉ ghi báo cáo này theo lease và artifacts dưới `/tmp/mgl-cam03b-data08-recheck/`; không sửa source/tests/config hoặc gọi Claude/browser/images/subagent.

| Đầu vào | SHA256 đã đọc/xác minh |
| --- | --- |
| `docs/coordination/narrative-campaign/mgl-cam-03/source-freeze-6-data-recheck-manifest.json` | `4089a5fc16e7345977f0b577eb5ba14dae743b164ca59e0385b77b8e0e2098fe` |
| `/tmp/mgl-cam03b-implementation/HANDOFF.md` | `6f7ff9680ce275179737783b57a6d6115a862a7c789f47a68f005ee4b62b363e` |
| `/tmp/mgl-cam03b-implementation/actual-final.patch` | `7f3a92434f0674725d03ae5f6f3969a974d92b097bf20b5de77ad8af504ee73e` |
| `core/campaign-progress.ts` | `73894b5d10e9b6cc79d4a2dbc6e69863d97edbe1cf0ab53efdea88c1f4a2e519` |
| `core/campaign-save.ts` | `e5397d2f22690a8b96be30061ec903c82bd82325ff1f52e49d3abe61b06c3d7b` |
| `core/campaign-progress.test.ts` | `bba52d685c7f5e215e25875f6561abdc2024b7061dd336605da2bc3970c21766` |
| `core/campaign-save.test.ts` | `ca272c427881c899ac51d6825ab6ecf51119f3d71f046992d2aa5453dc7261c1` |

Các path `core/` ở bảng thuộc `src/ma-giau-lac/`. Đã đọc actual patch đầy đủ, hai runtime files hiện hành, toàn bộ test delta và logs thực tế. Bốn snapshot `source-after` của 02 bằng byte với source đã kiểm; 40 tệp còn lại giữ SHA256 + mtime_ns + size so Freeze 5. Contracts cả tệp không đổi; prefix legacy 4.253 byte / 178 dòng vẫn exact.

## 2. Đóng DATA-B1-01 bằng hành vi, không chỉ đọc code

### 2.1. Raw guard trước stringify/restore

Tại `src/ma-giau-lac/core/campaign-save.ts:32–51`, mảng phải có prototype chuẩn, own length và own data descriptor ở từng numeric index. Do đó sparse/custom-prototype arrays không còn qua raw guard rồi được `JSON.stringify` materialize thành mission/giấy. Descriptor checks dùng `Object.hasOwn(..., 'value')`; accessor không bị gọi để kiểm/sanitize.

Recheck thật xác nhận hai counterexamples direct legacy cũ và bốn counterexamples direct restore cũ đều trả thất bại, không cấp mission/clue/fact/receipt. Các biến thể inherited getter đều bị từ chối với counter bằng 0. Own array accessors và custom prototypes không được dùng để gọi `toJSON` trước migration.

Raw reserved/nonenumerable structural-key rejection và own-schema dispatch vẫn giữ đúng: marker lạ/sai kiểu/known marker trên legacy body không fallback; extras nonreserved hợp lệ bị strip. Không suy kết quả direct raw-object thành một claim mới về default legacy parser/main Continue; các đường cũ đó vẫn chưa harden/activation bằng module campaign.

### 2.2. Public unknown validator

Tại `src/ma-giau-lac/core/campaign-progress.ts:24–53` và `:70–98`, required fields được lấy từ own data descriptors, identity arrays được đọc theo numeric own data vào copy riêng. Prefix/set/unlocked checks chỉ query các copy ấy.

Bốn counterexamples inherited indices của standalone validator cũ đều trả `null`. Ca `providedIntros=['cs8']` nhưng own iterator yield `cs1`, và ca fake mission prefix bằng own iterator/`every`, đều trả `null` với 0 lần gọi hook. Không còn trả state chứa future receipt rồi validate lại thành `null` như nguồn cũ.

Các ca dense/plain arrays hợp lệ, frozen và numeric own indices nonenumerable vẫn được nhận. Output canonical, không alias input, không mang own hooks/extras; validate lặp idempotent. Standalone validator bỏ qua named extras/hooks không làm authority; raw save entry vẫn từ chối non-JSON accessor/function input. Đây là hai chính sách khác nhau đã được kiểm riêng, không đánh tráo thành cùng một bypass.

### 2.3. Capabilities và observation không quay lại query input array

`campaign-progress.ts:134–154` dùng detached member copies cho capabilities; `:184–190` tạo observation snapshot từ own data, rồi `:229` truyền chính snapshot vào traversal. Recheck xác nhận own `includes`/iterator không tạo capability hoặc boundary giả; required scalar/array getters không bị gọi. Typed mutation/selectors vẫn yêu cầu canonical progress như v2; không mở rộng claim sang Proxy-trap side effects hoặc physical provenance.

## 3. Kiểm độc lập trên module dựng mới

Năm module được derive mới từ **current Freeze 6 hashes**: contracts, state, campaign-progress, campaign-save, campaign-intros. Node native `stripTypeScriptTypes` chỉ bỏ erasable type và thêm `.mjs` ở relative imports để chạy native resolution; không sửa logic, không import module cũ. `compile-result.json` ghi cả source hash và derived-module hash. Đây là emission để probe chạy source thật, không claim một lượt typecheck mới. ExperimentalWarning thực tế được giữ trong `derive-fresh.stderr.log`; lệnh derive thoát 0.

Root cho phép tái sử dụng oracle độc lập 22.578 phép kiểm của 08 vì cần đóng đúng B1 và bảo toàn B2/B3 khi capabilities/observation cũng đổi cách đọc. Expected logic giữ nguyên, chỉ đổi một artifact/module-root path sang thư mục mới; `harness-reuse.json` ghi hashes và lý do. Không dùng helper production làm expected, không chạy owner probe 23.040, unit suite cũ 212 hoặc E2E chỉ để lấy lại result.

| Lệnh 08 thực chạy | Kết quả |
| --- | --- |
| `node /tmp/mgl-cam03b-data08-recheck/derive-fresh.cjs` | Exit 0, năm module từ hashes hiện hành |
| `node /tmp/mgl-cam03b-data08-recheck/independent-data08.mjs` | **Exit 0, 22.578/22.578 đạt**, 0 fail |
| `node /tmp/mgl-cam03b-data08-recheck/hook-edge-recheck.mjs` | **Exit 0, 104/104 đạt**, 0 fail; **getter/iterator/method hook calls = 0** |
| Before/after/final source guard và snapshot/export/consumer reads | Exit 0, 44 tệp ổn định, inventory31 không đổi |

Oracle 22.578 giữ các nhóm: 14.256 B2/B3 transition reference; 24 requirements; 318 reducer/save/restore capability agreement; 24 save/restore metamorphic; 7.776 intro negative reference; 48 suppression; 90 own/nonenumerable reserved; 9 own schema markers; 20 legacy migration; **12 counterexamples cũ nay đạt**; 1 product-IO trap. Getter kế thừa của oracle bằng 0, IO traps không ghi nhận truy cập.

Bộ 104 ca bổ sung có instrumentation độc lập: 12 ca cũ với zero-hook assertion; 8 inherited getter; 8 required-field accessor; 4 numeric accessor; 4 named hook stripping; 12 dense/frozen/nonenumerable canonical states; 1 legacy dense nonenumerable; 8 nonplain arrays; 5 raw array accessor; 5 benign extra stripping; 9 nonenumerable reserved array keys; 8 schema text no-fallback; 4 capability hook authority; 10 capability own-data fields; 1 detached observation; 4 observation own-data fields; 1 IO trap. Kết quả chi tiết nằm ở `hook-edge-results.json`.

Lượt guard đọc ban đầu thoát 1 vì harness giả định metadata field cũ `mtimeNS`, trong khi manifest mới dùng `mtime_ns`; dừng trước snapshot/probe và không ghi repository. Đã đọc schema thực rồi sửa duy nhất cách đọc metadata và xác minh đủ 44 tệp. `before-guard.json` giữ ghi chú này; không gọi lỗi harness là source failure hoặc che nó dưới nhãn mọi lệnh Exit 0.

## 4. B2/B3, save và intros được bảo toàn trong phạm vi DATA

Không tìm thấy regression trong ma trận độc lập:

- Shrine-resolved input n6 chỉ commit n7; exit cùng call không được tiêu. Các event khác/repeat resolved ở n7 không kết thúc; chỉ reevaluate riêng với input n7 xét exit. Pure API không tự phát hiện stale object hoặc sample camera giữa call: freshness/provenance sau commit/trả input, restore/world rebuild vẫn là precondition của trusted caller/PRE integration.
- Một requirements authority cho reducer/save/restore; thiếu capability ở input/post-event hoặc một bước cascade đã đủ predicate làm rollback toàn call. Không partial mission/CP/candidate và không mất giấy đã owned. Minimal current-state capability không bị buộc có future capability khi chưa đủ predicate.
- `resolvedExitState` khác `realPlayerExitTrigger`; n7 và n8 không được miễn requirements. Continue/Retry giữ phần đã kiếm, chỉ suppression autoplay; completed không thành mission 9 hoặc auto exit do restore.
- Hai màn đầu nonlethal; CPwell/giấy/CS2 không thay tutorial receipt. Hunt unknown không inactive. Intro receipt khác suppression; replay existing được phép, không quest credit, không tự lộ future IDs hoặc queue phim lịch sử.
- Canonical save roundtrip/idempotence, no-alias, frozen inputs, marker/migration boundaries và product IO traps đều đạt. Không dùng những kết quả này làm proof spawn, physical trigger, safe-hold clocks, storage commit hoặc offline runtime.

## 5. Logs của 02 đã đọc, không chạy lại

Evidence ở `/tmp/mgl-cam03b-implementation/`:

| Stage/log | Kết quả thực tế |
| --- | --- |
| Targeted RED trên runtime Freeze 5 | **Exit 1; 25 failed / 3 passed / 25 skipped**; đủ 12 FAIL labels gốc, không phải import/transform failure |
| First GREEN exact approved candidate | **Exit 1; 27 passed / 1 failed / 25 skipped** |
| Targeted GREEN cuối | **Exit 0; 28 passed / 25 skipped**, 153 ms |
| `npm run typecheck` | Exit 0 |
| `npm test` | **Exit 0; 13 files / 240 passed**, 5.41 s |
| UI checker | Exit 0 |
| `git diff --check` | Exit 0 |
| Bốn owned files whitespace/newline | Exit 0, không diagnostics |

First GREEN failure là Vitest identity matcher inspect getter `constructor` của hostile input. Đã đối chiếu `routine-harness-delta.json` và actual test patch: thay matcher bằng boolean reference identity, giữ no-alias meaning và thêm zero-hook assertion cuối; production không đổi. Kiểm độc lập 104 ca của 08 cũng dùng boolean identities và đạt zero hooks. Không hạ acceptance, không bỏ ca lỗi; các Exit 1 lịch sử được giữ rõ, full-checks hiện hành mới được ghi Exit 0.

## 6. Source integrity, giới hạn và STOP

- Before/after/final guard chứa đủ SHA256 + mtime_ns + size của **44 tệp**; tất cả giữ nguyên trong review. Inventory **31→31**, không source path mới/mất.
- So Freeze 5 chỉ đúng bốn path được Root cho phép đổi; **40/44 ngoài scope sửa giữ cả hash/mtime/size**. Bốn after snapshots khớp nguồn. Contracts và legacy prefix không đổi.
- Runtime export names không đổi. Đã `rg` toàn `src/ma-giau-lac/**` và `tests/**`: consumers chỉ ở bảy tệp foundation/tests; `main.ts` không import campaign. Dependency một chiều vẫn contracts → progress, intros → progress, save → progress/intros/state; không circular hoặc IO/resource allocation mới.
- Báo cáo BLOCKED cũ giữ nguyên bytes, mtime, size và hash. Báo cáo mới chỉ đóng DATA-B1-01 tại source hashes nêu trên; không sửa lịch sử.
- Không build/E2E/browser/render/geometry/Claude hoặc source write của 08. Không audit/duyệt candidate audio 06; không dùng DATA PASS làm phép activation hoặc chữ ký Gate. P1torch và các yêu cầu runtime/media/world/QA/Gate vẫn mở theo authority của Root.

Artifacts recheck ở `/tmp/mgl-cam03b-data08-recheck/`, có raw stdout/stderr, run exit JSON, reused-oracle provenance, script mới, derived modules, results, static audit và guard. `artifacts-sha256.json` ghi hash/kích thước; Root có thể archive theo lease điều phối. Báo cáo không tự đưa vào manifest hash để tránh tự tham chiếu; hash báo cáo gửi trong handoff sau read-back.

**PASS — DATA-B1-01 CLOSED cho CAM03B/Freeze 6. 08 STOPWRITE / STOPRUN sau đọc lại báo cáo và final guard; không tự mở producer/activation/Gate hoặc commit/push.**
