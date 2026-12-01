# QA05 tự review ảnh run30 — PRE30b / Freeze7

**NEEDS_VISUAL_FIX — P1 QA27-A-01 vẫn OPEN.** Đã mở và xem đủ bốn PNG gốc ở kích thước native 1280×800 sau run30 duy nhất. Không gửi ảnh cho Claude.

## Nguồn ảnh và hành vi

Freeze7 SHA256 `4f292af01df54483030f07848acf5071098b3edbb11f5b258586bef01162576a`; SELF `f5a30f3b4228d9d5823ed0c87965180063de3a53802227a75d2ee2dd69de2c42`. Actual earned route chạy Chrome localhost5197, 1worker/retries0/cap1; raw Exit0, route PASS, 253425ms, runtimeFaults[]. ABC là phim CS6 kiếm qua hành trình thật, A-off là replay từ Pause bằng UI sau khi tắt F thật. Cả bốn hash ảnh khớp captures.json; guards trước/sau/fresh71refs49sources không lệch.

## Nhận xét từng ảnh

- **A — 30-cs6-current-a.png, frames7361–7369, F-on:** grip có các mặt sepia nhạt và đường viền đen tách rõ khỏi nền. Pawl có mặt sáng nhỏ nhưng vẫn là một vệt/thanh mảnh lẫn giữa các thanh tối của cụm; tôi chưa đọc nó thành một chi tiết khóa riêng liên hệ rõ với ratchet/cầu nếu không biết trước vị trí. Cơ cấu cầu tổng thể có trong khung, nhưng điều kiện cả grip và pawl cùng đọc được chưa đạt.
- **A-off — 30-cs6-a-off.png, frames7981–7984:** cùng A2, torch visible/effectiveVisible false/intensity0. Grip còn tách; pawl vẫn chỉ đọc như vệt nhỏ trong mảng tối. Không đủ cơ sở đóng P1 từ việc albedo đã sáng hơn.
- **B — 30-cs6-current-b.png, frames7555–7563:** thấy mảng dấu nước trên vách, jamb/cột lớn ở giữa vẫn che phần cảnh/cửa. B partial vẫn mở; vật liệu contact không giải quyết framing này.
- **C — 30-cs6-current-c.png, frames7808–7816:** đèn dầu lớn và cột foreground chiếm trung tâm/phải; cơ cấu cầu ở trái, phần lối/miếu phía sau bị che. C post/path vẫn mở. Không nâng kết quả của C từ test line-fit.

## Phong cách và giới hạn

Hai chi tiết tiếp xúc còn ngả sepia, không thấy trắng phát quang hay màu marker vàng. Các mảng tối lớn, cel phẳng, viền mực và tương phản sáng/tối còn hiện diện trong bốn góc này. Không thấy lỗi tiếp xúc mới rõ ràng ở phạm vi ảnh, nhưng đây không phải kiểm toán hình học hay xác nhận không có leak toàn cảnh.

Tiêu chí sửa còn lại: pawl phải tách silhouette và đọc thành chi tiết riêng trong cùng cơ cấu cầu ở A2 cả F-on/F-off tại native resolution, không chỉ có một mặt sáng tìm được khi đã biết tọa độ. Chỉ ghi NEEDS_VISUAL_FIX; không chỉnh hex/light/geometry/post hoặc chụp lại trong PRE30b. Việc điều tra tiếp cần PRE và đúng chủ sở hữu. Không ký whole-CS6, fallback/state/replayculling/weakbeam hay Gate.
