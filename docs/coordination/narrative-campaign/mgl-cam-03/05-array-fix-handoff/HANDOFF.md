# Bàn giao MGL-CAM03B-ARRAY-01 — DATA-B1-01 array boundary fix

- Ngày 2026-12-01; Lead02 `01a225c9-2ec1-7b02-8b4a-2ddd750903a4`.
- **READY_FOR_08_RECHECK — STOPWRITE / STOPRUN.** Không tự đóng DATA-B1-01 hoặc cấp Gate/activation PASS.
- Workspace duy nhất `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Không ghi thư mục chính, không commit/push/subagent.
- Root đã đọc Claude PRE OVERALL PASS/CLI0, ghi ledger và `LIMITED_THAW_CAM03B_ARRAY_FIX` cho đúng4paths. Approved proposal SHA `eadc5f5b844b7501456f7bda01c41ca728727e1d0aa1def7ef2c266df4e29054`; approved patch SHA `c85c4ee5501bef788f0d5eb6a850bd7f81e0c1632d13bafc4038072926a2e03c`.

## 1. Tệp ghi và implementation thực tế

Chỉ bốn tệp dưới `src/ma-giau-lac/core/`:

- `campaign-progress.ts`: private own-data field extraction và dense/plain enum array copy; validator chỉ query copy, không input iterator/method/getter. Capabilities và observation dùng copies/own-data fields theo PRE; không boolean typeguard rồi quay lại input.*.includes.
- `campaign-save.ts`: raw jsonTree kiểm plain array prototype, own length và every numeric own-data descriptor trước stringify/restore; chặn inherited indices/getters/toJSON. Data descriptor check dùng Object.hasOwn; reserved/nonenumerable scan giữ nguyên.
- `campaign-progress.test.ts`, `campaign-save.test.ts`:28 ca targeted mới gồm12counterexamples gốc08 + getter/method/descriptor/extras/frozen/idempotence/capability/boundary edges.

Hai runtime files **byte-exact approved candidate**. Không đổi schemas, exports, contracts, main, intros, state/progression cũ, content, UI/world/audio/flashlight/config hoặc QA. Không runtime media/AI/camera/storage/activation. Không đổi B2/B3 hoặc trusted-caller provenance preconditions.

## 2. RED → GREEN và delta routine đã công khai

Đã fresh-read/hash44baseline trước ghi và apply đúng test hunks trước. Runtime vẫn giữ freeze5 bytes trong RED.

- Targeted RED: `npm test -- src/ma-giau-lac/core/campaign-progress.test.ts src/ma-giau-lac/core/campaign-save.test.ts -t DATA-B1-01` → **Exit1;25failed/3passed/25skipped**. `targeted-red-coverage.json` đối chiếu từng full FAIL label: **12/12 ca gốc08 đều thất bại đúng lỗi cũ** (2 raw legacy,4 raw restore,4 standalone inherited,2 iterator/every spoof). Không import/transform failure hoặc zero-test red. Null-prototype TypeError là một source edge cũ, không lỗi harness.
- Sau RED, fresh-read hai runtime base hashes rồi apply chỉ runtime hunks của cùng patch; cả4files lúc này bằng approved candidate.
- Targeted GREEN lần đầu trên exact candidate: **Exit1;27passed/1failed/25skipped**. Validator/canonical output và hook counter0 đã qua; failure ở test helper `independent()` khi Vitest `.not.toBe(hostileArray)` tự inspect getter `constructor` của input array.
- Routine delta **chỉ một test case** trong campaign-progress.test.ts: thay reference matcher nhận hostile array bằng so sánh boolean identities `valid!==p` và `valid[key]!==p[key]`, giữ nguyên no-alias meaning, thêm hook counter0 sau mọi assertion. Không sửa runtime/cast/acceptance/timeout. `routine-harness-delta.json` ghi trước/sau/reason; first failed GREEN log/result được giữ riêng. Không che failure hoặc gọi exact candidate GREEN khi chưa qua.
- Targeted GREEN cuối: **Exit0;28passed/25skipped**,153ms. Raw log ở `targeted-green.log`.

## 3. Kiểm tra cuối thực tế

| Kiểm tra | Kết quả | Raw evidence |
| --- | --- | --- |
| `npm run typecheck` | Exit0 | typecheck.log |
| `npm test` | **Exit0;13files/240tests**,5.41s | full-unit.log |
| UI checker | Exit0 | ui-check.log |
| `git diff --check` | Exit0 | git-diff-check.log |
| Bốn owned files trailing whitespace/final newline | Exit0, no diagnostics | owned-whitespace.json |

`full-checks.json` giữ exact command/UTC/exit codes. Typecheck chấp nhận Record<string,unknown> narrowing của tutorial/resolved/suppression/hunt **không cần force-cast scalar hoặc hunt**. Production vẫn exact reviewed candidate; casts generic enum membership trong private helper là code đã PRE, không thêm cast để lấp compiler error.

Đã `rg` toàn `src/ma-giau-lac/**` và `tests/**`:249hits,7files thuộc contracts/ba campaign modules/ba tests. `consumers-final-rg.txt` giữ raw. Những caller thật của own-data validation/capabilities/observation vẫn nằm trong foundation/tests; main không import nền campaign. Full suite đã phủ canonical contexts từ intros/save và observation helpers; không caller regression được thấy trong tests. Đây không chứng minh provenance vật lý/cinematic của runtime tương lai.

Không chạy oracle23.040/NAR/E2E/browser/build cũ để lấy result, không gọi Claude mới. Không audio writer/source song song. Build/08recheck do Root quyết định sau STOP/freeze mới.

## 4. Source integrity, hashes và artifacts

- **40/44 baseline files ngoài bốn path được ghi giữ đúng SHA256 + mtime_ns + size.** Bao gồm contracts/main/intros/state và mọi audio/world/config/QA file.
- Namespace inventory **31→31**, paths giống hệt; không source file mới hoặc mất.
- Contracts legacy prefix4.253bytes/178dòng vẫn exact; contracts cả tệp cũng là một trong40unchanged.
- Export names của hai production modules không đổi. Không public/helper export mới, không shared contract shape changes.
- `source-before/`, `source-after/` giữ raw4files; `before-guard.json` và `after-manifest.json` giữ metadata đủ44paths, inventory, checks và runtime/candidate comparison.
- Approved patch vẫn được giữ nguyên. **Actual final patch**, gồm approved changes + routine assertion delta: `actual-final.patch`, SHA256 `7f3a92434f0674725d03ae5f6f3969a974d92b097bf20b5de77ad8af504ee73e`.

| Tệp cuối | SHA256 |
| --- | --- |
| campaign-progress.ts | 73894b5d10e9b6cc79d4a2dbc6e69863d97edbe1cf0ab53efdea88c1f4a2e519 |
| campaign-save.ts | e5397d2f22690a8b96be30061ec903c82bd82325ff1f52e49d3abe61b06c3d7b |
| campaign-progress.test.ts | bba52d685c7f5e215e25875f6561abdc2024b7061dd336605da2bc3970c21766 |
| campaign-save.test.ts | ca272c427881c899ac51d6825ab6ecf51119f3d71f046992d2aa5453dc7261c1 |

Artifact directory duy nhất cho bàn giao: `/tmp/mgl-cam03b-implementation/`. Ngoài các file kể trên có test/runtime apply-check/apply logs, targeted red result/coverage, failed-first-green log/result, routine-harness-delta, final targeted green log/result, full-checks, git-status và summary.

## 5. Giới hạn và yêu cầu 08 recheck

- DATA-B1-01 **chưa được02 tự đóng**: cần Root archive/freeze hash mới và08 xác nhận. 08 phải lấy fresh current source/new hashes trước derive/import modules, không dùng native-modules đã emit từ source cũ.
- Recheck ít nhất12counterexamples gốc, zero getter/iterator/method calls, dense/plain/frozen/nonenumerable own data validity, unknown nonreserved stripping/nonenum reserved rejection, canonical idempotence/no alias, schema/legacy boundaries và B2/B3 preservation.
- Typed mutation/selectors vẫn đòi canonical CampaignProgress như v2; unknown/raw validation không thay thế trusted caller/provenance. Observation snapshots không chứng minh player body/frustum/cinematic/restore freshness. Proxy-trap side effects không được claim đã triệt tiêu tuyệt đối.
- Main/default legacy Continue chưa harden bằng các entry mới và vẫn chưa activate campaign. Chưa media, reader, AI, authored spawn/world exit, soundscape production hoặc Windows/file:// acceptance. P1torch/Gates giữ nguyên.

## 6. Điểm bàn giao để Root mở proposal MGL-OPENING-RUNTIME-01 sau DATA closure

Đây chỉ dependency notes; chưa bắt đầu source/candidate của opening runtime:

- Giữ phần mở đầu **new-run onStart-only** trên first slice. `begin()` hiện dùng chung Start/Continue/Retry; cần controller presentation riêng/origin gating để Continue/Retry không buộc phim. Không kích hoạt toàn campaign/schema/AI để chạy CS1.
- Main cần PRE gate tập trung cho `isPlaying`, player enabled/advancePlayer, time/world dt/torch clocks và prompt/input; cosmetic/presentation có clock riêng. Capture/clear held input khi vào/ra, consume skip, trả đúng pose/focus/viewmodel trước gameplay resume; không catch-up thời gian phim.
- Beauty RenderPass/composer và normal pass phải dùng cùng active presentation camera; depth/near/far uniforms khớp. Camera gameplay/player pose không bị shot track ghi đè hoặc dùng làm boundary/AI evidence.
- Phụ thuộc03shot/light proof trên cảnh thật và04UI optional presentation/skip + viewmodel-only hide; giữ beam/light thật. Không auto-F/đèn studio hoặc dùng camera phim tạo quest credit.
- Async `audio.start().then(...)` hiện cần run-generation guard cho Start/new-run/stop/menu; UI skip/intro completion và06audio cues phải có lifetime/ownership rõ. 06A chưa source write trong task này.
- Nội dung dùng opening outline01 đã09READY+ClaudePASS SHA `7ea2ac3a3939ca32f430cb435b7dedd62b3db43afcaee5371f2b93072aaf475f`; literal/data/assets/VO/camera/UI integration cần đúng PRE/owner và bằng chứng riêng. Không chỉ dừng ở spec khi task opening được cấp thực thi, nhưng không lấy fix DATA này làm phép viết main/contracts/media.

**02 STOPWRITE / STOPRUN sau read-back/hash bàn giao; chờ Root freeze/08 recheck.**
