# Claude — B5 PASS có điều kiện

Exit0;chỉtext,khôngảnhmới.

**Kết luận: PASS có điều kiện cho MGL-VIS-01B5 (chỉ phần đề xuất mã/hình học, không ký visual).**

Phạm vi đúng lease (03, `world/index.ts`/`world.test.ts`), đúng yêu cầu cấp cao trong AGENTS.md (loại bỏ hoàn toàn mudWall/thatch khỏi kiến trúc nhà, giữ thatch cho rơm/nông cụ). Không đổi gameplay/door/save/light mới — hợp lệ.

**Điều kiện bắt buộc trước khi coi là xong:**

1. **Collider khớp transform thật, kể cả rotation.y:** mỗi hut hiện có `hut.rotation.y = (distant-1)*0.22` ≠ 0. Nếu dùng AABB (`Box3`) đơn giản bao quanh geometry gốc rồi set vị trí, phải tính AABB **sau khi** áp rotation (hoặc mở rộng bảo thủ đủ lớn), nếu không collider sẽ lệch khỏi silhouette thật, gây trống hoặc chặn sai vị trí. Spec đã nêu đúng rủi ro này ("không chỉ visual collision off") — cần kiểm chứng bằng code, không chỉ lời khai.
2. **Không chồng lấn với lane/vật thể khác:** x∈{-9.8, 9.8, 11.4}, z∈{-18.8,-21.1,-23.4} là tọa độ cũ giữ nguyên — xác nhận lại các tọa độ này **không đổi** so với bản gốc (để không cần audit lại toàn bộ scene), nếu đổi dù nhỏ phải tự grep/kiểm tra chồng lấn với lane_ground và test hiện có trước khi báo xong.
3. **Ngân sách hình học cụ thể:** "cột vuông + đế đá loe + mái dốc tam giác có xà gỗ lộ" phức tạp hơn 1 box + 2 cone hiện tại. Phải nêu rõ số lượng primitive dự kiến mỗi hut (ví dụ: 1 đế dạng frustum/box thon, 2–4 cột box mảnh, 1–2 box làm mái gable nghiêng, 1–2 cylinder mảnh làm xà lộ) và xác nhận **dùng chung geometry/material instance giữa 3 hut** (như style hiện tại qua `box()`/`mesh()` helper) chứ không tạo mới geometry riêng từng hut nếu không cần — vì silhouette khác nhau do chỉ xoay/dời, không nhất thiết hình dạng khác.
4. **Test "không còn thatch/mud"** phải assert bằng thuộc tính thật (ví dụ kiểm tra `material.name`/instance tham chiếu không phải `thatchDark`/`thatchMain`/`mudWallDark`, và/hoặc geometry không phải `ConeGeometry` cho phần mái/tường chính), không chỉ đổi tên biến rồi assert theo tên — đúng như spec yêu cầu, cần nhắc lại để tránh làm hời hợt.
5. **Nóc liền, không hở khe** giữa 2 mái dốc nếu dùng 2 mảng box nghiêng riêng — kiểm tra bằng toạ độ đỉnh chung (ridge) khớp số, không chỉ nhìn ảnh (vì không chụp lần này).
6. **Dispose:** xác nhận mọi geometry/material mới đều qua `own()` như cũ, không rò rỉ.

Không có điểm mơ hồ về định hướng nghệ thuật (đã chốt trong AGENTS.md, không cần hỏi lại). Rủi ro chính là kỹ thuật (collider theo rotation, chồng lấn, ngân sách) — đã liệt kê ở trên, cần xử lý trước khi báo hoàn tất, không cần quay lại hỏi người dùng.
