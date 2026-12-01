# CS6 — Điều kiện mở proof gameplay sau static audit

Đây là ghi chú điều phối chỉ đọc ngày2026-12-01, không thay proposal/PASS PRE12 và không cấp phép sửa nguồn. Root chuẩn bị trong lúc07 đo hiện trạng; chưa chốt camera mới.

## Pipeline capture hiện có

`scripts/capture-worlds.mjs` đi qua `scripts/preview-world.html?chapter=...` và tự ghi purpose World-module visual inspection; not a game playthrough. Vì vậy không dùng ảnh từ script này để chứng minh CS6 đang chạy trong startGame, dù script được AGENTS nêu làm ví dụ. Không sửa ảnh cũ hoặc gắn nhãn lại để đổi provenance.

Game thật khởi động tại main.ts:startGame; renderPass.camera chọn world.cutscenes.camera khi active. Cùng scene, composer/inkSepiaPass, lights, player vàflashlight rig thực phải được giữ. Profile hiện có chỉ expose renderer/composer/playercamera/scene/samples, không phải API phát CS6; không gọi nội bộ hoặc seed seen/progress để gọi đó là earned gameplay.

## Tuyến thu thập thật đang có trong harness

`tests/e2e/ma-giau-lac/story-progression.spec.ts` có tuyến W/A/S/D+chuột qua well→yard→pond và đọc save earned, không seed progress. Chưa chạy hoặc xác minh tuyến này trong scoped freeze2 PRE06/PRE07; không có chứng cứ đi hết tới CS6. Test helper RealisticNavigator và các bước skip phải bám click-to-look thực sau khi cinematic nhả pointerlock; không giả định chuột đã khóa chỉ vì canvas có focus.

Trước proof CS6 cần PRE validation/harness riêng theo đúng phần sắp làm, tìm và cập nhật consumers liên quan bằng05 khi thật sự cần; không chạy lại fullsuite đã xong chỉ để đổi số đếm. Camera mới không được ký art bằng snapshot unit fixture hoặc previewworld. Nếu actual route/trigger/chained campaign không tới CS6, ghi blocker đúngowner02/01; không tắt AI, teleport người chơi hoặc sửa save để biến thành proof earned.

## Dữ liệu phải ghi cho mỗi A/B/C

Source/capture hash trước–sau, actual player pose và restoration, runtime trigger/replay provenance, camera/FOV/aspect/timing, trạng thái cầu/cửa/actor/occluder, đèn pin bật/tắt/pin yếu/beam lệch vànguồn sáng sẵn có. Primary/fallback phải giữ cùngvai trò theo semantic spec. Mởxem ảnh thật, tự đánh giá hình khối/va chạm/lốiđi/sepia/chiaroscuro/outline/celshading. Không đưa ảnhClaude.

Thiếu pipeline, trạng thái thực, visibility/ánhsáng hoặc fallback cùngvai trò thì phầnđó cònBLOCKED; cần sửa proposal/PRE đúng chủsởhữu trước implementation, không hạchuẩn. PRE12 chỉ thu dữ liệu hìnhhọc, không tựđạt các mục ở ghi chú này.
