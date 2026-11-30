# Claude pre-review B6 — PASS

Exit0; chỉ mã/đề xuất; 0 ảnh.

PASS cho PRE_MGL_VIS_01B6, với các điều kiện bắt buộc dưới đây.

**Nhận xét kế hoạch:** Hướng tiếp cận (value noise đa octave thay sin/cos đều, giảm repeat concrete về [1,1], tăng trần size, thêm vết nứt phân nhánh) đúng chẩn đoán lỗi (mold pattern hiện tại dùng tổ hợp sin/cos hai tần số cố định nên lặp đều thành lưới hoa văn; repeat [2,2]/[1,3] nhân bản pattern thành ô nhìn thấy đường nối). Phạm vi giữ đúng single-writer (`world/index.ts`/`world.test.ts`, owner 03), không đụng geometry/door/light/renderer — phù hợp AGENTS.md mục 3.

**Những điểm cần làm rõ/khoá trước khi code, nếu không sẽ khó nghiệm thu khách quan:**

1. **"3 octave" cụ thể là gì:** nêu rõ tỉ lệ tần số/biên độ mỗi octave (ví dụ 1/2/4 lần tần số cơ sở, biên độ giảm dần theo persistence cố định) để kết quả deterministic và tránh việc chọn số octave/persistence tùy hứng khi tune — nếu đổi số octave sau này tính là "tuning nhỏ" được phép không cần review lại, nhưng nên quy định ngưỡng "nhỏ" là gì (vd: chỉnh hệ số trong cùng công thức, không đổi số octave/kiến trúc noise).
2. **"Không tile 2x2"**: cần tiêu chí đo được — ví dụ so sánh 2 nửa texture (trái/phải hoặc trên/dưới) không được giống hệt bit-for-bit, hoặc kiểm tra autocorrelation không có đỉnh lặp tại chu kỳ = size/2. Nên ghi rõ cách test tự động hoá kiểm điều này trong `world.test.ts`, vì đây là tiêu chí dễ bị bỏ sót khi chỉ "nhìn ảnh".
3. **Seam ở rìa (wrap)**: do dùng `RepeatWrapping`, nếu không xử lý biên tuần hoàn (seed noise theo modulo size) sẽ xuất hiện sọc nối method rõ ở mép — cần xác nhận hàm noise lấy mẫu có tuần hoàn đúng theo `size` (wrap-around) chứ không chỉ "giảm grain".
4. **Vết nứt phân nhánh liên tục**: thuật toán cụ thể (ví dụ random walk có seed cố định theo tên texture) cần đảm bảo determinism giống cơ chế `seed` hiện có (dựa trên `name`) — nêu rõ nếu không, hai lần build có thể cho vết nứt khác nhau dù cùng seed.
5. Giữ nguyên xác nhận: không thêm field mới vào texture object, không đổi tên texture/material (đã nêu, tốt).

Các mục trên là rủi ro kỹ thuật cần chốt trước khi viết code để tránh phải sửa lại lần 2, không phải lý do chặn triển khai. Có thể tự quyết định các thông số cụ thể (octave ratio, persistence, random-walk step) miễn nhất quán và ghi lại trong code/test, không cần gửi lại review trừ khi đổi kiến trúc thuật toán hay phạm vi file.

Kết luận: **PASS** — được triển khai ngay theo đúng mô tả, tự chốt thông số cụ thể nêu trên, chạy đủ typecheck/tests/UI/dispose, chụp ảnh gameplay thật và tự xem theo đúng chỉ đạo người dùng (không gửi Claude ảnh).
