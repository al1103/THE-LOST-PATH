# Claude — QA pre-review PASS

Exit0;khôngảnhmới.

**Rủi ro / điểm mơ hồ:**

1. **Ngưỡng "cảnh không rỗng" từ readPixels:** Game dùng chiaroscuro cực mạnh (vùng tối gần đen tuyền là chủ ý nghệ thuật), nên chỉ kiểm "không toàn đen" dễ cho kết quả sai hai chiều — khung hình tối hợp lệ có thể bị coi là lỗi, hoặc context WebGL bị mất (toàn đen do crash) có thể bị bỏ qua nếu 32 mẫu trùng vùng tối. Cần tiêu chí rõ: ví dụ kiểm thêm `canvas.getContext('webgl2').isContextLost() === false` song song, và/hoặc lấy mẫu ở vùng dự kiến có đèn pin chiếu sáng (không chỉ ngẫu nhiên) để tránh false pass/fail.

2. **Tiêu chí lọc GL warning thật vs log vô hại:** Đề bài chỉ nói "không lọc để test xanh" nhưng chưa có danh sách whitelist benign string (ví dụ log Three.js version, extension info). Nếu không có whitelist tường minh, test dễ flaky vì bất kỳ console.warn nào từ driver GPU headless cũng có thể fail oan. Cần 05 tự liệt kê whitelist cụ thể trước khi code, không để mơ hồ lúc chạy.

3. **Dwell time khi resize:** "dừng kích thước mới" chưa định nghĩa thời gian chờ ổn định trước khi assert (debounce resize + render một vài khung hình). Thiếu số ms cụ thể dễ gây race điều kiện giả định lỗi WebGL do asset chưa kịp re-layout.

4. **Whitelist request ngoài localhost:** Cần loại trừ `blob:`, `data:` URI (texture/audio inline) khỏi điều kiện fail "request ra ngoài localhost", nếu không test sẽ tự fail dù không có lỗi thật.

5. **Phụ thuộc thời điểm SOURCE FREEZE:** Kế hoạch giả định 03 đã xong B2–B5 và 02 đã chốt hash B1 trước khi 05 bắt đầu — nếu chưa chốt, test resize/gameplay dựa trên state chưa ổn định, bằng chứng không còn giá trị khi nguồn đổi sau đó (đúng như AGENTS.md đã lường trước, chỉ cần 05 tự xác minh lại thời điểm, không coi là chặn).

6. **Config Playwright tạm ở /tmp của Root:** Cần xác nhận rõ server 5173 đang chạy ổn định, không bị agent khác tái khởi động giữa lúc 05 chạy test (tránh đổi state đang đo).

Các điểm trên là **điều kiện cần làm rõ/áp dụng khi viết test**, không phải lỗi thiết kế nền tảng của kế hoạch; kế hoạch tuân thủ đúng nguyên tắc không chụp ảnh khi user yêu cầu, giữ default cũ, không giả lập/mock pipeline, không tự ký Gate.

**Kết luận: PRE_REVIEW_MGL_VIS_01_QA: PASS** — với điều kiện Agent 05 tự bổ sung cụ thể ngưỡng pixel/context-lost check (mục 1), whitelist GL-warning (mục 2), dwell time resize (mục 3) và whitelist blob/data URI (mục 4) ngay trong lúc viết test, không cần gửi lại review nếu các bổ sung này chỉ làm rõ chi tiết kỹ thuật chứ không đổi phạm vi/tiêu chí đã duyệt.
