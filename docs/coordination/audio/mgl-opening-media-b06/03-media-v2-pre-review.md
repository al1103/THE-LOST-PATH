**A02: PASS** — không đổi gì so với bản đã PASS trước (V2 §6 xác nhận types/optional member giữ nguyên byte).

**B06: PASS** (ở mức thiết kế/cơ chế, chưa phải tích hợp/asset).

**Kiểm tra cap với primary source:** đã đọc lại `audio/index.ts` (`REGULAR_VOICES=14`, nhánh `admit()`) và `audio.test.ts` (dòng 450–463). `map-found`/`torch-toggle` được chấp nhận riêng ở nhánh đầu `admit()` (không đếm vào `regular`), mỗi id chỉ giữ 1 voice (retire bản cũ khi có bản mới cùng id) — nên trần oneshot thực tế là `14 (footstep/interact) + 1 map-found + 1 torch-toggle = 16`, cộng `3` bed = `19`. Test xác nhận đúng: sau khi lấp đầy 14 footstep rồi thêm map+toggle thì `activeOneShots` = 16, footstep tiếp theo bị từ chối, thay map/toggle vẫn giữ 16, loops=3. Vậy **V2 đúng, cả hai con số cũ (`14+3=17` và `21`) đều sai** — review trước bỏ sót hai slot reserved riêng, còn claim 21 cộng nhầm hai chế độ loại trừ nhau. `opening = 4+3=7` nhất quán với mô tả "retire 16 legacy trước khi tạo 4 media, giữ 3 bed".

**Bốn điểm chặn cũ — đánh giá còn lại:**

1. **Hai đồng hồ:** V2 tách rõ hai domain — wall (`performance.now()`, ms, dùng cho deadline/age/frame-gap) khớp đúng các hằng số có sẵn trong `core/opening.ts` (`5000`, `1000`, `30000` đều là ms) — và audio (`context.currentTime`, giây) khớp với `OpeningPlan.durationSeconds`/`elapsedSeconds` dạng giây. Bảng + fixture ví dụ (wallNowMs=100000, currentTime=12.5…) cụ thể, verify được, không mơ hồ. Đóng điểm này.

2. **Thứ tự pause/cancel:** pseudocode mới bắt `cancelArmedOrPlaying()` chạy **trước** `if (paused === value) return;` — đúng chỗ bug tiềm ẩn thực sự trong source hiện tại (dòng đầu `setPaused` hiện là early-return trước mọi xử lý khác). Ba test case được liệt kê rõ, kể cả 1 test fault-injection qua test-double được tự khai là mô phỏng trạng thái không-thể-đạt-qua-public-API — chấp nhận được vì đã minh bạch gọi đúng bản chất (phòng vệ, không phải public sequence thật). Đóng điểm này.

3. **Native pipeline không settle:** đây là điểm quan trọng nhất của V2. Thay vì hứa suông recovery trong thời gian hữu hạn (điều không thể làm được với `decodeAudioData`/resume promise theo Web Audio API — không có cancellation token), V2 tách rõ "logical/application timeout" (cái app có thể cưỡng chế: timer, generation invalidation, UI Resume) khỏi "native settlement" (cái app không thể cưỡng chế). Thiết kế thừa nhận thẳng rủi ro còn lại: nếu native promise treo vĩnh viễn, 1 slot bị giữ mãi, **nhưng** legacy cue/bed vẫn hoạt động bình thường sau cancel (không phụ thuộc slot), và không có gesture mới nào tạo thêm pipeline/resource khi slot bận (`0 nativework`, trả `unavailable` đồng bộ) — nên không có rò rỉ tài nguyên không giới hạn, chỉ có 1 slot bị block có giới hạn, được ghi nhận rõ ràng là debt mở cho C02 chứ không tự nhận đã đóng. Đây là cách xử lý trung thực và đúng giới hạn kỹ thuật thật của nền tảng — chấp nhận được ở mức review cơ chế.

4. Phần 5 (lead 50ms/gain0) được thu hẹp đúng mức: chỉ cam kết rollback lỗi cục bộ trước khi mở gain, không còn khẳng định "hard real-time" vượt quá khả năng JS/WebAudio (GC/tab-stall) — tránh được claim không thể kiểm chứng.

**Rủi ro còn tồn tại nhưng đã được minh bạch hóa (không phải lỗi thiết kế, là nợ kỹ thuật cần theo dõi ở C02):**
- Slot native có thể bị giữ vô thời hạn nếu promise không bao giờ settle — chấp nhận được vì có giới hạn tài nguyên (1 slot) và không chặn legacy audio/gameplay.
- Toàn bộ phần "C02 contract" (busy-check thứ tự, UI copy, không queue/retry/backoff) là **đặc tả cho phần sau**, chưa phải code — đúng như V2 tự nhận, không bị coi là đã triển khai.
- Thành công của domain tách-clock phụ thuộc main.ts (ở bước tích hợp sau) luôn lấy `requestedAtMs` từ `performance.now()` chứ không `Date.now()` — đã được giao đúng cho 02/C02, không phải lỗi của B06 hiện tại.

**OVERALL: PASS** cho đúng phạm vi đang review (A02 types + B06 cơ chế/default-null fixtures, proposal-only). Không có ambiguity/race/resource issue nào còn lại ở mức chặn thiết kế; các điểm còn mở đã được đóng khung đúng thành "C02 debt" minh bạch thay vì bị che giấu bằng khẳng định không kiểm chứng được.
