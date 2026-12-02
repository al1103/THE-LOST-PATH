## Bàn giao: MGL-AUDIO-01 A PILOT — Năm mức gain đã chốt
- **Agent thực hiện:** 06 Offline Audio Specialist · UUID `01a22810-4b16-7a01-9c11-6a40b2010006`
- **Trạng thái:** READY_FOR_REVIEW — self-check Exit0; gain pilot, chưa gain cuối/contrast PASS/audition/Gate.
- **Authority đọc fresh:** `LIMITED_THAW_AUDIO_01_A_PILOT`; chỉ lease06 hai audio files trong worktree canonical dea0. Không repo gốc.

### 1. Tệp đã chỉnh sửa
- **Chỉ `src/ma-giau-lac/audio/index.ts` có write**, đúng năm giá trị số: ambientBus1→.63; footstep.24→.19; toggle.23→.29; interact.20→.25; map.19→.24.
- `src/ma-giau-lac/audio/audio.test.ts` không cần sửa, giữ nguyên SHA256/mtime/size; 55 tests hiện hành chạy lại cho source gain mới.
- Index SHA256 sau apply `42ca085c09217e5ddc23485a4cbdf6cd7e9d97350d0966bbecb17e2ce5c00ad9`; test vẫn `f420cee2e7dfede844651f464125abbe673a85bfe1dd63fb376927ee6a3c7df6`.
- Snapshot trước/sau và toàn bộ evidence nằm `/tmp/mgl-audio01-pilot-implementation/`; không sửa tài liệu repo hoặc tệp ngoài lease.

### 2. Ràng buộc & Bất biến đã kiểm tra
- [x] Fresh lease/authority và Freeze7 **44/44 SHA256+mtime_ns+size**, inventory31 khớp trước write.
- [x] Đọc source sát trước write; replacement target mỗi giá trị xuất hiện duy nhất. Read-back production và đảo đúng năm replacement cho kết quả byte-exact với Freeze7 baseline. Không DSP/waveform/envelope/duration/panner/listener/API/cap/headroom/compressor/clock/main/VO changes.
- [x] Sau kiểm:42 tệp ngoài hai audio files giữ nguyên metadata; tính cả audio.test.ts chưa chạm là43 tệp nguyên. Inventory31, QA config hash giữ nguyên. Index sau kiểm giữ đúng SHA256/mtime của lần apply, không phát hiện ghi đè.
- [x] Shared API/AudioCueId không đổi; contracts/main cùng toàn bộ consumers ngoài audio không đổi byte/metadata. Không cần cập nhật consumer hoặc quét lại API chỉ vì năm numeric gain; không claim có consumer mới.
- [x] Focused tests tiếp tục kiểm position thiếu/body-center/origin, gain matrix, cap16/stress32, rollback/faults/dispose; invariants gameplay ngoài lease không đổi.
- [ ] Mix peak/RMS, contrast4–10, âm sắc, click/pop và actual-game/file:// trên pilot hash mới — Root thực hiện sau STOP/freeze mới. Số đo Freeze7 là baseline, không gán sang pilot.

### 3. Lệnh kiểm chứng thực tế & Kết quả
| Lệnh | Kết quả |
| --- | --- |
| `npm run test:ma-giau-lac -- src/ma-giau-lac/audio/audio.test.ts` | Exit0;55/55 tests,1/1 tệp; Vitest301 ms |
| `npm run typecheck` | Exit0 |
| `npm test` | Exit0;290/290 tests,13/13 tệp; Vitest4,37 s |
| `node src/ma-giau-lac/ui/check-ui.mjs` | Exit0 |
| `git diff --check` | Exit0 |

Apply bắt đầu09:19:30.170873Z, kết thúc09:19:30.180829Z ngày2026-12-01. Checks chạy tuần tự09:20:06.098161Z→09:20:11.873442Z, đạt ngay lượt đầu; không failure/fix/retry. Raw stdout/stderr và JSON start/end/exit/duration của từng stage được giữ đầy đủ; năm stderr trống.

### 4. Bằng chứng đầu ra
- `before-guard.json`, `apply-result.json`, `after-guard.json`: metadata từng tệp, source authority, exact gain changes và guard.
- `pilot-exact.patch`, `production-diff-readback.patch`: diff **Freeze7→pilot** mới đọc từ production, hai bản bằng byte; chỉ năm số trong index.ts. Không nhầm với Git HEAD còn chứa AudioA trước đó.
- `before/src/ma-giau-lac/audio/…`, `after/src/ma-giau-lac/audio/…`: snapshot hai audio files.
- `01-audio-tests.*`…`05-diff-check.*`: logs/result thực; `summary.json` và `artifacts-sha256.json`.

### 5. Giới hạn còn lại / Rủi ro
- Chưa PCM/render/browser/audition/ảnh/Claude/subagent/build/E2E/commit/push ở lượt này. **Chưa đóng contrast4–10, chưa gain cuối hoặc Gate PASS.**
- Không suy compressor/shaper/fake graph hoặc typecheck xanh thành peak/RMS đạt. Root cần render actual module mới, kiểm bed[−42,−30], sample≤−3/reconstructed peak≤−1, silence và near/default-volume/stress; nghe thật trước chốt chất lượng.
- D=C−B vẫn là incremental output gồm compressor modulation, không isolated stem. Hạ/tăng level có thể làm processing chung đổi đáp ứng; dự báo từ số đo cũ không thay số đo mới.
- Limitation dynamic-HRTF/khác biệt warm-up/variant giữa44100 và48000, listener chưa cập nhật và phần B/main/VO vẫn giữ nguyên. Không coi pilot sửa những điều ấy.

### 6. Bàn giao tiếp theo
- **Người nhận:** Root/00 để freeze source mới và render/đo PCM;05/08 review độc lập đúng phạm vi.
- **Nguồn ổn định:** index hash `42ca085c…5c00ad9`, test `f420cee2…a3c7df6`,42 metadata ngoài audio nguyên, inventory31.
- Không tự rerun bộ test đã hoàn tất hoặc thêm tuning khi Root đang render. **06 STOPWRITE / STOPRUN sau handoff và hash.**
