Tôi đã đọc kỹ toàn bộ thiết kế harness (mục 2–8) và bản làm rõ v3 cùng contracts đã cài đặt. Dưới đây là đánh giá theo từng nhóm rủi ro, không kèm bất kỳ xác nhận tool/file/provenance/execution/listening/visual nào.

## 1. False-proof risks
- Thiết kế **không stub/fake DOM**, import `ui/index.ts` + CSS thật qua Vite, dùng Chrome thật — loại bỏ rủi ro false-positive kinh điển của jsdom/happy-dom.
- Test R05 (`isConnected=true` riêng không đủ nếu sai container/root), R08 (từng lý do disabled/tabIndex/name test riêng, không gộp) và R10 (focus-sink dùng `.focus()` DOM thật, không patch focus API) đều chủ động chặn các false-proof thường gặp (chỉ check `isConnected`, chỉ check một điều kiện rồi coi là pass toàn bộ, hoặc patch API để giả lập kết quả).
- Mục 6 tách rõ "UI click thật" và "main-policy fixture adapter" — adapter được dán nhãn rõ là tham chiếu, không thay cho test khả năng chặn phím thật của main. Đây là điểm mạnh, tránh việc sau này ai đó hiểu nhầm adapter PASS = native input-gate PASS.
- Không rủi ro nào tôi thấy mà một bản implement sai vẫn có thể "lách" qua bộ test này.

## 2. Untestable assertions
- Không có khẳng định nào vượt quá những gì DOM/public API thật có thể đo (không có tuyên bố về screen reader, âm thanh, camera...). Các đoạn có khả năng bị hiểu lầm như vậy đều được disclaim tường minh ngay tại chỗ (ví dụ mục 4: "không gắn nhãn đã đo số lần screen reader đọc").

## 3. Input/focus/event mistakes
- R10 dùng DOM focus thật để test race điều kiện focus-entry — hợp lệ.
- Mục 6 dùng `page.keyboard.down/up` thật thay vì `dispatchEvent` synthetic — đúng yêu cầu tránh false event.
- **Một khoảng trống nhỏ**: yêu cầu trong prompt "thêm positive test sau khi entry thành công: chuyển focus sang fixture button, query vẫn true, không tự refocus" được nêu đúng về mặt nguyên tắc ở cuối mục 3 ("Query sau người dùng chủ động đổi focus phải không giành lại focus...") và trong v3 điểm 5, nhưng **chưa được liệt kê thành một case cụ thể có setup/expected rõ ràng như R01–R12** (ví dụ thiếu một "R13"). Nên bổ sung một dòng ma trận tường minh trước khi viết script, để không bị bỏ sót khi hiện thực hóa.

## 4. Scope violations
- Không thấy vi phạm: QA05 chỉ sở hữu `/tmp` script + `docs/qa/ma-giau-lac/mgl-opening-ui-component-qa01/**` (cần lease Root), không đụng 5 tệp thuộc sở hữu `04`, không đụng contracts/main/config/dependencies, không chạy legacy/E2E ngầm. Đúng nguyên tắc single-writer của AGENTS.md.

## 5. Missing acceptance criteria
- Ngân sách thời gian "đề xuất 10s/case, tổng không natural 24s" khá chặt nếu một số case (ma trận readiness R01–R12) thực sự yêu cầu "mỗi isolated case tạo instance/document mới" trên Chrome thật — nên coi đây là số liệu cần Root xác nhận lại bằng con số thật sau khi có hạ tầng, không phải lỗi cấu trúc.
- Ngoài điểm R13 còn thiếu ở mục 3, các tiêu chí pass/fail còn lại (rect px, boundary 43/44, flag `clickHandlerBound`, fault-listener whitelist) đều đã cụ thể, đo được bằng Chrome thật.

## Kết luận
Không phát hiện lỗ hổng cấu trúc, false-proof thật sự, hay vi phạm phạm vi. Thiết kế tuân thủ chặt các ràng buộc v3 (hook chính xác, bookkeeping thay vì introspect registry, entry-latch thay vì live-activeElement, không screenshot/trace/video). Khoảng trống duy nhất đáng lưu ý là thiếu một case ma trận tường minh cho kịch bản "sau entry thành công, dời focus sang fixture button, vẫn true, không refocus" — nên thêm trước khi viết script thật.

**OVERALL PASS** (với yêu cầu bổ sung case R13 nêu trên trước khi tạo/chạy harness thật).
