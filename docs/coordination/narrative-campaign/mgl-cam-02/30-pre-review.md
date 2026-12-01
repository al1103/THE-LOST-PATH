**BLOCKED**

Lý do và các thiếu sót/rủi ro cụ thể trong PRE30:

**1. Thiếu bằng chứng hash cho freeze7 (gap trọng yếu)**
- Freeze6 có SHA đầy đủ cho `before-manifest.json`, `71refs/49source`, `worldtest`, `SELFtest`.
- Scope05 yêu cầu dùng `REFERENCE31-freeze7-before-manifest.json` và "Root freeze7 71refs49source/SELF hiện tại" nhưng **không kèm hash nào** cho freeze7. Đây là vi phạm nguyên tắc "đọc lại ngay trước ghi" và đối chiếu hash trước/sau theo AGENTS.md — không có hash gốc thì không thể xác minh "byte giữ nguyên" sau khi 03/05 hoàn tất, cũng không phát hiện được drift ngoài tầm kiểm soát.

**2. Trạng thái hoàn tất của Agent 07 (C, read-only) chưa được xác nhận rõ trong PRE30**
- Văn bản dẫn lại nguyên văn từ bối cảnh cũ: "PRE25b C đang đo chỉ đọc; root phải đợi07 kết thúc và guardSTOPWRITE trước mở writewindow nguồn" — đây là điều kiện tiên quyết bắt buộc trước khi mở cửa sổ ghi nguồn (SOURCE FREEZE). PRE30 không nêu rõ: 07 đã kết thúc đo tại thời điểm PRE30 hay chưa, mốc thời gian kết thúc, và ai xác nhận guard STOPWRITE đã được gỡ hợp lệ để root được phép mở write window cho scope03/05. Thiếu xác nhận tường minh này là lỗ hổng cho phép ghi đè song song ngoài kiểm soát — đúng loại sự cố AGENTS.md đã cảnh báo (sự cố 2026-11-30).

**3. Giả định `ctx.matte` tự động đăng ký dispose ownership chưa được kiểm chứng trước khi dùng**
- PRE30 nói "ctx.matte hiện đăng ký material vào dispose ownership" như một fact có sẵn, nhưng không có bước xác minh (đọc helper, hoặc test riêng) trước khi dựa vào đó để không viết "test mirror mới" cho disposal. Nếu giả định sai, material mới có thể rò rỉ mà không bị test cũ bắt được (test cũ có thể enumerate theo danh sách cứng, không tự nhận diện material mới runtime).

**4. Rủi ro về tính hiệu quả của fix chưa được đóng khung rõ tiêu chí fallback chi tiết**
- Dữ liệu chẩn đoán (dot .95–.96, distance 3.02–3.08m) được chính PRE30 thừa nhận "chỉ proxy hình học, không proof GPU lighting" và "không đủ cơ sở nói viền phủ hết" — nghĩa là nguyên nhân gốc "pawl chìm nền" (màu/contrast vs post cel-threshold vs kích thước silhouette ~11px rất nhỏ) chưa được cô lập chắc chắn là do albedo. Thử đổi albedo là hợp lý như một thử nghiệm hẹp, nhưng PRE không nêu rõ: nếu ảnh vẫn fail, "diagnose/PRE tiếp" sẽ điều tra theo hướng nào trước (size/threshold hay light) — chỉ nói chung chung, chưa đủ cụ thể để tránh lặp vòng thử nghiệm không định hướng.

**5. Thiếu bước rg/grep xác nhận trước khi nộp PRE (chỉ được yêu cầu thực hiện sau khi duyệt)**
- Yêu cầu "rg mọi consumer tên mesh/material" được đặt như một bước thực thi *sau* khi Claude PASS, nhưng theo đúng quy trình AGENTS.md, thay đổi liên quan vật liệu dùng chung (nếu có test khác hoặc nơi khác tham chiếu hex `0x43352c` cho riêng grip/pawl) lẽ ra nên được liệt kê ngay trong PRE để Claude đánh giá đầy đủ rủi ro xuyên lease — hiện PRE30 không liệt kê kết quả rg này, nên không đủ cơ sở kết luận "chỉ 1 material declaration/2 uses+1 test" là đúng *trước khi* triển khai.

**Kết luận:** Phần core (scope03/scope05 textual constraints, test design RED/GREEN, tiêu chí nghiệm thu ảnh) được đặc tả khá chặt và nhất quán với AGENTS.md, nhưng thiếu hash freeze7 để đối chiếu toàn vẹn nguồn, thiếu xác nhận tường minh 07 đã kết thúc trước khi mở write window, và giả định chưa kiểm chứng về `ctx.matte`/test cũ. Đây là các khoảng trống đủ nghiêm trọng liên quan tới bất biến SOURCE FREEZE/lease, nên BLOCKED cho đến khi bổ sung hash freeze7, xác nhận trạng thái 07, và kết quả rg sơ bộ.