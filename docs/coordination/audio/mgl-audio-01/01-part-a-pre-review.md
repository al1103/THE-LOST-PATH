## Review MGL-AUDIO-01 A v1 — chỉ `audio/index.ts` + `audio/audio.test.ts`, API 6 cue

### Xác nhận phạm vi
Đề xuất giữ nguyên `createAudio(): GameAudio` và union `AudioCueId` (6 ID khớp `contracts.ts`), không đụng `main.ts`/contracts/other leases. Phần B được trình bày đúng như context, không xin duyệt/kích hoạt. Phù hợp yêu cầu.

### Xác nhận các bug thật trong code hiện hành mà đề xuất nêu đúng
1. **`target()` mất kết nối khi không có vị trí**: khi `position` rỗng, `target()` trả `master!` nhưng không tự `connect` — caller (`tone`/`noiseBurst`) chỉ gọi `target(envelope, position)` rồi đọc diff node mới tạo; không có vị trí → không panner mới → `envelope` không bao giờ nối tới `master`. Đây là bug âm thầm có thật (footstep/torch-toggle không truyền vị trí sẽ câm, dù node vẫn start/stop/dispose bình thường). Test hiện tại không bắt được vì luôn truyền `[4,1,-3]`. Đề xuất sửa đúng chỗ.
2. **PRNG DC-bias**: `random / 0x80000000 - 1` trên giá trị `random` là int32 có dấu sau các phép `^=`/`<<`/`>>>` → khi `random` âm, kết quả rơi vào khoảng `[-2,-1)`; khi dương, rơi vào `[-1,0)`. Không cân tâm, thiên âm mạnh — xác nhận đúng như mục 2 của đề xuất. Cách sửa `(state >>> 0) / 4294967296 * 2 - 1` là đúng hướng.
3. **Partial-setup không rollback**: `startAmbience()` bọc 3 loop trong một `try/catch` chung; nếu loop thứ 2 lỗi, loop thứ 1 đã `start()` vẫn chạy/connect, không bị stop/disconnect, và `ambienceStarted` không được set → lần gọi sau có thể start lại và chồng loop. Đúng như rủi ro nêu trong 3.4.

### Rủi ro/ambiguity cần làm rõ trước khi triển khai (không nhất thiết chặn PRE, nhưng cần test khóa lại)
- **Case "không truyền position" (undefined) khác case "NaN/invalid array"**: mục 4.1.3 chỉ nói rõ test cho "invalid/NaN vị trí fallback center có connection", chưa nêu tường minh test cho `cue(id)` gọi **không có đối số thứ hai** (đúng pattern thật của `torch-toggle`/`footstep` trong `main.ts`). Cần test riêng rõ ràng cho trường hợp này vì đây chính là bug đang sửa.
- **Footstep "center/nonspatial" dù main truyền toạ độ**: nếu `main.ts` hiện đang gọi `cue('footstep', playerPos)` để spatialize, đề xuất đổi hành vi để **bỏ qua** toạ độ truyền vào cho footstep/toggle. Đây là thay đổi hành vi nghe được so với bản hiện tại (mất tính không gian của tiếng bước chân), không chỉ là fix bug. Cần test khóa tường minh "truyền position nhưng vẫn ra center bus" để tránh hiểu nhầm là regression khi review sau.
- **Voice cap (16 groups) — thuật toán "drop nhẹ cue lặp hoặc dừng group cũ nhất" chưa đủ cụ thể**: chưa nói rõ cue nào được phép drop (ví dụ footstep khi chạy nhanh) và cue nào không nên bao giờ bị drop (ví dụ `torch-toggle` phản hồi trực tiếp thao tác người chơi, `map-found` một lần/run). Nên chốt danh sách ưu tiên trước khi code, tránh để implementation tự quyết.
- **Mục tiêu peak/RMS (≤-3 dBFS sample peak, ≤-1 dBTP true peak) qua compressor + 1 waveshaper soft-knee**: đề xuất tự thừa nhận đây là cấu hình khởi đầu, chưa chứng minh — đồng ý đây không phải thứ unit test giả lập chứng minh được, đúng tinh thần "không coi thông số compressor là proof". Giữ nguyên cảnh báo này khi bàn giao, đừng để báo cáo sau này rút gọn thành "đã đạt mục tiêu peak".
- **Ba gain stage nối tiếp mới (pause gain, volume gain, headroom gain) thay cho 1 master gain**: hợp lý để tránh xung đột automation giữa pause-ramp và volume-ramp (vốn tiềm ẩn nếu dùng chung 1 node), nhưng cần test tổ hợp rõ: paused+muted, paused+unmuted, muted trước start, đổi volume khi đang paused — đã có liệt kê ở 4.1.5 nhưng nên xác nhận test phủ đúng tổ hợp nhân (multiplicative) của 3 gain, không chỉ từng cái riêng lẻ.
- **`engine-stall` → no-op**: thay đổi hành vi thật (hiện đang phát tiếng động cơ tắt máy thật), sẽ làm giảm 1 oscillator so với test hiện tại — đã được lường trước đúng ("test không khóa số oscillator cụ thể"), không coi là vấn đề chặn.

### Không có gì tôi thấy mâu thuẫn về quyền ghi, offline, dispose idempotency, hay API — các đoạn mã hiện tại (`start()` guard bằng kiểm tra `disposed`/`contextIsClosed` sau `await resume()`) đã có sẵn một phần bảo vệ race cơ bản; đề xuất đúng khi khoanh phần race còn lại (session guard giữa nhiều lần `start()`/`dispose()` chồng nhau, và race ở `main.ts` `.then()` cũ) là việc cần test thêm trong A, còn phần `.then()` của main là ngoài phạm vi A (đúng như đề xuất tự nhận).

### Kết luận

**OVERALL: PASS** cho MGL-AUDIO-01 A v1 (đúng hai tệp `audio/index.ts` + `audio/audio.test.ts`, giữ nguyên API 6 cue).

Điều kiện khi triển khai: bổ sung 2 test tường minh còn thiếu (gọi `cue` không truyền position; footstep bỏ qua position truyền vào) và chốt danh sách cue nào được phép bị voice-cap drop trước khi code, để tránh phải PRE lại do lệch tiêu chí ngầm định.
