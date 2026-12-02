# MGL-CAM-03A v2 — Review DATA độc lập của 08

- Ngày: 2026-11-30. Reviewer `08`, UUID `01a22810-4b16-7a03-9c13-8c60d4030008`.
- **Phán quyết: BLOCKED — 1 nhóm lỗi P1 B1, tái hiện bằng 12 ca; không phát hiện P0 trong phạm vi DATA đã kiểm.**
- Đây là review nền hợp đồng và ba module thuần **chưa được runtime sử dụng**. Không ký Gate 2, visual, campaign playback, eight tracks, AI/camera/input/world/spawn, audio, Windows hoặc `file://`. P1 đèn pin hiện hành vẫn mở.
- Chỉ dùng worktree `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Không sửa source, tests, config, tài sản, source authority hoặc nội dung truyện. Chỉ báo cáo này thuộc lease 08; script và artifacts kiểm định nằm dưới `/tmp/mgl-cam03-data08-review/`.

## 1. Nguồn và freeze thực tế

Root đã phát `START_REVIEW` sau khi 02 `STOPWRITE / STOPRUN`. Đầu vào đã đọc và xác thực:

| Đầu vào | SHA256 |
| --- | --- |
| Proposal v2 | `57cb5fe755321d4d61004ce839b7331900860a51b3afe456d009ebaa1a470dce` |
| CAM-01 spec | `91d6ac9c2ff3805f0f158e764bf940e1d65ba93279061c9a4e9f998b8c3a6c03` |
| CAM-02 final spec | `aea8127dfaad5bebebb29d8d0834685576ce9d2b6e7d51e35e79766de3df7cff` |
| `02-implementation-handoff/HANDOFF.md` | `df0714b846655c1edc4c481c85a0bcafa07a6baf8033b79ebce12bb98566cdbe` |
| Owner `after-manifest.json` | `894735d9624cb78228e2951f483dfe9644c4f54d88cfdd882748ca81ad9aa35c` |
| Freeze 5 `source-freeze-5-data-manifest.json` | `67dfbc4b12dffa1232623a838d5edca0e67fc8c26947f3b5b608adece9ddb207` |
| Root build result `03-root-build-result.json` | `5362f2cae9bb2e76c20fe7892f3c6c5ba6fc235979dab55ee24e97e39e23cd29` |

Đường các handoff/build/freeze trên ở `docs/coordination/narrative-campaign/mgl-cam-03/`. Source authority đọc khi bắt đầu: `SOURCE_FREEZE_5_CAM03A_DATA_REVIEW`.

Đã tự đọc bảy tệp triển khai/test thực tế, dependency legacy `core/state.ts`, contracts cũ, AGENTS/TEAM/LEASES/profile 08, ARCHITECTURE §2.2, QUALITY-GATES, CAM-01/02 và PRE/technical closure đúng v2. Bảy snapshot handoff đều bằng byte với nguồn hiện hành. Prefix contracts legacy **4.253 byte / 178 dòng** giữ nguyên. Không suy đúng đắn của implementation từ PRE PASS.

## 2. P1 DATA-B1-01 — Mảng không được kiểm theo own data trước khi thành authority

### 2.1. Raw guard vẫn nhận giá trị index kế thừa trước stringify/restore

**Vị trí:** `src/ma-giau-lac/core/campaign-save.ts:27–42`, `:53–60`, `:73–90`, `:122–135`; đường validator dùng chung tại `core/campaign-progress.ts:24–26`, `:44–71`.

`jsonTree()` chỉ ràng buộc prototype đối với record; `Array.isArray()` cho mảng có custom prototype qua. Nó duyệt own descriptors hiện có nhưng không đòi mọi index từ `0` tới `length - 1` là own data. Một sparse array `length=1` có index `0` chỉ nằm trên prototype vì vậy qua raw guard. Sau đó:

- Direct `migrateOwnLegacySave(raw)` gọi `JSON.stringify(raw)` ở dòng 75. JSON materialize các giá trị index kế thừa thành phần tử thật trước parser legacy.
- Direct `prepareCampaignRestore(save, caps, reason)` đi từ raw guard tới validator; iterator và các phép đọc mảng lấy index kế thừa thành mission, clue, fact hoặc intro receipt.

**Tái hiện thật:** legacy có `completedLandmarks=Array(1)` với prototype index `0='well'`, và `clues=Array(1)` với prototype index `0='clue-well-youngest'`. Cả hai `Object.hasOwn(array, '0')` đều `false`. Kết quả thực tế lại là `ok:true/source:'own-legacy-well'`, M1 completed, giấy giếng owned, `well-paper`, suppression 2. Phiên bản prototype getter cũng được gọi **hai lần** và vẫn được nhận. Bốn ca direct campaign restore nhận tương tự cho `completedMissions`, `clues`, `worldFacts`, `providedIntros`.

Đây là vi phạm proposal v2 §7.1/§7.7 về raw guard trước stringify, không đưa inherited fields thành authority; §7.6 và ARCHITECTURE §2.2 về canonical output/không mang quyền từ dữ liệu ngoài schema. Không phải yêu cầu pure API xác thực provenance vật lý của trusted caller.

**Giới hạn:** ca bypass này thuộc direct raw-object APIs. Không kết luận một JSON text thông thường do `JSON.parse` tạo có custom prototype hoặc bypass tương tự. Default legacy parser/main vẫn chưa harden đúng giới hạn v2; lỗi ở đây thuộc entry mới đã được yêu cầu bảo vệ.

### 2.2. Standalone `validateCampaignProgress(unknown)` tin iterator/`every` của input

**Vị trí:** `src/ma-giau-lac/core/campaign-progress.ts:24–26`, `:44–52`, `:57–70`.

Public unknown validator dùng `new Set(value)`, `Array.from(value)` và phương thức lấy từ chính mảng input. Bốn ca sparse inherited-index cũng được standalone validator nhận. Hai ca khác tái hiện độc lập:

1. Tại n0, `providedIntros=['cs8']`, nhưng gắn own `Symbol.iterator` chỉ yield `'cs1'`. Validator trả progress chứa `providedIntros:['cs8']` dù nhiệm vụ 8 chưa mở. **Validate lại output đó trả `null`**: hàm đã trả output không canonical theo chính invariant của nó.
2. `completedMissions=['mission-8-exit']` với own iterator yield M1 và own `every=()=>true` được nhận rồi canonicalize thành M1 completed. Unknown array methods/properties đã tham gia quyết định prefix thay vì được bỏ hoặc từ chối.

Vi phạm proposal §4 về prefix/receipt chưa mở, §7.6 về enum-array ID và unknown nonreserved property không thành authority, §10 về `validateCampaignProgress` trả canonical whitelist copy. Raw save guard **đã chặn** ca own symbol/function này; không gộp nó thành bypass của `parseCampaignSave` hay direct restore. Đây là đường vào riêng của validator công khai, cần được bao phủ khi sửa.

### 2.3. Mức độ, điều kiện đóng và chủ sở hữu

Phân loại **P1 trong nền DATA** vì các entry mới có thể cấp tiến trình/giấy/fact/receipt từ inherited data hoặc trả canonical state sai invariant. Không gắn P0 đọc foreign save hoặc lỗi gameplay hiện hữu: product/schema vẫn được kiểm và gói này chưa activation.

Chủ sở hữu sửa: `02`, sau Root cấp đúng lease/thaw. Không thay câu chữ/facts/điều kiện mission, không nới nhận input hoặc âm thầm đổi acceptance để làm xanh test. Tối thiểu để review lại:

- Direct raw guard từ chối mảng enum có holes/index không phải own data hoặc prototype/descriptor có thể cung cấp authority; không gọi inherited getter để sanitize rồi nhận.
- Standalone unknown validator kiểm nội dung index thật bằng cơ chế không bị own iterator/`every`/`includes` hoặc inherited entries điều khiển. Array extras nonreserved không cấp quyền. Output nhận phải hợp lệ và validate lặp idempotent.
- Cả 12 ca thất bại mới phải chuyển sang từ chối đúng; giữ nguyên các ca dense canonical, nonenumerable own reserved-key rejection, unknown nonreserved stripping, không alias/mutation và schema marker matrix.
- Có regression tests thật, toàn project kiểm theo quy trình, handoff/hash/freeze mới, rồi 08 review lại. Repair raw guard đơn lẻ chưa đóng đường standalone validator và ngược lại.

## 3. Ma trận độc lập đã thực thi

Không chạy lại 212 unit tests, probe 23.040 tổ hợp của owner hoặc native QA10/10 cũ. Oracle mới dùng literal spec và fixture tự tạo; không dùng helper production làm expected. Các nhóm hành vi dùng input canonical hợp lệ được deep-freeze, kiểm clone độc lập ở kết quả denied/changed.

Lệnh thực tế: `node /tmp/mgl-cam03-data08-review/independent-data08.mjs` — **Exit 1**, 22.578 phép kiểm; **22.566 đạt / 12 thất bại**. Exit 1 được giữ nguyên; không gọi bộ kiểm này PASS.

| Nhóm mới | Đạt | Thất bại | Nội dung |
| --- | ---: | ---: | --- |
| B2/B3 reference transitions | 14.256 | 0 | Events × boundary patterns × inactive/active/unknown hunt × full/minimal capabilities; oracle riêng kiểm toàn result và atomic rollback. |
| Requirements literal table | 24 | 0 | Các row n0…n8/c0…3 hợp lệ, có/không map/facts/receipt; hai màn đầu nonlethal, sau resolved không lethal. |
| Capability reducer/save/restore agreement | 318 | 0 | Xóa từng requirement khỏi minimal manifest; cùng authority ở reducer/build/Continue/Retry, kể cả completed n8. |
| Save/restore metamorphic | 24 | 0 | Đảo set order, strip extra benign, canonical roundtrip, frozen input, restore suppression/idempotence và completed plan. |
| Intro negative reference | 7.776 | 0 | Auto/replay, current/future/unknown, ownership/readiness, phase/origin, provided/suppressed; replay existing không quest credit. |
| Intro suppression | 48 | 0 | Receipt khác suppression, restore idempotent, replay IDs chỉ unlocked, không autoplay lịch sử. |
| Own/nonenumerable reserved structures | 90 | 0 | Chín key tại root/state/door/ghost/extra array, enumerable và nonenumerable. |
| Own schema markers | 9 | 0 | Direct migration không fallback với known/unknown/null/false/empty/0/object/array/undefined own nonenumerable marker. |
| Legacy migration reference | 20 | 0 | Bốn prefix × năm GamePhase, ghost caught; gate/well giữ earned data; advanced/ending preservation-block. |
| Inherited raw legacy arrays | 0 | 2 | Data index và getter index kế thừa trước stringify. |
| Inherited campaign restore arrays | 0 | 4 | Mission/clue/fact/receipt. |
| Standalone validator inherited arrays | 0 | 4 | Cùng bốn identity arrays. |
| Standalone own iterator/every | 0 | 2 | Future receipt và fake mission prefix. |
| Product IO trap | 1 | 0 | Imports và mọi API call đã chạy không đụng storage/network/DOM/audio globals bị trap. |

**B2 không có finding mới trong phạm vi đã kiểm:** shrine-resolved n6 dừng n7, exit cùng call không được tiêu; event khác/repeat resolved ở n7 không ending; chỉ reevaluate call riêng từ n7 xét body boundary. Không đòi hoặc claim pure API phát hiện stale DTO giữa call. Sample freshness/provenance, actual body/cinematic/restore invalidation vẫn là trusted-caller preconditions và PRE integration.

**B3 không có finding mới trong phạm vi đã kiểm:** missing input/post-event/target/cascade capability rollback toàn call, không partial unlock/CP/intro candidate; owned paper đầu vào giữ nguyên. `resolvedExitState` khác trigger capability; n7/n8 không miễn requirements. Minimal current-state capabilities không bị buộc support mission tương lai khi chưa đủ predicate.

Bằng chứng lỗi chi tiết và actual output ở `independent-results.json`; repro nhỏ ở `inherited-array-repro.json`. Script đầy đủ là artifact có thể đọc/tái lập, không phải production test đã sửa.

## 4. Cách chạy nguồn và bằng chứng được kế thừa

Nguồn hiện hành được đọc qua Node `stripTypeScriptTypes` vào năm module `.mjs` dưới `/tmp`: contracts, state và ba module campaign. Chỉ bỏ erasable type và thêm `.mjs` cho relative import; không đổi logic, không copy helper test của owner. `compile-result.json` ghi hash nguồn. Đây là emit/import resolution để probe chạy source thật, **không nhận là một lượt typecheck mới**. Node ExperimentalWarning được giữ nguyên về bản chất, không che bằng claim compiler sạch.

Lần thử đầu dùng `TypeScript.transpileModule` thoát 1 vì package `typescript` khả dụng không expose `ModuleKind.CommonJS`; lỗi xảy ra trước khi emit module. Đã chuyển sang Node native strip, lệnh emit/repro thoát 0. Không có source write và không rerun các stage owner vì lỗi harness này.

Đã đọc raw log và final-checks của owner, không chạy lại:

| Người chạy | Lệnh/bằng chứng đọc | Kết quả thực tế được ghi |
| --- | --- | --- |
| 02 | `npm run typecheck` | Exit 0 |
| 02 | `npm test` | Exit 0, 13 files / 212 tests, 12.67 s |
| 02 | Owner independent probe | Exit 0, 23.040 tổ hợp state, 144 accepted/roundtrip, 17 schema và 9 behavior cases |
| 02 | `node src/ma-giau-lac/ui/check-ui.mjs` | Exit 0 |
| 02 | `git diff --check` | Exit 0; handoff giữ rõ sáu no-index exit 1 do added-file differences, không gán chúng Exit 0 |
| Root | `npm run build` | Exit 0, 2.5557 s, build record xác nhận 44 nguồn ổn định |
| 08 | Guard/hash/snapshot/consumer reads | Exit 0; trước/sau 44 SHA256 + mtime_ns + size không đổi, inventory 31 không đổi |
| 08 | New independent matrix | **Exit 1, BLOCKED**, 12 ca B1 thất bại |

Test xanh của owner và build xanh không thay thế counterexample B1 mới; không phủ nhận hoặc sửa log đã có.

## 5. Dependency, source integrity và phạm vi còn mở

- Đã `rg` toàn `src/ma-giau-lac/**` và `tests/**` cho imports/symbol campaign. Chỉ bảy tệp mới/thay đổi có consumers; `main.ts` không import nền campaign. `consumers-readonly-rg.txt` giữ raw kết quả.
- Dependency đúng một chiều: contracts → progress; intros → progress; save → progress/intros/state legacy. Contracts chỉ type-import Three.js; state không import ngược campaign. Không circular mới hoặc import UI/world/audio/flashlight.
- Ba module mới không chứa storage/network/DOM/audio/timer/resource allocation; product IO traps cũng không ghi nhận lần đọc nào. Không có GPU/audio/listener allocation mới cần dispose trong gói này. Không dùng kiểm dữ liệu thay kiểm lifecycle integration sau.
- Bảy source/test thật bằng snapshot owner; contracts prefix legacy 4.253 byte giữ nguyên. Handoff owner ghi 37 tệp ngoài contracts không đổi; kiểm 44 freeze 5 của 08 xác nhận không phát sinh đổi source/config/QA trong review.
- `before-guard.json`, `after-guard.json`, `final-source-guard.json` chứa đủ SHA256 + mtime_ns + size từng tệp và inventory31, không chỉ digest. Không phát hiện source mutation hoặc cần overwrite. Metadata ledger/status của Root ngoài 44 không bị coi là external conflict.
- Không sửa/chấp nhận lại ba giấy, tên, story facts hoặc CS6 staging; không cần hoặc yêu cầu ảnh/Claude cho audit DATA này. Chưa actual input ownership/safe hold/AI/timer/camera/beam/spawn/route facts/exit geometry/audio/Continue storage hoặc migration legacy advanced đầy đủ.

## 6. Bàn giao và STOP

**BLOCKED cho DATA v2 hiện hành** đến khi DATA-B1-01 được sửa và review lại trên hash mới. Root giữ quyền quyết định thaw và thứ tự owner; 08 không tự sửa source hoặc mở consumer production.

Artifacts nằm tại `/tmp/mgl-cam03-data08-review/`; `artifacts-sha256.json` liệt kê SHA256 và kích thước của script, kết quả, logs, derived modules, guard và static audit. Root có thể archive chúng theo lease điều phối. Báo cáo này không nằm trong manifest artifact để tránh tự tham chiếu hash; hash báo cáo được gửi trong handoff.

**08 STOPWRITE / STOPRUN sau khi đọc lại báo cáo, xác nhận hash và final source guard. Không Gate PASS, không activation, không commit/push.**
