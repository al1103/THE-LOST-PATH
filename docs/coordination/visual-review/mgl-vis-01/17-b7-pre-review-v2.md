# B7 clarifiedV2 PRE

Exit0, text-only độc lập, không ký ảnh/Gate.

**Kết luận: PASS** cho bản clarified V2, với vài lưu ý không chặn cần Agent 03 tự kiểm khi triển khai.

**Điểm đã giải quyết rõ:**
- Toán flame: `flameBaseY = .95+.22+.14 = 1.31` (đáy cố định đúng top nến cũ), `position.y = 1.31+.09/2 = 1.355`, đỉnh 1.40 — khớp.
- Vật liệu mới tách biệt khỏi `lanternFlameMat` (1.55), không mutate — đúng yêu cầu không ảnh hưởng đèn lồng dầu khác dùng chung material trước đó.
- Thuật toán kiểm tra triangle-vs-OBB bằng `Box3.intersectsTriangle` sau khi transform sang frame của từng mesh tường/mái/rui — hợp lệ, độc lập WebGL, có thể chuyển thẳng thành Vitest.
- 3 vị trí mới cho chuối/rơm/cây đã test rời rạc với nhau, với nhà, với hàng xóm/route — khoảng hở nhà tối thiểu .3837m > .25m ngưỡng.
- Phạm vi ghi đúng lease (`world/index.ts` + `world.test.ts`), không đụng shader/ambient/flashlight toàn cục.

**Lưu ý không chặn PASS nhưng Agent 03 cần tự kiểm khi code thật và chụp ảnh:**
1. Giảm `range` đèn 4.2→2.8 trong khi tăng `base` 3.6→8.5 (gấp ~2.36 lần) có thể gây cháy sáng cục bộ mạnh dưới cel-shading lượng tử hoá — đây là rủi ro thị giác, phải tự xem ảnh chụp thật on/off để cân chỉnh nếu quá chói, không coi số liệu là đủ.
2. Khi sửa code thật, biến `candleFlameHeight` (hiện `0.06` ở dòng 797) và `ConeGeometry(0.022, 0.06, 5)` ở dòng 804 phải đổi đồng bộ sang bán kính .034 và cao .09 — tránh lệch giữa biến định vị và geometry thực.
3. Vật liệu mới phải tạo qua helper `matte(...)` để tự động vào tập `materials` cho `dispose()` dọn sạch — xác nhận bằng test disposal cụ thể (đếm size trước/sau `dispose()`), không chỉ suy luận.
4. Đèn flame bán kính .034 lớn hơn bán kính nến (.018–.022) — là lựa chọn nghệ thuật có chủ đích theo thông số đã chốt, chấp nhận được nhưng cần xem ảnh thật để đảm bảo không trông "phình" bất thường.
5. Test hình học phải assert đúng bộ số liệu đã nêu (0 triangle hit, 0 overlap AABB, route clearance như probe) chứ không chỉ chạy script rồi log — đưa thành `expect(...)` cụ thể trong `world.test.ts`.

Không có mơ hồ nào còn sót ảnh hưởng tới hợp đồng/collider/occluder/save/disposal. Có thể triển khai.
