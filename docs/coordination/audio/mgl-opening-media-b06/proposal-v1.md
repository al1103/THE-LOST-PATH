# MGL-OPENING-MEDIA-B06 — Một nhánh audio CS1, chưa kích hoạt game

Ngày 2026-12-02; owner06. **Proposal-only tại /tmp**, để Root gửi Claude PRE đúng phần trước code. Không infer/retake/download/ASR/browser, không chạy tests, không ghi source/assets/ledger. Theo dispatch,06 chỉ đọc và soạn; không chạy CPU kiểm thử hoặc inference cạnh tranh.

## 1. Kết quả cần đạt và giới hạn hiện tại

Thêm một nhánh media nhỏ vào `createAudio()` hiện có: đọc timeline đã biên tập của đúng CS1, chuẩn bị bốn clip cục bộ, arm một lần trên chính AudioContext của game, đọc elapsed/child-event từ cùng clock và hủy sạch theo session. Giữ năm method hiện có và sáu AudioCueId nguyên trạng. Không media framework nhiều màn, arbitrary URL, video player, runtime TTS, world actor, mixer editor hoặc event bus.

**B0/B1 chưa được chọn làm bundle.** Cả hai mới `CANDIDATE_NUMERIC_CHECKED_UNAUDITIONED`; child-age/literal/diễn cảm/âm cuối chưa nghe. B1 chỉ có nhịp ghép đo được; AnA alternative vẫn cần nghe âm cuối. Vì vậy triển khai API có thể chạy với fixture trong tests, còn module bundle production ban đầu là **null**. `getTimeline()` trả null, `prepare()` trả unavailable, không schedule giọng/caption hay tự nhận opening hoàn chỉnh. Không chép một B0/B1 WAV vào game trong B06 này.

Ba câu giữ chính xác: `Mình lạc đường rồi.` / `Chẳng biết hỏi ai.` / `Ai còn ở trong xóm thế này?`. Child chỉ một lượt `Một... hai... ba...`, sau AnB, trước khoảng yên rồi AnC. Child không thành cue VO thứ chín, nhiệm vụ, puzzle hay hunt. Subtitle/caption text vẫn ở content/main/UI đúng owner, audio không giữ một bản An text song song.

## 2. Source thật và cơ sở kỹ thuật

Actual audio hiện có Graph với ambience/cue buses → highpass35Hz → compressor → safety shaper → headroom.75 → pause → output volume/mute. Bed3loops, cap16cue groups, `engine-stall` no-op; index42ca/audio.testf420. `start()` bắt resume và có thể resolve sau lỗi nội bộ, nên resolve không phải readiness. `setPaused` dùng gain20ms, mute/volume0 ở node cuối; không suspend context. Chưa có VO/intro clock/cancel API.

Actual main `begin()` hiện có `.start().then(() => setPaused(false))` không generation guard. B06 không được sửa main; **02 phải bỏ đường late-unpause đó trong C02 trước activation**. UI đã có presentation/Skip query, core có preparing→playing→returning và giữ hold tới restored; những phần ấy không thay bằng audio-ready.

Đối chiếu primary W3C Web Audio API1.1 ngày02/12/2026: lịch source dùng `currentTime`; context running tiến theo render quantum; decodeAudioData có thể resample về context sample rate; non-loop source tự kết thúc hết buffer. Vì vậy không buộc decoded frames bằng native48k frames trên máy44100Hz, không dùng wall/game clock thay media clock và không cắt source bằng metadata để ép khớp. Nguồn tham chiếu: `https://www.w3.org/TR/webaudio/`, mục BaseAudioContext/currentTime/decodeAudioData và AudioBufferSourceNode. Chưa có bằng chứng decode FLOAT WAV/WebCrypto của bản Windowsfile://; native verification sau này vẫn bắt buộc.

## 3. Delta shared API đề nghị — 02 append trước

Giữ `GameAudio.start/cue/setPaused/setVolume/dispose` và `AudioCueId` hoàn toàn như hiện tại. Chỉ thêm một optional readonly member `opening?: OpeningMedia` và các type dữ liệu sau vào contracts.ts; không import core vào contracts hoặc thêm GamePhase.

```ts
export interface OpeningMediaTimeline {
  readonly durationSeconds: number;
  readonly cues: readonly [
    Readonly<{ id: 'cs-text-01-opening-a'; startSeconds: number; endSeconds: number }>,
    Readonly<{ id: 'cs-text-01-opening-b'; startSeconds: number; endSeconds: number }>,
    Readonly<{ id: 'cs-text-01-a'; startSeconds: number; endSeconds: number }>
  ];
  readonly child: Readonly<{ startSeconds: number; endSeconds: number }>;
}
export type OpeningMediaPrepareResult =
  | Readonly<{ status: 'ready' | 'unavailable' | 'cancelled' | 'timeout' }>
  | Readonly<{ status: 'error'; reason: 'media-error' | 'clock-error' }>;
export type OpeningMediaArmResult =
  | Readonly<{ status: 'started' | 'not-ready' | 'stale' | 'timeout' }>
  | Readonly<{ status: 'error'; reason: 'media-error' | 'clock-error' }>;
export type OpeningMediaSample =
  | Readonly<{ status: 'playing' | 'ended'; elapsedSeconds: number; childActive: boolean }>
  | Readonly<{ status: 'error'; reason: 'media-error' | 'clock-error' }>;
export interface OpeningMedia {
  getTimeline(): OpeningMediaTimeline | null;
  prepare(sessionId: string, requestedAtMs: number): Promise<OpeningMediaPrepareResult>;
  arm(sessionId: string): OpeningMediaArmResult;
  sample(sessionId: string): OpeningMediaSample | null;
  cancel(sessionId: string): void;
}
// Chỉ member additive mới trong GameAudio:
// readonly opening?: OpeningMedia;
```

`getTimeline()` cần đồng bộ vì pure core yêu cầu OpeningPlan ngay trong request, trước effect prepare-media. Nó chỉ là metadata của bundle được duyệt, **không chứng minh bytes/decode/context/UI ready**; không tạo AudioContext. Trả whitelist deep-copy mới, không alias private bundle. Main02 lấy duration/cues để kết hợp shot windows đã07 proof thành OpeningPlan rồi core validate; private child window phải nằm trọn shotC theo C02. Không thêm child vào OpeningPlan.cues hoặc public catalog content.

Methods chỉ nhận token primitive và một timestamp trusted `performance.now()` của actual gesture; reject empty/nonstring/nonfinite/future time. Không save/raw parser, URL, arbitrary AudioBuffer, arbitrary plan/gain hay callback do caller truyền. Result/sample là object owned mới; nội bộ không dùng object trả caller làm state. Token reuse sau cancel là lỗi trusted caller; main02 phải sinh unique generation tokens. Audio không chứng thực permission/earned-CS1.

## 4. Bundle private, không runtime fetch

Phương pháp cục bộ: `audio/opening-bundle.ts` giữ một hằng trusted bundle hoặc null. B06 cơ chế ban đầu chỉ ghi null. Khi có asset nghe/duyệt và handoff measured thật, **một phần asset promotion riêng** mới được review/ghi bundle sinh từ đúng bốn WAV approved, provenance/license/audition references và SHA cụ thể. Một chuỗi approvalRef hoặc boolean do caller đưa không là quyền promotion; không có public setter/featureflag để bật fixture trong game.

Bundle tương lai chứa đúng4 slot private AnA/AnB/child/AnC, WAV bytes dạng base64 build-time, size/SHA256/native format/frame count, timeline20..25s inclusive và phiên bản gắn audition/package handoff. Child có thể là một composition đã nghe/duyệt; B06 không tự ghép/biến đổi lời. Không nhận filesystem absolute path, data URL/Blob URL do caller, CDN, fetch/XHR, HTMLAudio, dynamic import mạng, service worker hay TTS. Base64→bounded ArrayBuffer→digest SHA256→decodeAudioData; không dựa file:// fetch/CORS hoặc cờ tắt bảo mật. Thiếu atob/SubtleCrypto/decodeAudioData/context thì unavailable/error; không bỏ checksum để cho ready.

Giới hạn application-owned cố định:4clip, mỗi WAV≤1MiB, tổng encoded binary≤4MiB; file native RIFF/WAVE FLOAT32 mono48000Hz, mỗi clip0<duration≤8s, tổng raw duration≤16s. Validate header/RIFF bounds và expected raw size/frames, hash khớp, samples finite và |sample|<1 trước decode. Không tự normalize/trim/pad/speed/pitch hoặc thay voice. Decode từng clip tuần tự; decoded buffers4max, aggregate `length*channels*4`≤16MiB. Context sampleRate hỗ trợ trong nhánh này8000..192000; output mono, decoded sample rate phải bằng context, decoded duration lệch native≤2decoded samples; finite/|sample|<1 được kiểm lại. Nếu resampling làm overshoot thì error, không limiter ngầm để làm pass. Các bound này cần điều chỉnh/PRE lại nếu final assets thực vượt, không tự đổi lúc triển khai.

Private metadata validator yêu cầu exact3An IDs/order, finite windows, end-start khớp native clip duration trong sai số1/48000s, mọi clip nằm trong duration, AnA→AnB→child→AnC không overlap, có khoảng yên dương giữa child và AnC. Target pause0.5–1s từ outline chỉ hướng dựng; giá trị thực cần asset handoff/PRE, chưa hardcode. First An cue start **ít nhất0.050s** trong plan; khoảng lead này nằm trong20..25s, không cộng ngoài duration, dùng cho atomic scheduling ở§6. Cues/child windows không là timestamp đã đo cho tới khi bundle thật được duyệt. Metadata tests dùng fixture20s, không báo measured24s.

## 5. prepare: gesture, readiness và bounded async

1. Caller02 đồng bộ capture requestedAtMs ngay Start/Replay gesture, nhận owner/core preparing, mount shotA+Skip/mask, clear input. Chỉ sau đó gọi prepare cùng token trong chính gesture stack. Không await trước khi gọi phương thức có resume.
2. Bundle null/bad metadata hoặc module disposed → unavailable, không tạo context/nodes/VO/caption. Request mới trong khi token khác còn owner → unavailable, không tự supersede. Caller phải cancel/unwind trước request mới. Duplicate matching prepare dùng một underlying attempt, không reset deadline/resume/decode hoặc giành owner; mỗi caller nhận result copy.
3. Accepted prepare đặt output-policy paused=true đồng bộ trước start để graph mới/bed không phát trong chuẩn bị, retire các legacy oneshot đang có; không unpause. Gọi chính cơ chế start/resume hiện có ngay trong gesture stack, dùng cùng graph/context, không context decode thứ hai. start vẫn giữ legacy behavior ngoài opening. Kiểm actual graph generation/context/state running/started/bed3loops ready sau resume; Promise resolve đơn thuần không đủ. Replay-paused cũng cần gesture/resume, không tự phát ở menu.
4. Một attempt giữ `(sessionId, openingGeneration, graphGeneration, deadline=requestedAtMs+5000)`. Kiểm lại cả bốn và current desired owner sau MỌI await (resume/digest/decode), trước cache/ready/arm. Mỗi stage kiểm now finite/không lùi/age≤5000; không lấy Date.now hoặc cộng thêm5s từ lúc decode. Khi now>deadline→timeout. Equality ready5000 chỉ có thể thắng nếu main xử lý media-ready trước timeout tick như corev3; main còn quyết định arm tại deadline.
5. Chỉ một owned timeout chuẩn bị, đặt theo remaining deadline và clear khi cancel/arm/dispose; callback đọc lại now, không coi timer gọi sớm là timeout thật. Resume/digest/decode không có hủy cứng chuẩn trong API này: cancel khiến result cancelled và invalidates ngay; late result chỉ bỏ refs, không cache/ready/unpause/arm. **Tối đa một unresolved prepare/decode pipeline**, kể cả đã logical-cancel; slot chỉ nhả khi promise đang ở hệ thống settle. Prepare mới khi slot cũ chưa settle trả unavailable thay vì tạo hàng chờ/unbounded contexts. Main có paused/Resume recovery, không giữ input chờ promise ấy.
6. Chỉ ready khi cả4 bytes/digest/decode/check thành công trên cùng graph running, bed3loops sẵn, token còn current và trong deadline. Cache4 buffers chỉ cho cùng verified bundle+graph generation; cancel giữ cache đã hoàn tất hợp lệ để replay, clearGraph/dispose thả cache. Late cancelled decode không được populate cache. Có partial fail→drop partial buffers, settle error và không call/decode các clip còn lại. Không retry ngầm.

Readiness này chỉ media-prepared. Nó không thay UI.isPresentationReady, permission board, camera proof, cửa/torch, core hold hoặc asset auditory acceptance. Main không gửi media-ready khi chỉ prepare.ready.

## 6. arm và một epoch duy nhất, không phát nửa schedule

`arm(token)` đồng bộ, chỉ nhận current prepared token, same running graph, chưa hết5s, và **caller đã explicit setPaused(false)** trong transaction all-dependencies-ready. B06 không tự unpause từ callback/promise. Main02 phải kiểm desired phase/generation ngay trước setPaused(false)/arm và rollback setPaused(true) nếu arm không started.

- Allocate/connect trước đủ4 BufferSource (loop=false, playbackRate1, detune0) và một presentation GainNode ban đầu0. Bốn source đi qua gain chung→existing cueBus→toàn bộ safety/pause/volume graph cũ. Gain release dùng constant0.5; đây là headroom cơ chế được test, chưa là mix/loudness/art PASS. Không mới panner/occlusion/reverb/ducking/distance hoặc actor hidden; mix khoảng cách/giọng trẻ thật vẫn asset/audio QA riêng.
- Capture `epoch=context.currentTime` một lần ngay trước scheduling; source i `.start(epoch+window.startSeconds)` cho4clip. Không stop theo native metadata end; để buffer tự kết thúc trọn clip sau resample. First start≥epoch+.050 giữ mọi source tương lai trong lúc hoàn tất schedule. Sau cả4start, kiểm currentTime còn trước earliest start, running/context/token/deadline còn đúng; chỉ lúc đó mở media gain0.5. Nếu bất kỳ allocate/connect/start/param/check thất bại hoặc miss lead: gain0, stop/disconnect tất cả phần đã tạo, release refs, trả error/timeout. Không có partial audible schedule hoặc tự rearm/đặt epoch mới.
- Khi started, main cùng synchronous turn gửi đúng một core media-ready với current performance.now, giữ logical elapsed0, không await rồi mới kiểm UI. Nếu core đã returning/timeout/stale thì cancel ngay trước trao quyền, giữ paused. `epoch` dùng từ lúc arm trong currentTime, lead50ms đã ở trong plan, không làm clock đứng/chạy hình trước audio epoch hoặc cộng loading ngoài budget.
- Duplicate arm đúng token sau started trả started idempotently, không tạo node/start lần hai/rebase epoch; stale arm trả stale, không chạm session current. `sample(token)` trước arm hoặc sai token trả null.

Core20..25 plan và Start→FPS20..30 không tự PASS từ cơ chế này. T_ready là successful arm/core commit; actual T_fps và cleanup budget do02/05 đo. Nếu byte/decode hết4.999s mà không còn đủ transaction an toàn, main abort/timeout, không ưu tiên đẹp số success.

## 7. sample, caption, mute và lỗi clock

Mỗi foreground frame main02 gọi sample MỘT lần và dùng đúng sample đó cho core tick→shot/progress/subtitle cùng child flag; không gọi hai clock tạo chênh lệch. Với current running context hợp lệ, elapsed=`currentTime-epoch`, phải finite/nonnegative/monotonic (equal hợp lệ do quantum); không clamp hồi quy/NaN hoặc dùng dt/gameTime/performance elapsed để kéo hình. Context suspended/interrupted/closed/mất graph/clock bất thường → fail latching, stop media và trả error reason clock-error; 02 gửi core abort tương ứng, paused/Resume. Unexpected resource/early source failure→media-error. Không tự resume khi tab trở lại. Blur/hidden event main02 hủy ngay, không đợi polling.

Mute=true hoặc volume0 chỉ làm output gain0; không suspend clock/context, không ngừng scheduling/elapsed và không tự mất readiness. setPaused(true) khi armed/playing phải cancel media ngay (kể cả pause boolean đãtrue do caller sai) trước legacy early-return; **không** tự cancel preparing chỉ vì output đang paused để decode. Legacy paused policy ngoài opening giữ20ms ramp như cũ. Trong replay với GamePhasepaused nhưng presentation playing, C02 phải map output policy theo owner thành false; gameplay vẫn hold, không lấy mỗi state.phase để setPaused(true) mỗi frame.

`childActive=true` chỉ khi đúng current session đã arm thành công, approved child buffer thật đã schedule, context running và elapsed thuộc child `[start,end)`. Trước child/ở end/skip/cancel/error/bundle absent/prepare-only/nullsample đều false. Muted/volume0 vẫn có logical scheduled event thật. Main dùng exact caption `[Tiếng trẻ đếm ở cuối ngõ]` chỉ theo flag, không theo clock giả/cueboard/một timeout; ID DOM có thể local `opening-child-count`, không thêm AudioCueId/CutsceneTextCueId. Main giữ child trọn shotC và AnC chỉ sau child+silence theo measured binding. Audio không nhận caption text, không nhận quyền earned hoặc tự cấp receipt.

At elapsed≥duration sample trả ended/elapsed hiện tại/childfalse; giải phóng nodes đã xong, giữ bounded ended latch cho đúng session để core nhận completion. Không loop/replay đã nhảy qua, không cue từ rAF. Foreground0.5s gap phải đưa đủ media elapsed0.5; >1s/30s wall budget do core xử lý theo precedence đã duyệt. Không coi ended là đã xem/quest/progress hoặc FPS đã hoàn trả.

## 8. Cancellation, caps và dispose chính xác

`cancel(token)` đúng owner: invalidate generation trước; clear prepare timeout, settle cancelled nếu còn pending public result; media gain0 ngay, null tất cả onended, stop+disconnect từng source, buffer=null, disconnect media gain, clear active/caption/epoch/ended latch. Callback lỗi stop/disconnect không được ngăn cleanup các node khác. Stale cancel không tác động owner khác; duplicate cancel/dispose no-op. Async close/decode resolve sau cancel không unpause, không start bed lại cho opening, không set ready/caption, không tạo schedule mới. Existing clearGraph do gain/start fault phải invalidate media và drop decoded cache trước đóng context; graph replacement không dùng buffers/clock/session cũ.

Resource caps của B06:0AudioContext mới ngoài graph game, 1session owner, 1unresolved prep pipeline, 1prepare timer, 4decoded buffers≤16MiB, 4scheduled media sources+1media GainNode, 4temporary onended handlers,0DOM/global listeners mới,0rAF/interval/network/media elements. Onended tự release source và handler; handler đến muộn bị generation guard. Không tuyên bố giới hạn native/GC allocations không quan sát được; caps là object/ref do application sở hữu.

Không cho4media chồng thêm16legacy oneshots: accepted prepare retire toàn bộ legacy oneshots; `cue()` trong preparing/armed/playing của opening drop, không queue. Bed3loops giữ nguyên; không retune gain/cap/PRNG/DSP/pause/output. Vì hai chế độ loại trừ nhau, tổng scheduled sources ứng dụng tối đa vẫn19 ở legacy(16+3); opening tối đa7(4+3). Sau cancel thoát owner, sáu cueIDs trở lại legacy bình thường; không phát bù. `start()` promise cũ có thể làm started/bed nội bộ đúng legacy khi hợp lệ nhưng tuyệt đối không làm unpause/arm mở lại session đã hủy; C02 bỏ late-unpause caller như§2.

`GameAudio.dispose()` hủy media/caches/timer trước legacy clearGraph/disconnect/context.close, idempotent. Worker không mở context riêng, không sở hữu renderer/player/UI hoặc save. Cancel không restore GamePhase/focus/camera; trusted caller02 synchronous unwind→ACK mới nhả hold. Main menu/stop/new transaction ưu tiên hơn callback session cũ.

## 9. Phạm vi code/owner và thứ tự không chồng lease

Đây chưa là GO. Sau Claude PASS exact B06+Root ledger/thaw:

1. **02** append các type/one optional member§3 vào contracts.ts, inventory toàn src/tests, full typecheck/tests/UI/diff; STOP/handoff hash.
2. **06** dùng contract đó, chỉ `audio/index.ts`, `audio/audio.test.ts`, ba NEW `audio/opening.ts`, `audio/opening.test.ts`, `audio/opening-bundle.ts`. Worker private CS1 nhận bridge hẹp của index (start/currentgraph-generation/cue-input/paused/bedready/retirelegacy), không public getterAudioContext/debug API; index invalidate worker trong clearGraph/dispose và block legacy cue khi owner active. Giữ actual A outside-opening behavior; không refactor DSP. Bundle production null; fixture chỉ bằng module mock trong unit tests, không runtime setter. Full focused/whole project typecheck/tests/UI/diff, bàn giao hashes/failures; chưa main/assets/browser.
3. **06/Root asset stage riêng** sau nghe thật mới chọn4files/provenance/measured bundle/timings/gain mix; Root cho Claude review exact phần promotion/packaging, không dựa PASS cơ chế để tự nhập B0/B1. **03/07** phải có shot/current-context proof.
4. **02 C02** PRE riêng rồi tích hợp actual accepted-new-run/replay capability, core/UI/mask/camera/door hold, desired-phase generation và exception unwind. Không autoContinue/Retry, không asset-null text+bed fallback. **05** native QA/freeze đúng source mới và Windowsfile:// về sau; không thay QA/07/08/Gates bằng unit green.

Actual consumer inventory toàn `src/ma-giau-lac` và `tests` đã search: GameAudio/AudioCueId/createAudio hiện chỉ contracts.ts, audio/index.ts, audio/audio.test.ts, main.ts. OpeningPlan/OpeningCueId hiện ở core/opening.ts và core/opening.test.ts; đối chiếu cấu trúc timeline nhưng không sửa hai file ấy ởB06. UI hiện nhận presentation plain snapshot, không import audio; content producer không import audio. Tests/e2e hiện không direct GameAudio implementation. B06 không đổi producer8IDs, save, door/ghost/torch/rules/render/package. Tái inventory fresh trước handoff để phát hiện consumer thêm hợp lệ, không chỉ tin list này.

## 10. Acceptance/test được đề xuất, CHƯA chạy

- Default production bundle null: getTimeline null, prepare unavailable, no context/decode/source/timer; main chưa đổi và không caption/VO ready. Public API optional không phá legacy mocks/consumer; năm oldmethods/sáuIDs và55legacy checks vẫn cần giữ xanh.
- Fixtures chỉ unit-memory: metadata invalid/missing/extra/overlap/order/firstcue<.05/duration19.999/25.001; getTimeline owned copy; SHA mismatch/RIFF bad/binarycap/frame/channel/nativeformat mismatch/decode reject/resampled duration/sr/finite/overshoot/caps. Không gọi fixture là giọng thật hoặc naturalness test.
- Gesture resume ngay trước await; resumed running thật mới decode/ready. Deferred resolve/reject sau cancel/menu/stop/dispose/graphchange không ready/unpause/schedule/cache. Duplicate prepare1attempt, khác token không giành owner, slot cancelled-unresolved không sinh queue; timeout dùng cùng requestedAtMs/5s, test4999/5000/5000.001 và deadline không reset.
- Arm fault injection ở mỗi allocate/connect/start/gain step:0partial audible schedule, tất cả node đã tạo dọn sạch, no autoretry; firstfuturelead miss→error; duplicate arm không rebase/start lại. Preexisting16legacy voices retire trước4media; cue trong hold drop, bed3loops/caps/DSP ngoài owner không đổi.
- Fake AudioContext clock running với outputmute/volume0 vẫn sample/child/time đi đúng; suspended/closed/backward/nonfinite→clock-error, không wall fallback. Sample0.5s jump project đủ, half-open boundaries childstart/end, neverfakecaption trên null/error/absent/unarmed. Ended không tự cấp receipt/progress/phase.
- Exact source start times epoch+4offset, full buffer/no rate edits; source natural-end handler cleanup; cancel trướcready/sauarm/giữaframe/nhiềulần, stale handler sau newtoken, all nodes disconnected/buffernull/timer0/handlers0/cacheclear khi dispose. Setterfault clearGraph invalidate media cùng lifetime. No global listeners/network/extra context.
- Chạy sau implementation (không phải proposal): focused B06 tests, `npm run typecheck`, `npm test`, `node src/ma-giau-lac/ui/check-ui.mjs`, `git diff --check` với Exit thật; giữ failure logs. Sau asset/C02 activation riêng: native decode/hash underactualWindowsfile://, real scheduled4clips/frame0Skip/mutedcaption/sessionrace/timeTstart/Tready/Tfps/restore; PCM mix+audition thật. Không hứa số PASS/testcount trước khi chạy.

## 11. Blockers không được che

Chưa có4asset được auditory-review/rights/provenance/final-mix phê chuẩn; childTrúcLy chưa được xác nhận trẻ, AnA chưa xác nhận âm cuối. Chưa measured whole-plan/shot windows hoặc proof sáu camera profiles; UI DOM mới chỉ ở stage QA riêng. Main chưa dùng core/UI/door-prepare/media API, và late `.then(unpause)` còn nguyên. Chưa Windowsfile:// decode/digest/offline bundle/nativeClockQA. Những điểm đó chặn activation/asset readiness/opening complete, **không chặn thiết kế và tests cho cơ chế với production null bundle** sau exact PRE/lease.

Root gửi Claude đúng hai mục **A02 additive types** và **B06 audio mechanism/default-null fixtures**, yêu cầu PASS/BLOCKED/mơ hồ/rủi ro/thiếu acceptance. PRE không bao gồm actualassetpromotion, finalmix, mainactivation, visual/Gate hoặc dấu đãnghe. Chưa tự duyệt, chưa sourcewrite. **06 STOP proposal** sau readback/hash.

## Input hashes tại lúc soạn (không là chứng nhận QA)

- `src/ma-giau-lac/contracts.ts`: `54b330a7f8f3e17585ef9bb21c7bfe7d84772ce1a5618b4bcf8fac7b4f06980d`
- `src/ma-giau-lac/audio/index.ts`: `42ca085c09217e5ddc23485a4cbdf6cd7e9d97350d0966bbecb17e2ce5c00ad9`
- `src/ma-giau-lac/audio/audio.test.ts`: `f420cee2e7dfede844651f464125abbe673a85bfe1dd63fb376927ee6a3c7df6`
- `src/ma-giau-lac/main.ts`: `e4343dbd391c4b40d521f4e9f6fc22d966ca7959362b5618fbc8c81861ab1530`
- `src/ma-giau-lac/core/opening.ts`: `7eea686df4f56389b78b7a72c2448f331e453ca4f445b8ed3d44bc6662494ba1`
- `src/ma-giau-lac/core/opening.test.ts`: `0691f6d49a3b234ba0fee0402f2183665f2edc6bb987f12347cdf3b22adaffac`
- `src/ma-giau-lac/ui/index.ts`: `79ec62216e7dda4aae7c52e6502498df72e52dd64774425d4a168b5b6959b862`
- `src/ma-giau-lac/content/cutscene-text.ts`: `20ff9ee6547c02dda430121d71c00e4bbf88216fa390724e4c5d1557fd7740e5`

Authority khi ghi proposal: `LIMITED_THAW_RENDER_PIPELINE_02`. Chỉ/tmp; source production không ghi.

Readback cuối: trong lúc soạn,02 đượcRoot chuyển sang LIMITED_THAW_RENDER_PIPELINE_02 và main đổi hash10f76→e4343 sau renderer extraction.06 đã đọc lại các consumer GameAudio/begin/frame/dispose trên actual main mới: chưa có opening activation, late then(unpause) vẫn còn. Đây là authorizeddelta của02, không phải external overwrite; không sửa/revert main. Hashmain bảng trên là snapshot đọc lại,02 còn giữ lease nên không dùng nó làm freeze assertion. Cácinputcontracts/audio/core/UI/content còn bytekhớp.
