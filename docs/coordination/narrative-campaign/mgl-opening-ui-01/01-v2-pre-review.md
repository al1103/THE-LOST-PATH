Tôi review xong theo đúng yêu cầu: so khớp kế hoạch v2 với nguồn hiện tại, không giả định đã chạy lệnh/kiểm thử nào.

## A. Additive optional interface members (6 members)

Đối chiếu từng member với `contracts.ts` hiện tại: không có field/method trùng tên (`presentation`, `canReplayOpening`, `onSkipPresentation`, `onReplayOpening`, `isPresentationReady`, `setViewmodelHidden` đều chưa tồn tại), tất cả đều optional nên không phá vỡ consumer hiện có (`main.ts`, UI, flashlight). Không đụng `GamePhase`/`GameSettings`/`RunState`/`SaveData`/`GameAudio` như cam kết.

**A: PASS**

## B. UI presentation/readiness/replay + viewmodel mask + tests

Ba ambiguity/kẽ hở kỹ thuật tôi coi là chặn triển khai đúng đặc tả (không phải chỉ "khó" mà là **thiếu định nghĩa** khiến implementer phải tự bịa, trái tinh thần "hook DOM ổn định" của chính kế hoạch):

1. **Thiếu tên hook DOM ổn định cho nút Skip.** Mục 4 chỉ định nghĩa rõ `[data-ui-action="replay-opening"]` và `[data-ui-action="resume"]` là "binding chung UI/main/check-ui/05", nhưng nút Skip (bắt buộc cho `isPresentationReady()`, cho 05 DOM test, cho check-ui static check) **không có `data-ui-action` nào được đặt tên trong toàn bộ addendum**. Nếu 04 tự chọn tên, 05/02/check-ui có thể lệch nhau — đúng loại lỗi mà quy tắc "selectors chung" ở AGENTS.md §3 (grep toàn repo trước khi coi là xong) muốn tránh. Cần bổ sung tên hook tường minh trước khi triển khai.

2. **"có named click listener đã bind" không thể tự kiểm tra được từ runtime UI.** Kiến trúc hiện tại (`ui/index.ts`) dùng **một** listener delegated gắn trên `root`, không gắn trực tiếp từng button. JS trang không có API chuẩn để introspect "element này có listener X đã bind" (đó là tính năng DevTools-only, không expose cho page script). Nếu `isPresentationReady()` phải tự xác nhận điều kiện này như một phần của "query DOM thật", kế hoạch cần làm rõ đây là **cờ nội bộ do UI tự ghi nhận khi mount xong** (ví dụ: `mountedSessionId` được set đúng lúc chính handler delegated đã active), chứ không phải một phép dò DOM độc lập — nếu không làm rõ, hai implementer sẽ hiểu khác nhau về "true" nghĩa là gì.

3. **"focus Skip đã thành công đồng bộ ở entry" mâu thuẫn tiềm ẩn với "Tab vẫn điều hướng trong presentation".** Nếu đây là điều kiện *live* (đang focus Skip tại thời điểm query) thì user Tab sang nơi khác sẽ làm `isPresentationReady()` tự chuyển false mãi mãi dù phần còn lại hoàn toàn hợp lệ — trái với việc đặc tả cho phép Tab điều hướng tự do. Nếu đây là một **latch một lần tại entry** (đã từng focus thành công, không cần đang focus) thì không mâu thuẫn. Kế hoạch cần chốt rõ cái nào, vì hai cách hiểu cho ra hành vi khác hẳn và ảnh hưởng trực tiếp tới test "stable node/focus 12 frame" ở mục 6.3.

Các điểm khác tôi ghi nhận nhưng **không** coi là chặn (thực thi được, chỉ cần cẩn thận):
- Panel "presentation" không nằm trong `GamePhase`, nên vòng lặp hiện tại `for (name of Object.keys(panels)) panels[name].hidden = phase !== name` phải được bổ sung một nhánh orthogonal cho `snapshot.presentation` (ẩn menu/HUD/prompt/toast khi có presentation, độc lập với state machine theo phase) — đúng như mục 4 yêu cầu, chỉ là cần refactor không nhỏ trong `update()`.
- CSS layer mới phải khác hẳn `.mgl-screen` (vốn có nền gradient tối + backdrop-filter) để đạt "transparent, world vẫn hiện" — cần class CSS riêng, không tái dùng class cũ.
- Mask M (THREE.Mesh recursive trừ `beam` theo identity) khớp tốt với cấu trúc rig hiện tại: `update()` không mutate `.visible` của các mesh tay/thân đèn (chỉ mutate `group.visible`, `light.visible`, `beam.visible`), nên set `visible=false` trên M sẽ bền qua các frame tiếp theo mà không bị `update()` ghi đè — không phát hiện race ở đây.
- `data-ui-action="replay-opening"` chèn giữa Retry và Menu không phá focus-on-phase-entry hiện tại (vẫn chọn `button:not(:disabled)` đầu tiên = Resume).
- Perf: `isPresentationReady()` gọi `getBoundingClientRect()` ép reflow — chấp nhận được nếu chỉ gọi tại các mốc main chỉ định (không mỗi frame), nhưng nên ghi rõ tần suất gọi cho phép.
- Caption/subtitle de-dup theo cueId cần state đóng gói tương tự pattern `lastPromptSignature` đã có — khả thi, không chặn.

**B: BLOCKED** — cần chốt (1) tên `data-ui-action` cho nút Skip, (2) định nghĩa vận hành thực sự của điều kiện "named click listener đã bind" trong `isPresentationReady()`, (3) live-check vs latch-tại-entry cho điều kiện focus Skip — trước khi giao 04 triển khai, nếu không sẽ phát sinh bất đồng giữa 04/02/05/check-ui giống đúng loại rủi ro mà AGENTS.md §3 đang cố ngăn.

## OVERALL: BLOCKED

A tự nó có thể merge trước (PASS), nhưng vì B phụ thuộc trực tiếp vào các optional member của A để triển khai, và B có 3 điểm mơ hồ thật sự ảnh hưởng tiêu chí nghiệm thu, nên theo đúng quy trình ở AGENTS.md ("Chỉ triển khai khi Claude trả PASS cho bản hiện tại... nếu đổi phạm vi/cách làm/tiêu chí đã duyệt, phải gửi lại") — đề xuất sửa 3 điểm trên trong §3–4 của bản v2 rồi gửi lại bản đã chốt trước khi giao 04 bắt đầu.
