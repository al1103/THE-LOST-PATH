# MGL-OPENING-QA-01 v1 — đề xuất QA native cho opening ba nhịp

- Lead05, UUID cố định `01a225c9-2f81-7ff0-b57b-561c4dff8a9a`; ngày 2026-12-01.
- **READ-ONLY PLAN / READY_FOR_ROOT_REVIEW / STOP.** Chỉ tạo proposal và readguard/hash trong `/tmp`; chưa Claude PRE, chưa sửa test/config/source/docsQA, chưa chạy test/probe/browser/capture/render. Không có Exit0 kiểm thử, runtime/VO/visual/Gate PASS để nhận.
- Repo duy nhất `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. SOURCE FREEZE7 audio còn active; Root đang đo PCM độc quyền. Không đụng original repo, không tạo subagent, không tự gọi Claude hoặc cạnh tranh CPU bằng compiler/tests.
- Phạm vi sản phẩm: đúng một native-3D CS1 mới sau Start, ba nhịp A/B/C, mục tiêu xem hết khoảng24s trong yêu cầu20–30s; tự chuyển gameplay. Continue/Retry không ép phim. Camera/pose/FOV/stance/torch/clocks/progress được bảo toàn, held-input quarantine tới nhả, blur/hidden trả paused và không auto-unpause. Không activate chiến dịch tám màn.

## 1. Căn cứ thực tế và bindings

Đã đọc AGENTS/TEAM/README/ARCHITECTURE/QUALITY-GATES/LEASES/profile05, design+plan gốc; chỉ giữ fact chưa bị AGENTS thay thế. Đã đọc cả sáu tệp hiện hành trong `tests/e2e/ma-giau-lac/`, toàn `ui/index.ts`, `main.ts`, `core/player.ts`, contracts, state; phần rig thực hiện viewmodel/beam, UI CSS/checker, config và báo cáo isolated attempt4. Không dùng các mô tả mỹ thuật cũ làm chuẩn mới.

| Đầu vào | Binding chính xác tại lúc soạn | Phạm vi dùng |
| --- | --- | --- |
| `/tmp/mgl-opening-ui01-proposal.md` | SHA256 `38c9d3aada41830603faad4c73317431f04f4a200d5c7f1628aed90506e4f2c3` | Đề xuất04v1: presentation snapshot, skip, stable node, mask chỉ surface meshes; chưa readiness/replay delta của02. |
| `/tmp/mgl-opening-shots01-proposal.md` | SHA256 `c17b1d29b8c1e6f4b0a98faf696669ef5d93ceea5034d932ea3927967fa8b5c0` | Sáu primary/fallback candidates, chưa shot/luma proof; aspects4:3/16:10/16:9 là dải cần PRE, không chứng nhận. |
| `/tmp/mgl-opening-runtime01-proposal.md` | v1, SHA256 `06cd3a29b80bdc2ef4c363a8cd3a879e86325fa0435be5be0e4bd06d27b674f1` | Đã đọc đầy đủ; pure opening còn API candidates, chưa implementation/PRE/final handoff. A02/D03/B02/C02/06B là các dependency riêng. |
| Opening nội dung01 | outline SHA `7ea2ac3a3939ca32f430cb435b7dedd62b3db43afcaee5371f2b93072aaf475f`; actual PRE review trong `docs/coordination/narrative-campaign/mgl-opening-01/01-outline-v1-pre-review.md` | PASS nội dung ba nhịp, không phải runtime/voice/timing PASS. |
| `/tmp/mgl-isolated-qa.config.ts` | SHA256 `9328ef77c72c79ee4323e72125560790bf072dcabb271d3c1366183905f670b9` | Config isolated mà Root xác nhận: Chrome, port5174, 1worker, timeout45_000, expect10_000, retries mặc định0, ảnh/trace/video off. Không đổi file này. |
| Repo `playwright.ma-giau-lac.config.ts` | SHA256 `d9d2d415f8dfa096f7914697609834765ac6987de770c25b9bb72a995c47ddaf` | Timeout30_000/port5176 là cấu hình khác; không sửa hoặc đánh đồng với isolated45s. |

27 input records SHA/size/mtime_ns (Python integers) nằm ở `/tmp/mgl-opening-qa01-readguard.json`. Guard chỉ các file liệt kê, không tuyên bố toàn source stable hoặc thay manifest SOURCE FREEZE7. UI/shots/runtime proposals còn ghi freeze/status cũ; chỉ lấy đề xuất kỹ thuật và dùng authority hiện tại từ Root. Các bindings này chưa cấp quyền triển khai.

## 2. Inventory sáu tệp QA và các giả định Start cũ

Suite hiện có **10 bài**: first-slice5, doors1, rendering2, ui2; bảy hành trình thực sự Start, ba negative-save tests không Start. Không có opening API/DOM hiện hành để test gọi. J hiện chỉ toast, chưa phải transcript/replay reader.

| Tệp hiện có | Giả định hoặc trách nhiệm | Delta nhỏ dự kiến sau PRE |
| --- | --- | --- |
| `test-support.ts` (81 dòng) | Auto fixture bắt pageerror/console.error/graphics/requestfailed/external network; `settleRendering`, GL samples32, readEarnedSave. | Giữ toàn fixture/whitelist/thresholds nguyên trạng. Thêm đúng một helper native skip theo semantic UI đã04 bàn giao; có thể trả tọa độ click thật cuối cùng. Không gọi app internals. |
| `native-door-aim.ts` (55 dòng) | Đo nút Start, native mouse.click, trả Start center làm cursor origin; native aim yêu cầu pointer lock thật trước mỗi bước20px và đảo hành trình. | Sau click Start gọi helper skip, trả **origin native thực sau skip**. Không giữ tọa độ Start nếu chuột đã click Skip; không thay pointer-lock asserts/aim envelope/reverse. |
| `first-slice.spec.ts` (64 dòng) | Test cảnh chờ HUD/canvas/focus ngay; test earned Continue giữ W2200 ngay sau Start. Ba invalid-save cases độc lập. | Chèn helper skip ngay sau hai Start click; giữ menu/foreign/malformed/current-key checks và các assertion sau đó. Không thêm helper vào Continue. |
| `doors.spec.ts` (50 dòng) | Start qua native helper rồi focus→W2200; Q220+E, native close/reverse, E reopen, wait400 và Q+W1700. | Được thích nghi qua shared native helper; **không cần sửa tệp này** nếu API helper giữ nguyên. Toàn hành trình/assertions/deadlines nguyên byte tại phần sau entry. |
| `rendering.spec.ts` (55 dòng) | Hai Start trực tiếp; F/pixel samples/focus phụ thuộc đã vào FPS. Viewports1280×800→960×640→1920×1080. | Chèn helper sau hai Start click. Không dời F vào phim, không giảm ngưỡng mean±5/peak64/sample32, không đổi durations/bounds/assertions. |
| `ui.spec.ts` (88 dòng) | Test gate-focus qua native helper; test paused Retry Start trực tiếp rồi W2200; stable elementHandle qua12RAF, Tab/Enter. | Test đầu thích nghi qua helper; test Retry chèn skip sau Start. Giữ node/focus12RAF, Enter/gate, Tab order, earned-save/reset-door/clue/landmark asserts. Không helper skip sau Retry. |

Minimal write set05: sửa `test-support.ts`, `native-door-aim.ts`, `first-slice.spec.ts`, `rendering.spec.ts`, `ui.spec.ts`; mới `opening.spec.ts`. `doors.spec.ts` thuộc tập guard và regression nhưng dự kiến **không diff**. Không sửa config/package/runtime hoặc `tests/e2e/v2/**`. Không xóa, nới, thay polling bằng sleep lớn, đổi native aiming, hoặc sửa gameplay cho test xanh.

### Helper skip dùng cho các hành trình cũ

1. Giữ nguyên thao tác Start thật hiện có. Đợi nút semantic Skip thật visible/enabled theo contract04 final; không `if visible then skip` mà âm thầm chấp nhận opening vắng.
2. Đo boundingBox công khai, tính center trong viewport, dùng `page.mouse.click`; sau đó chỉ đợi overlay đóng, HUD/canvas/focus gameplay hiện theo UI final. Không `evaluate(onSkip)`, dispatchEvent giả, teleport, sửa save hoặc clock.
3. Trả tọa độ center **của chính click cuối**, dùng làm native origin cho `startWithNativeMouseOrigin`; giữ type MousePoint. Nếu final pointer policy cần một canvas click riêng, đó phải là gesture thật được PRE cho helper và origin phải là tọa độ click ấy, không tự thêm để che lỗi skip handoff.
4. Existing real-pointer-lock assertions trong aim vẫn bắt fail nếu môi trường được Root chọn không cấp lock. Không thay bằng focus hoặc kéo chuột để làm legacy test xanh; fallback-look có bài riêng.
5. Helper chỉ ở entry Start của legacy journeys; dedicated opening tests không gọi helper trước phần đang kiểm. Không auto fixture skip mọi phim vì sẽ che chính lỗi opening.

## 3. Quan sát gì thật, điều gì cần bằng chứng owner

| Yêu cầu | Đường quan sát hợp lệ | Giới hạn không được nâng phạm vi |
| --- | --- | --- |
| Start→opening→game, subtitle/skip/focus | Accessible roles/names, public DOM visible/hidden/activeElement, same connected node qua RAF, native keyboard/mouse và prompt thật. | Chưa hardcode tên panel/data-* mới trước04 final; polling visible sau click không tự chứng minh frame đầu tiên. |
| Skip ngay frame đầu | Native fresh Esc ngay sau Start; quan sát UI tại frame công khai đầu có thể lấy.04 phải có test đồng bộ `update()` cho nút enabled/focused trước await/RAF,02 review capture ordering. | Không wrap/patch RAF hoặc scheduler rồi gọi đó là native first-frame proof. DOM read-only observer được phép; không thay app callbacks. |
| Không cấp map/giấy/checkpoint/mission | Fresh browser context, đọc save **thực được app commit mới** qua readEarnedSave, public objective/interaction và hành trình kiếm gate/map thật.02 tests/review mở đầu không gọi progression. | Bytes save đứng yên giữa phim có thể là stale cache. Không dùng nó để chứng minh clock/AI/torch/camera frozen. Intro-started/session replay permission khác quest credit. |
| Pose/FOV/quaternion/stance/torch/time exact |02 tests trên actual production controller/helpers và before/after snapshot; review main call-sites hold/unwind/first-gameplay elapsed0.04 tests actual rig mask + mixed visibility. | Public DOM/save hiện không xuất FOV, pose, time, torch. Không thêm window debug API, đọc closure, test injection hoặc tuyên bố E2E đã đo exact từ save. Nếu main orchestration chưa có test seam đã PRE, ghi rõ review-only/gap cho phần ấy. |
| Same beauty/normal/depth camera |02 unit/integration bằng actual passed camera refs, near/far/projection/resize; read-only review frame paths/try-finally. Native fixture bắt GL lỗi.03/07 proof profiles/subjects riêng. | Không source grep hoặc GL no-error thành proof toàn pipeline nhìn đúng. Không chụp ảnh; numeric luma trong RAM chỉ sau PRE/dispatch riêng. |
| Mask tay/vỏ/glass nhưng giữ light/beam |04 Node/Three tests actual rig: hierarchy/ref/transforms, original visibility, light intensity/visibility, beam length/power/pose và restore idempotent. | Không `group.visible=false`, phase menu/ending hoặc torch=false để cứu shot. F-off new-run không đủ chứng minh light/beam bảo toàn; cần F-on/low-charge context hợp lệ ở owner tests/replay proof. |
| Dispose/stop |02 controller lifecycle tests stale jobs/cancel/unwind;04 dispose/mask/listener tests; main stop delegation review. Native menu→Start lặp kiểm side effects quan sát được. | UI hiện không có public `stop()`; menu/new-run không dispose renderer. Không gọi startGame/stop qua evaluate rồi gắn nhãn E2E native, không nhận full GPU disposal từ restart UI. |

Save witness dự kiến: new context không seed progress → Start/finish hoặc skip thật → public pause tạo save commit theo policy hiện tại → đọc payload có phase paused sau transition; kiểm fields progress thật. Final02 phải xác nhận policy commit đó vẫn đúng. Nếu khác, bind witness mới trước PRE. Không seed save gate/mission để “test Continue”; fixtures JSON hỏng/foreign cho negative isolation và settings preferences là ngoại lệ có mục đích khác, không earned progress.

## 4. Ma trận mới `opening.spec.ts` (mỗi dòng là test hoặc cases tách riêng)

Tên/nút/cue selectors chờ04/01 final. Các literals tiếng Việt lấy đúng producer01 đã bàn giao; test assertions có thể đối chiếu literal đã duyệt nhưng không tạo catalog runtime hoặc xem nội dung chưa mở. Không chụp/lưu/gửi ảnh, trace hoặc video.

| ID | Thao tác native | Assertion/coverage chính |
| --- | --- | --- |
| O01 natural-finish | Start đúng một lần, không phím skip; theo dõi ba subtitle A/B/C đúng thứ tự, rồi tự vào game. Sau đó fresh W2200 và gesture canvas/look thật khi cần. | Chỉ một opening, subtitle VI/mỗi cue ổn định, HUD/prompt không tranh quyền, canvas focus; không cần Start thứ hai; W đi được và look không bị hiểu nhầm từ focus. Đo duration thực bằng monotonic timestamps/DOM transition, không fake clock. Bài này là natural end duy nhất, khoảng24s theo measured plan final. |
| O02 first-frame Esc | Start click, fresh Esc ngay khi UI entry đã được dựng; giữ Esc/repeat rồi nhả. | Bỏ qua không wait/confirm/hold; cùng Esc không chạy tiếp nhánh pause/resume; một handoff, overlay hết, canvas/HUD đúng, không tự paused vì phím skip. Chuỗi event quarantine được02 pure tests bổ sung. |
| O03/O04 mid/late skip | Mỗi case fresh run; native skip tại nhịp B và gần cuối C dựa cue/window final. | Skip vẫn enabled, không double finish/race với natural end; cleanup subtitle và voice session; gameplay usable. Không chỉ sleep tới mốc rồi giả cue đã chạy; cửa sổ measured/cue public xác nhận trước action. |
| O05 semantic skip cases | Fresh Enter, Space, click riêng; Start bằng click/Enter/Space phân bổ các case độc lập. | Nút skip thật stable/focused; đúng một activation, không Enter/Space synthetic click muộn; phím khởi động đang held không tự skip tới nhả rồi nhấn mới. Same node connected/focused12RAF qua cue/frame; tab không rơi xuống HUD/menu. |
| O06 held W | Giữ W trong phim, skip bằng click, vẫn giữ W sau handoff; nhả rồi fresh W tới gate. | Không được di chuyển vì held repeat còn cũ; native negative prompt window + fresh press đạt prompt dùng làm hành vi quan sát. Exact zero movement yêu cầu02 snapshot/input tests, không giả “prompt vắng = pose bằng nhau”. Không thay W2200 legacy. |
| O07 held Q/F/E | Giữ/phát repeat Q,F,E trong phim; skip bằng gesture khác; giữ qua boundary rồi nhả, dùng fresh key. Tách cases để không che lẫn nhau. | Không door/inspect/map/torch action rò sau phim; sau nhả fresh key dùng được. Native dùng save commit/progress/prompt và F thay sáng thật sau handoff; Q18°/exact torch fields do actual owner tests. Không dùng F-off screenshot/pixel phim đang chuyển camera làm oracle torch. |
| O08 Continue/Retry | Earn gate bằng W/E thật; reload Continue thật. Earn run riêng→pause Tab/Enter Retry. | Không ép xem opening, không historical queue, HUD/canvas đúng; giữ nguyên toàn assertions Continue/Retry cũ. Negative auto-play quan sát qua ít nhất12RAF + pure origin policy, không tuyên bố observation ngắn chứng minh mọi tương lai. |
| O09 blur/hidden→focus | Trong preparing hoặc shotB, chuyển sang tab trống thật bằng browser/page focus, xác nhận visibility/hasFocus thực rồi quay lại. Hai cases nếu môi trường hỗ trợ. | Theo02v1: abort/unwind tới paused, Skip/subtitle hết, Resume usable; focus lại không unpause/restart/cue muộn. Chỉ Resume native mới chơi. Không `dispatchEvent(new Event('blur'))` hoặc patch visibility rồi gọi là native. Nếu runner không tạo được actual blur, báo gap, không silent skip/PASS. |
| O10 menu→newStart | Earn/open gate thật→pause→Menu→Start mới→observe/skip opening; sau handoff W/E gate path. | New run không thừa cửa90°, target action closed/open đúng; begin prepare cả hai cánh/collider/occluder chính xác do03 tests. Chạy một vòng có chủ đích, không lặp vô hạn để kiếm xanh. |
| O11 paused replay | Live new-run đã started/skip→pause→nút replay earned thật khi canReplay flag/proof hợp lệ; skip hoặc finish. | Replay không quest/save delta, không auto-unpause, focus trả đúng replay/Resume. Cold Continue không fabricate replay permission. Chỉ active nếu04 revised UI + current door/torch shot proof hoàn tất; thiếu dependency là task chưa ready, không seed permission/call callback. |
| O12 muted/volume0 | Seed preferences hợp lệ dưới `ma-giau-lac-settings-v1` (không progress), hai cases muted và volume0. Start qua đủ active cues cần thiết rồi skip. | Subtitle bắt buộc vẫn hiểu ba ý; caption chỉ event child-count thật đã arm theo06B. DOM text không chứng minh âm thanh được nghe/đo đúng; không fake caption cho noise/engine-stall. Không chạy natural24s thêm ở cả hai case. |
| O13 reduced motion | OS reduce bằng emulateMedia và setting reducedMotion=true là hai cases độc lập; Start, đổi shot rồi skip. | Chữ/skip không animation chặn; static checked fallback selection/không pan,FOV jump do02/03 tests/proof. CSS tĩnh không tự chứng minh camera đã giảm motion. |
| O14 edge viewport/resize | Khởi đầu640×480 (4:3),1280×800 (16:10),1920×1080 (16:9), và resize khi phim active; tách case theo ngân sách. | Skip/subtitle bounding boxes nằm trong viewport, wrap không che nút, focus dùng được, canvas buffer hợp lệ/no GL faults. Giữ legacy resize asserts. Portrait/ultrawide ngoài profile-proof phải chốt safe behavior trước PRE; không tự thêm crop/letterbox hoặc suy frustum từ bounds DOM. |
| O15 lifecycle race | Public menu/new-start thay session nếu UI có đường hợp lệ; blur/skip trong preparing; quan sát old captions/cues/UI không sống lại. | Native chỉ chứng minh effects công khai. Late audio promise after stop/menu/newrun và stop/start tài nguyên phải02/06 test production generation guards, không monkeypatch main/private AudioContext từ E2E. |

O11 phụ thuộc replay current-context proof có thể bị giữ lại; điều đó phải ghi BLOCKED cho requirement replay, không xóa case rồi nhận đầy đủ opening đã xong. Tương tự thực tế chưa có06B voice/child event, không bật text+ambience rồi ghi phim đủ âm. Các lỗi readiness/foreground gap>1s/error→paused theo02v1 cần pure tests và source review; không tạo “native runtime error” bằng chọc app internals.

### Ngân sách thời gian và độ tin cậy

- Giữ **45_000ms global** của config isolated Root đã chọn, expect10_000, worker1, retries0 và toàn deadlines/assertions legacy. Repo config30s không sửa. **Không xin local timeout exception ở v1**: O01 một natural pass khoảng24s + navigation/post-handoff≤10s nằm trong45s; các cases khác skip sớm hoặc tách test, không gộp nhiều natural plays.
- Chưa có measured24s production plan. Trước PRE phải bind duration D và cue windows final từ06/02. Yêu cầu20–30s phải chốt có tính preparing hay không:02 hiện cho preparing≤5s, timeline tới30s sẽ có thể thành35s Start→handoff. QA đề nghị target24s và tổng Start→handoff≤30s trong điều kiện ready/foreground bình thường; trường hợp timeout→paused là error path, không success. Không tự duyệt ngưỡng số khi02 chưa chốt.
- Nếu Root chọn config repo30s hoặc D/required interaction mới không nằm trong budget, STOP báo budget và xin PRE riêng cho đúng một bài trước viết; không tăng45s toàn suite, không tự setTimeout theo máy chậm. Không dùng retry/repeat-each để kiếm kết quả xanh.
- Timing rAF trên CI headless có scheduler jitter; log raw monotonic times/cue events, active focus và readiness transition. Độ dài đúng, nội dung đúng và thứ tự là assertions khác nhau; timestamp lệch không tự sửa threshold sau thất bại.

## 5. Bằng chứng owner bắt buộc trước khi QA native nhận run-ready

**02 final handoff** phải chốt paths/signatures thực, generated plan/version/hash, measured duration/clock origin, input/snapshot/return-context semantics, listener cleanup và main call-sites. B02 API hiện chỉ candidates; QA không viết import/API giả để compile trước. Cần dữ liệu tests actual production module cho once/skip/abort/timeout/discontinuity, Start/Continue/Retry/replay, quarantine/repeat/up/held pointer, stale audio promises, no catch-up frame, no credit. Đọc main để xác minh không gọi world.update/flashlight.update/advancePlayer kể cả dt0 khi hold (chúng có side effects), restore trước mở input, aspect theo resize nhưng FOV/pose exact, token invalidation trước cleanup.

**04 revised handoff** phải bind delta từ runtime02: isPresentationReady, canReplayOpening/onReplayOpening, one-path Enter/Space và stable Skip node. Cần actual rig tests cả F-off/on/low-charge, mixed original mesh visibility, idempotence/mask restore/dispose; beam/light/lens refs/intensity/clip/uniforms không đổi. Không lấy04v1 PRE tương lai làm đã đủ delta02.

**03/07 handoff** phải bind prepareRunDoors cho tất cả leafs, signed endpoint/collider/occluder/actions đồng bộ, update0 invariants giữ; sáu shot primary/fallback geometry+meaningful-surface luma proof, effective UI area/aspects/source hashes, actual replay variants. Không dùng actor/camera trigger hoặc fake positive dt để chuẩn bị cửa, không thêm world/art change ngoài PRE.

**01 final producer** phải bound exact v4/shared types/helper source after DATA closure; chỉ getUnlockedCutsceneText hợp lệ, không raw future catalog. **06** phải có06A actual handoff và06B riêng (VO/child asset offline, measured windows, schedule/cancel/error API/graph proof). Root PCM A không chứng minh An VO/child-count hoặc actual game audio.

**00/Root** ghi PRE đúng patch/section, ledger trước giao lease, thaw theo writer order, freeze mới stable hashes và chọn runner/config/server/output. Root báo quota Claude hiện chặn PRE mới;05 không tự gọi lại hay tự duyệt. Không source/test write trong lúc PCM/freeze chưa lift.

## 6. Trình tự áp dụng và lệnh nghiệm thu đề nghị sau PRE/thaw

1. Root/00 nhận final bindings02/01/03/04/06, giải quyết duration/viewport/replay/observability gaps, gửi đúng QA proposal+diff/helper scope cho Claude độc lập PRE khi khả dụng. Nếu scope đổi, version/review lại; không reuse nội dung outline PASS thành test/runtime PASS.
2. Sau Root cấp lease05, reread ngay các file sắp sửa; chỉ patch entry adapters và thêm opening.spec như trên. Giữ toàn existing assertions/durations/deadlines và fixture whitelist. Guard diff/mtime trong tác vụ kéo dài; nếu outside writer drift thì STOP, không revert.
3. Owner sources xong và STOP; Root source freeze mới chốt runtime+tests+producer/assets/config/inventory. Các acceptance commands sau đây là **chưa chạy** và chỉ thực hiện khi được Root dispatch:

```sh
npm run typecheck
node src/ma-giau-lac/ui/check-ui.mjs
npm test
```

Root chạy một strict TypeScript check **bao gồm actual seven QA files** với cấu hình/types đã duyệt; không tạo config/source ngoài lease để tắt lỗi. Existing product tsconfig cần đọc lại xem có include E2E không, không nhận typecheck sản phẩm thay bằng chứng QA-spec compile.

Targeted mới trước, một lượt không retry; exact config vẫn hash được Root chọn, dùng output mới để không đè attempt4:

```sh
MGL_SKIP_SCREENSHOTS=1 node node_modules/@playwright/test/cli.js test opening.spec.ts --config /tmp/mgl-isolated-qa.config.ts --workers=1 --output=/tmp/mgl-opening-qa01-targeted
```

Sau targeted PASS và không source/test đổi, một full suite có cả10 legacy + opening cases; không chỉ rerun10 cũ rồi nhận opening PASS:

```sh
MGL_SKIP_SCREENSHOTS=1 node node_modules/@playwright/test/cli.js test --config /tmp/mgl-isolated-qa.config.ts --workers=1 --output=/tmp/mgl-opening-qa01-full
```

`npm run test:e2e` là project command Gate mặc định nhưng repo config30s/server5176 khác isolated runner. Root phải ghi rõ dùng runner nào, không tự chạy thêm hoặc restart server để lấy nhãn npm. Chỉ Root chạy build/Windows packaging/forced-offline khi Gate cho phép; QA05 không tự pack hoặc suy localhost0external thành file:// Windows PASS.

4. Mỗi run lưu exact command/cwd/config hash, UTC+monotonic times, raw logs/exit, test counts/case IDs, request/runtime faults, public cue/focus observations và SHA/size/mtime_ns trước/sau/final của freeze inventory. Source drift làm evidence mất scope, giữ raw fail, gửi đúng owner; không blind repeat. Thư mục QA mới theo lease05 chỉ khi thaw, không đè evidence cũ.
5. Sau run read-back result/log/report và guard; bàn giao phạm vi/limitations thật rồi STOP. Không ảnh/trace/video theo override, không gửi ảnh Claude. Numeric/DOM/Node tests không đóng visual/art acceptance; P1 torch/contact, Gate và game đầy đủ còn yêu cầu chữ ký07/05/08/06 theo QUALITY-GATES.

## 7. Historical evidence và kết luận bàn giao

`docs/qa/ma-giau-lac/mgl-isolated-e2e/attempt-4-report.md` ghi native04/attempt4 10/10, Exit0 dưới config45s trên source03I+02I+03J cũ. **Chỉ historical regression baseline**; run đó không có campaign/cutscene/VO/final torch và tự không ký Gate. Không reuse kết quả hoặc hash cũ để mở Gate hay kết luận intro mới đã chạy. Mọi consumer test sau opening thay đổi phải chạy lại đúng freeze mới.

Lượt này chỉ đọc/list/search/hash và tạo các tệp `/tmp` được giao. Không compiler, test, checker, Claude, browser hoặc probe được chạy; không báo Exit0 test không có thật. Input guard27 được kiểm trước ghi và kiểm lại sau ghi; không sửa repo/source/tests/docs/config hoặc audio evidence của Root.

**STOP sau proposal/hash.** Phần QA plan hoàn tất để Root gom review, còn test implementation/QA acceptance **BLOCKED bởi PRE/final handoff02 và các bindings01/03/04/06, source thaw/freeze mới**. Không tự dispatch, không tự lift freeze, không tự gọi lại Claude sau quota và không hỏi user xác nhận chung chung.
