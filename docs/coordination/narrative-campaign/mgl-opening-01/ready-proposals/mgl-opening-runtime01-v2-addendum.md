# MGL-OPENING-RUNTIME-01 — Addendum v2, hợp đồng controller và ngân sách thời lượng

Ngày 2026-12-01; Lead02. **Chỉ proposal READ-ONLY**, chưa PRE/PASS, không mở source lease. Phạm vi duy nhất của lượt này là tệp `/tmp/mgl-opening-runtime01-v2-addendum.md`. Authority đã đọc lại: `SOURCE_FREEZE_7_AUDIO_PCM_QA`; runtime root duy nhất `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Không ghi original repo.

V2 bổ sung và thay phần API candidates/clock/thời lượng còn mơ hồ tại §4, §10, §13 của v1; mọi ràng buộc khác của v1 giữ nguyên. V1 được bảo toàn, SHA256 `06cd3a29b80bdc2ef4c363a8cd3a879e86325fa0435be5be0e4bd06d27b674f1`. Root báo actual Claude CS-data PRE CLI Exit1/is_error vì quota, có lịch reset15:40 ngày01/12/2026 giờ Việt Nam; đó không phải PASS và không phải một lần chạy do02 thực hiện. Không gọi lại Claude trong lượt này. 07 method preflight và05 QA plan READY do Root đã đọc không thay exact PRE/lease hoặc nghiệm thu runtime.

## 1. Bind đầu vào chính xác

- **Producer01v4:** `/tmp/mgl-cs-data01-proposal-v4.md`, SHA256 `00c0d2b968e3f9f938f69ddc57ab90cd234ec973de2cae438fcc51a738a50b7a`. Ba shared types, tám cue IDs, literal và public API không đổi so với01v3. A02 append đúng ba types đã trích trong v1, không sửa lại theo suy đoán. Runtime producer vẫn chỉ `getUnlockedCutsceneText(progress: Readonly<CampaignProgress>, introId: unknown): CutsceneTextBoard | null`; canonical validation + earned guard trước khi deep-copy đúng một board. Opening chỉ hỏi `cs1` với context canonical của actual accepted new-run; ba cue A/B/C theo đúng thứ tự, không catalog tương lai hoặc campaign-save activation.
- **06A code handoff:** `/tmp/mgl-audio01-implementation/HANDOFF.md`, SHA256 `df1509fd5cdf86e2064f28d2b7b7357b8a63399d2406d7117c9a4a5468a94bf6`; production `audio/index.ts` SHA256 `8cbe40489bc2723dec56831dd166f7c2a152ce1e0c5f57cb69c411f4a0502a3b`. Đã đọc source/handoff; `createAudio(): GameAudio`, `start/cue/setPaused/setVolume/dispose` và sáu cue IDs giữ nguyên. Không có API đọc media clock, VO, child-count, schedule hay cancel-intro. `start()` có thể resolve sau xử lý lỗi nội bộ; resolve này không chứng minh VO/context đã sẵn sàng. Không tạo readiness stub hoặc suy thời lượng/âm kể từ06A.
- **Freeze7:** `docs/coordination/audio/mgl-audio-01/source-freeze-7-audio-manifest.json`, SHA256 `d6866c6902d96b5d438c2f4d160113e0dcc76087c4680ebde501bd52a559f472`. DATA-B1-01 CLOSED vẫn là closure dữ liệu, không đóng P1 torch/Gate2 hoặc opening/audio/visual QA.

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

## 4. Acceptance delta và thứ tự sau PRE

Đây là tests/QA được đề xuất, **chưa chạy**:

1. Pure reducer: request→preparing→media-ready→playing→returning→restored; exact three effects/order; complete/skip before-ready/after-ready/replay; mọi abort/cancel mapping; stale/duplicate events và busy request không giành owner; return vẫn hold tới ACK; clone/no-alias trên tất cả branch; invalid raw plans không gọi getter/iterator hay nhận inherited array values.
2. Clock: successful fake timeline20..25s; prepare5s boundary; Start budget30s; nonfinite/backward clocks; gap0.5s project media elapsed đầy đủ; >1s paused; hidden/blur ngay; no skipped-cue history; media suspended không wall fallback; cleanup overshoot ghi actual FAIL. Dùng fake clocks, không real waits hoặc tự gán24s measured.
3. Main/native sau activation được phép: thực đo `T_start/T_ready/T_fps`, natural-success20..30s, Skip frame1/held-key quarantine/newEsc; stale audio resolve, error/timeout→paused/Resume; Continue/Retry không phim; restored snapshot/door state/torch/game clocks không đổi và no catch-up; granted/denied/unavailable pointer lock có click/drag hint thật. Giữ test/proof camera, UI/mask, reset doors và native no-images theo v1/05/07 plans; không dùng numeric luma làm visual/art/Gate PASS.

**Thứ tự không đổi:** Root bind exact PRE đầu vào và quota khả dụng →02 A02 shared types/presentation/door API riêng →01 producer01v4 →03 explicit prepareRunDoors/04 UI-mask-readiness consumers theo leases →02 B02 pure controller/tests unused →03/07 shot proof +06A QA/B06 VO-child measured plan/contracts/implementation →02 C02 main activation →05 native QA/freeze →07/08 review đúng scope. Các writer không cùng tệp; B06 contract delta cần02 trước06 rồi02main, không cho06 tự sửa shared contracts. Không activation nếu thiếu producer/UI/mask/prepareDoors/shot proof hoặc real VO-child plan. Chưa có lời kể/child assets và sáu shot chưa proof thì không gọi bản text+ambience là opening hoàn chỉnh. API unused chỉ có thể triển khai sau exact PRE+ledger+thaw, không phải quyền ghi hiện tại.

Guard trước/sau chỉ ghi addendum:44/44 SHA256+mtime_ns+size khớp freeze7, inventory31 khớp; v1 và input hashes giữ nguyên. Kiểm bằng Python integer, không roundtrip nanosecond qua JavaScript Number. Chưa chạy code/tests/Claude/browser/probe/subagent; không tạo source/test/candidate/patch, không sửa TASK-LEDGER hoặc lease. **STOPWRITE / STOPRUN — bàn giao Root gom exact PRE; chưa tự duyệt hoặc activate.**
