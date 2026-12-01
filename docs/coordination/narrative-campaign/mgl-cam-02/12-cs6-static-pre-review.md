Reviewing the CAM02-CS6-PROOF-01 read-only static-audit request for ambiguity and process risk.

**Điểm mơ hồ / thiếu tiêu chí:**

1. **"Trước đề xuất sửa camera/geometry" vs phạm vi thực thi mục "Thực hiện sau PASS"** — phần "Thực hiện sau PASS" đã mô tả chi tiết bước 1–5 bao gồm cả script chẩn đoán node/three tái tạo camera/ma trận. Văn bản PRE gọi đây là "chỉ đọc" nhưng việc chạy script tùy biến (dù qua stdin, không ghi production) vẫn là một hoạt động cần tiêu chí rõ: cần nêu rõ **không được ghi file tạm vào bất kỳ đâu trong worktree ngoài report cuối**, kể cả scratch. Hiện không có câu cấm việc đó tường minh (chỉ cấm sửa production source/config/test/package) — nên bổ sung.

2. **"Hash source toàn bộ trước/sau phải không đổi"** — không nêu cơ chế xác minh cụ thể (ví dụ hash của đúng những file nào: toàn bộ `src/ma-giau-lac/**` hay chỉ 3 file đính kèm). Nếu không giới hạn phạm vi hash rõ, 07 có thể tự quyết "toàn bộ" là gì — rủi ro tiêu chí nghiệm thu không nhất quán giữa các lần audit.

3. **Vai trò "shot fallback cùng vai trò chưa có"** — mục "Bối cảnh có thật" liệt kê 4 fallback thiếu (lever→player, floodline→lever, doorway→floodline, lamp→lever) nhưng không định nghĩa tiêu chí để 07 xác nhận "thiếu" là đúng (ví dụ: fallback có thể nằm ở nơi khác trong code mà audit chưa tìm thấy). Nên yêu cầu 07 tự chứng minh bằng grep/liệt kê toàn bộ resolveAnchor() fallback thay vì nhận định có sẵn làm input — hiện task đưa sẵn kết luận này như "bối cảnh có thật", có rủi ro anchoring 07 vào kết luận đã cho thay vì tự đo lại độc lập. Đặc biệt vì phần 1 yêu cầu "07 đọc lại source/hash và xác minh số liệu cũ" — nên tách rõ: số liệu cũ là giả thuyết cần kiểm chứng lại, không phải sự kiện đã xác lập.

4. Tiêu chí báo cáo nói "giữ tách facts/static measurements/unknowns" nhưng không có cấu trúc đề mục bắt buộc (ví dụ bảng 3 cột) — mơ hồ nhẹ, không chặn.

**Rủi ro:**
- Thấp: phạm vi ghi bị giới hạn đúng 1 file báo cáo, lease rõ, không chạm production, không approval runtime. Rủi ro leo thang phạm vi (scope creep từ "static audit" sang "bắt đầu sửa camera số") được phòng ngừa tốt bởi câu "Đầu ra là cơ sở viết đúng proposal... không có quyền triển khai từ PASS lần này."
- Trung bình: việc đưa sẵn "Bối cảnh có thật" (số liệu cũ, danh sách fallback thiếu) làm input có thể khiến 07 xác nhận lại mà không tự grep độc lập, vi phạm chính yêu cầu AGENTS.md về tự grep toàn bộ consumers trước khi kết luận.

**Không phải blocker cho đúng phần audit này** — các điểm trên là cải thiện tiêu chí, không phải lỗi chặn quy trình read-only. Không yêu cầu quyết định chung chung nào từ người dùng ở bước này.

PASS