PASS

Kiểm tra 4 điểm từng BLOCKED ở PRE25b v1, nay đã được định nghĩa cụ thể trong block "Định nghĩa v2 khóa trước đo":

1. **worldY**: Đã định nghĩa rõ là eyeY tuyệt đối (1.55/1.70/1.85), không cộng groundY; groundY lấy riêng từ vertical ray tại cameraXZ theo đúng nguyên tắc actualsurface. Công thức eyeheight = worldY − groundY ∈ [1.4,1.9] nhất quán với ràng buộc gốc, không mâu thuẫn với "KHÔNGcộnggroundY" ở mục 225fixedview. Đủ rõ để thực thi.

2. **extentpoints**: 9 điểm = lưới 3×3 đều theo min/mid/max của X và Z (mid tính từ trung điểm rect patch, suy ra được), 4 corners là tập con của 9 điểm đó — không phải điểm mới. Không còn mơ hồ về cách sinh điểm.

3. **continuity**: Đã khóa bằng danh sách literal tên mesh hợp lệ cho first-hit (7 tên cụ thể: village-ground, pond-earth-bank, level06-ben-ao-ground-pad, level06-east-bank-ledge, level06-ben-ao-ground-apron, level07-mieu-ground-pad, level07-mieu-ground-apron), cộng ngưỡng maxY−minY≤.12m và 12 cặp neighbor (6 ngang+6 dọc, khớp đúng với lưới 3×3) |dy|≤.12m. Toán khớp: 3 hàng×2 cặp + 3 cột×2 cặp = 12. Rõ ràng, có đường thoát hợp lệ (patch unqualified) nếu không đạt, không cho phép tự sửa.

4. **fullforbiddenlist**: Liệt kê đủ 73 tên literal (đếm lại: 40 mục nhóm back-room/pond-house-letter + 33 mục tablet trái/giữa/phải × 11 = 33) khớp đúng con số công bố "40mesh... và 33namedtablet". Có cơ chế xử lý nếu inventory thực tế lệch danh sách (dừng báo cáo, không tự thêm/bớt) — phù hợp với vai trò đo chỉ-đọc.

Phép đo giữ đúng phạm vi read-only (chỉ ghi report lease 07), không đụng runtime/test/camera/geometry/light/actor, các ràng buộc source-freeze và số liệu count (225 fixedview = 3×5×5×3) khớp toán học. Không phát hiện khoảng trống chặn mới ngoài 4 điểm đã được giải quyết trong bản v2 này.