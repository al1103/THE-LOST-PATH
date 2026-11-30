# MGL-NAR-02A PRE

CLI Exit0 — hợp đồng/tiến trình dữ liệu, không phải runtime/Gate PASS.

## Kết luận: **PASS**

Đã đọc toàn bộ nội dung MGL-NAR-02A, đối chiếu với `contracts.ts`, `core/state.ts`, `core/state.test.ts` hiện tại và bản spec truyện `MGL-NAR-01` đã duyệt. Phạm vi, hợp đồng dữ liệu và quy tắc nghiệp vụ được đặc tả đủ chi tiết để bắt đầu triển khai, không phát hiện mâu thuẫn chặn được. Dưới đây là các điểm cần `02` tự xác nhận trong lúc làm (không phải lý do BLOCKED, nhưng là rủi ro cụ thể):

### Rủi ro / điểm cần tự kiểm khi triển khai

1. **`main.ts`, `world/index.ts`, `ui/index.ts` không có trong tài liệu được cung cấp cho vòng review này** — task khẳng định "main.ts paper-map push remains valid" nhưng điều này chưa được xác minh trực tiếp ở đây. Bước grep bắt buộc (đã quy định sẵn trong AGENTS.md và trong chính task) phải thực sự chạy trên `main.ts` để chắc `state.clues.push('paper-map')` (hoặc tương đương) vẫn gán hợp lệ vào kiểu `RunClueId[]` mới, và không có nơi nào khác đọc/ghi `clues` dưới giả định kiểu `string[]` cũ (ví dụ `.includes('wet-footprints')` kiểu test cũ).

2. **`cloneRunState` hiện là hàm private trong `state.ts`** — cần export nó (hoặc một hàm tương đương) để `progression.ts` dùng lại mà không tạo vòng phụ thuộc ngược (`state.ts` không được import từ `progression.ts`). Việc export thêm 1 hàm là thay đổi bề mặt API của `state.ts`, nên liệt rõ trong báo cáo bàn giao.

3. **Validate save mới là phần phức tạp nhất**: quy tắc "story-clue SET phải khớp *chính xác* tập hợp theo mapping cho đúng phần completedLandmarks đã hoàn tất, paper-map độc lập vị trí, không trùng/không lạ" cần hiểu là **so sánh tập hợp (set), không phải thứ tự mảng** — vì `paper-map` được phép đứng trước/sau. Đây là điểm dễ cài sai nếu lập trình viên vô tình so sánh theo thứ tự mảng thay vì tập hợp đã loại `paper-map`. Nên viết test rõ ràng cho case clues = `[clue2, clue1]` (thứ tự đảo) vẫn hợp lệ nếu set khớp.

4. **Test hiện có dùng id giả (`wet-footprints`, `child-name`)** phải thay bằng clue ID thật đúng theo `completedLandmarks` tương ứng (vd: `completedLandmarks=['well','communal-yard']` → `clues` phải là set `{clue-well-youngest, clue-yard-household}` cộng/không `paper-map`). Task đã nói rõ đây là việc phải làm, không phải migrate ID lạ — chỉ cần đảm bảo không nhầm lẫn giữa "sửa fixture" và "tạo quy tắc migrate ngầm cho ID cũ" (điều bị cấm).

5. **`checkpoint = 'shrine'`** vẫn chưa được bất kỳ hàm nào trong phần 02A gán (đúng như spec yêu cầu — không tự set bằng việc thu thập đủ 3 clue). Cần đảm bảo `collectStoryClue` không vô tình set `checkpoint='shrine'` khi `completedLandmarks.length===3`; theo mô tả, checkpoint cuối cùng mà hàm này set được là `'pond'`.

6. **Thứ tự kiểm tra trong `collectStoryClue`** phải đúng chuỗi: `phase !== 'playing' → unavailable` → `đã sở hữu → repeat` → `khớp next landmark → collected` → `còn lại → out-of-order`. Cần viết test tường minh cho case đã đủ 3 clue rồi gọi lại với 1 trong 3 clue cũ → phải trả `repeat`, không phải `out-of-order` (vì "đã sở hữu" được kiểm trước).

### Không có gì chặn triển khai

- Không phát hiện xung đột với các bất biến bất biến hiện có (save key, checkpoint prefix, cửa, ghost fairness) — các mục này được giữ nguyên rõ ràng và không bị đụng tới trong phạm vi `02A`.
- Phạm vi ghi tệp (`contracts.ts`, `core/state.ts`, `core/state.test.ts`, `core/progression.ts`, `core/progression.test.ts`) khớp với lease của Lead `02` trong `AGENTS.md`, không chồng lấn `main.ts`/`world/**`/`ui/**` theo đúng yêu cầu "không đụng" của task.
- Không có yêu cầu thay đổi cơ chế cửa/ma/dispose/offline nào bị đụng tới.

**Kết luận cuối:** `PASS` cho đúng bản mô tả `MGL-NAR-02A` này. Có thể triển khai ngay; 5 điểm trên là rủi ro thực thi cần tự kiểm trong lúc code và review-ảnh/test, không phải lý do dừng lại chờ duyệt lại.
