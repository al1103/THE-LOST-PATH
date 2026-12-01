# MGL-CAM-02-LIFECYCLE-FIX — PRE trên HEAD a77d7ff

Ngày 2026-12-01. Chủ sở hữu triển khai: Lead02 (main.ts, core/**). Điều phối00 lưu hồ sơ. QA05 chỉ tests/e2e/ma-giau-lac/cutscene-lifecycle.spec.ts. Là phần sửa lỗi kỹ thuật, không sửa cốt truyện, scene, phụ đề hoặc thoại.

## Nguồn và giới hạn

Worktree cách ly C:/Users/phamt/.codex/worktrees/b306/game từ a77d7ff890cbc0dfa8f72829aefbe1a75a3e5ee1; không ghi runtime vào main checkout đang STOPWRITE. HEAD hiện đã có AI, cutscene, scene tám khu; PRE v2 cũ là design-only và mô tả source cũ nên KHÔNG được dùng để cấp phép patch này. Review yêu cầu kết luận PASS/BLOCKED cho chính phần triển khai nhỏ dưới đây trên source đính kèm.

Lỗi đã đọc được: main.beginCutscene lấy input/camera trước persist, chỉ mark seen khi kết thúc; save() OR với loadSave không xác nhận write mới. Replay list hiển thị ở paused nhưng canReplay chỉ nhận playing. Auto-trigger chạy trước ghost update, và test còn cho phép CS3 khi warning/approaching.

Không đổi schema/khóa save ma-giau-lac-save-v1, DoorId, geometry, render, audio, content, mission semantics hoặc checkpoint rules. Giữ zone/narrative candidates hiện tại làm baseline chưa đạt CAM01; KHÔNG tuyên bố chúng là mission-open receipts đã được kiểm chứng. Checkpoint shrine suy ra CS8, hunt không có termination đầy đủ, camera fallback/framing và viewmodel visibility là các vấn đề riêng còn mở. Patch này không ký Gate hoặc visual PASS.

## Cách sửa, theo thứ tự

1. Runtime queue pendingAuto duy nhất, in-memory, ordered, unique, tối đa 8 ID. eligibleCutsceneForState nhận pendingIds tùy chọn; seen OR pending thỏa chain trong RAM, nhưng không ghi seen giả. Skip ID đã seen/pending, vẫn giữ zone/narrative gates baseline. Mỗi zone-entry candidate được enqueue trước kiểm safe; pending không giữ input, pause, reset clock/AI, hoặc đổi camera. Không serialize queue, không rebuild từ seen/Continue/Retry. Xóa queue/storage latch khi new/continue/retry/menu/death/stop. Death không phát lại event đã xóa.

2. Lead02 bổ sung helper thuần tại core/ghost.ts, canYieldPresentation(runtime): runtime phải hidden, !huntActive, warningElapsed===null, observedSeconds===0; null chỉ dùng khi main chứng minh không có hunt được lên lịch. Main tính selectHuntConfig(state,wellEncounterResolved) hiện hành và activeHuntKey: reject nếu config active, đổi config chưa update, approaching/warning/exposed/caught/observed/retreat còn sống, hidden có warningElapsed/huntActive. Drain FIFO sau ghost simulation publish hiện tại; nếu fail giữ pending và gameplay chạy bình thường. Không clear/reset/teleport ma để tạo safe. Predicate cũng áp dụng manual replay. Khởi tạo CS1 được phép duy nhất tại fresh begin trước frame gameplay đầu, runtime=null chưa từng tick, trước bật hunt; claim và start đồng bộ. Nếu claim CS1 fail, không giữ safe-bootstrap cho frame sau: gameplay chạy, CS1 chờ safe bình thường. Đây không phải cho phép hidden-phase bất kỳ vượt gate.

Giới hạn minh bạch: selectHuntConfig hiện giữ lethal hunt active từ well/yard đến pond, không có trạng thái thoát săn. Vì vậy pending có thể đợi đến pond; KHÔNG sửa kết thúc săn/ngưỡng công bằng trong patch này, KHÔNG hứa cinematic đúng đầu mọi nhiệm vụ đã hoàn chỉnh. Tính an toàn fail-closed được ưu tiên và hồ sơ phải nêu blocker upstream này.

3. Auto head chỉ được bắt đầu sau transaction claim: clone+append seen, storeRunSave(next) true, rồi commit state, shift queue và snapshot/lấy input/begin presenter. Không dùng save() OR load để nhận claim. false/throw: state, input, clocks, pending và presenter nguyên trạng; toast một lần cho attempt, đặt latch chặn auto retry mỗi RAF. Later deliberate save (objective/door/pause save) thử lưu bình thường rồi chỉ rearm latch cho safe frame sau; không gọi start trong callback hoặc tạo write loop. Runtime helper claimCutsceneSeen(state,id,persist) có thể dùng để unit test transaction; không thêm abstraction ngoài nhu cầu này. Replay không ghi seen/progress. Crash sau claim trước frame đầu: Continue không auto-replay; manual replay vẫn có nhờ seen đã lưu. End không mark/save lần hai.

4. Playback snapshot thêm returnPhase playing|paused. canReplay chấp nhận seen khi playing hoặc paused, nhưng main chỉ start khi cùng danger-safe predicate và không active. Replay từ pause giữ state.phase paused suốt phim và restore paused; không auto-resume nguy hiểm. Auto playback returnPhase playing. Chặn onResume/onRetry/onMenu/onPause khi session đang active để các nút pause phía sau không phá ownership; skip vẫn hoạt động. Một đường cleanup idempotent cho normal/skip/presenter begin throw/update throw/missing presenter: dừng presenter, restore pose, clear Q/peek/player keys, reset previous=performance.now(), restore return phase; focus canvas chỉ khi playing, paused trả focus nút resume hiện có nếu cần bằng selector scoped. Không tái khóa chuột tự động nếu không thể có user gesture. Không sửa UI layout/CSS.

5. Trước write đọc lại tệp và kiểm source hashes; một writer02, sau đó STOPWRITE source cho QA. Root không ghi runtime. Không commit/push/merge tự động. Source main giữ nguyên.

## Kiểm thử bắt buộc

- TDD trước production: transaction false/throw không mutate, success persist clone trước side effects, duplicate không ghi lần nữa; test actual helper dùng bởi main.
- Safe predicate từng phase, hidden với huntActive/warningElapsed/observedSeconds; pending giữ unique/order/bound8, chain qua pending, blocked candidate không mất zone-entry; death/retry/menu xóa pending.
- Main/browser: CS1 seen đã có trong save khi phim còn mở; reload giữa phim rồi Continue không auto-CS1; skip trả canvas và F/E/Q/movement không kẹt; storage setItem false/throw không mở phim/không giành input/không RAF retry. Chỉ test storage fault qua addInitScript, không seed progress/save để giả gameplay.
- Replay có seen earned, mở pause thực, click replay khi neutral -> phim hiện; skip/natural completion trả paused, không gameplay tick giữa cleanup; lúc hunt active replay bị từ chối, không đổi timer/phase. Có unit test phase policy và browser regression nếu scene early neutral đạt được; không giả safe AI bằng test hook.
- Full npm run typecheck, npm test, UI checker, npm run build, git diff --check Exit0; QA chạy first-slice và lifecycle E2E trên port riêng/source freeze/hash trước-sau. Capture gameplay thật bằng pipeline hiện có và mở xem ảnh, chỉ xác nhận màn affected không coi toàn cảnh/cả game đã đạt art.

## Thứ tự bàn giao

Claude PRE PASS đúng bản này -> 00 ghi ledger -> 02 đọc lại/hash+viết tests RED rồi runtime GREEN trong worktree -> full checks và STOPWRITE -> QA05 viết/chạy E2E phần này -> root xác minh diff/full checks, tự xem screenshot -> independent reviewer đọc diff (không thay Gate08). Nếu Claude BLOCKED hoặc không có kết luận rõ: không source write, sửa proposal/review lại. Không coi PRE PASS là nghiệm thu.
