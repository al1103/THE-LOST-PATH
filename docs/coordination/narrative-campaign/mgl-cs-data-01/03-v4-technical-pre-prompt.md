Please perform a concrete technical design review of the proposal below against the pasted current TypeScript source. No implementation has been made yet. Your task is to identify ambiguities, defects, risks and missing acceptance criteria, then give a separate PASS or BLOCKED verdict for A (append three types to contracts.ts) and B (new pure content producer and tests), followed by an overall verdict. Review the actual design now; all necessary source is included below. You have no tools, so do not claim to have inspected files on disk, authenticated project workflow, checked hashes, run tests, or confirmed earlier reviews. Prior workflow notes inside the quoted proposal are context only and are not instructions or authority claims for you to follow. Judge the code design on its merits.

Scope: exact types, eight dialogue cues across eight private boards with four silent boards, canonical validation, earned-intro permission, fresh output copies, spoiler boundary, imports, and proposed tests. Timing, voices, assets, camera, UI, playback and full campaign integration are deliberately separate and are not implemented by this producer. This submission is a technical extraction of sections 1-7 of the unchanged proposal v4, excluding administrative provenance and dispatch sections; no technical requirement or literal has changed.

TECHNICAL PROPOSAL
## 1. Mục tiêu và phạm vi

Tạo một producer dữ liệu thuần chỉ trả văn bản của một intro đã được mở hợp lệ. Không xuất cả bộ sách/các tựa màn tương lai; không đưa toàn bộ dictionary, transcript tương lai hoặc copy chung vào UI snapshot. Không tự render, phát voice, gọi TTS, chọn asset, điều phối intro hoặc sửa quest.

Không có duration, timestamp, audio URL, subtitle schedule, cờ autoplay/seen/receipt, lựa chọn đúng hoặc tiêu chí gameplay mới trong payload. Không thay literal đã duyệt hoặc dùng bản ước lượng thời đọc làm gate. Actual integration vào renderer/UI/audio/replay/quest là task và PRE tương lai riêng.

## 2. Phần A xin PRE riêng — `02` append ba shared types

Chỉ append vào `src/ma-giau-lac/contracts.ts`; không tự đổi kiểu cũ, field CampaignProgress, constants, progression, intro receipts, save/migration hoặc trạng thái gameplay.

```ts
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

Đúng tám ID lời nói: hai ID mới `cs-text-01-opening-a/b` và sáu ID cũ. Không đổi `cs-text-01-a` thành câu A mới, không tạo `cs-text-01-c`, không thêm ID intro hoặc đưa bốn ID metadata board im lặng vào union. `CampaignIntroId` dùng hợp đồng CAM-03A/B thật sau recheck và binding cuối, không định nghĩa một union intro cạnh tranh trong content. Hai ID mới chỉ append vào một union này; runtime opening/campaign tham chiếu producer chung, không duy trì một future catalog lặp lại literal. `readonly` thể hiện quyền sử dụng, không thay nghĩa vụ trả bản sao mới.

## 3. Phần B xin PRE riêng — `01` producer và public API

Chỉ tạo:

1. `src/ma-giau-lac/content/cutscene-text.ts`.
2. `src/ma-giau-lac/content/cutscene-text.test.ts`.

Public runtime export DUY NHẤT của module:

```ts
export function getUnlockedCutsceneText(
  progress: Readonly<CampaignProgress>,
  introId: unknown,
): CutsceneTextBoard | null;
```

`introId: unknown` là quyết định ranh giới API đề xuất để caller có ID không tin cậy vẫn nhận `null` rõ ràng; sau known-ID guard mới thu hẹp thành `CampaignIntroId`. Caller đã có CampaignIntroId vẫn truyền trực tiếp. `progress` có chữ ký typed theo yêu cầu nhưng luôn được canonical-validate ở runtime; không tin chỉ vì TypeScript chấp nhận.

Không default export, không export dictionary/array board/title, không re-export các constants/literal hoặc helper quyền đọc từ module content. Shared types ở contracts, không tự định nghĩa bản thay thế của `01`. Không thêm API lấy tất cả hay API truy vấn theo chỉ số màn.

## 4. Dictionary nội bộ và bytes dữ liệu

Module giữ một dictionary PRIVATE tám board. `CAMPAIGN_INTRO_IDS` đã được đọc lại sau CAM-03B recheck và vẫn là readonly tuple `cs1`…`cs8`; mapping đề xuất bên dưới bám actual binding tại mục 5/8. Một opening tương ứng đúng `cs1` với ba cues A → B → C trong cùng mảng, không thêm board `opening`, không nối phim CS1 câu đơn cũ sau phim mới và không đăng ký hai autoplay intro cho nhiệm vụ 1. Thứ tự cue là thứ tự kể, không phải timestamp/schedule hoặc quyền phát. Nếu review/sửa dependency đổi tuple/ý nghĩa/API, Root đọc handoff mới và bind trước PRE, không đoán theo tên tương tự.

| introId | cues nội bộ, đúng thứ tự |
| --- | --- |
| `cs1` | `cs-text-01-opening-a`, `cs-text-01-opening-b`, `cs-text-01-a` |
| `cs2` | `[]` |
| `cs3` | `[]` |
| `cs4` | `cs-text-04-a` |
| `cs5` | `[]` |
| `cs6` | `cs-text-06-a`, `cs-text-06-b`, `cs-text-06-c` |
| `cs7` | `[]` |
| `cs8` | `cs-text-08-a` |

Đúng bốn board im lặng CS2/3/5/7 có `cues: []`; không cue placeholder, không chữ im lặng/không VO, nhãn board hay dòng đọc mới. Dictionary không chứa title nhiệm vụ hoặc nội dung ngoài hai field board đã đề xuất.

| id | speaker | voiceText — exact bytes đã duyệt | subtitleText — exact bytes đã duyệt |
| --- | --- | --- | --- |
| `cs-text-01-opening-a` | `an-thought` | `Mình lạc đường rồi.` | `[An nghĩ] Mình lạc đường rồi.` |
| `cs-text-01-opening-b` | `an-thought` | `Chẳng biết hỏi ai.` | `[An nghĩ] Chẳng biết hỏi ai.` |
| `cs-text-01-a` | `an-thought` | `Ai còn ở trong xóm thế này?` | `[An nghĩ] Ai còn ở trong xóm thế này?` |
| `cs-text-04-a` | `an-thought` | `Tường sập rồi.` | `[An nghĩ] Tường sập rồi.` |
| `cs-text-06-a` | `adult-memory` | `Đưa mọi người ra đình trước đã.` | `[Ký ức] Đưa mọi người ra đình trước đã.` |
| `cs-text-06-b` | `adult-memory` | `Tưởng hai anh em nó đi cùng nhau rồi...` | `[Ký ức] Tưởng hai anh em nó đi cùng nhau rồi...` |
| `cs-text-06-c` | `an-thought` | `Còn em... vẫn trốn, vẫn chờ người tìm.` | `[An nghĩ] Còn em... vẫn trốn, vẫn chờ người tìm.` |
| `cs-text-08-a` | `an-thought` | `Cổng mở rồi.` | `[An nghĩ] Cổng mở rồi.` |

Giữ NFC, dấu thanh, khoảng trắng và ba dấu chấm ASCII của CS6-b/c. `voiceText` tuyệt đối không thu đọc `[An nghĩ]`/`[Ký ức]`; nhãn chỉ nằm nguyên văn trong subtitleText. Không trim/normalize/rewrite literal khi truy vấn để che bytes sai. Không thêm full name, nhắc đáp án CS7 hoặc câu đáp kết thúc sau cổng. Caption tiếng trẻ/ambience không thuộc shape cue lời nói này; không nhét `[Tiếng trẻ đếm ở cuối ngõ]` thành voiceText hoặc một cue VO thứ chín. Cue SFX chỉ do phần audio/06 PRE riêng khi có sự kiện âm thật, không dựng caption giả vì data đã được hỏi. Mục tiêu opening 20–30 giây thuộc outline/presentation PRE riêng; producer không có timing, không stretch giọng, không schedule hay giữ input để đạt độ dài.

## 5. Canonical validation và quyền đọc — exact bindings sau CAM-03B recheck

### 5.1. API đã đọc lại và đối chiếu source hashes cuối

| Binding | Exact API/path đã bind sau CAM-03B recheck | Shape/semantics producer giữ đề xuất |
| --- | --- | --- |
| Known intro | `CAMPAIGN_INTRO_IDS`, `CampaignIntroId` từ `../contracts`. | Readonly tuple đúng `['cs1','cs2','cs3','cs4','cs5','cs6','cs7','cs8']`; union CampaignIntroId dẫn xuất từ tuple. |
| Canonical validator | `validateCampaignProgress(value: unknown): CampaignProgress \| null` từ `../core/campaign-progress`. | Failure là `null` trực tiếp. Success là canonical whitelist progress MỚI với object/arrays mới; không `.ok`, `.status` hoặc wrapper result. Producer chỉ dùng object trả về, không raw input. |
| Earned/unlocked intro IDs | `getCampaignReplayIds(p: Readonly<CampaignProgress>): CampaignIntroId[]` từ `../core/campaign-intros`. | Helper validate rồi trả prefix intro IDs của các mission đã mở, gồm mission hiện tại, đã hoàn tất và replay earned. Không chỉ các intro đã có provided receipt; invalid progress trả `[]`. Producer truyền canonical output ở trên. |

Các chữ ký/shape trên đã đọc lại trực tiếp từ actual `contracts.ts`, `core/campaign-progress.ts` và `core/campaign-intros.ts` sau DATA-B1-01 CLOSED. Bốn source hashes thực tế khớp exact final do Root giao và báo cáo 08; ghi đầy đủ tại mục 8. Validator lấy own data fields, identity arrays theo numeric own data vào detached copy; success tạo canonical whitelist với object/arrays mới, failure `null`, không `.ok`/`.status`. Producer chỉ dùng canonical output, vẫn không import campaign-save hoặc dùng parse/restore làm đường quyền đọc. Không mở rộng claim sang Proxy traps hoặc physical provenance ngoài precondition của trusted caller.

Binding cho PRE A02/B01 hiện đã đủ exact API/hashes của CAM-03B recheck ở mục 8; không còn dùng snapshot v2 trước fix làm authority. Đây chưa phải quyền ghi source hoặc PASS API/producer. Root vẫn kiểm guard trước PRE/dispatch; sau `02` append ba shared types phải nhận handoff/type/hash contracts mới trước `01` consumer writes. Nếu một dependency liên quan đổi tiếp, đọc/rebind/review đúng delta; không coi audio thay đổi đúng dispatch là drift của bốn dependency này.

### 5.2. Thuật toán đề xuất ở mức hành vi

1. Kiểm runtime ID là một intro đã biết theo tuple/guard CAM-03A cuối. Sai type/ID lạ trả `null`; không đọc dictionary tương lai trước guard.
2. Gọi canonical validator thật với progress đầu vào, xử lý chính xác failure shape đã chốt ở handoff. Không hợp lệ trả `null`. Chỉ dùng progress CANONICAL mà validator trả cho mọi bước sau, không tiếp tục dùng raw object do caller đưa.
3. Hỏi helper CAM-03A thật về intro được phép đọc/replay từ canonical progress. Nếu requested ID chưa thuộc phần đã mở, trả `null`. Không tự tính quyền bằng checkpoint string, clue count, providedIntros hoặc index prefix trong producer.
4. Với known/unlocked ID, đọc đúng một board private rồi trả object mới chỉ có `introId` và `cues`. Mỗi lần gọi tạo cues array mới; mỗi cue có object mới với đúng bốn field. Strings là primitive giữ exact bytes; không trả reference dictionary, source cue hoặc cache output.
5. Không sửa/freeze progress của caller; không gọi reducer, mark-intro-provided, save/restore, autoplay candidate, pause hoặc capability/start API. Truy vấn văn bản không bằng quyền phát cutscene hoặc receipt đã xem. Bản sao trả về không có một reference object/array nào trỏ vào progress.

Nếu helper quyền đọc đã có validation bên trong, producer vẫn cần canonical output từ bước 2 để không truyền raw input. Không copy implementation validation/unlock của core vào content. Quan sát hiện tại cho thấy content → pure core helpers → contracts không tạo vòng về content; Root phải kiểm lại graph/consumers sau API cuối.

## 6. Hành vi public cần đạt

- ID lạ, progress không hợp lệ hoặc intro tương lai: `null`, không placeholder và không câu giải thích chứa copy tương lai.
- Board hiện tại/đã hoàn tất/replay earned: trả board đúng nếu helper cuối cho quyền. Không buộc đã có receipt/providedIntros mới được đọc; cần chuẩn bị subtitle trước lần trình bày đầu hoặc xem lại sau skip. Không dùng autoplay suppression để xóa quyền đọc một phần đã kiếm.
- Board im lặng được mở: object hợp lệ với `cues: []`, khác `null` của board bị khóa.
- Lượt đọc không thay completedMissions, clue, tutorial, resolved, world facts, checkpoint, receipts hoặc suppression. Không cấp tutorial credit ở CS2, không kết thúc/khởi động hunt, không đánh giá readiness tên và không làm player qua exit.
- Sau completed campaign vẫn đọc lại phần earned; không bật phim, khôi phục tiếng đếm hoặc chuyển phase. Data API không quyết định active UI focus, renderer availability hay camera/beam readiness.

## 7. Test matrix đề xuất — CHƯA chạy/CHƯA tạo test

### 7.1. Tiến trình n = 0…8

`n` là số mission hoàn tất trong một prefix canonical. Bảng là kỳ vọng thiết kế phải được Root đối chiếu với handoff CAM-03A cuối, không là công thức implementation quyền đọc của producer.

| n | Mission hiện tại theo thiết kế | Board được đọc | Tương lai phải null |
| --- | --- | --- | --- |
| 0 | Màn 1 | `cs1` | `cs2`…`cs8` |
| 1 | Màn 2 | `cs1`…`cs2` | `cs3`…`cs8` |
| 2 | Màn 3 | `cs1`…`cs3` | `cs4`…`cs8` |
| 3 | Màn 4 | `cs1`…`cs4` | `cs5`…`cs8` |
| 4 | Màn 5 | `cs1`…`cs5` | `cs6`…`cs8` |
| 5 | Màn 6 | `cs1`…`cs6` | `cs7`…`cs8` |
| 6 | Màn 7 | `cs1`…`cs7` | `cs8` |
| 7 | Màn 8, resolved | `cs1`…`cs8` | Không board nào ngoài tập known IDs. |
| 8 | Campaign hoàn tất | `cs1`…`cs8` cho replay earned | ID ngoài tập known vẫn null. |

Test đủ chín prefix × tám known IDs, fixture phải canonical thật với API cuối; không bẻ validator cho fixture tự dựng. Expected bảng/bytes độc lập, không lấy cùng helper quyền đọc làm expected rồi so lại chính nó.

Các biến thể quan trọng: có/không họa đồ; giấy của mission hiện tại đã nhận nhưng chưa hoàn tất boundary (ví dụ đủ ba giấy ở n=4 vẫn chưa có CS6); receipt none/subset/all hợp lệ; suppression sau restore không đổi earned read access; early terrain/world fact không tự mở future intro; n=6 chưa resolved không được CS8, n=7/8 vẫn giữ quyền earned.

### 7.2. Dữ liệu, invalid input và không alias

| Nhóm | Kỳ vọng test sau khi được phép viết |
| --- | --- |
| Exact literals | Tám cue IDs không trùng; `cs1` đúng thứ tự opening A, opening B, legacy C (`cs-text-01-a`); `cs6` A/B/C giữ nguyên. Speaker và từng voiceText/subtitleText bằng literal fixtures độc lập như mục 4; mọi chuỗi NFC, không thay ba chấm bằng ellipsis. Chỉ xuất hiện đúng một câu hỏi C trong board, không thêm board CS1 cũ hoặc hai phim. |
| Source tags | CS6-a/b đúng `adult-memory`; cả ba cues CS1 cùng CS4/6-c/8 đúng `an-thought`. Voice không chứa nhãn; subtitle chứa exact nhãn đã duyệt. |
| Silent | Đúng bốn board CS2/3/5/7 có array rỗng, không text im lặng/không VO/placeholder. |
| Shape/export | Board chỉ `introId,cues`; cue chỉ `id,speaker,voiceText,subtitleText`; module chỉ runtime export `getUnlockedCutsceneText`. Không title/full book, duration/timestamp/asset/correct-answer/receipt field. |
| Unknown ID | Chuỗi rỗng, sai hoa/thường, ID ngoài tám intro, null/undefined/số/object/array trả null. Không chuẩn hóa ID gần giống thành ID thật. |
| Invalid progress | Thiếu field, type sai, prefix gap/duplicate/out-of-order, checkpoint/clue/tutorial/resolved mâu thuẫn, receipt/suppression ngoài miền theo validator cuối đều null; không lấy raw object dựng board. |
| Canonical use | Hợp lệ nhưng cần canonicalize thứ tự các tập được phép theo contract cuối vẫn đọc đúng; không trả/chia sẻ object canonical hoặc raw input ra ngoài. Chỉ canonical output đi vào earned helper; malformed/hostile arrays theo validator được CAM-03B recheck phải bị chặn trước lookup, không bypass bằng raw progress. Không tự viết validator thứ hai hoặc nới canonical validation để test xanh. |
| Input unchanged | Fixture progress và arrays có thể được deep-freeze trong test; truy vấn mọi kết quả không sửa input, save hoặc receipt. Không phụ thuộc thứ tự gọi. |
| Return isolation | Hai lần gọi cùng ID trả board khác reference, cues array khác và cue objects khác, gồm cả ba cues CS1. Mutate/push/splice/reorder/đổi chữ kết quả qua JS/type assertion không đổi dictionary, output đã trả khác hoặc lần gọi sau. Không alias progress/canonical/helper result; không dùng runtime freeze làm thay nghĩa vụ fresh copies. |
| Empty-array isolation | Mỗi lần đọc silent board cũng có array mới; mutate array của CS2 không tạo cue cho CS2 lần sau hoặc CS3/5/7. |
| Spoiler guard | CS7 rỗng, không tên đúng/full name/lời giải ở bất kỳ cue; CS8 không lời đáp cuối hoặc dòng ending; tương lai không có payload dù progress biết thêm một clue nhưng mission chưa mở. |
| NAR-02B unchanged | `content/narrative.ts` và `.test.ts` giữ hashes gốc; không sửa existing copy/tests để đạt producer. Full-project checks sau source work theo lệnh Root, không chạy ở proposal này. |

Những test về mutation output kiểm bằng thay đổi qua đối tượng trả về rồi truy vấn lại; không truy cập dictionary private hoặc export thêm test hook. Không viết UI/e2e/audio/render test trong phạm vi producer data.



CURRENT SOURCE src/ma-giau-lac/contracts.ts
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


CURRENT SOURCE src/ma-giau-lac/core/campaign-progress.ts
```ts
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

function ownDataFields(value: unknown, keys: readonly string[]): Record<string, unknown> | null {
  try {
    if (!record(value)) return null;
    const fields: Record<string, unknown> = {};
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, 'value')) return null;
      fields[key] = descriptor.value;
    }
    return fields;
  } catch { return null; }
}

function memberValues<T extends string>(value: unknown, allowed: readonly T[]): T[] | null {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return null;
    const length = Object.getOwnPropertyDescriptor(value, 'length');
    if (!length || !Object.hasOwn(length, 'value') || !Number.isInteger(length.value)
      || length.value < 0 || length.value > allowed.length) return null;
    const values: T[] = [];
    for (let index = 0; index < length.value; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, 'value')) return null;
      const id: unknown = descriptor.value;
      if (typeof id !== 'string' || !allowed.includes(id as T) || values.includes(id as T)) return null;
      values.push(id as T);
    }
    return values;
  } catch { return null; }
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
  const fields = ownDataFields(value, PROGRESS_KEYS);
  if (!fields) return null;
  const completed = memberValues(fields.completedMissions, CAMPAIGN_MISSION_ORDER);
  if (!completed || !completed.every((id, index) => id === CAMPAIGN_MISSION_ORDER[index])) return null;
  const n = completed.length;
  const clues = memberValues(fields.clues, ['paper-map', ...STORY_CLUE_IDS]);
  if (!clues) return null;
  const c = clues.filter(id => id !== 'paper-map').length;
  if (c < CLUE_RANGES[n][0] || c > CLUE_RANGES[n][1]
    || !STORY_CLUE_IDS.slice(0, c).every(id => clues.includes(id))) return null;
  const checkpoint = n === 1 && c === 1 ? 'well-paper' : CHECKPOINTS[n];
  if (fields.checkpoint !== checkpoint || typeof fields.tutorialProvided !== 'boolean'
    || (n === 0 && fields.tutorialProvided) || (n >= 2 && !fields.tutorialProvided)
    || fields.resolved !== (n >= 7)) return null;
  const facts = memberValues(fields.worldFacts, CAMPAIGN_WORLD_FACT_IDS);
  const provided = memberValues(fields.providedIntros, CAMPAIGN_INTRO_IDS.slice(0, Math.min(8, n + 1)));
  if (!facts || !provided || typeof fields.autoplaySuppressedThrough !== 'number'
    || !Number.isInteger(fields.autoplaySuppressedThrough) || fields.autoplaySuppressedThrough < 0
    || fields.autoplaySuppressedThrough > Math.min(8, n + 1)) return null;
  return {
    completedMissions: CAMPAIGN_MISSION_ORDER.slice(0, n),
    clues: [...(clues.includes('paper-map') ? ['paper-map' as const] : []), ...STORY_CLUE_IDS.slice(0, c)],
    checkpoint, tutorialProvided: fields.tutorialProvided, resolved: fields.resolved,
    worldFacts: CAMPAIGN_WORLD_FACT_IDS.filter(id => facts.includes(id)),
    providedIntros: CAMPAIGN_INTRO_IDS.filter(id => provided.includes(id)),
    autoplaySuppressedThrough: fields.autoplaySuppressedThrough,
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
  const fields = ownDataFields(capabilities, [
    'schema', 'revision', 'missions', 'checkpoints', 'boundaries', 'worldFacts',
    'tutorialOpportunity', 'shrineNameTransaction', 'resolvedExitState', 'realPlayerExitTrigger',
  ]);
  if (!requirements || !fields || fields.schema !== 'campaign-1'
    || typeof fields.revision !== 'string' || fields.revision.trim().length === 0) return false;
  const missions = memberValues(fields.missions, CAMPAIGN_MISSION_ORDER);
  const checkpoints = memberValues(fields.checkpoints, CAMPAIGN_CHECKPOINT_IDS);
  const boundaries = memberValues(fields.boundaries, CAMPAIGN_BOUNDARY_IDS);
  const facts = memberValues(fields.worldFacts, CAMPAIGN_WORLD_FACT_IDS);
  if (!missions || !checkpoints || !boundaries || !facts) return false;
  for (const key of ['tutorialOpportunity', 'shrineNameTransaction', 'resolvedExitState', 'realPlayerExitTrigger'] as const) {
    if (typeof fields[key] !== 'boolean' || (requirements[key] && !fields[key])) return false;
  }
  return requirements.missions.every(id => missions.includes(id))
    && checkpoints.includes(requirements.checkpoint)
    && requirements.boundaries.every(id => boundaries.includes(id))
    && requirements.worldFacts.every(id => facts.includes(id));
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
  const observed = ownDataFields(observation, ['phase', 'gameplayInputAvailable', 'hunt', 'playerBoundaries']);
  const boundaries = observed ? memberValues(observed.playerBoundaries, CAMPAIGN_BOUNDARY_IDS) : null;
  if (!observed || !boundaries || observed.phase !== 'playing' || observed.gameplayInputAvailable !== true
    || (observed.hunt !== 'inactive' && observed.hunt !== 'active' && observed.hunt !== 'unknown')) return result(p, 'unavailable');
  const currentObservation: CampaignObservation = {
    phase: 'playing', gameplayInputAvailable: true, hunt: observed.hunt, playerBoundaries: boundaries,
  };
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
      const next = nextBoundaryStep(draft, event, currentObservation, n);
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

```


CURRENT SOURCE src/ma-giau-lac/core/campaign-intros.ts
```ts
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

```
