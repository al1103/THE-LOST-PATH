# CAM02 PRE07 — Review độc lập và tự xem ảnh freeze2

Ngày 2026-12-01. Worktree b306; main checkout không sửa. Đây là kết luận trong phạm vi persistence/session/pointer/focus, không phải chữ ký Gate hoặc nghiệm thu toàn bộ hình ảnh.

## Review mã độc lập

Reviewer `cam02_review_fallback` đã đọc proposal/PASS PRE07, delta main, UI, tests và hồ sơ RED, chỉ đọc, hash trước/sau đúng freeze2. Không phát hiện P0/P1 mới hoặc regression cụ thể.

- `main.ts:369–379`: releaseInput sau durable claim và snapshot; claim thất bại không giữ input.
- `main.ts:434–439`: guard tránh relock trong cinematic bootstrap.
- `main.ts:587–594,760`: late-grant handler chỉ nhả lock canvas khi cinematic active, không loop unlock, được gỡ trong stop.
- `ui/index.ts:159–164,220–234`: pending focus đặt trước callback, xử lý sau panel; cleanup cùng lượt trả Resume khi paused, không chiếm focus nếu playing/menu.
- Test component paused/playing/menu và fault injection hidden Resume/Retry/Menu đã có.
- Thiếu coverage không chặn: test pointer hiện bắt đầu CS1 nên chưa trực tiếp chứng minh đường đang giữ lock→auto-cinematic hoặc request cũ grant trễ. Mã phù hợp PRE07, reviewer chưa tìm lỗi thực tế. Giữ mục này mở, không gọi là đã test mọi nhánh pointerlock.

## Root đã mở và xem ảnh thật

Root mở cả ba PNG bằng công cụ xem ảnh, sau khi QA chạy gameplay freeze2. Không gửi ảnh cho Claude.

| Ảnh dưới `docs/qa/ma-giau-lac/cam02-lifecycle/` | SHA256 |
|---|---|
| `01-cs1-durable-while-visible.png` | `7627e96627e418a89273ccff4b515da3bc24a2ea573db8d19726dcef7c24cdb3` |
| `02-paused-replay-visible.png` | `40ae6ab0f3514bf8b2371341198274851977e519f7b145e17b753484ae2486fa` |
| `03-paused-menu-restored.png` | `839063f15b76012b347a2c5bfc266e3c5307ba4a2b0bb0724c895fe17c3237e5` |

- 01: gameplay CS1 thật, letterbox, phụ đề và Bỏ qua rõ; không có menu/prompt/HUD gameplay chồng trên phim. Cận xe/cổng dùng tông sepia rất tối, viền đen và mảng sáng phẳng. Ảnh chỉ xác minh overlay hiện tại, không đủ ký shot composition/cả cảnh.
- 02: replay từ paused hiển thị cùng overlay và nút Bỏ qua, menu tạm dừng đã ẩn; không có lớp menu xuyên lên phim.
- 03: sau replay menu paused trở lại, Resume có viền focus rõ, viewmodel hiện lại, overlay cinematic đã ẩn. Cảnh nền vẫn tối/sepia, viền đen.
- Quan sát ngoài delta: nền menu paused trong suốt làm chữ phụ/title tương phản thấp trước hình học. Chưa sửa CSS và không tự coi hình ảnh toàn UI đạt. CS1 cận vật tiền cảnh chưa là proof cho chất lượng framing CS1–CS8; CS6 A/B/C và thiếu sáng/occlusion vẫn mở. Không phát hiện clipping/overlay mới do thay đổi lifecycle trong ba ảnh này.

Root chạy riêng typecheck, 276 tests/15 files, UI checker, build44modules và diffcheck đều Exit0; `11-root-results.json` ghi source freeze changes `[]`. Kết quả browser và hồi quy cuối do QA05 ghi riêng; không dùng review mã/ảnh thay kiểm thử đó.


## Đính chính sau kiểm tra bổ sung14 — trạng thái menu sau animation

Root đọc CSS và thấy animation mgl-arrive210ms. Capture03 là ngay sau focus, không chờ animation; quan sát tương phản thấp ở đó chưa chứng minh defect steady-state. QA05 thực hiện fresh Begin→mouseSkip→Escape→earnedReplay→mouseSkip, không F9/seed state/storage, chụp riêng immediate và sau350ms+animation.finished, giữ nguyên ảnh03.

Root đã mở và xem cả14-ui-settled-menu-immediate.png và14-ui-settled-menu-after-animation.png. Ảnh đầu tái hiện đúng mờ/xuyên nền; ảnh sau có nền panel đậm, tiêu đề/chữ/nút đọc rõ, không toastDEV. Computed screen opacity từ0/.659106 lên1, animation finished210ms, Resume vẫn activeElement. Dialog rgba(13,10,8,.94); title rgb(241,238,229); Resume bg rgb(232,188,125), text rgb(23,19,15).

Vì vậy rút lại cách hiểu hạn chế của03 như lỗi CSS ổn định: đây là giai đoạn fade, chưa có cơ sở sửaCSS trong lượt này. Kết luận chỉ áp dụng kích thước/trạng thái đã chụp, không thay toàn bộ kiểm toán trợ năng/hình ảnh. Xem QA14 capture/result/review và hashes; 67nguồn giữ nguyên, không lỗi runtime/WebGL/network, không sửa ảnh hoặc tắt animation để đạt.
