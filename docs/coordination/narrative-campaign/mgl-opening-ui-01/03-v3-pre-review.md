# Review B (v3) — Đóng ba điểm mơ hồ của v2

## 1. Exact Skip hook — ĐÃ ĐÓNG
`[data-ui-action="skip-presentation"]` + `type="button"` + tên accessible `"Bỏ qua"` là một chuỗi cụ thể, không mơ hồ. Quy định "một Skip node xuyên frames/cues/sessions" khớp với baseline (`createUI` dựng DOM một lần, markup tĩnh) — không mâu thuẫn với cách `MARKUP` hiện tại được chèn một lần vào `root.innerHTML`. Tiêu chí nghiệm thu ("exactSkip hook/name/type") có thể kiểm bằng cách đọc thuộc tính/markup tĩnh, không cần suy luận hành vi runtime. Đủ cụ thể, có thể test.

## 2. Định nghĩa "cài đặt" delegated listener — ĐÃ ĐÓNG
Giải pháp: cờ nội bộ `clickHandlerBound` (false khởi tạo → true ngay sau `root.addEventListener` cài đúng named handler → false trước `removeEventListener`/dispose). Điểm mạnh:
- Tránh hẳn việc introspect browser listener registry (vốn không khả thi/không chuẩn) — rõ ràng bị cấm tường minh.
- Cờ chỉ là bookkeeping nội bộ, được tiêu thụ **gián tiếp** qua `isPresentationReady()` công khai; mục "component harness dùng realDOM/publicAPI, không truy cập flags/latch private" nhất quán với điều này — test không đọc thẳng `clickHandlerBound`, chỉ quan sát hệ quả qua query công khai. Không có xung đột nội tại.
- Vì baseline hiện tại chỉ gọi `root.addEventListener('click', handleClick)` một lần lúc dựng UI (không phải theo từng session), cờ này về bản chất tương đương "UI chưa dispose" — đơn giản nhưng **nhất quán và vẫn thỏa điều kiện nghiệm thu** ("flag installation true trước readiness/false khi dispose"), không gây mơ hồ còn sót.

Kết luận: định nghĩa "installation" giờ là tường minh, do UI tự quản lý, test được qua hành vi quan sát được (không cần đọc private state).

## 3. Entry latch vs live focus — ĐÃ ĐÓNG
Latch được định nghĩa chính xác: mỗi session set đúng một lần đồng bộ lúc mount, true chỉ khi `document.activeElement === Skip` ngay sau lần focus đó; mọi hành vi sau đó (Tab, blur, focus nơi khác) **không** làm latch false và **không** kích hoạt query tự refocus. Session mới/reset/dispose xóa latch — rõ thời điểm tái thủ đắc. Các live-check khác (visibility/ownership/layout/callback/installation) vẫn phải đạt song song, nên latch không "miễn trừ" toàn bộ các điều kiện còn lại của `isPresentationReady`.

Tiêu chí nghiệm thu đi kèm là falsifiable rõ ràng: "focus-entry thành công → true", "redirected-entry failure → false", "sau true entry chuyển focus sang nơi khác vẫn giữ true nếu live checks khác đủ", "chuyển session phải reacquire". Không còn chỗ cho cách đọc "always live activeElement===Skip" như v2 cũ — ambiguity gốc đã bị loại bỏ bằng one definition duy nhất.

## Kiểm tra nhất quán chéo với phần còn lại của v2 (không đổi)
- Không mâu thuẫn với `lastPhase`-driven auto-focus hiện có trong baseline (`ui/index.ts`): yêu cầu "không để lastPhase loop focus menu/pause trong presentation" đã có từ v2 §4, v3 không đổi phạm vi này, chỉ làm rõ phần entry-focus riêng cho Skip.
- Không đụng tới mask/hand-geometry (giữ nguyên v2, không nằm trong 3 điểm cần sửa).
- Không mở rộng call-site của `isPresentationReady` hay đổi no-argument signature; polling-ban vẫn giữ.
- Optional interface types (Scope A) không bị đổi bởi addendum này — đúng như đã nêu.

## Không còn mơ hồ mới phát sinh
Cả ba điểm sửa đều là định nghĩa đóng (closed-form): có chuỗi hook chính xác, có automation/state-machine rõ ràng cho cờ cài đặt, có quy tắc set/clear rõ ràng cho latch theo session. Không migrate thêm phạm vi, không thêm API, không đụng main/geometry/audio ngoài những gì v2 đã cho phép.

---

## Verdict

**B: PASS**
**OVERALL: PASS**
