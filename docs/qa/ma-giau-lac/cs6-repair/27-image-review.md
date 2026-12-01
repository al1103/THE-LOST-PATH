# QA05 — tự review ảnh gameplay thực run 27

- Thời điểm lập: 2026-12-01T15:31:12.935392+00:00.
- Nguồn: worktree `C:/Users/phamt/.codex/worktrees/b306/game`, freeze6 `28-freeze6-before-manifest.json` SHA256 `0043f0dbd1dd5222b52b9a570459790a6749b86c2dffe1d4cf940f4d680c95cb`; 71 reference, 49 source; mismatch trước/sau và đọc lại: `[]`.
- Đã mở và xem nguyên ảnh bằng `view_image`: `27-cs6-current-a.png`, `27-cs6-a-off.png`, `27-cs6-current-b.png`, `27-cs6-current-c.png` (1280×800). Mở thêm A23 chỉ để đối chiếu, không ghi đè/chỉnh ảnh. Không gửi ảnh cho Claude.
- Kết luận hình ảnh cho mục tiêu PRE27: **NEEDS_VISUAL_FIX / P1 A-readability còn mở**. Exit 0/1 passed xác nhận flow và guard, không thay nghiệm thu hình ảnh.

## A — cận cơ cấu cầu, F-on

`27-cs6-current-a.png`, SHA256 `74671b51df4a739d8cadd64153879d94a670cc51dd6370c605f68d3eb14f74f4`, native frame 7692→7700.

Cầu ván dựng và trụ/cần phía trước nằm trong khung; các mặt nhỏ ở grip/tay nắm và phần ván phía dưới có ánh nâu tách hơn ảnh A23. Tuy nhiên pawl vẫn là chi tiết rất tối, hòa vào cơ cấu/cầu phía sau; người xem chưa đọc chắc được chính lẫy chốt ở cận A. Grip có cải thiện không đủ để ký mục tiêu đọc đồng thời grip/pawl. Ghi **P1 QA27-A-01**; không tuyên bố cầu đã hạ hoặc trạng thái bridge đúng từ ảnh này.

Tham chiếu vị trí để nhận diện trên ảnh, từ tọa độ tĩnh hiện hữu và camera A2: grip x≈673/y≈409; pawl x≈594/y≈463. Đây chỉ là phép chiếu toán học chỉ đọc để định vị chi tiết khi xem ảnh, không phải phép đo khả năng đọc/GPU lighting và không thay kết luận trực quan.

## A-off — replay thật của CS6 đã kiếm, đèn pin tắt

`27-cs6-a-off.png`, SHA256 `707f8bc13276564b5efe6b3cd8d52f84e23b1501b7f2693499e42558baf3b7bb`, native frame 8337→8340.

Camera position/quaternion/FOV/aspect bằng A-on; replay thật đang phase `paused`, sau 3 native frames và 40.7 ms ở A2. Torch visible/effectiveVisible đều false, intensity 0. Cùng lamp UUID `dc6d79a2-3bc3-4090-8a28-335f7dab1572`, pose [-13.42,1.715,-16.3], distance 6, decay 2, màu 0xffa24e; intensity trước/sau 9.2485066/9.0770011 trong [8.33,9.67]. UI replay/phase paused khác presentation đầu theo flow đã duyệt; không gọi hai ảnh đồng nhất từng pixel.

Cụm bridge/lever vẫn có vài mảng nâu khi F-off, nên ảnh không phụ thuộc hoàn toàn vào chùm đèn pin. Nhưng pawl tiếp tục chìm vào mảng tối và grip chưa giúp đọc hành động chốt một cách rõ ràng. **Không đạt A-readability**. Không tự tăng đèn, đổi pose, đổi vật liệu hay rerun.

## B — khung cửa và vết nước

`27-cs6-current-b.png`, SHA256 `afdabc462546e72b3e996d8ba2dc89d65bb91d0dcc0b1f1b558e8a22c38e6e2b`, native frame 7886→7894.

Vết nước/vôi bong và hình khối khung cửa nhìn được; trụ/jamb tiền cảnh vẫn che một phần khu vực cần đọc. Đây là quan sát tồn tại của B, ngoài mục tiêu sửa A bằng một đèn hiện có. Không nâng thành B PASS.

## C — đèn cuối bến và hướng đi

`27-cs6-current-c.png`, SHA256 `6df425b8068604f68295b789b1e3b9d3a3cf7112049b76fb762b6fd203e0c37d`, native frame 8158→8166, moving-line t=0.3178414032, fit error≈9.37e-16.

Đèn dầu gần rõ và sáng, còn cột tiền cảnh lớn cắt giữa khung, che lối/phần dẫn sang miếu. **C/post/path/fallback/state vẫn mở**, không được giải quyết hoặc ký bằng lần tuning này.

## Ánh sáng, chạm vật thể và phong cách

Các ảnh giữ viền mực đen dày, cel từng mảng phẳng, sắc nâu/sepia→gần đen, tương phản mạnh; mảng tối bên trái/nền vẫn gần đen. Chưa thấy mảng ngoài ý đồ bừng sáng rõ hoặc dấu xuyên tường/sàn có thể xác định chắc trong các góc này. Điều đó không chứng minh toàn bán kính 6m không có leak. Tường/cột/lồng đèn có vùng sáng cục bộ; ảnh hữu hạn không xác minh được đường truyền sáng qua toàn bộ hình học. Không thấy lỗi chạm/chồng lấn mới đủ rõ để quy riêng cho 2 tham số đèn; các vật/cột che B/C đã được ghi riêng.

Không dùng tỉ số intensity 9/420 hoặc unit reach để chứng minh GPU light/shadow hay vai trò đèn pin. Không kết luận toàn cảnh/toàn CS6/Gate.

## Điều kiện đóng QA27-A-01

Ở cùng A2 với pipeline gameplay thật, grip và pawl phải tách hình khỏi nền và đọc được mối liên hệ với cầu, khi F-on lẫn F-off, đồng thời giữ chiaroscuro/cel/ink/sepia. Mọi thay đổi ngoài 2 tham số đã duyệt cần đúng owner và PRE riêng; sau đó mới có bằng chứng ảnh mới được điều phối. QA05 dừng ghi sau báo cáo này, không tự chạy thêm.
