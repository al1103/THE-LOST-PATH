# CAM02-CS6-PROOF-01 — Kiểm toán chỉ đọc trên source hiện tại

## Phần xin PRE

Chỉ mở lại kiểm toán READ-ONLY của07 cho CS6 A/B/C trên worktree b306 HEAD a77d7ff + PRE06/PRE07, trước khi đề xuất sửa camera/geometry. Không xin phép triển khai runtime hoặc dựng shot mới trong phần này. Bản PRE cũ nói thiếu geometry được giữ lịch sử, không dùng để mô tả HEAD mới.

## Yêu cầu và staging giữ nguyên

Theo spec CS6 §8 đã chốt: A chốt/cầu ở trạng thái thật; B dấu nước và cửa gian ngoài nhà ao, không nhìn xuyên gian trong/đọc giấy; C đèn dầu và mép lối sang miếu. Ba cận độc lập tổng12–18giây, không thay người chơi/thế giới, không bật đèn hay thêm nguồn sáng. Không thêm tên/câu thoại/manh mối, không đổi staging/reveal đã qua01/09 và outline Claude PASS. Nếu cần đổi nghĩa/vật thay thế thì phải quay01/09 trước PRE implementation; kiểm toán không tự duyệt nghĩa mới.

## Bối cảnh có thật

Source mới có level05 nhà/dấu nước, level06 chốt/cầu/đèn và level07/đường nối. Static audit07 trước đã thấy A lấy origin nhóm lever chứ không phải grip/pawl; hai tâm không trong frustum endpoint68deg/16:9. Anchor fallback hiện thiếulever→player, thiếufloodline→lever, thiếudoorway→floodline, thiếulamp→lever; đây không là shotfallback cùng vai trò. Chưa proof toànquỹđạo/B/C/occlusion/ánh sáng, không kết luận hình ảnh đạt. Presenter không nhận gate/torch/occluders trực tiếp; không mở rộng API trong phần này.

## Thực hiện sau PASS — chỉ07, không writer runtime

1.07 đọc lại source/hash và xác minh số liệu cũ trên source hiện tại. Dùng công cụ node/three từ node_modules của worktree để tái tạo camera/ma trận và toán chiếu; có thể chạy script chẩn đoán tạm qua stdin hoặc công cụ chỉ đọc. Không sửa production source/config/test/package, không cài thêm dependency, không gọi mạng.
2.Lập inventory object thật và hợp đồng liên quan A/B/C: target.position/object.origin/Box3/group transforms, cầu/chốt/cửa thực có state-driven hay chỉ tĩnh, occluders/collider liên quan và cửa/giấy/actor cần giấu. Tìm tất cả consumers của tên nếu đề xuất thay sau này, nhưng không thay tên.
3.Đo primary tại endpoint và mẫu giữa mỗi shot (bao gồm reduced-motion endpoints, aspect16:9 và16:10). Ghi pose/look, FOV/near/far, Box3 projected bounds/center, frustum và khoảng cách; nếu camera nằm trong solid hoặc target bị che, ghi rõ bằng phép đo và giới hạn. Ray/Box3 chỉ là bằng chứng hình học, không ký visibility hình ảnh.
4.Kiểm C target path nội suy so với mép route thật; phân biệt fallbacks vị trí anchor hiện có với fallback shot cùngvai trò chưa có. Thiếu đối tượng hay điều kiện thì báo thiếu, không phát minh thay thế/camera numbers hay sửa code.
5.Xuất báo cáo riêng `docs/reviews/ma-giau-lac/spatial-audit-cam02-cs6-current.md` đúng lease07 và artifact số đo tái lập dưới cùng báo cáo (code/lệnh/output/hash). Chỉ file báo cáo này được ghi bởi07; root ghi bản ghi điều phối. Hash source toàn bộ trước/sau phải không đổi.

## Tiêu chí nghiệm thu phần kiểm toán

- Báo cáo có nguồn/hash/timestamp, lệnh thực chạy/exit, bảng A/B/C và các trạng thái chưa chứng minh; giữ tách facts/static measurements/unknowns.
- Không coi inventory, testxanh hoặc phép chiếu là visual/GatePASS. Không dùng preview-world/renderriêng/ảnhcũ thay gameplay pipeline. Không gửi ảnh Claude. Chưa chạy chụp ảnh trong phạm vi static audit này; phần proof gameplay/ánh sáng thật phải là phần PRE tiếp theo.
- Đầu ra là cơ sở viết đúng proposal camera/geometry/fallback tiếp theo, không có quyền triển khai từ PASS lần này. Từng sửa runtime sẽ PRE riêng, giao03, TDD liên quan, fullchecks/freeze/capture+selfreview/QA07+05+08 theo quy trình.
- Nếu phát hiện source khác hash hoặc writer lạ, dừng và báo00, không ghi đè/revert.

## Không nằm trong phần

Không sửa lifecycle/AI/trigger/schema/save/UI/audio/doors, không shader, không model mới, không câu chữ sản xuất, không auto-queue/campaign receipt, không chốt tọa độ/camera/fallback, không ký Gate. Main checkout tiếp tục STOPWRITE; chỉ đọc/ghi báo cáo trong worktree b306.
