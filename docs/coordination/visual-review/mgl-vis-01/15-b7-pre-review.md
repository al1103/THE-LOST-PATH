# 15-b7-pre-review

Exit 0

Đánh giá đề xuất MGL-VIS-01B7 (chỉ phần này, không duyệt toàn mốc):

**Điểm rõ ràng, chấp nhận được:**
- Vị trí mới cho banana/haystack/tree đã kiểm AABB disjoint và clearance >.25m, có số liệu cụ thể — đủ cơ sở triển khai.
- Thông số nến (bán kính .034, cao .09, emissive 2.4, PointLight 8.5/2.8) nằm trong range đã định, giữ bottom-contact tại candle top 1.31 — rõ ràng.
- Phạm vi ghi giới hạn đúng lease Writer03 (`world/index.ts` + `world.test.ts`), không đụng shader/ambient/flashlight — phù hợp AGENTS.md.

**Mơ hồ / rủi ro cần làm rõ trước khi code:**

1. **"Bottom stays exactly candle top 1.31"** — số 1.31 là tọa độ cũ tính từ code gốc (`shelfTopY + candleHolderHeight + candleHeight` ≈ 0.95+0.22+0.14=1.31). Khi tăng flame height .06→.09, nếu base vẫn neo ở 1.31 thì đỉnh flame sẽ cao hơn — cần xác nhận neo là **đáy flame** (không đổi) chứ không phải tâm, vì code hiện dùng `candleFlame.position.set(..., shelfTopY + candleHolderHeight + candleHeight + candleFlameHeight/2, ...)` tức là tâm, không phải đáy. Đề xuất cần nêu rõ công thức position mới (ví dụ `flameBaseY + newHeight/2`) để không lệch ý so với "đáy giữ nguyên 1.31".

2. **Material opaque warm emissive "2.4" dùng chung hay tách riêng khỏi `lanternFlameMat`** — đề xuất nói "altar-only opaque" nghĩa là phải tạo material MỚI tách khỏi `lanternFlameMat` (đang dùng chung cho lantern + candle, emissiveIntensity 1.55, không ghi transparent nhưng cũng không ghi opaque tường minh). Cần xác nhận: có đổi `lanternFlameMat` của đèn lồng khác không (câu trả lời phải là KHÔNG, giữ nguyên 1.55) — đề xuất đã ngụ ý "altar-only" nhưng nên ghi rõ trong tiêu chí test để tránh nhầm sửa field dùng chung.

3. **Test giao cắt tam giác (triangle-vs-house)** — đề xuất yêu cầu "regression test" cho geometry thực, đây là việc không tầm thường (cần triangle-triangle intersection test thuần Three.js trong vitest, không phải DOM/canvas). Cần nêu rõ thuật toán dự kiến (ví dụ dùng `THREE.Triangle` + SAT hoặc thư viện có sẵn) để tránh việc lúc code mới phát hiện infeasible trong phạm vi vitest node (không có WebGL). Đây là rủi ro lớn nhất về tính khả thi kỹ thuật, nên làm rõ trước khi implement.

4. **"route >= .90 remains"** — chưa nêu rõ test đo khoảng cách nào (đường đi chính từ cổng tới nhà?) và điểm mẫu nào tính route clearance — nên bổ sung cụ thể tọa độ/path segment kiểm tra để test không mơ hồ.

5. Thiếu tiêu chí rõ cho "guidepost/neighbor props/distant houses" — liệt kê đối tượng nào cụ thể cần test disjoint (tên object) để tránh bỏ sót.

**Kết luận: BLOCKED**

Lý do chính: (1) công thức neo vị trí flame mới chưa khớp rõ với "giữ nguyên đáy 1.31" so với code hiện tại dùng tâm; (2) cách hiện thực test triangle-vs-mesh intersection trong môi trường vitest (không WebGL) chưa được xác nhận khả thi/thuật toán cụ thể — rủi ro lớn nhất, nên làm rõ trước khi code để tránh phải viết lại test. Sửa 2 điểm trên (và nêu rõ item 4, 5) rồi gửi lại là có thể PASS.
