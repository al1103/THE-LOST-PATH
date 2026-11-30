# Claude — mã B1 và pre-review B2

Exit0; chỉ text, không ảnh mới theo chỉ đạo người dùng.

## 1. Review mã B1 (shader lượng tử + viền mực)

**Lượng tử luma 4 bậc:** đúng — `step` lồng nhau (0.0012 → 0.032 → 0.16 → 0.48) theo ngưỡng `gradedLuma` (0.009/0.075/0.27) tạo đúng 4 mảng sáng rời rạc, không gradient mượt. Mức thấp nhất gần 0 → giữ được vùng tối gần đen đúng yêu cầu chiaroscuro.

**Chia 0 / an toàn số học:**
- `max(dC, 0.35)` (đoạn trên) và `max(gradedLuma, 0.00001)` đã có epsilon — an toàn.
- `celChroma /= dot(celChroma, luma weights)`: không có epsilon tường minh, nhưng `celChroma` là `mix` của hai vector toàn dương (`vec3(1.17,0.98,0.73)` và `clamp(..., 0.45, 1.65)`), nên dot-product với trọng số luma dương luôn ≥ ~0.45 — về mặt toán học không thể về 0 với các hằng số hiện tại. Đây là rủi ro tiềm ẩn nếu sau này ai hạ cận `clamp` xuống gần 0, nhưng **không chặn** ở phiên bản hiện tại. Khuyến nghị (không bắt buộc): thêm `max(..., 1e-4)` cho chắc chắn khi sửa sau.

**Gamma:** `pow(clamp(graded,0,1), 1/2.2)` áp đúng 1 lần ở cuối cùng, sau toàn bộ pipeline linear (reinhard → desat/sepia → vignette → cel). Không thấy double-gamma trong đoạn này. Không kiểm chứng được color space của `beauty` buffer đầu vào (ngoài phạm vi đoạn mã được gửi) — nếu `beauty` đã là sRGB-encoded thì sẽ gamma kép; cần Owner02 xác nhận render target của pass trước đó là linear, nhưng đây là điểm đã PASS ở review trước nên không nhắc lại.

**Giữ sepia/đen/texture:** tông sepia (`1.08,0.96,0.80`) áp qua `smoothstep` theo luma giữ bóng tối ít bị nhuộm màu, đúng ý. `celChroma` giữ 30% màu gốc texture (qua `graded/gradedLuma` clamp) nên không làm phẳng tuyệt đối màu vật liệu — chấp nhận được.

**Không đụng gameplay:** đoạn mã chỉ là fragment shader hậu kỳ, không chạm state/contracts.

**Kết luận MÃ B1: PASS** (kèm 1 khuyến nghị không chặn: thêm epsilon ở `celChroma /= dot(...)` khi có dịp sửa tiếp). Đây là PASS về mã, không phải PASS thị giác/Gate.

## 2. Pre-review B2 (dịch chuyển xe kéo)

**Tính đúng của kế hoạch dịch x:** cart hiện tại `position.x=-1.04`, maxX AABB = -0.0200. Để đạt maxX ≤ -0.45 (buffer sau mép làn -0.21), độ dịch tối thiểu cần là **-0.43** (→ x ≈ -1.47), không phải -0.56 (x=-1.60) như đề xuất. Mức dịch -1.60 dư ra ~0.13 m không bắt buộc — không sai nhưng cần tự kiểm tra vì nó kéo theo:

- **Rủi ro map-note reach:** map-note có local offset cố định so với cart (x=-0.08, z=-0.26). Dịch cart thêm -0.13 m ngoài mức cần thiết sẽ đẩy note ra xa đường đi của người chơi thêm chừng đó, có thể ăn vào margin `reach=2.2m`. Owner03 đã tự liệt kê tiêu chí này trong "regression có ý nghĩa" — đúng, nhưng cần **tính số thật** (khoảng cách từ vị trí dừng mới của người chơi tới `mapPosition` sau dịch) trước khi chốt x=-1.60, chứ không chỉ tin công thức. Đây là điểm mở, chưa đủ dữ liệu để tự kết luận PASS tuyệt đối — không chặn kế hoạch, nhưng là điều kiện bắt buộc verify trước khi báo hoàn tất.

**Ground contact bánh xe:** dịch ngang (x) không ảnh hưởng y thế giới của các wheel group (vì không đổi rotation/x-z coupling qua rotation.x/z của cart — thực ra có: cart có `rotation.set(0.05,-0.16,-0.07)`, nghĩa là world-y của mỗi điểm phụ thuộc cả x,z local qua phép quay roll/pitch; dịch x KHÔNG đổi vì x chỉ là translation thêm vào position, không đổi rotation nên y-world của mỗi vertex không đổi khi chỉ tịnh tiến group — đúng). Vậy kế hoạch "sửa ground contact riêng qua local wheel offset" độc lập với việc dịch AABB là hợp lý, không xung đột.

**Giữ silhouette/tên object/collider:** code hiện tại cho thấy tất cả object names (`cart-*`, `map-note`) không đổi theo kế hoạch, collider tính bằng `Box3.setFromObject(cart)` sau `updateWorldMatrix(true,true)` — đúng thứ tự, sẽ tự cập nhật chính xác sau khi sửa local offset của bánh xe, không cần sửa thêm logic.

**Thiếu rõ:** chưa thấy số liệu cụ thể "đường rộng ≥ 0.9m" và "reach 2.45m" được verify bằng công thức nào (chỉ nêu ngưỡng) — cần Owner03 tự tính sau khi chọn x cuối cùng, không chỉ ước lượng.

**Kết luận PRE-REVIEW B2: PASS có điều kiện** — được phép triển khai, nhưng trước khi báo hoàn tất bắt buộc tính số thật cho: (1) khoảng cách note↔điểm dừng player sau dịch (≤2.2m), (2) bề rộng lối đi thực tế sau dịch (≥0.9m), (3) reach player→cổng (≤2.45m). Nếu x=-1.60 làm vi phạm (1), giảm độ dịch về gần -1.47–-1.50 thay vì -1.60. Không cần hỏi lại người dùng, đây là quyết định triển khai thông thường trong ràng buộc đã rõ.
