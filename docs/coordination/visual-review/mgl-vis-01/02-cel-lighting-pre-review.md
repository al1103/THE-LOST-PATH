# Claude — pre-review MGL-VIS-01B1

Exit0; tools rỗng;3ảnhbase64.

## Nhận xét PRE-REVIEW MGL-VIS-01B1

**Điểm rõ, hợp lệ:**
- Phạm vi giới hạn đúng (chỉ `main.ts`, chỉ lớp hiển thị sau khi gom ánh sáng/tone compress/vignette), không đụng gameplay/save/door/camera — đúng AGENTS.md.
- Thứ tự phụ thuộc A→B (resize buffer trước, quantize sau) hợp lý, tránh gộp sửa.
- Ảnh baseline 05/06 cho thấy đúng vấn đề cần sửa: quầng đèn pin hiện là gradient tròn mượt (radial falloff), không có bậc sáng-tối rời rạc — khớp với mô tả "beam có falloff mượt". Đây là bằng chứng thị giác hợp lệ cho vấn đề, không chỉ suy diễn từ mã.

**Mơ hồ cần làm rõ (nhưng là tuning thông thường, KHÔNG cần hỏi lại user vì chuẩn AGENTS đã đủ rõ):**
1. **Thứ tự quantize vs. ink outline/edge-detection pass**: spec nói "không sửa viền theo B này" nhưng quantize hoá luminance có thể ảnh hưởng input của edge-detection (nếu edge pass đọc từ cùng buffer màu đã lượng tử). Cách làm an toàn: đảm bảo edge-detection dùng normal+depth buffer riêng (đã có sẵn theo mô tả), không phụ thuộc buffer màu đã quantize — nếu đúng vậy thì không có xung đột. Đây là lựa chọn kỹ thuật thông thường, owner 02 tự quyết theo kiến trúc hiện có, không cần hỏi.
2. **Số bậc 3 vs 4**: tiêu chí nghiệm thu ghi "3–4 bậc" (không cố định), cho phép linh hoạt theo ảnh thực tế — chấp nhận được, đây là tuning.
3. **Ngưỡng cứng cho 4 mức (shadow/dark-sepia/midtone/highlight ấm)**: chưa có giá trị số cụ thể, nhưng đúng tinh thần AGENTS (chuẩn là ảnh, không phải số) — để implementer tự tinh chỉnh bằng mắt là đúng cách, không cần chốt số trước.
4. **"Quét palette để luma không ra trắng cháy"**: nên hiểu là giới hạn giá trị cao nhất của bậc highlight dưới ngưỡng clip (ví dụ không chạm 255 thuần), việc này là tuning thông thường.

**Rủi ro kỹ thuật cần lưu ý khi triển khai (không phải thiếu tiêu chí, chỉ là điểm cần cẩn trọng):**
- Quantize cứng theo ngưỡng threshold dễ gây **banding giật/nhấp nháy khi di chuyển/xoay camera** nếu biên ngưỡng không có độ trễ (hysteresis) hoặc nếu ánh sáng động (đèn pin lắc nhẹ theo bước chân) đẩy giá trị luma dao động quanh ngưỡng — tiêu chí nghiệm thu đã liệt kê đúng rủi ro này ("không banding nhấp nháy khó chịu khi quay/đi bộ"), nên đã được phủ, không thiếu.
- Yêu cầu "không dither để giả 4 bậc" nhưng cũng "không banding nhấp nháy" — hai yêu cầu này cần triển khai cẩn thận (quantize tĩnh theo world-space hoặc theo light intensity ổn định, không theo noise), nhưng đây là việc của bước implementation, không phải lỗ hổng của pre-review.
- Ảnh 07 (cart-close) chỉ dùng để đọc chi tiết giấy/vết mốc, không đánh giá quantize — đã nêu rõ trong spec, hợp lý vì góc này tối, không phải vùng đèn pin.

**Tiêu chí còn thiếu nhỏ:**
- Nên bổ sung minh thị: ảnh nghiệm thu sau implementation phải chụp **cùng góc/vị trí camera với baseline** (05-spawn, 06-gate-near) để so sánh trực tiếp trước/sau — spec ngụ ý điều này nhưng không ghi rõ "cùng pose camera", nên ghi chú khi giao việc thực thi để tránh so sai góc.
- Chưa nói rõ xử lý fog/vignette có bị quantize theo không (fog là hiệu ứng toàn cục che phủ xa) — nhưng vì phạm vi ghi "lượng tử sau khi gom ánh sáng, tone compress và vignette" tức là vignette áp trước quantize, fog thuộc layer ánh sáng gom trước đó — đã đủ rõ theo thứ tự nêu.

**Kết luận:** Các điểm mơ hồ trên đều là lựa chọn tuning thông thường theo chuẩn đã có trong AGENTS.md (chuẩn là ảnh, không phải số liệu cứng), owner có thể tự quyết không cần hỏi lại. Phạm vi, ràng buộc, thứ tự phụ thuộc (A trước B) và tiêu chí nghiệm thu đủ rõ để triển khai, rủi ro banding/nhấp nháy đã được liệt kê trong tiêu chí nghiệm thu.

**PRE_REVIEW_MGL_VIS_01B1: PASS**
