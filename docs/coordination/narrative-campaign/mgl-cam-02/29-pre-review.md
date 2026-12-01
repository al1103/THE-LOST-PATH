**Kết luận: BLOCKED**

Điểm mơ hồ/rủi ro cần làm rõ trước khi root/07 chạy PRE29:

1. **Viewport thứ hai không rõ** — "hai viewport 1280x720/800" chỉ cho một số "800" đứng một mình, thiếu chiều còn lại (800x? ). Vì thickness-px và AABB-extent phụ thuộc trực tiếp vào aspect ratio của viewport để suy ra ma trận chiếu từ FOV68, một con số thiếu kích thước sẽ khiến hai agent (hoặc hai lần chạy) suy diễn khác nhau và cho kết quả không tái lập được. Cần chốt cặp số cụ thể (vd 800x600 hay 800x450) trước khi viết script.

2. **"bridgeleaf" chưa có định danh chính xác** — hai target đo (grip/pawl) được nêu đúng tên object + tham số hình học, nhưng vật thể thứ ba dùng để tính `unionCenter` cho hướng nhìn ("grip/pawl/bridgeleaf") chỉ gọi tên gợi nhớ, không có object-id/đường dẫn truy vấn trong scene như hai cái kia. Nếu agent tự đoán sai mesh (vd lấy nhầm lá cầu khác đoạn), hướng look-at và do đó toàn bộ phép chiếu màn hình sẽ lệch mà không ai phát hiện vì không có bước đối chiếu "unique/nonempty" cho riêng nó như đã yêu cầu với grip/pawl.

3. **"existing landing lamp" không có định danh** — bước tính dot-product hướng pháp tuyến tới đèn dùng cụm "existing landing lamp worldposition" nhưng không nêu tên/object-id đèn cụ thể trong level06. Vì có nhiều nguồn sáng khả dĩ (đèn pin, đèn nền, đèn bối cảnh khác), thiếu định danh sẽ khiến việc chọn sai đèn, làm sai lệch suy luận "normal/light hướng nào" mà không bị phát hiện bằng guard hiện có.

4. **Tham số hình học grip/pawl nêu trong đề bài (radius/height/sides/rotation) cần được khẳng định rõ là giá trị kỳ vọng để đối chiếu uniqueness, không phải literal ép buộc** — vì `world/levels/06-ben-ao.ts` đang có thay đổi uncommitted theo git status, giá trị thực đọc được từ source có thể lệch so với số nêu trong đề. Đề đã đúng hướng khi yêu cầu đọc actual và không dùng tọa độ làm tròn cho pose, nhưng nên nói thêm một câu tương tự cho các tham số hình học target, tránh agent coi số liệu trong đề là "phải khớp" rồi báo sai lệch như một phát hiện giả.

Các phần còn lại (freeze/hash guard, epsilon 1e-5m cho foreign-occluder, invalid/no-fallback khi gần trục 0 hoặc clip, giới hạn tối đa 2 hướng sửa không tự chọn literal, cấm lặp lại các audit trước, read-before-write theo lease) đều rõ ràng, có tiêu chí cụ thể và phù hợp phạm vi "chỉ chẩn đoán, không fix".

Đề nghị root bổ sung 3 định danh cụ thể (viewport thứ hai, mesh bridgeleaf, lamp) và một câu làm rõ về tính "tham khảo chứ không ép buộc" của tham số hình học, rồi gửi lại bản PRE29 đã chốt để duyệt lại.