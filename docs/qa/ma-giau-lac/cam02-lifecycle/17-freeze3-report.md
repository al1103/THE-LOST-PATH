# QA05 — CAM02-LIGHT-01, SOURCE FREEZE 3

Ngày 2026-12-01, worktree b306, HEAD a77d7ff + delta PRE06/PRE07/LIGHT01 chưa commit. Đây là kiểm chứng scoped LIGHT01 và hồi quy trên nguồn mới, không phải Gate/release hoặc nghiệm thu ánh sáng CS6/toàn bộ cinematic.

## Nguồn và tính bất biến của test

Manifest Root `docs/coordination/narrative-campaign/mgl-cam-02/17-freeze3-before-manifest.json` có70 tệp, SHA-256 `d0721aa42392011f9c8a0cc3fbc45a8ec1ab90b01744f0890125dae04d8d6a0a`. Tất cả70 hash khớp trước/sau từng nhóm và tại bàn giao cuối; các source/config/test không bị QA sửa.

`cutscene-light.spec.ts` giữ nguyên SHA-256 từ RED tới GREEN: `2d66e1b769adfc09d5f3200d96bf64a4ce25e2ecfd4255936a70efff3d6e4b8a`. Flashlight source frozen `566d807776f4ec02264799353289d9d0e2e9d0b14fe317097b40afc98cb3a6fd`; unit frozen `dd8876315f05dc833aef88d76791c8b3767cb882ab5da477163f7e93792178dd`.

## Kết quả thật

| Nhóm | Pass | Fail | Exit | CLI duration |
| --- | ---: | ---: | ---: | --- |
| Light earned-flow GREEN | 1 | 0 | 0 | 6.9 s |
| Lifecycle + UNIT component | 10 (7+3) | 0 | 0 | 40.3 s |
| Existing first-slice/doors/UI | 6 | 2 | 1 | 39.5 s |
| Tổng19 ca duy nhất | 17 | 2 | — | — |

Các regex exact basename xác nhận CLI lần lượt thu thập1,10,8 ca; không khớp nhầm component trong nhóm existing. Existing được chạy lại theo chỉ đạo bổ sung vì đường visibility/material vừa thay đổi; không chạy thêm rendering/story/fullsuite hoặc lặp baseline comparison.

Hai lỗi existing vẫn là `doors.spec.ts:22` và `ui.spec.ts:39`: thiếu prompt `Cổng phên tre đầu xóm: Đóng cửa` sau E/Enter mở. Không phát sinh ca lỗi khác trong nhóm8. Đây là đúng hai lỗi từng tái hiện trên MAIN sạch tại `baseline-regression-attempt2-result.json`; không đổi assertion, không gọi nhóm existing xanh và không che Exit1.

## Lệnh thực chạy

- `MGL_LIGHT_QA_PREFIX=17-light-green; node node_modules/@playwright/test/cli.js test --config playwright.cam02-local.config.ts '(^|[\\/])cutscene-light[.]spec[.]ts$' --workers 1 --output docs/qa/ma-giau-lac/cam02-lifecycle/17-light-green-results`
- `node node_modules/@playwright/test/cli.js test --config playwright.cam02-local.config.ts '(^|[\\/])cutscene-(lifecycle|ui)[.]spec[.]ts$' --workers 1 --output docs/qa/ma-giau-lac/cam02-lifecycle/17-freeze3-lifecycle-ui-results`
- `MGL_SKIP_SCREENSHOTS=1; node node_modules/@playwright/test/cli.js test --config playwright.cam02-local.config.ts '(^|[\\/])(first-slice|doors|ui)[.]spec[.]ts$' --workers 1 --output docs/qa/ma-giau-lac/cam02-lifecycle/17-freeze3-existing-results`

Mọi lượt dùng port5197/config local/Chrome/một worker và source freeze guard. Log/result theo ba prefix `17-light-green`, `17-freeze3-lifecycle-ui`, `17-freeze3-existing`; mỗi nhóm có manifests trước/sau. `17-freeze3-final-source-after.json` là đối chiếu cuối.

## LIGHT01 RED → GREEN

Giữ nguyên một earned-flow browser từ `/?profile=1`: Begin → mouse Skip CS1 → click canvas → F bật → Escape → replay CS1 → mouse Skip → Resume → click canvas → F tắt thật → Escape → replay CS1 → mouse Skip → Resume. Không seed save/progress, ép charge hoặc mutate profile; chỉ đọc scene/player camera/composer đã có. Tên rig/lens/spot/target/beam và32 geometry được kiểm unique.

| Stage | Effective spotlight | Intensity | Beam power | Clip length | Owned materials visible | Geometry render enabled |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| On trước paused replay | true | 420 | 1 | 4.96899999985 | 10/10 | 32/32 |
| On trong paused replay | true | 420 | 1 | 4.96899999985 | 0/10 | 0/32 |
| On restore paused | true | 420 | 1 | 4.96899999985 | 10/10 | 32/32 |
| Off trước paused replay | false | 0 | 0 | 0 | 10/10 | 32/32 |
| Off trong paused replay | false | 0 | 0 | 0 | 0/10 | 0/32 |
| Off restore paused | false | 0 | 0 | 0 | 10/10 | 32/32 |

Khác RED cũ: on-movie hiện vẫn có ancestor visibility và nguồn sáng/beam thật, chỉ owned geometry materials ẩn. Material beam vẫn visible, không đổi mesh flags, không đổi rig parent hoặc player/lens/target/light world pose và quaternion. Lens position `[0.285, 1.3650000000000002, 3.684]`, quaternion `[0, 0, -0.0649542388347826, 0.997888243671301]` giữ nguyên qua6stage.

Composer thực dùng cinematic camera trong replay và trở lại player camera sau skip; state vẫn paused tới Resume. Save/progress không bị replay ghi lại. F-off thật giữ nguồn sáng tắt trong phim, không tự bật. Dữ liệu photometry/clip đọc trực tiếp; không tuyên bố đã quan sát biến charge nội bộ hoặc gameplay pin yếu không được expose.

## Ảnh gameplay đã mở xem

Đã mở cả ba ảnh `17-light-green-movie-torch-on.png`, `17-light-green-movie-torch-off.png`, `17-light-green-restored-gameplay.png`. Hash đầy đủ trong `17-light-green-images-manifest.json`; raw6stage ở `17-light-green-probes.json` và attachment Playwright.

- On-movie: cổng/phên bên phải được chiếu sáng rõ hơn, tay/vỏ FPS không hiện trong cinematic.
- Off-movie: vùng cổng tối trở lại sau F thật; không phát sinh đèn tự bật hoặc ánh sáng giả từ test.
- Restored gameplay: HUD và tay/vỏ đèn trở lại sau Resume; đây là trạng thái torch-off có chủ đích ở cuối flow.

Ảnh đi qua pipeline game/composer/camera thật, không preview-world hoặc render riêng. Không thay exposure/lights/rig/material bằng script, không xử lý ảnh, không gửi ảnh Claude. Capture16RED được bảo toàn bằng prefix riêng và đã kiểm lại hash.

Chỉ xác nhận hành vi hide-geometry/preserve-real-light trong earned CS1 replay và restoration ở phạm vi này. Chưa ký ánh sáng/framing CS6, weak visual, all-eight-shot lighting hoặc art toàn game. Unit flags/weak/forbidden phase/dispose do04 và review độc lập thuộc hồ sơ riêng, không giả thành bằng chứng browser.

## Bàn giao

QA05 STOPWRITE source/tests/config; chỉ tạo artifact QA trong freeze. LIGHT01 case và7 lifecycle/3 component GREEN, hai baseline close-prompt failures vẫn tồn tại. Không có kết luận Gate/release. Không chạy browser thứ hai hoặc suite ngoài phạm vi đã giao.
