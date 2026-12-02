**Review kỹ thuật độc lập — QA02 (chỉ đọc, không sửa/chạy)**

## 1. False-positive risks
- Thiết kế **không ép hash body response** bằng fixture gốc (vì Vite tất yếu inject `/@vite/client` + HMR snippet) — tránh đúng một false-pass giả định sai (assert body byte-equal sẽ luôn fail). Thay vào đó chỉ guard status/address/origin + hash file nguồn, đây là lựa chọn đúng.
- Toàn bộ điều kiện bất định (sai address, response lỗi, LNA còn tái diễn, socketerror) đều dẫn tới **STOP/FAIL**, không có nhánh nào âm thầm suy diễn "PASS" từ im lặng hoặc thiếu dữ liệu (mục 4.6 nói rõ: không suy diễn HMR healthy từ việc không thấy frame connected). Đây là tư thế fail-closed đúng đắn, giảm rủi ro false-positive gần như toàn bộ.
- 58 case bodies + R13 giữ byte-exact, không đổi assertion — khớp đúng yêu cầu "không nới lỏng".

## 2. Điểm còn mơ hồ / thiếu tiêu chí nghiệm thu
- **Tương đương nội dung fixture.html với constant line28 của harness01**: đề xuất chỉ nói "byte-exact" và guard hash *của file mới*, nhưng không có bước tường minh so khớp hash giữa (a) chuỗi HTML đã decode từ JS template-literal constant gốc và (b) nội dung file `.html` độc lập vừa tạo. Nếu việc trích xuất có sai sót chuyển đổi (escape ký tự, backtick, khoảng trắng), guard hiện tại sẽ không bắt được vì nó chỉ tự so với chính nó sau khi tạo. Nên bổ sung: hash kỳ vọng tính trước từ nội dung decode của constant gốc, so sánh với hash file thực trước khi chạy.
- **Phụ thuộc cấu hình Vite nền chưa xác minh**: `server.fs.allow`/`fs.strict` và `appType` của `vite.config.ts` gốc (mà `docs/qa/...` có nằm trong allow-list serve tĩnh hay không, có SPA fallback rewrite về `index.html` hay không) chưa được kiểm chứng trong đề xuất — đây là rủi ro thực tế có thể khiến navigation trả về sai nội dung hoặc 403/404. Tuy nhiên vì thiết kế đã quy định STOP khi status/address không đúng kỳ vọng, rủi ro này được chặn ở mức "không chạy được" chứ không phải "false pass" — chấp nhận được nhưng nên nêu rõ đây là điều kiện tiên quyết cần xác nhận thủ công trước run đầu tiên, không chỉ dựa vào guard runtime.

## 3. Scope/lease
- Phạm vi ghi (`docs/qa/ma-giau-lac/mgl-opening-ui-component-qa02/**`, `/tmp/...`) khớp đúng lease Agent 05 trong AGENTS.md, không đụng production/contracts/config/dependency. Không cần Root sửa `vite.config.ts` vì server cô lập 127.0.0.1:5174 đã tồn tại sẵn.
- Việc giữ Source Freeze9 + guard 47 metadata/34 inventory trước/sau là đúng tinh thần "đọc lại ngay trước khi ghi" của AGENTS.md mục 3.

## 4. Rủi ro triển khai thực tế khác
- Thay `route.fulfill` bằng `page.goto` thật là đúng hướng khắc phục theo tài liệu Playwright (route.fulfill không chạm network stack) và theo cơ chế LNA của Chrome (loopback-to-loopback không crossing address-space) — đây là một giả thuyết hợp lý, không phải khẳng định chắc chắn, và đề xuất tự nhận đúng điều này ở mục 3 ("CHƯA chứng minh nguyên nhân sâu"). Phù hợp với yêu cầu đánh giá "an toàn/khả thi để test", không phải "đã chứng minh nguyên nhân".
- Không có flag Chromium, không whitelist, không tắt HMR — đúng ràng buộc "không che giấu lỗi để qua được bài test".

## Kết luận
Thiết kế an toàn để thử nghiệm: fail-closed ở mọi nhánh bất định, không nới lỏng assertion, không mở rộng phạm vi ghi ngoài lease, và tách bạch rõ ràng giữa "guard hạ tầng" với "58 case UI thật" như method gốc đã PASS trước đó. Hai khoảng trống (thiếu bước so khớp hash fixture.html với constant gốc trước khi coi là tương đương; phụ thuộc cấu hình fs/appType của Vite nền chưa xác minh trước) là rủi ro thực tế cần bổ sung trước khi tạo file, nhưng không đủ nghiêm trọng để chặn vì cơ chế STOP hiện có đã ngăn chúng biến thành false-positive.

**OVERALL PASS** (kèm hai khuyến nghị bổ sung ở mục 2 nên thực hiện trước lần chạy thật).
