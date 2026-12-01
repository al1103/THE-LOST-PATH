PASS

Đánh giá theo các tiêu chí:

**Legacy v1 strict isolation:** Đạt. Thứ tự parse rõ ràng (check product/version → explicit normalize đúng 2 field thiếu `bridgeReleased`, `doors['pond-house-rear']` → strict `isRunState` trên bản đã normalize). Cấm suy luận `bridgeReleased` từ `seenCutscenes`/`completed`/`checkpoint`/`position`. Cấm tự fill khi 1-trong-4 door cũ thiếu/sai (reject, không coerce truthy). Đây là điểm mạnh nhất của spec — tách rõ "thiếu sót hợp lệ do nâng cấp field mới" khỏi "hỏng dữ liệu cũ".

**Canonical type:** Đạt. `bridgeReleased: boolean` bắt buộc trong `RunState`, không để optional, không thêm bridge bit thứ hai/timer/key/version mới. `CanonicalRunState` yêu cầu đủ 5 doors — nhất quán với việc field mới không được lọt vào type ở dạng optional (tránh type-guard tuyên bố RunState non-canonical).

**Retry preserve:** Đạt. Retry reset cả 5 doors về false (policy hiện có mở rộng tự nhiên qua `DOOR_IDS.reduce`), giữ `bridgeReleased`, giữ clues/checkpoint/seen, không mutate state cũ — có test tương ứng (immutability, no-alias).

**Manual authority:** Đạt. Explicit cấm `collectStoryClue`/`markCutsceneSeen` tự set `bridgeReleased=true`; không thêm manual-release function ở phần này; test bắt buộc xác nhận hành vi hiện có không tự set flag.

**Lease gating:** Đạt. Giới hạn đúng 4 file, danh sách whitelist rõ, yêu cầu dừng báo cáo thay vì tự mở rộng scope nếu typecheck lộ consumer ngoài 4 path. Grep inventory đính kèm cho thấy các consumer khác (`world/index.ts`, `door-input.ts`, `ghost-graphs.ts`, `cutscenes.ts`) dùng `Partial<Record<DoorId,...>>` hoặc duyệt qua `DOOR_IDS`/generic `RunState`, nên về nguyên tắc không cần sửa khi thêm 1 DoorId — nhất quán với phạm vi 4 file đã khai báo, trừ `ghost.test.ts` đã được liệt kê đúng là cần thêm fixture rear.

**Test coverage:** Đạt, khá đầy đủ: fresh state, roundtrip canonical true/false, legacy thiếu 1/2 field, reject bad type field mới, reject 4-door cũ hỏng, Retry giữ flag, no-mutation, clone deep-own, không tự set flag qua các hàm hiện có. Có RED-before-GREEN rõ ràng (fail vì thiếu field, không phải do lỗi cú pháp).

**G0 gate:** Đạt theo mô tả — 00 phải nhận FINAL STOPWRITE/report SHA từ 07, đóng toàn bộ job đọc, verify fresh71 hash/pathset khớp trước khi tạo snapshot độc quyền và ghi LEDGER rồi mới giao 02; 01 chỉ viết candidate prose docs sau 39 PASS, không chạm nguồn.

**Rủi ro/điểm cần lưu ý (không chặn PASS nhưng nên ghi vào báo cáo bàn giao):**
1. Một số chuỗi SHA256 trong phần baseline (ví dụ hash của `core/state.ts`, `core/state.test.ts`, và hash manifest) khi đếm ký tự không ra đúng 64 hex-char chuẩn SHA256 (thiếu/thừa 1 ký tự so với 64). Đây là rủi ro chép tay, không phải lỗi logic hợp đồng — 02 tuyệt đối không được dùng các hash này làm authority tuyệt đối mà phải tự đọc file thật ngay trước khi ghi và tự tính hash thật khi báo cáo (đúng như spec đã yêu cầu "Khôngbịa hashfuture" / đọc-lại-trước-khi-ghi). Đề nghị 00 xác nhận lại các hash gốc bằng lệnh thực tế trước khi coi baseline 40-before-* snapshot là chính xác.
2. Thứ tự chính xác append `'pond-house-rear'` vào cuối mảng `DOOR_IDS` cần giữ nguyên 4 ID cũ đúng thứ tự hiện có trong `contracts.ts` — spec đã nêu rõ, không mơ hồ, nhưng nên 02 trích dẫn đúng dòng gốc trong báo cáo bàn giao làm bằng chứng không đổi thứ tự cũ.

Không có điểm nào trong phạm vi 4 file, nguyên tắc TDD, ranh giới lease, hay gating G0 mâu thuẫn hoặc thiếu tiêu chí nghiệm thu đủ để chặn triển khai.