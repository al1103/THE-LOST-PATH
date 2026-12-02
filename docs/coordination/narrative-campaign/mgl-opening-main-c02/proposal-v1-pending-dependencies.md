# MGL-OPENING-MAIN-C02 — Đề xuất ngắn cho dependency review/PRE

02 Gameplay Lead · 02/12/2026 · **PROPOSAL ONLY / ACTIVATION BLOCKED / SOURCE STOP**.

Chỉ ghi/tmp; không C02 code/candidate/compiler/test/browser/ảnh/Claude. A02 media types đã bàn giao riêng, không lấy checks A02 làm checks C02. Bản này là proposal chính; design-notes-v0 cùng thư mục chỉ lưu ghi chú mở rộng, không mở thêm scope hoặc acceptance.

## 1. Kết quả, scope và thứ tự

Khi dependencies thật đủ: actual Start lượt mới → **một** opening native3D A/B/C, ba An lines + một childcount → FPS. Film20..25s từ audioepoch; natural Startgesture→FPS20..30s gồm prep≤5s. Skip/error córeason riêng, không kéo chúng cho đủ20s. Continue/Retry khôngautofilm; Resume saufailedentry vào game, khôngretry phim. Không campaign-save/eight-mission/AI/checkpoint locations/quest/art/mix mới; savekey giữ nguyên.

Hai phần PRE/dispatch riêng, owner02, tổng6paths:

| Phần | Exact write set đề nghị |
| --- | --- |
| P02 input lifecycle, trước consumer | core/player.ts + player.test.ts; chỉ attachment/detach/latepointer guards, không đổi attachsignature/move/look/collision/shorttap |
| C02 integration sau P02 | main.ts; mới core/opening-plan.ts, opening-plan.test.ts, opening-integration.test.ts |

Giữ nguyên controller opening.ts/test và rendererfactory/test. Không UI/rig/world/audio/content/config/package write. Root phải PRE đúng bản finalbindings trướccode; khi đổi sharedAPI thì ownercontract-first riêng.

## 2. Dependencies thật, không fake readiness

Đã đọc actual main e4343dbd…; controller7eea686d…; renderfactory637b9a15…; UI79ec6221…; rig4a025587…; world a4709d66…; producer20ff9ee6… và contracts **cac064e55604c5904d498d4bb2796bc1af74fe9ec215abb24cc8edb35488b7d6**.

Dùng public APIs: createOpeningState/validateOpeningPlan/reduceOpening/getOpeningView; getUnlockedCutsceneText; world.prepareRunDoors; rig.setViewmodelHidden; UI.presentation/isPresentationReady/Skip/Replay; pipeline.render(camera)/resize. Không thao tác pivots theo tên, không shadercopy/private-state injection.

B06V1e3bf8cdc…+V2 **16cd7b410910e3398f574c0c81242ee95577758c2b50d734f76bc538d3134a21** actualOVERALLPASS theo03-media-v2-pre-review967235cb…. A02types đãvào contracts. **Mechanism06 đanginflight, chưa handoff; productionbundle sẽnull.** C02 phải bind actualaudiohash/tests cùng approved4clip/audition/provenance/measuredtimeline và actualshot/viewport proof trướcactivation. Numeric B0/B1 không thành natural/child/literal/tail PASS. getTimeline=null hoặc openingabsent không được tạo plan/voice/caption/started giả; audio.startresolved khôngready.

Năm methods B06 hiện chốtgetTimeline/prepare/arm/sample/cancel; nếu implementation đổi phảicontracts→consumer→rebind C02, khôngcast. Replay chưa có publiccurrent-context predicate, phảifalse/OPEN (§7).

## 3. Permission, measured plan và shots

Chỉ actualacceptednewrun tạo freshCampaignProgress qua factory/canonicalvalidator để producer trảcs1. Không castRunState/fake completedMissions/receipt/capabilities. Contextprovisional bỏ nếu begin khôngcommit; earned/autoAttemptConsumed chỉRAM. Continue/coldreload clearpermission; Retry cùnglive-run cóthểgiữearned nhưng khôngautoattempt; Menu/stop/newrun invalidategeneration. Không markCampaignIntroProvided với capabilitygiả hoặc serialize “đãxem”.

Producer phải đúngcs1/3IDs; subtitleText chỉ từboard, không copyAnliteral/catalogtươnglai vào main/audio. Childcaption duy nhất `[Tiếng trẻ đếm ở cuối ngõ]`, localDOMid opening-child-count; không thêm cueVO/AudioCueId/quest.

Helperpure đề nghị composeOpeningPlan(OpeningMediaTimeline) → readonly{plan,childWindow}|null; không DOM/Three/audioinstance/storage/timer. **C02PRE cần duyệt rule biên tập mới:** D measured20..25, cutB=.30D/cutC=.60D, A0→B→C→D; A/B6..7.5s,C8..10s trongoutline. AnA trọnA,AnB trọnB,child trọnC,AnC trọnC sauchild+silence dương, leadAn≥.050s trongD; windows lấy nguyênB06, không trim/stretch/pad/move. Khôngfit→notready; finaledit khác phảiPRE lại. PurevalidateOpeningPlan canonicalizesplan, childkhôngnhét vào3cues.

Private readonlyprofilebinding chỉ sau03/07/QA/Root proof đúng world/render/UI/closeddoor/F-off/viewport/version. Giữ exactposes03, primarylookAtlerp(shotProgress), position/optics cốđịnh; cutkhôngflythrough. Reducedmotion=settings OR OS dùng checkedstaticfallback. Primarythiếuproof chỉchọn fallback nếu nóapproved; thiếu cảhai→failedentry. Không APPROVED=true tựkhai; source/overlay/resize ngoàiproof invalidate. Không mở criteria geometry/luma mới.

## 4. Begin và firstframe handshake

1. Startcallback đầu tiên capture **performance.now ms** trướcawait/preflight; token unique instance/run-generation/counter. Startlặp khiowneractive busy/no-op trướcfreshstate/doorprepare/audio. ExplicitMenu/Continue/Retry/stop cancel→unwind→ACK cũ trướcnewrequest.
2. Clearinput/Q/peek, detacholdplayer; **prepareRunDoors một lần** với fresh/validatedContinue/retryflags trước state/player/input/presentation/savecommit. Absent/false dừngbegin, không update0/fakedt fallback. Throwpartialworld→fatal§7, khôngrender/save nó.
3. Preparetrue mới commitrun, reset publicspawn/torch/time theo beginpolicy. World.update0/rig.update0 đượcprime **trướcownerhold**, time0/F-off thật; khônggọi tronghold. Snapshot sauprime. Save chỉbody/cửa/state thật, không camera/clockphim. Start consumesautoattempt; Continue/Retry normalbegin không requestfilm.
4. Preflightboard/timeline/plan/profiles/UI/mask; thiếu→acceptedrunpaused/Resume, không requestcore bằngfakeplan. Coreacceptedrequest mountpresentation token+Skip, masktrue, independentcameraA0, releaselock/quarantine, UI.update+realreadyquery. Không hidegroup/light/beam hoặc cloneFPSchildren.
5. Gọi prepare(token,T_start) **≤1 trong cùnggesture stack** sauDOM/camera/maskready, trướcawait. Sau callprepare renderA0 sync trướccallbackreturn/microtasks; firstframe cóSkip. Prepare.then khôngfinallyunpause.
6. Readyresult kiểm running/generation/owner/preparing/desiredphase/permission/profile/viewport/UI/wallbudget. SauDOM/renderchecks: explicitsetPaused(false)→guard→arm→guard/status→coremedia-ready(freshperformance.now) **cùngsyncturn**, khôngawait/render/DOMworkdài giữaarm/corecommit. Chỉ effectstartedaccepted ghi actualStarted/T_ready. Armstarted riêngkhôngđủ.

Arm/corecommitfail cancelđúngoldtoken ngay; centralcurrentoutputpolicy quyết gain, không stalehandler mute/unpauseownermới. Khôngresetepoch/deadline/rearm. B06lead50ms nằmtrongD, chỉrollbacklocal trướcgainopen; JS/GCstall saugainopen cóthểphátmộtphần, khônghứa sampleatomic/hồi tố0âm từcoreactualStartedfalse.

## 5. Clock, bounded recovery và hold

Wall **performance.now milliseconds** cho requested/core/deadline/gap/T_start,T_ready,T_fps; mediaelapsed **cùngAudioContext.currentTime seconds** qua B06sample. Không Date.now/rAFtimestampcũ/gameclampdt/wallfallback cho phim.

Mỗigesture prepare≤1; không queue/poll/backoff/rAFretry/timerretry/replacementcontext. Preparing walltick/null và tốiđa1owneddeadline timer từ requestedAtMs+5000; clear khi ready/exit/stop. Timerđếnsớm chỉđặtremainingdelay, khôngprepare lại. Unavailable→currentpreparing abortmedia-error/unwindpaused trongturn/microtask; acceptednativedecode treo vẫn timeoutởfirstlegaltick/timer age≥5000, khôngawaitnativefinally. Bound làlogicalapp, khônghứa JSthreadbịtreo renderđúngwall5s.

Pausedcopy qua ui.toast sauUI.update: “Không thể phát đoạn mở đầu lúc này. Chọn ‘Tiếp tục chơi’ để vào game. Nếu thử lại vẫn không được, hãy đóng rồi mở lại trò chơi.” FocusResume. Resume mới vàoFPSđãrestore/firstdt0, khôngđợi slotfree/rewatch. LateAsettle chỉdrop/cancelA, khôngautoB/focus/gain/caption. Prepare/arm.error dùngreasoncontract; unexpectedcancelled/not-ready/stale trongcurrentowner làmediaerror; timeout dùngcoretick khi wall≥deadline, elsemediaerror diagnostic.

Gameplaygate=running&&!fatal&&coreidle&&!handoffBarrier&&phaseplaying. Trong preparing/playing/returning **zero world/player/advancePlayer/rig/ghost/quest/torchupdates kểcả0**, khôngtiến time/step/playtime/pin/hunt. Cosmeticworldtime cũngfreeze. ActualmainchưaAIruntime, khôngclaimAIghépởđây.

Playing gọi **sample đúng1lần/frame**; cùngsample.elapsed→coretick→view→camera/subtitle vàsample.childActive→caption. Khôngschedulevoice bằngrAF hoặcqueuecuenhảyqua. Null/error/regression/nonfinite/suspended→abortthật; ended<D làmediaerror; coregap>1000ms/age>30000ms giữprecedence. Muted/volume0 vẫnclock/subtitle/logicalchild đãschedulethật. Khôngcaptiontrongprepare/nullbundle/error/afterend; childflag khôngtriggeraudio lại.

Một unparentedPerspectiveCamera upY/roll0/zoom1, khôngdờibody/torch. Cùngpipeline.render(activecamera) cho normal/beauty/nearfar. Resize đồngbộFPSaspect/projection theo viewportmới giữFOV/pose; profileinvalid→paused. Reducedmotionchange chọnapprovedstatic tạiframeboundary cùngsample hoặcabort, khôngresetclock.

## 6. Restore trước ACK và input lifecycle

Snapshot publicplayer.pose + cameraquaternion/up/order/FOV/clip/zoom/film/view, torch/time/step/statefacts/doors/ghost/playtime; maskAPI tựsnapshotmeshflags. Aspect sauresize theo viewportmới. Physicaldoorsgiữbằng **khôngđụng**: khôngworldupdate0/prepare/E/Q tronghold, khônglookupname/copyrotation/Box3 đểchữa. Cóthểobservationalfingerprint publiccolliders/occluders/targets; unexpectedchange→failsafe, khôngmutateprivategeometry.

Returneffect once/reentrancyguard: invalidatejobs+cleardeadline→cancel/silence→restoreFPS/torch/time/mask+clearinputnhưnggiữquarantine→bỏpresentation+renderFPSframe **barriercònđóng, khôngsimulationupdate**→ACKchỉsau restore/renderthật→generation/desiredphasechecktrướcfocus/lock/unpause/finalinputcommit. Oldcleanupvẫnxongdùgenerationđổi; oldreturnkhôngbậtplaying sauMenu/stop/newintent; newrequestchỉsauACK. RestorefailkhôngACKgiả.

FirstFPSframeelapsed0 và **không advancePlayer(0)** vìupdate0 vẫnđổicrouch/pendinglook. Previous=performance.now sauframe, khôngcatchupphim. Normalcomplete/skip→playing/canvas; abort/error→paused/Resume; futureReplay→paused; Menu/superseded/stop caller-owned/none. Ghi actualT_fps/handoffsuccess riêng; watchedToEnd chỉtimeline. Cleanup làm>30s vẫnFAIL, khôngsửatimestamps/receipt.

Capture-phasekey handlers: holdchặngameplaykeys; freshEsc/Enter/Space skiponce preventDefault+stopImmediatePropagation; repeat/initiatingheldkey khôngskip. Keyup initiating/skip/heldcontrols consume rồi nhảquarantine, khôngnativeSpaceclick sauhandoff. Trackoldpointerrelease/click, freshposthandoffgesture mớilook/drag; realUISkip vẫncallbackonce. Suppression clear theo release/click/freshdown, khôngnuốtgesturevôhạn.

**P02PRE riêng:** clear hiệnkhôngreset private dragging/fallback/lastX/Y củaattach. Thêm activeattachment/requestserial/pending guards, idempotentdetachclearclosure/look/taps; latepromiseoldattach khôngenablefallback. Globallockerror chỉenablefallback nếucurrentfreshrequestpending, khôngclaim eventcótoken. Giữactualfreshdeniedrequest→fallbackmousemove khôngcầngiữnút. Khôngđổiattachsignature/physics/shorttap. Main exitlatelock khihold/menu/paused/stop. Sau20s khôngxinlocktựđộnghếtactivation: focuscanvas+hint “Nhấp vào cảnh hoặc giữ chuột để nhìn quanh.” Movementngay; click/draglàlookgesture, khôngStartlầnhai. Namedlisteners/exactremove, playerattachment0hoặc1; sửaanonymouscanvasfocuscallbackđểremoveởstop.

## 7. Generation, fatalboundary và Replay

Everyasync capture instance/run/presentationgeneration+token; check saumỗiawait vàtrước arm/unpause/focus/lock/save/phasecommit. Invalidate trướcsupersede/stopcleanup; stalehandler chỉcanceltokencủanó. Xóa begin.start.then(unpause) cũ; normalContinue/Retry/Resumecompletion chỉoutputkhi samegeneration+desiredplaying+idle. Khôngfinallyunpause. Outputpausedtrueởpreparing/returning/menu/paused/dead/ending, falseởpresentationplaying dẫufuturephasepaused vànormalFPSplaying. KhôngsửaDSP.

Blur/hiddenabortngay→paused, khôngautoresume. Ordinarymediafailure luônResumeđược. Taintedworld/render/restorefailure: cancel/gatefalse/dừngworld-render-rAF, DOMmenuresponsive, khôngsave/render/Resume partialworld/ACKgiả; toast “Không thể khôi phục cảnh. Bấm ‘Bắt đầu’ để tải lại trò chơi.” ChỉfreshFatalStartgesture mới best-effortcleanupallowned rồi reloadlocalapp, khôngautomaticrestart hoặcreplacementgraphchoB06slotbận. Hostfile://reload/cleanup cầnnativeacceptance hoặcRootPREboundarykhác trướcrelease. Stopinvalidate trướcdispose/listenercleanup, callbackmuộnkhôngđổiDOM/gain.

**Replayfalse/OPEN hiện tại:** cầnliveearnedCS1+paused/idle/nootherowner+realassets/plan/UI/mask và **publiccurrent-contextshotpredicate đãproof** actualdoorangles/torch/stance/lights/viewport. Hiệnchưacópredicate; khôngdummytrue hoặcđoánlogicaldoors/getTimeline/producerpermission. Không dùngprepareRunDoors resetreplay. Muốnenable cầnRoot/02/03/07chốtsharedreadonlypredicatecontract vàownerconsumer/PRE trước; UIflag/callbackhiệntạiđủđểđợi. DisabledbuttonkhônglàReplayhoànthành, khôngclaimGPUlifecycle.

## 8. Acceptance và final bindings trước GO

Consumerinventory actual: mainlàworld/player/audio/UI/rig/factoryconsumer, chưacontroller/producer; openingtestsconsumercontroller; producercontenttests; preparedefinitionworld+contract/worldtests; attachmain+playertests; presentationmethodsdefinitions/ownertests; audioexistingmain/audiotests. Trướccode grep **ALLsrc/tests**, giữlegacynamespacekhácnguyên.

P02unit giữfallback/sensitivity/shortWtaps; thêm latepromise/error/detach/reattach/blur/disabled qua publicattach, khôngprivatefieldinjection. PlanunitD20/25/invalid, .30/.60cuts, exactIDs/childC/silence/bounds/noalias.

C02unit publicstartGame()/stop() với modulemocks publicsubsystems+controlledrAF/performance/timers; fixtureapp=null đểkhôngautorun; observeUICallbacks/snapshots/worldcalls/camera/saves, khôngwindowdebugstate/privateclosureinjection. MockkhôngGPU/nativePASS.

Bắtbuộc: firstA0+Skip/masktrướcawait; prepare≤1/startedonce/childonce/muteclock; zeroupdateshold; exactrestore/render-beforeACK/firstdt0nocatchup; complete/firstframeSkip/mỗishot/blur/hidden/gap/error/Menu/stop/supersede/duplicate/stale/lateaudio/oldpointer; reentrantgenerationfocuskhôngunpause; neverdecodetimeoutResume; cancelA→Bunavailable khôngpoll/replacement; lateAslotsettle khôngautoB; Continue/Retryprepareonce,nofilm,nofakereceipts; preparefalse vs partialthrow/fatal; missingUI/mask/profiles/viewport/reducedmotion/arm-corefailure/focusfailure/cleanup>30s. Replaydeniedkhipredicatemissing.

SauGO focusedP02/plan/integration +fulltypecheck/npmtest/UI/diff, Rootbuild; rawcommands/exits/failures/sourcebeforeafter/hashguards. Native05exactPRE/freeze với **productionapprovedbundle**: actual20..25/StartFPS20..30+timestamplogs, ngheđúng3An+childonce/tails/spacing, pointer/Esc/Enter/Space/heldkeys/Skip, menu/resume/Continue/Retry, mute0/reducedmotion/resize, denied/suspended/late/neverdecode, granted/denied/unsupportedlock, repeatedstop/startcleanup vàofflinefile://0externalnetwork. Khôngfixtureflag biếnnullbundle thànhsuccessnative.

Ảnhactualmainopening+FPS bằngcùngfactory/sourcefreeze; agent **mởxemảnh** tổngthể/cận/shot/firstrestore đốichiếuink/cel/chiaroscuro/sepia/subject/UI/xuyên/chìm/tối/torch. KhônggửiClaudeảnh, unit/readPixels/ASR khôngthayVIS/auditoryreview. ExistingP1/Gateskhôngtựđóng.

**Thứtự:** A02đãxong→06mechanismhandoff→auditoryasset/editpromotion→actualrenderer/shotproof/viewportbinding→P02PRE/guards→C02PRE finalbindings→code/fullchecks→freeze/native/capture→07/08nếutớiGate. Khônghỏingườidùngxácnhậnchung, cũngkhôngfakeReadyđểvượtblocker.

Sourceguard dùng finalA02snapshot51paths, loại **đúngpermitted06audio5paths** đangauthorizedinflight;49unrelatedmetadata giữ, inventory38→41 chỉaudioadditionsđượcgiao. Khôngghiđè06hoặccoiauthoritytransitionhợplệlàconflict. **02 STOPWRITE / STOPRUN: chỉproposal/tmp.**
