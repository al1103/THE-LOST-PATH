# MGL-OPENING-MEDIA-B06 — V2, đóng bốn điểm review bằng source thật

Ngày2026-12-02;06; **proposal-only**, không code/candidate/compiler/inference/browser/ảnh/sourcewrite/Claude. Freeze11 đang dành cho nativeQA; chỉ ghi /tmp. V1 `/tmp/mgl-opening-media-b06-proposal.md` SHA `e3bf8cdc537d31abe79ab2888ea7a1ffe123f4d30c51dad03db62a3c801f9c1a` giữ nguyên.

Đã đọc đầy đủ actual `docs/coordination/audio/mgl-opening-media-b06/01-media-v1-pre-review.md` SHA `ecc385e8c6ef6d7f8d730fb80b90a3d2e6431ef1456c8b804b0b116876c487a1` và result SHA `a01efb2c8b335c91aec2d317265965ec59da0ad1c0df138f63469f522d31fe34`:CLIExit0, A02PASS riêng, B06/OVERALLBLOCKED. Không biến việc CLI thành công thành designPASS. Root đã ghi đúng vào ledger. **V2 chưa được Claude duyệt.**

V2 là addendum ưu tiên ở bốn điểm dưới, không viết lại V1 hoặc tự mở lease. A02types và optional `GameAudio.opening` củaV1§3 giữ nguyên byte/design; không thêm method/resultstatus/querybusy/publicdebugAPI. Nonblocking note về trùng3cue literals được xử lý bằng acceptance kiểm equality với actual core/producer IDs, không mở rộng union thành8ID để làm mất exact tuple3An.

## 1. Cap: giữ con số đúng và cung cấp primary proof

Kết luận review `14+3=17` bỏ sót hai reservedgroups; `21` lại cộng hai chế độ bị loại trừ. **Không đổi spec/test theo các số đó.** RuntimeA đang đúng cap16legacy oneshotgroups +3bed =19sources ứng dụng; khi mởđầu giữ owner thì retire16legacy trước4media, nên opening4+3=7. Không cộng thành23,21 hoặc tự sửa REGULAR_VOICES.

Actual `src/ma-giau-lac/audio/index.ts`, SHA `42ca085c09217e5ddc23485a4cbdf6cd7e9d97350d0966bbecb17e2ce5c00ad9`:

```ts
// line27, read-only excerpt
const REGULAR_VOICES = 14;
// lines337–344, read-only excerpt
function admit(id: CueId): boolean {
  if (id === 'map-found' || id === 'torch-toggle') {
    for (const voice of voices) if (voice.id === id) retire(voice);
    return true;
  }
  const regular = [...voices].filter(voice => voice.id === 'footstep' || voice.id === 'interact');
  if (regular.length < REGULAR_VOICES) return true;
  if (id === 'footstep') return false;
  // phần còn lại thay footstep cũ nhất cho interact hoặc drop khi không có victim
}
```

Nhánh337–340 chạy trước regularcount: riêng1map, riêng1toggle; cùngid mới retireid cũ. Regularcount chỉfootstep/interact, trần14. Actual323–331 tạo đúngwind/crickets/frogs và đặtambienceReady, không chứa hai reservedgroups.

Actual `src/ma-giau-lac/audio/audio.test.ts`, SHA `f420cee2e7dfede844651f464125abbe673a85bfe1dd63fb376927ee6a3c7df6`, lines450–463:

```ts
for (let i = 0; i < 32; i++) {
  const source = play(sound, ctx, 'footstep'); if (source) regular.push(source);
  expect(activeOneShots(ctx).length).toBeLessThanOrEqual(14);
}
expect(regular).toHaveLength(14);
const map = play(sound, ctx, 'map-found')!, toggle = play(sound, ctx, 'torch-toggle')!;
expect(activeOneShots(ctx)).toHaveLength(16);
expect(play(sound, ctx, 'footstep')).toBeUndefined();
const replacementMap = play(sound, ctx, 'map-found')!, replacementToggle = play(sound, ctx, 'torch-toggle')!;
expect(activeOneShots(ctx)).toHaveLength(16);
assertRetired(map); assertRetired(toggle);
expect(map.stopped && toggle.stopped).toBe(true);
expect(activeOneShots(ctx)).toContain(replacementMap); expect(activeOneShots(ctx)).toContain(replacementToggle);
expect(activeLoops(ctx)).toHaveLength(3);
```

Test466–478 còn fill14interact rồi thêmmap+toggle→16; mixedburst493–506 kiểmoneshots≤16, sau1s0oneshots/3loops. Đây là **source assertions đã đọc**, không phải test vừa được06 chạy trong Freeze11.

B06 acceptance mới làm rõ trace chuyển chế độ: từ14regular+map+toggle+3loops, acceptedprepare phải stop/disconnect/retire16oneshots trước khi tạo4media; giữ3bed, drop mọi legacycue trong owner. Trong opening≤7sources, saucancel chỉ3bed rồi legacyadmission trởlại cap19. Không queue/replay cue cũ. Caps nói application-owned livegroups/nodes/refs; không bịa giới hạn nativeGC allocations sau disconnect/close. NhưV1, B06 không thay gains/DSP/capA.

## 2. Hai clock khác hệ tọa độ và đơn vị — đặt tên không mơ hồ

**Wall deadline/age/foreground gaps chỉ dùng `performance.now()` theo milliseconds. Audio epoch/schedule/elapsed chỉ dùng chính `graph.context.currentTime` theo seconds. Không so/chênh/cộng hai hệ với nhau.** `requestedAtMs` main capture từperformance.now cùng actualgesture trướcawait; không Date.now. V2 thay mọi từ `now` không chỉ rõ ởV1 bằng tên và API tương ứng bên dưới.

| Trường/tính toán | Nguồn và đơn vị | Consumer |
| --- | --- | --- |
| requestedAtMs, wallNowMs, lastWallMs, deadlineAtWallMs=requestedAtMs+5000 | performance.now(),ms | prepare timeout/cancel timer/arm deadline, core nowMs |
| audioNowSeconds, epochAudioSeconds, scheduledStartSeconds | cùngAudioContext.currentTime,s | 4source.start và audio elapsed |
| mediaElapsedSeconds=audioNowSeconds−epochAudioSeconds | audioclock,s | sample→coretick→camera/subtitle/childflag |
| T_start/T_ready/T_fps | performance.now(),ms | main/native Start→FPS20..30s; không thay media elapsed |

Pseudocode contract, **không candidateimplementation**:

```ts
const wallNowMs = performance.now();
const deadlineAtWallMs = requestedAtMs + 5000;
// finite/monotonic checks chỉ trong wall domain
if (!finite(wallNowMs) || wallNowMs < lastWallMs) failClock();
if (wallNowMs > deadlineAtWallMs) failPrepareTimeout();

// Chỉ sau actual prepared/context/UI/camera/owner ready và within wall deadline:
const epochAudioSeconds = graph.context.currentTime;
source.start(epochAudioSeconds + cue.startSeconds);
// sample không đọc wall time để tính tiến độ media:
const audioNowSeconds = graph.context.currentTime;
const mediaElapsedSeconds = audioNowSeconds - epochAudioSeconds;
// finite/nonnegative/nondecreasing trong audio domain, không clamp hoặc wallfallback
```

Timer đặt delayms từ `deadlineAtWallMs-performance.now()`, callback kiểm lạiwalltime. Callback đến sớm thì chỉ đặt lại remainingdelay; timer đã tới `wallNowMs>=deadlineAtWallMs` xử lý timeout nếu vẫn preparing. Readiness/arm ở equality5000ms chỉ có thể thắng nếu xử lý trước timeouttick/timercallback, nhưcorev3; `>5000` không đượcready. Media running/ended dựa audioseconds; mute/volume0 không chuyển sang wallclock. Sourcefirstcuelead.050s là windowoffset trong plan20..25s, không đổi thành50ms cộng thêm vào deadline.

Acceptance đơn vị độc lập: fixture wallNowMs=100000, context.currentTime=12.5, cue.startSeconds=1→scheduled13.5s (không100001 hoặc12501). context=13.0→mediaelapsed.5s, dùwallNowMs là100200 hay100800; hạnprepare vẫn105000ms. context bịsuspended hoặcaudio clockhỏng→clock-error, không dùng wallprogress để “cứu” hình. Tests của corev3 về5000/1000/30000ms không đổi. Không chạy test/clockprobe thật ở lượt proposal này.

## 3. Cancel trước cached-pause earlyreturn: đã cóởV1, làm rõ bằng pseudocode và test

V1§7 đã ghi: “setPaused(true) khi armed/playing phải cancel media ngay (kể cả pause boolean đãtrue do caller sai) **trước legacy early-return**”. Đây **không phải logic mới** hoặc công việc đã sửa; V2 làm nó thành thứ tự code/test không thể hiểu khác. Sourcehiện tại399–404 chưa cómedia, bắt đầu bằng `if (paused === value) return;`; B06 sau GO mới thêm check ởtrước dòngđó.

Pseudocode index integration:

```ts
setPaused(value) {
  if (value === true) {
    // private controller, không thêm method public trong OpeningMedia
    openingControl?.cancelArmedOrPlaying();
  }
  if (paused === value) return;
  paused = value;
  // existing gain20ms / activecontext / clearGraph behavior giữ nguyên
}
```

Private `cancelArmedOrPlaying()` kiểm media status. Armed/playing→invalidate+silence+cleanup đúngV1; preparing/idle/ended→không tự hủy decode. Nó không unpause hoặc tự đổiGamePhase, không phát coreevent/receipt; main chịu reason/unwind. Kể cả gainramp không cần ghi lại vì cachedpausedđãtrue, cancellation vẫn phải chạy. Pausefalse không rearm/cancel/rebase opening.

**Dedicated test bắtbuộc**, không tự tạo API debug hoặc sửa armcondition để dựng case dễ:

1. Test index bằng internal worker-module mock/bridge fixture: ban đầu workerinactive; gọi `sound.setPaused(true)` để cachedpaused thực củaindex=true; sauđó testdouble worker báoarmed/playing (mô phỏng inconsistent internalstate/race theo yêu cầu phòngvệ); gọi `sound.setPaused(true)` lầnnữa. Assert privatecancel được gọi đúng1lầntrướcearlyreturn, dù không cógainrewrite; khôngcreate/rearm/unpause. Đây là fault injection qua testdouble, **không claim public validsequence hiện tự tạo trạngtháimâu thuẫn đó**.
2. Tách một real-worker test: preparevalid→callerexplicitpausefalse→arm→pause true; assert4media sources stop/disconnect/buffernull/handlernull, childfalse, samplekhôngplaying/endedgiả, timer0. Bed và legacy gainpolicy giữ.
3. Preparing outputalreadytrue→setPaused(true) không hủy pendingdecode; null/absent bundle không tạo context. Repeatedpause không làm cleanuphai lần hoặc thayepoch.

Actualindex khởi tạo `paused=false`, khôngphải mặcđịnhtrue; testbước1 chủ độngđặttrue. Không dựa ví dụ thiếu chính xác củareview để sửa defaultstateA.

## 4. Unresolved native pipeline: không hứa settle, recovery ứng dụng đóng rõ

### 4.1 Những điều không thể hứa

Resume/digest/decodeAudioData là native promises có thể không settle trong thời gian hữu hạn. B06 **không có hard abort cho các phép ấy**, không hứa chúng settle trong5s/600s hoặc một khoảng thực tế nào. `cancel`, timer, dispose và token invalidation chỉ hủy quyền/logicalresult và nguồn phát ứng dụng đang sởhữu; không biến pendingnativepromise thành completed/cancelled ởbrowser. Không gọi `dispose()` rồi tự tạoAudioContext/GameAudio mới để lách cap hoặc cho rằng nativejob cũ đã hết.

Một nativepipeline bịtreo có thể giữ reservedslot mãi cho lifetime này; điều đó được thôngbáorõ và testđược. Trò chơi/phímđiềukhiển không được treo theo nó. Memory/node bounds nhờ không nhận pipeline mới, **không nhờ giả định settlement cóhạn**. Không hứa chọn retrybackoff cóthểchữa được nativehang.

### 4.2 Public logical result tách khỏi native operation

Privatepipeline slot tồn tại tối đa1. Publicprepare result là một deferred độc lập settleonce, không đơnthuần trả `await nativePromise` rồi chờfinally mới cleanupUI. Timer/corecancel được phép settle publictimeout/cancelled dù nativeawait cònpending. Nativework cònpending vẫn giữslot; khi thật sựsettle thì checkgeneration, bỏlatevalue/refs vànhảslot, khôngready/unpause/startsessionnào.

Pseudocode vềownership, khônggiới thiệuthêmexport:

```ts
prepare(token, requestedAtMs) {
  if (sameCurrentToken(token)) return copyOfExistingPublicResult();
  if (hasOtherOwner() || nativePipelineSlot !== null) {
    // synchronous decision, already-resolved Promise, không await/cancel/queue mới
    return Promise.resolve({ status: 'unavailable' });
  }
  // Chỉ lúc slotfree mới accept owner + reserve slot + timer + nativework.
  // Cancel/timeout settle public waiter independently of native settlement.
}

cancelCurrentLogicalAttempt() {
  invalidateGenerationFirst();
  settlePublicOnce({ status: 'cancelled' });
  clearOwnedPrepareTimerAndScheduledMedia();
  releaseLogicalOwner();
  // KHÔNG nativePipelineSlot=null nếu native promise cònpending.
}

onActuallySettledNativePipeline(itsSlot) {
  dropStaleDecodedValueAndReferences();
  if (nativePipelineSlot === itsSlot) nativePipelineSlot = null;
  // Không auto-retry/resume/arm callback cho caller cũ hoặc sessionkhác.
}
```

Timer khi hếtpreparebudget settle `{status:'timeout'}` thaycancelled; caller/coretimeout precedence vẫnnhư§2. Không đổi result types đãA02PASS. Nếu readypublicđãsettle màdeadlinehếttrướcarmsuccess, arm phải rejecttheowall/deadline; không bịa ready mộtlần là quyền phát vôthờihạn.

Busy/unresolvedslot check chạy **trước** outputpause/retirelegacy/start/resume/digest/decode/nodeallocation. Một gesture thử lúcslotbận không làm im tiếnggameplayđangchơi hoặc tạo contextnguồnphụ; trảunavailable ngay. Duplicate của currentpreparingtoken dùng1attempt/1deadline, khôngreset5s.

### 4.3 Contract C02 bắtbuộc, không để “defer” mơ hồ

Đây là acceptance/debt choC02PRE/implementation sau này; B06 không tựviếtmain/UI. Quyếtđịnhrecovery đãđóng:

- **Không queue, pollingprepare, exponentialbackoff, rAFretry, timerretry, autoStart/Replay saulate settle hoặc await nativepromise để mởinput.** Mỗi actualStart/Replay gesture được gọiprepare nhiều nhất1lần, đúngunique token.
- Busycheck trảunavailable trong cùngturn/microtask,0nativework. Main xử lý resultmộtlần: nếu vẫn đúngowner/preparing thìcoreabortmedia-error→return paused/Resume; invalidate/cancel/unwind/ACK đồngbộ, renderer/UI hiển thịResume ở frame kếtiếp. Busy của requestmới không hủy một activeowner khác đanghợplệ; callerphải xử lýcorebusy/supersede đúngruntimev3trước.
- Với nativepromise treo trong acceptedprepare, main vẫn tick preparing bằng performance.now; tạiage>=5000ms áp dụngcoreprepare-timeout, khôngchờpromise. Hoặc userSkip/blur/hidden/menu/stop kếtthúcsớmtheoreasonđãduyệt. Cancel/publictimer settlelogically, nguồn/UI/snapshot/inputhold dọnsạch độc lập nativefinally. Không kéo5s từretry hoặc từlúcnhậnresult.
- Bound ứngdụng: unavailable khôngawait→recovery ởlượtcallback/eventloop hiện tại; timeout→ở lượtforeground tick/timercallback hợp lệ đầu tiên khiage>=5000, rồi synchronousunwind+Resume frame kếtiếp. Đây **không là bảođảm walltime render nếu browser/JSthread bịđóngbăng**, không bảođảm nativepromise settle5s. Hidden/blur handlers phảiabortkhi đượcdispatch vàkhông tựresume.
- User `Tiếp tục chơi` saufailedentry là **gesture mới**, commit normalgameplay sau snapshotrestored/firstdt0/inputquarantine; khôngđợi slotfree, khôngresume phim, không tựcoi openingwatched. Cho phép chơi tiếp với caption/VOintro tắt; đây là recoverykhảdụng, không phải fullgame/audioGatePASS.
- UI phải có thôngbáo tiếngViệt rõ lýdochung/đườngđi, không thấtbạiimlặng hoặc spinnergiữvôhạn. ĐềxuấtcopychoC02/UIreview: **“Không thể phát đoạn mở đầu lúc này. Chọn ‘Tiếp tục chơi’ để vào game. Nếu thử lại vẫn không được, hãy đóng rồi mở lại trò chơi.”** Không hứa bao lâu nativejob xong. Không đổi storycopy/producer/permissions trongB06;02/04 phải nối thôngbáo quaUIđúnglease trongC02.
- Nếu vẫn có quyềnReplay và currentcontextshot/torchproof, chỉ một **gesture Replay mới** mới được recheckprepare. Nếu oldslot cònpending, callđó chỉimmediateunavailable,0newpipeline; khôngthửngầmchođếnkhislotfree. Một **retry nativepipeline mới thực sự được accept chỉ khi oldnativepromise đãsettle vàslotđãfree trướcgesture ấy**. Caller khôngcần publiccanPrepare/query hoặc đoánreadytừgetTimeline; modulegate là authority. Khôngqueue gestuređãfailđểthựcthisau. Người dùng cóthểbỏqua bằngResume; restartapp là lựachọnthủcông đượcnêu khi lỗi kéo dài, không auto-restart trongB06.
- Nếu oldpromise settletronglúcđangchơi/menu/phiênkhác, chỉgiảiphóngslot, khôngđổiphase/focus/audio gain/caption, khôngpromoteclip. Sauđó cũng khôngcó retry nào cho tới actualgesture mới. Generation/desirephase check bắtbuộc trước mọiarm/unpause/focus củamain; xóađường`.start().then(unpause)`cũ là prerequisiteC02nhưV1.

B06 không có promise rằngreplaylúc nào cũng khảdụng; failure phảihiểnthịđược/thoátđược. `canReplayOpening` chỉtheoearned/shot/UIpolicy, khônglàaudio-pipeline-readyproof vàkhôngđượcgiảassetready. NếuC02muốn thêmhealthquery đểdisablebuttonđếnkhi nativejob settle, đó là APIchangekhácphảiPRE; không tự thêm vàoA02 hiệnPASS.

### 4.4 Acceptance matrix recovery (chưa chạy)

| Tìnhhuống fixture | Assertion bắtbuộc |
| --- | --- |
| Aacceptedprepare; deferreddecode khôngbao giờsettle; fakewall đạt5000ms | publictimeout/coreprepare-timeout vàunwind/ACK đạtpaused; Resumehữu hiệu; nativeslotvẫnbận1,0nguồnintro/caption/secondpipeline; không real5swait |
| Cancel A trướcready, rồi immediategesture B khiAdeferredpending | Acancelledlogical, Bimmediateunavailable,0newresume/decode/context/timerqueue, khôngchờA; Bfailurevisible/paused/Resume |
| Bđãunavailable, sauđóAdigest/decode mớiresolve/reject | Chỉdroprefs/nhảslot; khôngautoB/khôngunpause/focus/caption; nohistoryplay |
| Freshgesture C sauAslotsettled, khiquyền/currentcontextđúng | Cnewtoken đượcaccept1pipeline; exactclock/deadline/generationmới, khôngtáisửdụngreadyhoặcepochA/B |
| Newgesture C khiAslotchưasettle mãi | Cchỉunavailable/0work, giữboundedslot1, thôngbáo/Resume vẫnhiện; khôngautoloop/khôngsilentpermanentfailure |
| DoubleStart/corebusy hoặcprepareduplicate cùngtoken | Khônggiànhowner/supersedengầm; samepreparetoken1attempt/1deadline; bắtmainkhôngnewtokenmùtrongclicklặp |
| Resume game rồilateAsettle | Gamephase/focus/input/gainkhôngbịcallbackA đổi; nointro/caption/receipt; slotnhảkhôngtựenablephim |
| Dispose/nativeawaitpending | Apprefs nguồn/timer/cache dojob đãsởhữuđượcclear; khôngtuyênbốnativepromise hardcancel;0tựtạoreplacementgraphđểretry |

C02report phải ghi cácresult/failuremessage/Resume/newgesturecases thực trênmainnative trướcactivation; mechanismfixturetests không thay integrationproof. TrạngtháiC02implementation debt hiện **OPEN**, không phải chưa có quyếtđịnhrecovery. Nếu chọn contract khácbảngnày, phảiPRE phầnđổi; khôngtựđánhdấunợđãđóng bằngAudioAPIunitgreen.

## 5. Lead50ms/gain0 chỉ là bảo vệ local, không hard real-time transaction với main

V1§6 giữ firstcuelead.050s trongplan và gain0 khi tạo/schedule/check để có thểrollback các lỗi local **trước khi mở media gain**. Điều đó không bảođảm chốngGC/OSpause/tabstall tùyý, khôngsample-atomic với coremedia-ready/C02, không hứa khôngbao giờ nghe một phần nếuJSstallsauđãmởgain. V2 thu hẹp rõ cách đọc acceptance “0partial audible schedule”: chỉ cho failurelocal xảyra/trảvềtrongarm trướcmởgain; không cấp mộtbảođảm hardreal-time rộng hơnWebAudio/JS.

C02 phải kiểm desiredgeneration/phase/owner ngay trước explicitunpause, ngay trướcarm và ngay sauarm trước corecommit; đoạn arm→coremedia-ready phải cùng synchronous transaction, khôngawait/decode/DOMworkdài/awaitcamera hoặc tiếp tụclàmrender giữađó. Sauarm trảstarted mà corekhôngaccept/callthrow/tokenđổi, phải cancel media+restorepaused ngay trong exception/return path, khôngđểgain mởchờfuturepromise. Trườnghợpcorekiểmwall đãquápreparedeadline/framegap/startbudget thì giữ reason/pausedpolicythật, khôngsửatimestamp hoặc báođãxem. Source clock vẫn bắtđầutừepocharm, khôngdelayepoch/retryautomaticđểchelag.

GC/tabstall sau gainopen có thể làmcleanup tới muộn; main khôngthể hồi tố xóa phầnâmthanhcóthểđãphát. Ghireport thật arm/readyaccepted/error/cleanup timestamps và giới hạn quan sát, không suy “0âmđãphát” từ cancelled/publicresult hoặc coreactualStartedfalse. Không thêm50ms ngoài ngân sách20..25s, khôngthêmframework/timerđểcốbảođảm điềukhôngthể. B06fakefaulttests chỉ chứng minh localcleanup; C02/native phải test exceptiongiữaarm/corecommit, stalegeneration vàframegap recovery. Hình/âm naturalness/wholeopening/Gate vẫnOPEN.

## 6. Phạm vi giữ nguyên và handoff để PRE lại

Giữ nguyênV1A02API,5media methods, defaultproductionbundle **null**,4trustedapprovedlocalclips saupromotionriêng, mộtAudioContextmaster, schedulecurrentTime, firstcuelead.050s trongplan, checksum/decode/caps/gain.5,captionchildchỉrealscheduledlogicalevent,0runtimefetch/network/TTS,0assetpromotion/B0B1selection/natural/auditoryclaim. KhôngđổisáucueIDs,cap,gainsDSP,bed,pausegraph,core/reducer/order,producer/save/door/AI/torch/camera/mainsource.

ThứtựvẫnRoot đọcV2→Claude đúngB06V1+V2+sourceproof→ledgeractualPASS/BLOCKED→02types trước06mechanism/tests→asset/mix/audition/shotproof riêng→02C02PRE/activation→05QA/Gates. A02PASSriêng khônglàcodeGOtrongFreeze11. KhôngtựClaude/compiler/sourcewrite; **06 STOP proposal** sauhashreadback.
