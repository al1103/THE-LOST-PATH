# PRE Review — MGL-CAM-02-LIFECYCLE-FIX (HEAD a77d7ff)

## Xác nhận baseline đã mô tả đúng nguồn

Đối chiếu với `main.ts`/`core/cutscenes.ts` hiện tại, bốn lỗi nêu trong proposal đều khớp với mã thật:
- `beginCutscene` chụp pose/chiếm input ngay lập tức; `markCutsceneSeen` + `save()` chỉ chạy trong `endCutscene`.
- `save()` dùng `storeRunSave(state) || !!loadRunSave()` — write thất bại nhưng có save cũ vẫn báo `canContinue = true`.
- `ui/index.ts` render `replay-list` trong panel `paused`, nhưng `canReplayCutscene` chỉ chấp nhận `state.phase === 'playing'` → nút replay khi paused không làm gì.
- `frame()` gọi `tryTriggerCutscene(previousLevelId)` trước khối cập nhật `ghostRuntime`/`stepGhost`, và `cutscenes.test.ts` có test minh định cho phép `cs3` mở cả khi `ghost.phase` là `approaching`/`warning`.

Phần mô tả lỗi là chính xác, không có baseline nào bị proposal ngầm coi là đã giải quyết ngoài scope.

## Vấn đề chặn (BLOCKED)

**`canYieldPresentation` xung đột trực tiếp với hành vi CS3 đã được đặc tả và test, và gây starvation cho CS3–CS5 trong đa số lượt chơi thật.**

- `selectHuntConfig` hiện giữ `active: true` liên tục từ lúc hoàn tất `well` cho tới khi hoàn tất `pond` (yard-hunt và pond-hunt không có trạng thái "đã kết thúc" trung gian). Vì vậy `huntActive` gần như luôn `true` trong suốt khoảng zone mà CS3, CS4, CS5 được phép mở (đình → ngõ sau đình → nhà ao).
- Proposal yêu cầu drain hàng đợi (tức là mới thực sự bắt đầu trình chiếu) chỉ khi `!huntActive && warningElapsed===null && observedSeconds===0`. Với tình trạng `huntActive` nêu trên, CS3/CS4/CS5 sẽ gần như không bao giờ đủ điều kiện an toàn cho đến khi `pond` hoàn tất — đúng như chính proposal tự thừa nhận ở mục "Giới hạn minh bạch": *"pending có thể đợi đến pond"*.
- Điều này **trái ngược trực tiếp** với đặc tả đã duyệt (`docs/superpowers/specs/2026-11-30-ma-giau-lac-cutscenes.md`, mục CS3): *"Nếu trạng thái có cảnh báo đang được bảo toàn, thời gian còn lại đi qua phim không đổi"* — tức thiết kế gốc chủ đích cho phép phim CS3 CHIẾU TRONG LÚC đang có cảnh báo (đóng băng đồng hồ nguy hiểm trong phim), chứ không phải chờ cảnh báo/hunt kết thúc rồi mới chiếu.
- Test hiện có `"still opens cs3 while the well hunt is actively approaching, preserving a pending warning through the film"` chỉ kiểm `eligibleCutsceneForState` (hàm thuần), nên sẽ không đỏ sau patch — nhưng hành vi thực tế trong game (có chiếu phim hay không) bị quyết định bởi `canYieldPresentation` ở downstream, nên **test xanh không còn phản ánh đúng hành vi runtime**, che giấu một regression nghiêm trọng: CS3–CS5 có thể dồn cục, phát liên tiếp muộn ở gần/ sau khi vào pond thay vì đúng lúc mở từng nhiệm vụ như campaign thiết kế.
- Đây là lỗi **do chính patch tạo ra** (baseline hiện tại, dù lộn xộn về thứ tự so với ghost update, vẫn cho CS3 chiếu ngay khi mở — patch mới là thứ làm nó bị trì hoãn/triệt tiêu), không phải vấn đề baseline đã khai báo sẵn.
- "Kiểm thử bắt buộc" trong proposal không có bất kỳ test nào xác nhận CS3 (hoặc CS4/CS5) vẫn thực sự trình chiếu đúng lúc trong khi hunt đang active — đây là tiêu chí nghiệm thu còn thiếu, lẽ ra phải bắt được chính regression này.

Một predicate an toàn chung cho toàn bộ cutscene không thể đồng thời thỏa mãn "CS3 được phép chiếu giữa lúc cảnh báo" (theo đặc tả) và "chặn mọi cutscene khi đang có cảnh báo/hunt active" (theo `canYieldPresentation`) — phạm vi đề xuất mâu thuẫn nội tại, cần thiết kế lại gate theo từng cutscene (hoặc theo đúng ngữ nghĩa "đóng băng đồng hồ trong phim" thay vì "chờ hunt kết thúc mới chiếu phim"), rồi gửi review lại.

## Điểm mơ hồ khác (không tự nó blocking nhưng cần siết trước khi triển khai)

- `"null chỉ dùng khi main chứng minh không có hunt được lên lịch"` không có tiêu chí cụ thể ngoài case CS1 — nên nêu rõ điều kiện kiểm tra được (ví dụ `ghostRuntime === null`), tránh để người triển khai tự suy luận.
- Việc chuyển thời điểm `markCutsceneSeen`/ghi save từ "cuối phim" sang "claim trước khi bắt đầu" là thay đổi hành vi hợp lý để chặn auto-replay sau crash, nhưng cần ghi rõ trong hồ sơ bàn giao rằng người chơi có thể không bao giờ được xem trọn một cutscene nếu crash xảy ra giữa chừng (chỉ còn đường replay thủ công) — đây là đánh đổi UX cần xác nhận với người dùng/00, không phải lỗi kỹ thuật.

## Kết luận

**BLOCKED** cho bounded implementation scope này. Lý do chính: cơ chế `canYieldPresentation` như mô tả sẽ tạo ra regression mới (CS3–CS5 bị trì hoãn/dồn cục, trái với đặc tả CS3 đã duyệt và với tinh thần test hiện có), và bộ test bắt buộc trong proposal không có tiêu chí nào phát hiện việc này. Cần sửa lại thiết kế predicate (tách theo từng cutscene hoặc đổi ngữ nghĩa từ "chờ hunt kết thúc" sang "đóng băng đồng hồ nguy hiểm trong khi trình chiếu" đúng như spec), bổ sung test xác nhận CS3 vẫn chiếu đúng lúc mở nhiệm vụ dù đang có cảnh báo/hunt, rồi gửi lại bản PRE mới.