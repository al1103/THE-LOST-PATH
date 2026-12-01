# CAM02-LIGHT-01 — Review mã độc lập và tự xem ảnh freeze3

Worktree b306, ngày 2026-12-01. Phạm vi là giữ ánh sáng thật khi ẩn hình học FPS trong phim. Không phải nghiệm thu CS6, toàn hành trình hoặc Gate.

## Bằng chứng thực thi

- QA browser RED16: 1 fail/Exit1 đúng light420→0 trong phim; unit04 RED15fail/23pass.
- Owner04 sau sửa targeted38/38; full291tests/15files và typecheck/UIchecker/build/diffcheck Exit0. Chỉ flashlight/index.ts vàflashlight.test.ts nhận write.
- Root chạy độc lập291tests/15files, typecheck/UIchecker/build44modules/diffcheck đều Exit0; 70 frozen files không đổi sau checks, xem17-root-results.json.
- QA browser GREEN17: cùng earnedflow F bật/tắt thật, cùng testhash,1/1pass Exit0. Profile chỉ đọc, không sửa state/charge/pose hoặc gọi renderer. Những dữ liệu sau lấy từ6stage actualgame probes.

| Stage | Spotlight effective | Intensity | Beam power | Length (m) | Owned geometry materials visible |
|---|---|---:|---:|---:|---:|
| torch-on-before-paused-replay | true | 420 | 1 | 4.968999999850989 | 10/10 |
| torch-on-during-paused-replay | true | 420 | 1 | 4.968999999850989 | 0/10 |
| torch-on-restored-paused | true | 420 | 1 | 4.968999999850989 | 10/10 |
| torch-off-before-paused-replay | false | 0 | 0 | 0 | 10/10 |
| torch-off-during-paused-replay | false | 0 | 0 | 0 | 0/10 |
| torch-off-restored-paused | false | 0 | 0 | 0 | 10/10 |

Pose/quaternion lens/light/rig/target/playercamera được assertion kiểm đúng trước/trong/sau replay. Trong phim RenderPass dùng cinematic camera khác playercamera, còn rig giữ parent/pose FPS thật. Bật/tắt bằng phímF, không tự bật hoặc aim đèn theo camera phim. Unit riêng bao phủ weak/off/empty, flags prehidden, nhiều frame/hai chu kỳ, forbidden phases, clipping và dispose; không gọi đó là bằng chứng GPU ở mọi trạng thái.

## Review mã độc lập

Reviewer cam02_review_fallback chỉ đọc source/proposal/PASS/RED/tests; hash trước–sau khớpfreeze3. Không phát hiện P0/P1 mới hoặc vấn đề chặn: snapshot đúng rising edge, loại trừ beamMaterial, restore từngflag rồi xóa snapshot; không ghi meshflags/parent/world materials. Lens/light/target/beam giữ scenegraph, charge/intensity/clip/contact không đổi. Dispose guard/Set resource giữ nguyên; Map không thêm tài nguyên GPU/listener.

Giới hạn không chặn: browser mới là pausedCS1/Skip. Natural completion dùng cùng falling edge đã có kiểm lifecycle; weak/forbiddenphase/dispose chỉ có unit. Chưa chứng minh mọi auto-cutscene/ánh sáng/góc máy hoặc artwork toàngame.

## Root đã mở và xem ba ảnh actualgame mới

Không gửi ảnh Claude. Đây là ảnh từ startGame/composer/cinematiccamera thật; không previewworld, fixture hoặc hậu kỳ riêng.

| PNG dưới thư mụcQA cam02-lifecycle | SHA256 |
|---|---|
| `17-light-green-movie-torch-on.png` | `cbb119309ebfe825ee75608e4be4cda001b2b5d3be2bd7d0f5f82e3f210e0d8e` |
| `17-light-green-movie-torch-off.png` | `e352d8598b431e6eec8a793cea523e6d9c1167d3d9535e0720379c93435052dd` |
| `17-light-green-restored-gameplay.png` | `a6dd7418ef65b97a6a292dc93c2ce34d31b4db855e134a136e900eeff94ed5bf` |

- Torch-on: mảng cổng bên phải sáng ấm/sepia rõ hơn, còn tiền cảnh tối; viền mực và các mảng sáng phẳng giữ nguyên. Không thấy tay/vỏ đèn FPS trong phim. Đúng vị trí sáng thật của player, không có đèn studio mới.
- Torch-off: cổng trở lại tối, không được phim tự bật sáng; hình học và palette/outline giữ nguyên, không thấy tay/vỏ FPS. Hai ảnh không được dùng làm phép so pixel vì thời điểm camera có thể khác đôi chút.
- Restored gameplay: tay/vỏ đèn và HUD trở lại; cutscene bars/subtitles không còn. Trạng thái torch tắt theo thao tácF trước đó. Không phát hiện lỗi restore mới ở phần ảnh này.
- Overlay phim được chụp gần đầu fade; không dùng độ đục ở khung đầu để kết luận lỗi CSS. Followup14 đã xác minh menu opacity1 sau fade210ms.

Kết luận hình ảnh chỉ cho phần ẩn/restore FPS geometry và giữ đèn thật trong luồng đã chụp. FramingCS1–CS8, CS6A/B/C, các trạng thái thiếu sáng/actor/door/bridge và Gate vẫn cần proof riêng. Hai close-prompt failures của baseline cũng chưa được sửa.
