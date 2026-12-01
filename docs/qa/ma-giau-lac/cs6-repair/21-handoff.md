# PRE21v2 / Freeze4 — QA05: earned-route run duy nhất

**Kết quả thực tế: Playwright Exit 1 sau 229.091 s. Chưa tới CS6 trong run này; không có ảnh cinematic A/B/C pha21.** Đã dừng sau đúng một run, không sửa test/runtime hoặc retry. Cần root phân xử boundary Pause/Resume; không tuyên bố product trigger failure hay harness PASS.

## Lệnh và nguồn

`node node_modules/@playwright/test/cli.js test 'cs6-route\.spec\.ts$' --config=playwright.cam02-local.config.ts --workers=1 --retries=0 --output=docs/qa/ma-giau-lac/cs6-repair/21-playwright-results`

Chrome 5197, một worker, một case, timeout 480000 ms. Lệnh trực tiếp qua Node; không npx.cmd. Log `21-playwright.log`, exit `21-playwright-exit.txt`, kết quả `21-route-result.json`, trace `21-trace.json`.

Manifest Freeze4 `8278c5c7a21c3da2b33c87a220cec3e70076ee0a3e7e78157431bdd2248440f5`. Cả 71 paths / 49 source paths khớp trước/sau run và lúc bàn giao; có SELF test. Test SHA256 `f185a902c7bf6ccb8140c54218e567a1d6a9ce570fe5561cbbbcb94d1ac15fb5` giữ nguyên. Runtime camera `4a175ee568f550c96dbd40cb0ce673d395e2144b7e5c2b017aa543adb3bfd10d`; không ghi tệp nguồn/test/config trong run. 31 artifacts pha19 không đổi hash.

## Hành trình thật và điểm dừng

StartNew thật, CS1–5 tự mở và được Space bỏ qua, canvas click/relock thật. E họa đồ ở 17.431 s; E giấy giếng 48.836 s; E sân đình 117.266 s; E giấy nhà ao 218.048 s. Save ghi đúng clues `[paper-map, clue-well-youngest, clue-yard-household, clue-pond-brothers]`, landmarks `[well, communal-yard, pond]`, checkpoint `pond`; seen CS1–5.

Sau khi ra khỏi nhà ao, tại actual pose khoảng `[-14.804769, 1.6, -13.468979]`, test nhấn Escape rồi click nút thật `Tiếp tục chơi`. Lời gọi `control()` kế tiếp đọc `[data-phase]` còn `paused`; assert dòng95 đòi `playing` nên fail. Snapshot lỗi kế tiếp nativeFrame7586 đã có phase `playing`, movie=false, render camera bằng player, pointer lock=false, torchOn=true. Save giữ phase `paused` vì Pause tự persist, và ghost.hidden; save phase không phải phép đo phase live sau Resume.

Facts này phù hợp khả năng observer đọc UI quá sớm sau click, nhưng QA05 giữ nguyên lỗi và chờ root phân xử; chưa có quyền sửa hay chạy lại. Không tới bước vào level06/CS6, vì vậy không dùng run này để kết luận camera A/B mới đạt hoặc không đạt. Runtime faults `[]`; không crash/dead.

## Ảnh và giới hạn

Đã mở xem `21-route-failure.png`: cảnh gameplay ở lối sau nhà ao, HUD mục tiêu đi miếu, bridge dựng và đèn pin trong khung; không có cutscene panel/letterbox. Đây là ảnh lỗi tại player camera, không phải bằng chứng cận A/B/C. SHA256 `a62dcadaf56fe654bf5460bc599a71c4f6b7963fdcca65e79e5bdabec19a34cc`. Xem thêm `21-image-review.md`.

Không chạy lại unit/full suite/PRE/audit/baseline đã hoàn tất; không gửi ảnh Claude. Test/runtime STOPWRITE. B partial-jamb, C/lối miếu, state/fallback, lighting và Gate vẫn chưa nghiệm thu. Không commit/merge/release.
