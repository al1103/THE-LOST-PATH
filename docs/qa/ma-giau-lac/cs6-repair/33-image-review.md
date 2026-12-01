# QA05 tự review ảnh run33 — PRE33 / Freeze8

**SCOPED VISUAL PASS — QA05 đóng P1 QA27-A-01 trong phạm vi readability A2 F-on/F-off.** Root tổng hợp nghiệm thu độc lập; kết luận này không đóng toàn CS6 hoặc Gate.

Đã mở và xem đủ bốn PNG gốc ở native 1280×800 sau run33 duy nhất. Không gửi ảnh cho Claude, không chỉnh ảnh. Freeze8 SHA256 `b0321c35588251341e88e68701462f48eb8729940f0c7fd969fc23c17da52572`; SELF `8afda9264d6a5f1b11cb902b9007b348b896ea76496ef84fdcd430cecaaf1931`.

## Từng ảnh và tiêu chí

- **A — 33-cs6-current-a.png, frames6412–6420, F-on:** grip nghiêng vẫn tách rõ bằng các mặt sepia sáng và viền đen. Pawl nay là một bản phẳng có mặt rộng và biên riêng, chạy ngang phía trên trụ cạnh tay đòn; nhìn được thành chi tiết riêng trong cùng cụm cầu thay vì vệt pin mảnh. Mặt lẫy không lấn át grip hoặc hình khối trụ/cầu.
- **A-off — 33-cs6-a-off.png, frames6830–6836:** cùng A2, torch visible/effectiveVisible false/intensity0, chụp replay đã kiếm sau 3 native frames/52.5ms. Mặt và biên lẫy vẫn đọc được trong ánh sáng môi trường; grip còn tách. Do đó tiêu chí hai chi tiết cùng đọc được đạt ở cả hai trạng thái F.
- **B — 33-cs6-current-b.png, frames6505–6512:** thấy dấu nước trên vách nhưng cột/jamb lớn vẫn che một phần cửa và bố cục. B partial vẫn OPEN, không thuộc sửa pawl.
- **C — 33-cs6-current-c.png, frames6681–6689:** đèn dầu và cột foreground vẫn chiếm phần trung tâm/phải, lối/miếu phía sau bị che. C post/path và clearpath vẫn OPEN. Không lấy line-fit đúng làm bằng chứng framing đạt.

## Quan hệ cơ cấu, phong cách và giới hạn

Grip, bản lẫy, trụ/tay đòn và cầu gập cùng hiện diện; vị trí bản lẫy so với tay đòn đọc được. Ratchet/khe tiếp xúc vẫn tối, nên ảnh không chứng minh chi tiết ăn khớp, chuyển động hay physics. Không thấy bản lẫy chạm vật lạ rõ ràng hoặc to quá khổ trong bốn góc; đây không thay kiểm toán hình học/AABB.

Không thấy trắng phát quang hoặc màu marker vàng. Sepia ở mặt sáng, viền đen, cel phẳng và mảng tối mạnh vẫn hiện diện. Nhận xét chỉ áp dụng bốn góc đã mở, không chứng nhận toàn cảnh hoặc không leak mọi vùng.

Hành vi test PASS/Exit0/309147ms/runtimeFaults[]; guard trước/sau/fresh71refs49sources và 118 artifact cũ giữ nguyên. B/C/fallback/state/replayculling/weakbeam/whole-CS6/Gate tiếp tục mở. Không GPU probe, chỉnh source/test/config, đổi size/color/light hay chạy lại.
