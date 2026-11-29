# UB-04 — kế hoạch tay/đèn trước contract

2026-11-29. Archive GO và exact contract GO đã nhận từ 00. Đây là lịch sử kế hoạch ban đầu; candidate runtime đã xuất, bàn giao hiện tại ở HANDOFF.md.

## Phạm vi và thứ tự
- Chỉ src/uncle-bay/flashlight/ và src/uncle-bay/ui/. Giữ nguyên toàn bộ nguồn và bằng chứng Elias/V2.
- Ưu tiên rig tay–đèn có hình ảnh kiểm tra thật; UI tiếng Việt làm sau.
- Root giữ toàn bộ audio/click/voice, config, entry và build/dist/package. Không tạo audio trong viewmodel.
- Không thêm framework/server/phiên. Dùng entry thật và dev5174 sau khi các module được nối.

## Hướng dựng hình
- Tay phải, cẳng tay và đèn cùng một camera-relative rig, đặt góc dưới phải và chừa tâm ngắm.
- Dựng các khối có chủ đích: cẳng tay thu về cổ tay, chuyển bề mặt liên tục sang lòng/bờ bàn tay; không dùng các khối rời để che mối nối.
- Bốn ngón có gốc/khớp/đầu riêng và chiều dài khác nhau, ôm thân đèn bằng các đường cong theo tiết diện barrel. Kiểm tra khoảng hở và pad tiếp xúc; không xuyên thân, không lơ lửng.
- Ngón cái đối diện các ngón, có gốc rõ và đầu ngón đặt trên công tắc nhìn thấy được. Pivot/timestamp điều khiển thumb và switch cùng một hành động.
- Đèn có đuôi pin, barrel, đầu loe, viền bảo vệ, chóa lõm, lens kính và công tắc; nhận dạng bằng silhouette trước khi thêm hao mòn.
- Ngôn ngữ low-poly có chủ đích: da nhám, kim loại cũ khác độ bóng, cao su công tắc và kính tách vật liệu; xước nhẹ ở vùng cầm/nắp/viền, không phủ nhiễu đồng đều.
- Tỷ lệ ban đầu dùng mét, tham chiếu eye 1.6 m của spec; kích thước đèn khoảng 0.22–0.28 m là lựa chọn dựng thử, sẽ chỉnh theo ảnh nhìn thực tế, không áp thành luật gameplay.

## Transform, state và ánh sáng
- Core sở hữu pose, torch on/charge/cells/toggle/replacement và clock; rig chỉ thể hiện state, không drain pin hoặc tự toggle.
- Cần 02 chốt cách mount rig và đăng ký light/target vào scene đang render: spotlight không được nằm trong nhánh camera bị bỏ khỏi scene light traversal.
- Light origin lấy đúng lens sau world transform; target theo trục vật lý của đèn, hướng tự nhiên về vùng người chơi nhìn. Không dùng camera origin làm light origin thay thế.
- SpotLight thật, falloff theo khoảng cách, cast shadows phù hợp scale mét; world03 cung cấp receiver/caster và opaque raycast objects.
- Không sửa renderer exposure, ambient hoặc practical lights. F chỉ thay trạng thái nguồn sáng của đèn; low charge yếu dần, charge 0 luôn không có light/beam.
- Beam mờ, nhiễu nhẹ và fade theo bán kính/khoảng cách; clip theo giao cắt opaque gần nhất. Kiểm tra cả trục và mép chùm ở góc cửa, không chỉ cắt một cone trắng tại tia tâm.
- Giữ shadow near/far/bias theo cự ly dùng trong nhà; kiểm tra bóng chạm trên sàn, gỗ, vôi và gốm tại exposure cố định.
- Allocate geometry/material/texture một lần, đổi transform/uniform khi update, dispose tài nguyên dùng chung đúng một lần.

## Chuyển động
- Giữ grip bằng cùng hierarchy; sway nhỏ khi đi/chạy/cúi không làm ngón trượt khỏi barrel hoặc light rời lens.
- Reduced motion bỏ sway không cần thiết; vẫn giữ trạng thái công tắc và cử động ngón cái đủ đọc được.
- Pause dùng clock/dt do core cấp; không có timeline riêng để thumb/sway tiếp tục khi game đã pause.
- Kiểm tra khi nhìn lên/xuống, xoay và sát tường. Nếu cần thu rig gần người để tránh xuyên tường, dịch cả rig đồng bộ, không đổi pose camera/người chơi.
- Click do core/root phát bằng semantic event đã chốt; 04 chỉ đồng bộ hình công tắc theo timestamp, không tạo tiếng click khác.

## Đầu vào chờ 02
- Factory/chữ ký update/dispose và mount scene/camera chính xác.
- Đơn vị/ý nghĩa clock, movement/sprint/crouch/reducedMotion và toggle/replacement timestamp.
- Snapshot torch on/charge/cells cùng semantics low/empty và những phase nào animation được tiến.
- Opaque geometry list, cập nhật world matrices, quy ước loại trừ viewmodel/transparent geometry khỏi raycast.
- UI snapshot/callbacks tiếng Việt, inspection/journal/subtitles/settings và authoritative battery indicator.

## Bằng chứng đầu tiên sau runtime GO
- Ảnh actual entry: nghỉ, nhìn lên, nhìn xuống và đang nhấn công tắc; có thêm ảnh close/oblique để kiểm grip nếu FPS view chưa cho thấy rõ đủ ngón.
- F on/off tại cùng camera/exposure: cửa gỗ, sàn, trần, đồ gỗ và gốm; kiểm hotspot và bóng thực, ambient/practicals không đổi.
- Beam dừng trước tường/góc cửa; light direction trùng lens cả khi rig sway hoặc player pitch thay đổi.
- Check component: lens pose, toggle, charge 0, clipping, resource disposal; fixture phải ghi rõ là component, không gọi là earned gameplay.
- QA05 kiểm pin thấp/cạn, R dùng cell đã nhặt, pause không drain, đi lại/nhìn/tương tác và retry/Continue bằng input thật.
- Build thành công hoặc đếm mesh không thay cho ảnh/đánh giá hình dáng. Chưa có ảnh rig hoặc kiểm chứng runtime trong giai đoạn kế hoạch này.

## Hướng dẫn đã đọc
- 3dviz-pro-max/SKILL.md; references/object-reasoning.md, object-craft.md và lighting-direction-and-scale.md.
- Áp dụng hướng dẫn silhouette/khối nối/tiếp xúc/vật liệu/pivot và quyền sở hữu emitter–receiver; chưa truy xuất catalog, dùng asset ngoài hoặc chạy công cụ dựng hình.
- Mốc hiện tại: hai factory đã xuất, rig7/7 và checker UI/noEmit đạt; root xác nhận case08. Giữ nguyên candidate, chờ actual house integration; không chạy lại stage không đổi.
