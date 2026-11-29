# UB-04 — candidate bàn giao 00 / chờ nhà tích hợp

2026-11-29. Hai factory thật đã xuất theo contract; giữ nguyên candidate runtime sau xác nhận case 08 của root.

## Tệp và giao tiếp
- `flashlight/index.ts`: createFlashlight(camera,scene) → group/lens/light/update/getLensPose/dispose. `geometry.ts` giữ hình học và vật liệu thủ tục.
- Rig tay phải/cẳng tay, bốn ngón cuộn, thumb/switch và đèn kim loại cũ; lens/SpotLight/target cùng hierarchy. Đèn và beam theo on/charge authority; không ghi game state, exposure, ambient hoặc room lights.
- Contact pose dùng segment camera→lens, head/grip/forearm clearance và opaque raycasts; dịch/xoay toàn rig, không che tay, đổi scale hay đưa riêng emitter ra trước tường.
- `ui/index.ts`, `ui/style.css`: createUI(container,callbacks) → update/toast/dispose; tiếng Việt, HUD pin/cells, door actions, inspection/journal collected-only, pause/settings, retry/night-complete/ending. Native Enter đã được kiểm; giữ focus qua update và hỗ trợ reduced motion.
- Root sở hữu toàn bộ audio. Click và thay pin do core/root phát; UI/rig không tạo audio hoặc clock gameplay.

## Bằng chứng hiện có
- `npx vitest run --config vitest.uncle-bay.config.ts src/uncle-bay/flashlight/rig.test.ts`: 7/7 PASS, exit 0 sau sửa contact pose.
- Rig checks gồm lens/light alignment dưới pitch; low/zero charge; room lights không đổi; beam clipped theo mesh thật; thumb/switch + pause; resource reuse/dispose; winding/đầu chóa mở; và near-door 0.325 m với pitch 0/+0.6/-0.65, bề mặt không xuyên cửa, tay còn trong frustum, camera/scale giữ nguyên.
- `node src/uncle-bay/ui/check-ui.mjs`: PASS/exit 0; native Enter, action callbacks, settings/focus, collected journal, text an toàn, retry/next-night, phase core thay tại chỗ và small-window/dispose. Đây là component fixture.
- Strict noEmit riêng UI/rig/review: exit 0. Không có lỗi UI snapshot-null còn mở; guard giữ local const đã có.
- `images/component-rest/up/down/toggle/off/grip-oblique.png`: ảnh render thật của component, 0 page/shader errors, exposure 1. Móng/normal và chóa đã được sửa trước bộ ảnh hiện tại.
- Case 08 root retest mới nhất PASS theo bàn giao00: lensZ -3.09362 ở phía người chơi so với doorfront -3.175; grip thu nguyên khối, có spot trên receiver, exposure1/0errors. Không lật lại winding đã đo dương, không chụp lại các view không đổi.
- Ảnh `images/component-near-wall.png` và record riêng là component cùng khoảng hở 0.325 m; không thay chứng cứ actual house.

## Giới hạn / việc chờ tích hợp
- World factory chưa sẵn ở lần kiểm tra; root chưa đổi entry thật sang game mới. Chưa có ảnh actual night-house hoặc bằng chứng readability/grip dưới lighting của nhà.
- Không coi fixture sáng/tối là chứng minh tay sẽ thấy hoặc mất trong nhà. Kiểm lại tại actual entry khi03/root nối xong.
- QA05/root còn kiểm actual F/R, pin nhặt được/pause/death/Continue, chiếu cửa/sàn/trần/gỗ/gốm và toàn hành trình12đêm; component không chứng nhận các đường chơi đó.
- Không build/dist/package, không sửa nguồn Elias, audio, contracts hoặc lease khác; không có lệnh/background của04 còn chạy. Không chạy lại broad npm test trong lúc factory world là gate.
