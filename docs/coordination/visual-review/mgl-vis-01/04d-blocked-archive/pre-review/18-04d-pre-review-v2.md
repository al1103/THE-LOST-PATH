# 04D revisedV2 PRE

CLI Exit0; PASS để triển khai/kiểm thử đúng boundedproposal, chưa runtime/visual/Gate.

**PRE_MGL_VIS_04D revisedV2 — KẾT LUẬN: PASS** (cho đúng phạm vi, công thức, invariants và test-matrix trình bày ở trên; kèm các rủi ro/điều kiện bắt buộc phải thực hiện trong lúc triển khai, không phải mở lại phạm vi).

**Vì sao PASS — các điểm đã kiểm tra chặt:**

1. *Toán học constraint hợp lệ.* Bất đẳng thức `n_j·r*d >= margin - b_j - min_h(n_j·h)` lấy `min_h(n_j·h)` (hull vertex xấu nhất) nên bảo thủ đúng hướng cho mọi điểm hull, không chỉ điểm biên. Công thức head-frustum `a·r*d <= -maxHead` cùng logic chia dấu `a>eps/−eps/|a|<=eps` xử lý đúng case rỗng mà không chia 0. Không phát hiện lỗi dấu hay logic trong phần derive depth interval.
2. *Công thức Y rút gọn hợp lệ với giả định rõ:* `(Qc*v).y` chỉ phụ thuộc pitch nếu rotation order là yaw (global Y, ngoài) rồi pitch (local X, trong) — đây là convention chuẩn FPS camera three.js và việc bỏ yaw khỏi công thức Y là đúng về mặt toán, **miễn `PlayerController` thực sự dựng quaternion theo đúng thứ tự này** — đề xuất không tự xác nhận lại điều này trong source đã dẫn, cần Agent 02/04 xác nhận một dòng trong `player.ts` trước khi dựa vào công thức rút gọn này (không phải lý do BLOCKED vì `group.position=r*d-q*g` là local-frame, không thực sự cần công thức Y toàn cục để chạy — công thức Y chỉ mang tính minh hoạ, không phải đường tính chính dùng trong code).
3. *Finite search, không while vô hạn:* tối đa 45 orientation × 70 ray = 3150 interval, rõ ràng có chặn trên.
4. *Zero-valid-endpoint → giữ BLOCKED cứng, không fallback ngầm* — đây là điểm quan trọng nhất về an toàn và được nêu rõ, không mơ hồ.
5. *Margin nội bộ đổi .020→.001/.002 được thừa nhận là convention nội bộ, không phải invariant user*, và solver vẫn solve ở cushion cao hơn (.002/.020) rồi mới chấp nhận ở ngưỡng thấp hơn (.001/.018) — đúng hướng (solve bảo thủ hơn accept), không phải nới lỏng ẩn.

**Rủi ro/điều kiện BẮT BUỘC theo dõi khi triển khai (không phải blocker để bắt đầu, nhưng phải xử lý trước khi coi D là merge-ready):**

- **Chọn `upper depth` (d=high) trong khoảng hợp lệ chưa có lý do rõ.** Có thể tạo tư thế tay vươn xa bất thường. Root phải tự chụp và xem riêng chi tiết này ở vài case pitch âm/dương, không chỉ coi diện tích bbox hợp lệ là đủ.
- **660 case chỉ là tường phẳng Box + sàn phẳng, KHÔNG phải occluder thật của level (cửa, đồ vật, góc không vuông, tủ thờ...).** Đề xuất đã tự nhận điều này (`Actual-world sweep cần độc lập 07/08...`) — đây là điều kiện cứng phải hoàn tất trước khi gate/merge, không được coi 660/660 là đủ bằng chứng actual-world.
- **minVertex đo được đúng bằng .002 (chạm đúng ngưỡng mục tiêu, không có biên dự phòng thêm)** — convex hull không bắt được các khe lõm (giữa ngón tay...), nên cushion 2mm đối với occluder thật có góc cạnh phức tạp (không phải box) cần kiểm thêm, không chỉ dựa 660 case box.
- **Chuyển frame camera-local ↔ world-up ở góc tường không liên tục (đã tự nhận không có continuity giữa 2 endpoint)** — khi triển khai thật, Root phải chụp đúng khoảnh khắc người chơi đi ngang góc tường để bắt "giật" tư thế tay, đây là chỗ dễ lộ lỗi nhất khi test thực tế.
- Cần test case tường minh buộc "0 candidate khả dụng" phải trả về `BLOCKED` (giữ base pose), không được assert ngầm dựa vào may mắn không gặp trường hợp này trong 660 case.

Không có điểm nào đủ mơ hồ để chặn việc bắt đầu viết mã/test theo đúng bounded-scope này. Tiếp tục triển khai `flashlight/**` theo đúng công thức, rồi quay lại review ảnh tự thực hiện + actual-world sweep 07/08/QA05 trước khi merge, đúng như đề xuất đã tự đặt ra.

Điều phối xác minh: câu cuối reviewer ghi “BLOCKED (giữ base pose)” không được hiểu là trả base đã xuyên tường. Proposal hiện hành cấm rõ fallback ấy. Zero-endpoint phải là lỗi kiểm chứng tường minh, không được đánh nhãn safe hoặc hiển thị base không an toàn; không nghiệm thu nếu reachable trong gameplay hỗ trợ. Fixture camera bên trong solid là miền không có lời giải, phải báo failure rõ. Y minh họa được xác nhận player.ts dùng rotation.order=YXZ; code chính vẫn dùng quaternion/local formula.
