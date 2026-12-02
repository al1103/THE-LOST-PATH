# MGL-CAM-03A v2 — Nền hợp đồng, tiến trình thuần và save chiến dịch

- Lead `02`: `01a225c9-2ec1-7b02-8b4a-2ddd750903a4`; ngày 2026-11-30.
- Trạng thái: `READY_FOR_ROOT_FIDELITY_AND_PRE`; **CHƯA Claude PRE, CHƯA implementation hoặc quyền activation, KHÔNG phải Gate PASS**. STOP sau bàn giao v2/hash/guard cho Root `09` fidelity và Claude PRE.
- Nguồn duy nhất: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Không ghi source/docs/tests/config/release ở bất kỳ repo nào; lần này chỉ tạo tệp proposal v2 này trong `/tmp`.
- Giữ v1 byte-exact SHA256 `72b0f59286379affacbf72346727b483773fdf810dc3a94a9c433dddf4d58cf7`. Audit đầu vào `/tmp/mgl-cam03a-readonly-audit.md`, SHA256 `7035e0e1ca2d8c35656032314c0a7f4b82da95d0c435027bffac514d13037a99`.
- Đã đọc lại source/authority: Root đã limited thaw chỉ QA05 để sửa đúng hai spec và thêm `native-door-aim.ts`, sau đó authority mới hiện `SOURCE_FREEZE_4_ISOLATED_RUNTIME`. Runtime/core vẫn STOPWRITE và không đổi so với v1. README thêm link cutscene là delta Root có authority; delta QA không phải external-writer conflict. Gate 2/P1 torch vẫn mở.
- Đầu vào khóa: CAM-01 `91d6ac9c2ff3805f0f158e764bf940e1d65ba93279061c9a4e9f998b8c3a6c03`; CAM-02 `aea8127dfaad5bebebb29d8d0834685576ce9d2b6e7d51e35e79766de3df7cff`. CS6 v2 dùng ba cận cảnh A/B/C thay staging góc liên thông cũ, không đổi facts/mission.

## 1. Delta v1 → v2 đã được Root chốt để gửi PRE

1. **B1:** Mọi entry mới parse/direct-migrate kiểm raw object và `hasOwn(schema)` TRƯỚC parser legacy. Marker lạ/null/false/empty/sai kiểu không fallback; known marker + mixed legacy siblings hoặc legacy markerless + reserved campaign structures bị reject. Unknown nonreserved fields được whitelist-strip, không giữ references hoặc dùng làm quyền. Không sửa/harden `main.ts` hoặc `parseRunSave` hiện hành.
2. **B2:** Chọn phương án (a): `shrine-resolved` chỉ n6→n7, tuyệt đối không consume exit trong cùng observation/call. Re-evaluate sau commit và sau trả input mới xét body overlap. Freshness/provenance liên-call là precondition của trusted caller, không được claim pure API xác thực được object replay/camera. Chuyển các acceptance ấy sang PRE integration rõ ràng.
3. **B3:** Thêm `resolvedExitState` riêng với `realPlayerExitTrigger`. Một bảng/hàm requirements n0..8 dùng chung reducer/restore/save; kiểm state đầu, state ngay sau event và từng state đích cascade. **ATOMIC:** thiếu capability ở bất kỳ bước nào rollback toàn call về clone độc lập của input, không giữ giấy mới của event hoặc xuất partial save. Giấy đã owned trong input giữ nguyên. Không miễn capability cho completed restore.
4. Migration legacy well thêm `GamePhase='menu'` như playing/paused/dead; mọi `GamePhase='ending'` migration-blocked giữ bytes. `caught` là `GhostPhase`, không phải GamePhase và không suy resolved.
5. Mark API có mode auto/replay và eligibility/result rõ ràng: auto của phim đã provided không được phát lại; replay manual của phim đã mở có thể accepted dù receipt đã có. Suppression khác receipt, không giả đã xem.
6. Cập nhật bảng/API/tests/giới hạn và guard theo cùng các lựa chọn trên. Không nới phạm vi thành importer legacy advanced, input/camera/AI hoặc activation.

## 2. API thật hiện có và phạm vi nhỏ nhất

- `contracts.ts`: ba `LandmarkId`, năm checkpoint cũ, hai DoorId, RunState/SaveData legacy của đúng sản phẩm. Ba StoryClueId/ba NameChoiceId/LANDMARK_CLUES của NAR-02A giữ nguyên.
- `core/state.ts`: create/clone/make/parse/load/store/retry hiện hành. Parser legacy kiểm prefix landmark và exact story-clue set, nhưng KHÔNG đọc schema marker và KHÔNG loại mọi extra fields; clone có spread state/door/ghost. **Canonical campaign payload mới bị legacy reject vì thiếu shape RunState cũ; điều này không đúng với polyglot payload.** Guard v2 chỉ bảo vệ entry mới, chưa thay đổi default legacy Continue.
- `core/progression.ts`: `collectStoryClue` chỉ phase/repeat/order, thêm giấy+landmark+checkpoint ngay. Chưa có tutorial/boundary/hunt completion hoặc tám mission.
- `main.ts` không import progression/narrative; chỉ map và hai cửa. `begin` luôn reset `world.spawn`, torch/time rồi save; Continue dùng loader legacy. Không được đưa campaign save vào đường begin này.
- GameWorld chỉ scene/spawn/targets/colliders/occluders/update/dispose; chưa có resolver checkpoint/capability/boundary/cầu/actor graph cho tám màn. `core/ghost.ts`, `core/ending.ts`, campaign/reader/journal/cutscene runtime chưa có.
- GamePhase menu/playing/paused/dead/ending; UI dùng `panels[phase]`. Không thêm cinematic/reader phase vào shared enum ở 03A. Giữ `PeekIntent`/resolvePeekTarget, player slicing/reset/clear và luật cửa; không field nào ở đây thay physics.

**Gói additive 03A đề xuất:** thêm types/constants trong `contracts.ts`, ba module chưa được main import: `core/campaign-progress.ts`, `core/campaign-save.ts`, `core/campaign-intros.ts` và unit tests riêng dưới core. Chỉ triển khai sau PRE đúng v2, Root thaw/lease/Gate conditions. Root `00` cập nhật ARCHITECTURE theo lease trước consumers.

Không sửa RunState/SaveData/GamePhase/LandmarkId/CheckpointId/DoorId, state.ts/progression.ts cũ, main/world/UI/audio/flashlight/player/door/config, nội dung NAR-02B. Không feature flag, localStorage side effect hoặc activation. Adapter có thể dùng parser legacy sau raw guard; không sửa parser đó. Campaign về sau dùng một authority cho progress, không giữ hai bộ giấy/checkpoint cùng quyết định. WorldContext/UISnapshot thay đổi cần PRE integration riêng.

## 3. Contract candidates — chưa tồn tại trong source

```ts
const CAMPAIGN_MISSION_ORDER = [
  'mission-1-gate', 'mission-2-well', 'mission-3-yard', 'mission-4-rear-lane',
  'mission-5-pond-house', 'mission-6-jetty', 'mission-7-shrine', 'mission-8-exit',
] as const;
type CampaignMissionId = typeof CAMPAIGN_MISSION_ORDER[number];
type CampaignIntroId = 'cs1' | 'cs2' | 'cs3' | 'cs4' | 'cs5' | 'cs6' | 'cs7' | 'cs8';
type CampaignCheckpointId =
  | 'gate-start' | 'village-inner' | 'well-paper' | 'rear-lane'
  | 'pond-porch' | 'jetty' | 'shrine-bank' | 'shrine-resolved';
type CampaignBoundaryId =
  | 'village-inside' | 'yard-approach' | 'rear-lane-entry'
  | 'pond-porch-arrival' | 'jetty-entry' | 'shrine-bank-arrival' | 'exit-player-trigger';
type CampaignWorldFactId = 'pond-shortcut-open' | 'jetty-bridge-lowered';
interface CampaignProgress {
  completedMissions: CampaignMissionId[];
  clues: RunClueId[];
  checkpoint: CampaignCheckpointId;
  tutorialProvided: boolean;
  resolved: boolean;
  worldFacts: CampaignWorldFactId[];
  providedIntros: CampaignIntroId[];
  autoplaySuppressedThrough: number;
}
interface CampaignSaveData {
  product: 'ma-giau-lac';
  version: 1;
  schema: 'campaign-1';
  state: { progress: CampaignProgress; playTimeSeconds: number };
}
```

Mission hiện tại/unlocked derive từ completed prefix, không lưu activeIndex/unlockedCount trùng authority; prefix8 là hoàn tất, không M9. Mapping intro 1↔1 cố định. Landmark chỉ ba vị trí giấy, không nhồi tám mission. Clues vẫn paper-map tùy chọn + đúng ba story ID.

World facts chỉ giữ đường đã thực sự mở, không inventory/chìa khóa hoặc điều kiện buộc làm. Chưa gán geometry/door/tọa độ; 03/07 PRE riêng. `exit-open` không là fact độc lập: derive từ resolved, capability `resolvedExitState` chứng nhận khả năng apply/restore nó. Không serialize physical pose/camera/DOM/viewmodel/key/peek/timers/frustum/AI cache; không phát minh spawn hoặc DoorId mới.

## 4. Invariant tiến trình và điều kiện hoàn tất thật

`n=completedMissions.length`, `c=số story clue` không tính map. Giấy phải là exact set prefix well→yard→pond; array order không có nghĩa. Mỗi mutation đòi phase playing/input gameplay khả dụng, trusted observations và requirements §6. Các bundle prefix/checkpoint/clue/resolved phải được validate nguyên khối.

| n / nhiệm vụ mở | Giấy / checkpoint / flags hợp lệ | Điều kiện tiến trình |
| --- | --- | --- |
| 0 / M1 | c0; gate-start; tutorial=false; resolved=false | Body thật thỏa village-inside qua tuyến hợp lệ → n1/M2, CPvillage-inner. Không cần map/F/E checklist. |
| 1 / M2 | c0→CPvillage-inner, c1→CPwell-paper; tutorial false/true; resolved=false | Chỉ thu well. CPwell lưu giấy ngay nhưng chưa hoàn tất M2. Well+tutorialProvided+yard-approach → n2/M3, vẫn CPwell. |
| 2 / M3 | c1 hoặc2; CPwell-paper; tutorial=true; resolved=false | Chỉ thu yard. Yard+hunt inactive thật+rear-lane-entry → n3/M4, CPrear-lane. Không buộc săn phải xuất hiện. |
| 3 / M4 | c2; CPrear-lane; tutorial=true; resolved=false | Body thỏa pond-porch-arrival qua tuyến hợp lệ → n4/M5, CPpond-porch; không bắt Q/chốt/shortcut thừa. |
| 4 / M5 | c2 hoặc3; CPpond-porch; tutorial=true; resolved=false | Chỉ thu pond. Pond+hunt inactive thật+jetty-entry → n5/M6, CPjetty. |
| 5 / M6 | c3; CPjetty; tutorial=true; resolved=false | Body thỏa shrine-bank-arrival qua tuyến hợp lệ → n6/M7, CPshrine-bank. Không buộc cầu/nghe/chờ/xem/replay/camera. |
| 6 / M7 | c3; CPshrine-bank; tutorial=true; resolved=false | Commit shrine-resolved nội bộ từ giao dịch tên đúng/readiness đã PRE → **chỉ n7/M8**, resolved=true, CPshrine-resolved. Hard stop transaction, không xét exit cùng call. |
| 7 / M8 | c3; CPshrine-resolved; tutorial=true; resolved=true | Một call re-evaluate SAU commit+trả input, với sample body thật hợp lệ tại exit-player-trigger → n8/ending. |
| 8 / hoàn tất | c3; CPshrine-resolved; tutorial=true; resolved=true | Không mission mới, hunt hoặc auto intro. Restore completed UI vẫn kiểm đủ requirements n8. |

Reject prefix sai/trùng/lạ; giấy thiếu/thừa/future/duplicate; CP ngoài dòng; tutorial=true ở n0 hoặc false khi n≥2; resolved không đúng n7/8; time không hữu hạn/âm; world facts/intro IDs lạ/trùng; provided ngoài unlocked; suppression không integer0..unlocked≤8. Canonicalization không “sửa” inconsistent progress thành một state dễ nhận hơn.

**Tutorial/nonlethal:** tutorial receipt chỉ từ cơ hội gameplay vòng giếng hoặc fallback trước yard đã cung cấp chữ khi còn điều khiển cùng tình huống actor hợp lệ; không yêu cầu nhìn/làm đúng/chờ. CPwell, giấy, CS2 xem/skip/replay hoặc đứng yard sớm không cấp tutorial. Hai màn đầu nonlethal ở mọi biến thể. Lethal selector chỉ n2..6, tutorialProvided, !resolved; runtime còn phải có AI/cue/geometry sẵn sàng, không tự khởi săn. Sau resolved không săn trả đũa qua Continue/Retry/replay.

**Giấy và hidden future:** chỉ M2/M3/M5 được lần đầu nhận đúng giấy; owned đọc lại chỉ giấy đã kiếm. Snapshot không chứa toàn dictionary CLUES/chữ/name choices hoặc title phim tương lai. Map tùy chọn, chỉ lưu khi thực tương tác, không mở nhiệm vụ/tutor. Phase/input kiểm trước repeat như NAR-02A.

**Miếu:** cả ba tên dùng cùng readiness TRƯỚC so đáp án/lưu/tiêu thụ: đủ giấy/M7, actual interaction, không active hunt, hệ quả săn chuẩn commit được và còn đường lui/đóng/thử lại. Readiness cũng kiểm khả năng áp state đích resolved n7 theo §6 cho cả ba lựa chọn để không phân biệt đúng-sai do capability thiếu. Sai chỉ được nhận khi start hunt chuẩn hợp lệ; mở lại sau authority xác nhận thoát hoặc Retry, không suy từ mất tiếng/đóng cửa/nhìn một lần. Cụ thể giao dịch main/ending/AI cần PRE riêng; 03A không tạo safe token giả. shrine-resolved không đến từ phim, raw UI hoặc save bool được dispatch như event gameplay.

Bốn mẫu/frustum+12°; bị nhìn dừng≤2s rồi lùi≤0.8m/s; cảnh báo≥5m và≥3s, bắt≤1.1m khi khuất; cửa0°/18°/90° với E hủy Q, Q bị bỏ qua lúc mở: không bị thay bởi data fields này.

## 5. Event, boundary và transaction guard resolved→exit (B2)

```ts
type CampaignEvent =
  | { type: 'map-inspected' }
  | { type: 'collect-paper'; id: StoryClueId }
  | { type: 'tutorial-provided'; opportunity: 'well-approach' | 'yard-fallback' }
  | { type: 'route-fact-earned'; id: CampaignWorldFactId }
  | { type: 'reevaluate-boundaries' }
  | { type: 'shrine-resolved' };
interface CampaignObservation {
  phase: GamePhase;
  gameplayInputAvailable: boolean;
  hunt: 'inactive' | 'active' | 'unknown';
  playerBoundaries: readonly CampaignBoundaryId[];
}
```

Đây là trusted internal DTO; type/boolean không chứng minh nguồn. Main02 sau PRE là sole gameplay authority; UI gửi ý định, world cung cấp body/đường thật, core kiểm predicate/data. Không tự đặt trigger coordinates/AABB/hướng crossing/spawn. 03/07+02 PRE riêng vùng hợp lệ, equivalent-route predicates và sampling/sweep. Camera render/cinematic không phải player body. Hunt unknown không inactive.

Core re-evaluate sau mọi điều kiện thay đổi: paper/tutorial/hunt-ended/live-boundary. Body đang ở đích khi prerequisite vừa đủ được công nhận ngay, không phải đi ra-vào; đường tắt hợp lệ không phải làm Q/chốt/cầu thừa. Không persist “đã từng ở khu tương lai” để credit về sau. Ngoài resolved hard stop bên dưới, cascade xét tuần tự tối đa8 bước tới fixed point, dừng ở prerequisite thiếu; không tự collect giấy, resolve tên hoặc phát minh exit observation. Chỉ reevaluate-boundaries với input n7 mới được consume exit-player-trigger; các event map/paper/tutorial/route-fact không được dùng exit predicate của observation đi kèm để kết thúc.

**Hard stop B2:** call nhận shrine-resolved khi input n6 chỉ có thể commit n7/CPshrine-resolved, dù observation cùng call có exit-player-trigger. Không chạy cascade exit, không trả newlyUnlocked quá M8, không ending ở call ấy. Nếu shrine-resolved nhận ở n7/8, chỉ repeat input, không dùng nó để re-evaluate exit. Sai miền khác trả locked.

Exit chỉ xét ở **call reevaluate-boundaries khác** khi input đã n7, sau transaction resolved đã commit và người chơi đã được trả quyền input. Caller phải lấy sample body mới sau mốc đó. Body vẫn overlap hợp lệ thì n8 ngay; không ép bước ra-vào. Restore plan tự nó không gọi reducer hoặc chứa observation để auto exit; resolved được giữ và chờ gameplay observation mới.

**Ranh giới phương án (a):** freshness/provenance giữa các call, sample phát sau trả input, invalidation sau restore/world rebuild và ngăn một object observation cũ bị gửi lại là **trusted-caller preconditions**. Pure signature không epoch/sample ID và không thể phân biệt object cũ được replay với sample mới có cùng giá trị. 03A chỉ unit-test hard stop trong một call và predicate của call sau; tests stale/cinematic/restore/body-source thuộc PRE integration, không claim pure API reject replay object. Trong safe hold không gửi gameplay boundary sample mới từ camera phim.

## 6. Centralized capabilities/requirements và ATOMIC commit (B3)

```ts
interface CampaignCapabilities {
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
interface CampaignRequirements {
  missions: readonly CampaignMissionId[];
  checkpoint: CampaignCheckpointId;
  boundaries: readonly CampaignBoundaryId[];
  worldFacts: readonly CampaignWorldFactId[];
  tutorialOpportunity: boolean;
  shrineNameTransaction: boolean;
  resolvedExitState: boolean;
  realPlayerExitTrigger: boolean;
}
```

`resolvedExitState` nghĩa world/main có thể apply/restore trạng thái vật lý cổng thoát mở từ resolved, đồng bộ mesh/collider/occluders, không tự đóng khi Retry/Continue/replay. `realPlayerExitTrigger` chỉ nghĩa đường body-trigger thật có thể phát observation; cờ này **không bao gồm** khả năng mở/restore cổng. n7/n8 cần cả hai. Không một tên flag nào thay bằng chứng geometry/source/Gate.

**Một bảng duy nhất:** `getCampaignRequirements(progress)` trước hết validate canonical progress (§4), rồi derive requirements sau. `checkCampaignCapabilities(progress, capabilities)` dùng đúng hàm ấy, không consumer tự đoán bảng. Bảng chọn **prefix closure** bảo thủ: mission/boundary capabilities đã mở được giữ trong yêu cầu của các n sau. CP theo dòng state, worldFacts cần đúng mọi fact đã kiếm; không cần fact mà người chơi chưa làm. Danh sách enum/revision/schema của capability phải hợp lệ/known/unique; flags đòi true khi required=true, capabilities extra known được phép. Không dynamic load network.

Ký hiệu ngắn chỉ trong bảng: B1=village-inside, B2=yard-approach, B3=rear-lane-entry, B4=pond-porch-arrival, B5=jetty-entry, B6=shrine-bank-arrival, B7=exit-player-trigger. M1..Mk là prefix mission IDs đúng §3; T=tutorialOpportunity, N=shrineNameTransaction, O=resolvedExitState, X=realPlayerExitTrigger.

| n | Missions bắt buộc | Checkpoint chính xác | Boundaries bắt buộc | T | N | O | X | World facts |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | M1 | gate-start | B1 | false | false | false | false | Toàn bộ earned facts trong input/state đích |
| 1 | M1..M2 | village-inner khi c0; well-paper khi c1 | B1..B2 | true | false | false | false | Như trên |
| 2 | M1..M3 | well-paper | B1..B3 | true | false | false | false | Như trên |
| 3 | M1..M4 | rear-lane | B1..B4 | true | false | false | false | Như trên |
| 4 | M1..M5 | pond-porch | B1..B5 | true | false | false | false | Như trên |
| 5 | M1..M6 | jetty | B1..B6 | true | false | false | false | Như trên |
| 6 | M1..M7 | shrine-bank | B1..B6 | true | true | false | false | Như trên |
| 7 | M1..M8 | shrine-resolved | B1..B7 | true | true | true | true | Như trên |
| 8 | M1..M8 | shrine-resolved | B1..B7 | true | true | true | true | Như trên |

Bảng áp cho **reducer, restore và make-save**, kể cả n8 restore ra completed UI không spawn player; không exemption world capability ngầm. Revision chỉ giúp caller đối chiếu manifest/generation, không tự xác thực source hash. Track/UI/audio readiness ở activation manifest riêng, không giả đã có nhờ booleans này.

**Reducer ATOMIC, không partial progress:**

1. Validate input/call context; phase/input unavailable trả clone nguyên input. Với gameplay call hợp lệ, check requirements input trước mutation; thiếu thì capability-blocked.
2. Tạo draft độc lập. Áp event vào draft (mọi thay đổi bundle để draft luôn là state hợp lệ), rồi validate/check requirements **state ngay sau event**, kể cả paper mới đổi CP hoặc route fact mới.
3. Với map/paper/tutorial/route-fact thành công hoặc repeat hợp lệ, có thể cascade các traversal transitions n0→n1, n1→n2, n2→n3, n3→n4, n4→n5, n5→n6 theo §4; không resolve hoặc exit. Với reevaluate-boundaries cũng xét các traversal ấy, và chỉ khi input n7 mới được xét n7→n8. Shrine-resolved là bundle riêng n6→n7 rồi dừng. Dự tính từng bước, validate/check requirements của **state đích từng bước** trước khi tiếp tục. Giấy/CP/prefix chưa commit giữa các bước; event locked/unavailable không cascade.
4. Nếu một post-event/step thiếu capability: bỏ toàn draft, trả status capability-blocked, progress=clone độc lập của **input ban đầu**, newlyUnlocked=[], introCandidate=null, checkpointChanged=false. Giấy đã owned trong input không mất; giấy mới trong event chưa được commit và không có claim collected. Không chấp nhận n2→n3 rồi bỏ qua n3→n4 không support để save một phần.
5. Chỉ khi toàn transaction hợp lệ mới trả final progress clone. Status changed khi có bất kỳ thay đổi bền vững từ event hoặc traversal; repeat chỉ khi toàn transaction không đổi, newlyUnlocked=[], introCandidate=null và checkpointChanged=false. Vì vậy một base-event repeat nhưng traversal hợp lệ tiến được thì kết quả cuối là changed. Main tương lai chỉ hide giấy mới/announce collected/save sau kết quả changed đã commit; việc announce giấy còn phải dựa vào chênh lệch owned-clue của input/output, không chỉ status chung. Không hide/announce/save giấy mới khi capability-blocked. Không IO hoặc side effect trước kết quả; failed save builder không trả partial save.

Nếu không có tiến bước thứ hai vì predicate boundary thiếu, bước đầu hợp lệ vẫn commit bình thường. ATOMIC rollback chỉ khi bước **đã đủ quest predicate để dự tính** bị capability-blocked, không yêu cầu manifest hỗ trợ mọi mission tương lai chưa mở. Shipping vẫn không activate campaign có đường chơi bị chặn bởi dependency chưa có.

Ví dụ acceptance bắt buộc: input n1,c0,CPvillage-inner có đủ capability state đầu; event well tạo CPwell-paper nhưng manifest thiếu CPwell-paper → rollback không nhận giấy. Input n2 đã owned yard và ở B3/B4; n3 support nhưng n4 thiếu CPpond-porch → rollback về n2, giữ yard owned, không partial n3. n7/n8 manifest có X=true/B7 nhưng O=false → restore/save blocked. Resolved n6→n7 thiếu O hoặc exact CP hoặc X → rollback n6, không mất giấy hoặc giả cổng mở.

## 7. Save raw guard/dispatcher/migration chung (B1)

Giữ KEY duy nhất `ma-giau-lac-save-v1`, product ma-giau-lac, version1. Marker schema='campaign-1' là discriminator payload phụ, không đổi version. Không đọc key ngoại lai. Các entry mới nhận raw unknown/JSON string; không parser legacy trước rồi mới nhìn marker đã bị parser làm mất.

**Thứ tự bắt buộc chung cho parse và direct migration:**

1. Parse JSON nếu entry là text; raw phải record không null/array, các required fields là own properties, đúng product/version. Direct migration nhận raw unknown và chạy cùng raw-object guard **trước JSON.stringify, canonicalize hoặc gọi parseRunSave**; own schema=undefined cũng reject, không bị stringify làm mất rồi hạ schema.
2. Dùng `Object.prototype.hasOwnProperty.call(raw, 'schema')` (hoặc Object.hasOwn tương đương), không truthiness. Có own marker: chỉ string chính xác campaign-1 được đi nhánh campaign. Unknown/null/false/empty/undefined/số/object/array/sai kiểu đều unsupported-schema, không fallback legacy.
3. Marker đúng: strict campaign shape; raw state có progress/playTimeSeconds. Reject mixed legacy siblings như phase/completedLandmarks/clues/checkpoint/doors/ghost/deathReason cạnh progress, ở envelope, hoặc legacy structures chen sai vị trí trong progress. Chỉ clues/checkpoint trong progress là đúng canonical path; không “strip” các legacy structures rồi nhận một nửa campaign. Marker đúng nhưng thiếu/inconsistent progress luôn invalid, không fallback.
4. Không own marker: trước parser legacy, reject reserved campaign structural fields. Bộ reserved cho nhánh legacy gồm `schema`, `progress`, `campaign`, `completedMissions`, `tutorialProvided`, `resolved`, `worldFacts`, `providedIntros`, `autoplaySuppressedThrough`. Không chỉ kiểm state.progress: duyệt records/arrays của raw tree để phát hiện own key thuộc bộ ấy ở root/state/doors/ghost hoặc nhánh extra lồng nhau; strings trùng từ khóa không phải structural keys. Schema top-level vắng là điều kiện vào đây, schema lồng sai chỗ cũng reserved, không chọn tiến trình từ nó.
5. Chỉ markerless/không reserved mới gọi validation legacy hiện có. Adapter đọc **chỉ whitelist legacy** sau validation: phase, completedLandmarks, clues, checkpoint, hai doors.open, ghost.phase/anchorId, time, deathReason; tạo canonical legacy copy rồi mapping §8. Không dùng bất kỳ extra field nào parser legacy spread giữ lại.
6. Unknown **nonreserved** extra properties ở envelope/state/progress/door/ghost và các nhánh extra được whitelist-strip ở adapter/output. Không giữ field hoặc nested references, không ảnh hưởng mission/tutor/resolve/receipt/capability. ID arrays chỉ có phần tử primitive thuộc enum; object/array lồng làm phần tử hoặc unknown ID phải reject, không strip thành ID hợp lệ. Các own non-index extra properties của array direct input được bỏ ở canonical copy nếu không reserved; không giữ chúng hoặc alias array.
7. Trong campaign branch, structural names chỉ được ở canonical path của schema §3; known campaign/legacy structural field sai path không được ngụy trang thành unknown nonreserved để strip. Unknown branch không có structural key được bỏ nguyên nhánh. Không copy prototype/inherited fields thành authority; direct raw input không JSON-compatible/cyclic bị invalid, không cố sửa hoặc chạy fallback.

`migrateOwnLegacySave(raw: unknown)` không nhận một SaveData type assertion như giấy phép bỏ guard. Nếu input có bất kỳ own schema marker (kể cả campaign-1) thì direct legacy-migrate trả invalid/unsupported schema; muốn nhận campaign phải đi dispatcher campaign. Raw legacy markerless có reserved structure bị reject ở cùng helper. Có thể dùng private canonical-legacy mapper sau guard nhưng không export một public bypass.

**Giới hạn bắt buộc:** không thay `parseRunSave`/cloneRunState/main hiện hành ở 03A. Parser legacy hiện có vẫn có thể nhận legacy-valid body kèm schema lạ/known/null hoặc extra fields; additive dispatcher mới chưa bảo vệ đường default Continue đang dùng parser cũ. Chỉ campaign payload **canonical mới** bị parser cũ reject do thiếu shape RunState. Không tuyên bố ngược lại, không đưa campaign payload vào legacy main, không nhận audit này là source đã harden.

## 8. Migration cùng sản phẩm và restore policy

Mapping chỉ chạy sau raw guard chung. Migration không IO, không tự store hoặc begin. Unknown nonreserved fields bị strip trước output, không thể tạo quyền qua adapter. Bảng dưới bao phủ mọi phase legacy hợp lệ; caught là ghost.phase, không là game phase.

| Legacy hợp lệ sau guard | Kết quả |
| --- | --- |
| Prefix0, CPgate; GamePhase menu/playing/paused/dead | M1 active, CPgate-start, no story clues, giữ map/time thật; tutorial/resolved=false, provided=[], suppression=1. Gate door open không suy đã qua cổng. |
| Prefix1/well, CPwell; GamePhase **menu/playing/paused/dead** | Compatibility mapping M1 complete, M2 active; giữ well/map/time, CPwell-paper; tutorial=false, resolved=false, provided=[], suppression=2. Không tuyên bố có boundary log cũ; CPwell vẫn nonlethal. |
| Prefix2/yard hoặc prefix3/pond/shrine; mọi GamePhase trừ ending | own-legacy-advanced-migration-blocked, giữ bytes; không bịa tutorial/boundaries/routes/resolved, không drop giấy hoặc fallback gate. |
| **Mọi GamePhase ending**, bất kể prefix hoặc GhostPhase | own-legacy-advanced-migration-blocked giữ bytes; không suy đã gọi đúng/đã qua cổng từ ending hoặc ghost.caught. |
| Foreign discriminator/version, malformed/invalid prefix/giấy/CP, reserved/mixed schema | Reject theo guard/validation; không migrate/fallback. |

GhostPhase caught ở phase menu/playing/paused/dead không tự mang ý nghĩa campaign; mapping gate/well phía trên vẫn giữ earned data và restore danger hidden theo chính sách checkpoint. GhostPhase không hợp lệ bị legacy validation reject. Không biến caught thành resolved.

Đây là lựa chọn Root đã chốt cho gói nhỏ: chỉ migration cổng/giếng; save own legacy nâng cao được bảo toàn nhưng chưa Continue sang campaign. 03A chưa activation nên không lấy mất Continue legacy đang có. Importer đầy đủ prefix2/3 là scope PRE riêng trước khi muốn claim hỗ trợ; không default tutorial=true hoặc cấp fake mission/seen. Migration tạo dữ liệu canonical, không sửa bytes gốc; chỉ integration thành công capability/actual spawn/commit mới có thể đổi save.

## 9. Intro receipt/suppression và mark API chính xác

providedIntros nghĩa phim đã thực sự **bắt đầu cung cấp**, không đã xem hết. Receipt chỉ được commit lúc presentation owner đã nhận quyền, track/UI/skip frame đầu sẵn sàng. Start rồi skip vẫn provided. Request/pending/failed-start/unlock/suppress không phải receipt. Nếu cần watched-to-end/skip stats phải PRE fields riêng, không suy từ provided.

`autoplaySuppressedThrough` là ordinal0..8 khác receipt: Continue/Retry/migration suppress toàn bộ missions đã mở, provided giữ đúng thực tế. Suppress/restore hai lần idempotent; future mission mở sau restore vẫn có một cơ hội auto. New factory suppression0, M1 auto chỉ khi new-run gameplay đã begin, không menu.

```ts
interface CampaignIntroStartContext {
  phase: GamePhase;
  origin: 'new-run' | 'mission-unlock' | 'manual-replay' | 'restore';
  presentationOwnership: 'granted' | 'blocked';
  presentationStartReady: boolean;
}
type CampaignIntroStartResult =
  | { status: 'accepted'; receipt: 'added' | 'existing'; progress: CampaignProgress }
  | { status: 'repeat' | 'locked' | 'unavailable' | 'capability-blocked'; progress: CampaignProgress };
```

`markCampaignIntroProvided(progress, introId, mode: 'auto'|'replay', context, capabilities)` là pure data validation/receipt, không tự khởi phim hay giành quyền input. Context trusted, không chứng minh có thật renderer/owner/skip; integration PRE phải bảo đảm nó phản ánh handshake và không publish receipt cho một start bị hủy trước khi commit.

Thứ tự validation/result:

1. Canonical progress và requirements §6 phải hợp lệ; phase/ownership/start readiness phù hợp trước khi nhận request. Blocked ownership, chưa start-ready hoặc origin restore trả unavailable, progress clone nguyên; không tự đóng reader, pause hoặc giành input.
2. **Auto:** chỉ phase playing; origin new-run hoặc mission-unlock (phase/origin khác trả unavailable); ID known và đúng intro của current mission; ordinal>suppression. Unknown/future/noncurrent/suppressed trả locked. Sau các eligibility checks trên, ID current đã provided trả repeat và **không cho start lại**; nếu đã bị suppression chặn thì trả locked, vẫn không start. Các điều kiện khác đủ → accepted/receipt added. Nếu input completed n8 thì không current, không auto.
3. **Replay:** chỉ origin manual-replay, phase playing/paused/ending và controlled ownership/start-ready; mode/origin/phase không phù hợp trả unavailable. Không auto-unpause paused/ending context; trả trạng thái trước do integration quản lý. ID known thuộc mission đã mở mới accepted. Future/unknown trả locked không lộ title/copy. Suppression không chặn replay. Chưa provided → accepted/added; đã provided → **accepted/existing**, vẫn có thể replay theo yêu cầu; không nhầm thành repeat từ chối.
4. Check requirements lại trên state receipt đích theo helper chung; thiếu capability → rollback/clone input, capability-blocked. Mọi accepted chỉ có thể thêm receipt khi chưa có; existing không trùng array. Mọi nhánh không đổi quest/clues/checkpoint/tutorial/resolved/facts/time, không khởi săn. Deep clone cả accepted existing hoặc denied.

`getCampaignAutoplayCandidate` dùng cùng predicate auto ở trên để trả ID/null (không mark receipt); `getCampaignReplayIds` chỉ IDs đã mở, không chứa nội dung tương lai. Owner chuyển quyền/track-ready thật do main/UI PRE riêng. Không lấy selector hoặc receipt thay proof start.

Nhiều unlock trong một atomic transaction chỉ trả latest candidate, tăng suppression qua các intro bị vượt; không auto queue lịch sử và không mark provided cho chúng. Nếu reader/pause giữ quyền, pending chỉ là session request khi mission vẫn current; không chồng modal/khóa chờ. Mission thay đổi/restore thì pending stale bị discard/suppress, replay vẫn cho unlocked. Transaction rollback không suppress receipt/pending trong output.

Save giữa phim lưu durable progress/receipt đã commit, không timeline/camera/input. Continue/Retry suppress unlocked kể cả phim đang dở, không ép phát lại hoặc giả watched. CS2 không tutorial, CS3 không tiêu warning clock, CS5 không nhận giấy, CS7 không resolve, CS8 không exit. Tất cả chỉ là yêu cầu dữ liệu, chưa chứng minh freeze clocks đúng.

## 10. API/result và restore/save dùng chung requirements

Các hàm đề xuất, chưa implementation:

- `createCampaignProgress()`, `cloneCampaignProgress(p)`, `validateCampaignProgress(value)`: factory n0/no map/no provided/CPgate-start; clone whitelist toàn fields, copy arrays. Parser/save canonicalize set order; clone đơn thuần giữ thứ tự giá trị input hợp lệ. Không giữ unknown field/reference.
- `getCurrentCampaignMission`, `getUnlockedCampaignMissions`, `isCampaignLethalEligible`, `getCampaignClueAccess(p,id): owned|eligible|locked` chỉ IDs/quyền đúng điều kiện §4, không text future.
- `getCampaignRequirements(p)` và `checkCampaignCapabilities(p,caps)` dùng **duy nhất** bảng §6. Invalid canonical input không trả requirements có vẻ hợp lệ.
- `reduceCampaignProgress(p,event,observation,caps): CampaignTransitionResult` thực hiện atomic §6 và hard stop §5. `CampaignTransitionResult` gồm status changed/repeat/locked/unavailable/capability-blocked, progress clone, newlyUnlocked[], introCandidate|null, checkpointChanged. Non-success không xuất partial unlock/candidate hoặc checkpointChanged=true.
- `getCampaignAutoplayCandidate`, `getCampaignReplayIds`, `markCampaignIntroProvided` có signature/validation §9; `suppressCampaignAutoplayOnRestore` độc lập receipt, idempotent.
- `parseCampaignSave(text)` dispatch raw guard §7; `migrateOwnLegacySave(raw: unknown)` chạy cùng guard, chỉ nhánh legacy markerless. Result success có source campaign/own-legacy-gate/own-legacy-well; fail invalid-save/unsupported-schema/own-legacy-advanced-migration-blocked, không partial save/progress. Parse không world checks hoặc IO.
- `makeCampaignSave(p,time,caps)` validate toàn state/time, requirements cùng helper rồi chỉ tạo envelope canonical hoàn chỉnh. Failure không trả save partial, không mutate/call storage.
- `prepareCampaignRestore(save,caps,reason: continue|retry)` validate data, requirements cùng helper kể cả n8; suppress unlocked trên clone rồi check state đích; result ok checkpoint plan `{kind:'checkpoint',progress,checkpoint,playTimeSeconds}` hoặc completed `{kind:'completed',progress,playTimeSeconds}`. Failure invalid-save/unsupported-world không plan/spawn/partial state/IO. Retry wrapper dùng chung thuật toán này.

**Restore actual-world PRE riêng:** sau plan, world03 apply earned route facts/resolved exit vật lý rồi lookup checkpoint đúng ID/config; main kiểm pose thật finite/collider/đường đi+rút/không hazard sát người. Không lookup thì block trước begin/store, không fallback world.spawn. 03A không trả fake coordinates hoặc gọi legacy begin. World capabilities declarative không thay actual Box3/ảnh/audit; revision/generation trước commit do caller kiểm.

Continue/Retry giữ mọi giấy đã owned kể cả yard/pond kiếm giữa stage chưa chuyển CP, mission/tutor/resolved/facts/time/provided. Danger reset hidden/null, temporary doors/input/readers/pending intro sạch theo integration; route facts/resolved không reset. Restore giữa hunt là checkpoint hazard reset có chủ ý, không là cutscene skip tự xóa săn; không suy hunt inactive để tiến stage trong parse/restore. Live observation mới sau trả input mới re-evaluate.

Restore giữa reader/film không mở lại modal/camera; resumed gameplay dùng checkpoint, không serialize player physical pose. Kết/skip phim **trong cùng session** phải trả exact snapshot pose/FOV/crouch/viewmodel/focus trước resume; hai semantics không đánh tráo. n7 giữ lời giải/cổng mở/hunt disabled, chờ actual live body trigger; n8 completed UI, no auto intro/exit emission nhưng vẫn đủ n8 requirements.

## 11. Acceptance/tests đề xuất, chưa tạo hoặc chạy

**03A pure:**

- Deep-freeze input toàn arrays/nested state ở mọi branch/result, clone/save/parse/migrate/restore/mark; output mutable không đổi input/output trước, không alias. Canonical parse/make stable; clone giữ giá trị; repeat/suppress/restore lặp idempotent và không cấp phần đã kiếm.
- Toàn bảng n0..8 với optional map/story order permutations; prefix, c/CP/tutorial/resolved/ID/time/suppression/receipt sai reject. No foreign/current-key/other-key/version2; unknown property không dùng làm authority.
- **B1 marker matrix:** legacy-valid body + own schema campaign-1/campaign-999/null/false/empty/0/object/array/undefined direct input đều không migrate legacy. Known marker phải strict campaign hoặc invalid, không fallback. Canonical campaign qua dispatcher thành công và legacy parser cũ reject do shape; không test/claim parser cũ reject mixed marker. Mixed campaign+legacy siblings; markerless legacy+progress/completedMissions/providedIntros ở state/root/nested door/ghost/extra records reject. Direct migrate đi cùng raw guard, không stringify-drop marker trước guard. Unknown nonreserved envelope/state/progress/door/ghost/extra array properties strip; enum-array object/lạ reject; không field/reference dư ở output. Inherited schema/fields không thành quyền; required own props, cyclic/non-JSON-compatible direct inputs reject.
- **Legacy mapping:** gate và well đủ cả menu/playing/paused/dead; well tutorial=false/CPwell/nonlethal/map/time thật. Ending mọi prefix/ghost blocked giữ bytes. Ghost caught là ghost field, không GamePhase và không resolved. Prefix2/3 block không hạ gate/drop papers; migration lại canonical không nâng quyền hoặc tự ghi storage.
- M2 paper-before-tutorial/tutorial-before-paper/Retry khi chỉ CPwell/CS2 receipt/skip/đến yard sớm/muted/fallback; không lethal trước M3. Live boundary đủ ngay lúc prerequisite vừa đủ thì tiến, không ra-vào lại; base-event repeat + traversal changed phải trả status changed, giấy feedback dựa chênh lệch owned set chứ không announce giấy giả.
- M3/M5 giữ owned giấy khi hunt active/unknown, chưa chuyển CP; inactive+boundary thì tiến, không đòi hunt phải spawn. Early terrain không giấy/text/names/intro/CP tương lai. Map optional không quest credit.
- Shortcut/cầu chỉ ghi khi route-fact earned event thật do caller khai báo; arrive/intro không tự ghi. Equivalent boundary không buộc Q/chốt/cầu. Cascade tuần tự giới hạn8/fixed point, dừng khi giấy/name/prerequisite thiếu, latest candidate không queue8.
- **B2 pure transaction:** n6+shrine-resolved+exit boundary cùng observation → chỉ n7, resolved/CPshrine-resolved, không ending; map/paper/tutorial/route-fact ở n7 không consume exit dù observation có boundary; repeated resolved event ở n7 không re-evaluate exit. Call reevaluate riêng trên n7, giả định sample caller hợp lệ sau commit/input, body còn overlap → n8 đúng một lần; repeat n8 không M9. Pure tests **không** claim phát hiện object cũ replay giữa call.
- **B3 requirements:** snapshot helper cho từng n0..8/c0..3 đúng bảng; reducer/restore/save gọi cùng authority. Missing exact CP/boundary/mission/earned fact/T/N/O/X không lặng bỏ qua. n7/n8 X=true+B7 nhưng O=false phải blocked restore/save; completed không exemption. Source state đủ, post-event CPwell thiếu → clone input/no giấy mới; cascade step1 đủ/step2 thiếu CPpond-porch → rollback toàn input, owned yard còn nguyên, no partial n3/save/candidate. Resolved target n7 thiếu O/X/CP → rollback n6. Clone independent dù capability-blocked. Stage kế tiếp thiếu predicate thì không đòi future capability ngoài bảng state hiện tại.
- **Intro mark:** auto current/new-run/unlock/playing/unprovided/unsuppressed/ownership granted/start ready mới accepted added; menu/pause/ending/restore origin/blocked/unready không auto. Auto provided còn đủ eligibility/không bị suppression thì repeat không restart; provided đã suppressed thì locked không restart; suppressed/noncurrent/future/unknown locked. Replay manual/unlocked/allowed phase+ownership/start ready accepted added hoặc accepted existing; không suppression gate, không duplicate receipt, không quest credit. Future/unknown không title/copy; mode/origin sai unavailable. Missing state capability rollback receipt. Restore suppression giữ provided, không watched giả; future unlock sau restore còn auto; rollback transaction không suppress receipt.
- make/restore failed không partial output/IO. Valid fixtures chỉ data, không proof spawn/trigger/actor. Existing legacy first slice và byte hashes phải giữ sau implementation additive.

**PRE integration riêng mới kiểm/chứng minh được:**

- Freshness/provenance/invalidation liên-call: stale object/sample trước resolved, restore, world rebuild hoặc camera phim không được caller dispatch như live body sample; n7 không auto exit khi load; body sample mới sau commit+trả input còn overlap được công nhận không ra-vào. Không giấu giới hạn này trong unit-test claim.
- Readiness cả ba tên trước equality, accepted-wrong atomic hunt start/rollback khi start fail, không lộ đúng-sai; thoát/Retry mới mở chọn lại. Full fair AI và geometry, không giảm ngưỡng.
- Quyền input/safe hold duy nhất cho reader/pause/intro/replay; dừng AI/move/capture/visibility/frustum/exposure/warning/torch drain/recharge/replace/playtime/các survival clocks đã có; chỉ cosmetic/presentation chạy. Trả pose/FOV/crouch/viewmodel/focus/input trước resume, không catch-up elapsed/reset hunt để lợi.
- Skip frame đầu/giữa/cuối, held E/Q/F/move/submit, Escape/blur/lostfocus: clear/consume input không lọt; reader không bị auto đóng, modal không chồng, replay không tự unpause pause/ending context.
- CP real world/routefacts/cửa/cầu/resolved exit apply-restore: Box3/mesh/occluder đồng bộ, thông thủy≥0.90m, đúng floor/spawn/lối rút, không ghost sát người/fake spawn hoặc silent fallback gate. Trước begin/save kiểm cùng generation, không hide/announce giấy mới khi transaction blocked.
- Cả8 realtime tracks primary/fallback đủ ánh sáng thật F-off/pin yếu/beam khác hướng; CS6 A/B/C mới. Viewmodel-only hide không tắt light/beam; actual renderer/composer normal+beauty/depth dùng camera đúng, AI vẫn player camera. Agent tự mở xem ảnh/gameplay không gửi ảnh cho Claude.
- Actual Continue/Retry/save giữa reader/hunt/film/skip/resolved/completed, storage failure bảo toàn bytes; offline file://, dispose camera/listeners/audio/resources và no duplicate sau start/stop/replay. Không dùng data-only PASS thay các bằng chứng này.

## 12. Consumers, writer order, source guard và STOP

Đã search toàn `src/ma-giau-lac/**` và `tests/**`, raw338 hits `/tmp/mgl-campaign-contract-consumers-rg.txt`, import/save routes `/tmp/mgl-campaign-contract-imports-rg.txt`. Fresh-read lần v2 xác nhận runtime contracts/state/main không đổi; QA helper mới được đọc theo authority. Source/API consumer map vẫn:

- 02: contracts/main/state+tests/progression+tests/door-input+tests/player. 01: narrative.ts/test giữ ID/copy. 03: world/index/world.test/doors.test; doors.ts không import contracts nhưng physical dependency phải giữ.
- 04: UI index phụ thuộc GamePhase/RunState/UISnapshot/UICallbacks; flashlight/index/flashlight.test nhận FlashlightContext. 06: audio/index/audio.test nhận GameAudio/AudioCueId, chưa cinematic cue.
- 05: first-slice/ui/test-support dùng save literal/key/CPgate/doors; doors/rendering kiểm implicit physics/render; **delta QA04** doors/ui và native-door-aim.ts do Root cho phép trong limited thaw rồi FREEZE4, không tự sửa hoặc coi là conflict.
- Raw hit tests/state.test.ts, content.test.ts và e2e/v2 import `src/contracts/core/state/world` namespace game cũ; không lấy cinematic/save/content ngoại lai đó làm implementation MA GIẤU. Vitest hiện include src/ma-giau-lac/**/*.test.ts.

Thứ tự: Root00 fidelity09/PRE đúng v2 + ledger/lease/thaw → **02 contracts/pure core/tests** kiểm toàn project, chưa main import, STOP API/hash → **01 data** đúng API/PRE, NAR02B byte-exact, chữ story/CS6 voice qua01↔09+Claude riêng → **04 UI** PRE consumer/reader/skip/replay/accessibility → **03 world capability+07** và **06 audio** sau API ổn định, chỉ song song không chung file → **02 main/input/AI/ending/camera/safe hold activation PRE riêng** sau dependencies/Gate cho phép → source stable/freeze, **05/07/06 QA**, **08** independent Gate, **00** govern. Nếu consumer cần API thêm, quay02 chốt trước rồi consumer sửa, không đồng writer shared file. UI có thể chuẩn bị type-safe trước geometry nhưng track/intro chưa nghiệm thu trước03/07 shot proof; không sản xuất voice/copy chưa duyệt.

Source/API hashes đã đọc mới (v1 cùng các runtime hashes này; v2 không claim QA/docs cũ là unchanged):

| Tệp | SHA256 |
| --- | --- |
| src/ma-giau-lac/contracts.ts | e693001a1737785acd38a3f91c67d8ad9ed0386fd4681f8485cc95c4f31ff698 |
| src/ma-giau-lac/core/state.ts | b1f1064c9b72444f313a526cb8515e25a1457cb87cac969f5bff41c749971e46 |
| src/ma-giau-lac/core/progression.ts | ba5a1590f5a9b27ed5758721268043e93ec0a40f0b198a9c850923a6c63bf87a |
| src/ma-giau-lac/core/door-input.ts | 534d540c3331b7a2a756e51032cf46967ce53ac51ac98563a2f0bd4661dc7987 |
| src/ma-giau-lac/main.ts | 10f76dbdc76fe777326fa18ed26390c74263b6e835f8a5ea49ebb463b0c30e46 |
| src/ma-giau-lac/world/index.ts | b48d40cec559355d599c4ef503d018a61082f3805959d08bb5da0acef0e078d8 |
| src/ma-giau-lac/content/narrative.ts | 086fe593806129c4436dd92a1f48f884b991cbcc81ac2e3850980775c0bb1962 |
| docs/README.md (Root cutscene link) | 0f5f0c7b33c5809381e172cf525d9d4834451e59101282e8acdc9f47cb30b92c |
| docs/coordination/SOURCE-AUTHORITY-ISOLATED.json (FREEZE4) | 2c00e111abb5d1a08d29272bf722b24bc3394db4137021dc2695b515e41f19cf |

V2 chỉ tài liệu đề xuất; không sửa source/tests/config/ledger, không Claude, không npm/typecheck/build/E2E/browser/render/probe nặng. Các lệnh đọc/hash/Python tạo v2 là bằng chứng thao tác, **không** là tests PASS. Source hashes kiểm trước/sau, phân biệt docs/QA thay đổi có authority với runtime guard. Không claim Gate2/P1 torch hoặc campaign/8 intro đã hoàn tất. STOP sau exact v2 hash và guard, chờ Root09 fidelity/Claude PRE; không tự duyệt hoặc triển khai từ proposal này.
