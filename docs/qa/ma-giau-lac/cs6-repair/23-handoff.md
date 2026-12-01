# PRE23 / Freeze5 — QA05: earned-route và ảnh CS6 mới

**Actual Playwright: Exit 0, một test passed, đúng một run; 242.001 s trong test.** Tuyến earned đã mở CS6 thật, có A/B/C mới và camera/pose/save được khôi phục. Kết quả này không là whole-CS6 hoặc Gate PASS; các giới hạn hình ảnh ở dưới vẫn mở.

## Lệnh và nguồn

`node node_modules/@playwright/test/cli.js test 'cs6-route\.spec\.ts$' --config=playwright.cam02-local.config.ts --workers=1 --retries=0 --output=docs/qa/ma-giau-lac/cs6-repair/23-playwright-results`

Chrome 5197, một worker, một case, timeout480000ms, retries0. Log `23-playwright.log`, exit `23-playwright-exit.txt`, result `23-route-result.json`, full route probes `23-trace.json`. Không chạy lại unit/full suite/PRE/build/07 parity hoặc baseline đã hoàn tất.

Freeze5 manifest SHA256 `14be98843b8eef276bfc5df951a7d91bedfae3e05b0e078e619a77c6db2dbd2e`. Trước/sau run và khi bàn giao: 71 reference paths / 49 source paths / SELF khớp, 0 mismatch. Test SHA256 `180b82bc0f75d1ce53fa45f0a027433b226f415da86f74c36fb4f31f2c315d64` giữ nguyên. Runtime camera `4a175ee568f550c96dbd40cb0ce673d395e2144b7e5c2b017aa543adb3bfd10d` giữ nguyên. 49 artifacts19/21 nguyên hash. Không ghi source/test/config trong run, không retry.

## Bằng chứng hành trình

StartNew thật → E họa đồ16.682s → E giấy giếng45.133s → E sân đình110.524s → E giấy nhà ao213.648s. Save ghi đúng clues theo thứ tự, landmarks `[well, communal-yard, pond]`, checkpoint `pond`. CS1–5 tự mở, Space bỏ qua và canvas click/relock thật. Input/waypoints giữ nguyên; không seed/inject save/state/seen, teleport, đổi AI/collision/clock/player hoặc ánh sáng.

Sau Pause/Resume bằng UI thật, cả count-unique và poll phase chơi/2000ms đều qua. Đi vào level06 thật: CS6 bắt đầu ở wall227046ms/nativeFrame7873; save ghost.hidden, seenCS1–6, movie=true, camera phim khác player, torchOn=true. A/B fixed pose khớp literal độc lập trong tolerance0.0001m; C qua nhánh line-fit nonzero riêng.

A chụp nativeFrames7878–7886, B8060–8068, C8329–8337. Hash PNG trước bàn giao khớp metadata `23-captures.json`. Trước/sau mỗi ảnh đều movie=true/playing/cinematic camera/torchOn=true; ảnh không rơi vào boundary khác phim. `23-handoff-result.json` lưu đầy đủ camera before/after, native clock, hash và provenance.

Atomic observer thấy phim kết thúc, render camera trả về player, x/z và quaternion khôi phục trong assert; delta x/y/z tại snapshot kết thúc atomic bằng [0,0,0]m; ngưỡng y0.01m cho eye bob có sẵn vẫn giữ nguyên. Save kiếm được giữ nguyên qua phim, checkpointpond/seenCS1–6. Trace `cs6-finished` wall241898ms/nativeFrame8466. Runtime faults `[]`; không crash/dead/request lỗi được fixture báo.

## Tự xem ảnh và giới hạn

Đã mở xem A/B/C, xem `23-image-review.md`. A đã lấy được lá cầu/cụm cần gạt vào khung nhưng chi tiết grip/pawl vẫn rất tối, chưa ký readability. B có vệt nước và vùng cửa nhưng cột/jamb che một phần; không full-clear hoặc whole-track non-reveal claim. C đèn rõ, trụ vẫn che lối miếu. Không gửi ảnh Claude.

**STOPWRITE:** test/runtime giữ nguyên. Không ký whole-CS6, C/lối miếu, state/fallback, low-light, replay culling hoặc Gate; không commit/merge/release. Root đã được gửi đường dẫn ảnh ngay sau capture và actual Exit0 sau result.
