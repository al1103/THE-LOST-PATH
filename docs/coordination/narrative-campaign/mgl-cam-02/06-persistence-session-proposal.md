# MGL-CAM-02-PERSISTENCE-SESSION — PRE06

Owner02; QA05; coordinator00. Date2026-12-01. Source worktree b306 HEAD a77d7ff890cbc0dfa8f72829aefbe1a75a3e5ee1, isolated from main STOPWRITE.

## Đúng phạm vi xin duyệt triển khai

Sửa hai lỗi độc lập trong vòng đời hiện có: durable seen claim trước phim và replay từ pause trả đúng paused. Chỉ02 sửa main.ts, core/cutscenes.ts, core/cutscenes.test.ts. Lead04 chỉ sửa ui/index.ts để ẩn pause panel trong replay và restore focus đúng phase. QA05 thêm tests/e2e/ma-giau-lac/cutscene-lifecycle.spec.ts. Không sửa ghost.ts/contracts/state schema/world/CSS/flashlight/audio/content. Harness root hiện đã có playwright.cam02-local.config.ts chỉ đổi port/chrome/output để QA cách ly.

PRE05 bị BLOCKED vì global danger-safe gate mới gây starvation CS3–CS5. Bản06 BỎ TOÀN BỘ thay đổi AI/safety predicate và KHÔNG đổi thời điểm trigger trước ghost update. Giữ đúng baseline/spec: CS3 có thể phát trong warning, danger clocks được đóng băng suốt session và giữ nguyên khi resume. Đoạn spec CS3 này mâu thuẫn với policy safe-window cũ trong PRE04; không tự giải mâu thuẫn rộng ở bản06. Root chỉ cấp bugfix persistence/session, không tuyên bố cả lifecycle/fairness hoặc campaign đạt. Không dùng BLOCKED trước làm phép duyệt.

## A. Claim seen và thất bại lưu

Candidate generation (zone/narrative/chain) giữ nguyên lúc storage healthy, không thêm hunt gate, không defer CS3–5. Thêm pendingIds tùy chọn vào eligibility: seen OR pending chỉ cho prerequisite, bỏ candidate đã seen/pending, không ghi seen giả. pendingAuto bounded unique FIFO tối đa8 ID, RAM-only. Candidate enqueue rồi thử claim head ngay tại điểm tryTriggerCutscene hiện tại. Bình thường storage healthy, head phát cùng thời điểm như baseline. Queue chỉ giữ event chưa thể claim (storage failure); không serialize/reconstruct từ load. Reset queue+latch trên begin new/continue/retry, menu, death, stop.

Helper thuần claimCutsceneSeen(state,id,persist): nếu seen thì trả kết quả duplicate không ghi; nếu chưa seen clone state/append seen, persist(next) true mới trả success next. False/throw trả failure, state gốc không mutate. Main commit next state trước active/playback/input/presenter. Không gọi save() OR loadRunSave làm durable ack. CanContinue chỉ true sau write này (hoặc bản save cũ hợp lệ cho mục đích Continue), save cũ không cấp phép movie mới.

Claim fail: giữ queue, state, input, clocks và presenter; toast1lần/attempt; set persistenceBlocked latch. RAF không gọi persist nữa trong khi latch. Bootstrap/internal save ngay trong begin() KHÔNG rearm claim vừa fail; save nhận tham số rearm tường minh, default false. Chỉ một deliberate save xảy ra sau bootstrap (door/objective/pause) thực hiện lần lưu của nó rồi chỉ rearm latch cho tryTriggerCutscene frame kế; không start trong callback/không spin. Pending không pause/reset AI. Retry luôn clone CURRENT state, không giữ clone cũ lúc enqueue để tránh mất clue/door/checkpoint kiếm sau failure. After success shift queue, start session. Nếu crash giữa claim và frame đầu, seen vẫn được ghi, Continue không tự lặp CS1, manual replay còn trong seen. 00 chốt at-most-once là tradeoff đã nêu ở PRE04 để ngăn movie loop; không cần UX mới hoặc migration. End/skip không mark/save lần2. Presenter begin/update throw hoặc absent: cleanup idempotent, seen đã lưu vẫn giữ.

## B. Replay và restore

canReplayCutscene nhận seen trong playing hoặc paused, reject menu/dead/ending. Không gọi storage khi replay; không thêm seen/progress/mission. Main không gọi onResume để chạy replay từ pause: giữ state.phase paused trong toàn phiên. Snapshot returnPhase playing|paused trong CutscenePlaybackState; beginCutscenePlayback thêm arg tùy chọn mặc định playing để callers hiện tại không vỡ. Auto snapshot playing; replay paused snapshot paused.

Một đường endCutscene cleanup cho finish/skip/begin throw/update throw/missing presenter: capture local playback; clear active/playback trước; presenter.skip() bảo vệ lỗi; player.reset(pose), clearQ/peek/player keys, prompt undef, reset previous=performance.now(), restore returnPhase. Lặp cleanup không tác dụng. Canvas focus chỉ khi return playing; paused để UI04 trả focus nút resume hiện có sau ui.update; không focus phần tử hidden ngay trong main cleanup. No frame playing giữa kết thúc paused replay và người dùng bấm resume.

Guard onStart/onContinue/onResume/onRetry/onMenu/onPause trong active session để pause controls dưới overlay không phá ownership; skip vẫn ngay lập tức. Lead04 dùng snapshot.activeCutscene hiện có để ẩn các gameplay/paused panels khi phim active, giữ cutscene panel; ở transition phim kết thúc và phase vẫn paused, sau unhide panel/hide skip thì focus nút resume hiện có. Không gán phase playing để che pause. Không sửa CSS/layout hoặc ẩn viewmodel/beam. Existing player/camera/world behavior khác giữ nguyên. Không bổ sung pointer-lock reacquire tự động hay gameplay state khác.

## C. Test/acceptance

TDD: test helper claim false/throw/true/duplicate và state isolation, persist nhận seen trước active callback; pending unique/order/bounded/chain không giả seen; replay phase matrix và defensive pose/returnPhase. Phải có RED thật trước code.

Regression bắt buộc CS3/4/5 khi matching zone/clue/seen đúng, ghost approaching/warning/exposed và storage healthy vẫn là candidate/phát ngay như baseline, không có gate mới hoặc dồn về pond. Bộ main/browser kiểm durable ordering: vào game thật, khi CS1 panel vẫn visible, readEarnedSave đã chứa cs1; reload giữa phim -> Continue không auto-CS1. Ghi lỗi bằng addInitScript patch Storage.prototype.setItem cho đúng save key, KHÔNG seed save/progress: không movie, canvas input hoạt động, đếm write không tăng mỗi RAF; deliberate pause save rearm cho một attempt tại playing frame sau resume, không loop. Ghi lỗi phải có case save cũ hợp lệ earned vẫn không cho durable claim mới (unit transaction dùng callback false). Các tests không inject game state/hook để giả gameplay.

Replay browser dùng chính cs1 đã earned, skip về gameplay, Escape pause, click replay list -> panel visible trong paused; skip/natural completion về paused, resume focus đúng; click resume/retry/menu phía sau trong active không thay phase/progress. Theo dõi runtime/WebGL/external-network fixture, không tắt cảnh báo để xanh. AI clocks pause có unit hiện tại cộng test runtime ở nơi khả thi; không gọi là QA toàn hành trình/Gate.

Full npm run typecheck, npm test, UI checker, npm run build, git diff --check Exit0. 02 STOPWRITE sau full checks/hash;05 E2E source freeze/port riêng, capture affected gameplay thật;root mở xem ảnh và kiểm hash trước/sau. 08 hoặc reviewer độc lập đọc diff, không ký Gate nếu còn blocker ngoài scope.

## D. Handoff/order

Claude trả PASS cho chính06 ->00 ghi ledger ->02 đọc lại source/hash và triển khai TDD đúng lease;04 chỉ ui/index.ts độc lập theo hợp đồng activeCutscene sẵn có -> cả hai STOPWRITE ->QA05 regression ->root verify và reviewer độc lập. Không commit/push/merge tự động, không source write main. BLOCKED/no clear conclusion -> dừng source, revise06. Các vấn đề còn mở: mission receipt thay zone; shrine checkpoint không chứng minh resolved name; legacy recovery; safe-window policy conflict; CS6 framing/fallback/lighting. Patch không nhận công các phần đó.
