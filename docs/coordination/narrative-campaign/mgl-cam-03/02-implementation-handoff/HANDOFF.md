# Bàn giao MGL-CAM-03A v2 — nền chiến dịch thuần, chưa activation

- Agent `02`, UUID `01a225c9-2ec1-7b02-8b4a-2ddd750903a4`.
- Trạng thái: **READY_FOR_ROOT_REVIEW — STOPWRITE / STOPRUN**. Không Gate PASS hoặc quyền production consumer mặc nhiên.
- Workspace duy nhất: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`.
- PRE thực tế Root đã cho phép: proposal v2 SHA256 `57cb5fe755321d4d61004ce839b7331900860a51b3afe456d009ebaa1a470dce`, Claude OVERALL PASS/Exit0 và technical closure READY; source authority limited thaw chỉ bảy tệp02. Root ARCHITECTURE §2.2 đã có trước khi viết.

## 1. Tệp đã tạo/sửa

Chỉ bảy tệp được cấp quyền:

- `src/ma-giau-lac/contracts.ts`: nối thêm constants/types/interfaces/results campaign; toàn bộ 178 dòng legacy cũ giữ nguyên byte, không đổi export/shape/literal trước đó.
- `core/campaign-progress.ts` + `.test.ts`: factory/clone/validator/selectors, một requirements table n0..8, capability checks và reducer ATOMIC theo event/boundary.
- `core/campaign-intros.ts` + `.test.ts`: chỉ unlocked IDs, current autoplay candidate, mark auto/replay receipt, suppression riêng khi restore.
- `core/campaign-save.ts` + `.test.ts`: raw own-schema guard, strict mixed/reserved structures, legacy gate/well adapter, canonical make/parse/restore/retry plan không IO.

Các path core nói trên đều dưới `src/ma-giau-lac/`. Không sửa main, state/progression cũ, content/NAR02B, world/door/player/UI/audio/flashlight/config/QA tests hoặc docs. Không activation, storage write, coordinate/spawn giả, camera, AI/renderer hoặc gameplay branch mới.

## 2. Invariants và read-back/guard

- Old freeze4 manifest có38tệp: **37 tệp ngoài contracts giữ đúng SHA256 + mtime_ns + size**, không chỉ semantic equality; contracts giữ prefix cũ byte-exact.
- Runtime inventory25→31, chỉ thêm đúng sáu module/test đã cấp quyền; không missing hoặc runtime file lạ.
- Đã đọc lại source thật qua module loader của probe, đoạn validator/requirements/guard, final SHA/mtime và sao chép raw cả bảy tệp vào `source-after/`. `after-manifest.json` là manifest cuối có guardPassed=true.
- Đã `rg` lại toàn `src/ma-giau-lac/**` và `tests/**`:415hits ở `consumers-final-rg.txt`, không chỉ phạm vi02. Main/legacy consumers chưa import modules mới. Các hit e2e/v2 ngoài namespace không được dùng làm implementation.
- Tách ba giấy/mission/checkpoint thật; CPwell không cấp tutorial/lethal; CS2 không tutorial. Hunt unknown không inactive. Tên/resolved chỉ event nội bộ trusted do integration tương lai cung cấp.
- Resolved event input n6 chỉ tới n7 dù cùng observation có exit; map/paper/tutorial/route-fact không consume exit; n7 chỉ reevaluate call sau mới có thể n8. **Pure API không chứng minh freshness/provenance giữa call**; sample body sau commit/trả input, camera/restore invalidation còn PRE integration.
- Requirements dùng chung reducer/save/restore, prefix closure; resolvedExitState khác realPlayerExitTrigger; completed n8 không miễn capabilities. Thiếu post-event/cascade capability rollback toàn call, giữ giấy input, không partial progress/save hoặc nhận giấy mới.
- Key/product/version cũ giữ nguyên; new schema campaign-1 không đi qua default main. Guard mới kiểm own marker trước stringify/parser; đúng9reserved keys của proposal cho legacy; unknown nonreserved fields strip/copy, không mang references. Existing legacy parser/default Continue **chưa harden**.
- Legacy cổng/giếng hỗ trợ cả menu/playing/paused/dead; ending và prefix2/3 preservation-block, không fake tutor/resolved/seen hoặc fallback gate. Ghost caught không phải GamePhase.
- Provided là đã bắt đầu cung cấp, không đã xem hết; restore suppression không giả receipt. Replay existing vẫn accepted/existing; auto existing repeat hoặc locked nếu suppressed.
- Không có runtime geometry/material/audio/listener/resource mới để dispose trong gói thuần; không thay nghĩa vụ dispose ở integration sau.

## 3. Lệnh thực tế và kết quả cuối

| Lệnh | Kết quả | Log |
| --- | --- | --- |
| `npm run typecheck` | Exit0 | `typecheck-final.log` |
| `npm test` | Exit0; **13files/212tests**, 38 tests campaign mới;12.67s | `npm-test-final.log` |
| `node independent-probe.mjs` (đường đầy đủ trong final-checks.json) | Exit0; **23.040 state combinations**,144 accepted và144 canonical roundtrips,17 schema cases,9 behavior cases | `independent-probe-final.log` |
| `node src/ma-giau-lac/ui/check-ui.mjs` | Exit0 | `ui-check-final.log` |
| `git diff --check` | Exit0 | `diff-check-final.log` |

Probe đọc đúng source TS thực tế, chỉ strip types và đổi extension imports sang bản mjs tạm dưới `/tmp`; ghi source hashes vào log. Bảng oracle độc lập từ spec đối chiếu n/c/checkpoint/tutorial/resolved/suppression/map. Không sửa logic source khi dựng probe, không world/DOM/storage/WebGL hoặc production writes. Node có ExperimentalWarning về stripTypeScriptTypes; giữ nguyên warning trong raw log. Các case liên-call dùng trusted DTO, **không claim đã phát hiện stale object/camera**.

Sáu tệp untracked cũng được kiểm whitespace: `git diff --no-index --check /dev/null <file>` trả1 với output rỗng do --no-index hàm ý --exit-code cho added-file diff. Không whitespace diagnostics; giữ raw exit1 ở `new-files-diff-check.json`. Wrapper guard đầu coi các1này là failure; đã đọc kết quả, sửa diễn giải guard, không sửa source hoặc rerun suite vì wrapper. Bản đầu ở `after-manifest-no-index-exit-interpretation.json`, manifest cuối giải thích rõ.

Các vòng phát hiện/sửa được bảo toàn, không nói mọi lệnh đều Exit0:

- Wrapper typecheck đầu vấp biến zsh `status` chỉ đọc sau khi chạy tsc; đọc log xác nhận nguyên nhân wrapper và thay tên biến. Typecheck cuối có Exit0 thực tế.
- Readonly helper bắt sparse arrays được Array.every bỏ holes và semantic no-op phụ thuộc thứ tự object keys. Đã sửa Array.from dense-value check và so clone whitelist; tests riêng xanh. Đây review hỗ trợ, không Claude hoặc Gate.
- Full suite đầu211/211 qua trước case own nonenumerable. Tự đọc guard phát hiện Object.entries bỏ own nonenumerable reserved fields; thêm regression test chạy **Exit1 thực tế**, lưu `nonenumerable-before-fix.log`; đổi sang Object.getOwnPropertyNames, rồi full typecheck/test/probe/UI/diff cuối xanh. Không hạ assertion hoặc timeout.

Không chạy build, E2E, render/browser, Windows hoặc Gate. Root có thể build sau STOPRUN này; first-slice QA10/10 trước đó vẫn hồ sơ bất biến, không bị dùng làm campaign acceptance.

## 4. Artifacts và hashes

- `before-guard.json`:38file hashes/mtime/size trước viết, inventory25, sáu path ABSENT.
- `contracts-before.ts`: raw contracts trước append.
- `after-manifest.json`: guard cuối, hashes/mtime/size bảy tệp, toàn37unrelated, checks và inventory.
- `source-after/src/ma-giau-lac/**`: raw bảy file source/test cuối.
- `final-checks.json`, raw logs cuối và logs các vòng trước.
- `independent-probe.mjs` + `probe-modules/`: cách tái lập probe, JS tạm dẫn xuất source thật; không bundle production.
- `consumers-final-rg.txt`, `exports-final.json`, `git-status-final.txt`, `summary.json`.

| Tệp | SHA256 cuối |
| --- | --- |
| contracts.ts | fc543ed9ddb333fe1b3ff6ee55959ee470808b9b83305a0d5bcc72f937ce6e1f |
| core/campaign-progress.ts | 4373be8e753f13134384d1a836f2ca3b47840ff4de4f1e32bb9321de275e4178 |
| core/campaign-progress.test.ts | 881e082235ef0d1c18d2b74854d8fed88f376a66fc16705ad5e99fb23cb7d3a1 |
| core/campaign-intros.ts | 6b628100b54ca1b4ae357fb99aeb1865ce3fa10e70b578b3a973bf21f06bb6c5 |
| core/campaign-intros.test.ts | d3e6a8bea773030233fb3646e84d97f3b104cfe49b37cdf313e0fe48d70d25bd |
| core/campaign-save.ts | 18fed1091342934f4c0c32335646fc6346a03bed93ff3dea5a429550e4441b33 |
| core/campaign-save.test.ts | 997c9f5bbfbe5b427733c79737da1e8e00943f8fcaa3c99838078705485f1395 |

## 5. Giới hạn còn mở

Chỉ unused pure foundation. Chưa main/reader/journal, tương tác giấy/tên thực, atomic name-readiness/hunt transaction, ghost/camera/input arbiter/timers, capability/trigger/spawn thật, world/cầu/cổng exit, eight tracks/shot lighting proof, audio hoặc production content mới. Legacy advanced migration còn preservation-block đúng scope. Chưa thay physics hoặc làm resolved/ending hoạt động trong game. Gate2/torchP1 vẫn mở; cần PRE tương ứng và QA05/07/06/08 trước activation/Gate. Không commit/push hoặc ghi thư mục chính.

## 6. Handoff API chính xác cho Root và consumers đề xuất sau review

`contracts.ts` thêm:

- `CAMPAIGN_MISSION_ORDER`, `CAMPAIGN_INTRO_IDS`, `CAMPAIGN_CHECKPOINT_IDS`, `CAMPAIGN_BOUNDARY_IDS`, `CAMPAIGN_WORLD_FACT_IDS` và các Id types tương ứng.
- `CampaignProgress`, `CampaignCapabilities`, `CampaignRequirements`, `CampaignEvent`, `CampaignObservation`, `CampaignTransitionResult`.
- `CampaignIntroStartContext`, `CampaignIntroStartResult`, `CampaignSaveData`, `CampaignSaveParseResult`, `CampaignSaveBuildResult`, `CampaignRestorePlan`, `CampaignRestoreResult`.

Progress exports:

- `createCampaignProgress(): CampaignProgress`, `cloneCampaignProgress(p): CampaignProgress`.
- `validateCampaignProgress(value: unknown): CampaignProgress | null` — canonical whitelist copy, không exception/result.status; clone đơn thuần giữ giá trị thứ tự input hợp lệ.
- `getCurrentCampaignMission(p): CampaignMissionId|null`, `getUnlockedCampaignMissions(p): CampaignMissionId[]`, `isCampaignLethalEligible(p): boolean`, `getCampaignClueAccess(p,id): owned|eligible|locked`.
- `getCampaignRequirements(p): CampaignRequirements|null`, `checkCampaignCapabilities(p,caps): boolean`.
- `reduceCampaignProgress(p,event,observation,caps): {status,progress,newlyUnlocked,introCandidate,checkpointChanged}`; status changed/repeat/locked/unavailable/capability-blocked. Typed mutation callers cung cấp canonical valid progress, không raw save; raw entry phải qua validator/parser. Mark/context/observation chỉ trusted data, không tạo quyền runtime bằng type.

Intros exports:

- `getCampaignReplayIds(p): CampaignIntroId[]`, `getCampaignAutoplayCandidate(p,context): CampaignIntroId|null`.
- `markCampaignIntroProvided(p,id,mode:'auto'|'replay',context,caps)` → accepted với receipt added|existing, progress; hoặc repeat|locked|unavailable|capability-blocked với progress clone.
- `suppressCampaignAutoplayOnRestore(p): CampaignProgress`.

Save exports:

- `parseCampaignSave(text)`, `migrateOwnLegacySave(raw:unknown)` → ok/source/save hoặc reason invalid-save|unsupported-schema|own-legacy-advanced-migration-blocked. Direct legacy migrate không là bypass schema.
- `makeCampaignSave(p,time,caps)` → ok/save hoặc invalid-save|unsupported-world; không storage.
- `prepareCampaignRestore(save,caps,reason:'continue'|'retry')`, `retryCampaignFromCheckpoint(save,caps)` → ok/plan hoặc invalid-save|unsupported-world. Plan checkpoint có kind/progress/**checkpoint**/**playTimeSeconds**; completed có kind/progress/playTimeSeconds. Không physical reset side effects hoặc pose.

Dependency: contracts→progress; intros→progress; save→progress/intros/legacy parse. Không import ngược/circular; không main consumer. Root review/hash/archive trước01consumerproposal/production content; cần API mới thì02 trước rồi owner consumer. **STOPWRITE / STOPRUN.**
