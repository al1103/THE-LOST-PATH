# CHÚ BẢY — trạng thái BUILD0.3.0

## Worker07 — visual arrangement review (current)

User requested one specialist to diagnose the primitive/assembled look and propose more logical object placement and stronger 3D presentation. Worker07 is registered under Lead03, actual thread/UUID `01a227d7-ff24-7283-854d-0d620494f1f3`, with a single output lease at `docs/coordination/UB-07-VISUAL-ARRANGEMENT-REVIEW.md`; the role and exact acceptance criteria are in `docs/agents/07-visual-designer.md` and `docs/coordination/UB-07-VISUAL-DESIGN-BRIEF.md`. The review inspected 17 saved images plus 7 source files/docs and completed without runtime/UI/QA edits. Lead03 and Lead04 reviewed the recommendations. No product/source files changed.

Lead04 HUD/rig review completed read-only: accepts a bounded HUD declutter pass after source-window GO (`ui/style.css`, markup-only touch in `ui/index.ts` if needed); defers hand/torch and duplicate-night label changes until same-hash gameplay evidence confirms the defect. Validation proposal covers 1280×720/800×600, long objective/subtitle/prompt/warning/low-battery states, UI checker and existing controls/focus/reduced-motion behavior. This is a review acceptance only, not implementation permission or an art gate.

Lead03 read-only review confirms the current `world/index.ts` hash matches the report. Its narrow next candidate is to inspect the family-photo support and storage letter shelf at the current source; the measured apparent gaps (about 23.5 cm and 13.75 cm) are coordinate-derived hypotheses, not yet verified in a current-source render. Keep existing anchors and avoid adding hallway colliders. Broad material/lighting/prop expansion is deferred because the saved native journey and some art images carry older/different source hashes. If any support change affects reach/LOS/perception, route it to05 for targeted checks after the QA source window.

User pivot2026-11-29 thay mục tiêu Elias. Chuẩn: UNCLE-BAY-SPEC.md / UNCLE-BAY-PLAN.md; task brief UNCLE-BAY-DISPATCH.md; exactcontract UNCLE-BAY-CONTRACT.md. Game tiếngViệt,Windows offline,12đêm và tayphải3D cầmđèn thật.

## Tóm tắt hiện tại — 2026-11-29 (packaged smoke + native journey)

- Root đã tạo bộ cài Chú Bảy 0.3.0 và xác minh app.asar/file:// offline: menu Việt → Night 1, F/W và local audio; 0 page/external/failed requests/audio warnings. Báo cáo: release/uncle-bay/0.3.0/verification.json.
- Full unit 55/55 trong 8 tệp, production typecheck/Vite/NSIS exit 0; input fingerprints trước/sau bằng nhau. Đây là bằng chứng root đã lưu, không chạy lại stage đã đạt.
- Bộ cài Chu-Bay-12-Dem-Setup-0.3.0.exe: 130,497,681 byte; SHA256 B550C61CDDE85CE4B46A5DB85F7E62FE6DA92FB8A9CA366D01BE4F961EBADD73. Chưa ký số; chưa clean NSIS install hoặc full packaged 12-night traversal.
- Native source đã hoàn thành 6/12 đêm; earned checkpoint N7stage4, completed [1,2,3,4,5,6], cells1. Root đã review thay đổi một dòng trong flashlight contactPose và nhận test thật: N7 near/looking/illuminated true, beam trong cone camera, spotlight khớp lens; rig suite8/8 và full isolated suite56/56, strict tsc exit0. Source freeze đã cập nhật hash mới. 05 được phép tiếp tục native từ N7stage4, không replay N1–N6; chưa build/package.
- N3 route failure được phân loại là timing của QA helper, không phải product blocker: key hold thực tế trước đó 376.5–442.3ms dù yêu cầu 12–100ms; atomic `keyboard.press(delay)` hoàn tất N3 trong run 33.4s/exit0. Không đổi collider, LOS, bán kính hoặc runtime. 02 chỉ đưa proposal bounds/steering đọc-only; không còn blocker cần sửa mã.
- Occupied-chair native PASS 22.3s/exit 0, approach/E inspect dùng collision/LOS thật và progression không đổi; root chấp nhận silhouette/contact. Hotspot có thể làm mặt quá sáng ở gần: giới hạn đã ghi, không mở lại art.
- Runtime frozen: world 59117dc…/64,583B, actor 111c3970…/19,841B, rig 27eac461…; 02/03/04 HOLD. SOURCE-FREEZE.json có 95 tệp. Dev 5174, public/entry/audio giữ nguyên tới khi 05 xong.
- README hiện dùng nhận diện Chú Bảy 0.3.0, giữ Elias trong mục lịch sử. Bản README là snapshot có ngày ở run 11-38Z (5/12,N6stage5); 01 giữ sole-writer lease, còn trạng thái journey mới được cập nhật tại đây.
- 01/06 review Done, content/38 voice frozen. Root owns artifact report, build/dist và quiet pilot cleanup; 00 chỉ điều phối/tài liệu, không sửa game source.

## Barrier đã qua
-Root ZIP V2 verified: release/Twelve-Final-Doors-Source-0.2.0-in-progress.zip,7,591,276bytes/194entries/testzipOK/sourcehashunchanged/version0.2 +oldentry.00 đọcfile/size. ArchiveGO đãphát,không chờthêm.
-01/04 SAFE idle;05 SAFE đãSIGINTPlaywright40673,noQAprocess/ViteRoot3728 giữ.02cap105 đượccompact cùngUUID1m52s,viewerquit0,SAFEack.03cap100: auditlastwrites/commandscompleted/noV2process,compact cùngUUID45s,readidle/error:null,viewerquit0.
-Không tạo phiên hoặc sửalegacy V2. V2dừngtheoyêucầumới,khônghoàntất;actualearned1/12,CH2aborted,2–12/finales/packagechưađạt. HồsơV2:V2-PAUSED-STATUS.md +ZIP.

## Owner và tình trạng
| Owner | Công việc | Trạng thái |
|---|---|---|
|00 Chief|Same5UUID/leases/dispatch/handoff|Active;đãread S1 vàGO4consumers|
|01 Narrative|content.ts, docs/uncle-bay;12 đêm +VOICE_LINES|Published12 nights/75 steps/16 evidence/38 voices; component preflight only.|
|02 Gameplay/art contributor|Core và actor exact file|18 own/native smoke; actor111 root component accepted/frozen. Không active source write.|
|03 Environment|src/uncle-bay/world ONLY|World59117 frozen/product HOLD; architecture/model/props accepted, native chair PASS. Không tiếp product sau recovery.|
|04 Rig/UI|flashlight/ andui/|N7 yaw fix reviewed/accepted: preserve base yaw during contact translation, exact one-line diff. 8/8 rig tests; 56/56 full Uncle Bay suite; strict tsc0. Source held after handoff.|
|05 QA|Tests/e2e/qa; README final reviewer|Native6/12, earnedN7stage4/cells1; target regression13/13 within 56/56 full suite. Root released native QA to resume from earned N7stage4; do not replay completed nights. No build.|
|Root|Audio/assets/config/package/entry/build|55 unit/build/NSIS/strict offline smoke PASS; installer/hash/verification.json có thật. Giữ dev/source; full source journey còn chờ.|

## Mốc
S0 SAFE/archiveGO ĐẠT. S1 exactcontract/00read/GO ĐẠT.
S2 ĐẠT actual main/house/hand controls and opening audio; current additional art quality gate pending, not whole-game acceptance.
S3 ĐẠT source freeze/full unit/typecheck/guarded build/NSIS; CHỈ Root build/dist.
S4 MỘT PHẦN: packaged offline/hash ĐẠT; actual source 6/12, current earned N7 stage4. N7–N12, full ending and remaining native checks are still in QA; chưa nghiệm thu toàn game.

## Điểm cần theo dõi
-Root correction: giữchìakhóa táisửdụng;regression lock→unlock→lock→unlock,khôngtiêuthụrồisoftlock.02đãnhận/01+05đãbáo.
-'exterior-safe'=true chỉquaearnedstep trướcmandatoryexterior;unsafeopenwarnthenfailure.01đãnhận.
-House12mwidth cần3gian/phânkhu/đồđạc domestic,khôngempty84m2hall;03đãnhận.
-Coreauthority torch/charge/cells/timestamps;worldroomlights độc lập. Lensposition/direction thật,shadow/beamclipping/exposurefixed.04GO.
-Audio exactS1semanticcue/voice interfaceRootđãimplement;RootChromecomponentdecodegesture/listener/mute/pause/dispose0errors,khôngnhậntoàngame/voiceactingquality.
-AssetBASE_URL/document.baseURI relativefile://,không/publicURLabsolute.
-OldV2tests/build khôngchạylại. Newconfigs tsconfig.uncle-bay.json / vitest.uncle-bay.config.ts / playwright.uncle-bay.config.ts. Dev5174Rootgiữ;entryRootswitchkhi02mainthậttồntại.


## S1 delta/actual outputs
-Root audio.ts exactS1ready;38 local syntheticVN WAV/172.5s +14SFX,manifestdurations/provenance. RootChromecomponent andElectron file://audio fetch/decode passed;notpackagedgame/voiceactingqualityclaim.
-02main.ts actualexists,8→11ownstate/rule/collisionpasses;retainedkeycycleRED→GREEN. Audio startup order/duration reviewRoot→02 active;mainFIFOonly,no duplicateaudioqueue.
-Pickup sharedflags published02→01/03: cells picked:night:targetId;keyshidebyinventoryandretain;photo/docstay;authoredcellsreplace+1;earlypickupnotdouble;startnotreplayedContinue/retry.
-Rootentryholds untilworld/rig/UI andcontentNIGHTS/EVIDENCE present.01askedfirstcoherentnight export,03housefirst,04rigfactoryfirst. S2chờactualrender;khôngstubproof.

## Review corrections — do not reopen false issues
-Root measured actual finger normal dot +.99527..+.99999; current winding already corrected. Earlier assumednegative was retracted.04/05 received correction,no redundantflip/retest. Lit07image oldercomponent snapshot;actualhouse readability/thumbcontact remainvisualreview.
-Root/00 read N12:seven real prioractions/truth/evidence/altarwater/photo/door/light thenearnedrest with7prereqs isvalid.05asked replace arbitrary rest-token ban withbehavioral early-restfail/earnedendingpass;01canon unchanged.
-01asked exact visualstateflagmap→03 (photo returned/water offered/chair/figure) toensureworldactions notsubtitle-only. Firsthousefactorystillpriority.

## S2 critical path / active reviews
-All factories now present except world/index.ts;03last audited command was expectedRED missingindex,notOS206.00 requested bounded firstcoherent real house export at nextsafe boundary beforecosmeticpolish,no writertransfer/mock.
-Root near-wall ACTUAL component bug: camz-2.85/doorfront-3.175/bodyclear.325 butlens/lightz-3.5649 behinddoor;04ownswhole-rigretract/pose withopaquecontact,notcolliderfilter/handhide/brightnesshack. Exactroot08case/script relayed. Winding remainspositive/alreadycorrect.
-UI/index76 nullable snapshot04;main immutablecopy anddoor-gapfocus18ownregressionsgreen02. Missingworld implicitany isdependencyfallout,not7separatenewbugs.
-QA05cap100onqueuedmessage,00nativecompact sameUUID inprogressPTY50797;no newthread. Afterrecover:restendingbehavioralcorrection,rignearwall+actualhouse tests,notV2 orcompletedcomponentreruns.

## Current readback — 2026-11-29, 15:41 local

- QA05 same-UUID compaction completed in107s with no error; native viewer exited0. Unfinished Uncle Bay QA resumed; no new session or V2 replay.
- 01 published12 nights/75 authored steps,16 evidence and38 voice lines. Its Rules preflight is component evidence only. Meaningful final rest is valid after earned actions/prerequisites;05 is replacing the invented token ban with behavior checks.
- 02 own18/18 regressions plus strict core/content typecheck passed. Main immutable snapshots, target focus, reusable keys and startup audio sequencing are ready for actual integration. Body radius.23/colliders/sweep remain unchanged.
- Root retested only changed rig near-door08: lensZ -3.09362 remains on player side of doorfront -3.175, intensity160/exposure1, zero errors. Joined hand/torch visibly retracts and door receives light. Physical component bug resolved; full-house approval remains pending.
- Only missing real factory at this readback is world/index.ts.03 remains sole world writer and is publishing a bounded actual first-night house/rooms/doors/targets candidate before late-prop polish. No mock, writer transfer or claim that all12 nights are ready.
- Root holds entry/build/dist. Once real world exports, root switches entry and captures the first actual house/hand view;02/05 then test actual new-game inputs. Uncle Bay actual route is still0/12, no earned save or installer0.3 acceptance yet.

## First real world candidate — 2026-11-29, 15:47 local

-03 fileChange completed: src/uncle-bay/world/index.ts,50,124 bytes,15:45:33.00 read imports and actual createWorld return with scene/spawn/targets/colliders/occluders/update/dispose. Root/02/05 notified immediately; candidate is not stable or accepted12-night geometry.
- Current-operation audit found the completed write. Native viewer was only opened for inspection, then detached with /quit exit0; NO Esc, compact, interruption or writer transfer occurred.
- Root owns the entry switch and first actual house capture.05 independently confirmed index.html still pointed to old entry at15:47 and did not load it.03 owns immediate world diagnostics;02 tests main controls after root entry GO;05 owns actual night journey.
-05 corrected earned-ending component run passed5/5 exit0: early rest cannot end, earned N12 sequence reaches ngu-yen. Evidence: docs/qa/uncle-bay/content-ending-component.log. This uses explicit truth/key preconditions and is not an earned browser save/route.

## First actual main and earned night

-Root new main report: menu→playing Night1, actual W/F/mouse look/Pause, zero pageerrors or game asset failures; opening knock2.25s and Vietnamese arrival voice4.764s started via native audio.00 read report and viewed03-house-torch-on.png. Main works at first-scene scope; this is not stable12-night or packaged proof.
-Actual house view rejects hand/torch readability: almost black even FON.04 owns fixed local/material readability without F-dependent room exposure/ambient; previous physical near-wall fix remains passed. Root confirmed missing roof gable infill between wall2.65 and ridge4.02;03 owns actual geometry plus tuple-type diagnostic. No cosmetic overlay or global F brightness workaround.
-05 actual N1 passed7 authored steps in35s, zero pageerrors/HMR and unchanged run hashes; actual-night1.log/json and earned-night-01.json retained.00 read test log/profile. Actual completed1/12, not component traversal.
-N2 reached stage5/6 then source index.html changed/full reload (favicon edit); zero pageerrors. This is a candidate source interruption, not product regression. Legitimate night2-stage5/completed[1] profile preserved for Continue, no replay of night1.05 now preserves immutable per-run/per-night audits and main-frame navigation events.
-02 traced browser favicon.ico404 only; root added bundled local identity favicon. All eight game/audio requests were200. Root entry/assets should remain stable for journey after current03/04 fix batch. No build or0.3 installer acceptance yet.

## Earned progression2/12; source window pending

05 finished N2 from legitimate partial checkpoint; immutable runs/2026-11-29T08-52-18.561Z-earned-night-2.json and earned-night-02.json preserved. Actual completed2/12. Next attempt saw a second main-frame navigation during current world source patch and stopped safely; no product regression claimed.05 holds N3 until03/04 current batches checked/published and00 source-window GO. Root entry/public/assets frozen.03 actual patch15:53:39 changes tuple spread to explicit components; diagnostics/roof review still pending.04 viewmodel readability correction pending. No replay of completed nights or broad opening stages.

## Current correction batch and test boundaries

Root full isolated noEmit now exits0 after03 tuple fix. Actual source49,217 bytes at that check. Remaining architecture review confirms missing living exterior sides x≈±5.91,z0..7 and gable infill;03 owns real walls/windows/colliders, preserving useful routes. Root factory-copy light study at fixed exposure1 suggested hemisphere≈1.4/practical8–15 as calibration starts, not canon. Root made no product changes in that study.

QA world-actions component first run4/4 RED: cup placement, chair shift, offered water and dawn.00 read tests/source and confirmed missing corresponding flag consumers;03 must supply physical consequences.05 is correcting two over-specific fixture assumptions (cup hierarchy; held kitchen bowl can remain absent after transfer), preserving original RED and semantic checks. Component gaps are not claims that browser reached N12. Native2/12 progress does not equal visual acceptance.

No active QA browser/command during HOLD. Latest legitimate earned-night3-start.json has night3/stage0/completed[1,2]. Continue from it after source-window GO; no replay of completed nights and no fabricated save.

##04 ready; world remains current source-window gate

04 completed fixed viewmodel-only material indirect fill, independent of F and room lights, no scene light or exposure/ambient edit. Candidate ready15:56:22 local, own rig7/7 and strict noEmit0; changed actual Night1 images/report have zero page/shader errors.00 read source scope and viewed new03-house-torch-on.png: grip/fingers/aged torch now visibly distinguishable. Root notified for independent judgment; this is not final hand approval.04 idle, no command and no further edits during journey window.03 finishes architecture/light/physical-effect batch;05 holds earnedN3.

## Independent hand acceptance

Root viewed actual fresh-native hand-off.png and hand-on.png in test-results/uncle-bay/main-inspection/2026-11-29T08-59-02-527Z: skin/fingers/grip and worn green barrel/caps clearly visible lower-right, center clear, brightness consistent while F adds real receiving-door hotspot/beam. Zero errors/missing assets. Current hand visual scope ACCEPTED.04 remains idle/source held; no further old rig/winding/near-wall reruns. This accepts the viewmodel, not the whole house, physical story effects,12-night route or installer.

## Architecture batch A checked; physical batch B in progress

03 published real living side walls/louvers and front/rear gable infill with fixed hemisphere1.4. Source52,292 bytes16:02:42; own full isolated noEmit0 and5/5 world tests passed (00 read actual command results). Root informed current affected house candidate can be reviewed; source not final because03 is implementing8 physical state consumers next with regressions.05 remains held at legitimate N3 checkpoint;04 accepted/source held, root entry/assets frozen. No production build yet.

## Authorized worker06 / safe concurrency —2026-11-29

User explicitly authorized exactly one Content Improvement Specialist worker06 under Lead01, no new Lead. Actual create_thread UUID01a2269e-5a31-7852-8aef-8ae9e9a61184. Brief UB-06-CONTENT-REVIEW.md and precise lease existed before create. Only write docs/uncle-bay/content-improvement-review.md; no canonical/runtime/audio/other01-doc edits. Original Chief+five Lead UUIDs preserved; workers recorded separately in agents.json.

Validation UB-06-VALIDATION.json exited0:5Leads/1worker/7uniqueUUIDs;83files checked,0effective lease overlaps/unowned;12unique tasks with exactenum/deps and no cycle. Only new-file exclusion added to01 broad doc glob; all preexisting files keep ownership. Dynamic worker/Ready dispatch/single-writer/dependency/AC/deliverable/status rules are in ORCHESTRATION and ledger.

Actual inventory at dispatch:03 world B active,06 review active;01/02/04 idle,05 idle/nativeHOLD earned2/12 with legitimate N3stage0/completed[1,2]. New dispatch count1; two independent active specialistbranches03+06. No duplicate filler work or old-stage reruns.01 review task waits06 output and will use its own decision document; any canonical integration must respect frozen voices/source window.06 review is NOT a dependency of root release/B/QA. Root and ORCH requester notified actual UUID/checks. Existing original game goal continues.
## Safe parallel dispatch inventory

User requested useful independent work, not duplicate utilization. Existing five content tests cover references/ending; state tests include generic save plus an uninterrupted75-step Rules preflight. A distinct uncovered invariant is serialize/parse/continue at every settled authored checkpoint without replaying night.start. UB-05-SAVE-PREFIX-AUDIT was recorded Ready with precise test/log/JSON paths under the existing05 writer lease, then dispatched after actual idle verification. No world/native/browser/earned-profile writes; native source GO takes priority.

Root independently requested UB-02-CONTACT-PROPOSAL: bounded read-only analysis of current world/root contact artifacts, output in thread only.02 idle was verified before dispatch; no source writes or world lease transfer.03 owns actual contact fixes.

Actual inventory after dispatch:03 world B,06 content review,02 read-only proposal,05 test-only audit active concurrently =4specialist branches. Two existing sessions newly dispatched at this step; total new work dispatches since worker request3 including the single06create.01 and04 remain idle with no duplicate filler job. Native N3 and production release remain blocked by coherent world B/contact/physical-effects checks.03 reported temporary patch execution environment error;00 requested exact output/shell availability/readback before any retry, no new session or source handoff.
## Contact execution recovery and completed independent audit

Root independently accepted architecture A from actual native review at test-results/uncle-bay/main-inspection/2026-11-29T09-36-06-344Z: roof infill/side walls/louvers and F-independent warm practical readable, errors/missing empty. No further A polish requested. B contact/pivot/support/altar arrangement remains the source-window gate.

02 read-only proposal uses immutable snapshot docs/coordination/snapshots/UB-02-CONTACT-2026-11-29T09-37-19-693Z, source04322562/60511B. Source already contains lower legs .54m with computed shinY .06..60 and shoe0..08; old16:28:53 PNG alone cannot prove current shin gap. Proposed seat pivot P[2.70,.80,3.45], rebase localx-.38 and common hip/knee/ankle joints;03 remains implementation owner. Native LOS still needs targeted05 case.

Root conditionally authorizes narrow temporary root execution only after03 explicitly confirms no in-flight write and releases execution lease for an agreed03/02 patch; NO transfer has happened. Actual audit sees03 completed Get-Content world.test.ts exit0; a PS7 -Encoding Byte error is a command-parameter failure, not evidence of missing backend. Exact previously reported unavailable-tool error is requested, not invented. If shell works03 keeps own write.

05 independent save-prefix audit is Done: actual log/JSON read,1/1 Vitest exit0/scoped tsc0;75 authored+12 fresh-night checkpoints=87 unique IDs,87 parsed suffixes match final earned state,11 night-complete+1 ending,4 input hashes unchanged. Public Rules actions with mock perception; no world/main/content/profile/native writes. Actual earned native remains2/12, latest legitimate N3stage0/completed[1,2] HOLD. Historical4 concurrent branches recorded at09:38Z;05 audit now finished, so that snapshot is not a claim of4 currently active branches. Exactly one authorized worker06 remains; no new dispatch or lease expansion.

## New authorized bounded art pass and review handoff

Root supplied UNCLE-BAY-ART-POLISH.md;00 read fully and applied installed3dviz object/contact/gameplay-view guidance.03 existing active parent steered to finish B contact fix, then bounded Chú Bảy/tea/chair/altar/wood-door refinement.04 actual idle verified then UB-04-ART dispatched for hand/torch shape/joints/grip/trim refinement. Prior04 visual acceptance is preserved as before evidence, but new user request reopens this scope. Mechanical lens/F/battery/beam/retract/light behavior stays authoritative. Existing source leases unchanged; root owns any skill installation, no new dependency/thread/build. Native N3 HOLD continues until BOTH coherent03/04 handoffs; no broad opening or completed-night replay.

06 review file read: five prioritized proposals, all38 distinct ub-IDs present in content.ts, canon/voice text frozen, no runtime claim. Worker task Done, same UUID idle.01 idle verified then dispatched only content-improvement-decisions.md to accept/defer/reject/future tests, no source/cue/voice edit and nonblocking release.02 numeric contact task Done and result recorded verbatim UB-02-CONTACT-RESULT.md. Actual new work dispatch this phase:04 art and01 Lead review; active03 receives steering within existing parent. No second world writer or additional worker.

##03 execution recovery — same UUID, no writer transfer

Native viewer66673 confirmed reasoning-only with no pending source command. Esc returned same thread idle/interrupted/errornull; no source write interrupted.03 explicitly acknowledged shell works and exact local errors: git-not-repository, wrong src/uncle-bay/index.ts path, PS unsupported Encoding Byte. Backend failure claim is not supported.00 resumed the existing contact task with numeric proposal and a concrete source-patch milestone; no compact/new session/model change. Viewer /quit+Win32Enter exit0 detached safely; running work continues.03 retains sole world lease, conditional root execution is not activated. Runtime target may follow actual wood/prop while contract constants stay unchanged; never leave a floating target just to preserve initial anchor. See UB-03-RECOVERY-RESULT.json. Root notified.

## Lead01 review accepted; current active implementation03/04

00 read87-line content-improvement-decisions.md.01 accepts future scoped evidence/cue edits N8,N10 conditional,N12; defers N1 trigger relocation pending actual framing to avoid post-dwell pop-in, and N4 nonlinear order because current stage machine is sequential. No source/cue/voice changes authorized or applied in this review. Current content SHA256951578aa4506d6a7ed06cc0ae6b8c3ca44f9e3d33647b76b933b89782a435128 matches prior audited input. Worker06 result and Lead01 decisions are Done, nonblocking art/QA/release. No additional job dispatched to idle01/02/05/06.03 recovery now produced an actual completed world.test.ts patch for contact regression; this is execution progress, NOT product contact fix or green test yet.03/04 continue their distinct runtime scopes; earnedN3 HOLD.

## Actual contact source milestone

00 read world/index.ts after completed03 patch:60,941B, modified16:56:22 local. Actual code now has chairPivot[2.70,.80,3.45], chairReadpoint[.32,.57,.24], child rebase-.38-D, runtime target transform from pivot/readpoint/angle, altar-leg height.90/localY-.70. This is concrete runtime progress after recovery, NOT acceptance of remaining pose/altar/contact tests or images.03 sole writer continues. Root notified; earnedN3 HOLD and root build gate unchanged.

## Useful parallel character factory / latest user autonomy

03 explicitly agreed createUncleBayModel(materials)→group/torso/head/hair/trousers/limbs and confirmed no character rewrite.02 idle was checked, exact NEW src/uncle-bay/art/uncle-bay-model.ts lease/brief recorded, actual dispatch delivered under03 art parent.03 alone handles world/contact/furniture and future minimal factory hook;02 no core/scene/state/light/audio writes. Task graph now19 IDs including pending model hook; no additional thread created. Latest user authority allows useful autonomous Lead workers/tooling across areas; TEAM/ORCHESTRATION/agents policy minimally updated, original UUIDs and source owners preserved.

04 new art READY/FROZEN16:59:19:8/8 ownrig/type0,changednearwall .325m at0/+.6/-.65 pitch; actual final gameplay off/on/down/up/press reporterrors/shaders empty.00 read49-line ART-HANDOFF, currenthashes and before/after images; root independent new-art judgment remains.04 source held, not another active writer. Active art source branches now02 model and03 furniture/hook; no idle filler job.05 earnedN3 HOLD until coherent integrated03/04 source and acceptance.

## Root accepted new04 art scope

Root independently read ART-HANDOFF/current fullhashes index27eac461/geometry2abae548 and viewed supplied same-angle actualFON before/after plus final OFF/down/up and nearwall component/report. Curled fingertips/nails/thumb-switch/body-ring improvement visible; F-independent hand brightness/receiving light retained, no clipping regression apparent.04 new art and parent rig/UI Done/frozen; no unchanged stage rerun. This is independent visual judgment of04 captures, not a new root native playthrough or whole-game approval. Remaining gates03 furniture+02 character factory hook/affectedmodel QA→earnedN3–12→root package.

## Root new read-only audio quality audit

00 read test-results/uncle-bay/audio-quality.json checked10:08:18Z:38voices/14effects,53files total, errors[],nearFullScaleSamples0. One warning is unused pilot voice-door-intro.wav outside both runtime manifests; root will archive that file only in final quiet pre-packaging window, not during earned QA. No audio/public/core edits or HMR in this audit. Signal/metadata checks do not judge synthetic naturalness/human acting or packaged playback. This is a new scoped read-only audit, not a replay of accepted startup/audio stages.02/03 remain focused on art.

## Character factory published;03 integration GO

02 published/froze only src/uncle-bay/art/uncle-bay-model.ts17866B SHA2569324b30d42d797f9ecf1a91fe1d3ea1049653b4fc5f8d75e00ad53fb0065cd90;00 verified actualfile/hash/typedinterface. Same agreed factory and native arm.56/leg.62/shin.54/shoe.08; own strict0 and in-memory finite/normal/UV/ref/hierarchy/sharing checks0.80Mesh/8099tri/47geometry/16materials. These are module measurements, NOT gameplay visual/contact approval.03 actualMODELGO delivered: minimalhook,all descendantMesh shadow/occluder registration/disposal,keepfiguresibling/removeoldplaceholder,actualstanding/seatedviews/affectedchecks.02 sourceheld,04 acceptedheld;03 furniture/hook is current integration gate.05 earnedN3 unchanged/HOLD.

## Root actual9324 model review — bounded revision OPEN

Root independently rendered initial9324 factory at test-results/uncle-bay/character-review/2026-11-29T10-13-30-629Z,errors0/hash unchanged. Face/hands/clothes improve but upper arms visibly detach at shoulders; world outward arm rotations will not close it. Collar/pocket dark diagonal surfaces need actual clearance/normal/intersection diagnosis; small nose softening only, not broad redo. Factory is NOT art-accepted.02 idle checked then UB-ART-MODEL-01 dispatched under same exact single-file lease/API/native dimensions; no world/core/light writes.03 continues furniture/minimalhook, not duplicate geometry fix. NativeQA sourcewindow remainsclosed; fourthart captured unchanged stages stayDone.20tasks now, no additional thread.

## Root FFF42 props review — bounded two-item correction

Root stablehash/0error props-art-review/2026-11-29T10-17-19-117Z shows visible Lathe teapot/small-cup/tray/woodwork/hollow-water improvement. Remaining actual issues: favorite chipped cup .219m wide/.176high dominates tea set and bottom.7575 buries1.25cm into traytop.77; raised tray rim intersects battery-living cylinders. UB-ART-PROPS-01 dispatched to same03 world owner for coherent scale/support/clearance+target follow, no broad new polish or actor/core change.02 alone fixes actual model shoulder/collar-pocket issue. QA window staysclosed until coherent joint freeze.21tasks; no new thread or lease overlap.

## Revised actor111c ready for changed-view review

02 actual revised/frozen file19841B SHA111c39705dd3865456ded862d498cac5a785e0052c16d96ef87b0b359499e890 verified00.24/24 shoulder overlap witnesses bothpose refs; collar/pocket4416 samplesmin+2.735mm vs old-6.438mm; noseZ.186→.172. API/native lengths unchanged,scopedstrict+geometry0. Newmetrics addressrootactualfinding but are not visualapproval. Root/03 notified latestMODELGO;02held,03furniture+hook gate.

## Root111 component geometry accepted

Root changed standing/portrait views accept111 shoulder joins/refinedface/hands/clothes. Old negative garment clearance was real and fixed. Remaining regular neutralfixture stripes were zero-bias self-shadowing, proven at diagnostic10:28:18-137Z using forced shader refresh/shadowOFF; not another actor geometry bug.02 factory remains111 frozen, no reopen or productshadow disable.03 sittinghead/hair clearance and finalprops/checks/views remain; actual house lighting/native judgment separate.

## Root final14c/111 component acceptance; flat wet-stain finish only

Root final-art-component-review/2026-11-29T10-32-48-225Z stable0errors accepts mainactor/props geometry: clearjoinedface/feet supported, cup≈10cm bottom.77, battery clearsrim, hollowwater/altar separated. One tiny samebatch fix remains: old-water-ring raisedTorus→flat nonshadowing/nonoccluding RingGeometry(.035,.045,24),local[.13,.121,.12],+Y,preserveflag/name.03 tasked thenaffectedcheck/coherentfreeze; no broadart. Conditional QA brief UB-05-ART-RESUME.md prepared, NOT GO until explicitwriterfreeze/hash. Occupiedchair existingcase then automaticearnedN3–12, actualnightlighting/native acceptance separate.

## Audited source freeze and actual05 GO

Root explicitly removed ACK-only gate.03 last actualRing command exec-7bcf40b4 completed focusedtest exit0 after complete source patch, then genuine session_turn_limit_exceeded100 failedinactive/no in-flightwrite. Native sameUUID /compact36s recovered idle/errornull; viewer15343 /quit detached exit0.03 explicit PRODUCTHOLD issued through recovery: readonlymetadata/handoff only, no productresume/tests/photos. No reconstructed worker ACK.

00 audited world SHA59117dc361b22fb39482a8dc57bd0b9303ea0d3ff618d776c0cffcd0a59fd2f1/64583B before=after; flatRing(.035,.045,24),normal+Y/nocast/nonocclude/nameflag preserved. SOURCE-FREEZE.json stores95 frozen runtime/source/assets/config files; actor111c3970/rig27eac461 verified.02/04held,Root product/assets/entry held during native. Root readonly final suite/output build may proceed; unusedpilotarchive onlyquietlater.

05 actualidle verified then SOURCEGO sent with UB-05-ART-RESUME.md: existingoccupiedchair originalearnedN2stage5 first, then automaticearnedN3–12 fromlegitimateN3/0/[1,2], no extra permission. Nativecount remains2/12 until new actual evidence. Readonlyobservation/nativeinputs only, immutableprofiles/perrunhashes; no oldnight/module replay. Candidateprofile/collision/nightlight gates now testedby05, not componentproof.

## Actual occupied-chair pass; earned route resumed / guarded release build

05 reports occupied-chair native PASS22.3s/exit0, run2026-11-29T10-44-06.184Z:0errors/0HMR/oneinitialnav, sourcebefore=after, originalN2profile and latestN3hash988988B3… unchanged. Actual approach+E inspect usable with actor/colliders/LOS intact, off-step progression unchanged; screenshots show seated bentthigh/lowerleg/readablehand/nightroom, hotspot mayoverbrightface (no filter). This closes prepared native chair gate, not all12nights.05 AUTOcontinuing original earnedN3/0/[1,2]→12.

Root final npmtest55/55 in8files exit0, world59117dc pre/post unchanged. Root guarded releasebuild on held source aborts on productioninputhash drift BEFORE NSIS; build/dist exclusiveRoot. Generateddist may omit unusedpilot only, public/entry/audio unchanged duringnative. Sourcepilots archival waitsquietend. No duplicate worker checks for ACK.

## Native N3 stage2 key approach under diagnosis; installer candidate built

05 actualroute reachedN3stage2 but key approach receivesdrawerprompt insteadstorage-key at4candidates.0pageerrors/HMR,oneinitialnavigation,frozenhashesstable; actualearned-night3-stage2.json and immutable10-45-22trace/log/images saved. Currentroute STOP for fixture/geometry investigation, notyet productbug classification. No runtime writes/filters or replay; completedcount2/12 plus2earnedN3steps.

Root guarded productionbuild/NSIS exit0 (tsc0,Vite21modules709.60kBJS), productioninputfingerprints pre/post equal. Unusedpilot omitted GENERATEDdistonly, publicsource/audio unchanged.0.3 installercandidate exists; actualpackagedofflineverification running. Fullnative12 acceptance stillpending, no finalgamecompleteclaim. NSIS renameEPERM fallbackcopy recovered/finalexit0, notopenblocker.

## Packaged verification harness race, not yet PASS

Root first packagedattempt reachedactualofflineplaying/F/W/localdecoded-audio assertions but strictrequestaudit caught initialJS ERR_ABORTED at deliberate reload. Root preserves initial-navigation-race logs/images and fixes harness by awaitinginitialfileload beforeofflinereload; all failedrequest/pageerror/remote/audio assertions retained. Onlyfailedverification rerun, no game/source/asset/build change. Candidateinstaller130497681B exists; packagedPASS NOT yet claimed. A sourceN3 key diagnostic relay toRoot was rejected during activeCompact (notdelivered);00 retries onlyaftercompact is over, not assuming delivery.

## N3 standing-only fixture limitation resolved by actual crouch

05 tracefirst confirmed drawer open/keyy.9 undercabinet top. A targeted nativeC/look/E probe from preservedN3stage2 passed14.9s/commandexit0,0errors/HMR/reloads/hashdrift; prompt/Rules actually added storage-key to inventory. Actual earned-night3-key-collected.json/latest-earned exported, originals untouched; no state/save mutation or collider/LOS filtering. Initialfailed115MBtrace/log/PNG preserved. Classify standing-only planner limitation, not productblocker; no runtimechange/rebuild.05 AUTOcontinuedearnedcheckpoint, completedcountstill2/12untilN3exit. Root received updatedresolvedmessage after previousrelay failedduringCompact.

## Closed N3 QA input diagnosis — helper timing, not product bug

Root read-only bounds probe found no destination collider within .4m; current body is outside nearby partition.05 measured last10 key hold windows376.5–442.3ms vs requested12–100ms: separate keyDown/RPC-RAF/keyUp tracing can overhold movement.05 switched only the helper to atomic native press(delay); its actual 33.4s run completed N3 and continued through N5.02 read frozen bounds/player/helper/logs only and proposed swept-route steering; no files/browser/tests or product edits. Root default-cache SSR at18:03 may reoptimize dev deps; any actual reload/HMR from that window remains harness context, not a game defect.

## N7 flashlight correction reviewed; native journey resumed from earned stage

- Actual QA remains stopped at earned N7 stage4, completed nights [1–6]. N7 scorch illumination is not a perception mismatch: the flashlight emitter and lens pose agree, and `createPerception().illuminated` evaluates the actual spot direction correctly.
- 04 kept only the base contact yaw during whole-hand retraction; this is the only runtime line changed. Independent reverse-substitution reconstructs prior frozen SHA exactly.
- Root approved one minimal 04-only source change in `src/uncle-bay/flashlight/index.ts`, gated on a real RED first: preserve base yaw during the whole-rig contact translation, retaining lens/light, physical clearance rays, margins, compact fallback, pitch and retraction. No collider, LOS, perception or progression edits.
- 05 added a persisted N7 component test using actual world/rig/perception, exact earned stage4 state/pose and open kitchen door. It checks authored scorch requirements, near/looking/illumination, view-cone alignment and spotlight/lens agreement. 13/13 focused and 56/56 isolated suite passed; test typecheck0. The RED before code was an inline real-component reproduction, not a persisted Vitest RED run.
- Root reviewed and accepted the scoped candidate; 05 may continue native testing from earned N7stage4, preserving N1–N6. Packaged evidence remains first-night only; the 0.3 installer still contains the pre-fix source and will be rebuilt only in root release window after QA handoff.
