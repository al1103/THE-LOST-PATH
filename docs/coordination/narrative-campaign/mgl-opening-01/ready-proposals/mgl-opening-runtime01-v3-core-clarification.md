# MGL-OPENING-RUNTIME-01 — v3 B02-CORE clarification

Ngày2026-12-01; Lead02; READ-ONLY proposal để Root gửi PRE lại. Chỉ ghi tệp `/tmp/mgl-opening-runtime01-v3-core-clarification.md`; không source/test/candidate/patch/Claude/browser/subagent. V1 SHA256 `06cd3a29b80bdc2ef4c363a8cd3a879e86325fa0435be5be0e4bd06d27b674f1` và v2 SHA256 `52db9d40c762ab156895e242a8e7caf943ea89e034386c61a36d89d419e99cab` được bảo toàn. V3 chỉ đóng mapping/precedence/clock boundaries còn mơ hồ; bốn runtime exports, types/effect/end-reason unions, phạm vi hai tệp mới `core/opening.ts` + `core/opening.test.ts` và trạng thái unused/nonactivation giữ nguyên. Không đổi contracts hoặc producer literals.

Đã đọc đủ actual `01-core-v2-pre-{prompt.md,review.md,result.json}` tại `docs/coordination/narrative-campaign/mgl-opening-runtime-01/`. Prompt SHA `d58cb077642ea9a1d8943d8aeb63cc85b4c1ccbc1fc57265389018e10cb6d74d`; review SHA `d3ee783c0078df7717288f913719e08ba04eb0b2ab1c25e1bc3ff4f868865396`; result SHA `943694a757e9d933c50b46e20ceb1927d9e84c09181c4ab611e3363eb3278940`. CLI Exit0/is_error=false, **OVERALL BLOCKED** vì thiếu mapping issue và khởi tạo lastNowMs; process thành công không phải design PASS. Root báo A02 text types/producer đã PASS riêng nhưng chưa GO source; điều đó không duyệt B02 hoặc cấp quyền ghi02.

## 1. Ranh giới input không mở rộng API

Giữ nguyên `reduceOpening(state: OpeningState, event: OpeningEvent): OpeningStep`. State là trusted owned state do factory/reducer tạo, không là raw save/restore/parser entry. Event có public typed union như v2; tại runtime vẫn kiểm envelope và các field cần dùng vì JS/caller bug có thể gửi giá trị sai. Không đổi tham số thành unknown, không thêm parser/export, không mở generic event bus. Runtime guard tối thiểu nội bộ nhìn đối số event như unknown trước khi thu hẹp; đây chỉ làm rõ các invalid-event/tick-invalid branches đã có trong v2.

Envelope hợp lệ để định tuyến là plain record (`Object.prototype` hoặc null prototype) có own data property `type` bằng một trong bảy literals request/media-ready/tick/skip/abort/cancel/restored. Không invoke getter, iterator, valueOf hay method từ input. Required fields dùng own data descriptors, không nhận inherited fields/coercion. Unknown fields bị bỏ qua, không đọc getter hoặc giữ references. Reflection của envelope thất bại điR0 invalid-event/no-op; reflection của field sau định tuyến thất bại được xem field thiếu/hỏng và đi đúngR2/R3/R5/C0/C2 tương ứng, không có global catch đổi issue. Không throw xuyên API; không nhận đây là sandbox/chứng thực provenance hoặc kiểm định arbitrary Proxy. Plan vẫn là unknown và qua own-data canonical validator đúng v2, không nới dense-array rules.

Các bảng dưới có thứ tự ưu tiên bắt buộc. Dừng ở hàng đầu tiên khớp; chỉ đọc payload sau khi đã qua các gate phía trước. Không tự chạy tất cả validator rồi chọn issue cuối cùng. `no-op` nghĩa nội dung state giữ nguyên bằng **owned deep copy**, effects là mảng rỗng mới, không rebase clock; không bao giờ trả input object/array. Issue không tự mang nghĩa resume/pause.

## 2. Exhaustive routing/issue precedence trước payload clock

| Ưu tiên | Điều kiện | `issue` | State/effects |
| --- | --- | --- | --- |
| R0 | Event không qua envelope/type guard ở§1, ở bất kỳ state nào | invalid-event | no-op; chưa có token đáng tin để kết thúc session nào |
| R1 | Envelope type=request, state không idle (preparing/playing/returning), kể cả request lặp cùng token hoặc body/plan hỏng | busy | no-op; không đọc body/token/context/plan, không hủy owner hiện có |
| R2 | Request khi idle: sessionId thiếu/accessor/nonstring/empty; context thiếu/hỏng union; requestedAtMs/nowMs thiếu/accessor/non-number/nonfinite; requestedAtMs>nowMs; hoặc nowMs-requestedAtMs>5000 | invalid-request | no-op; kiểm các field request này trước plan |
| R3 | Idle request quaR2 nhưng own plan thiếu/accessor hoặc validateOpeningPlan fail | invalid-plan | no-op; không prepare-media |
| R4 | Idle request quaR2/R3 | null | preparing, prepare-media đúng một lần; initialization ở§4 |
| R5 | Non-request: sessionId thiếu/accessor/nonstring/empty, ở bất kỳ state nào | invalid-event | no-op; không xử lý payload clock |
| R6 | Non-request có token hợp lệ, state idle | stale | no-op; gồm restored lặp sau ACK, tick/ready/skip/abort/cancel khi không có session |
| R7 | Non-request có token hợp lệ nhưng khác token state đang giữ | stale | no-op ở preparing/playing/returning; không đọc now/reason/media fields, dù chúng sai |
| R8 | Returning, token khớp, type=restored | null | idle mới, effects rỗng; ACK không cần nowMs |
| R9 | Returning, token khớp, type=media-ready/tick/skip/abort/cancel | null | no-op; không đọc payload, không đổi exit đã chốt hoặc emit return lần hai |
| R10 | Playing, token khớp, media-ready lặp | null | no-op; không đọc nowMs, không started lần hai/rebase clock |
| R11 | Preparing hoặc playing, token khớp, restored trước khi có return | invalid-event | no-op; không ACK giả để nhả hold |
| R12 | Còn lại: preparing với media-ready/tick/skip/abort/cancel; playing với tick/skip/abort/cancel, token khớp | theo§3 | Chỉ các nhánh này được xét payload/action/clock |

R0→R12 bao phủ mọi state và mọi event đã định tuyến. Ví dụ: active request body hỏng vẫn busy; idle request vừa metadata sai vừa plan sai là invalid-request; mismatch tick NaN là stale; duplicate ready có nowMs hỏng khi playing là null/no-op; duplicate end payload hỏng khi returning cũng null/no-op. Không dùng timestamp của stale/duplicate để tạo frame-gap cho session đúng. Không còn issue ngầm thứ sáu.

Factory idle không giữ lịch sử token. Sau ACK, mọi non-request là stale; một request hợp lệ mới lại có thể được nhận, kể cả caller sai mà tái dùng string token cũ. Uniqueness/generation và chống replay request là trusted-caller precondition như v2, không được claim pure controller chứng thực được lịch sử đó.

## 3. Payload, action và automatic clock precedence choR12

| Ưu tiên | Điều kiện trongR12 | `issue` / transition |
| --- | --- | --- |
| C0 | cancel thiếu/hỏng reason (khác menu/superseded/stop), hoặc abort thiếu/hỏng reason (khác blur/hidden/media-error/clock-error) | invalid-event/no-op. Không đọc clock của abort có reason sai; không đoán reason để unpause. |
| C1 | cancel có reason hợp lệ | null → returning, một return target caller-owned/focus none với reason đó. Event này không có nowMs, không chạy timeout/gap. |
| C2 | media-ready/tick/skip/abort có nowMs thiếu/accessor/non-number/nonfinite hoặc nowMs<lastNowMs; hoặc tick có media payload sai: preparing yêu cầu đúng null, playing yêu cầu number finite>=0 và >=elapsedSeconds cũ | invalid-event → returning, một return reason clock-error/target paused/focus resume. Không clamp/coerce; đây là safety transition, **không phải no-op**. |
| C3 | abort quaC0/C2 | null → returning/paused, đúng explicit abort reason; không đợi tick hoặc bị đổi thành frame-gap/timeout |
| C4 | skip quaC2 | null → returning theo origin, reason skipped; không đợi tick hoặc bị đổi thành automatic timeout/gap. actualStarted=false nếu preparing, true nếu playing; watchedToEnd=false. |
| C5 | media-ready hoặc tick qua clock validity, nowMs-requestedAtMs>30000 | null → returning/paused, reason start-budget-exceeded; ưu tiên hơn prepare-timeout/frame-gap/completed |
| C6 | Preparing tick có nowMs-requestedAtMs>=5000, hoặc preparing media-ready có nowMs-requestedAtMs>5000 | null → returning/paused, reason prepare-timeout; ưu tiên hơn frame-gap |
| C7 | Còn lại, nowMs-lastNowMs>1000 | null → returning/paused, reason frame-gap; ưu tiên hơn started/completed |
| C8 | Preparing media-ready quaC5..C7 | null → playing elapsedSeconds=0, started đúng một lần; update lastNowMs=event.nowMs |
| C9 | Preparing tick quaC5..C7 (mediaElapsedSeconds=null) | null, giữ preparing; lastNowMs=event.nowMs; effects rỗng |
| C10 | Playing tick quaC5/C7 và mediaElapsedSeconds>=plan.durationSeconds | null → returning với reason completed, target/focus theo origin, actualStarted=true/watchedToEnd=true |
| C11 | Playing tick còn lại | null, giữ playing; elapsedSeconds=event.mediaElapsedSeconds, lastNowMs=event.nowMs; effects rỗng |

C0→C11 là exhaustive choR12. Một tick có cả media NaN và wall budget hết điC2 clock-error/invalid-event; một tick clock hợp lệ nhưng đồng thời budget>30s và gap>1s điC5 start-budget-exceeded/null; preparing quá5s và gap>1s điC6 prepare-timeout/null. Với playing tick vừa qua cuối plan vừa gap>1s, C7 frame-gap thắng C10: không đánh watchedToEnd. Explicit cancel/abort/skip có ưu tiên riêng như trên, vì skip/error là đường khác natural-success20–30s; không trì hoãn thao tác người chơi để làm đẹp duration.

`invalid-event` có hai kết quả được phân biệt tường minh: no-op ởR0/R5/R11/C0, hoặc một safety return ởC2. Câu blanket “invalid branches effects rỗng” trong v2 chỉ áp dụng **invalid/no-op branch** trong bảng này, không áp dụng C2 đã được v2 yêu cầu clock-error→paused. Các threshold failures C5..C7 là valid event gây kết thúc an toàn nên issue=null, không gắn invalid-event chỉ vì chúng kết thúc phim.

Tóm tắt toàn bộ issue domain: invalid-request chỉR2; invalid-plan chỉR3; busy chỉR1; stale chỉR6/R7; invalid-event chỉR0/R5/R11/C0/C2; null ởR4/R8/R9/R10/C1/C3..C11. Mọi output return chỉ một effect và vào returning; R9 khiến mọi end lặp không emit lại. ACK đúng mới tạo idle; desired phase/generation guard của main vẫn có ưu tiên menu/stop ngoài controller như v2, không dùng R9 để tự chứng nhận cleanup đã xong.

## 4. lastNowMs và hai checkpoint dùng cùng mốc gesture

- Accepted request ởR4 đặt `requestedAtMs=request.requestedAtMs` và **`lastNowMs=request.nowMs`**, ngay trong state preparing đầu tiên. Không dùng requestedAtMs làm lastNowMs và không đợi tick đầu mới khởi tạo.
- Hai checkpoint là khác nhau: R2 là admissibility tại lúc accept (`now-requested>5000` reject); C6 là expiry sau khi đã preparing, vẫn đo từ **cùng requestedAtMs ban đầu**. Không được cấp thêm5s kể từ accept, ready, retry Promise hoặc tick. Request được accept tại đúng5000ms chưa có nghĩa được chờ thêm.
- Các foreground event hợp lệ có thể giữ state active chỉ là ready/tick ởC8/C9/C11; chúng luôn cập nhật lastNowMs bằng nowMs event vừa được nhận. Cho phép nowMs===lastNowMs và media elapsed===giá trị trước (clock sample/quantization bằng nhau), không đòi strict increase.
- skip/abort với timestamp hợp lệ đi thẳng returning và không giữ các active-clock fields nữa; không có timestamp mới nào để tái sử dụng sau đó. cancel/restored không có nowMs. Request phiên sau khởi tạo clock mới bằngR4, không lấy timestamp phim trước.
- No-op, rejected, stale, duplicate và out-of-phase event không cập nhật bất kỳ clock nào. Safety returns không clamp hay commit sample hỏng; returning chỉ giữ sessionId/exit như v2. Không thêm lastNowMs vào returning để dùng nhầm làm game clock.
- Ví dụ quyết định test: request requestedAtMs=0, nowMs=4000 hợp lệ → lastNowMs4000; tick nowMs4500/null là gap500, chưa timeout. Nếu khởi tạo nhầm0 sẽ ra frame-gap: implementation đó sai. Một request cùng mốc nhưng nowMs5001 bị reject trước khi tạo state và không thể emit prepare-media.

## 5. Exact boundaries và projection — acceptance đề xuất, chưa chạy

Các hàng sau giả định envelope/token/plan/payload hợp lệ và không bị gate ưu tiên hơn chặn; test phải ghi rõ các preconditions đó thay vì dựng trusted state bằng cast:

| Input/boundary | Expected assertion |
| --- | --- |
| requestedAtMs===nowMs | R4 accepted nếu plan/context đúng; lastNowMs=nowMs. Numeric origin của wall clock chỉ cần finite/monotonic, không tự thêm luật >=0 ngoài v2. |
| accept request với now-requested=5000 | R4 accepted preparing, lastNowMs=now; chưa started. Với5000.001 hoặc5001 → R2 invalid-request/no-op. |
| accepted preparing, media-ready tại age5000, gap<=1000, xử lý trước timeout tick | C8 playing/elapsed0/started; sau đó tick age5000 áp dụng playing rules, không prepare-timeout |
| accepted preparing, tick tại age5000/media=null, xử lý trước ready | C6 returning/prepare-timeout/null. Ready cùng timestamp đến sau → R9 null/no-op; không started |
| ready ở age5000.001 hoặc5001 | C6 prepare-timeout/null nếu chưa returning. Cùng gesture, không cộng5s sau accept |
| foreground gap=1000; so với1001 |1000 được đi tiếp;1001 → C7 frame-gap/null nếu chưa có budget/prepare expiry ưu tiên hơn. Test riêng tick và ready; no-op duplicate không rebase lastNowMs. |
| gap500ms, media elapsed tăng0.5s | C11 project đầy đủ0.5s; không game-dt clamp, không replay cue history |
| playing tick tại age30000 | Không C5; có thể C10 completed hoặc C11 playing tùy media elapsed, nếu gap<=1000. Equality không timeout;30000.001/30001 → C5 start-budget-exceeded/null trước completion |
| plan duration=20 hoặc25 | validator success nếu tất cả windows đúng;19.999 hoặc25.001, nonfinite → invalid-plan; không exceptions cho short-duration production/test plan |
| nowMs<lastNowMs; media elapsed<giá trị trước; NaN/Infinity/missing/accessor/wrong-type trên matching active tick | C2 invalid-event + một clock-error return; input không đổi; getter không được invoke |
| cue tại elapsed===start; elapsed===end | start active, end inactive theo `[start,end)`; nếu cue sau bắt đầu đúng end thì cue sau active, không hai cue/không phát lịch sử |
| preparing và cueA.start=0 | getOpeningView trả A/progress0/cueIdnull bất kể tick null; không VO khi chưa armed |
| vừa C8 playing/elapsed0 và cueA.start=0 | getOpeningView cueId=`cs-text-01-opening-a`; nếu cueA.start>0 thì null |
| shot A/B boundary | Tại exact B.start, shot B/progress0; tương tự B/C. Tick media>=total duration chuyển returning, viewnull; không tạo shot thứ tư hoặc replay các cuts |
| duplicate restored sau ACK; media-ready sau started; các end sau returning | Lần lượt stale/null/null và effects rỗng, owned-copy, không clock rebase hoặc đổi exit |

Cue C literal **cố ý giữ ID legacy `cs-text-01-a`**, cùng board cs1 với A/B mới, để không đổi producer/shared types đã bind. Validator chỉ nhận đúng ba IDs và thứ tự v2. `cs-text-01-opening-c`, `cs-text-01-c`, future cue IDs hoặc hoán đổi A/B/C phải reject invalid-plan; không normalize/alias hoặc tự sửa ID cho giống pattern. Plan/header introId khác cs1 cũng invalid-plan. Đây không phải yêu cầu đổi narrative/VO/shared contracts.

Mọi test đề xuất phải kiểm state input/nested plan/context/exit còn nguyên sau call; output không dùng chung input references, kể cả idle/no-op/invalid branches. Effect exit và state returning.exit cũng là các bản owned độc lập để caller vô tình sửa effect không làm hỏng state. getOpeningView trả projection mới hoặc null, không đẩy raw plan ra ngoài. Null issue ở duplicate không có nghĩa được mutate state hoặc dùng lại effects cũ. Chưa có test file, compiler hoặc command test nào được tạo/chạy trong lượt clarification.

## 6. Scope/guard và STOP

V3 không đổi target20–30s Start→FPS natural success, plan20..25 inclusive/target24s chưa đo, media master B06, held gameplay clock/no-catchup, return contexts, held-key quarantine, world door prepare/readiness, producer permission, child-caption hoặc shot-proof dependencies của v1/v2. Không thêm source API, tích hợp main, thực thi campaign/save/AI, camera tọa độ, VO/child assets hoặc proof giả. Root gửi v2+v3 đúng B02-CORE PRE lại; chưa có PASS chov3. Sau exact PASS vẫn cần ledger/thaw/dispatch trước source write; không tự mở lease từ PASS của A02/producer.

Guard lúc bắt đầu lượt này44/44 metadata và inventory31 khớp freeze7. Trong lúc soạn, Root thông báo sẽ LIMITED_THAW chỉ hai audio files cho06 pilot gainA, API không đổi; vì vậy guard cuối **chỉ khẳng định42 tệp ngoài audio SHA256+mtime_ns+size giữ nguyên và inventory31 khớp**, không khẳng định44 stable. Hai audio paths `src/ma-giau-lac/audio/index.ts`, `src/ma-giau-lac/audio/audio.test.ts` là authorized exception theo authority/dispatch củaRoot, không phải external conflict; không ghi đè hoặc kiểm thử cạnh tranh. Contracts/core/main vẫnSTOP và nằm trong42 guard. V1/v2 hashes giữ nguyên; kiểm nanosecond bằng Python integer, không roundtrip JavaScript Number.

**STOPWRITE / STOPRUN — bàn giao proposal/hash choRoot PRE lại; không Claude, code/test source, browser, subagent, commit/push hoặc ghi repo gốc.**
