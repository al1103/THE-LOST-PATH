**Review V2 — MGL-OPENING-PLAYER-P02 (3 files: core/player.ts, core/player.test.ts, main.ts)**

## Mơ hồ / cần làm rõ trước khi code

1. **Tương tác void-return ↔ main's `.catch`:** Khi `requestPointerLock()` trả về `void` (nhánh sync-throw/unsupported), main vẫn gọi `result.catch(()=>{})` nguyên văn → sẽ ném `TypeError: result.catch is not a function` ngay tại điểm gọi. V2 có nói "main's outercatch vẫn giữ nguyên" nên TypeError này bị outer try/catch nuốt — đây là hành vi *cố ý dựa vào tác dụng phụ*, không phải lỗi, nhưng bảng acceptance ở mục 7 không có case nào replicate đúng literal pattern `const result = player.requestPointerLock(); result.catch(...)` của main để xác nhận: (a) TypeError bị nuốt vô hại, (b) không double-arm fallback (vì player đã tự arm fallback trước khi return void). Đề nghị thêm 1 case "main-like": sync-throw/unsupported path phải assert outer catch không gọi lại fallback lần hai và không ném lỗi ra ngoài scope test. Không chặn, nhưng nên bổ sung trước khi coi Gate test đầy đủ.

2. **Cơ chế "identity" của request:** Mục 4 nói "Mỗi request dành một identity trước nativecall" nhưng không nói rõ đó là epoch/counter hay reference check trên Promise. Để lại cho implementer quyết định là chấp nhận được (implementation detail), nhưng nên ghi rõ trong code review sau để `08`/`05` biết so khớp đúng cơ chế khi audit race (A/B request).

3. **Detach cũ sau khi B attach — idempotence dựa vào closure epoch:** Spec giả định closure disposer trả về từ `attach()` tự biết mình "stale" (qua epoch capture) để no-op khi gọi sau khi B đã attach. Đây là invariant tinh tế, cần test case tường minh (đã có trong bảng: "DetachA→attachB...") — ổn, nhưng nên nhấn mạnh thêm: test phải gọi disposer theo đúng thứ tự thời gian thực tế (A detach gọi SAU khi B attach), không chỉ test logic cô lập.

## Rủi ro cần theo dõi (không chặn)

- Mục 5 tự giới hạn phạm vi ("không claim cryptographic provenance / hard-abort"), hợp lý — tránh overclaim, đúng tinh thần Root yêu cầu không dùng P02 unit để chứng thực toàn bộ native provenance.
- "enabled là getter, false→true không quan sát được" là một known-gap được khai báo rõ ràng, chấp nhận được như debt declared, không phải lỗ hổng ẩn.
- Phạm vi single-occurrence-replace ở main (dòng ~152) phụ thuộc main không drift trước GO — V2 đã tự ràng buộc phải đọc lại trước khi áp dụng nếu main đổi, đúng quy tắc chống ghi đè đồng thời của AGENTS.md.

## Tiêu chí còn thiếu

- Chưa có acceptance case cho tương tác void-return + main's literal `.catch` (nêu ở mục 1 trên) — nên bổ sung trước khi 05 chạy native QA, để tránh phải quay lại sửa unit test sau GO.

## Kết luận

Không phát hiện rủi ro nghiêm trọng mới ngoài phạm vi đã được Root xác nhận qua freshread (V2 đã sửa đúng lỗ hổng "mất freshStart-denied fallback" của V1 bằng single-callee-replacement + owned entry). Phạm vi 3 file, một public method, một dòng main, ràng buộc byte-preserve rõ ràng, bảng test đủ chi tiết để viết RED/GREEN theo đúng nguyên tắc oldAPI-repro.

**PASS** — với điều kiện bổ sung 1 acceptance case nêu ở mục "Tiêu chí còn thiếu" (void-return + main outer-catch swallow, không double-arm fallback) vào bảng mục 7 trước khi coi bộ unit test là đầy đủ cho GO. Không cần gửi lại Claude nếu đây chỉ là bổ sung 1 test-case trong đúng phạm vi/đúng tiêu chí đã duyệt (không đổi phạm vi/cách làm).
