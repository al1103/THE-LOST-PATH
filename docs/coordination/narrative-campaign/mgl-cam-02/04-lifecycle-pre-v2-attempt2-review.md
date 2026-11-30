# Đánh giá PRE — MGL-CAM-02 / Lead 02 Lifecycle v2

## 1. Pending auto-event & safe window
Đạt. §2 nêu rõ `pendingAuto` chỉ là metadata: không capture input, không pause clock, không reset ma, không đổi camera khi đang pending — gameplay và mọi danger clock tiếp tục bình thường. Predicate `canYieldPresentation()` fail-closed đúng cách: nêu rõ `hidden` không đủ nếu không chứng minh được bất biến `hidden => không có hunt timer sống`, liệt kê đủ các lý do từ chối (`approach/hunt/warning/exposed/retreat/capture/transition-pending`), và tự nhận hiện tại **chưa có** ghost AI/API này trong checkout — đúng tinh thần "không suy diễn từ hidden/checkpoint". Test ma trận §8.2 bao phủ approaching/warning/exposed/caught/warning-timer-active-with-hidden-phase/capture-pending/transition-pending. Trường hợp death/retry không có dòng test riêng trong mục 2 nhưng được đảm bảo gián tiếp qua `state.phase==='playing'` trong predicate và test mục §8.3 (pending cleared on death). Đủ.

## 2. CS1–CS8 evidence mapping
Đạt. Bảng mapping tách rõ 3 loại evidence (objective: clue/tutorial/no-hunt/resolved-name; boundary: crossing thật từ `03`; progression receipt: do `02` phát ra sau khi khớp combo). Không có CS nào được suy ra chỉ từ checkpoint/clue/vị trí đơn lẻ — mỗi dòng bảng đều yêu cầu ít nhất boundary crossing thật hoặc no-hunt xác thực, và CS8 tách biệt rõ "resolved-name + gate-open gameplay" (02) khỏi "exit crossing" (03, dùng cho ending riêng). Đúng yêu cầu không mượn tên `world` object làm hợp đồng ngầm.

## 3. Legacy migration
Đạt, và xử lý thận trọng đúng mức cần thiết. Giữ nguyên toàn bộ field cũ, không đánh dấu completed/open/seen/resolved lịch sử, không queue Continue tự động, nhưng vẫn cho resume gameplay tại checkpoint cũ và giữ clue không cần thu lại. Đặc biệt tốt: phân biệt rõ `checkpoint:'shrine'` (chỉ chứng minh 3 clue cũ) với "exit đã mở/tên đã giải" — không suy diễn CS7/CS8 từ đó, và `phase:'ending'` cũ cũng không được dùng để tạo resolved-name receipt. Blocker được nêu tường minh (routes phục hồi evidence cho từng checkpoint chưa được CAM-01 định nghĩa) và yêu cầu quyết định sản phẩm từ `01/02/03/07` — không tự bịa route/UX. Đây đúng là loại blocker cần dừng lại chờ quyết định, không phải lỗi của proposal.

## 4. Save-before-event & storage failure
Đạt. Trình tự persist-trước-khi-emit, atomic seen-claim trước khi đổi input ownership, retry chỉ qua hành động lưu tường minh sau đó (không spin mỗi frame), và tradeoff "at-most-once" (crash sau claim thành công → không auto-play, nhưng có thể replay tay) được nêu rõ ràng kèm lý do tránh movie loop.

## 5. Time consumers
Đạt. Phân biệt rõ absolute `context.time` (world/flashlight animation) với `_dt`/cumulative `time`/`stepTime` (door tween, footstep, sway), yêu cầu đóng băng cả hai trong session, không gọi `advancePlayer(elapsed)` khi session active, và reset baseline `previous=performance.now()` khi resume để tránh catch-up step — đúng yêu cầu chỉ đóng băng phiên đang active, không gây giật khi resume.

## 6. Input/Q-E/viewmodel leakage
Đạt. Consume key khởi tạo, clear qHeld/peek/queued input, pointer-lock detach có điều kiện, viewmodel ẩn bằng tagged child geometry (không `group.visible=false`, tránh ẩn nhầm SpotLight/beam thật) — giải quyết đúng rủi ro đã nêu trong input. Test §8.7 bao phủ 8 tổ hợp snapshot và các lỗi focus/pointer-lock/render/audio.

## 7. Test acceptance
Đạt — §8 có ma trận test thuần (không phụ thuộc renderer) chứng minh an toàn phần 02 (predicate, pending, storage failure, migration fixture cho từng checkpoint, snapshot, replay) trước khi cho phép wiring vào `main.ts`, đúng thứ tự phụ thuộc nêu ở §9.

## Nhận xét chung
Proposal không tự ý suy diễn trạng thái từ dữ liệu không tồn tại (ghost API, tutorial receipt, mission fields), fail-closed đúng chỗ, và các điểm chưa thể giải quyết (API AI an toàn, route phục hồi legacy) được nêu thành blocker tường minh yêu cầu PRE/quyết định riêng trước khi 02 lắp consumer — đúng với yêu cầu "không bịa route/UX khi spec chưa định nghĩa" và đúng thứ tự phụ thuộc ở §9. Không có khoảng trống nào buộc phải BLOCKED cho đúng phạm vi PRE lifecycle contract này.

PASS
