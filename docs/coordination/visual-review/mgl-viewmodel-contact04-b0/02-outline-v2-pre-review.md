**Phạm vi review:** Tôi chỉ đánh giá dàn ý B0 + addendum V2 ở mức SPEC-AUTHORING PERMISSION — tức là có đủ rõ ràng để cho phép 04 bắt đầu soạn bản thiết kế chi tiết hay không, không yêu cầu witness số liệu/geometry hoàn tất (đó chính là deliverable của bản chi tiết sắp tới). V2 được áp dụng ưu tiên khi có khác biệt với V1, đúng như addendum nêu.

**Đối chiếu 5 điểm V2 với các mơ hồ đã khiến vòng trước BLOCKED:**

1. Stance relation → giới hạn rõ: chỉ transform/anchor theo 2 trạng thái standing/crouch đã có, không re-parent, không animation/blend mới, không đổi crouch/camera/physics. Nếu cần input/API mới ngoài lease04 → báo Root, PRE riêng. Rõ ràng, không còn ambiguity về việc 04 có được tự ý đụng cơ chế crouch/camera không — câu trả lời là không.
2. Ownership geometry mới → khóa chặt vào `flashlight/geometry.ts` và `flashlight/index.ts`, không ghi/mượn quyền file của 03, không nối vào world mesh/collider. Điều này khớp đúng ranh giới lease `src/ma-giau-lac/flashlight/**` của 04 trong AGENTS.md — không có xung đột lease.
3. Pose families 1–4, không bắt buộc 1–1, nhưng bắt buộc bảng đầy đủ 9 fixture ánh xạ family/families; thiếu mapping hoặc thiếu tham số family → UNREADY. Đây là tiêu chí rõ ràng để tự chấm bản chi tiết, không đòi hỏi witness trước khi author.
4. Đường thoát khi không tìm được thiết kế khả thi (BLOCKED_B0 → Root) có tiêu chí rõ (nêu đúng fixture/constraint xung đột), và khóa rõ 04 không được tự nới bounds/tolerance hay tuyên bố infeasible toàn domain từ vài mẫu.
5. Quy trình tuần tự SHA → Root bind → 07 đọc → 04 sửa → Root xác nhận cùng version → Claude PRE là rõ ràng, loại bỏ nguy cơ review song song hai bản.

**Mơ hồ còn sót (không chặn, chỉ ghi chú cho 00/04 khi viết bản chi tiết):**
- Addendum không định nghĩa cụ thể "formal STOP" là gì về mặt hình thức (commit message cố định? file trạng thái riêng? thông báo trong TASK-LEDGER?) — nên để bản chi tiết hoặc quy trình 00 chốt định dạng cụ thể, nhưng không cần giải quyết trước khi cho phép soạn spec.
- Điểm 1 addendum nói 04 "đọc camera/stance qua đường dữ liệu hiện có" nhưng chưa liệt kê field/API cụ thể (ví dụ tên trường trong `contracts.ts`) — đây đúng là việc bản chi tiết phải liệt kê, không phải điều kiện tiên quyết của outline.

Cả hai điểm trên là việc cần làm **trong** bản chi tiết, không phải lỗ hổng khiến outline không thể bắt đầu author.

**Kết luận:** Dàn ý B0 kết hợp addendum V2 đã đóng đủ các mơ hồ gây BLOCKED ở vòng trước (ranh giới lease, phạm vi stance, pose-family mapping, lối thoát khi infeasible, quy trình version hoá) mà không đòi hỏi numerical witness hay geometry hoàn chỉnh trước khi cho phép soạn spec — đúng tinh thần yêu cầu review.

OVERALL: PASS
