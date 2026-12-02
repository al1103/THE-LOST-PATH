# MGL-OPENING-RUNTIME-01 v1 — mở đầu native 3D rồi tự trả quyền chơi

- Lead02 `01a225c9-2ec1-7b02-8b4a-2ddd750903a4`; ngày2026-12-01.
- **READ-ONLY PROPOSAL / READY_FOR_ROOT_PRE / STOP**. Chỉ tài liệu này ở `/tmp`; không candidate code/test, source/assets/docs write, Claude, browser/render/capture hoặc subagent. Không bằng chứng playback/âm/shot/Gate PASS.
- Workspace duy nhất `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Đã đọc freeze6/44files và API thật. Root mới xác nhận08 DATA PASS/CLOSED rồi chuyển authority sang `LIMITED_THAW_AUDIO_01_A`: chỉ06 hai audio files được sửa;02 vẫn read-only. Guard phần source còn lại không coi delta06 có authority là external conflict.
- Chỉ **first slice hiện có**, tự phát sau Start tạo lượt mới, đúng một CS1 mới ba nhịp rồi tự sang gameplay. Không activate full campaign/AI/eight-intro queue, không đổi RunState/SaveData/GamePhase/save key hoặc lấy camera phim làm player.

## 1. Inputs và phần phải gom PRE riêng

| Input đã đọc | SHA256 / vai trò |
| --- | --- |
| UI04 `/tmp/mgl-opening-ui01-proposal.md` | 38c9d3aada41830603faad4c73317431f04f4a200d5c7f1628aed90506e4f2c3 |
| Shots03 `/tmp/mgl-opening-shots01-proposal.md` | c17b1d29b8c1e6f4b0a98faf696669ef5d93ceea5034d932ea3927967fa8b5c0 |
| Producer01v3 `/tmp/mgl-cs-data01-proposal-v3.md` | 505f2d9d56306f7c9b29bf1b83c44cebe534a188b3a14d9387acc77790f0e163 |
| Opening01 outline + actual Claude PASS | 7ea2ac3a3939ca32f430cb435b7dedd62b3db43afcaee5371f2b93072aaf475f; `docs/coordination/narrative-campaign/mgl-opening-01/01-outline-v1-pre-review.md` |

04/03 proposals còn ghi trạng thái outline/freeze cũ; chỉ lấy API/shot intent, không kế thừa trạng thái cũ. Root đã xác nhận nội dung opening PASS. 01 đang bind v4 sau CAM03B recheck; ba types/literals giữ v3 theo Root. **Trước PRE/dispatch types và producer, Root phải bind exact v4/source helpers final**, không dùng v3 pending-binding như quyền ghi.

Tách review để không dùng một PASS mở mọi lease:

- **A02-TEXT/PRESENTATION:** contracts additions (§2), không runtime behavior.
- **D03-DOOR-PREP:** explicit begin preparation của cửa (§3), contracts02 trước, world/door03 sau, không art/geometry/light changes.
- **B02-CORE:** pure opening controller + deterministic tests (§4), chưa main activation.
- **C02-MAIN:** main/camera/input/clock/audio orchestration (§5–10) chỉ sau01producer/04UI+mask/03door API/06A và readiness/proof liên quan.
- **S03/07-SHOT-VALIDATION:** sáu camera profiles/luma/geometry/fallback PRE và bằng chứng riêng (§11).
- **AUDIO-B-OPENING:** VO/child-count asset, measured timing, start/stop scheduling/lifetime API của06 còn thiếu; không lấy06A PASS làm có VO (§10).

## 2. A02 — hợp đồng tối thiểu, chưa tạo consumer hoặc stub

### 2.1 Append đúng nguyên văn ba shared types của01v3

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

Không đổi cs-text-01-a thành câuA; CS1 là một board ba cues A/B/C, không phim mở đầu + CS1 cũ nối tiếp. Không dictionary/literal copy ở main/core/UI/audio; chỉ01producer PRIVATE catalog và public `getUnlockedCutsceneText` theo PRE riêng. Union có tám IDs không cấp quyền đọc tương lai.

### 2.2 Additive optional presentation APIs — cần04 bind lại proposal

Giữ04 shapes đã đề xuất:

- `UISnapshot.presentation?: Readonly<{ sessionId: string; subtitle?: Readonly<{cueId:string;text:string}>; caption?: Readonly<{cueId:string;text:string}> }>`.
- `UICallbacks.onSkipPresentation?(): void`.
- `FlashlightRig.setViewmodelHidden?(hidden: boolean): void`.

Bổ sung tối thiểu để tránh tự suy UI readiness và để replay earned CS1 có đường rõ:

- `GameUI.isPresentationReady?(): boolean` —04 trả true chỉ sau khi DOM presentation/Skip tồn tại, root còn connected, callback thật đã được bind, chưa dispose và có thể hiển thị/focus đồng bộ. Không hardcode true/no-op. Đây là **delta cần04 PRE lại**, không coi shape này đã có trong UI04v1.
- `UISnapshot.canReplayOpening?: boolean`, default false/absent.
- `UICallbacks.onReplayOpening?(): void`, không nhận introId/catalog từ UI.04 chỉ thêm một nút pause xem lại mở đầu khi flag true; không future-list/transcript catalog.

Optional chỉ để A02 contracts-first không phá các consumers cũ. C02-MAIN **phải** kiểm methods thật/UI readiness và dependencies trước attempt; thiếu thì không giả trình bày bằng no-op, không hide group hoặc gắn seen. A02 không thêm stub vào UI/rig/world để main xanh tạm. Main chỉ emit presentation khi độc quyền đã được cấp; UI render textContent, một Skip node ổn định theo sessionId, chữ bắt buộc không bị muted ẩn.

### 2.3 World begin API để sửa readiness cửa, không lách dt0

Thêm optional method trên `GameWorld`:

`prepareRunDoors?(doors: Readonly<Record<DoorId, Readonly<DoorState>>>): boolean`.

Tên/payload chỉ chuẩn bị hai cửa hiện có; không checkpoint/spawn/AI/camera/art API mới. Optional trong A02 để consumers cũ compile; C02 không bắt đầu run nếu method thiếu/false. §3 chốt semantics và owner. Không đổi GameWorld.update hoặc WorldContext.

Không thêm audio method ở A02 này:06A giữ sáu cue API; opening voice scheduling phải qua AUDIO-B contract PRE riêng trước consumer. Không đổi GameSettings/subtitle toggle; chữ cần thiết hiện mặc định, reducedMotion dùng settings hoặc OS preference.

## 3. D03 — prepareRunDoors tách khỏi simulation dt

**Bug đã đối chiếu source:** main tạo world một lần; Menu→Start mới gán doors closed rồi `world.update(0)`.03J `DoorRuntime.update` chỉ damp khi safeDt>0, nên pivot từng mở90° có thể còn90° suốt intro hold. Không được giả world đã rebuild/reset hoặc chạy fake positive dt cho đến đóng.

Phương án chính chọn **explicit preparation**, không rebuild world và không sửa luật update:

1.03 thêm operation nội bộ `DoorRuntime.prepareRunPose(open: boolean): void` ở world/doors.ts, chỉ dành chuyển run ngoài gameplay. Đặt đúng endpoint0° hoặc signed90° theo swingDirection của leaf, refresh matrix và Box3 ngay. Không hỗ trợ18° ở đây vì Q là transient không lưu.
2.03 wrapper gate trong world/index.ts phải delegate **cả hai gate leaves**, không chỉ leaf trái. House-front cùng operation. Occluder/collider refs giữ nguyên; không thêm/bỏ proxy, geometry/light hoặc đổi pose bằng tên-string từ main.
3.`GameWorld.prepareRunDoors` validate cả hai door flags và runtime/target refs trước mutation, reject disposed/invalid/missing với false. Apply đồng bộ endpoints + colliders + occluder world matrices và target.actions open/close; return true chỉ khi tất cả được chuẩn bị. Không sửa caller state, không chạy world/gameplay clocks, emit cue hoặc teleport player.
4.C02 gọi **một lần ở mọi begin mới** (Start/Continue/Retry), sau clear transient input và trước player/input/presentation/save commit. Start truyền fresh closed doors; Continue truyền saved doors; Retry truyền closed doors từ retry function. Đây là boundary prepare, không simulation frame.
5.Replay từ pause, pause/resume, frame/render hoặc finish/skip **không gọi prepareRunDoors**: preserve actual mid-angle/Box3/occluders của snapshot; tiếp tục animation từ đó sau resume.
6.`update(0)`/invalid dt vẫn bitwise không đổi angle; damp14/epsilon1e-6 và0/18/90 E/Q gameplay giữ nguyên. Không snap trong gameplay, không gọi prepare để sửa tương tác/aim. Main không chạm rotation/Box3 trực tiếp.

Scope D03 sau PRE: `world/doors.ts`, `world/doors.test.ts`, `world/index.ts`, `world/world.test.ts`;03 sole writer. Bổ sung tests prepare từ0/18/90/intermediate cho cả3leaves, signed endpoints, collider/occluder/ray/reach, target.actions, repeat prepare idempotent, không allocations/array-ref churn, update zero/invalid vẫn không snap. Giữ tests03I/03J cũ; không nới epsilon. Có05native Menu→newStart gate-open regression sau main integration.

Đây là **API-only delta** của shots03v1 vốn muốn world unchanged; cần Root/03/07 PRE riêng, không dùng shots proposal làm quyền sửa world hoặc gọi đó là art tuning. Chưa có prepare API thực tế.

## 4. B02-CORE — pure controller và plan boundary

Đề nghị mới `core/opening.ts` + `core/opening.test.ts`, không import Three.js/DOM/UI/world/audio/content/storage. Controller chỉ biết một opening cs1, shot IDs A/B/C và ba cue IDs của CS1; không generic tám-màn engine.

API candidates để PRE:

- create/reset opening state; request start với sessionId/origin `new-run|replay-paused`, validated plan và return context `playing|paused`.
- mark media ready; advance presentation elapsed; select active shot/progress0..1/current cue IDs; finish/skip/abort/cancel idempotent với end reason.
- Nội bộ `idle → preparing → playing → returning → idle`; đây không GamePhase. State/plain effects không chứa camera/DOM/assets/player pose hoặc async resources. Main giữ snapshot/resource owners.
- Preparing vẫn có Skip; presentation elapsed0 tới khi media schedule được ready. Readiness deadline đề xuất5s trong foreground để không khóa vô hạn; timeout/error kết thúc về paused, không nhận là phim hoàn tất. Blur/hidden abort ngay, không chờ deadline.
- Plan chỉ finite-positive durations, A→B→C cuts, cue windows được measured/bind sau06. Không có production timestamps ở proposal; không dùng thời đọc ước lượng01 làm actual voice duration. Mục tiêu20–30s là biên tập chưa đo; Root/01/06 chỉnh nhịp sau đo nếu lệch, không time-stretch giọng.
- Media schedule phải được arm đúng một lần theo session token; current cue projection dùng cùng presentation clock, không UI setTimeout riêng. Khi foreground frame gap>1s, đề xuất abort paused thay vì nhảy hết phim/cộng bù; threshold này cần PRE cùng controller, không gameplay mechanic mới.
- Completed chỉ nghĩa timeline kết thúc; actualStarted tách watched-to-end. Skip/abort/error không đổi mission/clue/map/tutorial/checkpoint/doors/torch/ending. Không core reducer/campaign-save activation từ opening.

B02-CORE có thể review/viết unused sau A02 và bindings plan, nhưng main chỉ activate sau dependency xanh. Pure tests dùng synthetic short durations/IDs, không claim đó là runtime20–30s hoặc asset timing đã đo.

## 5. Quyền CS1 producer và replay: không giả CampaignProgress

Main vẫn dùng legacy RunState/SaveData cho first slice; không nhét presentation hoặc CampaignProgress vào save.

- Sau **actual onStart new-run transaction được chấp nhận**, tạo in-memory permission context từ `createCampaignProgress()` rồi canonical validate qua CAM03B final helper; chỉ hỏi producer `getUnlockedCutsceneText(canonicalFresh, 'cs1')`. N0 thật của lượt mới cho quyền CS1, không fake completedMission/receipt/capability hoặc cast RunState sang CampaignProgress.
- Preflight có thể dùng context fresh local của transaction để đọc đúng CS1; nếu transaction không commit thì bỏ local context, không earned flag. Chỉ commit session-earned-CS1 sau begin hợp lệ; producer null/wrong board/không ba IDs đúng thứ tự là not-ready, không fallback literal.
- Controller/02 không import private future catalog hoặc cho UI truyền ID. Không dùng providedIntros/clue count/checkpoint để tự suy permission, không gọi `markCampaignIntroProvided` bằng capabilities giả. Session-only `autoAttemptConsumed` và `actualStarted` ghi riêng bởi opening controller, không được nói là CAM03 receipt đã lưu hoặc “đã xem”.
- `actualStarted` chỉ sau UI presentation đã đồng bộ/Skip sẵn, camera/profile/mask hợp lệ và media start thực sự được arm. Truy vấn board/preload/preparing không là started. Skip sau start vẫn started, không bắt xem hết.
- Continue từ legacy save không có canonical campaign permission/receipt: **không phát intro và không fabricate earned-CS1 từ save**. Clear opening permission khi load Continue/cold reload; Retry trong cùng live new-run có thể giữ in-memory earned context nhưng không autoAttempt lại. Menu/stop/newStart vô hiệu active sessions/pending jobs; newStart cấp context mới sau transaction thật.
- Manual replay đề xuất chỉ từ paused + earned-CS1 của live new-run + no other owner + current-context proof ready. Query lại đúng CS1 qua canonical context. Không tương lai, không progress/save changes, không reset doors hoặc torch, không bật lại narrative count sau resolved campaign (campaign chưa active ở task này).
- Replay luôn return **paused**, focus nút đã gọi replay nếu còn connected/visible, nếu không focus Resume. Không tự onResume, không xin pointer lock. Blur/error trong replay cũng paused. Provided/skip không làm mất replay permission đã earned.
- Replay không được reset world về fresh closed để khớp shots.03/07 phải proof actual door/torch variants được hỗ trợ; nếu chưa có, canReplayOpening=false và task replay chưa hoàn tất. Không claim full CAM02 replay đã giao khi còn thiếu proof; không mở future catalog để bù.

## 6. C02-MAIN — transaction, snapshot và clock hold

Readiness/preparation trước activation gồm: DATA closure final bindings; real01producer; real04UI readiness/callback/mask; real03prepare API và checked shot profiles;06A soundscape; AUDIO-B narration/schedule dependencies để gọi là bản có âm kể chuyện. Static dependency thiếu thì C02 chưa được dispatch/activate. Không default methods/no-op để vượt readiness.

New-run sequence dự kiến:

1.onStart tạo generation mới và chặn input ngay; clear player/Q/peek/prompt. Validate next first-slice state và dependencies; prepareRunDoors trước input/save commit, không positive dt giả. Không đặt camera phim làm spawn. Không mở campaign save entry; chỉ legacy first-slice gate state được world hiện tại hỗ trợ. Advanced unsupported checkpoint không silently fallback cổng; giữ bytes, báo chưa hỗ trợ trước begin.
2.Reset player đúng world.spawn theo hành vi new run, reset time/stepTime/torch theo fresh-run policy, đồng bộ world/rig một lần ở state đầu trước snapshot. World doors đã đúng nhờ explicit prepare, không nhờ update0. Continue/Retry dùng cùng prepare path nhưng không opening branch.
3.Chụp snapshot tại actual entry: PlayerSpawn/yaw/pitch/crouch; FPS position/quaternion/rotation order/FOV/zoom/near/far; toàn TorchState; world/gameplay time, playTime/stepTime, input/focus/pointer context và viewmodel mask do04 giữ. Không serialize snapshot. Aspect không restore giá trị cũ sau resize: aspect luôn theo buffer hiện hành; pose/FOV/stance không đổi.
4.Cấp presentation owner, set camera shot A, gọi mask04 true và ui.update(snapshot.presentation) **đồng bộ trước await audio/asset hoặc rAF đầu**. Nếu update/mask throw: unwind ngay, không receipt. Skip enabled/focus từ frame đầu, không loading logo/confirm hoặc second Start.
5.Trong preparing/playing: gameplayAllowed=false; không advancePlayer, không player.update(0) (pending look vẫn có thể đổi camera!), không world.update kể cả dt0, không flashlight.update (dt0 vẫn sửa contact/pose/light), không interaction/peek/door actions, không pin/drain/replace/playtime/game time/stepTime. Chỉ presentation clock, UI, render và audio presentation/ambience được phép. World matrices có thể refresh để render, không tiến simulation.
6.Finish/skip: invalidation token trước, stop/cancel intro media/subtitle, active camera→FPS, restore exact snapshot +04mask false, clear held/pending inputs, reset previous timestamp/first-gameplay elapsed0, bỏ overlay đồng bộ, rồi mới mở quyền gameplay/focus. Không cộng thời gian phim vào advancePlayer hoặc playTime.
7.Player pose/quaternion/FOV/stance/torch fields phải bằng entry; world door actual angles/collider/occluders và earned state không đổi trong hold. Chỉ begin mới được chuẩn bị doors, không finish/replay.

Các exit paths phải đi chung một idempotent unwind (try/finally), không mỗi callback tự resume:

| Lý do | Đích sau cleanup | Input/focus/audio |
| --- | --- | --- |
| Auto complete / skip của new-run | playing | restore trước input; canvas focus + pointer policy §8 |
| Replay complete / skip | paused | focus replay-origin/Resume, vẫn audio paused ngoài presentation |
| blur hoặc visibility hidden khi active/preparing | paused | hủy phim, remove overlay, Resume hiện/focus khi trang dùng được; không auto resume khi focus/visible lại |
| foreground discontinuity/readiness timeout/runtime error | paused | thông báo ngắn có Resume; không khung đen khóa input/claim completed |
| Menu / Continue / Retry / new Start thay thế | hủy attempt cũ trước begin đích | stale media callbacks không sống lại; Continue/Retry không forced film |
| stop/dispose/HMR | stopped | không focus/lock/resume/cue sau dispose; gỡ listeners/resources |

04 mask chỉ meshes tay/vỏ/glass theo proposal04, loại trừ đúng beam; giữ group/lens/light/target/beam và visible/intensity/transforms thật. Không fake phase menu/ending/torch=false. Vì rig.update bị hold, mask không bị contact-update ghi đè; vẫn gọi mask idempotent trước render khi cần. Restore mixed prior visibility trước input; mask restore failure không được resume gameplay với tay biến mất—giữ paused/error path và báo lỗi thật.

## 7. Capture input/quarantine: Start và skip không lọt repeat

`player.attach` hiện thêm key vào keys kể cả repeat; clear một lần chưa đủ. Không cần mở rộng Player API: main có thể dùng capture-phase gate + enabled() chung và clear().

- Cài named capture keydown/keyup listeners trước khi cho Start thao tác; theo dõi heldCodes từ menu/paused lẫn gameplay. Khi Start/replay/skip/finish, quarantine các code còn held; mỗi code chỉ được bỏ chặn sau matching keyup, không chỉ qua một frame. Mọi gameplay callback/player enabled dùng cùng authority; capture chặn quarantined keydown/repeats trước player/main bubble listeners.
- Trong presentation, mọi gameplay keys/mouse-look bị consume trước gameplay listeners. Một **Esc mới, không repeat, không quarantined** kết thúc ngay từ frame1; consume preventDefault+stopImmediatePropagation để cùng event không vào nhánh Escape pause/resume sau khi đã đóng phim.
- Fresh Enter/Space có thể là skip activation tương đương khi presentation giữ quyền; chốt một đường duy nhất: main capture consume và gửi một skip intent, UI không phát thêm synthetic click. Key kích Start đang held bị quarantine nên không tự skip phim; lần nhấn mới sau keyup mới skip.04 semantic button vẫn hỗ trợ pointer và trợ năng; Tab/focus chỉ ở presentation, không vô hiệu navigation.
- Track/consume matching keyup của phím đang quarantine để ngăn Space/Enter default click muộn trên control vừa đổi focus. Clear player keys/tapped/pending look và Q/peek/prompt; không dựa vào UI focus để chặn movement. Fresh key khác không bị block toàn cục chỉ vì một phím cũ còn held.
- Track pointer buttons và quarantine mousemove/drag từ gesture cũ tới pointerup; cho release path clear attach-local dragging. Không pointer lock trong film. Canvas pointerdown/focus handler hiện anonymous phải thành named+guarded/removable; click nền khi film active không giành focus khỏi Skip. Skip button click không lọt thành canvas requestLock/interact.
- Blur/visibility không tự clear quarantine rồi cho repeat lọt lúc focus lại. Abort paused, giữ blocking tới keyup; Resume luôn visible/usable, không lớp presentation còn phủ nút. Nếu keyup xảy ra ngoài cửa sổ, lần release tiếp theo mở chặn; không khóa cả UI vĩnh viễn.
- onStart/onSkip/onReplay/onPause/onResume/onInteract và pointer/key handlers đều kiểm owner/generation tương ứng; request lặp hoặc stale skip sau cleanup là no-op có kiểm, không double finish. Đây là idempotence đúng lifecycle, không stub readiness.

## 8. Pointer lock và mouse-look sau tự hết phim

Canvas focus **không đủ** chứng minh nhìn chuột đã hoạt động. Player hiện chỉ queue look khi locked, dragging hoặc fallbackLook; requestPointerLock sau20s có thể không còn user activation.

- Không request/capture pointer lock trong presentation; nếu entry đang lock thì release trước UI Skip.
- Skip bằng gesture thật: sau restore/focus trong cùng event handler, có thể requestPointerLock một lần, luôn handle cả synchronous throw và rejected Promise bằng generation guard; không await để trì hoãn cleanup. Không request cho replay→paused.
- Auto complete: không giả có user activation, không ép permission/auth dialog. Trả keyboard movement ngay; focus canvas và hint ngắn kiểu “Nhấp vào cảnh hoặc giữ chuột để nhìn quanh.” Người chơi dùng existing canvas click/drag path; nếu browser deny lock thì PlayerController fallback thật tiếp tục nhận mouse look sau gesture. Đây không là xác nhận Start lần hai.
- Resume từ paused là gesture riêng, dùng cùng guarded request/hint policy. Không sửa PlayerController API nếu capture/enabled/clear và existing pointer path đủ; nếu QA phát hiện thiếu cleanup local dragging thì phải PRE delta player riêng, không âm thầm mở lease.
- QA phải kiểm cả granted/denied/unavailable lock và natural-end ngoài activation; không dùng chỉ document.activeElement===canvas làm kết luận FPS look ready.

## 9. Camera/render/resize và ba shot cuts

Dùng một `THREE.PerspectiveCamera` presentation độc lập, không parent/player clone children. FPS camera vẫn ở player/world để rig light/beam giữ tọa độ thật; không làm frustum gameplay đọc presentation camera.

- Lưu ref RenderPass hiện đang được tạo inline. Mỗi frame resolve **một activeRenderCamera**; dùng cùng nó cho beauty RenderPass, normal renderer.render, depth linearization uCameraNear/uCameraFar và projection trong cùng frame. C primary far4.8/fallback5.8 không được còn uniform90.
- Drawing-buffer size lấy renderer thực, update composer/normalTarget/beautyDepths/texel như pipeline hiện có; cập nhật aspect cho cả active presentation và FPS camera. Resize không đổi player FOV/pose. Cập nhật matrices/projection trước cả hai passes; restore overrideMaterial/temporarily-hidden-for-outline bằng finally khi render error.
- Ba shots theo03 A→B→C; position/FOV/near/far cố định trong từng profile, primary chỉ micro-pan lookAt đơn điệu. Cut giữa shots, không tween camera bay xuyên world; không crossfade render-target mới ở v1 này. Reduced-motion = setting OR OS, dùng checked static fallback của từng shot, không pan/rung/FOV pulse/strobe. Nếu live preference đổi, chuyển checked static profile ở frame boundary hoặc abort paused nếu chưa proof.
- Không thay lights/material/fog/exposure, không auto-F/charge hoặc dựng light/beam riêng cho camera phim. Không hide world/actor/occluder để cứu shot.
- Camera A/B/C và fallback chính xác lấy từ shots03 đã được Root PRE/bind; không copy tọa độ giả vào core tests để chứng nhận. Snapshot player không bao giờ được ghi thành tọa độ shot hoặc save.

## 10. Audio/VO/caption/lifecycle: phần nào hiện còn thiếu

06A đang được Root cho source write, chỉ soundscape/lifecycle/sáu legacy cues; không mặc nhiên có An VO/child count. **Không gắn caption tiếng trẻ cho noise/tone, không dùng engine-stall làm narration hoặc tai nạn của An.**

- Main gọi audio.start trong user Start gesture nhưng UI Skip phải được dựng đồng bộ trước mọi await. Ambience có thể tiếp tục khi gameplay hold; mute/volume0 không ẩn subtitle hoặc caption của sự kiện âm thực đã được arm.
- Thay old `.then(()=>setPaused(false);cue(engine-stall))` vô điều kiện bằng current run/session token checks và derive desired audio state từ context hiện tại. Newrun/menu/continue/retry/stop/abort invalidate jobs; stale resolve/reject không unpause, cue hoặc focus. Không bỏ catch/rejection gây lỗi runtime.
- AUDIO-B phải cung cấp local VO/child asset readiness, schedule/cancel/ended/error ownership, measured durations và chapter-C child-event thật trước khi phim được nhận là **có âm kể chuyện hoàn chỉnh**. A02 không tự bịa GameAudio VO API hoặc asset URL; phần06B cần contract PRE trước C02 consumer.
- C02 plan chỉ arm narration một lần khi decoded/local schedule ready; late callback phải cùng session active. Preparing vẫn render shotA hợp lệ và Skip, elapsed presentation0; deadline5s rồi error→paused. Không dùng fixed wait để giả file đã có hoặc phát VO lệch sang shot khác.
- SubtitleText ba cues từ01producer giữ exact bytes; labels [An nghĩ] không vào voiceText. Caption `[Tiếng trẻ đếm ở cuối ngõ]` chỉ từ real approved child-count logical event scheduled; nếu chưa có asset/event thì không emit caption này. Muted có thể im output nhưng caption của sự kiện đã có thật vẫn đúng; không fake cue để làm QA xanh.
- Completion/skip/menu/stop/blur cancel mọi pending/scheduled intro voice/child nodes và subtitle; giữ/chuyển ambience theo đích playing/paused/menu, không tắt context vĩnh viễn rồi không thể resume. Soundscape06A và intro06B cancellation không dùng gameplay clock bị hold làm nguồn timeout.

**Blockers rõ hiện tại:** chưa01producer/shared types production; chưa04presentation/mask/readiness; chưa03prepareRunDoors; sáu shot chưa luma/clip proof; chưa06B VO/child assets/schedule/measured plan. Các phần contracts/pure controller có thể đi PRE trước theo thứ tự, nhưng không bật một bản text+ambience rồi báo user đã có phim đủ âm.

## 11. Shot validation PRE03/07 riêng, không ảnh mới

Hiện cả sáu primary/fallback ở03 vẫn chỉ proposal; không profile nào được gọi ready/validated bằng source tọa độ.

-03/07 PRE threshold/masks/aspect/torch/door coverage trước probe. Kiểm primary sweep và static fallback riêng: actual matrices/occlusion/multi-point subject/protected meshes/near-far slicing + post-process luminance trong bộ nhớ trên bề mặt có nghĩa, không centerpoint hoặc frame mean thuận lợi.
- Normal mode: primary chỉ dùng nếu geometry **và** luma PASS; primary fail một trong hai thì fallback chỉ dùng khi chính fallback đã PASS cả hai. Reduced-motion cần static checked, không fallback generic hoặc gần đen được gọi là hoàn tất.
- Source/world/renderer/viewport/overlay-area/profile hashes phải bind cùng proof; overlay/subtitle che subject hoặc resize/aspect ngoài proof làm invalidate selection. Minimum03 nêu4:3/16:10/16:9, dải thực tế/unsupported behavior phải chốt PRE; v1 không tự thêm letterbox/crop để né.
- Newrun prepare phải cho cửa closed0° đúng profile; replay phải proof actual door-angle/torch/lamp context, không reset chúng cho phim. Thiếu proof current context thì not-ready/error→paused, vẫn có Resume, không giữ hình đen hoặc cấp completed.
- Không browser/probe/render/capture ở lượt proposal này. QA sau PRE chỉ khi Root dispatch: native actual pipeline/state/DOM/GL errors, numeric luma trong RAM, **không chụp/lưu/gửi ảnh mới**, không gửi ảnh cho Claude. Numeric checks không chứng minh thẩm mỹ/art/Gate; chưa có bằng chứng đủ thì visual status vẫn OPEN.

## 12. Exact paths, writer order và full consumer inventory

Thứ tự source đề xuất, mỗi phần PRE/ledger/thaw riêng; không hai writer chung contracts/main:

1.DATA recheck/Root final helper binding (Root vừa báo CLOSED), chờ current06A source/test handoff nếu đang sửa; không phá evidence đang chạy.
2.**02 A02 contracts.ts**: append exact3types01v3/v4 binding và optional APIs §2. Full typecheck/unit/UI; Root cập nhật ARCHITECTURE; STOP/hash trước consumers.
3.**01** `content/cutscene-text.ts`, `.test.ts` sau01v4 PRE/bind: chỉ producer guarded/private catalog, không literal duplicate opening.
4.**03 D03** `world/doors.ts`, `.test.ts`, `world/index.ts`, `world/world.test.ts` sau separate API-only PRE; scene art/geometry/lights không đổi. **04** `ui/index.ts`, `ui/style.css`, `ui/check-ui.mjs`, `flashlight/index.ts`, mới `flashlight/presentation-visibility.test.ts` sau revised04PRE. Chỉ song song khi Root bảo đảm không shared writes/dependencies.
5.**02 B02-CORE** mới `core/opening.ts`, `core/opening.test.ts`; core pure theo §4. Có thể chuẩn bị unused sau contract/bind đủ; không tự main activation.
6.**03/07** shot validation + **06A handoff/06B opening audio PRE/assets/contract readiness**.06 source/assets nằm audio/index/audio tests và public/audio theo lease, không02 tự ghi. Nếu06B cần GameAudio additions,02 contracts trước06 consumer rồi mới02main, không cài private fake implementation trong main.
7.**02 C02-MAIN** `main.ts` và core opening tests trong lease sau toàn dependencies. Không sửa player.ts/door-input.ts/state/campaign modules hoặc generic save ở v1; nếu cần delta thật thì PRE riêng. Main stored pass/capture listeners/generations/entry transitions/render/unwind theo §6–10.
8.**05** mới `tests/e2e/ma-giau-lac/opening.spec.ts`, cập nhật first-slice/ui/rendering/doors/native-door-aim/test-support theo Start→skip/finish thật; không đổi config/timeouts để che lỗi hoặc sửa tests/e2e/v2. Source stable/freeze mới QA; **08/07/06** review đúng phần/Gate, Root govern.

Consumer search đã làm toàn src/ma-giau-lac và tests,214hits/31paths tại read baseline:

- Shared types/main UI: contracts.ts, main.ts, ui/index.ts, ui/check-ui.mjs;04flashlight/index.ts và flashlight/flashlight.test.ts/composition.test.ts; core/player.ts/player.test.ts dùng GameSettings/PlayerSpawn/enabled.
- Door prepare/DoorRuntime: world/doors.ts, world/doors.test.ts, world/index.ts, world/world.test.ts; core/door-input.test.ts tạo DoorRuntime/createWorld và kiểm E/Q, giữ API update0 semantics. Gate wrapper cần method cả2leaves, không chỉ một entry leaf.
- CS permission/types: contracts.ts; core/campaign-progress.ts/.test.ts, campaign-intros.ts/.test.ts, campaign-save.ts/.test.ts đang có helper/canonical shapes; chỉ import read API cho context/producer, không sửa chúng hoặc activate campaign-save ở B02.
- Native Start/pointer/focus/render consumers: tests/e2e/ma-giau-lac/first-slice.spec.ts, ui.spec.ts, rendering.spec.ts, native-door-aim.ts; doors.spec.ts và test-support.ts có hành vi liên quan dù không raw symbol hit. Không thay assertion giao diện/focus cũ bằng cách bỏ bước test; thêm real skip/finish entry.
- Raw hits tests/state.test.ts và e2e/v2/finales/journey/navigation/observe/physical/world là legacy src/contracts/src/world namespace khác, không dùng cinematic/save code của game cũ cho MA GIẤU.
- Audio/index.ts/audio.test.ts là GameAudio consumers đang06A được phép đổi; API sáu cue được06A giữ. Trước C02 phải read handoff/hash/API mới và search lại cả src/tests; không dùng audio baseline cũ làm evidence tương thích cuối.

## 13. Verification acceptance sau được phép — không phải kết quả hiện tại

02 pure/Node: controller origin/current-session/once/autocomplete/skip/error/discontinuity/deadline, finite plan/cue ordering, no quest credit/save; Start/Continue/Retry/replay return-context matrix; held key/repeat/up quarantine decisions; stale callbacks/tokens; no mutation/alias và no-catchup. Tests giữ CS1-only producer guard, không direct literals/future access.03prepare tests và04mask/UI checks theo sections trên.

Mỗi source phần xong: actual `npm run typecheck`, toàn `npm test`, UI checker, `git diff --check`, fresh source hashes/mtime/inventory và target read-back; không chỉ testfile riêng. Root build sau STOP khi source ổn định. Không lặp old NAR/oracle/E2E stage chỉ để lấy result; tests mới và full checks trên source mới có logs/exits thật.

05native QA không ảnh sau main integration: Start bằng click/Enter/Space khi giữ W/E/F/Q/Esc; Skip Esc fresh frame1 và giữ/repeat; Enter/Space/click skip không double; no same-Esc autopause; finish naturally không click thứ hai mà keyboard đi được; mouse granted/denied/unavailable và hint/click/drag thật; pose/FOV/crouch/torch/doors/time snapshot giữ trong hold; beauty/normal active camera+nearfar cùng frame và resize; reduced-motion OS+setting; muted/volume0 và caption event truth; promise resolve sau menu/stop/newrun/blur; hidden→paused và Resume visible, không auto unpause; pause replay vẫnpaused/focusđúng; Menu→newStart sau gate90 thành0 synchronously đúng collider/occluder trước shot; Continue/Retry prepare khớp data và không forced film; lifecycle repeated stop/start không listener/node/resource leak.

Không dùng ui.check string PASS, CPU unit tests hoặc source hash để nhận sáu shots đủ sáng, phim có VO, thực mouse-look ready hoặc full game/Gate xong. User muốn intro thực sự chơi được rồi tự tiếp game; source activation chỉ là điểm bàn giao khi native actual QA đã chứng minh đúng dependencies.

## 14. Guard/status bàn giao

Baseline đọc theo freeze6:42files ngoài audio/index.ts và audio/audio.test.ts khớp SHA; inventory31. Audio2paths được Root authorize06A, không thuộc strict no-change guard của lượt này. Contracts/main/world/torch/player/UI/campaign core vẫn chưa có quyền đổi trong proposal02.

Nguồn critical đã đọc, chưa là quyền source write:

| Path | SHA256 |
| --- | --- |
| src/ma-giau-lac/contracts.ts | fc543ed9ddb333fe1b3ff6ee55959ee470808b9b83305a0d5bcc72f937ce6e1f |
| src/ma-giau-lac/main.ts | 10f76dbdc76fe777326fa18ed26390c74263b6e835f8a5ea49ebb463b0c30e46 |
| src/ma-giau-lac/core/player.ts | a4c980147e6a18f265fb579ba3e04ea2c1199f1268b11882d16844030bade7e9 |
| src/ma-giau-lac/core/campaign-progress.ts | 73894b5d10e9b6cc79d4a2dbc6e69863d97edbe1cf0ab53efdea88c1f4a2e519 |
| src/ma-giau-lac/core/campaign-intros.ts | 6b628100b54ca1b4ae357fb99aeb1865ce3fa10e70b578b3a973bf21f06bb6c5 |
| src/ma-giau-lac/core/campaign-save.ts | e5397d2f22690a8b96be30061ec903c82bd82325ff1f52e49d3abe61b06c3d7b |
| src/ma-giau-lac/world/index.ts | b48d40cec559355d599c4ef503d018a61082f3805959d08bb5da0acef0e078d8 |
| src/ma-giau-lac/world/doors.ts | 24239fb0c82ecf28246f774d6c163f27c49e6f84febf2a5319dc1fb7e099486a |
| src/ma-giau-lac/ui/index.ts | 28dc0dc677f36520c7af7efa2ff9ed5f3677d9ded5613d35418f253f0c44fde3 |
| src/ma-giau-lac/flashlight/index.ts | 08d0c1745e576ff6ec22719824b8ec1209be6224dab78ba0d65c2d295bc3dbce |

Guard cuối đối chiếu trực tiếp42metadata SHA/mtime_ns/size từ freeze6.fileMetadata với source bằng Python integers, giữ chính xác nanosecond; tất cả khớp. Một wrapper trung gian roundtrip mtime_ns qua JavaScript Number đã báo chênh làm tròn dưới1microsecond dù SHA/size không đổi; kết quả đó được loại khỏi kết luận source drift. Source frozen trừ hai audio paths có authority riêng; không diễn giải delta06 thành conflict.

Chưa chạy compiler/tests/UI checker/build/Claude/browser/probe hoặc tạo candidate/source files. Các checks nêu trên là acceptance tương lai. **STOP proposal** để Root gom PRE từng phần A02/D03/B02/04/06/03validation, bind exact01v4 và dispatch theo lease. Không hỏi user xác nhận triển khai thông thường sau PASS+thaw; không tự nhảy vào main/contract/source khi chưa có chúng.
