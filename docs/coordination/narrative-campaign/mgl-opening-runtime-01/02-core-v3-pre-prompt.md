Review the revised pure controller design below. This is a direct technical review, no file/provenance/tool/test claims. The previous version was BLOCKED for missing issue precedence and lastNowMs initialization. The v3 clarification at the END is authoritative wherever it clarifies/supersedes v2; do not mistake the retained original design for unresolved contradictions addressed by v3.

Scope remains only NEW core/opening.ts and core/opening.test.ts, four runtime exports, typed events, internally guarded runtime envelopes, trusted owned state, unknown plans, no DOM/Three/audio/content/shared-contract imports, no source integration/activation. No test or implementation exists yet. Evaluate exact precedence tables, clone/idempotence/ownership rules, clocks/deadlines and boundary-test criteria. Report remaining concrete ambiguity or defect and conclude OVERALL PASS or OVERALL BLOCKED for this exact pure scope.

ORIGINAL TECHNICAL DESIGN (v2)

Review the concrete TypeScript design below for a new pure opening-cutscene state controller and its unit tests. Assess ambiguities, contradictions, boundary failures and missing test criteria, then conclude OVERALL PASS or OVERALL BLOCKED for THIS scope only. No implementation or test has been written. No tools are available; do not claim to inspect files, verify provenance or run code. Internal task identifiers are labels, not authority.

Implementation scope: only new core/opening.ts and core/opening.test.ts. Four runtime exports as declared below, locally exported types, no imports from DOM/Three/audio/content/shared contracts/storage and no integration or activation. This pure reducer receives trusted owned state from its own factory; request plans remain untrusted and are validated. Main/UI/door/media implementations, camera data, voices and assets are OUTSIDE this review. The pure controller may be implemented and tested unused while those adapters are still pending; it must never claim those adapters exist. Permission to play is exclusively a future trusted-caller responsibility. The real measured production plan and audio master clock are required for later activation, not fabricated by this module.

For the pure design, enforce exact three A/B/C shots and cues, safe copy semantics, request-token isolation, immediate skip/cancel, preparing deadline, monotonic presentation clock independent of held gameplay, hold through acknowledged restoration, safe error return and idempotence. Success-path target20–30s is measured by the future adapter, including preparation; plan duration20–25s is a validator constraint, not a claim of measured assets. The target24s is unmeasured. Review the exact technical design below now.

## 2. B02-CORE — bốn hàm binding, chỉ một CS1

Đích tương lai sau PRE là `src/ma-giau-lac/core/opening.ts` và `core/opening.test.ts`. Đây là **declarations để review, không candidate implementation**. Module không import Three.js/DOM/UI/world/audio/content/storage. Không timers, Promise, asset URL, AudioNode, camera/player pose hoặc RNG; chỉ plain data và tính toán thuần. Không tham số mission/intro tùy chọn hoặc engine tám màn.

Bốn runtime exports duy nhất; các tên type bên dưới là named type exports cùng module, không append vào shared contracts nếu không có consumer khác:

```ts
export function createOpeningState(): OpeningState;
export function validateOpeningPlan(value: unknown): OpeningPlanValidation;
export function reduceOpening(state: OpeningState, event: OpeningEvent): OpeningStep;
export function getOpeningView(state: OpeningState): OpeningView | null;
```

Binding của các type và hằng giới hạn sau là chuẩn cho B02 PRE; mọi field/mảng/nested object là readonly:

| Type | Shape / ý nghĩa chính xác |
| --- | --- |
| `OpeningShotId` | `'A' \| 'B' \| 'C'` |
| `OpeningCueId` | `'cs-text-01-opening-a' \| 'cs-text-01-opening-b' \| 'cs-text-01-a'`; không nhận ID khác thuộc shared union |
| `OpeningPlan` | `{ introId: 'cs1'; durationSeconds: number; shots: readonly [ShotA, ShotB, ShotC]; cues: readonly [CueA, CueB, CueC] }`. Mỗi shot là `{ id: exactShotId; startSeconds: number; endSeconds: number }`; mỗi cue là `{ id: exactCueId; startSeconds: number; endSeconds: number }`. Không text/permission/child-caption giả trong plan. |
| `OpeningPlanValidation` | `{ ok: true; plan: OpeningPlan } \| { ok: false; reason: 'invalid-plan' }`; success trả canonical copy độc lập. |
| `OpeningReturnContext` | `{ origin: 'new-run'; phase: 'playing'; focus: 'canvas' } \| { origin: 'replay-paused'; phase: 'paused'; focus: 'replay-opening' \| 'resume' }`. Focus là logical key, DOM node thật do main/UI giữ. Không nhận tổ hợp origin/phase tùy ý. |
| `OpeningState` | Discriminated union `status: 'idle' \| 'preparing' \| 'playing' \| 'returning'`. Idle không session. Preparing/playing giữ canonical `sessionId`, `context`, `plan`, `requestedAtMs`, `lastNowMs`; playing thêm `elapsedSeconds`. Returning giữ `sessionId` và `exit` của effect return đã phát; chưa nhả hold. Không chứa save/progress/receipt. |
| `OpeningStep` | `{ state: OpeningState; effects: readonly OpeningEffect[]; issue: null \| 'invalid-request' \| 'invalid-plan' \| 'busy' \| 'stale' \| 'invalid-event' }`. State/effects đều là owned data, không alias input. Issue là chẩn đoán, không command tự đổi GamePhase. |
| `OpeningView` | `{ sessionId: string; shotId: OpeningShotId; shotProgress: number; cueId: OpeningCueId \| null }`; progress trong0..1. Chuẩn bị trả shotA/progress0/cueIdnull; playing project từ elapsed hiện tại; idle/returning trả null. Không emit lịch sử cue bị nhảy qua. |

`validateOpeningPlan` yêu cầu dense own-data arrays/plain records; không đọc inherited numeric value/getter, không gọi input iterator/every/includes. Canonical whitelist-copy từ own data rồi mới query. Reject holes, accessors, invalid shape/ID/order, nonfinite, âm, window rỗng/đảo/ngoài tổng, hoặc overlap VO. Shots A→B→C phải nối liên tục từ0 đến duration; cue A→B→C theo thứ tự, không overlap và có thể có khoảng im lặng. Production duration phải20..25s inclusive; target biên tập24s, **chưa đo**. Plan không tự chứng minh asset hoặc đo thật: main chỉ nhận bản đã bind B06 handoff/PRE. Pure tests sau này dùng fake clock để đi hết20..25s tức thì, không sleep hoặc nhận duration test là production measured. Điều này thay candidate “synthetic short durations” trong v1.

`createOpeningState` trả idle mới. `reduceOpening` nhận state do chính module tạo (trusted owned state), không phải restore/parse entry point; request plan vẫn luôn qua validator và copy lại. Invalid/stale/no-op branches trả clone độc lập và effects rỗng. Không dùng cast để biến raw campaign/plan thành canonical. Tính thuần/idempotence không chứng minh token hay observation có nguồn gốc thật: main là trusted caller, chịu trách nhiệm uniqueness/generation/permission/readiness.

### 2.1 Event union và effects bắt buộc

Mỗi dòng là một nhánh discriminated union của `OpeningEvent`. Mọi event, gồm request, có `sessionId: string`; bảng chỉ ghi payload ngoài type/sessionId:

| `type` | Payload ngoài type/sessionId | Xử lý binding |
| --- | --- | --- |
| `request` | `context: OpeningReturnContext; plan: unknown; requestedAtMs: number; nowMs: number` | Chỉ nhận khi idle; token nonempty, các số finite, `requestedAtMs <= nowMs`, context đúng union. `requestedAtMs` được capture ngay lúc actual Start/Replay gesture, trước preflight/await; không đặt lại sau chuẩn bị. Valid request vào preparing và phát đúng một `prepare-media`. Busy/invalid trả issue tương ứng, giữ nội dung state cũ, không giành owner hiện có. |
| `media-ready` | `nowMs: number` | Chỉ preparing, token khớp, còn deadline. Caller đã chứng thực UI/Skip/camera/mask đúng, B06 schedule arm được và media epoch0 được đồng bộ; vào playing elapsed0, phát đúng một `started`. Query text hoặc Promise06A resolve không đủ điều kiện gửi event này. |
| `tick` | `nowMs: number; mediaElapsedSeconds: number \| null` | Preparing bắt buộc null, kiểm deadline/frame gap; playing bắt buộc finite nonnegative monotonic media elapsed, không lấy dt gameplay. Current sample cập nhật view trực tiếp; tới cuối plan thì return completed. Không phát lại từng cue/shot bị vượt qua. |
| `skip` | `nowMs: number` | Từ preparing hoặc playing chuyển returning, reason skipped. Preparing skip có actualStarted=false; playing skip true; watchedToEnd=false. Hoạt động từ frame1 trước await. |
| `abort` | `nowMs: number; reason: 'blur' \| 'hidden' \| 'media-error' \| 'clock-error'` | Active session chuyển returning/paused; không completed. Blur/hidden không đợi tick/deadline và không tự resume khi quay lại. |
| `cancel` | `reason: 'menu' \| 'superseded' \| 'stop'` | Active session phát return target caller-owned; phase đích do transaction mới/menu/stop quyết định. Không tự bật playing/focus hoặc xin lock. |
| `restored` | Không thêm field | Chỉ returning cùng token, sau synchronous unwind thật thành công; về idle, effects rỗng. Không nhận ACK trước khi restore camera/mask/input hold. |

`nowMs` là monotonic foreground wall clock của adapter, không Date.now hoặc gameTime. Session mismatch/idle event/duplicate ready/duplicate end/duplicate restored không phát effect mới. Backward/nonfinite wall/media clock hoặc tick sai shape khi active là clock-error→return paused; không clamp để che lỗi. Foreground gap **>1000ms** khi active là reason `frame-gap`→paused; gap0.5s không phải lỗi và phải theo media elapsed đầy đủ. `request` đã quá5000ms kể từ gesture bị từ chối issue invalid-request và main dùng failed-entry/paused path, không coi phim bắt đầu.

`OpeningEffect` có đúng ba nhánh:

- `{ type: 'prepare-media'; sessionId: string }`: adapter dựng presentation/Skip và mask/camera đồng bộ trước khi đụng async prep; đúng một lần mỗi accepted request.
- `{ type: 'started'; sessionId: string }`: đánh dấu session actualStarted; không ghi “đã xem”, provided receipt, quest credit hoặc localStorage.
- `{ type: 'return'; sessionId: string; exit: OpeningExit }`: command unwind đúng một lần, vẫn giữ hold tới restored. `OpeningExit = { reason: OpeningEndReason; target: 'playing' | 'paused' | 'caller-owned'; focus: 'canvas' | 'replay-opening' | 'resume' | 'none'; actualStarted: boolean; watchedToEnd: boolean }`.

`OpeningEndReason` đóng kín: `'completed' | 'skipped' | 'blur' | 'hidden' | 'media-error' | 'clock-error' | 'prepare-timeout' | 'frame-gap' | 'start-budget-exceeded' | 'menu' | 'superseded' | 'stop'`. Không literal reason mới ngầm ở main. `watchedToEnd` chỉ true cho completed từ playing tới hết measured plan; complete timeline không tự chứng minh FPS handoff, chất lượng âm/ảnh hay Gate đã đạt.

### 2.2 Return mapping, ownership và idempotence

| Reason/context | Target/focus sau restore thật |
| --- | --- |
| completed hoặc skipped, new-run | playing / canvas; áp dụng pointer policy v1, không hứa auto lock sau hết20s |
| completed hoặc skipped, replay-paused | paused / logical replay-origin; disconnected/hidden thì Resume |
| blur, hidden, media-error, clock-error, prepare-timeout, frame-gap, start-budget-exceeded | paused / Resume khi trang dùng được; không để Resume bị overlay ẩn, không auto resume |
| menu, superseded, stop | caller-owned / none; transaction đích quyết định, stale callbacks/effect không được resume phim cũ |

Preparing/playing/returning đều giữ presentation owner nên `gameplayAllowed=false`. Adapter xử lý return: invalidate token/jobs → cancel intro nodes/caption → restore exact snapshot/camera/04 mask → clear held/pending input giữ quarantine đến keyup → reset previous frame/first gameplay dt0 → bỏ overlay/đặt phase/focus hợp lệ → gửi restored. Các bước unwind đồng bộ, idempotent; không await lúc còn giữ snapshot tạm. Generation/desire-phase guard kiểm lại trước mọi focus/lock/unpause và tại final phase commit; menu/stop/new transaction có ưu tiên hơn return cũ. Nếu restore thất bại giữ paused/error owner, không gửi restored giả hoặc mở input với viewmodel sai.

Idle request bị reject khiến main dùng failed-entry an toàn/paused, không save/announce film success; busy rejection không được hủy phiên đang hoạt động. Main phải cancel+unwind+ACK phiên cũ trước request mới. Session-only autoAttemptConsumed/earned-CS1 vẫn do live new-run transaction giữ như v1; Continue/Retry không auto request. Không dùng controller state làm campaign permissions, không restore nó từ save. Replay chỉ enable khi current-context shot/door/torch proof đã có; không phải việc đã được giao xong chỉ vì API có nhánh replay.

## 3. Ngân sách20–30s và một media clock có authority

**Chốt nghĩa:**20–30s là mục tiêu từ actual Start gesture tới FPS đã restore và gameplay input được mở, cho đường opening thành công tự chạy hết. Không phải20–30s chỉ riêng film rồi cộng loading. Skip, denied/error/abort hoặc tiếp tục từ paused là đường khác, đo và ghi reason riêng; không kéo dài skip để đạt20s và không tính Resume sau lỗi là natural-success path.

- `T_start`: monotonic timestamp đầu callback actual Start, trước preflight/begin preparation. `T_ready`: commit media epoch0 khi presentation thực sự ready. `T_fps`: sau restore/unmask, first gameplay dt0/input gate mở; pointer lock được phép có fallback thật theo v1, không đợi click thứ hai mới gọi FPS handoff và cũng không claim mouse look đã lock.
- `prepare = T_ready - T_start <= 5s`, tính cả dependency checks/local decode/arm, không reset deadline khi retry promise. While preparing: cameraA hợp lệ + Skip ngay, presentation elapsed0; UI phải render và deadline tiếp tục bằng wall clock độc lập. Nếu tới5s mà chưa ready: prepare-timeout→paused. Ready tại đúng5s chỉ có thể được nhận nếu event ready được xử lý trước timeout tick; không quá5s.
- **Measured production plan <=25s**, target biên tập **24s**:24s + prepare tối đa5s =29s, chừa khoảng1s cho frame/cleanup. 24s là target chưa đo, không phải asset duration đã biết hoặc giá trị được gán vào code. Timeline tính từ media epoch0, gồm voice tự nhiên, child-count thật và khoảng im lặng/chuyển shot đã biên tập. Không time-stretch, cắt chữ hoặc phát nhanh để ép số; nếu measured plan không fit thì01/06 chỉnh dựng và PRE lại trước activation.
- Đồng hồ Start budget luôn giữ nguyên. Preparing/tick/ready kiểm `nowMs - requestedAtMs`; vượt30s là start-budget-exceeded→paused, không nhảy hết rồi tuyên bố success. Adapter còn ghi `T_fps - T_start` thực tế sau restore; nếu cleanup làm vượt30s thì acceptance natural-success FAIL, báo số thật, không sửa timestamp/receipt để giấu. Bản có target29s lý thuyết vẫn cần đo actual native path; không suy PASS từ phép cộng.

**Presentation clock bắt buộc theo B06 media master**, không tích lũy `Math.min(gameDt, ...)` và không lấy delta đang bị hold. B06 PRE/handoff tương lai phải chốt local decoded VO/child assets, measured whole-plan duration/shot-cue windows, một session epoch trên audio scheduling clock đang running, cách đọc media elapsed từ epoch đó (cả muted), trạng thái ready/suspended/error/ended và cancellation ownership. Core chỉ nhận số `mediaElapsedSeconds`; main không được tự fabricate readiness/elapsed từ06A hoặc wall-clock fallback khi audio đang đứng. Audio epoch handshake phải cho frame0/shotA/Skip sẵn trước schedule bắt đầu; media-ready có logical elapsed0, không arm VO muộn sau khi hình đã chạy trước.

Mỗi foreground frame cùng một media sample dùng cho shot/progress, VO subtitle window và event projection; render beauty/normal dùng cùng presentation camera như v1. Với frame gap0.5s hợp lệ: media đã đi0.5s thì view cũng project tới cùng elapsed0.5s, không chỉ tiến game clamp~0.05s. Không “bù” bằng phát lại cue cũ, queue subtitles hoặc tween camera qua các shot cắt. Audio schedule chạy độc lập rAF, không trigger VO từ mỗi frame/cue transition. Nếu audio clock suspended/error/unavailable sau arm thì main gửi abort clock-error ngay; không kéo hình bằng wall clock làm VO lệch hình. Foreground gap>1s hoặc hidden/blur dùng abort policy trên thay vì catch-up. Các threshold này là binding để PRE, chưa phải code đã tồn tại.

`getOpeningView` cueId chỉ chọn một VO cue đang active theo nửa khoảng `[start,end)`; UI lấy exact subtitleText của cue đó từ CS1 board, cue khác không gửi ra. Không biến child-count thành cue VO thứ tư hoặc caption dựa vào plan giả. Caption tiếng trẻ chỉ được main/UI bật khi B06 xác nhận real approved logical child event của đúng session đã được schedule/bắt đầu; event và caption expiry phải cùng media clock, muted vẫn là real event, absent/error thì không caption giả. Chi tiết API B06 cần PRE riêng, không thêm tùy tiện vào GameAudio sáu cue hiện tại.

Suốt preparing/playing/returning: gameplay time/playTime/stepTime, player advance/look, torch/pin/recharge, world/doors/quest đều hold đúng v1, kể cả các hàm dt0 có mutation cũng không gọi. Khi ra phim `previous` reset và frame gameplay đầu dt0; **không cộng thời gian phim vào gameplay và không catch-up**. Presentation/audio clock không ghi vào save hoặc player physical pose.



Proposed tests (not executed): complete state/effect/ack transitions; preparing versus playing skip; all abort/cancel mappings and replay return mapping; stale/duplicate/busy requests; no aliases on every branch; dense own-data plan rejection without getters/iterators/inherited members; invalid clock/timestamp, 5s and30s boundaries; legal0.5s media jump projects fully, >1s gap pauses; no skipped cue history; no gameplay, save, receipt or scheduling side effects. No real waits or short-duration production exceptions.


AUTHORITATIVE CLARIFICATION v3

## 1. Ranh giới input không mở rộng API

Giữ nguyên `reduceOpening(state: OpeningState, event: OpeningEvent): OpeningStep`. State là trusted owned state do factory/reducer tạo, không là raw save/restore/parser entry. Event có public typed union như v2; tại runtime vẫn kiểm envelope và các field cần dùng vì JS/caller bug có thể gửi giá trị sai. Không đổi tham số thành unknown, không thêm parser/export, không mở generic event bus. Runtime guard tối thiểu nội bộ nhìn đối số event như unknown trước khi thu hẹp; đây chỉ làm rõ các invalid-event/tick-invalid branches đã có trong v2.

Envelope hợp lệ để định tuyến là plain record (`Object.prototype` hoặc null prototype) có own data property `type` bằng một trong bảy literals request/media-ready/tick/skip/abort/cancel/restored. Không invoke getter, iterator, valueOf hay method từ input. Required fields dùng own data descriptors, không nhận inherited fields/coercion. Unknown fields bị bỏ qua, không đọc getter hoặc giữ references. Reflection của envelope thất bại điR0 invalid-event/no-op; reflection của field sau định tuyến thất bại được xem field thiếu/hỏng và đi đúngR2/R3/R5/C0/C2 tương ứng, không có global catch đổi issue. Không throw xuyên API; không nhận đây là sandbox/chứng thực provenance hoặc kiểm định arbitrary Proxy. Plan vẫn là unknown và qua own-data canonical validator đúng v2, không nới dense-array rules.

Các bảng dưới có thứ tự ưu tiên bắt buộc. Dừng ở hàng đầu tiên khớp; chỉ đọc payload sau khi đã qua các gate phía trước. Không tự chạy tất cả validator rồi chọn issue cuối cùng. `no-op` nghĩa nội dung state giữ nguyên bằng **owned deep copy**, effects là mảng rỗng mới, không rebase clock; không bao giờ trả input object/array. Issue không tự mang nghĩa resume/pause.

## 2. Exhaustive routing/issue precedence trước payload clock

| Ưu tiên | Điều kiện | `issue` | State/effects |
| --- | --- | --- | --- |
| R0 | Event không qua envelope/type guard ở§1, ở bất kỳ state nào | invalid-event | no-op; chưa có token đáng tin để kết thúc session nào |
| R1 | Envelope type=request, state không idle (preparing/playing/returning), kể cả request lặp cùng token hoặc body/plan hỏng | busy | no-op; không đọc body/token/context/plan, không hủy owner hiện có |
| R2 | Request khi idle: sessionId thiếu/accessor/nonstring/empty; context thiếu/hỏng union; requestedAtMs/nowMs thiếu/accessor/non-number/nonfinite; requestedAtMs>nowMs; hoặc nowMs-requestedAtMs>5000 | invalid-request | no-op; kiểm các field request này trước plan |
| R3 | Idle request quaR2 nhưng own plan thiếu/accessor hoặc validateOpeningPlan fail | invalid-plan | no-op; không prepare-media |
| R4 | Idle request quaR2/R3 | null | preparing, prepare-media đúng một lần; initialization ở§4 |
| R5 | Non-request: sessionId thiếu/accessor/nonstring/empty, ở bất kỳ state nào | invalid-event | no-op; không xử lý payload clock |
| R6 | Non-request có token hợp lệ, state idle | stale | no-op; gồm restored lặp sau ACK, tick/ready/skip/abort/cancel khi không có session |
| R7 | Non-request có token hợp lệ nhưng khác token state đang giữ | stale | no-op ở preparing/playing/returning; không đọc now/reason/media fields, dù chúng sai |
| R8 | Returning, token khớp, type=restored | null | idle mới, effects rỗng; ACK không cần nowMs |
| R9 | Returning, token khớp, type=media-ready/tick/skip/abort/cancel | null | no-op; không đọc payload, không đổi exit đã chốt hoặc emit return lần hai |
| R10 | Playing, token khớp, media-ready lặp | null | no-op; không đọc nowMs, không started lần hai/rebase clock |
| R11 | Preparing hoặc playing, token khớp, restored trước khi có return | invalid-event | no-op; không ACK giả để nhả hold |
| R12 | Còn lại: preparing với media-ready/tick/skip/abort/cancel; playing với tick/skip/abort/cancel, token khớp | theo§3 | Chỉ các nhánh này được xét payload/action/clock |

R0→R12 bao phủ mọi state và mọi event đã định tuyến. Ví dụ: active request body hỏng vẫn busy; idle request vừa metadata sai vừa plan sai là invalid-request; mismatch tick NaN là stale; duplicate ready có nowMs hỏng khi playing là null/no-op; duplicate end payload hỏng khi returning cũng null/no-op. Không dùng timestamp của stale/duplicate để tạo frame-gap cho session đúng. Không còn issue ngầm thứ sáu.

Factory idle không giữ lịch sử token. Sau ACK, mọi non-request là stale; một request hợp lệ mới lại có thể được nhận, kể cả caller sai mà tái dùng string token cũ. Uniqueness/generation và chống replay request là trusted-caller precondition như v2, không được claim pure controller chứng thực được lịch sử đó.

## 3. Payload, action và automatic clock precedence choR12

| Ưu tiên | Điều kiện trongR12 | `issue` / transition |
| --- | --- | --- |
| C0 | cancel thiếu/hỏng reason (khác menu/superseded/stop), hoặc abort thiếu/hỏng reason (khác blur/hidden/media-error/clock-error) | invalid-event/no-op. Không đọc clock của abort có reason sai; không đoán reason để unpause. |
| C1 | cancel có reason hợp lệ | null → returning, một return target caller-owned/focus none với reason đó. Event này không có nowMs, không chạy timeout/gap. |
| C2 | media-ready/tick/skip/abort có nowMs thiếu/accessor/non-number/nonfinite hoặc nowMs<lastNowMs; hoặc tick có media payload sai: preparing yêu cầu đúng null, playing yêu cầu number finite>=0 và >=elapsedSeconds cũ | invalid-event → returning, một return reason clock-error/target paused/focus resume. Không clamp/coerce; đây là safety transition, **không phải no-op**. |
| C3 | abort quaC0/C2 | null → returning/paused, đúng explicit abort reason; không đợi tick hoặc bị đổi thành frame-gap/timeout |
| C4 | skip quaC2 | null → returning theo origin, reason skipped; không đợi tick hoặc bị đổi thành automatic timeout/gap. actualStarted=false nếu preparing, true nếu playing; watchedToEnd=false. |
| C5 | media-ready hoặc tick qua clock validity, nowMs-requestedAtMs>30000 | null → returning/paused, reason start-budget-exceeded; ưu tiên hơn prepare-timeout/frame-gap/completed |
| C6 | Preparing tick có nowMs-requestedAtMs>=5000, hoặc preparing media-ready có nowMs-requestedAtMs>5000 | null → returning/paused, reason prepare-timeout; ưu tiên hơn frame-gap |
| C7 | Còn lại, nowMs-lastNowMs>1000 | null → returning/paused, reason frame-gap; ưu tiên hơn started/completed |
| C8 | Preparing media-ready quaC5..C7 | null → playing elapsedSeconds=0, started đúng một lần; update lastNowMs=event.nowMs |
| C9 | Preparing tick quaC5..C7 (mediaElapsedSeconds=null) | null, giữ preparing; lastNowMs=event.nowMs; effects rỗng |
| C10 | Playing tick quaC5/C7 và mediaElapsedSeconds>=plan.durationSeconds | null → returning với reason completed, target/focus theo origin, actualStarted=true/watchedToEnd=true |
| C11 | Playing tick còn lại | null, giữ playing; elapsedSeconds=event.mediaElapsedSeconds, lastNowMs=event.nowMs; effects rỗng |

C0→C11 là exhaustive choR12. Một tick có cả media NaN và wall budget hết điC2 clock-error/invalid-event; một tick clock hợp lệ nhưng đồng thời budget>30s và gap>1s điC5 start-budget-exceeded/null; preparing quá5s và gap>1s điC6 prepare-timeout/null. Với playing tick vừa qua cuối plan vừa gap>1s, C7 frame-gap thắng C10: không đánh watchedToEnd. Explicit cancel/abort/skip có ưu tiên riêng như trên, vì skip/error là đường khác natural-success20–30s; không trì hoãn thao tác người chơi để làm đẹp duration.

`invalid-event` có hai kết quả được phân biệt tường minh: no-op ởR0/R5/R11/C0, hoặc một safety return ởC2. Câu blanket “invalid branches effects rỗng” trong v2 chỉ áp dụng **invalid/no-op branch** trong bảng này, không áp dụng C2 đã được v2 yêu cầu clock-error→paused. Các threshold failures C5..C7 là valid event gây kết thúc an toàn nên issue=null, không gắn invalid-event chỉ vì chúng kết thúc phim.

Tóm tắt toàn bộ issue domain: invalid-request chỉR2; invalid-plan chỉR3; busy chỉR1; stale chỉR6/R7; invalid-event chỉR0/R5/R11/C0/C2; null ởR4/R8/R9/R10/C1/C3..C11. Mọi output return chỉ một effect và vào returning; R9 khiến mọi end lặp không emit lại. ACK đúng mới tạo idle; desired phase/generation guard của main vẫn có ưu tiên menu/stop ngoài controller như v2, không dùng R9 để tự chứng nhận cleanup đã xong.

## 4. lastNowMs và hai checkpoint dùng cùng mốc gesture

- Accepted request ởR4 đặt `requestedAtMs=request.requestedAtMs` và **`lastNowMs=request.nowMs`**, ngay trong state preparing đầu tiên. Không dùng requestedAtMs làm lastNowMs và không đợi tick đầu mới khởi tạo.
- Hai checkpoint là khác nhau: R2 là admissibility tại lúc accept (`now-requested>5000` reject); C6 là expiry sau khi đã preparing, vẫn đo từ **cùng requestedAtMs ban đầu**. Không được cấp thêm5s kể từ accept, ready, retry Promise hoặc tick. Request được accept tại đúng5000ms chưa có nghĩa được chờ thêm.
- Các foreground event hợp lệ có thể giữ state active chỉ là ready/tick ởC8/C9/C11; chúng luôn cập nhật lastNowMs bằng nowMs event vừa được nhận. Cho phép nowMs===lastNowMs và media elapsed===giá trị trước (clock sample/quantization bằng nhau), không đòi strict increase.
- skip/abort với timestamp hợp lệ đi thẳng returning và không giữ các active-clock fields nữa; không có timestamp mới nào để tái sử dụng sau đó. cancel/restored không có nowMs. Request phiên sau khởi tạo clock mới bằngR4, không lấy timestamp phim trước.
- No-op, rejected, stale, duplicate và out-of-phase event không cập nhật bất kỳ clock nào. Safety returns không clamp hay commit sample hỏng; returning chỉ giữ sessionId/exit như v2. Không thêm lastNowMs vào returning để dùng nhầm làm game clock.
- Ví dụ quyết định test: request requestedAtMs=0, nowMs=4000 hợp lệ → lastNowMs4000; tick nowMs4500/null là gap500, chưa timeout. Nếu khởi tạo nhầm0 sẽ ra frame-gap: implementation đó sai. Một request cùng mốc nhưng nowMs5001 bị reject trước khi tạo state và không thể emit prepare-media.

## 5. Exact boundaries và projection — acceptance đề xuất, chưa chạy

Các hàng sau giả định envelope/token/plan/payload hợp lệ và không bị gate ưu tiên hơn chặn; test phải ghi rõ các preconditions đó thay vì dựng trusted state bằng cast:

| Input/boundary | Expected assertion |
| --- | --- |
| requestedAtMs===nowMs | R4 accepted nếu plan/context đúng; lastNowMs=nowMs. Numeric origin của wall clock chỉ cần finite/monotonic, không tự thêm luật >=0 ngoài v2. |
| accept request với now-requested=5000 | R4 accepted preparing, lastNowMs=now; chưa started. Với5000.001 hoặc5001 → R2 invalid-request/no-op. |
| accepted preparing, media-ready tại age5000, gap<=1000, xử lý trước timeout tick | C8 playing/elapsed0/started; sau đó tick age5000 áp dụng playing rules, không prepare-timeout |
| accepted preparing, tick tại age5000/media=null, xử lý trước ready | C6 returning/prepare-timeout/null. Ready cùng timestamp đến sau → R9 null/no-op; không started |
| ready ở age5000.001 hoặc5001 | C6 prepare-timeout/null nếu chưa returning. Cùng gesture, không cộng5s sau accept |
| foreground gap=1000; so với1001 |1000 được đi tiếp;1001 → C7 frame-gap/null nếu chưa có budget/prepare expiry ưu tiên hơn. Test riêng tick và ready; no-op duplicate không rebase lastNowMs. |
| gap500ms, media elapsed tăng0.5s | C11 project đầy đủ0.5s; không game-dt clamp, không replay cue history |
| playing tick tại age30000 | Không C5; có thể C10 completed hoặc C11 playing tùy media elapsed, nếu gap<=1000. Equality không timeout;30000.001/30001 → C5 start-budget-exceeded/null trước completion |
| plan duration=20 hoặc25 | validator success nếu tất cả windows đúng;19.999 hoặc25.001, nonfinite → invalid-plan; không exceptions cho short-duration production/test plan |
| nowMs<lastNowMs; media elapsed<giá trị trước; NaN/Infinity/missing/accessor/wrong-type trên matching active tick | C2 invalid-event + một clock-error return; input không đổi; getter không được invoke |
| cue tại elapsed===start; elapsed===end | start active, end inactive theo `[start,end)`; nếu cue sau bắt đầu đúng end thì cue sau active, không hai cue/không phát lịch sử |
| preparing và cueA.start=0 | getOpeningView trả A/progress0/cueIdnull bất kể tick null; không VO khi chưa armed |
| vừa C8 playing/elapsed0 và cueA.start=0 | getOpeningView cueId=`cs-text-01-opening-a`; nếu cueA.start>0 thì null |
| shot A/B boundary | Tại exact B.start, shot B/progress0; tương tự B/C. Tick media>=total duration chuyển returning, viewnull; không tạo shot thứ tư hoặc replay các cuts |
| duplicate restored sau ACK; media-ready sau started; các end sau returning | Lần lượt stale/null/null và effects rỗng, owned-copy, không clock rebase hoặc đổi exit |

Cue C literal **cố ý giữ ID legacy `cs-text-01-a`**, cùng board cs1 với A/B mới, để không đổi producer/shared types đã bind. Validator chỉ nhận đúng ba IDs và thứ tự v2. `cs-text-01-opening-c`, `cs-text-01-c`, future cue IDs hoặc hoán đổi A/B/C phải reject invalid-plan; không normalize/alias hoặc tự sửa ID cho giống pattern. Plan/header introId khác cs1 cũng invalid-plan. Đây không phải yêu cầu đổi narrative/VO/shared contracts.

Mọi test đề xuất phải kiểm state input/nested plan/context/exit còn nguyên sau call; output không dùng chung input references, kể cả idle/no-op/invalid branches. Effect exit và state returning.exit cũng là các bản owned độc lập để caller vô tình sửa effect không làm hỏng state. getOpeningView trả projection mới hoặc null, không đẩy raw plan ra ngoài. Null issue ở duplicate không có nghĩa được mutate state hoặc dùng lại effects cũ. Chưa có test file, compiler hoặc command test nào được tạo/chạy trong lượt clarification.

