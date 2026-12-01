# PRE19 — Bàn giao tuyến earned tới CS6 (QA05)

**Tuyến gameplay thật đã tới CS6 và có đủ ảnh A/B/C. Playwright chưa xanh: cả hai lần Exit 1; không có test PASS.** Đã đủ hai lần chạy và dừng ghi test; không chạy lần ba, không sửa runtime hoặc main checkout.

## Phạm vi và hash

Worktree `C:/Users/phamt/.codex/worktrees/b306/game`; role 05, UUID `01a225c9-2f81-7ff0-b57b-561c4dff8a9a`. Chỉ thêm `tests/e2e/ma-giau-lac/cs6-route.spec.ts` và artifacts QA19. Test SHA256 `c0292c9fa1c20ef1107cbf2f61bea553e90a9fb175748414a6395ec2c831d72d`.

Hash test trước/sau từng run không đổi. Giữa hai run chỉ dời assert CS5 sau waypoint thực sự trong level05; bản run1 giữ tại `19-run1/19-cs6-route-run1.spec.ts`. Cả 70 baseline paths, gồm 49 source paths (34 runtime và 15 unit-test source), khớp manifest18 trước/sau và khi bàn giao: 0 mismatch. Không lặp PRE, audit hiện trạng, unit/full suite hoặc các baseline test đã hoàn tất.

## Lệnh và kết quả

`node node_modules/@playwright/test/cli.js test 'cs6-route\.spec\.ts$' --config=playwright.cam02-local.config.ts --workers=1 --retries=0 --output=docs/qa/ma-giau-lac/cs6-repair/19-playwright-results`

**Run1:** Chrome 5197, một worker, một case, timeout 480000 ms. Exit 1 sau khoảng 233,3 s. Log/exit/trace/result/guard/ảnh nguyên trong `19-run1/`. Đi được map→well→yard, CS1–4. Assert CS5 đặt trước bước vào zone: actual z=-13.6954 còn ngoài minZ=-13.60 khoảng 0.0954 m. Đây là lỗi waypoint/assert của harness; chưa vào zone nên chưa thể kết luận phim không mở. Đã mở xem ảnh lỗi.

**Run2:** cùng lệnh, chỉ đổi output thành `19-run2-playwright-results`. Exit 1 sau khoảng 251,3 s; xem `19-run2-playwright.log` và `19-run2-playwright-exit.txt`. Actual StartNew→E paper-map→E well→E yard→E pond; landmarks hoàn tất đúng thứ tự, checkpoint pond. CS1–5 tự mở, Space bỏ qua và canvas click/relock thật. Navigation dùng mouse/W/sprint/strafe có giới hạn; E mở cổng thật. Không inject state/save/seen, không teleport, không đổi AI/collision/time hoặc gọi callback game.

Trước level06, Pause/Resume bằng UI thật để game tự persist hunt-ended; save ghi ghost.hidden. Vào level06 thật mở CS6 ở wall 236493 ms/nativeFrame 7711: seen CS1–6, phase playing/movie visible, camera phim khác player, torchOn true. Chụp A/B/C tại native frames 7783/8011/8224; metadata trước/sau ở `19-captures.json`. Không seek, custom renderer hoặc preview world.

Run2 thất bại ở cuối phim, dòng 244: điều kiện DOM isVisible của while còn true, nhưng profileRead kế tiếp nhận movie=false và render camera đã trở về player. Assertion khác UUID thất bại. Trace cuối nativeFrame 8366 xác nhận phim kết thúc và player pose được khôi phục. Đây là TOCTOU trong harness tại boundary kết thúc, không biến Exit 1 thành PASS. Cần 00 phân xử xử lý riêng; 05 không retry/sửa tiếp sau đủ hai runs.

Runtime faults run2: `[]`; fixture runtime/offline không báo lỗi. Guard cuối: testUnchanged=true, referenceUnchanged=true, 0 mismatch. Không crash/dead; run2 có bằng chứng earned CS6 thật.

## Ảnh, hạn chế và STOPWRITE

Đã mở xem A/B/C, ghi tại `19-image-review.md`: A/B chưa đạt framing; C thấy đèn nhưng lối miếu chưa nghiệm thu. Có chi tiết giống giấy ở mép trái dưới ảnh B cần định danh trước khi kết luận reveal. Không gửi ảnh Claude, không ký whole-CS6/state/fallback/lighting/Gate. Chi tiết ảnh/hash/pose tại `19-handoff-result.json`.

Test và runtime STOPWRITE. Không product fix, commit, merge hoặc release. Root đối chiếu ảnh và phép đo 07; PRE19 chỉ chuẩn bị harness và ứng viên camera.
