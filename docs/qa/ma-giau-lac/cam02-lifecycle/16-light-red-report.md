# QA05 — CAM02-LIGHT-01 browser RED

Ngày 2026-12-01, worktree b306, HEAD a77d7ff + delta PRE06/PRE07. Test theo đúng PASS15; runtime flashlight chưa sửa khi chạy RED. Không có kết luận GREEN, Gate, CS6 hoặc visual toàn game.

## Kết quả và guard

Một ca earned gameplay: **0 pass, 1 fail, Exit1**, 4.9 giây. Fail đầu đúng mục tiêu `presenting must not turn the real spotlight off`: expected true, received false. Các soft assertions cho phép ca tiếp tục hết hai chu kỳ để giữ đủ ảnh và chứng cứ restore, không bỏ assertion hoặc đổi thành xanh.

67 source/tests/config trong freeze2 manifest giữ nguyên trước/sau RED; manifest SHA-256 `ae0ff7341666736b4c3989e671e4a19109c14f913ed53e98cd5a94185852e575`. Tệp mới `tests/e2e/ma-giau-lac/cutscene-light.spec.ts` được guard riêng, hash trước/sau `2d66e1b769adfc09d5f3200d96bf64a4ce25e2ecfd4255936a70efff3d6e4b8a`.

QA05 STOPWRITE tests ngay sau RED; Root đã nhận để giao04 sửa runtime/unit theo PASS15. Không ghi runtime/config/existing tests, không chạy GREEN trước source fix và freeze3.

## Luồng thật

`/?profile=1` → Bắt đầu → mouse Skip CS1 → click canvas thật → F bật → Escape → replay CS1 đã earned → mouse Skip → Resume → click canvas → F tắt thật → Escape → replay CS1 → mouse Skip → Resume về gameplay.

Chỉ đọc existing `__mglProfile.scene/camera/composer`; không monkeypatch, seed progress/save, ép pin yếu hoặc gọi API nội bộ game. Profile guard tên object rig/lens/spotlight/target/beam duy nhất; tên 32 owned geometry cũng được kiểm duy nhất. World pose lấy từ published matrixWorld và decompose vào clone, không update/mutate profile. Composer RenderPass dùng scene thật, cinematic camera trong phim và player camera sau restore.

## Số liệu chính

| Giai đoạn | Rig visible | Spotlight effective | Intensity | Beam power | Beam length | Owned materials visible |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Torch-on trước replay, paused | true | true | 420 | 1 | 4.96899999985 | 10/10 |
| Torch-on trong replay | false | false | 0 | 0 | 0 | 10/10 |
| Torch-on restore paused | true | true | 420 | 1 | 4.96899999985 | 10/10 |
| Torch-off trước replay | true | false | 0 | 0 | 0 | 10/10 |
| Torch-off trong replay | false | false | 0 | 0 | 0 | 10/10 |
| Torch-off restore paused | true | false | 0 | 0 | 0 | 10/10 |

Đúng lỗi hiện tại: group ancestor bị ẩn và enabled kéo intensity/beam về0, thay vì chỉ ẩn material hình học. Trong phim 10 owned materials vẫn true, nên assertion yêu cầu chúng false cũng RED cả on/off. 32 meshes không render trong phim do ancestor, rồi restore lại32; mesh flags không bị đổi.

Lens world position `[0.285, 1.3650000000000002, 3.684]`, quaternion `[0, 0, -0.0649542388347826, 0.997888243671301]` giữ nguyên qua cả6stage. Không có failure ở pose/quaternion, player camera, save/progress hoặc restore checks. Weak charge/prehidden flags/forbidden phases/dispose thuộc unit04, không inject vào browser.

## Ảnh gameplay đã mở xem

- `16-light-red-movie-torch-on.png`: actual CS1 replay qua composer/cinematic camera; scene tối, tay/vỏ FPS không hiện. Probe xác nhận torch-on trước phim nhưng nguồn sáng thật bị tắt khi phim active.
- `16-light-red-movie-torch-off.png`: actual replay sau F tắt thật trong gameplay; nhìn tối tương tự on-shot, phù hợp lỗi tắt nguồn sáng ở cả hai. Không dùng so pixel để kết luận toàn cảnh hoặc framing đạt.
- `16-light-red-restored-gameplay.png`: sau skip/Resume, HUD và tay/vỏ FPS trở lại; torch vẫn tắt do F thật. Không chỉnh exposure, ánh sáng, vật liệu hoặc hậu kỳ từ script.

Hash ảnh đầy đủ: `16-light-red-images-manifest.json`; raw6stage profile: `16-light-red-probes.json`, cũng được attach vào result Playwright. Đây là ảnh game thật, không preview-world/fixture và không gửi Claude.

## Lệnh và artifact

Gọi trực tiếp native Node Playwright CLI với exact file regex `(^|[\\/])cutscene-light[.]spec[.]ts$`, port5197/config local/1worker; CLI xác nhận `Running 1 test`. Log/result chính `16-light-red-e2e.log`, `16-light-red-result.json` là bản actual RED; bản attempt2 giữ riêng cùng prefix `16-light-red-attempt2-*`.

Attempt1 qua npx.cmd bị Windows wrapper xử lý ký tự pipe của regex và dừng Exit255 trước collection, zero tests. Đã giữ `16-light-red-attempt1-e2e.log`/`result.json`; không tính đó là RED sản phẩm.

Tệp test hỗ trợ riêng `MGL_LIGHT_QA_PREFIX` cho tên artifact. Lượt này `16-light-red`; sau fix/freeze3 Root có thể chọn prefix GREEN mới để không ghi đè RED, không cần sửa test. Chưa thực hiện GREEN hoặc rerun các suite khác.
