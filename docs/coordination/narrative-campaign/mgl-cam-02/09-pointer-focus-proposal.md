# PRE07 — Cutscene pointer ownership và synchronous replay focus

2026-12-01, worktree b306 từ HEAD a77d7ff, trên delta PRE06 đã PASS/triển khai. Xin review trước khi ghi code07. Owner02 chỉ main.ts; Owner04 chỉ ui/index.ts; QA05 chỉ tests/e2e/ma-giau-lac/cutscene-lifecycle.spec.ts và mới cutscene-ui.spec.ts. Root giữ docs/harness. Main checkout STOPWRITE runtime. Không đổi schema, AI, triggers, geometry, render, audio, content hoặc CSS.

## Bằng chứng và yêu cầu

Freeze1 64file hash ổn định: full276unit/typecheck/UI/build/diff Exit0. Browser lifecycle3PASS/3timeout: cả ba mắc ở skipToGameplay mouse click; stack xác nhận canvas intercepts pointer events trong lúc nút Skip visible/enabled/stable. Fresh begin() gọi tryTriggerCutscene(null) xong vẫn requestPointerLock vô điều kiện. beginCutscene chỉ clear keys, không release pointer lock. Đây là lỗi nút skip với người chơi, không đổi helper sang Space để che. Existing regression6PASS/2FAIL cổng mất close prompt sau mở; sẽ đo riêng baseline readonly, không tự sửa cửa.

Reviewer độc lập tìm P2focus: replay từ paused nếu presenter.begin throw/absent thì begin→end xảy ra đồng bộ trước UI.update. UI chưa thấy activeCutscene, phase vẫn paused, không có transition để focus Resume; focus còn replay button. Hai vấn đề này nằm trong input/cleanup của PRE06 nhưng cần phương án bổ sung07 này. Không cấp Gate/fairness/campaign.

## Phương án triển khai nhỏ

02 main.ts:
- Khi beginCutscene sau durable claim/capture pose, thay chuỗi player.clear/qHeld/peek bằng helper releaseInput hiện có để clear keys/Q/peek và exitPointerLock nếu canvas đang sở hữu. Không release input trước claim thành công; storage failure vẫn chơi bình thường.
- Tại cuối begin(new/continue/retry), chỉ gọi requestPointerLock nếu !activeCutscene. Đặc biệt CS1 đang active không được request lock mới sau khi đã release. Case storage claim fail/movie absent đã cleanup thì gameplay bình thường vẫn có thể request theo user click Begin như trước.
- Thêm duy nhất document pointerlockchange handler: nếu activeCutscene và document.pointerLockElement===canvas thì exitPointerLock. Bắt trường hợp request cũ hoàn tất trễ sau khi cinematic bắt đầu. Handler không reset phase/pose/AI/timer; không vòng lặp khi lock đã release. Gỡ đúng listener trong stop. Không auto-request lock khi end/skip; click canvas trong gameplay dùng PlayerController.attach sẵn có để request bằng gesture thật. Không sửa player.ts hoặc thêm fallback/input layer.

04 ui/index.ts:
- Thêm boolean pendingReplayFocus nội bộ, set true TRƯỚC gọi onReplayCutscene hợp lệ. Không đặt focus ngay lúc callback bắt đầu.
- Trong update sau khi panels và cutscene panel đã cập nhật: nếu pendingReplayFocus && !cutscene, clearflag; nếu phase===paused thì focus resume hiện có. Khi phim active giữ flag tới khi kết thúc, focus Skip như hiện tại. Khi callback kết thúc đồng bộ và UI chưa quan sát active snapshot, lần update kế vẫn trả focus Resume. Nếu phase khác paused thì chỉ clearflag, không chiếm focus gameplay/menu. Giữ mọi state.phase, nội dung, CSS, visibility/beam khác nguyên.

## Kiểm thử và nghiệm thu

Giữ nguyên mouse-click skip helper sáu ca đang thất bại để làm RED thật; rerun sáu ca trên nguồn sửa phải có6PASS, trong đó old earned save, replay skip và natural completion phải đi tới assertion chính, không còn timeout. Bổ sung check document.pointerLockElement===null khi phim visible, mouse Skip hoạt động, gameplay click canvas dùng lại input bình thường, keyboard Skip vẫn regression.

QA05 thêm component DOM browser test cutscene-ui.spec.ts cho same-turn cancellation: tạo createUI tại container fixture riêng bằng module UI hiện có, snapshot paused hợp lệ với seenCS1 và callback replay mô phỏng main catch/cleanup hoàn tất đồng bộ (không active snapshot nào); click replay thật rồi update cùng paused snapshot, Resume phải focus. Đây là UNIT COMPONENT FIXTURE, không giả save/gameplay progress hoặc bằng chứng chơi game; không inject internal game state. Có thể test callback throw đã catch/absent tương đương cùng input snapshot shape. Test phải RED trên UI hiện tại trước04 sửa rồi GREEN. Thêm case callback sang menu/playing không bị focus Resume. Không cần public debug API hoặc dependency jsdom.

QA bổ sung guard test trong replay active: dispatch DOM click lên hidden resume/retry/menu để exercise callbacks (fault injection UI, không gọi internal game function); kiểm film còn visible, phase paused, save/progress không đổi. Các ca gameplay thường vẫn real keyboard/mouse và earned save, không seed save.

Sau07: full typecheck/npmtest/UI/build/diff Exit0; sourcefreeze mới trước browserQA/hash before/after, capture ảnh gameplay thật đã bỏ pause panel; root mở xem. Không thay tests cửa để xanh; đo baseline bằng main checkout read-only source hash trước/sau/cổng riêng, nếu source drift thì kết luận inconclusive. Không source write ngoài worktree.

## Thứ tự

Claude PASS chính07→00 ledger→QA viết component test và chạy RED source hiện tại đã frozen→02 main+04UI theo lease, không overlap→full checks+STOPWRITE→freeze2→QA lifecycle/component/regressions→root verify/reviewer scoped rereview. Nếu BLOCKED/no conclusion: không source write. At-most-once/queue/rearm/timing của PRE06 giữ nguyên. Không tự ký Gate.
