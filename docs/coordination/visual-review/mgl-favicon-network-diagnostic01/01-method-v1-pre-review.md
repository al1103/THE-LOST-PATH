## Đánh giá MGL-FAVICON-NETWORK-DIAGNOSTIC01

**Kết luận: PASS** — với 4 điểm cần ghi rõ vào báo cáo trước khi chạy (không phải lỗi thiết kế buộc phải sửa lại, vì method đã có cơ chế an toàn — UNKNOWN/TIMEOUT_UNKNOWN/nonzero — cho từng trường hợp suy biến bên dưới).

### Rủi ro quan trọng nhất cần làm rõ trước khi chạy

**A. Khả năng short-circuit trước khi click Start — có thể làm vô hiệu mục tiêu chính của diagnostic.**
Mục tiêu nêu ở Mục 1 là so sánh lifecycle request với mainload/**nativeStart**/close. Nhưng quy tắc ở Mục 4 ("Nếu fault bấtkỳ trước normalclose... ghifirstfault... close với marker first-fault-cleanup... Crash/sourcefault không đợi 8s") có nghĩa là: nếu `icon.svg ERR_ABORTED` xảy ra trong lúc `goto()` (rất có khả năng, vì favicon thường được browser request sớm ngay sau navigation, độc lập với việc nút Start đã visible hay chưa) thì script sẽ dừng **trước khi bao giờ click Start**. Kết quả: trace mới sẽ xác nhận lại fault tồn tại và thời điểm nó xảy ra so với navigation, nhưng **không cho dữ liệu nào về quan hệ với Start/close** — tức một phần mục tiêu đã tuyên bố ở Mục 1 nhiều khả năng không đạt được trong lần chạy này. Đây là thiết kế có chủ ý (ưu tiên toàn vẹn forensic, không "bình thường hoá" lỗi bằng cách tiếp tục flow), nhưng nên được ghi rõ thành kỳ vọng trước khi chạy: nếu short-circuit xảy ra, báo cáo phải nói thẳng "không thu được dữ liệu Start/close vì fault xảy ra sớm hơn" thay vì ngầm coi run đó là đã đáp ứng đủ Mục 1.

**B. Ngân sách thời gian hơi căng, rủi ro TIMEOUT_UNKNOWN ở bước dọn dẹp.**
Cộng dồn tối đa của các bước Mục 4 (launch ≤10s + goto ≤10s + chờ nút ≤5s + observe 8s) = 33s trong khi active budget là 35s — chỉ còn ~2s cho `page.close()` + 2s drain + `context.close()` + `browser.close()`, vốn phải nằm cả trong 10s cuối cùng. Nếu dev server cold-start chậm (vd. Vite compile lần đầu) thì nhiều khả năng toàn bộ sẽ rơi vào nhánh `min(bước, remainingactive)` và kết thúc bằng TIMEOUT_UNKNOWN thay vì có đủ 8s quan sát thực sự. Vì Root vừa GET icon thành công (server đã warm), rủi ro này thấp hơn nhưng vẫn nên nêu rõ giả định "server đã warm" làm điều kiện tiên quyết của ngân sách này trong báo cáo.

### Điểm còn mơ hồ (nhỏ hơn, nên chốt trước khi viết code)

**C. Playwright action-error (click timeout/strict-mode violation do nhiều phần tử khớp locator "Bắt đầu") chưa được xếp vào nhóm "fault" nào.** Mục 4 chỉ liệt kê fault loại network/console/pageerror/graphics; lỗi ném ra từ chính thao tác click (ví dụ locator không unique, hoặc bị overlay chặn pointer-events) chưa được map rõ vào nhánh `first-fault-cleanup` hay một nhánh exit riêng. Nên chốt: coi lỗi hành động Playwright là fault tương đương, dùng cùng marker, trước khi code.

**D. Còn sót câu chữ không áp dụng** — "10s cuối dành keyup/mouseup/close/drain" nhưng kịch bản Mục 4 chỉ có một click chuột duy nhất và minh thị "Không WASD/Q/E/F/pause/reload". `keyup`/`mouseup` dư thừa có vẻ là còn sót từ template khác; không sai về bản chất (không có input nào khác được thực hiện) nhưng nên xoá để báo cáo cuối không gây hiểu lầm có input bàn phím/chuột bổ sung.

### Những gì đã làm đúng và đạt yêu cầu

- Tuân thủ đúng ràng buộc "chronology ≠ causality" người dùng yêu cầu: không coi 200/hash sau failure là rootcause, không whitelist, không coi 0-fault-trong-8s là FIXED.
- Không rerun Native10, không sửa source/test/config/asset, không gửi ảnh cho Claude — đúng phạm vi.
- Artifact giới hạn trong `docs/qa/ma-giau-lac/mgl-favicon-network-diagnostic01/**` và `/tmp` — không chồng lease.
- Có cơ chế UNKNOWN/PROVENANCE_GAP rõ ràng cho mọi trường hợp thiếu dữ liệu, không điền giá trị giả.
- Owned-process cleanup / không pkill tiến trình không sở hữu — đúng yêu cầu an toàn.
- WeakMap theo identity object thay vì URL tránh gộp nhầm nhiều request trùng URL.

**Tóm lại:** phương pháp đúng mục đích quan sát thuần tuý, không khẳng định causality, có fallback an toàn cho mọi nhánh lỗi. PASS để triển khai, nhưng đề nghị 05 ghi rõ 2 điểm A và B thành kỳ vọng tường minh trong báo cáo (không phải sửa method), và chốt điểm C trước khi viết harness.
