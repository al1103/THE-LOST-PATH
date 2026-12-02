Bạn là Claude reviewer độc lập, chỉ đọc, không có tools. Review ĐÚNG phần MGL-CAM03B-ARRAY-01 proposal và FULL candidate patch bên dưới TRƯỚC khi triển khai. Hãy chỉ ra ambiguity, bugs, risk, thiếu tiêu chí; kết luận OVERALL PASS hoặc OVERALL BLOCKED rõ ràng. PASS chỉ cho sửa DATA-B1-01 trên bốn path; không Gate/runtime activation/audio/visual. Giữ B2/B3 semantics, public shape và raw reserved markers. Đặc biệt soi detached copies vs input methods/getters, inherited indices/toJSON trước stringify, canonical idempotence, regression đủ12cases08. Candidate chưa compile/test, đó là acceptance SAU PRE, không tự coi đã xanh. Không yêu cầu user confirmation.


## PROPOSAL
# MGL-CAM03B-ARRAY-01 — đóng DATA-B1-01 trước activation

- Ngày 2026-12-01; Lead02, UUID `01a225c9-2ec1-7b02-8b4a-2ddd750903a4`.
- **Trạng thái: READY_FOR_ROOT_PRE — READ-ONLY / STOP.** Chưa Claude PRE, chưa source write/thaw, chưa test/compile/build/probe mới, chưa DATA PASS hoặc Gate PASS.
- Workspace duy nhất `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`; `SOURCE_FREEZE_5_CAM03A_DATA_REVIEW` vẫn ACTIVE. Chỉ tạo proposal/candidate/patch/guard dưới `/tmp`. Không ghi thư mục chính hoặc source/docs/config trong worktree; không commit/push.
- Đây là prerequisite DATA cho yêu cầu âm thanh + video cốt truyện khi Bắt đầu rồi tự tiếp game. Không triển khai media hoặc activation trong phần sửa này.

## 1. Bằng chứng gốc và phạm vi cần đóng

Đã đọc AGENTS/PRE/single-writer rules, LEASES, current authority, source/test thật và báo cáo08 đúng SHA256 `2c8208da103e0f6fd56785f8701c6e66804659749882063e6a4d5ff0a318e2e1` tại `docs/reviews/ma-giau-lac/milestone-cam-03-data-review.md`.

Bằng chứng08 đã thực thi, **không chạy lại để lấy kết quả**: `/tmp/mgl-cam03-data08-review/independent-results.json` ghi Exit1/BLOCKED,22.578 checks với12 failures B1; repro tối giản `/tmp/mgl-cam03-data08-review/inherited-array-repro.json`. Hai đường lỗi độc lập:

1. Raw jsonTree nhận custom-prototype/sparse arrays thiếu own index data. Direct migration stringify materialize inherited well/clue; direct restore cũng nhận mission/clue/fact/receipt từ index kế thừa. Prototype getter đã thực sự bị gọi2lần trong bằng chứng08.
2. Public `validateCampaignProgress(unknown)` dùng input iterator/methods để xác thực, sau đó lại đọc mảng input. Own iterator/every có thể giả prefix; own iterator có thể che future receipt cs8, để output không validate lại được.

Không gộp đây thành lỗi JSON text thông thường hoặc default legacy parser. Parser/main legacy vẫn ngoài phạm vi hardening. B2 resolved hard stop/caller freshness và B3 atomic/capabilities không được thay semantics.

## 2. Candidate chính xác và lease

**Patch đầy đủ:** `/tmp/mgl-cam03b-array-fix-candidate.patch`

**SHA256:** `c85c4ee5501bef788f0d5eb6a850bd7f81e0c1632d13bafc4038072926a2e03c`

Candidate raw copies và metadata ở `/tmp/mgl-cam03b-array-fix-candidate/`. Chỉ bốn tệp được đề nghị thaw sau PRE:

| Tệp dưới src/ma-giau-lac/core | Base SHA256 freeze5 | Candidate SHA256 |
| --- | --- | --- |
| campaign-progress.ts | 4373be8e753f13134384d1a836f2ca3b47840ff4de4f1e32bb9321de275e4178 | 73894b5d10e9b6cc79d4a2dbc6e69863d97edbe1cf0ab53efdea88c1f4a2e519 |
| campaign-save.ts | 18fed1091342934f4c0c32335646fc6346a03bed93ff3dea5a429550e4441b33 | e5397d2f22690a8b96be30061ec903c82bd82325ff1f52e49d3abe61b06c3d7b |
| campaign-progress.test.ts | 881e082235ef0d1c18d2b74854d8fed88f376a66fc16705ad5e99fb23cb7d3a1 | 18b875614ccaaa7f7040195909d40b8159747a7e94ef69cd66e19de1a14685be |
| campaign-save.test.ts | 997c9f5bbfbe5b427733c79737da1e8e00943f8fcaa3c99838078705485f1395 | ca272c427881c899ac51d6825ab6ecf51119f3d71f046992d2aa5453dc7261c1 |

Không contracts/schema/export-shape changes, không module mới; không intros/main/state/progression/content/world/UI/audio/flashlight/config/QA changes. Không có consumer production mới hoặc activation ngầm. Các helper mới là private trong progress; save tiếp tục phụ thuộc progress/intros/state theo chiều đã có, không vòng import.

`git apply --check /tmp/mgl-cam03b-array-fix-candidate.patch` đã chạy **Exit0**, chỉ kiểm hunk trên source base, không apply/compile/test candidate. Không coi đó là runtime/data acceptance.

## 3. Cách sửa trong candidate

### 3.1 Standalone validator: own descriptors → detached member arrays

- Thay boolean typeguard `members` bằng private `memberValues`, trả mảng copy mới hoặc null. Không trả boolean rồi tiếp tục đọc mảng chưa tách.
- Chỉ nhận array có prototype chính xác `Array.prototype`. Custom/subclass/null-prototype arrays bị từ chối, kể cả dense; đây là lựa chọn plain-array bảo thủ. Plain frozen arrays vẫn nhận.
- Đọc own descriptor của length và từng `String(i)`. Chỉ own **data** descriptor với own `value` được dùng; không getter/index kế thừa/hole. Length enum array không được vượt số ID cho phép trước vòng lặp, tránh đọc indices không cần thiết. Không yêu cầu enumerable/writable/configurable, nên nonenumerable/frozen own data indices vẫn hợp lệ.
- Mỗi own numeric value phải là primitive string thuộc enum cho phép, unique; dùng mảng copy nội bộ để kiểm trùng. Không `new Set(input)`, `Array.from(input)`, input spread/slice, `.call(input)`, structuredClone hoặc JSON roundtrip để sanitize.
- Lấy cả tám required progress fields — arrays và flags/checkpoint/suppression — qua private `ownDataFields` và own data descriptors. Không đọc `value.completedMissions` hoặc required-field getter trước sanitizer; không dùng inherited progress fields.
- Prefix/count/filter/includes/canonical output chỉ query các arrays copy hoặc constants nội bộ. Không gọi iterator/every/includes/filter/constructor/toJSON thuộc input. Named/symbol method/getter extras không tham gia authority của validator và không được mang sang output; không gọi chúng để “làm sạch”. Actual numeric values vẫn phải hợp lệ, nên own iterator không thể che cs8 hoặc mission8.
- Unknown benign data extras vẫn được strip. Accepted output là canonical plain data, validate lại cùng giá trị, arrays độc lập với input. Việc strip extras ở standalone validator không nới raw JSON guard: raw symbols/functions/accessors tiếp tục bị từ chối như cũ.
- Descriptor operations ném lỗi thì helper fail-closed. Không claim descriptor APIs vô hiệu mọi Proxy trap hoặc chứng minh provenance runtime.

### 3.2 Các caller của members phải dùng copy thật

Không để một typeguard “an toàn” rồi `.includes` lại trên mảng input:

- `checkCampaignCapabilities` lấy required fields bằng own data descriptors, copy bốn enum arrays rồi chỉ dùng copies cho requirements membership. Không gọi capabilities.*.includes do input cung cấp. Schema/revision/booleans và requirements n0..8 giữ cùng semantics trên manifest canonical hợp lệ.
- Reducer snapshot required observation fields và playerBoundaries copy, rồi đưa một observation plain-data mới vào boundary step. Own includes của input không thể tạo boundary credit. Event/predicate/atomic rollback/candidate suppression/resolved hard stop không đổi.
- Canonical typed CampaignProgress của mutation/selectors vẫn là precondition v2; việc sửa unknown/raw entry không thêm epoch/physics proof hoặc thay quyền trusted caller. Không mở rộng thành sửa toàn bộ runtime/AI/clone chính sách.

### 3.3 Raw jsonTree trước stringify/direct restore

- Với mọi raw array, trước recursion/stringify: prototype phải là Array.prototype; own length descriptor hợp lệ; mọi index 0..length-1 phải là own data descriptor. Không dùng inherited getter/value để materialize thành own authority.
- Chặn custom prototype còn đóng đường inherited toJSON trên dense array trước `JSON.stringify(raw)` của legacy adapter. Chỉ kiểm own indices mà cho custom prototype qua là chưa đủ.
- Duyệt own descriptor tree hiện có tiếp tục giữ: reject symbols/functions/accessors/cycles/non-JSON data; structural scan vẫn nhìn mọi own property name, kể cả nonenumerable/extras để chặn đúng chín reserved keys. Không chỉ sanitize indices rồi bỏ reserved scan.
- Dùng `Object.hasOwn(descriptor,'value')` cho data descriptor checks, gồm schema marker; không lấy inherited `value` của descriptor làm dữ liệu.
- Unknown nonreserved JSON-compatible extras vẫn bị whitelist-strip ở canonical output; API marker/dispatch/no-fallback, discriminator/version/key, gate/well mapping, advanced/ending preservation-block giữ nguyên. Không sửa parser legacy/default main.

## 4. Regression và acceptance cần thực thi SAU PRE/thaw

Candidate thêm hai describe groups chứa DATA-B1-01, đủ mười hai ca gốc08:

| Ca gốc08 | Candidate test coverage | Kết quả yêu cầu trên source mới |
| --- | --- | --- |
| 2 raw legacy inherited arrays, data/getter | it.each false/true trong save tests | invalid-save; own indices vẫn thiếu; getter counter0, không materialize well/clue |
| 4 direct campaign restore arrays | bốn fields trong save tests | invalid-save cho mission/clue/fact/receipt kế thừa |
| 4 standalone inherited arrays | bốn fields trong progress tests | null, không canonicalize inherited authority |
| future receipt iterator spoof | standalone cs8 stored/cs1 yielded | null, iterator không được gọi |
| fake prefix iterator+every | stored mission8/yield M1/own every true | null, cả hai hooks không được gọi |

Edges thêm, không thay assertion để né lỗi:

- Inherited index getter cho cả bốn field ở restore và validator; counters0.
- Required progress field getter và own numeric getter; reject không gọi.
- Own every/includes/filter/iterator/constructor/toJSON getter/method extras không được dùng để ra quyết định. Với actual dense values hợp lệ ở standalone validator, kết quả đúng canonical values, extras bị strip và counters0.
- Capability missing M1 không được own includes biến thành ready; empty boundary không được own includes biến thành traversal. Cả hai kiểm trên detached copies.
- Dense custom prototype có inherited toJSON bị chặn trước stringify/getter call. Raw own index/extra accessors bị chặn không gọi.
- Plain frozen arrays và nonenumerable OWN data indices được nhận; benign nonreserved data extras bị strip, không alias; accepted output revalidate/restore idempotent.
- Nonplain/null-prototype arrays bị reject; oversized sparse enum case chỉ length9 + getter counter, **không** tạo/iterate mảng nhiều tỉ phần tử khi chạy red trên baseline.
- Giữ nguyên toàn bộ tests v2 đã có cho nine reserved/nonenumerable keys, marker matrix, roundtrip, phases/migration boundaries, B2/B3, intro suppression/replay và IO traps.

Các tests và candidate chưa được chạy/compile. Không chuyển BLOCKED của08 thành PASS dựa trên đọc code hoặc patch-apply-check.

## 5. Thứ tự triển khai sau Root PRE PASS, ledger và thaw

Root gửi đúng proposal + **full patch SHA trên** cho Claude. Chỉ sau PASS của bản hiện tại, ledger/thaw đúng bốn path và fresh guard đạt mới02 tự làm tiếp, không hỏi lại user:

1. Kiểm nguồn base SHA/mtime/inventory44; không có writer khác hoặc target drift. Nếu drift không overwrite/revert; báo Root.
2. Apply **chỉ hai test-file hunks** từ full patch đã duyệt bằng git apply --include cho đúng hai .test.ts paths. Chưa apply runtime hunks.
3. Chạy targeted red:

```sh
npm test -- src/ma-giau-lac/core/campaign-progress.test.ts src/ma-giau-lac/core/campaign-save.test.ts -t DATA-B1-01
```

Đọc/lưu raw log và exit thực. Phải thấy các counterexample gốc được bắt trên source cũ; không coi lỗi compile/harness hoặc zero tests là red hợp lệ. Nếu kết quả khác dự kiến, đọc defect trước khi tiếp tục; không retry mù hoặc tăng timeout.

4. Fresh-read hai production modules rồi apply **chỉ hai runtime-file hunks** từ cùng full patch (git apply --include đúng campaign-progress.ts và campaign-save.ts). Không apply toàn patch lần nữa lên tests đã đổi. So final4file hashes với candidate metadata.
5. Chạy targeted green cùng lệnh trên, rồi full-project `npm run typecheck`, `npm test`, UI checker và `git diff --check`. Giữ logs red/green và failures trung gian nếu có. Root build sau STOP theo quy trình hoặc quyết định riêng; không chạy lại oracle23.040/NAR/E2E cũ chỉ để lấy result. Tests mới/full suite trên source mới là bằng chứng sửa thực tế, không kế thừa PASS cũ làm PASS mới.
6. Fresh read-back/hash/mtime/entry inventory sau tác vụ dài, xác minh bốn paths đúng delta và 40/44 baseline paths còn lại nguyên, contracts/API/main/intros/state không đổi. Lưu raw sources/patch/logs/handoff `/tmp`, STOPWRITE/STOPRUN để Root archive/new freeze.
7. **08 recheck bắt buộc trên hash mới:** ít nhất12counterexamples + zero getters + standalone idempotence/raw gate preservation và các edges liên quan; không tái gắn PASS báo cáo cũ. DATA-B1-01 chỉ đóng khi08 xác nhận sạch. Sau đó Root mới xét activation media/input/audio/camera theo PRE và dependencies riêng, không tự mở Gate2 hoặc xóa P1torch.

## 6. Guard và giới hạn của lần bàn giao proposal

- Read-only source đầu vào:44/44 SHA khớp freeze5; namespace inventory31. `before-guard.json` trong candidate directory ghi SHA256/mtime_ns/size cho từng tệp để kiểm lại cuối lượt.
- `candidate-files.json` ghi base/candidate SHA4tệp; chỉ candidate copies dưới /tmp được ghi. Full patch thay đúng4paths, không đụng contracts/export set/legacy source. Git apply --check Exit0 không ghi repo.
- Đã đọc review/repro thực tế; chưa chạy lại08matrix,212unit,23.040oracle,NAR,E2E,build hoặc any gameplay/render. Không gọi Claude.
- Read-only phụ tá chỉ góp ý về own descriptors/copies, không artifacts/probes/writes hoặc chữ ký Gate; đã final và không tạo/resume thêm agent theo Root concurrency steering.
- Giữ SOURCE FREEZE5, DATA review hiện **BLOCKED**, P1torch/Gates và mọi phần runtime/media đang thiếu. **STOP** chờ Root review đúng hash proposal/patch; không tự apply hoặc coi candidate là source đã sửa.


## FULL PATCH
--- a/src/ma-giau-lac/core/campaign-progress.ts
+++ b/src/ma-giau-lac/core/campaign-progress.ts
@@ -21,9 +21,35 @@
   return typeof value === 'object' && value !== null && !Array.isArray(value);
 }
 
-function members<T extends string>(value: unknown, allowed: readonly T[]): value is T[] {
-  return Array.isArray(value) && new Set(value).size === value.length
-    && Array.from(value).every(id => typeof id === 'string' && allowed.includes(id as T));
+function ownDataFields(value: unknown, keys: readonly string[]): Record<string, unknown> | null {
+  try {
+    if (!record(value)) return null;
+    const fields: Record<string, unknown> = {};
+    for (const key of keys) {
+      const descriptor = Object.getOwnPropertyDescriptor(value, key);
+      if (!descriptor || !Object.hasOwn(descriptor, 'value')) return null;
+      fields[key] = descriptor.value;
+    }
+    return fields;
+  } catch { return null; }
+}
+
+function memberValues<T extends string>(value: unknown, allowed: readonly T[]): T[] | null {
+  try {
+    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return null;
+    const length = Object.getOwnPropertyDescriptor(value, 'length');
+    if (!length || !Object.hasOwn(length, 'value') || !Number.isInteger(length.value)
+      || length.value < 0 || length.value > allowed.length) return null;
+    const values: T[] = [];
+    for (let index = 0; index < length.value; index += 1) {
+      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
+      if (!descriptor || !Object.hasOwn(descriptor, 'value')) return null;
+      const id: unknown = descriptor.value;
+      if (typeof id !== 'string' || !allowed.includes(id as T) || values.includes(id as T)) return null;
+      values.push(id as T);
+    }
+    return values;
+  } catch { return null; }
 }
 
 export function createCampaignProgress(): CampaignProgress {
@@ -42,33 +68,32 @@
 }
 
 export function validateCampaignProgress(value: unknown): CampaignProgress | null {
-  if (!record(value) || !PROGRESS_KEYS.every(key => Object.hasOwn(value, key))) return null;
-  if (!members(value.completedMissions, CAMPAIGN_MISSION_ORDER)
-    || !value.completedMissions.every((id, index) => id === CAMPAIGN_MISSION_ORDER[index])) return null;
-  const n = value.completedMissions.length;
-  if (!members(value.clues, ['paper-map', ...STORY_CLUE_IDS])) return null;
-  const c = value.clues.filter(id => id !== 'paper-map').length;
+  const fields = ownDataFields(value, PROGRESS_KEYS);
+  if (!fields) return null;
+  const completed = memberValues(fields.completedMissions, CAMPAIGN_MISSION_ORDER);
+  if (!completed || !completed.every((id, index) => id === CAMPAIGN_MISSION_ORDER[index])) return null;
+  const n = completed.length;
+  const clues = memberValues(fields.clues, ['paper-map', ...STORY_CLUE_IDS]);
+  if (!clues) return null;
+  const c = clues.filter(id => id !== 'paper-map').length;
   if (c < CLUE_RANGES[n][0] || c > CLUE_RANGES[n][1]
-    || !STORY_CLUE_IDS.slice(0, c).every(id => value.clues instanceof Array && value.clues.includes(id))) return null;
+    || !STORY_CLUE_IDS.slice(0, c).every(id => clues.includes(id))) return null;
   const checkpoint = n === 1 && c === 1 ? 'well-paper' : CHECKPOINTS[n];
-  if (value.checkpoint !== checkpoint || typeof value.tutorialProvided !== 'boolean'
-    || (n === 0 && value.tutorialProvided) || (n >= 2 && !value.tutorialProvided)
-    || value.resolved !== (n >= 7)) return null;
-  if (!members(value.worldFacts, CAMPAIGN_WORLD_FACT_IDS)
-    || !members(value.providedIntros, CAMPAIGN_INTRO_IDS.slice(0, Math.min(8, n + 1)))
-    || typeof value.autoplaySuppressedThrough !== 'number'
-    || !Number.isInteger(value.autoplaySuppressedThrough) || value.autoplaySuppressedThrough < 0
-    || value.autoplaySuppressedThrough > Math.min(8, n + 1)) return null;
-  const clues = value.clues;
-  const facts = value.worldFacts;
-  const provided = value.providedIntros;
+  if (fields.checkpoint !== checkpoint || typeof fields.tutorialProvided !== 'boolean'
+    || (n === 0 && fields.tutorialProvided) || (n >= 2 && !fields.tutorialProvided)
+    || fields.resolved !== (n >= 7)) return null;
+  const facts = memberValues(fields.worldFacts, CAMPAIGN_WORLD_FACT_IDS);
+  const provided = memberValues(fields.providedIntros, CAMPAIGN_INTRO_IDS.slice(0, Math.min(8, n + 1)));
+  if (!facts || !provided || typeof fields.autoplaySuppressedThrough !== 'number'
+    || !Number.isInteger(fields.autoplaySuppressedThrough) || fields.autoplaySuppressedThrough < 0
+    || fields.autoplaySuppressedThrough > Math.min(8, n + 1)) return null;
   return {
     completedMissions: CAMPAIGN_MISSION_ORDER.slice(0, n),
     clues: [...(clues.includes('paper-map') ? ['paper-map' as const] : []), ...STORY_CLUE_IDS.slice(0, c)],
-    checkpoint, tutorialProvided: value.tutorialProvided, resolved: value.resolved,
+    checkpoint, tutorialProvided: fields.tutorialProvided, resolved: fields.resolved,
     worldFacts: CAMPAIGN_WORLD_FACT_IDS.filter(id => facts.includes(id)),
     providedIntros: CAMPAIGN_INTRO_IDS.filter(id => provided.includes(id)),
-    autoplaySuppressedThrough: value.autoplaySuppressedThrough,
+    autoplaySuppressedThrough: fields.autoplaySuppressedThrough,
   };
 }
 
@@ -108,20 +133,24 @@
 
 export function checkCampaignCapabilities(p: Readonly<CampaignProgress>, capabilities: Readonly<CampaignCapabilities>): boolean {
   const requirements = getCampaignRequirements(p);
-  if (!requirements || !record(capabilities) || capabilities.schema !== 'campaign-1'
-    || typeof capabilities.revision !== 'string' || capabilities.revision.trim().length === 0
-    || !members(capabilities.missions, CAMPAIGN_MISSION_ORDER)
-    || !members(capabilities.checkpoints, CAMPAIGN_CHECKPOINT_IDS)
-    || !members(capabilities.boundaries, CAMPAIGN_BOUNDARY_IDS)
-    || !members(capabilities.worldFacts, CAMPAIGN_WORLD_FACT_IDS)) return false;
+  const fields = ownDataFields(capabilities, [
+    'schema', 'revision', 'missions', 'checkpoints', 'boundaries', 'worldFacts',
+    'tutorialOpportunity', 'shrineNameTransaction', 'resolvedExitState', 'realPlayerExitTrigger',
+  ]);
+  if (!requirements || !fields || fields.schema !== 'campaign-1'
+    || typeof fields.revision !== 'string' || fields.revision.trim().length === 0) return false;
+  const missions = memberValues(fields.missions, CAMPAIGN_MISSION_ORDER);
+  const checkpoints = memberValues(fields.checkpoints, CAMPAIGN_CHECKPOINT_IDS);
+  const boundaries = memberValues(fields.boundaries, CAMPAIGN_BOUNDARY_IDS);
+  const facts = memberValues(fields.worldFacts, CAMPAIGN_WORLD_FACT_IDS);
+  if (!missions || !checkpoints || !boundaries || !facts) return false;
   for (const key of ['tutorialOpportunity', 'shrineNameTransaction', 'resolvedExitState', 'realPlayerExitTrigger'] as const) {
-    if (!Object.hasOwn(capabilities, key) || typeof capabilities[key] !== 'boolean'
-      || (requirements[key] && !capabilities[key])) return false;
+    if (typeof fields[key] !== 'boolean' || (requirements[key] && !fields[key])) return false;
   }
-  return requirements.missions.every(id => capabilities.missions.includes(id))
-    && capabilities.checkpoints.includes(requirements.checkpoint)
-    && requirements.boundaries.every(id => capabilities.boundaries.includes(id))
-    && requirements.worldFacts.every(id => capabilities.worldFacts.includes(id));
+  return requirements.missions.every(id => missions.includes(id))
+    && checkpoints.includes(requirements.checkpoint)
+    && requirements.boundaries.every(id => boundaries.includes(id))
+    && requirements.worldFacts.every(id => facts.includes(id));
 }
 
 function result(p: Readonly<CampaignProgress>, status: CampaignTransitionResult['status']): CampaignTransitionResult {
@@ -152,9 +181,13 @@
   p: Readonly<CampaignProgress>, event: CampaignEvent, observation: Readonly<CampaignObservation>,
   capabilities: Readonly<CampaignCapabilities>,
 ): CampaignTransitionResult {
-  if (observation.phase !== 'playing' || observation.gameplayInputAvailable !== true
-    || !['inactive', 'active', 'unknown'].includes(observation.hunt)
-    || !members(observation.playerBoundaries, CAMPAIGN_BOUNDARY_IDS)) return result(p, 'unavailable');
+  const observed = ownDataFields(observation, ['phase', 'gameplayInputAvailable', 'hunt', 'playerBoundaries']);
+  const boundaries = observed ? memberValues(observed.playerBoundaries, CAMPAIGN_BOUNDARY_IDS) : null;
+  if (!observed || !boundaries || observed.phase !== 'playing' || observed.gameplayInputAvailable !== true
+    || (observed.hunt !== 'inactive' && observed.hunt !== 'active' && observed.hunt !== 'unknown')) return result(p, 'unavailable');
+  const currentObservation: CampaignObservation = {
+    phase: 'playing', gameplayInputAvailable: true, hunt: observed.hunt, playerBoundaries: boundaries,
+  };
   if (!checkCampaignCapabilities(p, capabilities)) return result(p, 'capability-blocked');
   let draft = cloneCampaignProgress(p);
   const n = p.completedMissions.length;
@@ -193,7 +226,7 @@
   if (!checkCampaignCapabilities(draft, capabilities)) return result(p, 'capability-blocked');
   if (event.type !== 'shrine-resolved') {
     for (let step = 0; step < 8; step += 1) {
-      const next = nextBoundaryStep(draft, event, observation, n);
+      const next = nextBoundaryStep(draft, event, currentObservation, n);
       if (!next) break;
       if (!checkCampaignCapabilities(next, capabilities)) return result(p, 'capability-blocked');
       draft = next;
--- a/src/ma-giau-lac/core/campaign-save.ts
+++ b/src/ma-giau-lac/core/campaign-save.ts
@@ -33,9 +33,18 @@
   if (value === null || typeof value === 'string' || typeof value === 'boolean') return true;
   if (typeof value === 'number') return Number.isFinite(value);
   if ((!record(value) && !Array.isArray(value)) || ancestors.has(value)) return false;
+  if (Array.isArray(value)) {
+    if (Object.getPrototypeOf(value) !== Array.prototype) return false;
+    const length = Object.getOwnPropertyDescriptor(value, 'length');
+    if (!length || !Object.hasOwn(length, 'value') || !Number.isInteger(length.value) || length.value < 0) return false;
+    for (let index = 0; index < length.value; index += 1) {
+      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
+      if (!descriptor || !Object.hasOwn(descriptor, 'value')) return false;
+    }
+  }
   ancestors.add(value);
   const descriptors = Object.getOwnPropertyDescriptors(value);
-  if (Object.getOwnPropertySymbols(value).length || Object.values(descriptors).some(d => !('value' in d))) return false;
+  if (Object.getOwnPropertySymbols(value).length || Object.values(descriptors).some(d => !Object.hasOwn(d, 'value'))) return false;
   const valid = Object.entries(descriptors).every(([key, descriptor]) =>
     (Array.isArray(value) && key === 'length') || jsonTree(descriptor.value, ancestors));
   ancestors.delete(value);
@@ -54,7 +63,7 @@
   if (!record(raw)) return 'invalid-save';
   const descriptor = Object.getOwnPropertyDescriptor(raw, 'schema');
   const marked = Object.hasOwn(raw, 'schema');
-  if (marked && (!descriptor || !('value' in descriptor) || legacyOnly || descriptor.value !== 'campaign-1')) return 'unsupported-schema';
+  if (marked && (!descriptor || !Object.hasOwn(descriptor, 'value') || legacyOnly || descriptor.value !== 'campaign-1')) return 'unsupported-schema';
   if (!jsonTree(raw) || !['product', 'version', 'state'].every(key => Object.hasOwn(raw, key))
     || raw.product !== 'ma-giau-lac' || raw.version !== 1
     || !structuralKeysValid(raw, marked)) return 'invalid-save';
--- a/src/ma-giau-lac/core/campaign-progress.test.ts
+++ b/src/ma-giau-lac/core/campaign-progress.test.ts
@@ -142,3 +142,108 @@
     const copy = cloneCampaignProgress(freeze(p)); copy.clues.push('paper-map'); expect(p.clues).not.toContain('paper-map');
   });
 });
+
+describe('DATA-B1-01 standalone own-array regression', () => {
+  const fields = ['completedMissions', 'clues', 'worldFacts', 'providedIntros'] as const;
+  function progressFor(field: typeof fields[number]): CampaignProgress {
+    if (field === 'completedMissions') return stage(1);
+    if (field === 'clues') return stage(1, 1);
+    const p = stage(0);
+    if (field === 'worldFacts') p.worldFacts = ['pond-shortcut-open'];
+    if (field === 'providedIntros') p.providedIntros = ['cs1'];
+    return p;
+  }
+  function inheritedArray(value: string, getter: boolean, read: () => void): string[] {
+    const array = Array(1);
+    const prototype = Object.create(Array.prototype);
+    Object.defineProperty(prototype, '0', getter ? { get() { read(); return value; } } : { value });
+    Object.setPrototypeOf(array, prototype);
+    return array;
+  }
+  it.each(fields)('DATA-B1-01 rejects inherited standalone %s', field => {
+    const p = progressFor(field);
+    const value = p[field][0];
+    (p as any)[field] = inheritedArray(value, false, () => {});
+    expect(Object.hasOwn(p[field], '0')).toBe(false);
+    expect(validateCampaignProgress(p)).toBeNull();
+  });
+  it.each(fields)('rejects inherited index getter in %s without calling it', field => {
+    const p = progressFor(field); let reads = 0;
+    (p as any)[field] = inheritedArray(p[field][0], true, () => { reads++; });
+    expect(validateCampaignProgress(p)).toBeNull(); expect(reads).toBe(0);
+  });
+  it('DATA-B1-01 rejects future receipt despite an own iterator yielding an unlocked receipt', () => {
+    const p = stage(0); p.providedIntros = ['cs8']; let calls = 0;
+    Object.defineProperty(p.providedIntros, Symbol.iterator, { value: function* () { calls++; yield 'cs1'; } });
+    expect(validateCampaignProgress(p)).toBeNull(); expect(calls).toBe(0);
+  });
+  it('DATA-B1-01 rejects fake prefix despite own iterator and every hooks', () => {
+    const p = stage(1); p.completedMissions = ['mission-8-exit']; let calls = 0;
+    Object.defineProperty(p.completedMissions, Symbol.iterator, { value: function* () { calls++; yield 'mission-1-gate'; } });
+    Object.defineProperty(p.completedMissions, 'every', { value: () => { calls++; return true; } });
+    expect(validateCampaignProgress(p)).toBeNull(); expect(calls).toBe(0);
+  });
+  it('reads required progress fields and numeric indices only from own data descriptors', () => {
+    for (const key of Object.keys(stage(2))) {
+      const p: any = stage(2); const value = p[key]; let reads = 0;
+      Object.defineProperty(p, key, { get() { reads++; return value; } });
+      expect(validateCampaignProgress(p)).toBeNull(); expect(reads).toBe(0);
+    }
+    for (const field of fields) {
+      const p = progressFor(field); const value = p[field][0]; let reads = 0;
+      Object.defineProperty(p[field], '0', { get() { reads++; return value; } });
+      expect(validateCampaignProgress(p)).toBeNull(); expect(reads).toBe(0);
+    }
+    expect(validateCampaignProgress(Object.create(stage(2)))).toBeNull();
+  });
+  it('strips input methods and named getter extras without invoking them or changing canonical values', () => {
+    const p = stage(2); p.worldFacts = ['pond-shortcut-open']; let calls = 0;
+    const expected = validateCampaignProgress(p);
+    for (const array of [p.completedMissions, p.clues, p.worldFacts, p.providedIntros]) {
+      Object.defineProperty(array, Symbol.iterator, { value: function* () { calls++; yield 'foreign'; } });
+      for (const name of ['every', 'filter', 'includes', 'constructor', 'toJSON']) {
+        Object.defineProperty(array, name, { get() { calls++; throw new Error('input hook must not run'); } });
+      }
+      Object.defineProperty(array, 'extra', { value: { benign: [1, 2] }, enumerable: false });
+    }
+    const valid = validateCampaignProgress(p);
+    expect(valid).toEqual(expected); expect(calls).toBe(0);
+    expect(valid).not.toBeNull();
+    if (valid) {
+      independent(valid, p); expect(validateCampaignProgress(valid)).toEqual(valid);
+      for (const array of [valid.completedMissions, valid.clues, valid.worldFacts, valid.providedIntros]) {
+        expect(Object.getOwnPropertySymbols(array)).toEqual([]);
+        expect(Object.hasOwn(array, 'every')).toBe(false); expect(Object.hasOwn(array, 'extra')).toBe(false);
+      }
+    }
+  });
+  it('keeps frozen and nonenumerable own data indices valid without aliases', () => {
+    const p = stage(2); const expected = cloneCampaignProgress(p);
+    for (const array of [p.completedMissions, p.clues, p.worldFacts, p.providedIntros]) {
+      for (let index = 0; index < array.length; index++) Object.defineProperty(array, String(index), { value: array[index], enumerable: false, writable: false });
+      Object.freeze(array);
+    }
+    Object.freeze(p);
+    const valid = validateCampaignProgress(p);
+    expect(valid).toEqual(expected);
+    if (valid) { independent(valid, p); expect(validateCampaignProgress(valid)).toEqual(valid); }
+  });
+  it('uses detached member copies for capability and boundary decisions too', () => {
+    const p = stage(0); const capability = caps(); capability.missions = []; let calls = 0;
+    Object.defineProperty(capability.missions, 'includes', { value: () => { calls++; return true; } });
+    expect(checkCampaignCapabilities(p, capability)).toBe(false);
+    const observed = observation();
+    Object.defineProperty(observed.playerBoundaries, 'includes', { value: () => { calls++; return true; } });
+    const result = reduceCampaignProgress(p, { type: 'reevaluate-boundaries' }, observed, caps());
+    expect(result.status).toBe('repeat'); expect(result.progress).toEqual(p); expect(calls).toBe(0);
+  });
+  it('rejects nonplain arrays and oversized sparse enum arrays before reading indices', () => {
+    for (const prototype of [null, Object.create(Array.prototype)]) {
+      const p = stage(0); Object.setPrototypeOf(p.providedIntros, prototype);
+      expect(validateCampaignProgress(p)).toBeNull();
+    }
+    const p = stage(0); p.providedIntros = Array(9); let reads = 0;
+    Object.defineProperty(p.providedIntros, '0', { get() { reads++; return 'cs1'; } });
+    expect(validateCampaignProgress(p)).toBeNull(); expect(reads).toBe(0);
+  });
+});
--- a/src/ma-giau-lac/core/campaign-save.test.ts
+++ b/src/ma-giau-lac/core/campaign-save.test.ts
@@ -201,3 +201,69 @@
     expect(getItem).not.toHaveBeenCalled(); expect(setItem).not.toHaveBeenCalled();
   });
 });
+
+describe('DATA-B1-01 raw array boundary regression', () => {
+  const fields = ['completedMissions', 'clues', 'worldFacts', 'providedIntros'] as const;
+  function inheritedArray(value: string, getter: boolean, read: () => void): string[] {
+    const array = Array(1); const prototype = Object.create(Array.prototype);
+    Object.defineProperty(prototype, '0', getter ? { get() { read(); return value; } } : { value });
+    Object.setPrototypeOf(array, prototype); return array;
+  }
+  function progressFor(field: typeof fields[number]): CampaignProgress {
+    if (field === 'completedMissions') return stage(1);
+    if (field === 'clues') {
+      const p = stage(1); p.clues = [STORY_CLUE_IDS[0]]; p.checkpoint = 'well-paper'; return p;
+    }
+    const p = stage(0);
+    if (field === 'worldFacts') p.worldFacts = ['pond-shortcut-open'];
+    if (field === 'providedIntros') p.providedIntros = ['cs1'];
+    return p;
+  }
+  it.each([false, true])('DATA-B1-01 blocks raw inherited legacy indices getter=%s before stringify', getter => {
+    const state = createRunState(); state.phase = 'playing'; state.checkpoint = 'well'; let reads = 0;
+    state.completedLandmarks = inheritedArray('well', getter, () => { reads++; }) as typeof state.completedLandmarks;
+    state.clues = inheritedArray(STORY_CLUE_IDS[0], getter, () => { reads++; }) as typeof state.clues;
+    const raw = { product: 'ma-giau-lac', version: 1, state };
+    expect(Object.hasOwn(state.completedLandmarks, '0')).toBe(false);
+    expect(Object.hasOwn(state.clues, '0')).toBe(false);
+    expect(migrateOwnLegacySave(raw)).toEqual({ ok: false, reason: 'invalid-save' }); expect(reads).toBe(0);
+  });
+  it.each(fields)('DATA-B1-01 blocks direct restore inherited %s', field => {
+    const raw = saved(progressFor(field)); const value = raw.state.progress[field][0];
+    (raw.state.progress as any)[field] = inheritedArray(value, false, () => {});
+    expect(prepareCampaignRestore(raw, caps(), 'continue')).toEqual({ ok: false, reason: 'invalid-save' });
+  });
+  it.each(fields)('blocks direct restore inherited getter in %s without calling it', field => {
+    const raw = saved(progressFor(field)); const value = raw.state.progress[field][0]; let reads = 0;
+    (raw.state.progress as any)[field] = inheritedArray(value, true, () => { reads++; });
+    expect(prepareCampaignRestore(raw, caps(), 'retry')).toEqual({ ok: false, reason: 'invalid-save' }); expect(reads).toBe(0);
+  });
+  it('blocks dense custom-prototype arrays before inherited toJSON can run', () => {
+    const raw = makeRunSave(createRunState()); const prototype = Object.create(Array.prototype); let calls = 0;
+    Object.defineProperty(prototype, 'toJSON', { get() { calls++; return () => { calls++; return []; }; } });
+    Object.setPrototypeOf(raw.state.clues, prototype);
+    expect(migrateOwnLegacySave(raw)).toEqual({ ok: false, reason: 'invalid-save' }); expect(calls).toBe(0);
+  });
+  it('rejects own index and array-extra accessors without evaluating getters', () => {
+    for (const key of ['0', 'every', 'includes', 'filter', 'constructor', 'toJSON']) {
+      const raw = makeRunSave(createRunState()); const array = ['paper-map']; let calls = 0;
+      Object.defineProperty(array, key, { get() { calls++; return 'paper-map'; } });
+      raw.state.clues = array as typeof raw.state.clues;
+      expect(migrateOwnLegacySave(raw)).toEqual({ ok: false, reason: 'invalid-save' }); expect(calls).toBe(0);
+    }
+  });
+  it('keeps dense frozen own-data arrays and benign extras, stripping extras from the canonical output', () => {
+    const raw = saved(stage(2));
+    for (const array of [raw.state.progress.completedMissions, raw.state.progress.clues, raw.state.progress.worldFacts, raw.state.progress.providedIntros]) {
+      for (let index = 0; index < array.length; index++) Object.defineProperty(array, String(index), { value: array[index], enumerable: false, writable: false });
+      Object.defineProperty(array, 'extra', { value: { benign: [1, 2] }, enumerable: false }); Object.freeze(array);
+    }
+    const restored = prepareCampaignRestore(raw, caps(), 'continue'); expect(restored.ok).toBe(true);
+    if (restored.ok) {
+      independent(restored.plan.progress, raw.state.progress);
+      for (const array of [restored.plan.progress.completedMissions, restored.plan.progress.clues, restored.plan.progress.worldFacts, restored.plan.progress.providedIntros]) expect(Object.hasOwn(array, 'extra')).toBe(false);
+      const rebuilt = makeCampaignSave(restored.plan.progress, restored.plan.playTimeSeconds, caps()); expect(rebuilt.ok).toBe(true);
+      if (rebuilt.ok) expect(prepareCampaignRestore(rebuilt.save, caps(), 'continue')).toEqual(restored);
+    }
+  });
+});


## INDEPENDENT AUDIT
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


## src/ma-giau-lac/contracts.ts
import type * as THREE from 'three';

export const LANDMARK_ORDER = ['well', 'communal-yard', 'pond'] as const;
export type LandmarkId = typeof LANDMARK_ORDER[number];

export const STORY_CLUE_IDS = ['clue-well-youngest', 'clue-yard-household', 'clue-pond-brothers'] as const;
export type StoryClueId = typeof STORY_CLUE_IDS[number];
export type RunClueId = 'paper-map' | StoryClueId;

export const LANDMARK_CLUES: Readonly<Record<LandmarkId, StoryClueId>> = {
  well: 'clue-well-youngest',
  'communal-yard': 'clue-yard-household',
  pond: 'clue-pond-brothers',
};

export interface ClueDefinition {
  id: StoryClueId;
  landmark: LandmarkId;
  text: readonly string[];
  journal: string;
}

export const NAME_CHOICE_IDS = ['name-tran-van-lam', 'name-tran-van-loc', 'name-le-van-lam'] as const;
export type NameChoiceId = typeof NAME_CHOICE_IDS[number];

export interface NameChoiceDefinition {
  id: NameChoiceId;
  label: string;
}

export const CHECKPOINT_ORDER = ['gate', ...LANDMARK_ORDER, 'shrine'] as const;
export type CheckpointId = typeof CHECKPOINT_ORDER[number];

export type GamePhase = 'menu' | 'playing' | 'paused' | 'dead' | 'ending';
export type DoorId = 'village-gate' | 'house-front';
export type GhostPhase = 'hidden' | 'approaching' | 'warning' | 'exposed' | 'caught';

export interface DoorState {
  open: boolean;
}

export interface GhostState {
  phase: GhostPhase;
  anchorId: string | null;
}

export interface RunState {
  phase: GamePhase;
  completedLandmarks: LandmarkId[];
  clues: RunClueId[];
  checkpoint: CheckpointId;
  doors: Record<DoorId, DoorState>;
  ghost: GhostState;
  playTimeSeconds: number;
  deathReason: string | null;
}

export interface SaveData {
  product: 'ma-giau-lac';
  version: 1;
  state: RunState;
}

export type InteractionAction = 'inspect' | 'open' | 'close' | 'use';

export interface PlayerSpawn {
  position: [number, number, number];
  yaw: number;
  pitch: number;
  crouching: boolean;
}

export interface InteractionTarget {
  id: string;
  label: string;
  actions: InteractionAction[];
  object: THREE.Object3D;
  position: THREE.Vector3;
  reach?: number;
}

export interface WorldContext {
  state: Readonly<RunState>;
  time: number;
  peekingDoorId?: DoorId | null;
}

export interface TorchState {
  on: boolean;
  charge: number;
  cells: number;
  toggledAt: number;
  replacedAt: number;
}

export interface LensPose {
  position: [number, number, number];
  direction: [number, number, number];
}

export interface FlashlightContext {
  torch: Readonly<TorchState>;
  phase: GamePhase;
  time: number;
  walking: boolean;
  sprinting: boolean;
  crouching: boolean;
  reducedMotion: boolean;
  occluders: THREE.Object3D[];
}

export interface FlashlightRig {
  group: THREE.Group;
  lens: THREE.Object3D;
  light: THREE.SpotLight;
  update(dt: number, context: FlashlightContext): void;
  getLensPose(): LensPose;
  dispose(): void;
}

export interface GameWorld {
  scene: THREE.Scene;
  spawn: PlayerSpawn;
  targets: InteractionTarget[];
  colliders: THREE.Box3[];
  occluders: THREE.Object3D[];
  update(dt: number, context: WorldContext): void;
  dispose(): void;
}

export interface GameSettings {
  volume: number;
  muted: boolean;
  sensitivity: number;
  reducedMotion: boolean;
}

export interface InteractionPrompt {
  target: string;
  label: string;
  actions: InteractionAction[];
}

export interface UISnapshot {
  state: Readonly<RunState>;
  settings: GameSettings;
  canContinue: boolean;
  title: string;
  objective: string;
  prompt?: InteractionPrompt;
  message?: string;
}

export interface UICallbacks {
  onStart(): void;
  onContinue(): void;
  onResume(): void;
  onPause(): void;
  onInteract(action?: InteractionAction): void;
  onRetry(): void;
  onMenu(): void;
}

export interface GameUI {
  update(snapshot: UISnapshot): void;
  toast(message: string): void;
  dispose(): void;
}

export type AudioCueId = 'engine-stall' | 'night-ambience' | 'footstep' | 'interact' | 'torch-toggle' | 'map-found';

export interface GameAudio {
  start(): Promise<void> | void;
  cue(id: AudioCueId, position?: [number, number, number]): void;
  setPaused(paused: boolean): void;
  setVolume(volume: number, muted: boolean): void;
  dispose(): void;
}

export const CAMPAIGN_MISSION_ORDER = [
  'mission-1-gate', 'mission-2-well', 'mission-3-yard', 'mission-4-rear-lane',
  'mission-5-pond-house', 'mission-6-jetty', 'mission-7-shrine', 'mission-8-exit',
] as const;
export type CampaignMissionId = typeof CAMPAIGN_MISSION_ORDER[number];
export const CAMPAIGN_INTRO_IDS = ['cs1', 'cs2', 'cs3', 'cs4', 'cs5', 'cs6', 'cs7', 'cs8'] as const;
export type CampaignIntroId = typeof CAMPAIGN_INTRO_IDS[number];
export const CAMPAIGN_CHECKPOINT_IDS = [
  'gate-start', 'village-inner', 'well-paper', 'rear-lane',
  'pond-porch', 'jetty', 'shrine-bank', 'shrine-resolved',
] as const;
export type CampaignCheckpointId = typeof CAMPAIGN_CHECKPOINT_IDS[number];
export const CAMPAIGN_BOUNDARY_IDS = [
  'village-inside', 'yard-approach', 'rear-lane-entry', 'pond-porch-arrival',
  'jetty-entry', 'shrine-bank-arrival', 'exit-player-trigger',
] as const;
export type CampaignBoundaryId = typeof CAMPAIGN_BOUNDARY_IDS[number];
export const CAMPAIGN_WORLD_FACT_IDS = ['pond-shortcut-open', 'jetty-bridge-lowered'] as const;
export type CampaignWorldFactId = typeof CAMPAIGN_WORLD_FACT_IDS[number];

export interface CampaignProgress {
  completedMissions: CampaignMissionId[];
  clues: RunClueId[];
  checkpoint: CampaignCheckpointId;
  tutorialProvided: boolean;
  resolved: boolean;
  worldFacts: CampaignWorldFactId[];
  providedIntros: CampaignIntroId[];
  autoplaySuppressedThrough: number;
}

export interface CampaignCapabilities {
  schema: 'campaign-1';
  revision: string;
  missions: readonly CampaignMissionId[];
  checkpoints: readonly CampaignCheckpointId[];
  boundaries: readonly CampaignBoundaryId[];
  worldFacts: readonly CampaignWorldFactId[];
  tutorialOpportunity: boolean;
  shrineNameTransaction: boolean;
  resolvedExitState: boolean;
  realPlayerExitTrigger: boolean;
}

export interface CampaignRequirements {
  missions: readonly CampaignMissionId[];
  checkpoint: CampaignCheckpointId;
  boundaries: readonly CampaignBoundaryId[];
  worldFacts: readonly CampaignWorldFactId[];
  tutorialOpportunity: boolean;
  shrineNameTransaction: boolean;
  resolvedExitState: boolean;
  realPlayerExitTrigger: boolean;
}

export type CampaignEvent =
  | { type: 'map-inspected' }
  | { type: 'collect-paper'; id: StoryClueId }
  | { type: 'tutorial-provided'; opportunity: 'well-approach' | 'yard-fallback' }
  | { type: 'route-fact-earned'; id: CampaignWorldFactId }
  | { type: 'reevaluate-boundaries' }
  | { type: 'shrine-resolved' };

export interface CampaignObservation {
  phase: GamePhase;
  gameplayInputAvailable: boolean;
  hunt: 'inactive' | 'active' | 'unknown';
  playerBoundaries: readonly CampaignBoundaryId[];
}

export interface CampaignTransitionResult {
  status: 'changed' | 'repeat' | 'locked' | 'unavailable' | 'capability-blocked';
  progress: CampaignProgress;
  newlyUnlocked: CampaignMissionId[];
  introCandidate: CampaignIntroId | null;
  checkpointChanged: boolean;
}

export interface CampaignIntroStartContext {
  phase: GamePhase;
  origin: 'new-run' | 'mission-unlock' | 'manual-replay' | 'restore';
  presentationOwnership: 'granted' | 'blocked';
  presentationStartReady: boolean;
}

export type CampaignIntroStartResult =
  | { status: 'accepted'; receipt: 'added' | 'existing'; progress: CampaignProgress }
  | { status: 'repeat' | 'locked' | 'unavailable' | 'capability-blocked'; progress: CampaignProgress };

export interface CampaignSaveData {
  product: 'ma-giau-lac';
  version: 1;
  schema: 'campaign-1';
  state: { progress: CampaignProgress; playTimeSeconds: number };
}

export type CampaignSaveParseResult =
  | { ok: true; source: 'campaign' | 'own-legacy-gate' | 'own-legacy-well'; save: CampaignSaveData }
  | { ok: false; reason: 'invalid-save' | 'unsupported-schema' | 'own-legacy-advanced-migration-blocked' };
export type CampaignSaveBuildResult =
  | { ok: true; save: CampaignSaveData }
  | { ok: false; reason: 'invalid-save' | 'unsupported-world' };
export type CampaignRestorePlan =
  | { kind: 'checkpoint'; progress: CampaignProgress; checkpoint: CampaignCheckpointId; playTimeSeconds: number }
  | { kind: 'completed'; progress: CampaignProgress; playTimeSeconds: number };
export type CampaignRestoreResult =
  | { ok: true; plan: CampaignRestorePlan }
  | { ok: false; reason: 'invalid-save' | 'unsupported-world' };


## src/ma-giau-lac/core/campaign-progress.ts
import {
  CAMPAIGN_BOUNDARY_IDS, CAMPAIGN_CHECKPOINT_IDS, CAMPAIGN_INTRO_IDS,
  CAMPAIGN_MISSION_ORDER, CAMPAIGN_WORLD_FACT_IDS, STORY_CLUE_IDS,
  type CampaignCapabilities, type CampaignCheckpointId, type CampaignEvent,
  type CampaignMissionId, type CampaignObservation, type CampaignProgress,
  type CampaignRequirements, type CampaignTransitionResult, type StoryClueId,
} from '../contracts';

const PROGRESS_KEYS = [
  'completedMissions', 'clues', 'checkpoint', 'tutorialProvided', 'resolved',
  'worldFacts', 'providedIntros', 'autoplaySuppressedThrough',
];
const CHECKPOINTS: CampaignCheckpointId[] = [
  'gate-start', 'village-inner', 'well-paper', 'rear-lane', 'pond-porch',
  'jetty', 'shrine-bank', 'shrine-resolved', 'shrine-resolved',
];
const CLUE_RANGES = [[0, 0], [0, 1], [1, 2], [2, 2], [2, 3], [3, 3], [3, 3], [3, 3], [3, 3]];
const BOUNDARY_COUNTS = [1, 2, 3, 4, 5, 6, 6, 7, 7];

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function members<T extends string>(value: unknown, allowed: readonly T[]): value is T[] {
  return Array.isArray(value) && new Set(value).size === value.length
    && Array.from(value).every(id => typeof id === 'string' && allowed.includes(id as T));
}

export function createCampaignProgress(): CampaignProgress {
  return {
    completedMissions: [], clues: [], checkpoint: 'gate-start', tutorialProvided: false,
    resolved: false, worldFacts: [], providedIntros: [], autoplaySuppressedThrough: 0,
  };
}

export function cloneCampaignProgress(p: Readonly<CampaignProgress>): CampaignProgress {
  return {
    completedMissions: [...p.completedMissions], clues: [...p.clues], checkpoint: p.checkpoint,
    tutorialProvided: p.tutorialProvided, resolved: p.resolved, worldFacts: [...p.worldFacts],
    providedIntros: [...p.providedIntros], autoplaySuppressedThrough: p.autoplaySuppressedThrough,
  };
}

export function validateCampaignProgress(value: unknown): CampaignProgress | null {
  if (!record(value) || !PROGRESS_KEYS.every(key => Object.hasOwn(value, key))) return null;
  if (!members(value.completedMissions, CAMPAIGN_MISSION_ORDER)
    || !value.completedMissions.every((id, index) => id === CAMPAIGN_MISSION_ORDER[index])) return null;
  const n = value.completedMissions.length;
  if (!members(value.clues, ['paper-map', ...STORY_CLUE_IDS])) return null;
  const c = value.clues.filter(id => id !== 'paper-map').length;
  if (c < CLUE_RANGES[n][0] || c > CLUE_RANGES[n][1]
    || !STORY_CLUE_IDS.slice(0, c).every(id => value.clues instanceof Array && value.clues.includes(id))) return null;
  const checkpoint = n === 1 && c === 1 ? 'well-paper' : CHECKPOINTS[n];
  if (value.checkpoint !== checkpoint || typeof value.tutorialProvided !== 'boolean'
    || (n === 0 && value.tutorialProvided) || (n >= 2 && !value.tutorialProvided)
    || value.resolved !== (n >= 7)) return null;
  if (!members(value.worldFacts, CAMPAIGN_WORLD_FACT_IDS)
    || !members(value.providedIntros, CAMPAIGN_INTRO_IDS.slice(0, Math.min(8, n + 1)))
    || typeof value.autoplaySuppressedThrough !== 'number'
    || !Number.isInteger(value.autoplaySuppressedThrough) || value.autoplaySuppressedThrough < 0
    || value.autoplaySuppressedThrough > Math.min(8, n + 1)) return null;
  const clues = value.clues;
  const facts = value.worldFacts;
  const provided = value.providedIntros;
  return {
    completedMissions: CAMPAIGN_MISSION_ORDER.slice(0, n),
    clues: [...(clues.includes('paper-map') ? ['paper-map' as const] : []), ...STORY_CLUE_IDS.slice(0, c)],
    checkpoint, tutorialProvided: value.tutorialProvided, resolved: value.resolved,
    worldFacts: CAMPAIGN_WORLD_FACT_IDS.filter(id => facts.includes(id)),
    providedIntros: CAMPAIGN_INTRO_IDS.filter(id => provided.includes(id)),
    autoplaySuppressedThrough: value.autoplaySuppressedThrough,
  };
}

export function getUnlockedCampaignMissions(p: Readonly<CampaignProgress>): CampaignMissionId[] {
  return CAMPAIGN_MISSION_ORDER.slice(0, Math.min(8, p.completedMissions.length + 1));
}

export function getCurrentCampaignMission(p: Readonly<CampaignProgress>): CampaignMissionId | null {
  return CAMPAIGN_MISSION_ORDER[p.completedMissions.length] ?? null;
}

export function isCampaignLethalEligible(p: Readonly<CampaignProgress>): boolean {
  const n = p.completedMissions.length;
  return n >= 2 && n <= 6 && p.tutorialProvided && !p.resolved;
}

export function getCampaignClueAccess(p: Readonly<CampaignProgress>, id: StoryClueId): 'owned' | 'eligible' | 'locked' {
  if (!(STORY_CLUE_IDS as readonly string[]).includes(id)) return 'locked';
  if (p.clues.includes(id)) return 'owned';
  const mission = p.completedMissions.length;
  return ((mission === 1 && id === STORY_CLUE_IDS[0])
    || (mission === 2 && id === STORY_CLUE_IDS[1])
    || (mission === 4 && id === STORY_CLUE_IDS[2])) ? 'eligible' : 'locked';
}

export function getCampaignRequirements(p: Readonly<CampaignProgress>): CampaignRequirements | null {
  const valid = validateCampaignProgress(p);
  if (!valid) return null;
  const n = valid.completedMissions.length;
  return {
    missions: getUnlockedCampaignMissions(valid), checkpoint: valid.checkpoint,
    boundaries: CAMPAIGN_BOUNDARY_IDS.slice(0, BOUNDARY_COUNTS[n]), worldFacts: [...valid.worldFacts],
    tutorialOpportunity: n >= 1, shrineNameTransaction: n >= 6,
    resolvedExitState: n >= 7, realPlayerExitTrigger: n >= 7,
  };
}

export function checkCampaignCapabilities(p: Readonly<CampaignProgress>, capabilities: Readonly<CampaignCapabilities>): boolean {
  const requirements = getCampaignRequirements(p);
  if (!requirements || !record(capabilities) || capabilities.schema !== 'campaign-1'
    || typeof capabilities.revision !== 'string' || capabilities.revision.trim().length === 0
    || !members(capabilities.missions, CAMPAIGN_MISSION_ORDER)
    || !members(capabilities.checkpoints, CAMPAIGN_CHECKPOINT_IDS)
    || !members(capabilities.boundaries, CAMPAIGN_BOUNDARY_IDS)
    || !members(capabilities.worldFacts, CAMPAIGN_WORLD_FACT_IDS)) return false;
  for (const key of ['tutorialOpportunity', 'shrineNameTransaction', 'resolvedExitState', 'realPlayerExitTrigger'] as const) {
    if (!Object.hasOwn(capabilities, key) || typeof capabilities[key] !== 'boolean'
      || (requirements[key] && !capabilities[key])) return false;
  }
  return requirements.missions.every(id => capabilities.missions.includes(id))
    && capabilities.checkpoints.includes(requirements.checkpoint)
    && requirements.boundaries.every(id => capabilities.boundaries.includes(id))
    && requirements.worldFacts.every(id => capabilities.worldFacts.includes(id));
}

function result(p: Readonly<CampaignProgress>, status: CampaignTransitionResult['status']): CampaignTransitionResult {
  return { status, progress: cloneCampaignProgress(p), newlyUnlocked: [], introCandidate: null, checkpointChanged: false };
}

function nextBoundaryStep(p: Readonly<CampaignProgress>, event: CampaignEvent, observation: CampaignObservation, initialN: number): CampaignProgress | null {
  const n = p.completedMissions.length;
  const at = (index: number) => observation.playerBoundaries.includes(CAMPAIGN_BOUNDARY_IDS[index]);
  const eligible = [
    () => at(0),
    () => p.clues.includes(STORY_CLUE_IDS[0]) && p.tutorialProvided && at(1),
    () => p.clues.includes(STORY_CLUE_IDS[1]) && observation.hunt === 'inactive' && at(2),
    () => at(3),
    () => p.clues.includes(STORY_CLUE_IDS[2]) && observation.hunt === 'inactive' && at(4),
    () => at(5),
    () => false,
    () => initialN === 7 && event.type === 'reevaluate-boundaries' && p.resolved && at(6),
  ];
  if (n >= 8 || !eligible[n]()) return null;
  const next = cloneCampaignProgress(p);
  next.completedMissions.push(CAMPAIGN_MISSION_ORDER[n]);
  next.checkpoint = CHECKPOINTS[n + 1];
  return next;
}

export function reduceCampaignProgress(
  p: Readonly<CampaignProgress>, event: CampaignEvent, observation: Readonly<CampaignObservation>,
  capabilities: Readonly<CampaignCapabilities>,
): CampaignTransitionResult {
  if (observation.phase !== 'playing' || observation.gameplayInputAvailable !== true
    || !['inactive', 'active', 'unknown'].includes(observation.hunt)
    || !members(observation.playerBoundaries, CAMPAIGN_BOUNDARY_IDS)) return result(p, 'unavailable');
  if (!checkCampaignCapabilities(p, capabilities)) return result(p, 'capability-blocked');
  let draft = cloneCampaignProgress(p);
  const n = p.completedMissions.length;
  switch (event.type) {
    case 'map-inspected':
      if (!draft.clues.includes('paper-map')) draft.clues.push('paper-map');
      break;
    case 'collect-paper':
      if (getCampaignClueAccess(p, event.id) === 'locked') return result(p, 'locked');
      if (!draft.clues.includes(event.id)) {
        draft.clues.push(event.id);
        if (event.id === STORY_CLUE_IDS[0]) draft.checkpoint = 'well-paper';
      }
      break;
    case 'tutorial-provided':
      if (!['well-approach', 'yard-fallback'].includes(event.opportunity)) return result(p, 'locked');
      if (!draft.tutorialProvided && n !== 1) return result(p, 'locked');
      draft.tutorialProvided = true;
      break;
    case 'route-fact-earned':
      if (!(CAMPAIGN_WORLD_FACT_IDS as readonly string[]).includes(event.id)) return result(p, 'locked');
      if (!draft.worldFacts.includes(event.id)) draft.worldFacts.push(event.id);
      break;
    case 'shrine-resolved':
      if (n >= 7) return result(p, 'repeat');
      if (n !== 6) return result(p, 'locked');
      draft.completedMissions.push(CAMPAIGN_MISSION_ORDER[6]);
      draft.checkpoint = 'shrine-resolved';
      draft.resolved = true;
      break;
    case 'reevaluate-boundaries':
      break;
    default:
      return result(p, 'locked');
  }
  if (!checkCampaignCapabilities(draft, capabilities)) return result(p, 'capability-blocked');
  if (event.type !== 'shrine-resolved') {
    for (let step = 0; step < 8; step += 1) {
      const next = nextBoundaryStep(draft, event, observation, n);
      if (!next) break;
      if (!checkCampaignCapabilities(next, capabilities)) return result(p, 'capability-blocked');
      draft = next;
    }
  }
  const oldUnlocked = getUnlockedCampaignMissions(p).length;
  const newlyUnlocked = getUnlockedCampaignMissions(draft).slice(oldUnlocked);
  const introCandidate = newlyUnlocked.length ? CAMPAIGN_INTRO_IDS[oldUnlocked + newlyUnlocked.length - 1] : null;
  if (introCandidate) draft.autoplaySuppressedThrough = Math.max(draft.autoplaySuppressedThrough, oldUnlocked + newlyUnlocked.length - 1);
  if (!checkCampaignCapabilities(draft, capabilities)) return result(p, 'capability-blocked');
  if (JSON.stringify(draft) === JSON.stringify(cloneCampaignProgress(p))) return result(p, 'repeat');
  return { status: 'changed', progress: draft, newlyUnlocked, introCandidate, checkpointChanged: draft.checkpoint !== p.checkpoint };
}


## src/ma-giau-lac/core/campaign-save.ts
import {
  CAMPAIGN_MISSION_ORDER,
  type CampaignCapabilities, type CampaignProgress, type CampaignRestoreResult,
  type CampaignSaveBuildResult, type CampaignSaveData, type CampaignSaveParseResult,
} from '../contracts';
import { parseRunSave } from './state';
import { checkCampaignCapabilities, createCampaignProgress, validateCampaignProgress } from './campaign-progress';
import { suppressCampaignAutoplayOnRestore } from './campaign-intros';

const RESERVED_LEGACY = new Set([
  'schema', 'progress', 'campaign', 'completedMissions', 'tutorialProvided',
  'resolved', 'worldFacts', 'providedIntros', 'autoplaySuppressedThrough',
]);
const CAMPAIGN_PATH_KEYS: Record<string, readonly string[]> = {
  '$': ['product', 'version', 'schema', 'state'],
  '$.state': ['progress', 'playTimeSeconds'],
  '$.state.progress': [
    'completedMissions', 'clues', 'checkpoint', 'tutorialProvided', 'resolved',
    'worldFacts', 'providedIntros', 'autoplaySuppressedThrough',
  ],
};
const STRUCTURAL = new Set([
  ...RESERVED_LEGACY, 'product', 'version', 'state', 'playTimeSeconds', 'clues', 'checkpoint',
  'phase', 'completedLandmarks', 'doors', 'ghost', 'deathReason',
]);

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}

function jsonTree(value: unknown, ancestors = new Set<object>()): boolean {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if ((!record(value) && !Array.isArray(value)) || ancestors.has(value)) return false;
  ancestors.add(value);
  const descriptors = Object.getOwnPropertyDescriptors(value);
  if (Object.getOwnPropertySymbols(value).length || Object.values(descriptors).some(d => !('value' in d))) return false;
  const valid = Object.entries(descriptors).every(([key, descriptor]) =>
    (Array.isArray(value) && key === 'length') || jsonTree(descriptor.value, ancestors));
  ancestors.delete(value);
  return valid;
}

function structuralKeysValid(value: unknown, campaign: boolean, path = '$'): boolean {
  if (!record(value) && !Array.isArray(value)) return true;
  return Object.getOwnPropertyNames(value).every(key => {
    if (campaign ? STRUCTURAL.has(key) && !CAMPAIGN_PATH_KEYS[path]?.includes(key) : RESERVED_LEGACY.has(key)) return false;
    return structuralKeysValid(Object.getOwnPropertyDescriptor(value, key)?.value, campaign, `${path}.${key}`);
  });
}

function rawGuard(raw: unknown, legacyOnly = false): 'campaign' | 'legacy' | 'invalid-save' | 'unsupported-schema' {
  if (!record(raw)) return 'invalid-save';
  const descriptor = Object.getOwnPropertyDescriptor(raw, 'schema');
  const marked = Object.hasOwn(raw, 'schema');
  if (marked && (!descriptor || !('value' in descriptor) || legacyOnly || descriptor.value !== 'campaign-1')) return 'unsupported-schema';
  if (!jsonTree(raw) || !['product', 'version', 'state'].every(key => Object.hasOwn(raw, key))
    || raw.product !== 'ma-giau-lac' || raw.version !== 1
    || !structuralKeysValid(raw, marked)) return 'invalid-save';
  return marked ? 'campaign' : 'legacy';
}

function campaignData(raw: unknown): CampaignSaveData | null {
  if (!record(raw) || !record(raw.state)
    || !['progress', 'playTimeSeconds'].every(key => Object.hasOwn(raw.state as object, key))) return null;
  const progress = validateCampaignProgress(raw.state.progress);
  const time = raw.state.playTimeSeconds;
  if (!progress || typeof time !== 'number' || !Number.isFinite(time) || time < 0) return null;
  return { product: 'ma-giau-lac', version: 1, schema: 'campaign-1', state: { progress, playTimeSeconds: time } };
}

function migrateGuardedLegacy(raw: unknown): CampaignSaveParseResult {
  let legacy;
  try { legacy = parseRunSave(JSON.stringify(raw)); } catch { return { ok: false, reason: 'invalid-save' }; }
  if (!legacy) return { ok: false, reason: 'invalid-save' };
  const state = legacy.state;
  const n = state.completedLandmarks.length;
  if (state.phase === 'ending' || n > 1) return { ok: false, reason: 'own-legacy-advanced-migration-blocked' };
  const progress = createCampaignProgress();
  if (state.clues.includes('paper-map')) progress.clues.push('paper-map');
  if (n === 1) {
    progress.completedMissions = [CAMPAIGN_MISSION_ORDER[0]];
    progress.clues.push('clue-well-youngest');
    progress.checkpoint = 'well-paper';
  }
  progress.autoplaySuppressedThrough = n + 1;
  return {
    ok: true, source: n === 0 ? 'own-legacy-gate' : 'own-legacy-well',
    save: { product: 'ma-giau-lac', version: 1, schema: 'campaign-1', state: { progress, playTimeSeconds: state.playTimeSeconds } },
  };
}

export function migrateOwnLegacySave(raw: unknown): CampaignSaveParseResult {
  try {
    const kind = rawGuard(raw, true);
    if (kind !== 'legacy') return { ok: false, reason: kind === 'campaign' ? 'unsupported-schema' : kind };
    return migrateGuardedLegacy(raw);
  } catch { return { ok: false, reason: 'invalid-save' }; }
}

export function parseCampaignSave(text: string): CampaignSaveParseResult {
  try {
    const raw: unknown = JSON.parse(text);
    const kind = rawGuard(raw);
    if (kind === 'legacy') return migrateGuardedLegacy(raw);
    if (kind !== 'campaign') return { ok: false, reason: kind };
    const save = campaignData(raw);
    return save ? { ok: true, source: 'campaign', save } : { ok: false, reason: 'invalid-save' };
  } catch { return { ok: false, reason: 'invalid-save' }; }
}

export function makeCampaignSave(
  p: Readonly<CampaignProgress>, time: number, capabilities: Readonly<CampaignCapabilities>,
): CampaignSaveBuildResult {
  const progress = validateCampaignProgress(p);
  if (!progress || typeof time !== 'number' || !Number.isFinite(time) || time < 0) return { ok: false, reason: 'invalid-save' };
  if (!checkCampaignCapabilities(progress, capabilities)) return { ok: false, reason: 'unsupported-world' };
  return { ok: true, save: { product: 'ma-giau-lac', version: 1, schema: 'campaign-1', state: { progress, playTimeSeconds: time } } };
}

export function prepareCampaignRestore(
  save: CampaignSaveData, capabilities: Readonly<CampaignCapabilities>, reason: 'continue' | 'retry',
): CampaignRestoreResult {
  try {
    if (!['continue', 'retry'].includes(reason) || rawGuard(save) !== 'campaign') return { ok: false, reason: 'invalid-save' };
    const valid = campaignData(save);
    if (!valid) return { ok: false, reason: 'invalid-save' };
    if (!checkCampaignCapabilities(valid.state.progress, capabilities)) return { ok: false, reason: 'unsupported-world' };
    const progress = suppressCampaignAutoplayOnRestore(valid.state.progress);
    if (!checkCampaignCapabilities(progress, capabilities)) return { ok: false, reason: 'unsupported-world' };
    const playTimeSeconds = valid.state.playTimeSeconds;
    return progress.completedMissions.length === 8
      ? { ok: true, plan: { kind: 'completed', progress, playTimeSeconds } }
      : { ok: true, plan: { kind: 'checkpoint', progress, checkpoint: progress.checkpoint, playTimeSeconds } };
  } catch { return { ok: false, reason: 'invalid-save' }; }
}

export function retryCampaignFromCheckpoint(save: CampaignSaveData, capabilities: Readonly<CampaignCapabilities>): CampaignRestoreResult {
  return prepareCampaignRestore(save, capabilities, 'retry');
}


## src/ma-giau-lac/core/campaign-intros.ts
import {
  CAMPAIGN_INTRO_IDS,
  type CampaignCapabilities, type CampaignIntroId, type CampaignIntroStartContext,
  type CampaignIntroStartResult, type CampaignProgress,
} from '../contracts';
import {
  checkCampaignCapabilities, cloneCampaignProgress, getUnlockedCampaignMissions,
  validateCampaignProgress,
} from './campaign-progress';

export function getCampaignReplayIds(p: Readonly<CampaignProgress>): CampaignIntroId[] {
  return validateCampaignProgress(p) ? CAMPAIGN_INTRO_IDS.slice(0, getUnlockedCampaignMissions(p).length) : [];
}

export function getCampaignAutoplayCandidate(
  p: Readonly<CampaignProgress>, context: Readonly<CampaignIntroStartContext>,
): CampaignIntroId | null {
  if (!validateCampaignProgress(p) || context.phase !== 'playing'
    || !['new-run', 'mission-unlock'].includes(context.origin)
    || context.presentationOwnership !== 'granted' || context.presentationStartReady !== true) return null;
  const index = p.completedMissions.length;
  const id = CAMPAIGN_INTRO_IDS[index];
  return id && index + 1 > p.autoplaySuppressedThrough && !p.providedIntros.includes(id) ? id : null;
}

export function markCampaignIntroProvided(
  p: Readonly<CampaignProgress>, id: CampaignIntroId, mode: 'auto' | 'replay',
  context: Readonly<CampaignIntroStartContext>, capabilities: Readonly<CampaignCapabilities>,
): CampaignIntroStartResult {
  const denied = (status: 'repeat' | 'locked' | 'unavailable' | 'capability-blocked'): CampaignIntroStartResult => ({
    status, progress: cloneCampaignProgress(p),
  });
  if (context.presentationOwnership !== 'granted' || context.presentationStartReady !== true
    || (mode === 'auto' && (context.phase !== 'playing' || !['new-run', 'mission-unlock'].includes(context.origin)))
    || (mode === 'replay' && (context.origin !== 'manual-replay' || !['playing', 'paused', 'ending'].includes(context.phase)))
    || (mode !== 'auto' && mode !== 'replay')) return denied('unavailable');
  if (!checkCampaignCapabilities(p, capabilities)) return denied('capability-blocked');
  if (!getCampaignReplayIds(p).includes(id)) return denied('locked');
  if (mode === 'auto') {
    const index = p.completedMissions.length;
    if (CAMPAIGN_INTRO_IDS[index] !== id || index + 1 <= p.autoplaySuppressedThrough) return denied('locked');
    if (p.providedIntros.includes(id)) return denied('repeat');
  }
  const next = cloneCampaignProgress(p);
  const existing = next.providedIntros.includes(id);
  if (!existing) next.providedIntros.push(id);
  if (!checkCampaignCapabilities(next, capabilities)) return denied('capability-blocked');
  return { status: 'accepted', receipt: existing ? 'existing' : 'added', progress: next };
}

export function suppressCampaignAutoplayOnRestore(p: Readonly<CampaignProgress>): CampaignProgress {
  const next = cloneCampaignProgress(p);
  next.autoplaySuppressedThrough = getUnlockedCampaignMissions(p).length;
  return next;
}
