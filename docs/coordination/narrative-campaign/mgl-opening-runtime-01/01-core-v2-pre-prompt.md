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
