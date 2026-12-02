Perform the revised technical design review now. Prior review gave A optional interface types PASS and B UI/mask BLOCKED for three precise ambiguities: missing exact Skip hook, delegated-listener installation definition, and entry-focus latch vs live focus. The authoritative v3 clarification BELOW fixes those points; retain v2 requirements unless explicitly clarified. No file/provenance/tool/test claims. No implementation has been written.

Review B only: the same five UI/mask source/test files and actual pasted baseline source. Shared optional types stay unchanged and already passed. Main/media/voice/camera/gameplay/geometry integration remains outside scope. Check that the fixes are concrete, internally consistent and testable, then conclude OVERALL PASS or OVERALL BLOCKED for UI/mask implementation.

AUTHORITATIVE v3

# UI v3 — Đóng ba điểm mơ hồ của v2

Bổ sung này giữ nguyên sáu optional interface members và scope năm tệp implementation. Không thay API, source/main/media hoặc tiêu chí44px. Các điểm dưới thay đúng phần chưa rõ của v2.

1. Nút Skip có hook ổn định chính xác `[data-ui-action="skip-presentation"]`, type="button", accessible name `Bỏ qua`. Hook này cùng replay-opening/resume là binding UI/main/check-ui/QA; không chọn tên khác ở consumer. Vẫn một Skip node xuyên frames/cues/sessions.
2. Giữ một named delegated click handler trên root như kiến trúc hiện có, không thêm listener cho riêng Skip. UI giữ boolean nội bộ `clickHandlerBound`: false ban đầu, true chỉ ngay sau root.addEventListener đã cài đúng named handler, false trước removeEventListener/dispose. Query kiểm flag này + root/Skip ownership/connectivity và live callback function. Đây là bookkeeping của installation do chính UI quản lý; KHÔNG introspect browser listener registry hoặc khẳng định DOM tự chứng minh handler. Handler kiểm active mounted session/notdisposed/callback rồi xử lý hook Skip và consume event; missing callback không gọi giả.
3. Điều kiện focus là **entry latch theo session**, không live requirement activeElement luôn là Skip. Mỗi session mới thử focus Skip đúng một lần khi mount đồng bộ; latch true chỉ nếu document.activeElement thực sự bằng chính Skip sau lần focus đó. Focus thất bại => latch false/query false, query không thử focus hoặc mutate để cứu readiness. Cùng session không refocus khi update/cue/query; session mới/reset/unset/dispose xóa latch cũ. Sau entry thành công, người dùng Tab hoặc focus nơi khác không tự làm latch false hoặc khiến query giành focus; các live visibility/ownership/layout/callback/installation checks vẫn phải đạt. Main giữ focus/input-trap/session/generation policy, không UI tự cấp quyền.
4. isPresentationReady chỉ dùng tại sau mount đồng bộ và ngay trước media-ready sau async prep; main không polling mỗi render frame. Query chỉ đọc DOM/bookkeeping; rect44px và ancestor hidden/inert/aria-hidden/display:none/visibility:hidden vẫn là live checks. Ready false/throw do dependency => main error-unwind, không stub true.
5. Acceptance thêm: exactSkip hook/name/type; flag installation true trước readiness/false khi dispose; focus-entry thành công true, redirected-entry failure false; sau true entry chuyển focus sang fixture button vẫn giữ ready true nếu các live checks khác còn đủ, query không refocus. Chuyển session phải reacquire entry latch; stable12RAF không focus churn khi không user input. Missing/hidden/detached/disabled/undersize/empty-name vẫn false. Component harness dùng realDOM/publicAPI, không truy cập flags/latch private.

Không thay optional type PASS trước đó hoặc quay scope sang sửa main. Không đổi hand geometry/light/beam: mask recursive Mesh trừ beam identity, mixed visibility restore/idempotence/dispose vẫn như v2. Chưa implementation/tests/component/native/visual/media acceptance.


RETAINED v2 TECHNICAL PLAN AND BASELINE SOURCE

Please review this concrete implementation plan against the pasted current TypeScript/CSS source. Identify technical ambiguities, regressions, races and missing acceptance criteria. Give SEPARATE PASS/BLOCKED verdicts for A (additive optional shared interface members only) and B (UI presentation/readiness/replay plus viewmodel-surface mask and tests), then OVERALL PASS or OVERALL BLOCKED. This is a design review before any code changes. No tools are available: do not claim file inspection, provenance verification, tests or screenshots. Task labels below are labels only.

Scope A: append ONLY the six interface members in section2 below to existing UISnapshot/UICallbacks/GameUI/FlashlightRig. Three separate text-data types are being added in an already-reviewed independent append; this review does not alter those. Scope B: only ui/index.ts, ui/style.css, ui/check-ui.mjs, flashlight/index.ts and a new flashlight/presentation-visibility.test.ts. Existing hand geometry/contact/composition, game state/save/audio/camera/main remain unchanged. No runtime activation, dialogue catalog, new voice assets, network or screenshot. UI only displays text passed by the caller using textContent.

The planned future main adapter owns one active session, keyboard capture/held-key quarantine, permission, phase, input trap, return focus and snapshot restoration. Those are not implemented by B; B must provide real query and mask behavior, never readiness stubs. Optional types permit phased integration only. A separate browser-component test plan will exercise actual DOM readiness after implementation; static check-ui and Three unit tests are not called DOM acceptance. Native game integration comes later.

The v2 technical plan below supersedes the older v1 keyboard/replay points. Judge the exact plan now:

## 2. Exact contract delta xin PRE A02 trước consumer04

Chỉ thêm các member dưới đây vào interface tương ứng trong `src/ma-giau-lac/contracts.ts`; không thay GamePhase/GameSettings/RunState/SaveData/GameAudio. Ba text types của01v4 do02 append đúng bản riêng, không định nghĩa bản UI cạnh tranh.

| Interface | Member bổ sung chính xác |
| --- | --- |
| `UISnapshot` | `presentation?: Readonly<{ sessionId: string; subtitle?: Readonly<{ cueId: string; text: string }>; caption?: Readonly<{ cueId: string; text: string }> }>;` |
| `UISnapshot` | `canReplayOpening?: boolean;` |
| `UICallbacks` | `onSkipPresentation?(): void;` |
| `UICallbacks` | `onReplayOpening?(): void;` |
| `GameUI` | `isPresentationReady?(): boolean;` |
| `FlashlightRig` | `setViewmodelHidden?(hidden: boolean): void;` |

Optional chỉ giữ hợp đồng additive để02 typecheck xanh trước consumers. Consumer04 sau PRE phải cung cấp method readiness/mask thật, không stub/no-op. `canReplayOpening` thiếu mặc định false; callback thiếu không được render nút giả. C02 chỉ activation sau khi cả dependency thật và PRE/handoff đã đủ, không dùng optional chaining làm thay kiểm readiness.

## 3. isPresentationReady(): query DOM của session vừa mount, không vòng phụ thuộc

**No-argument signature được giữ nguyên theo runtime v1.** Nó trả tình trạng của presentation trong lần `ui.update()` gần nhất; không nhận ID, cấp owner, start media, focus, mutate phase hoặc chạy callback.

- Preflight tĩnh của02 chỉ kiểm method/callback/rig capabilities tồn tại; **không yêu cầu query trả true trước mount**. Sau accepted request, effect `prepare-media` giữ input, đặt camera/mask và `ui.update({ ...snapshot, presentation: { sessionId } })` đồng bộ, rồi mới query. Main kiểm generation/session vẫn hiện hành trước và sau query; không suy no-argument method thành xác nhận một token cũ.
- Chỉ true khi tất cả đúng: UI chưa disposed; root/panel/Skip còn connected và thuộc đúng root/container; có `mountedSessionId` không rỗng khớp exact sessionId của snapshot active cuối; panel đã visible, không nằm dưới hidden/inert/aria-hidden ancestor; Skip là button đang enabled, tab-focusable, có accessible name và named click listener đã bind; `typeof callbacks.onSkipPresentation === 'function'`; layout target Skip ít nhất44×44 CSS px; focus Skip đã thành công đồng bộ ở entry. Không hardcode true từ việc markup string chứa chữ Skip.
- UI commit mountedSessionId chỉ sau dựng/hiện đúng lớp và focus entry thành công, không ngay lúc nhận request. `isPresentationReady()` chỉ đọc điều kiện hiện tại; không tự sửa DOM hoặc gọi focus để biến false thành true. Trước first presentation update, sau update bỏ presentation, root/panel/Skip bị detached/ẩn/disabled, callback thiếu hoặc sau dispose đều false.
- Sau async chuẩn bị, main phải recheck generation/session và query DOM ngay trước `media-ready`. False/throw vào cùng error-unwind/paused path của02; không phát media/receipt, không chờ một logo. UI không tự phát `media-ready`; query true chỉ là **UI capability của session đang mount**, không chứng minh camera/mask đã đúng hoặc audio đang running.
- Preparing vẫn giữ hình 3D shotA và Skip ngay; UI không await audio hoặc rAF. Deadline5s/Start budget30s, một media clock, return/restored và no-catch-up là authority runtime v2, không UI timers hoặc thời lượng chữ tự đặt.

## 4. Replay, focus và input đúng một đường

Chỉ thêm nút pause `Xem lại đoạn mở đầu`, `type="button"`, `data-ui-action="replay-opening"`, sau Retry và trước Menu để giữ Tab đầu tới Retry như cũ. Nút chỉ hiện khi phase paused, không presentation, `canReplayOpening === true` và callback là function. Click chỉ gọi `onReplayOpening()` sau guard; không nhận introId, liệt kê màn sau, đổi phase, reset cửa/torch hoặc tự gọi onResume. Main cung cấp flag theo live earned-CS1 + current-context proof; Continue/cold reload không tự được quyền. Flag false vì shot proof chưa có nghĩa là replay chưa hoàn tất, không phải UI đã cung cấp đủ CAM02.

- Một Skip node được tạo một lần trong createUI, giữ identity qua frame/cue/session. Lần vào session mới focus một lần; update cùng session/cue không replace node, không gọi lại focus/aria-live mỗi frame. Không để lastPhase loop focus menu/pause trong presentation. Tất cả panel/HUD/prompt/toast cạnh tranh hidden; nền lớp mới transparent để world thật vẫn hiện, không màn đen/card truyện/slideshow chữ.
- **Thay UI v1 §4.3:** main capture là đường skip bàn phím duy nhất cho fresh Esc/Enter/Space và consume default/propagation + matching keyup/quarantine như runtime v1/v2. UI không thêm keydown skip riêng và không để native synthesized click kích lần hai. UI chỉ xử lý pointer/click/assistive activation của button, kiểm active mounted session/not-disposed và consume để không lọt canvas. Tab vẫn điều hướng trong presentation với Skip focusable; main giữ quyền focus/input trap và quarantine, không chặn navigation bằng cách disable button.
- UI không tự quyết exit focus. Khi presentation được bỏ, suppress auto-focus phase cũ trong chính transition ấy; main commit phase/focus dưới generation guard theo OpeningExit runtime v2. Để giữ API tối thiểu, main được dùng hook DOM ổn định trong overlay do chính main tạo: `[data-ui-action="replay-opening"]` và hook Resume hiện có `[data-ui-action="resume"]`; selectors này là binding chung UI/main/check-ui/05, không tra nhãn text. Replay click có thể focus chính button đồng bộ trước callback để main giữ origin ref.
- Main restore replay-origin còn connected/visible/enabled cho completed/skipped replay, nếu mất thì Resume. Blur/hidden/media/clock/timeout/frame-gap lỗi luôn Resume/paused; menu/superseded/stop không focus phiên cũ. New-run completed/skipped focus canvas. Các đường này không auto onResume/unpause/request-lock; main theo policy runtime v2, không dùng focus canvas làm chứng nhận pointer lock.
- `ui.dispose()` có disposed guard, dọn named listener/timer, mounted session/cue/focus refs và root đúng một lần; update/toast/click đến muộn không dựng lại DOM, focus hoặc gọi callback. Query sau dispose false, repeated dispose an toàn.

Chữ dùng textContent từ board/cue active, không timer riêng; muted/volume0 không ẩn phụ đề cần thiết. CueId/text không đổi thì không announce lại. Caption trẻ chỉ main gửi từ real approved B06 event cùng media clock, không suy từ shot/plan/06A Promise resolve hoặc dùng noise làm tiếng trẻ. GameAudio sáu cue hiện tại không có VO/child/media-clock API: **B06 chưa approved, không thêm method/asset URL/clock/event schema giả vào addendum này.** Reduced-motion = settings hoặc OS; UI mới không entrance wait/fade bắt buộc. Font/palette/menu/HUD giữ nguyên; Skip/replay focus-visible, target tối thiểu44×44, caption wrap ở màn hẹp, không network/emoji.

## 5. Mask chỉ Mesh, snapshot đủ descendants và restore đúng

Giữ đúng API một method `setViewmodelHidden(hidden: boolean)` đã nêu. Tập M lấy recursive toàn bộ descendants của `mgl-right-hand-torch-rig` sau khi dựng hoàn chỉnh, chỉ `THREE.Mesh`, loại bằng identity mọi beam mesh do rig sở hữu (hiện có đúng `torch-dust-beam`, không loại bằng regex/name prefix). Gồm cả mesh lồng dưới powerSwitch, `right-thumb` và glass dưới `torch-lens-origin`; không chỉ direct children. Không ẩn Group/Object3D parent.

- true đầu: lưu cặp reference + original visible của từng mesh trong M rồi chỉ đặt visible=false trên M. true lặp giữ mask gốc, không chụp lại các false vừa đặt. false: restore đúng từng giá trị mixed trước phim rồi bỏ mask; false khi chưa acquire/false lặp không làm gì. Một presentation owner, không nesting tự suy.
- cancel/skip/completed/abort đi qua same main unwind gọi false trước mở input/ACK restored. Mask restore lỗi giữ paused/error owner, không ACK giả. Replay acquire mới chụp mask mới sau lần trước đã release. UI/rig không tự resume vì nhận false.
- Dispose khi đang hidden phải release/clear mask để không giữ refs/visibility tạm rồi thực hiện resource dispose hiện hành đúng một lần; dispose lặp, true/false gọi muộn sau disposed là no-op và không hồi sinh rig/light. Không thêm GPU resource/listener chỉ để mask.
- Mask tuyệt đối không ghi `group.visible`, lens/light/target/beam.visible, light intensity, beam uniforms/scale, material visibility/opacity, transforms, geometry/camera/FOV/battery/torch state hoặc occluders/world. Group -> lens -> glass/SpotLight/aim-target/beam hierarchy, IDs và parent refs giữ nguyên. Main hold cả flashlight.update (dt0 cũng có mutation) theo runtime v2; không fake phase menu/ending hay off torch để che tay. Đây không sửa/đóng P1 geometry/contact/visual.

## 6. Files, consumer delta và acceptance nhỏ sau được phép

02 sole writer `contracts.ts` trước; 04 sau đó chỉ `ui/index.ts`, `ui/style.css`, `ui/check-ui.mjs`, `flashlight/index.ts` và mới `flashlight/presentation-visibility.test.ts` dưới `src/ma-giau-lac/`. Không sửa flashlight/geometry.ts hoặc contact/composition expectations. 02 sau handoff04 mới sửa main.ts để consume query/mask/replay flag/callback và DOM focus hooks; core/opening tests do02. 05 owns `tests/e2e/ma-giau-lac/opening.spec.ts`/UI DOM tests và Start helpers; không04 ghi hộ. Consumer inventory UI v1 giữ nguyên, thêm GameUI readiness ở contracts/UI/main/check-ui và replay DOM hooks ở UI/main/check-ui/05. Không import01 producer vào UI hoặc06 audio vào04.

Các bài dưới đây là **đề xuất, chưa chạy/tạo**:

1. Three.js/Node Vitest mask: recursive nested meshes gồm glass/thumb/switch, mesh vốn false, beam on/off; true×2/false×2; acquire→cancel→acquire; dispose while hidden×2/late calls. Assert mọi mesh M khôi phục exact flags; Group/lens/light/target/beam identity/visibility/intensity/transform/beam uniforms/getLensPose không đổi do mask; resource disposal không nhân đôi. Giữ nguyên existing flashlight/composition tests, không coi chúng là thị giác PASS.
2. `check-ui.mjs` chỉ static contracts/semantics: readiness method không constant/no-op; references snapshot.presentation/canReplayOpening và callbacks skip/replay; Skip/replay/Resume hooks, type button/aria labels/live vùng cue, focus-visible, CSS target44, OS+settings reduced-motion, transparent presentation, offline/no emoji. Regex chỉ là smoke guard, không chứng minh function readiness đúng hoặc ảnh/âm đạt.
3. UI DOM/component QA05 sau implementation: query false trước mount/missing callback/detached-hidden-disabled Skip/disposed; true chỉ session đang mount hợp lệ và focus Skip; unset→false; stable node/focus12 frame; chỉ một aria update mỗi cue; replay button absent/default-false/true; completed/skip replay về đúng button vẫn paused, lỗi về Resume, stale callbacks sau menu/stop không focus. Nếu cần browser harness cho DOM thì05 xin đúng scope sau freeze; không thêm jsdom dependency hoặc giả DOM true-path trong Node để nhận real readiness.
4. Native QA sau C02 activation theo05/runtime v2: fresh skip frame1/prepare/mid/near-end bằng Esc/Enter/Space/click, initiating held/repeat không skip/leak/double; caption event truth muted/volume0, narrow target44, reduced-motion, no overlay stack, dispose/start-stop. Full typecheck/npm test/UI checker/diff-check và hashes theo Root sau thaw, ghi lệnh/Exit thật. Không chạy test/browser/ảnh trong lượt addendum này; không thay native/visual/audio proof bằng static smoke checks.

Thứ tự binding: exact PRE/ledger +02 additive types xanh →04 implementation thật/UI+mask+readiness checks →02 main consume và B02/C02 theo dependency runtime v2. Producer01v4,03 door prep/shot proof,06 B media plan/API/implementation phải đủ trước C02. Không coi hợp đồng unused hoặc query true là permission kích hoạt opening; không tự mở full campaign/tám phim hoặc làm receipt/save credit.



CURRENT SOURCE src/ma-giau-lac/contracts.ts
```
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

```


CURRENT SOURCE src/ma-giau-lac/ui/index.ts
```
import './style.css';
import type { GameUI, InteractionAction, UICallbacks, UISnapshot } from '../contracts';

const ACTION_LABELS: Record<InteractionAction, string> = {
  inspect: 'Quan sát',
  open: 'Mở cửa',
  close: 'Đóng cửa',
  use: 'Sử dụng',
};

const MARKUP = `
  <section class="mgl-screen mgl-menu" data-panel="menu" aria-labelledby="mgl-title" hidden>
    <div class="mgl-menu-card">
      <p class="mgl-eyebrow"><span class="mgl-mark" aria-hidden="true"></span> HỒ SƠ ĐÊM · 01</p>
      <h1 id="mgl-title">MA GIẤU — LẠC</h1>
      <p class="mgl-lede">Con đường lạ dừng lại bên cổng tre. Trong xóm vắng, có tiếng trẻ con đang đếm.</p>
      <div class="mgl-menu-actions" role="group" aria-label="Bắt đầu hoặc tiếp tục trò chơi">
        <button class="mgl-button mgl-button-primary" type="button" data-ui-action="start">Bắt đầu</button>
        <button class="mgl-button mgl-button-secondary" type="button" data-ui-action="continue" aria-describedby="mgl-continue-hint">Tiếp tục</button>
      </div>
      <p class="mgl-button-hint" id="mgl-continue-hint" data-value="continue-hint">Chưa có điểm kiểm tra để tiếp tục.</p>
      <div class="mgl-menu-rule" aria-hidden="true"></div>
      <p class="mgl-controls-title">ĐIỀU KHIỂN</p>
      <p class="mgl-controls-copy">WASD di chuyển <span aria-hidden="true">·</span> Chuột nhìn quanh <span aria-hidden="true">·</span> Shift chạy <span aria-hidden="true">·</span> E tương tác</p>
      <p class="mgl-controls-copy">F bật/tắt đèn pin <span aria-hidden="true">·</span> Q hé cửa <span aria-hidden="true">·</span> R thay pin <span aria-hidden="true">·</span> J nhật ký <span aria-hidden="true">·</span> Esc tạm dừng</p>
      <p class="mgl-offline-note">TRẢI NGHIỆM NGOẠI TUYẾN</p>
    </div>
  </section>

  <section class="mgl-hud" data-panel="playing" aria-label="Thông tin trong trò chơi" hidden>
    <header class="mgl-objective" aria-labelledby="mgl-objective-label">
      <p class="mgl-eyebrow" id="mgl-objective-label">MỤC TIÊU HIỆN TẠI</p>
      <p class="mgl-objective-text" data-value="objective"></p>
    </header>
    <div class="mgl-hud-topline" aria-hidden="true"><span data-value="title">MA GIẤU — LẠC</span><span class="mgl-live-mark">ĐANG THEO DÕI</span></div>
    <div class="mgl-prompt" data-value="prompt" aria-live="polite" aria-atomic="true" hidden>
      <p class="mgl-prompt-label" data-value="target-label"></p>
      <div class="mgl-prompt-actions" data-value="prompt-actions"></div>
    </div>
    <aside class="mgl-controls" aria-label="Phím điều khiển">
      <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Di chuyển</span>
      <span>Chuột nhìn quanh</span>
      <span><kbd>Shift</kbd> Chạy</span>
      <span><kbd>E</kbd> Tương tác</span>
      <span><kbd>Q</kbd> Hé cửa khi đang nhìn cửa</span>
      <span><kbd>F</kbd> Đèn pin</span>
      <span><kbd>Esc</kbd> Tạm dừng</span>
    </aside>
    <button class="mgl-pause-button" type="button" data-ui-action="pause" aria-label="Tạm dừng trò chơi">Tạm dừng</button>
    <p class="mgl-message" data-value="message" role="status" aria-live="polite" aria-atomic="true" hidden></p>
  </section>

  <section class="mgl-screen mgl-dialog-screen" data-panel="paused" aria-labelledby="mgl-pause-title" hidden>
    <div class="mgl-dialog">
      <p class="mgl-eyebrow"><span class="mgl-mark" aria-hidden="true"></span> TẠM DỪNG</p>
      <h2 id="mgl-pause-title">Làng vẫn im lặng.</h2>
      <p class="mgl-dialog-copy">Tiến độ được giữ tại điểm kiểm tra gần nhất.</p>
      <div class="mgl-dialog-actions" role="group" aria-label="Tùy chọn tạm dừng">
        <button class="mgl-button mgl-button-primary" type="button" data-ui-action="resume">Tiếp tục chơi</button>
        <button class="mgl-button mgl-button-secondary" type="button" data-ui-action="retry">Chơi lại từ điểm kiểm tra</button>
        <button class="mgl-button mgl-button-quiet" type="button" data-ui-action="menu">Về màn hình chính</button>
      </div>
      <p class="mgl-button-hint">Nhấn Esc để tiếp tục.</p>
    </div>
  </section>

  <section class="mgl-screen mgl-dialog-screen" data-panel="dead" aria-labelledby="mgl-dead-title" hidden>
    <div class="mgl-dialog" role="alert">
      <p class="mgl-eyebrow mgl-eyebrow-danger"><span class="mgl-mark" aria-hidden="true"></span> BỊ TÌM THẤY</p>
      <h2 id="mgl-dead-title">Đêm chưa kết thúc.</h2>
      <p class="mgl-dialog-copy" data-value="death-reason"></p>
      <div class="mgl-dialog-actions" role="group" aria-label="Thử lại hoặc thoát">
        <button class="mgl-button mgl-button-primary" type="button" data-ui-action="retry">Chơi lại từ điểm kiểm tra</button>
        <button class="mgl-button mgl-button-quiet" type="button" data-ui-action="menu">Về màn hình chính</button>
      </div>
    </div>
  </section>

  <section class="mgl-screen mgl-dialog-screen" data-panel="ending" aria-labelledby="mgl-ending-title" hidden>
    <div class="mgl-dialog">
      <p class="mgl-eyebrow"><span class="mgl-mark" aria-hidden="true"></span> TRỜI SẮP SÁNG</p>
      <h2 id="mgl-ending-title">Con đường đã mở.</h2>
      <p class="mgl-dialog-copy">Đêm giữ lại những điều An đã tìm thấy.</p>
      <button class="mgl-button mgl-button-primary" type="button" data-ui-action="menu">Về màn hình chính</button>
    </div>
  </section>

  <p class="mgl-toast" data-value="toast" role="status" aria-live="polite" aria-atomic="true" hidden></p>
`;

export function createUI(container: HTMLElement, callbacks: UICallbacks): GameUI {
  const root = document.createElement('div');
  root.className = 'mgl-ui';
  root.innerHTML = MARKUP;
  container.append(root);

  const panel = (name: string) => root.querySelector<HTMLElement>(`[data-panel="${name}"]`)!;
  const value = (name: string) => root.querySelector<HTMLElement>(`[data-value="${name}"]`)!;
  const panels = {
    menu: panel('menu'),
    playing: panel('playing'),
    paused: panel('paused'),
    dead: panel('dead'),
    ending: panel('ending'),
  };
  const continueButton = root.querySelector<HTMLButtonElement>('[data-ui-action="continue"]')!;
  const actionContainer = value('prompt-actions');
  let toastTimer: ReturnType<typeof setTimeout> | undefined;
  let lastPhase: UISnapshot['state']['phase'] | undefined;
  let lastPromptSignature: string | null = null;

  function handleClick(event: MouseEvent) {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>('button[data-ui-action]');
    if (!button || button.disabled) return;
    switch (button.dataset.uiAction) {
      case 'start': callbacks.onStart(); break;
      case 'continue': callbacks.onContinue(); break;
      case 'resume': callbacks.onResume(); break;
      case 'pause': callbacks.onPause(); break;
      case 'retry': callbacks.onRetry(); break;
      case 'menu': callbacks.onMenu(); break;
      case 'interact': {
        const action = button.dataset.interactionAction as InteractionAction | undefined;
        if (action && Object.hasOwn(ACTION_LABELS, action)) callbacks.onInteract(action);
        break;
      }
    }
  }

  root.addEventListener('click', handleClick);

  return {
    update(snapshot: UISnapshot) {
      const phase = snapshot.state.phase;
      root.dataset.phase = phase;
      for (const name of Object.keys(panels) as (keyof typeof panels)[]) panels[name].hidden = phase !== name;

      if (phase !== lastPhase && phase !== 'playing') {
        panels[phase].querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true });
      }
      lastPhase = phase;

      continueButton.disabled = !snapshot.canContinue;
      continueButton.setAttribute('aria-disabled', String(!snapshot.canContinue));
      value('continue-hint').textContent = snapshot.canContinue
        ? 'Tiếp tục sẽ mở điểm kiểm tra đã lưu.'
        : 'Chưa có điểm kiểm tra để tiếp tục.';
      value('title').textContent = snapshot.title.trim() || 'MA GIẤU — LẠC';
      value('objective').textContent = snapshot.objective.trim() || 'Quan sát con đường phía trước.';
      const prompt = snapshot.prompt;
      value('prompt').hidden = !prompt;
      value('target-label').textContent = prompt?.label ?? '';
      const promptSignature = prompt ? JSON.stringify([prompt.target, prompt.label, prompt.actions]) : null;
      if (promptSignature !== lastPromptSignature) {
        lastPromptSignature = promptSignature;
        actionContainer.replaceChildren();
        for (const action of prompt?.actions ?? []) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'mgl-interact-button';
          button.dataset.uiAction = 'interact';
          button.dataset.interactionAction = action;
          button.setAttribute('aria-label', `${prompt?.label ?? 'Mục tiêu'}: ${ACTION_LABELS[action]} (E)`);
          button.innerHTML = `<kbd aria-hidden="true">E</kbd><span>${ACTION_LABELS[action]}</span>`;
          actionContainer.append(button);
        }
      }

      value('death-reason').textContent = snapshot.state.deathReason || 'Lần này chưa thoát được. Hãy thử lại từ điểm kiểm tra.';
      const message = value('message');
      message.textContent = snapshot.message ?? '';
      message.hidden = !snapshot.message;
    },

    toast(message: string) {
      const toast = value('toast');
      toast.textContent = message;
      toast.hidden = !message;
      if (toastTimer) clearTimeout(toastTimer);
      if (message) toastTimer = setTimeout(() => { toast.hidden = true; }, 4200);
    },

    dispose() {
      root.removeEventListener('click', handleClick);
      if (toastTimer) clearTimeout(toastTimer);
      root.remove();
    },
  };
}

```


CURRENT SOURCE src/ma-giau-lac/ui/style.css
```
:root {
  --mgl-ink: #e8e0cf;
  --mgl-muted: #b8ae99;
  --mgl-faint: #877f6f;
  --mgl-night: #090806;
  --mgl-panel: rgba(13, 10, 8, 0.94);
  --mgl-line: rgba(206, 186, 148, 0.24);
  --mgl-amber: #cf9652;
  --mgl-amber-light: #e8bc7d;
  --mgl-danger: #c96f5b;
  --mgl-focus: #f0be73;
  --mgl-motion-fast: 150ms;
  --mgl-motion: 210ms;
}

.mgl-ui,
.mgl-ui * {
  box-sizing: border-box;
}

.mgl-ui {
  position: fixed;
  inset: 0;
  z-index: 20;
  color: var(--mgl-ink);
  font-family: "Segoe UI", "Noto Sans", "Arial", sans-serif;
  font-size: 16px;
  line-height: 1.5;
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
}

.mgl-ui [hidden] {
  display: none !important;
}

.mgl-screen {
  position: absolute;
  inset: 0;
  display: grid;
  align-items: center;
  justify-items: start;
  overflow: auto;
  padding: clamp(20px, 5vw, 72px);
  pointer-events: auto;
  background:
    linear-gradient(90deg, rgba(4, 6, 7, .95) 0%, rgba(4, 6, 7, .82) 33%, rgba(4, 6, 7, .24) 76%, rgba(4, 6, 7, .08) 100%),
    linear-gradient(0deg, rgba(4, 6, 7, .35), transparent 38%);
  animation: mgl-arrive var(--mgl-motion) ease-out both;
}

.mgl-menu-card,
.mgl-dialog {
  width: min(100%, 510px);
  padding: clamp(26px, 4vw, 48px);
  border: 1px solid var(--mgl-line);
  background:
    linear-gradient(135deg, rgba(22, 25, 24, .42), transparent 42%),
    var(--mgl-panel);
  box-shadow: 0 22px 72px rgba(0, 0, 0, .42);
  backdrop-filter: blur(6px);
}

.mgl-menu-card {
  position: relative;
  border-left: 2px solid rgba(214, 164, 102, .76);
}

.mgl-menu-card::after,
.mgl-dialog::after {
  position: absolute;
  width: 34px;
  height: 34px;
  border-top: 1px solid rgba(214, 164, 102, .72);
  border-right: 1px solid rgba(214, 164, 102, .72);
  content: "";
  top: -1px;
  right: -1px;
}

.mgl-dialog {
  position: relative;
  width: min(100%, 460px);
}

.mgl-eyebrow,
.mgl-controls-title,
.mgl-offline-note,
.mgl-hud-topline {
  margin: 0;
  color: var(--mgl-amber-light);
  font-size: .72rem;
  font-weight: 650;
  letter-spacing: .15em;
  line-height: 1.4;
}

.mgl-eyebrow {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mgl-mark {
  width: 8px;
  height: 8px;
  flex: 0 0 auto;
  border: 1px solid currentColor;
  transform: rotate(45deg);
}

.mgl-eyebrow-danger {
  color: #e4a092;
}

.mgl-ui h1,
.mgl-ui h2 {
  color: #f1eee5;
  font-family: "Georgia", "Times New Roman", serif;
  font-weight: 500;
  text-wrap: balance;
}

.mgl-ui h1 {
  max-width: 10ch;
  margin: 22px 0 17px;
  font-size: clamp(2.35rem, 5.2vw, 4.3rem);
  letter-spacing: .035em;
  line-height: 1.03;
}

.mgl-ui h2 {
  margin: 20px 0 10px;
  font-size: clamp(1.8rem, 3.4vw, 2.6rem);
  line-height: 1.1;
}

.mgl-lede,
.mgl-dialog-copy {
  max-width: 39ch;
  margin: 0;
  color: var(--mgl-muted);
  font-size: 1rem;
  line-height: 1.65;
  user-select: text;
  -webkit-user-select: text;
}

.mgl-menu-actions,
.mgl-dialog-actions {
  display: grid;
  gap: 10px;
  margin-top: 26px;
}

.mgl-button {
  display: inline-flex;
  min-height: 50px;
  align-items: center;
  justify-content: flex-start;
  padding: 12px 17px;
  border: 1px solid transparent;
  border-radius: 2px;
  cursor: pointer;
  font: inherit;
  font-weight: 650;
  text-align: left;
  transition: color var(--mgl-motion-fast) ease, background-color var(--mgl-motion-fast) ease, border-color var(--mgl-motion-fast) ease;
  touch-action: manipulation;
}

.mgl-button-primary {
  color: #17130f;
  background: var(--mgl-amber-light);
}

.mgl-button-primary:hover:not(:disabled) {
  border-color: #ffe4bc;
  background: #f6d7a9;
}

.mgl-button-secondary {
  color: var(--mgl-ink);
  border-color: var(--mgl-line);
  background: rgba(255, 255, 255, .045);
}

.mgl-button-secondary:hover:not(:disabled),
.mgl-button-quiet:hover:not(:disabled) {
  border-color: rgba(240, 200, 143, .68);
  background: rgba(240, 200, 143, .09);
}

.mgl-button-quiet {
  color: var(--mgl-muted);
  border-color: transparent;
  background: transparent;
}

.mgl-button:disabled {
  color: #a2a096;
  border-color: rgba(214, 207, 185, .15);
  background: rgba(255, 255, 255, .035);
  cursor: not-allowed;
  opacity: .68;
}

.mgl-button:focus-visible,
.mgl-interact-button:focus-visible,
.mgl-pause-button:focus-visible {
  outline: 3px solid var(--mgl-focus);
  outline-offset: 3px;
}

.mgl-button-hint {
  min-height: 1.25em;
  margin: 8px 0 0;
  color: var(--mgl-faint);
  font-size: .8rem;
}

.mgl-menu-rule {
  width: 100%;
  height: 1px;
  margin: 23px 0 17px;
  background: linear-gradient(90deg, var(--mgl-line), transparent 90%);
}

.mgl-controls-title {
  margin-bottom: 7px;
  color: #d2c8b2;
  font-size: .66rem;
}

.mgl-controls-copy {
  margin: 2px 0;
  color: var(--mgl-muted);
  font-size: .83rem;
  line-height: 1.55;
}

.mgl-offline-note {
  margin-top: 22px;
  color: #939087;
  font-size: .62rem;
  letter-spacing: .18em;
}

.mgl-hud {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.mgl-objective {
  position: absolute;
  top: clamp(20px, 4vh, 42px);
  left: clamp(20px, 4vw, 58px);
  width: min(390px, calc(100vw - 40px));
  padding: 14px 18px 16px;
  border-left: 2px solid rgba(214, 164, 102, .8);
  background: linear-gradient(90deg, rgba(8, 11, 12, .87), rgba(8, 11, 12, .54) 78%, transparent);
  text-shadow: 0 1px 10px #000;
}

.mgl-objective .mgl-eyebrow {
  font-size: .65rem;
}

.mgl-objective-text {
  margin: 6px 0 0;
  color: #f0ede4;
  font-size: 1.04rem;
  line-height: 1.45;
  text-wrap: pretty;
  user-select: text;
  -webkit-user-select: text;
}

.mgl-hud-topline {
  position: absolute;
  top: 24px;
  right: 28px;
  display: flex;
  gap: 14px;
  color: rgba(235, 230, 217, .78);
  font-size: .61rem;
  text-shadow: 0 1px 8px #000;
}

.mgl-live-mark {
  color: #d4a47e;
}

.mgl-prompt {
  position: absolute;
  bottom: clamp(82px, 12vh, 126px);
  left: 50%;
  display: grid;
  justify-items: center;
  gap: 10px;
  width: min(500px, calc(100vw - 36px));
  padding: 13px 18px 15px;
  border: 1px solid rgba(233, 229, 217, .2);
  background: rgba(8, 11, 12, .84);
  text-align: center;
  transform: translateX(-50%);
  pointer-events: auto;
}

.mgl-prompt-label {
  margin: 0;
  color: #f0ede4;
  font-family: "Georgia", "Times New Roman", serif;
  font-size: 1.1rem;
  letter-spacing: .025em;
}

.mgl-prompt-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.mgl-interact-button {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  gap: 9px;
  padding: 7px 11px;
  color: var(--mgl-ink);
  border: 1px solid rgba(214, 207, 185, .27);
  border-radius: 2px;
  background: rgba(255, 255, 255, .055);
  cursor: pointer;
  font: inherit;
  font-size: .9rem;
  transition: background-color var(--mgl-motion-fast) ease, border-color var(--mgl-motion-fast) ease;
  touch-action: manipulation;
}

.mgl-interact-button:hover {
  border-color: rgba(240, 200, 143, .68);
  background: rgba(240, 200, 143, .12);
}

.mgl-ui kbd {
  min-width: 26px;
  padding: 1px 5px;
  color: #17130f;
  border-radius: 2px;
  background: var(--mgl-amber-light);
  font: 650 .76rem/1.5 "Segoe UI", "Arial", sans-serif;
  text-align: center;
}

.mgl-controls {
  position: absolute;
  bottom: 22px;
  left: 24px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  max-width: min(720px, calc(100vw - 210px));
  color: #e1ded4;
  font-size: .75rem;
  text-shadow: 0 1px 7px #000;
}

.mgl-controls span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.mgl-controls kbd {
  min-width: 20px;
  color: #f0c88f;
  border: 1px solid rgba(240, 200, 143, .46);
  background: rgba(8, 11, 12, .75);
}

.mgl-pause-button {
  position: absolute;
  right: 22px;
  bottom: 20px;
  min-width: 112px;
  min-height: 44px;
  padding: 9px 13px;
  color: var(--mgl-ink);
  border: 1px solid rgba(233, 229, 217, .3);
  border-radius: 2px;
  background: rgba(8, 11, 12, .8);
  cursor: pointer;
  font: inherit;
  font-size: .8rem;
  pointer-events: auto;
}

.mgl-pause-button:hover {
  border-color: rgba(240, 200, 143, .72);
}

.mgl-message,
.mgl-toast {
  position: absolute;
  left: 50%;
  width: min(540px, calc(100vw - 36px));
  margin: 0;
  padding: 12px 16px;
  color: #f0ede4;
  border: 1px solid rgba(214, 164, 102, .55);
  background: rgba(8, 11, 12, .94);
  text-align: center;
  transform: translateX(-50%);
  user-select: text;
  -webkit-user-select: text;
}

.mgl-message {
  top: 112px;
}

.mgl-toast {
  z-index: 2;
  top: 24px;
  pointer-events: none;
}

.mgl-dialog-screen {
  justify-items: center;
  background: rgba(3, 5, 6, .73);
}

.mgl-dialog-actions .mgl-button {
  width: 100%;
}

@keyframes mgl-arrive {
  from { opacity: 0; }
  to { opacity: 1; }
}

@media (max-width: 640px) {
  .mgl-screen {
    align-items: end;
    padding: 14px;
    background: linear-gradient(0deg, rgba(4, 6, 7, .98), rgba(4, 6, 7, .84) 74%, rgba(4, 6, 7, .35));
  }

  .mgl-menu-card,
  .mgl-dialog {
    width: 100%;
    max-height: calc(100dvh - 28px);
    overflow-y: auto;
    padding: 24px 21px;
  }

  .mgl-ui h1 {
    margin-top: 16px;
    font-size: clamp(2.2rem, 12vw, 3.35rem);
  }

  .mgl-hud-topline {
    top: 14px;
    right: 16px;
    font-size: .55rem;
  }

  .mgl-objective {
    top: 48px;
    left: 14px;
    width: min(340px, calc(100vw - 28px));
    padding: 11px 13px 12px;
  }

  .mgl-controls {
    right: 14px;
    bottom: 76px;
    left: 14px;
    max-width: none;
    justify-content: center;
    gap: 6px 10px;
    font-size: .7rem;
  }

  .mgl-pause-button {
    right: 14px;
    bottom: 14px;
  }

  .mgl-prompt {
    bottom: 132px;
  }

  .mgl-message {
    top: 130px;
  }
}

@media (max-width: 390px) {
  .mgl-controls span:nth-child(3) { display: none; }
  .mgl-controls { max-width: calc(100vw - 28px); }
  .mgl-prompt { bottom: 148px; }
  .mgl-menu-card,
  .mgl-dialog { padding: 20px 17px; }
  .mgl-controls-copy { font-size: .78rem; }
}

@media (prefers-reduced-motion: reduce) {
  .mgl-screen { animation: none; }
  .mgl-button,
  .mgl-interact-button { transition: none; }
}

```


CURRENT SOURCE src/ma-giau-lac/ui/check-ui.mjs
```
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
assert.ok(existsSync(resolve(here, 'index.ts')), 'UI contract file is not implemented yet');
assert.ok(existsSync(resolve(here, 'style.css')), 'UI stylesheet is not implemented yet');
const ui = readFileSync(resolve(here, 'index.ts'), 'utf8');
const css = readFileSync(resolve(here, 'style.css'), 'utf8');

function check(condition, message) {
  assert.ok(condition, message);
}

for (const label of ['MA GIẤU — LẠC', 'Bắt đầu', 'Tiếp tục', 'Tạm dừng', 'Tiếp tục chơi', 'Chơi lại từ điểm kiểm tra', 'Về màn hình chính', 'MỤC TIÊU', 'WASD', 'Chuột', 'Shift', 'E', 'F', 'R', 'J', 'Esc']) {
  check(ui.includes(label), `Missing visible Vietnamese UI label or control hint: ${label}`);
}

for (const callback of ['onStart', 'onContinue', 'onResume', 'onPause', 'onInteract', 'onRetry', 'onMenu']) {
  check(new RegExp(`callbacks\\.${callback}\\s*\\(`).test(ui), `UI action is not wired to callbacks.${callback}()`);
}

for (const phase of ['menu', 'playing', 'paused', 'dead', 'ending']) {
  check(ui.includes(`'${phase}'`), `Missing UI state handling for phase '${phase}'`);
}

for (const contractField of ['snapshot.canContinue', 'snapshot.title', 'snapshot.objective', 'snapshot.prompt', 'prompt?.label', 'prompt?.actions', 'snapshot.state.deathReason']) {
  check(ui.includes(contractField), `UI does not render contract field ${contractField}`);
}

for (const action of ['start', 'continue', 'resume', 'pause', 'retry', 'menu']) {
  check(ui.includes(`data-ui-action="${action}"`), `Missing semantic button for ${action}`);
}
check(ui.includes('data-interaction-action="') || ui.includes('dataset.interactionAction = action'), 'Prompt actions must be rendered as named interaction buttons');

for (const semantic of ['aria-labelledby', 'aria-live="polite"', 'type="button"', 'aria-label']) {
  check(ui.includes(semantic), `Missing accessible UI semantics: ${semantic}`);
}

check(/:focus-visible\s*\{/.test(css), 'Keyboard focus must have a visible focus-visible style');
check(/prefers-reduced-motion/.test(css), 'CSS must respect reduced-motion preference');
check(/@media\s*\(max-width:\s*\d+px\)/.test(css), 'UI needs a narrow viewport layout');
check(!/@import|https?:\/\//i.test(`${ui}\n${css}`), 'UI must not load remote styles, fonts or assets');
check(!/\p{Extended_Pictographic}/u.test(`${ui}\n${css}`), 'Use controlled vector/CSS shapes instead of emoji icons');

console.log('MA GIẤU — LẠC UI contract checks passed (labels, phase actions, snapshot fields, accessibility and offline styling).');

```


CURRENT SOURCE src/ma-giau-lac/flashlight/index.ts
```
import * as THREE from 'three';
import { ConvexHull } from 'three/addons/math/ConvexHull.js';
import type { FlashlightContext, FlashlightRig } from '../contracts';
import { agedPaint, curledFinger, fingerNail, loft, roundedHardware, thumbSkin } from './geometry';

export function createFlashlight(camera: THREE.PerspectiveCamera, scene: THREE.Scene): FlashlightRig {
  const group = new THREE.Group();
  group.name = 'mgl-right-hand-torch-rig';
  group.position.set(0.285, -0.235, -0.53);
  group.rotation.set(0, 0, -0.13);
  camera.add(group);
  if (!camera.parent) scene.add(camera);
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const paint = agedPaint();
  const toonSteps = new Uint8Array([60, 140, 230]);
  const toonRamp = new THREE.DataTexture(toonSteps, toonSteps.length, 1, THREE.RedFormat);
  toonRamp.minFilter = THREE.NearestFilter;
  toonRamp.magFilter = THREE.NearestFilter;
  toonRamp.needsUpdate = true;

  const matte = (color: number, options: THREE.MeshStandardMaterialParameters = {}) => {
    const { roughness: _r, metalness: _m, ...toonOptions } = options;
    const base = new THREE.Color(color);
    const material = new THREE.MeshToonMaterial({
      color,
      gradientMap: toonRamp,
      emissive: base.clone().multiplyScalar(0.12),
      ...toonOptions,
    });
    materials.add(material);
    return material;
  };
  const skin = matte(0x9a7156);
  const nail = matte(0xa38268);
  const metal = matte(0x66543e);
  const body = matte(0x765f43, { map: paint });
  const rubber = matte(0x32281f);
  const sleeve = matte(0x4d392b);
  const seam = matte(0x6b533e);
  const reflector = matte(0xc4af83, { side: THREE.DoubleSide });
  const emitter = matte(0xd4be90, { emissive: 0xffd591, emissiveIntensity: 0 });

  function mesh(name: string, geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = group) {
    geometries.add(geometry);
    const object = new THREE.Mesh(geometry, material);
    object.name = name;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }

  function cylinder(name: string, front: number, back: number, length: number, z: number, material: THREE.Material, open = false) {
    const object = mesh(name, new THREE.CylinderGeometry(front, back, length, 20, 1, open), material);
    object.rotation.x = -Math.PI / 2;
    object.position.z = z;
    return object;
  }

  function ring(name: string, radius: number, tube: number, z: number, material = metal) {
    const object = mesh(name, new THREE.TorusGeometry(radius, tube, 6, 24), material);
    object.position.z = z;
    return object;
  }

  function turned(name: string, profile: [number, number][], material: THREE.Material) {
    const geometry = new THREE.LatheGeometry(profile.map(([z, radius]) => new THREE.Vector2(radius, z)), 24);
    geometry.rotateX(Math.PI / 2);
    return mesh(name, geometry, material);
  }

  mesh(
    'right-palm-forearm',
    loft([
      { z: -0.083, x: 0.058, y: -0.003, rx: 0.019, ry: 0.03 },
      { z: -0.058, x: 0.063, y: -0.001, rx: 0.029, ry: 0.041 },
      { z: 0.005, x: 0.066, y: -0.006, rx: 0.031, ry: 0.043 },
      { z: 0.062, x: 0.067, y: -0.014, rx: 0.029, ry: 0.035 },
      { z: 0.088, x: 0.066, y: -0.023, rx: 0.026, ry: 0.026 },
      { z: 0.111, x: 0.068, y: -0.034, rx: 0.025, ry: 0.022 },
      { z: 0.137, x: 0.075, y: -0.05, rx: 0.026, ry: 0.023 },
      { z: 0.163, x: 0.084, y: -0.066, rx: 0.028, ry: 0.025 },
      { z: 0.265, x: 0.129, y: -0.132, rx: 0.038, ry: 0.031 },
      { z: 0.43, x: 0.223, y: -0.247, rx: 0.051, ry: 0.043 },
    ]),
    skin,
  );
  mesh(
    'right-sleeve-cuff',
    loft([
      { z: 0.252, x: 0.123, y: -0.123, rx: 0.039, ry: 0.034 },
      { z: 0.256, x: 0.125, y: -0.126, rx: 0.041, ry: 0.036 },
      { z: 0.266, x: 0.13, y: -0.133, rx: 0.042, ry: 0.036 },
      { z: 0.273, x: 0.134, y: -0.138, rx: 0.041, ry: 0.035 },
      { z: 0.34, x: 0.171, y: -0.186, rx: 0.047, ry: 0.041 },
      { z: 0.46, x: 0.242, y: -0.27, rx: 0.06, ry: 0.052 },
    ]),
    sleeve,
  );
  mesh(
    'right-sleeve-stitched-seam',
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.171, -0.132, 0.266),
        new THREE.Vector3(0.214, -0.185, 0.34),
        new THREE.Vector3(0.298, -0.27, 0.46),
      ]),
      8,
      0.0006,
      4,
      false,
    ),
    seam,
  );

  const digits: [string, number, number, number][] = [
    ['index', -0.061, 0.0125, -3.28],
    ['middle', -0.031, 0.013, -3.45],
    ['ring', -0.001, 0.0122, -3.39],
    ['little', 0.025, 0.0104, -3.18],
  ];
  for (const [name, z, width, angle] of digits) {
    mesh(`right-${name}-finger`, curledFinger(z, width, angle), skin);
    mesh(`right-${name}-nail`, fingerNail(z, width, angle), nail);
  }

  cylinder('torch-aged-metal-barrel', 0.031, 0.03, 0.218, 0.006, body);
  turned(
    'torch-tail-cap',
    [
      [0.112, 0.03],
      [0.116, 0.033],
      [0.13, 0.033],
      [0.134, 0.0305],
      [0.134, 0.025],
      [0.133, 0.024],
      [0.133, 0],
    ],
    metal,
  );
  for (let i = 0; i < 3; i++) ring(`torch-tail-ridge-${i}`, 0.032, 0.0014, 0.118 + i * 0.006);
  turned(
    'torch-head-shoulder',
    [
      [-0.161, 0.056],
      [-0.154, 0.0558],
      [-0.141, 0.052],
      [-0.124, 0.044],
      [-0.111, 0.033],
      [-0.103, 0.031],
    ],
    body,
  );
  turned(
    'torch-head-rim',
    [
      [-0.184, 0.052],
      [-0.183, 0.055],
      [-0.178, 0.057],
      [-0.166, 0.057],
      [-0.161, 0.056],
    ],
    metal,
  );
  ring('torch-head-protective-lip', 0.052, 0.0035, -0.184);
  ring('torch-neck-gasket', 0.034, 0.002, -0.104, rubber);
  turned(
    'torch-reflector',
    [
      [-0.181, 0.049],
      [-0.176, 0.047],
      [-0.165, 0.038],
      [-0.153, 0.021],
      [-0.145, 0.008],
    ],
    reflector,
  );

  const led = mesh('torch-emitter', new THREE.SphereGeometry(0.006, 10, 6), emitter);
  led.position.z = -0.151;
  const switchBase = mesh('torch-switch-bezel', roundedHardware(0.026, 0.039, 0.007, 0.003), metal);
  switchBase.position.set(0, 0.032, -0.048);
  const powerSwitch = mesh('torch-switch', roundedHardware(0.019, 0.028, 0.005, 0.003), rubber);
  powerSwitch.position.set(0, 0.037, -0.048);
  for (let i = 0; i < 4; i++) {
    const ridge = mesh(`torch-switch-grip-${i}`, new THREE.BoxGeometry(0.015, 0.001, 0.001), metal, powerSwitch);
    ridge.position.set(0, 0.003, -0.008 + i * 0.005);
  }

  const thumb = new THREE.Group();
  thumb.name = 'right-thumb';
  thumb.position.set(0.056, 0.022, 0.015);
  group.add(thumb);
  const thumbCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.006, -0.008, -0.008),
    new THREE.Vector3(-0.006, 0.009, -0.024),
    new THREE.Vector3(-0.026, 0.022, -0.047),
    new THREE.Vector3(-0.048, 0.025, -0.061),
    new THREE.Vector3(-0.052, 0.025, -0.063),
  ]);
  mesh('right-thumb-skin', thumbSkin(thumbCurve), skin, thumb);
  const thumbPad = mesh('right-thumb-pad', new THREE.SphereGeometry(1, 12, 8), skin, thumb);
  thumbPad.position.set(-0.052, 0.025, -0.063);
  thumbPad.scale.set(0.0107, 0.0075, 0.014);
  const thumbNail = mesh('right-thumb-nail', new THREE.SphereGeometry(1, 12, 6), nail, thumb);
  thumbNail.scale.set(0.0052, 0.00035, 0.0067);
  thumbNail.position.set(-0.05, 0.0322, -0.062);
  thumbNail.rotation.y = -0.3;

  const lens = new THREE.Object3D();
  lens.name = 'torch-lens-origin';
  lens.position.z = -0.186;
  group.add(lens);
  const glass = new THREE.MeshStandardMaterial({
    color: 0xd9eadc,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  materials.add(glass);
  const glassGeometry = new THREE.SphereGeometry(0.4, 24, 4, 0, Math.PI * 2, 0, Math.asin(0.049 / 0.4));
  glassGeometry.rotateX(-Math.PI / 2);
  glassGeometry.translate(0, 0, 0.4);
  const glassMesh = mesh('torch-glass-lens', glassGeometry, glass, lens);
  glassMesh.userData.outlineParameters = { visible: false };

  const light = new THREE.SpotLight(0xffe1b0, 0, 24, 0.27, 0.42, 2.1);
  light.name = 'torch-lens-spotlight';
  light.position.set(0, 0, 0);
  lens.add(light);
  const target = new THREE.Object3D();
  target.name = 'torch-aim-target';
  target.position.z = -8;
  lens.add(target);
  light.target = target;
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.camera.near = 0.005;
  light.shadow.camera.far = 20;
  light.shadow.bias = -0.00012;
  light.shadow.normalBias = 0.008;

  const beamGeometry = new THREE.ConeGeometry(Math.tan(0.16), 1, 24, 1, true);
  beamGeometry.rotateX(Math.PI / 2);
  beamGeometry.translate(0, 0, -0.5);
  const beamMaterial = new THREE.ShaderMaterial({
    uniforms: { uLength: { value: 12 }, uPower: { value: 0 }, uTime: { value: 0 } },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vUV; varying float vDepth; void main(){vUV=uv;vDepth=-position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float uLength,uPower,uTime; varying vec2 vUV; varying float vDepth;
      float grain(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){float d=vDepth*uLength;float dust=.45+.55*grain(floor(vUV*vec2(85.,145.)+vec2(uTime*.7,-uTime*.3)));float a=smoothstep(.03,.3,d)*exp(-d*.28)*pow(max(0.,1.-vDepth),1.5)*dust*.022*uPower;gl_FragColor=vec4(.82,.84,.7,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
  materials.add(beamMaterial);
  const beam = mesh('torch-dust-beam', beamGeometry, beamMaterial, lens);
  beam.receiveShadow = false;
  beam.renderOrder = 2;
  beam.visible = false;
  beam.userData.outlineParameters = { visible: false };

  const origin = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const localRay = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const raycaster = new THREE.Raycaster();
  const hits: THREE.Intersection[] = [];
  const cameraOrigin = new THREE.Vector3();
  const probe = new THREE.Vector3();
  const basePosition = new THREE.Vector3();
  const baseRotation = new THREE.Euler();
  const hullPoints: THREE.Vector3[] = [];
  group.updateWorldMatrix(true, true);
  const toLocal = group.matrixWorld.clone().invert();
  group.traverse(object => {
    if (!(object instanceof THREE.Mesh) || object === beam) return;
    const positions = object.geometry.getAttribute('position');
    const transform = new THREE.Matrix4().multiplyMatrices(toLocal, object.matrixWorld);
    for (let index = 0; index < positions.count; index++) {
      hullPoints.push(new THREE.Vector3().fromBufferAttribute(positions, index).applyMatrix4(transform));
    }
  });
  const hull = new ConvexHull().setFromPoints(hullPoints);
  const hullVertices = new Set<THREE.Vector3>();
  for (const face of hull.faces) {
    let edge = face.edge;
    do {
      hullVertices.add(edge.head().point);
      edge = edge.next;
    } while (edge !== face.edge);
  }
  const clearances = [new THREE.Vector3(0, 0, -0.186), ...hullVertices];
  const contactCandidates = [
    { x: 0.08, y: -0.105, z: -0.17, pitch: 0, yaw: 0, roll: -0.13 },
    { x: 0.05, y: 0, z: -0.05, pitch: 1.3, yaw: 0, roll: 0.2 },
    { x: -0.016, y: -0.02, z: -0.07, pitch: 1.05, yaw: 0.3, roll: -0.13 },
    { x: 0.015, y: -0.02, z: -0.07, pitch: 1.05, yaw: -0.3, roll: -0.13 },
    { x: 0, y: 0, z: -0.07, pitch: 1.1, yaw: 0, roll: -0.65 },
  ];

  let disposed = false;
  let initialized = false;
  let animationTime = 0;

  function belongsToRig(object: THREE.Object3D) {
    for (let node: THREE.Object3D | null = object; node; node = node.parent) {
      if (node === group) return true;
    }
    return false;
  }

  function opaqueVisible(object: THREE.Object3D) {
    for (let node: THREE.Object3D | null = object; node; node = node.parent) {
      if (!node.visible) return false;
    }
    if (belongsToRig(object)) return false;
    const material = (object as THREE.Mesh).material;
    if (!material) return false;
    return (Array.isArray(material) ? material : [material]).some(item => item.visible && (!item.transparent || item.opacity >= 0.95));
  }

  function refreshPose() {
    lens.updateWorldMatrix(true, false);
    lens.getWorldPosition(origin);
    lens.getWorldQuaternion(quaternion);
    direction.set(0, 0, -1).applyQuaternion(quaternion).normalize();
  }

  function firstOpaqueDistance() {
    for (const hit of hits) {
      if (opaqueVisible(hit.object)) return hit.distance;
    }
    return Infinity;
  }

  function contactPose(occluders: THREE.Object3D[]) {
    if (!occluders.length) return;
    basePosition.copy(group.position);
    baseRotation.copy(group.rotation);
    camera.getWorldPosition(cameraOrigin);
    for (const object of occluders) {
      if (!belongsToRig(object)) object.updateWorldMatrix(true, true);
    }
    function place(amount: number, candidate: (typeof contactCandidates)[number]) {
      group.position.set(
        THREE.MathUtils.lerp(basePosition.x, candidate.x, amount),
        THREE.MathUtils.lerp(basePosition.y, candidate.y, amount),
        THREE.MathUtils.lerp(basePosition.z, candidate.z, amount),
      );
      group.rotation.set(
        THREE.MathUtils.lerp(baseRotation.x, candidate.pitch, amount),
        THREE.MathUtils.lerp(baseRotation.y, candidate.yaw, amount),
        THREE.MathUtils.lerp(baseRotation.z, candidate.roll, amount),
      );
      group.updateWorldMatrix(true, true);
    }
    function blocked(amount: number, candidate: (typeof contactCandidates)[number]) {
      place(amount, candidate);
      for (const clearance of clearances) {
        probe.copy(clearance).applyMatrix4(group.matrixWorld).sub(cameraOrigin);
        const distance = probe.length();
        if (distance < 0.0001) continue;
        probe.multiplyScalar(1 / distance);
        raycaster.near = 0.00001;
        raycaster.far = distance + 0.02;
        raycaster.set(cameraOrigin, probe);
        hits.length = 0;
        raycaster.intersectObjects(occluders, true, hits);
        if (firstOpaqueDistance() < distance + 0.02) return true;
      }
      return false;
    }
    if (!blocked(0, contactCandidates[0])) return;
    const candidate = contactCandidates.find(item => !blocked(1, item));
    if (!candidate) {
      group.position.copy(basePosition);
      group.rotation.copy(baseRotation);
      group.updateWorldMatrix(true, true);
      return;
    }
    let low = 0;
    let high = 1;
    for (let step = 0; step < 8; step++) {
      const mid = (low + high) / 2;
      if (blocked(mid, candidate)) low = mid;
      else high = mid;
    }
    if (blocked(high, candidate)) place(1, candidate);
  }

  function clipBeam(occluders: THREE.Object3D[]) {
    let length = 12;
    for (const object of occluders) {
      if (!belongsToRig(object)) object.updateWorldMatrix(true, true);
    }
    raycaster.near = 0.00001;
    raycaster.far = length;
    for (let sample = 0; sample < 13; sample++) {
      if (sample === 0) localRay.set(0, 0, -1);
      else {
        const a = (((sample - 1) % 6) / 6) * Math.PI * 2;
        const radius = sample <= 6 ? 0.085 : 0.16;
        localRay.set(Math.cos(a) * Math.sin(radius), Math.sin(a) * Math.sin(radius), -Math.cos(radius));
      }
      localRay.applyQuaternion(quaternion).normalize();
      raycaster.set(origin, localRay);
      hits.length = 0;
      raycaster.intersectObjects(occluders, true, hits);
      for (const hit of hits) {
        if (opaqueVisible(hit.object)) {
          length = Math.min(length, Math.max(0, hit.distance - 0.03));
          break;
        }
      }
    }
    return length;
  }

  const rig: FlashlightRig = {
    group,
    lens,
    light,
    update(_dt: number, context: FlashlightContext) {
      if (disposed) return;
      group.visible = context.phase !== 'menu' && context.phase !== 'ending' && context.phase !== 'dead';
      if (context.phase === 'playing' || !initialized) {
        animationTime = context.time;
        const moving = context.walking && !context.reducedMotion;
        const sway = moving ? (context.sprinting ? 0.006 : 0.003) : 0;
        const frequency = context.sprinting ? 12 : 8;
        const replacementAge = context.time - context.torch.replacedAt;
        const replace =
          context.torch.replacedAt > 0 && replacementAge >= 0 && replacementAge < 0.65
            ? Math.sin((replacementAge / 0.65) * Math.PI)
            : 0;
        group.position.set(
          0.285 + Math.sin(animationTime * frequency * 0.5) * sway,
          -0.235 + Math.sin(animationTime * frequency) * sway - (context.crouching ? 0.018 : 0) - replace * 0.035,
          -0.53 + replace * 0.015,
        );
        group.rotation.set(0, 0, -0.13 + Math.sin(animationTime * frequency * 0.5) * sway);
      }
      const toggleAge = animationTime - context.torch.toggledAt;
      const press = context.torch.toggledAt > 0 && toggleAge >= 0 && toggleAge < 0.22 ? Math.sin((toggleAge / 0.22) * Math.PI) : 0;
      thumb.rotation.x = -0.04 * press;
      powerSwitch.position.y = 0.037 - 0.0018 * press;
      if (context.phase === 'playing' || !initialized) contactPose(context.occluders);
      const charge = Number.isFinite(context.torch.charge) ? THREE.MathUtils.clamp(context.torch.charge, 0, 1) : 0;
      const enabled = group.visible && context.torch.on && charge > 0;
      const power = enabled ? Math.pow(charge, 0.65) : 0;
      light.visible = enabled;
      light.intensity = 420 * power;
      emitter.emissiveIntensity = 0.9 * power;
      refreshPose();
      const length = enabled ? clipBeam(context.occluders) : 0;
      beam.visible = enabled && length > 0.08;
      beam.scale.setScalar(Math.max(0.001, length));
      beamMaterial.uniforms.uLength.value = length;
      beamMaterial.uniforms.uPower.value = power;
      beamMaterial.uniforms.uTime.value = animationTime;
      initialized = true;
    },
    getLensPose() {
      refreshPose();
      return { position: [origin.x, origin.y, origin.z], direction: [direction.x, direction.y, direction.z] };
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      light.visible = false;
      light.intensity = 0;
      group.removeFromParent();
      light.dispose();
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      paint.dispose();
      toonRamp.dispose();
    },
  };
  scene.updateMatrixWorld(true);
  return rig;
}

```
