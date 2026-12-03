## Review: MGL-OPENING-SHOTS-PROOF01 V2

**Phạm vi review:** chỉ phương pháp/probe tĩnh của V2 (9 PNG, 3 fallback profile, 3 viewport, DPR1). Không đánh giá hình ảnh/gameplay/Gate/C02.

### Điểm làm tốt (đáng ghi nhận, không phải rủi ro)
- Phạm vi bị giới hạn rõ ràng ngay từ đầu (chỉ 3 STATIC fallback, không primary/micro-pan/DPR2/portrait), tránh việc kết quả bị suy rộng ra các phạm vi khác.
- Nguyên tắc clip bảo thủ cho `protected` là đúng: toàn bộ triangle phải nằm ngoài frustum mới được CLEAR, chỉ cần một triangle còn trong/chạm biên là INSUFFICIENT → OPEN. Không có chỗ nào cố "cứu" profile bằng suy luận che khuất (màu đen, fog, alpha, single-ray) thay cho hình học thật.
- Phân tách rõ ràng diagnostic (raycaster đa điểm, histogram độ sáng) với proof (frustum clip hình học + manual judgment của 03+Root). Không chỗ nào đánh tráo hai loại này.
- Kết luận tối đa chỉ là `COMPONENT_STATIC_CLEAR` theo từng case, không tự nhận Gate/QA/audio/main.
- Có self-check cho utility clip (3 tình huống: trong nhưng cắt, hoàn toàn ngoài, chạm biên ambiguous) trước khi dùng cho browser thật — đúng kiểu kiểm chứng công cụ trước khi tin kết quả.
- Không đề xuất engine occlusion tổng quát; nhánh không khả thi (paper vào frustum) được xử lý đúng bằng "xin pose delta PRE riêng", không viết thêm engine hay ẩn giấy để né.

### Mơ hồ/rủi ro cần lưu ý (không đủ để chặn V2, nhưng nên làm rõ trước khi C02 PRE dùng)

1. **Đoạn "Constructor gate light4.0 khác giá trị sau update theo base9.5+hai sin tại phase0.4/0.68"** viết dính liền số liệu, khó đọc chính xác (4.0 vs 9.5, phase 0.4/0.68 là gì — thời điểm hay hệ số?). Bản thân đoạn này tự thừa nhận là *binding đề nghị* cho C02 PRE và nói rõ "nếu C02 chọn flicker/cosmetic time/thứ tự init khác thì V2 không tương đương" — nên đây là điều kiện treo hợp lệ, không phải lỗi phương pháp của V2, miễn là nó thực sự được PRE lại riêng trước khi dùng.
2. Các chuỗi hash trong mục 2 có độ dài không đồng nhất với SHA-256 chuẩn (64 hex) ở một vài chỗ — nhưng doc đã tự vô hiệu hoá rủi ro này bằng câu "Root cấp manifest/hash đầy đủ trước run; không dùng danh sách rút gọn này thay guard", nên không phải nguồn xác minh thật, chỉ minh hoạ.
3. "Manual judgment cụ thể" của 03/Root không có khuôn mẫu ghi chép bắt buộc (form/checklist) — chấp nhận được ở giai đoạn proposal vì đây là chi tiết vận hành, không phải lỗ hổng phương pháp, nhưng nên chốt khuôn mẫu ghi nhận trước khi chạy thật để tránh "mở ảnh qua loa".
4. Required set của case C khá dày đặc tọa độ (nhiều dải world-space cho hood/crossbar/tassel/post/leaf) — đúng là cụ thể, nhưng nếu vật thể có biến thể theo runtime (ví dụ animation tassel đung đưa) thì "giữ nguyên sau init, không update" (mục 2.4 HOLD) cần được xác nhận áp dụng cho đúng các object này; doc đã nêu HOLD chung nên về nguyên tắc ổn, chỉ cần người thực thi đối chiếu đúng object đó không bị animation driver nào khác chạy ngoài rig/world update đã liệt kê.

Không có mục nào trong các điểm trên là lỗi phương pháp (method flaw) đủ nghiêm trọng để chặn — chúng là các điểm "làm rõ thêm khi PRE/execution", đúng như phân loại bạn yêu cầu phân biệt (lỗi phương pháp vs. profile có thể fail đúng quy trình).

### Kết luận

**PASS** — cho đúng phạm vi: phương pháp/probe component tĩnh của V2 (9 case, 3 viewport, DPR1), không bao gồm hình ảnh/gameplay thật, không Gate, không thiết kế phim chính, không tự kích hoạt C02/main. Các điểm 1–4 nên được chốt rõ (đặc biệt điểm 1, vì nó gắn với C02 PRE riêng) trước khi đưa vào execution thật, nhưng không làm sai lệch tính bảo thủ hay tính hợp lệ của phương pháp đã mô tả.
