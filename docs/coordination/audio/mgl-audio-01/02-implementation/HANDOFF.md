## Bàn giao: MGL-AUDIO-01 A — Âm thanh thủ tục ngoại tuyến và vòng đời
- **Agent thực hiện:** 06 Offline Audio Specialist · UUID `01a22810-4b16-7a01-9c11-6a40b2010006`
- **Trạng thái:** READY_FOR_REVIEW — self-check mã đã Exit 0; CHƯA nghiệm thu mix/âm sắc/actual-game/offline/Gate.
- **Nguồn:** Worktree cách ly `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`, limited thaw chỉ đúng hai tệp audio; không thao tác repo gốc.

### 1. Tệp đã tạo / chỉnh sửa (đối chiếu LEASES.json)
- `src/ma-giau-lac/audio/index.ts` — bed gió tre/dế/ếch xa thủ tục; noise cân tâm; cue giấy/click/chạm/bước chân. Giữ sáu ID/API. Engine legacy no-op theo PRE; body cues center, thiếu/hỏng position nối output thật; positional interact/map giữ đúng đầu vào.
- `src/ma-giau-lac/audio/audio.test.ts` — 55 test thực tế: graph routing, position thiếu/origin/invalid/body-center, finite/DC/gaps/seams, gain matrix, cap16 với stress32, setup rollback, lỗi cue/context, async resume/dispose và callbacks/resource cleanup.
- Hai tệp production bằng byte với candidate đã chốt, không có sửa sau lần apply. SHA256 index `8cbe40489bc2723dec56831dd166f7c2a152ce1e0c5f57cb69c411f4a0502a3b`; test `f420cee2e7dfede844651f464125abbe673a85bfe1dd63fb376927ee6a3c7df6`.
- Toàn bộ bằng chứng chỉ ghi `/tmp/mgl-audio01-implementation/`; không đổi API/contracts/main/B/listener/VO/assets/source ngoài hai tệp.

### 2. Ràng buộc & Bất biến đã kiểm tra
- [x] Runtime audio chỉ type-import contracts trong cùng `src/ma-giau-lac/`; không fetch/storage/remote TTS/timer/listener mới.
- [x] Các nhánh allocate/connect/start/stop thất bại, rollback loop, natural end, cap eviction, dispose lặp và dispose trong lúc resume đều được fake WebAudio tests kiểm; graph/source/node/panner/callback được thu hồi theo ownership. Đây chưa là chứng nhận thiết bị âm thanh thật.
- [x] Pause/output gain độc lập: pause 20 ms, mute tức thì, volume/unmute ≤8 ms; gain matrix kiểm tích với headroom .75, cả muted-before-start/paused-volume-change và rapid transitions.
- [x] Cap đúng clarification: 14 nhóm thường + map1 + toggle1; protected feedback mới thay nhóm cùng loại, interact thay footstep cũ nhất khi đầy, không queue/tail ngoài cap. Synthesis one-shot gom vào một source/nhóm, buffers cache hữu hạn và xóa khi dispose.
- [x] Freeze6 trước apply 44/44 SHA256+mtime_ns+size khớp. Sau kiểm, 42 tệp ngoài audio nguyên metadata; runtime inventory giữ 31; config QA độc lập giữ hash. Final guard cũng khớp toàn bộ after-guard, không ghi đè ngoài kiểm soát.
- [x] Save/cửa/AI/clock/input/geometry bất biến không đổi vì 42 tệp ngoài lease giữ nguyên, không nhận là A đã kiểm hành trình/gameplay mới.
- [ ] Peak/RMS/true-peak, chất tự nhiên, click/pop và file:// trên game thật — Root thực hiện sau STOP/freeze mới, chưa suy từ gain setting hoặc fake graph.

### 3. Lệnh kiểm chứng thực tế & Kết quả
| Lệnh | Kết quả thực tế |
| --- | --- |
| `npm run test:ma-giau-lac -- src/ma-giau-lac/audio/audio.test.ts` | Exit 0; 1 tệp / **55/55 tests**, Vitest duration 405 ms |
| `npm run typecheck` | Exit 0 |
| `npm test` | Exit 0; **13/13 tệp, 290/290 tests**, Vitest duration 5,25 s |
| `node src/ma-giau-lac/ui/check-ui.mjs` | Exit 0 |
| `git diff --check` | Exit 0 |

Các stage chạy tuần tự đúng thứ tự trên, đều đạt lượt đầu; không có failure bị xóa hoặc fix/test lặp. Lưu cả stdout/stderr đầy đủ và JSON command/UTC/exit/duration. Các stderr của năm stage trống. Không chạy build/E2E/browser/probe/render/Claude/subagent/commit/push trong lượt này theo phân công.

### 4. Bằng chứng đầu ra
- `before-guard.json`, `apply-result.json`, `after-guard.json`, `final-source-guard.json`: đủ SHA256/mtime_ns/size, inventory và authority/guard.
- `01-audio-tests.*` đến `05-diff-check.*`: raw stdout, stderr, result JSON của từng lệnh.
- `before/src/ma-giau-lac/audio/…`, `after/src/ma-giau-lac/audio/…`: snapshot trước/sau byte-exact.
- `audio-actual.patch`: diff Git thực tế chỉ hai tệp, Exit 0; không phải patch giả từ báo cáo.
- `audio-consumers-rg.txt` cùng stderr/result: inventory consumers hiện hành, hợp đồng sáu cue được đọc fresh; không thêm consumer hoặc sửa API.
- `summary.json`, `artifacts-sha256.json`: tóm tắt và hash artifacts; file hash index không tự liệt kê chính nó.

### 5. Giới hạn còn lại / Rủi ro đã biết
- **Chưa đo mix thật hoặc audition.** Mục tiêu chưa được chứng nhận: sample peak ≤−3 dBFS, true peak ≤−1 dBTP, bed RMS −42…−30 dBFS ở volume1, silence sau pause ≤40 ms. Compressor/shaper/headroom và tests graph không thay số đo PCM thật.
- Chưa kiểm pop/click của cap replacement/mute, sự tự nhiên của dế/ếch/bước chân hoặc tính lặp của bed trên loa/tai nghe. Root có thể trả lỗi tuning trong A sau render/kiểm nghe; không tự coi hiện tại đạt.
- Chưa actual-game/native-input/file://; không có ảnh/video/audio artifact thật từ 06. Root đã chuẩn bị harness real WebAudio riêng, 06 không chạy chồng lên bằng chứng.
- Spatial listener hiện hành chưa có cập nhật pose; chỉ giữ routing vị trí và body center đúng scope. Không claim âm thanh không gian đúng khi player đi xa/xoay đầu; B/API/main/session/listener/VO còn là phần riêng.
- A không tạo cinematic CS1, không tích hợp campaign hoặc đóng Gate 2/3/4; các giới hạn/P1 ngoài audio giữ nguyên.

### 6. Đầu vào bàn giao cho Agent tiếp theo
- **Người nhận:** Root/00 để freeze mới và render/đo PCM thật; 05/08 kiểm độc lập theo mốc sau.
- **Hợp đồng sẵn sàng:** `createAudio(): GameAudio` giữ `start/cue/setPaused/setVolume/dispose` và sáu ID. Không có production stub hoặc API mới cần consumer sửa.
- **Hash source set cuối (44 tệp, chỉ digest các path→SHA256 chuẩn hóa):** `d77e00cb1799031ac95aaa5a49498057fdb56f8695fb775744cb91eda87c3732` — xem final-source-guard.json để biết từng tệp và metadata.
- **STOPWRITE / STOPRUN** sau handoff và artifact hash. Không sửa source/chạy lại test hoặc render cho đến dispatch mới; Root có thể lấy đúng source ổn định này để đo peak/RMS và tạo freeze.
