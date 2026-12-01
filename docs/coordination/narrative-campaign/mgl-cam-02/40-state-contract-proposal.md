# CAM02-STATE-CONTRACT — PRE40, hợp đồng và save normalization nhỏ

## Phần chính xác và preconditions

Agent02 chỉ triển khai bốn files dưới đây; không main/gameplay handler/world/graph/UI/content/E2E. Đây là bước hợp đồng trước cơ chế thật, KHÔNG coi flag/schema là bridge/doors đã hoạt động. Tất cả phần wiring/geometry/caption/graph/trigger/checkpoint sẽ có PRE riêng. User đã ủy quyền tiếp tục tự động sau PASS; không hỏi xác nhận chung.

Worktree `C:/Users/phamt/.codex/worktrees/b306/game`; MAIN STOPWRITE. Baseline chính xác:
`docs/coordination/narrative-campaign/mgl-cam-02/34-freeze8-before-manifest.json`
SHA256:
```text
b0321c35588251341e88e68701462f48eb8729940f0c7fd969fc23c17da52572
```
Manifest71files:49source(47TS+2nonTS),10e2e,12root; files[].path/sha256 làauthority. Mọi source/tests/config hiệnSTOPWRITE. Agent07 PRE38 còn có thể đang đo/chốtreport,01chỉviếtcandidateprosedocs sau39PASS,09textreview. Claude40PASS KHÔNG mởwrite ngay:00phải nhận07FINALSTOPWRITE/reportSHA/đóngmọinguồnjobsđọcreadonlycóguardfreeze8, kiểm fresh71hash/pathsetmatch rồi tạo exclusive40-before-* snapshots và ghiLEDGERtrướcgiao02. Nếu drift bấtngờ thìdừngkhôngrevert. Khôngbịa hashfuture.

## Exact contract decisions

1. contracts.ts: append duy nhất DoorId `pond-house-rear` vào CUỐI DOOR_IDS,giữbốnIDcũ vàorder. Đây làcửahậuTHỨBAcủalevel05,campaignspec:119yêucầuE;khôngđổi ýnghĩapond-house-room/khônggánexistingIDchoreardoor. Chưađặtruntime/graphedge hoặc tuyênbốcollision.
2. RunState thêm một primitive bắtbuộc `bridgeReleased: boolean`. Nghĩa duy nhất:chốt được nhả bằng gameplaymanualE sau khi wiringriêng, khôngcấpmilestone/clue/cutscene/missionreceipt. Không suy từseenCutscenes/completed/checkpoint/position. Freshnewgamefalse; clone/save/loadpreservebool;Retry GIỮ giátrị này nhưprogressđườngđãkiếm. Không thêmbridgebit thứhai/timer/newkey/saveversion.
3. Core/state: keyduynhấtma-giau-lac-save-v1,productma-giau-lac,version1 GIỮ. Freshdoors tựcórearopenfalse;Retryvẫnresetmọidoorfalse nhưpolicyhiệncó (giờ5door),giữbridgeReleasedvàprogress/checkpoint/seen,khôngđổispawnởpartnày.
4. CanonicalRunState luônboolvàđủ5doors;typeguardisRunStatephảivalidatetypebridgeReleasedboolvàallDOOR_IDS. Đểkhôngtừchốisavev1cùngsảnphẩmđangcó, parse phải KIỂM product/version trước,sauđóexplicitnormalize CHỈ hai thiếu sótlegacy:missingbridgeReleased→false;missingdoors['pond-house-rear']→{open:false}. Cácfieldhiệnhữuvẫnbắtbuộcđúng validationhiệncó. Missing/invalidmộttrong4doorcũkhôngđượctựfill. Fieldmớinếucó mànull/string/number/objectwrongtypephảireject,khôngtruthycoerce. KhôngsuylegacyreleasedtừseenCS6;seenCS6+bridgefalsehợplệvànarrativebranchfuturephảixửlý.
5. Normalization khôngmutate objectnguồn/khôngnới discriminator/khôngacceptforeign/newerversion. Sau normalize mới strict isRunState kiểm canonical, rồiclone. Tránh typeguard tuyênbốRunState trongkhi bridgefieldcònmissing. Preserveexistingprogress/clue/checkpoint/phase/ghost/seen validatorsvàstoragefailurebehavior. Optionallegacyseen migration hiệncó giữ. BridgeoptionalKHÔNGđượcđưavào canonicaltype.

## Chỉ bốn file được ghi và thứ tự

- `src/ma-giau-lac/contracts.ts`, baseline SHA256 `f191639278ad4f064a4e9a7d63a31a75023774a97141b6fd1b1fd54aee3aebd7`.
- `src/ma-giau-lac/core/state.ts`, baseline SHA256 `89240db09ef394663dc63da342bf2c5da9ec75a5b8910c7474a52d956f2b2b1e`.
- `src/ma-giau-lac/core/state.test.ts`, baseline SHA256 `c60deb9c0c47042d09114815d495e70639635a2c84b52fea593d3bcdc4b1700f`.
- `src/ma-giau-lac/core/ghost.test.ts`, baseline SHA256 `4292c25dd0eff7f027f4e427db6d5e0fab6d4e803e84eb233d90f2c0099d1ab7`.

Consumer grep expanded toànsrc/tests bên dưới làfreshRGExit0; specificghost.test.ts fixturedoorStatesphảithêmrear choRecord<DoorId,...>. TấtcảconsumerkhácđọcRunStatequafactory/typehoặcPartialmap nên dựkiếnkhôngcầnwrite. Nếu fulltypecheckpháthiệnconsumerngoàibốnpaths thìDỪNGbáofindingđể00PREamend/đúngowner;khôngtựmởscope. ChưađổicontractUIcaptioncontext/APIbridge updater/DOORInput/graphgating/hunt/safe-window/CS6trigger. Không01/03/04/05parallelcontractconsumerswrite;02làwriterduynhấtbốnfiles.

## TDD và acceptance của part hợp đồng

REDtrênoldsourcenativeVitest phải fail assertions undefinedflag/missingnewrear/legacynormalizationđúngnhưthiếusource,khônglấycúpháplỗi/skipped làRED. Sauđóimplement→GREEN. Tests trongstate.test.ts/ghostfixturecover:
- Freshbridgefalse/5doorsrearfalse/newrunkhôngleakflagđãtruecủaruncũ.
- Canonicaltrue/false vàrearopentrue/falseroundtripđộc lập;clone/makeSavegiữprimitivesvàdeep-ownednestedstate,khôngmutation/aliasregression.
- Legacyv1sameproductthiếumột/hai fieldmới defaultfalsechỉcáimới;seenCS6retainedkhônginferreleased;oldseenmissingpolicygiữ.
- Rejectprovidedbadnewfieldtypes;rejectmissing/malformedold4doors;foreignproduct/versionkeybehaviorvàexistingstrictprogressvalidationkhôngnới.
- Retrytrue/false giữbridgeReleased,reset5doorsfalse,giữclues/checkpoint/seen,khôngmutationpriorstate.
- Collectpondclue/markCutsceneSeen khôngtựđặtbridgeReleased=true. Test actualexistingfunctions,khôngmôphỏngnhánhhelpermới.
Khôngthêmmanualreleasefunction/thaymainởpartnày;testpersistencekhôngđượcgọilàproofE.

Freshfull `npm run typecheck`, `npm test`, `node src/ma-giau-lac/ui/check-ui.mjs`, `npm run build`, `git diff --check` đềuExit0mớitrênsourcemới;reportactualcounts/time/REDfailure/GREEN. Existing325làbaselineđãxong,khôngassumecountnewhoặcreruntrướcsourcechange. Existingresource/disposaltestsphảithựcruntrongfullsuite. Khôngbrowser/geometry/cameraCgrid hoặc lặp48/36/QA33,khôngảnhCLaude. Contractkhôngđổihìnhhiểnthị,nênactualgameplaysẽnghiệmthuởfuturewiring/worldparts,chưathaybằngảnhcũ.

Trướcmỗiviếttargetreadlạiactualfile/LEASES;root40beforecopyauthority,comparegitdiffsaunhiềusửađềphòngngoàighiđè. Finalguard71/49actualpathsets,nogoatsource/tests/configpathsadd/missing,only4allowedhashchanges.02FINALSTOPWRITEvàhandofftoolhistory/commandsExits/hashes/risks. Rootexactdelta/peerreadonlyreview,bảotoànoldartifacts/main;exclusivepost-contractsnapshot71actualhashesđọc/rehashSAUownerSTOPWRITE,khôngfakehashfuture. Mọi sourceSTOPWRITEtrướcpartkếtiếp;SELFQA33vẫnreferencefreeze8nênKHÔNGchạybrowsertrênsourcemớiđếnkhiobserver/PRE/freeze/GOriêng.

Không claimbridge/ponddoors/CS6state/camerareadability/wholeGate/releaseđãxong;F1–F4audit37vẫnmởđếnwiring/tests/actualQA/spatial/08. Khôngcommit/merge/mainwrite/release.

## Consumer inventory thực đọc

Adaptive consumer inventory: mở rộng lần grep RunState trước bằng DoorId/SaveData/WorldContext; đọc-only, Exit0.
Command: ['rg', '-n', '\\b(RunState|SaveData|DoorId|WorldContext)\\b|pond-house-(front|room)|DOOR_IDS', 'src/ma-giau-lac', 'tests/e2e/ma-giau-lac', '--glob', '*.ts']

src/ma-giau-lac\main.ts:6:import { DOOR_IDS, type CutsceneId, type DoorId, type GameAudio, type GameSettings, type GameUI, type HidingGraph, type InteractionAction, type InteractionTarget, type RunState, type StoryClueId, type UISnapshot } from './contracts';
src/ma-giau-lac\main.ts:38:function objectiveText(state: RunState): string {
src/ma-giau-lac\main.ts:64:function isDoorId(id: string): id is DoorId {
src/ma-giau-lac\main.ts:65:  return (DOOR_IDS as readonly string[]).includes(id);
src/ma-giau-lac\main.ts:83:function selectHuntConfig(runState: RunState, wellEncounterResolved: boolean): HuntConfig | null {
src/ma-giau-lac\main.ts:272:  let state: RunState = createRunState();
src/ma-giau-lac\main.ts:276:  let peekingDoorId: DoorId | null = null;
src/ma-giau-lac\main.ts:398:  const begin = (nextState: RunState, origin: 'new' | 'continue' | 'retry') => {
src/ma-giau-lac\world\index.ts:2:import type { DoorId, GameWorld, InteractionTarget, WorldContext } from '../contracts';
src/ma-giau-lac\world\index.ts:55:  const doorRuntimes: Partial<Record<DoorId, DoorRuntime>> = {};
src/ma-giau-lac\world\index.ts:56:  const doorTargets: Partial<Record<DoorId, InteractionTarget>> = {};
src/ma-giau-lac\world\index.ts:583:  const addDoorTarget = (id: DoorId, label: string, object: THREE.Object3D, position: THREE.Vector3, reach: number) => {
src/ma-giau-lac\world\index.ts:1561:  function update(_dt: number, context?: WorldContext) {
src/ma-giau-lac\contracts.ts:38:export const DOOR_IDS = ['village-gate', 'house-front', 'pond-house-front', 'pond-house-room'] as const;
src/ma-giau-lac\contracts.ts:39:export type DoorId = typeof DOOR_IDS[number];
src/ma-giau-lac\contracts.ts:56:  doorId?: DoorId;
src/ma-giau-lac\contracts.ts:78:export interface RunState {
src/ma-giau-lac\contracts.ts:83:  doors: Record<DoorId, DoorState>;
src/ma-giau-lac\contracts.ts:90:export interface SaveData {
src/ma-giau-lac\contracts.ts:93:  state: RunState;
src/ma-giau-lac\contracts.ts:114:export interface WorldContext {
src/ma-giau-lac\contracts.ts:115:  state: Readonly<RunState>;
src/ma-giau-lac\contracts.ts:117:  peekingDoorId?: DoorId | null;
src/ma-giau-lac\contracts.ts:175:  update(dt: number, context: WorldContext): void;
src/ma-giau-lac\contracts.ts:193:  state: Readonly<RunState>;
src/ma-giau-lac\core\door-input.test.ts:3:import type { DoorId, GamePhase, InteractionTarget } from '../contracts';
src/ma-giau-lac\core\door-input.test.ts:9:function fixture(id: DoorId = 'house-front') {
src/ma-giau-lac\core\door-input.test.ts:34:      expect(resolvePeekTarget({ ...f.intent, id: 'map-note' as DoorId }, f.context)).toBeUndefined();
src/ma-giau-lac\core\cutscenes.ts:1:import { CUTSCENE_IDS, type CutsceneId, type PlayerSpawn, type RunState } from '../contracts';
src/ma-giau-lac\core\cutscenes.ts:27:  state: Readonly<RunState>;
src/ma-giau-lac\core\cutscenes.ts:34:export function getSeenCutscenes(state: Readonly<RunState>): readonly CutsceneId[] {
src/ma-giau-lac\core\cutscenes.ts:38:function hasSeen(state: Readonly<RunState>, id: CutsceneId): boolean {
src/ma-giau-lac\core\cutscenes.ts:42:function pondHuntHasEnded(state: Readonly<RunState>): boolean {
src/ma-giau-lac\core\cutscenes.ts:46:function narrativeGateOpen(id: CutsceneId, state: Readonly<RunState>): boolean {
src/ma-giau-lac\core\cutscenes.ts:93:export function markCutsceneSeen(state: RunState, id: CutsceneId): RunState {
src/ma-giau-lac\core\cutscenes.ts:100:export function canReplayCutscene(state: Readonly<RunState>, id: CutsceneId): boolean {
src/ma-giau-lac\core\cutscenes.ts:107:  state: RunState;
src/ma-giau-lac\core\cutscenes.ts:110:export function claimCutsceneSeen(state: RunState, id: CutsceneId, persist: (next: RunState) => boolean): CutsceneClaimResult {
src/ma-giau-lac\core\cutscenes.ts:127:    claim(state: RunState, persist: (next: RunState) => boolean): CutsceneClaimResult | null {
src/ma-giau-lac\core\cutscenes.test.ts:2:import { CUTSCENE_IDS, type CutsceneId, type PlayerSpawn, type RunState } from '../contracts';
src/ma-giau-lac\core\cutscenes.test.ts:310:    const writes: RunState[] = [];
src/ma-giau-lac\core\cutscenes.test.ts:404:    let persisted: RunState | undefined;
src/ma-giau-lac\core\door-input.ts:2:import { DOOR_IDS, type DoorId, type InteractionTarget, type RunState } from '../contracts';
src/ma-giau-lac\core\door-input.ts:5:  readonly id: DoorId;
src/ma-giau-lac\core\door-input.ts:11:  readonly state: Readonly<RunState>;
src/ma-giau-lac\core\door-input.ts:29:  if (!DOOR_IDS.includes(intent.id)) return undefined;
src/ma-giau-lac\core\ghost-graphs.ts:46:      { to: 'pond-house-main-room', distance: 2.0, doorId: 'pond-house-front' },
src/ma-giau-lac\core\ghost-graphs.ts:49:      { to: 'pond-house-porch', distance: 2.0, doorId: 'pond-house-front' },
src/ma-giau-lac\core\ghost-graphs.ts:50:      { to: 'pond-house-inner-room', distance: 1.8, doorId: 'pond-house-room' },
src/ma-giau-lac\core\ghost-graphs.ts:53:      { to: 'pond-house-main-room', distance: 1.8, doorId: 'pond-house-room' },
src/ma-giau-lac\core\state.ts:3:  DOOR_IDS,
src/ma-giau-lac\core\state.ts:8:  type DoorId,
src/ma-giau-lac\core\state.ts:14:  type RunState,
src/ma-giau-lac\core\state.ts:15:  type SaveData,
src/ma-giau-lac\core\state.ts:24:function freshDoors(): Record<DoorId, DoorState> {
src/ma-giau-lac\core\state.ts:25:  return DOOR_IDS.reduce((doors, id) => {
src/ma-giau-lac\core\state.ts:28:  }, {} as Record<DoorId, DoorState>);
src/ma-giau-lac\core\state.ts:31:export function createRunState(): RunState {
src/ma-giau-lac\core\state.ts:55:export function cloneRunState(state: RunState): RunState {
src/ma-giau-lac\core\state.ts:60:    doors: DOOR_IDS.reduce((doors, id) => {
src/ma-giau-lac\core\state.ts:63:    }, {} as Record<DoorId, DoorState>),
src/ma-giau-lac\core\state.ts:69:export function makeRunSave(state: RunState): SaveData {
src/ma-giau-lac\core\state.ts:97:function isRunState(value: unknown): value is RunState {
src/ma-giau-lac\core\state.ts:112:  if (!isRecord(doors) || !DOOR_IDS.every(id => isDoorState(doors[id]))) return false;
src/ma-giau-lac\core\state.ts:123:export function parseRunSave(text: string): SaveData | null {
src/ma-giau-lac\core\state.ts:133:export function loadRunSave(): SaveData | null {
src/ma-giau-lac\core\state.ts:142:export function storeRunSave(state: RunState): boolean {
src/ma-giau-lac\core\state.ts:151:export function retryFromCheckpoint(state: RunState): RunState {
src/ma-giau-lac\core\state.test.ts:2:import { DOOR_IDS, LANDMARK_CLUES, LANDMARK_ORDER, STORY_CLUE_IDS, type RunClueId } from '../contracts';
src/ma-giau-lac\core\state.test.ts:87:    for (const id of DOOR_IDS) state.doors[id].open = true;
src/ma-giau-lac\core\state.test.ts:98:    for (const id of DOOR_IDS) expect(retry.doors[id].open).toBe(false);
src/ma-giau-lac\core\state.test.ts:101:    for (const id of DOOR_IDS) expect(state.doors[id].open).toBe(true);
src/ma-giau-lac\core\state.test.ts:215:    for (const id of DOOR_IDS) save.state.doors[id].open = true;
src/ma-giau-lac\core\state.test.ts:229:      for (const id of DOOR_IDS) state.doors[id].open = true;
src/ma-giau-lac\core\state.test.ts:234:      for (const id of DOOR_IDS) Object.freeze(state.doors[id]);
src/ma-giau-lac\core\state.test.ts:243:        doors: DOOR_IDS.reduce((doors, id) => ({ ...doors, [id]: { open: false } }), {}),
src/ma-giau-lac\core\state.test.ts:251:      for (const id of DOOR_IDS) expect(retry.doors[id]).not.toBe(state.doors[id]);
src/ma-giau-lac\core\progression.ts:1:import { LANDMARK_CLUES, LANDMARK_ORDER, type RunState, type StoryClueId } from '../contracts';
src/ma-giau-lac\core\progression.ts:6:  state: RunState;
src/ma-giau-lac\core\progression.ts:10:export function collectStoryClue(state: RunState, id: StoryClueId): StoryClueResult {
src/ma-giau-lac\core\progression.test.ts:2:import { LANDMARK_ORDER, STORY_CLUE_IDS, type RunState, type StoryClueId } from '../contracts';
src/ma-giau-lac\core\progression.test.ts:6:function freezeState(state: RunState): RunState {
src/ma-giau-lac\core\progression.test.ts:16:function expectIndependent(next: RunState, previous: RunState): void {
src/ma-giau-lac\core\ghost.ts:1:import type { DoorState, DoorId, GhostPhase, GhostSamplePointId, HidingGraph, HidingNode } from '../contracts';
src/ma-giau-lac\core\ghost.ts:29:  doors: Readonly<Record<DoorId, DoorState>>;
src/ma-giau-lac\core\ghost.ts:56:function edgeBlocked(doorId: DoorId | undefined, doors: Readonly<Record<DoorId, DoorState>>): boolean {
src/ma-giau-lac\core\ghost.ts:64:  doors: Readonly<Record<DoorId, DoorState>>,
src/ma-giau-lac\core\ghost.ts:100:  doors: Readonly<Record<DoorId, DoorState>>,
src/ma-giau-lac\core\ghost.test.ts:2:import type { DoorState, DoorId, HidingGraph } from '../contracts';
src/ma-giau-lac\core\ghost.test.ts:15:function allDoors(open: boolean): Record<DoorId, DoorState> {
src/ma-giau-lac\core\ghost.test.ts:19:    'pond-house-front': { open },
src/ma-giau-lac\core\ghost.test.ts:20:    'pond-house-room': { open },
src/ma-giau-lac\core\ghost.test.ts:117:        { id: 'a', landmark: 'pond', position: [0, 0, 0], edges: [{ to: 'b', distance: 1, doorId: 'pond-house-front' }] },
src/ma-giau-lac\core\ghost.test.ts:118:        { id: 'b', landmark: 'pond', position: [0, 0, -1], edges: [{ to: 'a', distance: 1, doorId: 'pond-house-front' }] },
