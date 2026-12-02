Review this browser-COMPONENT QA harness design only. No harness script or test has been created or executed yet. Identify false-proof risks, untestable assertions, input/focus/event mistakes, scope violations and missing acceptance criteria, then conclude OVERALL PASS or OVERALL BLOCKED for the proposed method. No tools/file/provenance/execution/listening/visual claims.

The corresponding UI implementation design v3 has passed its own technical review and is now being implemented. The six optional public interface additions are already installed. This review does not assert implementation correctness or bind final source hashes. The harness may only be created/run AFTER actual UI owner handoff, final source/CSS/contracts hashes, source freeze and explicit run dispatch. It imports actual public createUI/CSS into an isolated component document, not the game/main/runtime. Fixtures are component props/callbacks, never save/earned-progress or private closure injection.

Authoritative UI details to bind now: Skip hook exactly data-ui-action="skip-presentation", accessible name "Bỏ qua", type button. Query uses delegated-handler installation bookkeeping and a per-session successful-entry-focus latch; it NEVER introspects listener registries or requires current activeElement to remain Skip after user moves focus. Add a positive test after successful entry: move focus to the fixture button, query remains true when other live checks pass and does not refocus. Returning to a new session requires new entry focus. These v3 clarifications supersede any old ambiguity in the method below.

Reference keyboard-capture adapter in the component harness is explicitly a REFERENCE adapter, not production main; it may only detect whether UI adds duplicate key/click paths under that defined policy. It must not claim actual gameplay quarantine, first-frame skip, return-focus generation, camera/media/frozen-state or native-game acceptance. Those remain separate. No screenshot, trace, video, rendering or game debug hooks.

QA METHOD

## 2. Harness dự kiến: Chrome thật, component riêng, không fake DOM

Script tương lai duy nhất đề xuất: `/tmp/mgl-opening-ui-component-qa01.mjs`, QA05 sở hữu; chỉ tạo sau PRE/thaw rõ phạm vi. Chạy một installed Chrome headless `channel: chrome`, worker/process1, không retry, screenshot/trace/video off. Root chọn executable/server/baseURL;05 không tự restart/kill Vite hoặc sửa config/package/dependency.

Harness dùng server Vite có source authority đúng hash do Root cung cấp. Playwright chỉ fulfill **một URL HTML riêng** như `/__mgl_ui_component_qa01__.html`; HTML chứa container và focus-sink/underlay fixtures, **không app entry script**. Browser import trực tiếp `/src/ma-giau-lac/ui/index.ts` qua Vite và CSS được import từ module thật. Không fulfill/stub module UI/CSS/contracts, không copy MARKUP hoặc implementation vào harness; không dùng jsdom/happy-dom, không patch `getBoundingClientRect`, `.focus`, `document.activeElement`, `isConnected` hoặc kết quả readiness.

Orchestrator giữ JSHandle của fixture component: public return `ui = createUI(container, callbacks)`, spies/counters và container DOM. Chỉ gọi `ui.update(snapshot)`, `ui.isPresentationReady()`, `ui.toast()` và `ui.dispose()` công khai trên **instance component này**. Không tạo window debug hook trong game, không truy cập `mountedSessionId`, `lastPhase`, closure nội bộ hoặc sửa production API. `page.evaluate` trong harness này chỉ phục vụ component fixture và DOM observation, không được chuyển cách đó sang native gameplay E2E.

`UISnapshot` fixture là plain data đúng exported contract: đủ RunState/settings/canContinue/title/objective, cùng optional presentation/canReplayOpening; callbacks bắt buộc đều là spies, optional skip/replay có hoặc thiếu theo case. Dùng chuỗi tiếng Việt thử nghiệm trung tính, session/cue IDs fixture riêng; không nhúng/copy catalog cốt truyện hoặc suy quyền thật từ fixture progress. Không đọc/ghi localStorage/save, không import `createRunState` hoặc producer để kiếm quyền, không VO/audio clock/timeline giả.

Mỗi isolated case tạo instance/document mới, teardown thật trong chính document trước khi đóng page. Fault listeners bắt pageerror/console.error/requestfailed/external HTTP(S), record module requests và fail nếu lỡ tải `main` hoặc runtime gameplay. Chỉ origin loopback Root chọn và Vite/CSS transitive imports hợp lệ; không whitelist lỗi mới để xanh. Không bật WebGL/render/game canvas hoặc gọi app `startGame/stop`.

## 3. Ma trận readiness — dùng layout/focus/connectivity thật

True-path bắt buộc thật sự qua Chrome: document đang dùng được, container gắn DOM, `ui.update()` nhận valid nonempty session đồng bộ, Skip thật visible/enabled/tab-focusable/named, target≥44×44 CSSpx và focus entry thành công trước khi update trả về. Ngay sau update kiểm `ui.isPresentationReady() === true`, activeElement là chính Skip và callbacks chưa chạy; không đợi rAF mới “sửa” readiness. Trước first presentation update phải false.

| Case | Setup public/DOM thật | Expected query/kiểm bổ sung |
| --- | --- | --- |
| R01 pre-mount | createUI đã append nhưng chưa presentation; update menu/paused không presentation | false; query không tự mount/focus/start callback |
| R02 mount tốt | Callback skip function, connected container, valid session, CSS thật | true đồng bộ; visible/name/tab/focus và rect≥44×44 đo thật; không tự bắt đầu media |
| R03 session không active | Presentation absent hoặc sessionId rỗng; session cũ đã unset | false; không dùng token mount trước làm true. Session mới hợp lệ phải re-enter đúng một lần; không sửa private mounted token |
| R04 thiếu callback | Instance mới thiếu optional onSkipPresentation | false dù markup tồn tại; update/query không throw hoặc gọi callback không có; không render nút hoạt động giả |
| R05 detached/ownership | Remove container/root/Skip, hoặc chuyển root sang container khác vẫn connected | false. `isConnected=true` riêng không đủ nếu không thuộc đúng container/root; không tự reattach/sửa DOM |
| R06 hidden | Root/container/panel ancestor `[hidden]`, CSS display:none/visibility:hidden; Skip hidden | false trong từng case độc lập; layout nonzero không cứu aria/inert failure |
| R07 inert/aria-hidden | Container hoặc ancestor thật đặt inert, aria-hidden=true | false; không bỏ cờ để “hồi phục”; snapshot không được tự mở modal ngoài component |
| R08 disabled/focusability/name | Skip disabled, tabIndex=-1 hoặc mất mọi accessible name | false, từng lý do riêng; không tự enable/tab/focus/name lại khi query |
| R09 ngưỡng layout | Tạo rect thật width43×height44 rồi44×43; kiểm exact rect bằng Chrome. Positive boundary44×44 và default CSS≥44×44 | Hai case thiếu một chiều false; boundary44 và default true nếu mọi điều kiện khác còn đúng. Override CSS fixture chỉ tạo trạng thái âm/boundary, không giả getBoundingClientRect |
| R10 focus entry thất bại thật | Focus-sink fixture redirect focusin đầu của Skip sang button ngoài bằng `.focus()` DOM thật; không patch focus API | Update không được commit ready=true khi Skip chưa giữ focus entry. Query false và không cố focus lại. Sau bỏ adversary và một session mới hợp lệ, true-path phải tự hoạt động |
| R11 unset/dispose | update bỏ presentation; dispose×2; update/toast muộn | false, không resurrect DOM/focus/callback/timer; repeated dispose an toàn |
| R12 query chỉ đọc | Sau setup true hoặc từng lỗi trên, flush observer rồi query lặp | Không mutation/focus/callback/phase change. Query không sửa điều kiện lỗi. UI readiness không thành owner/session/media receipt |

Các mutations hidden/inert/disabled/rect/DOM chỉ vào fixture component thử nghiệm, để kiểm **false path**; positive path lấy nguyên component/CSS thật. Không sửa source04. Root/panel/Skip selectors cụ thể nhận từ04 final handoff; ưu tiên role/name Skip và DOM handle trong container đã biết. Không bịa data-hook chưa tồn tại. Replay/Resume hooks đã được v2 bind: `[data-ui-action="replay-opening"]`, `[data-ui-action="resume"]`.

Focus readiness được v2 mô tả là **entry focus đã thành công**, không đồng nghĩa UI sở hữu global focus trap mãi mãi. Query sau người dùng chủ động đổi focus phải không giành lại focus; không tự đặt thêm current-focus rule ngoài04 PRE. Main kiểm session/generation trước/sau query và quản lý trap; component no-argument method không chứng minh token main hoặc freshness async. True-path observation đồng bộ không thay native Start→frame1 test.

## 4. Stable Skip, ARIA và overlay

- Giữ handle chính Skip, update cùng session/cue qua ít nhất12 rAF thật: cùng node connected, focus không churn, không callback hoặc focusin lặp. Đổi subtitle/caption/session vẫn giữ node Skip như addendum; session mới chỉ focus entry một lần. Không thay bằng kiểm số nút bằng nhau sau replaceChildren.
- MutationObserver DOM thật gắn sau initial update: lặp snapshot identical không được ghi lại live-region text/aria mỗi frame. Đổi subtitle một cue tạo đúng một payload commit cho vùng subtitle; caption không đổi không bị reannounce. Đổi caption tương tự; unset xóa/hide text cũ. Observer record raw DOM mutations và semantic payload theo delivery; **không gắn nhãn đã đo số lần screen reader đọc**.
- `aria-live=polite`, `aria-atomic=true` và accessible region names lấy DOM thật; text nhận bằng textContent. Fixture có chuỗi literal `<b>chữ thử nghiệm</b>` phải hiển thị như chữ, không tạo element/HTML/request. Cue IDs/text của fixture không là các credit/nhiệm vụ thật.
- Khi presentation active, menu/HUD/prompt/paused/dead/ending/toast cạnh tranh phải hidden theo04 semantics; callbacks khác không chạy. Toast trước/đang presentation không lộ overlay chồng. Không cần dựng game để kiểm thuộc tính visible/hidden component này.
- Kiểm normal1280×800, narrow640×480 và360×640: Skip/replay≥44×44 **CSS px**, focus-visible có computed outline/style thật, subtitle/caption wrap và rect không che Skip/không tràn viewport. 360×640 chỉ chứng minh UI component; không duyệt shot/frustum portrait của native3D game. Không nhận legibility/art contrast đầy đủ bằng rect/style hoặc ảnh không được phép.
- Setting reducedMotion và OS reduce được fixtures/emulateMedia riêng, CSS computed không entrance wait/fade buộc chờ. Muted/volume0 trong UISnapshot không ẩn subtitle. Caption fixture chỉ kiểm UI render dữ liệu được truyền; **không chứng minh child event/VO thật**, việc chỉ cấp caption khi06B event hợp lệ vẫn main/audio QA.

## 5. Replay conditions và focus boundary

Predicate exact theo v2: nút `Xem lại đoạn mở đầu` hiện chỉ khi `phase === paused && !presentation && canReplayOpening === true && typeof onReplayOpening === function`. Matrix5phases×flag absent/false/true×callback absent/function×presentation off/on =60 cells nhanh bằng component snapshots; chỉ assert UI, không mô phỏng earned permission/game progression. Mỗi callback-availability case dùng instance mới, không sửa private callback closure.

Khi đủ điều kiện: semantic button type button, hook v2 ổn định,≥44×44; native Tab order **Resume→Retry→Replay→Menu**; khi không replay giữ Resume→Retry→Menu. Pointer click hoặc native Enter/Space trên Replay lúc paused gọi replay spy đúng một lần và không gọi Resume/Retry/Menu; callback records replay đã được focus đồng bộ để main có origin ref. UI không tự đổi phase hoặc đặt presentation chỉ vì callback chạy; chỉ fixture consumer gọi update tiếp.

Khi bỏ presentation, test đổi về paused và playing trong các case riêng, ghi focusin/counters: UI không tự focus Resume/Replay/menu trên chính transition ấy, không gọi onResume/unpause/requestLock. Không yêu cầu hidden Skip tiếp tục focused hoặc một activeElement UA cụ thể. Sau đó **fixture consumer** có thể focus replay/Resume qua hook public, đo chúng còn connected/visible/enabled và focus dùng được. Đây chỉ chứng minh UI cung cấp target và không giành focus, **không chứng minh main chọn đúng origin/fallback/generation**.

Completed/skipped replay về origin, lỗi/blur về Resume, stale session không focus sau Menu/stop và canvas focus lúc new-run là trách nhiệm main02. Giữ các cases đó ở opening E2E/pure lifecycle tests sau C02; không nhận component fixture tự gọi `.focus()` là actual focus-return PASS của game. True canReplay fixture không là current-context shot proof hoặc quyền replay thật.

## 6. Click/keyboard đúng một callback dưới main capture policy

Tách hai nhóm bằng chứng:

1. **UI click thật:** native mouse click Skip trong active component → skip spy1; không callback gameplay/underlay, event không lọt xuống nền. Click assistive/programmatic nếu dùng cho stale-lifecycle chỉ gắn nhãn component DOM event, không native gameplay. Không presentation/missing callback/disabled/disposed → không gọi skip spy. Callback spy không tự làm phim xong; UI giữ state đến khi fixture consumer update.
2. **Main-policy fixture adapter, không import main:** trước khi mount, harness cài named capture handler rất nhỏ theo policy v2: fresh Esc/Enter/Space được preventDefault+stopImmediatePropagation, phát **một** skip intent qua callback fixture; consume matching keyup và repeat/held code tới nhả. UI không thêm keydown skip song song. Từng phím dùng `page.keyboard.down/up` thật, record key/defaultPrevented/click/callback counts; sau down+up phải skip1, UI synthesized-click bổ sung0, Resume/underlay0.

Adapter chỉ là **reference policy thuộc harness component**, được QA-PRE cùng script, không giả actual production input gate. Có case callback fixture update bỏ presentation rồi consumer focus Resume, sau đó keyup Space/Enter cũ vẫn không activate Resume. Có case initiating Enter/Space held trước mount rồi repeat/release: không tự skip tới nhả và fresh press mới skip. Kiểm không double activation khi render khác session; callbacks chậm/stale sau dispose không sống lại UI.

Không tạo false proof bằng cách dispatch KeyboardEvent synthetic, patch PlayerController/window handlers, gọi onSkip của game hoặc chép main rồi nhận là integration test. Harness adapter giúp phát hiện UI tạo click/key path trùng **khi policy đúng**; actual main capture ordering/quarantine/token/skip frame1 vẫn cần02 tests + native E2E. Nếu final main policy đổi, adapter và QA-PRE phải đổi trước chạy, không silently cập nhật oracle sau fail.

## 7. Lifecycle trong chính component

`dispose()`×2 khi presentation active: root khỏi DOM, query false, callback counts không đổi. Giữ refs DOM công khai cũ để kiểm late click/update/toast không tạo lại root hoặc focus; nếu reattach root thử listener cleanup thì ghi rõ **harness cố tình reattach để test âm**, không gọi đó là UI resurrect. Không fake renderer/audio/GPU memory evidence từ DOM removal. Đợi qua timeout toast nếu case tạo toast trước dispose, chỉ khoảng timeout đã public source/handoff; không nới timeout suite hoặc sleep vô hạn.

Callbacks/spies/frame observers/capture adapter thuộc harness phải remove/disconnect ở teardown, mỗi case bắt đầu sạch. Teardown UI và observers xong trước page.close, để lỗi component không bị page-close che. Không monkeypatch EventTarget để đếm listener rồi ảnh hưởng kết quả; public callback counts/no-late-effect +04 implementation review là bằng chứng component, chưa full app stop/start disposal.

## 8. Tệp/chủ sở hữu, acceptance và các lệnh chỉ đề xuất

04 sole writer sau PRE: `ui/index.ts`, `ui/style.css`, `ui/check-ui.mjs`, `flashlight/index.ts`, mới `flashlight/presentation-visibility.test.ts`. QA05 **không sửa bất kỳ5tệp này**, geometry/contact/composition, contracts/main, config hoặc dependencies. Component harness không kiểm rig mesh/light/beam; phần đó04 Node/Three tests + owner handoff riêng.

QA05 sở hữu script `/tmp` đã PRE và component test evidence; evidence tương lai trong `docs/qa/ma-giau-lac/mgl-opening-ui-component-qa01/**` chỉ khi Root cho ghi lease. Nếu cần đưa script/spec vào repo lâu dài, đó là delta mới trong lease05 phải Root/PRE chốt, không âm thầm viết dưới ui/** hoặc scripts/**.

Acceptance trước run:04 handoff methods/hooks/phase+focus semantics đúng v2, actual source/CSS/contracts hashes; Root freeze mới đủ inventory kể cả file test mới, không writer song song ngoài allowlist rõ; exact approved harness/hash, installed Chrome/version/launch options, Vite origin/cwd/hash và output path mới. API thiếu/constant/no-op là BLOCKED, không default query false hoặc patch positive path. Static check-ui/string PASS không thay component true-path.

Lệnh tương lai minh họa, **chưa tạo/chạy script**, không ngầm cấp quyền khởi động server:

```sh
MGL_COMPONENT_BASE_URL=http://127.0.0.1:5174 node /tmp/mgl-opening-ui-component-qa01.mjs
```

Root phải bind actual origin trước QA-PRE; giữ server Root chọn, không mặc định5174 nếu authority khác. Script case deadlines bounded (đề xuất10s/case, tổng không natural24s); retries0, một lượt. First failure giữ raw logs/results, STOP gửi04/00, không đổi assertion/target44 hoặc blind rerun. Source đổi làm evidence cũ giới hạn, cần Root chọn phần rerun đúng.

Evidence máy đọc được cần: exact command/cwd/harness hash, Chrome version, source/CSS/contracts/manifest hashes trước/sau/final, UTC+monotonic times, từng case actual values (DOM rect/focus/connectivity/disabled/ARIA mutations/callback counts), request/runtime fault log, process exit/test counts. Không ảnh/trace/video. Chỉ báo số PASS/Exit sau kết quả thật và readback; không invent download/file output hiện tại.

Owner source acceptance vẫn full typecheck/npm test/check-ui theo Root sau thaw; legacy10 và opening E2E là run riêng Root giao, **không chạy như phần ngầm của component harness**. Component PASS không chứng minh media/camera/FOV/clocks/torch/quest/save/quarantine actual main, native Start→finish/skip, hình đủ sáng, Windows offline hoặc Gate1–4.



AUTHORITATIVE UI v3 clarification
# UI v3 — Đóng ba điểm mơ hồ của v2

Bổ sung này giữ nguyên sáu optional interface members và scope năm tệp implementation. Không thay API, source/main/media hoặc tiêu chí44px. Các điểm dưới thay đúng phần chưa rõ của v2.

1. Nút Skip có hook ổn định chính xác `[data-ui-action="skip-presentation"]`, type="button", accessible name `Bỏ qua`. Hook này cùng replay-opening/resume là binding UI/main/check-ui/QA; không chọn tên khác ở consumer. Vẫn một Skip node xuyên frames/cues/sessions.
2. Giữ một named delegated click handler trên root như kiến trúc hiện có, không thêm listener cho riêng Skip. UI giữ boolean nội bộ `clickHandlerBound`: false ban đầu, true chỉ ngay sau root.addEventListener đã cài đúng named handler, false trước removeEventListener/dispose. Query kiểm flag này + root/Skip ownership/connectivity và live callback function. Đây là bookkeeping của installation do chính UI quản lý; KHÔNG introspect browser listener registry hoặc khẳng định DOM tự chứng minh handler. Handler kiểm active mounted session/notdisposed/callback rồi xử lý hook Skip và consume event; missing callback không gọi giả.
3. Điều kiện focus là **entry latch theo session**, không live requirement activeElement luôn là Skip. Mỗi session mới thử focus Skip đúng một lần khi mount đồng bộ; latch true chỉ nếu document.activeElement thực sự bằng chính Skip sau lần focus đó. Focus thất bại => latch false/query false, query không thử focus hoặc mutate để cứu readiness. Cùng session không refocus khi update/cue/query; session mới/reset/unset/dispose xóa latch cũ. Sau entry thành công, người dùng Tab hoặc focus nơi khác không tự làm latch false hoặc khiến query giành focus; các live visibility/ownership/layout/callback/installation checks vẫn phải đạt. Main giữ focus/input-trap/session/generation policy, không UI tự cấp quyền.
4. isPresentationReady chỉ dùng tại sau mount đồng bộ và ngay trước media-ready sau async prep; main không polling mỗi render frame. Query chỉ đọc DOM/bookkeeping; rect44px và ancestor hidden/inert/aria-hidden/display:none/visibility:hidden vẫn là live checks. Ready false/throw do dependency => main error-unwind, không stub true.
5. Acceptance thêm: exactSkip hook/name/type; flag installation true trước readiness/false khi dispose; focus-entry thành công true, redirected-entry failure false; sau true entry chuyển focus sang fixture button vẫn giữ ready true nếu các live checks khác còn đủ, query không refocus. Chuyển session phải reacquire entry latch; stable12RAF không focus churn khi không user input. Missing/hidden/detached/disabled/undersize/empty-name vẫn false. Component harness dùng realDOM/publicAPI, không truy cập flags/latch private.

Không thay optional type PASS trước đó hoặc quay scope sang sửa main. Không đổi hand geometry/light/beam: mask recursive Mesh trừ beam identity, mixed visibility restore/idempotence/dispose vẫn như v2. Chưa implementation/tests/component/native/visual/media acceptance.


INSTALLED PUBLIC CONTRACTS
```ts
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
  setViewmodelHidden?(hidden: boolean): void;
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
  presentation?: Readonly<{ sessionId: string; subtitle?: Readonly<{ cueId: string; text: string }>; caption?: Readonly<{ cueId: string; text: string }> }>;
  canReplayOpening?: boolean;
}

export interface UICallbacks {
  onStart(): void;
  onContinue(): void;
  onResume(): void;
  onPause(): void;
  onInteract(action?: InteractionAction): void;
  onRetry(): void;
  onMenu(): void;
  onSkipPresentation?(): void;
  onReplayOpening?(): void;
}

export interface GameUI {
  update(snapshot: UISnapshot): void;
  toast(message: string): void;
  dispose(): void;
  isPresentationReady?(): boolean;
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

export type CutsceneTextCueId =
  | 'cs-text-01-opening-a'
  | 'cs-text-01-opening-b'
  | 'cs-text-01-a'
  | 'cs-text-04-a'
  | 'cs-text-06-a'
  | 'cs-text-06-b'
  | 'cs-text-06-c'
  | 'cs-text-08-a';

export interface CutsceneTextCue {
  readonly id: CutsceneTextCueId;
  readonly speaker: 'an-thought' | 'adult-memory';
  readonly voiceText: string;
  readonly subtitleText: string;
}

export interface CutsceneTextBoard {
  readonly introId: CampaignIntroId;
  readonly cues: readonly CutsceneTextCue[];
}

```
