# 00 mở và review bảy ảnh nhà — Freeze12

UTC ghi nhận: 2026-12-02T07:40:36.153735+00:00

00 đã mở trực tiếp đủ bảy PNG gốc bằng image viewer trước khi ghi nhận xét, không chỉ đọc05/metadata, không chỉnh ảnh hoặc gửi Claude. Bind đúng Freeze12 manifestSHA `2bd5cf4734cf05730ac7f9736f322dcd7e5b6a1914fa3669520c6780e396d85b`; guard54metadata/inventory41 sau xem nguyên. Không gán ảnh này sang mã nguồn tương lai.

## B1-parallax-lane.png — UNVERIFIED

- Ảnh gốc: `/tmp/mgl-house-native-route01/capture/images/B1-parallax-lane.png`
- SHA256: `e55506ff99d5d9c17ecc0c479bd597e03fe38bef46f39ffda19d811d4c546e35`
- Quan sát00: Cột và vách nhà rất gần chiếm gần toàn khung, mái cũng crop; không thấy đủ cây/chuối/ụ rơm với mái/vách. Không dùng ảnh này để làm vế parallax đã đạt.

## B2-parallax-yard.png — UNVERIFIED

- Ảnh gốc: `/tmp/mgl-house-native-route01/capture/images/B2-parallax-yard.png`
- SHA256: `8fac97a3379bcd74e25a41d803d3be75d288606d1e89289a57a4f21e9fb9ec91`
- Quan sát00: Thấy mép nhà bên trái, ụ rơm hình nón bên phải và tán/lá phía sau. Vùng ụ rơm có khoảng tách nhìn được với mép nhà; đầu tán/lá gần mép mái còn khó phân xử, một phần bị ụ rơm che. B1 không đủ cùngjunction nên chưa có cặp parallax để đóng phản hồi. Không xác nhận penetration mới từ silhouette một ảnh.

## H4L-base-jar.png — PASS_OBSERVED_VIEW

- Ảnh gốc: `/tmp/mgl-house-native-route01/capture/images/H4L-base-jar.png`
- SHA256: `fbb5d65ab7bb8ed8863cd35fa589eb9531b5658ed3227ba1c1d168c7c7abf6b2`
- Quan sát00: Thấy chân đế cột loe, chum và bề mặt hiên; các vùng tiếp xúc đang thấy tựa lên hiên, không có khoảng nổi hiển nhiên. Chỉ vùng ảnh, không bảo đảm mặt bị che hoặc toàn bộ đồ nội thất.

## H4R-base-cot.png — PASS_OBSERVED_VIEW

- Ảnh gốc: `/tmp/mgl-house-native-route01/capture/images/H4R-base-cot.png`
- SHA256: `b0aa5ab79a93a2db89bd0d3f967b98e3d26987fed9928de58215833a4c1cde0f`
- Quan sát00: Thấy đế cột, hiên và chõng bên phải; chân chõng đang thấy có điểm tựa trên hiên, không thấy floating/xuyên rõ. Mặt khuất và toàn bộ kết cấu không được tự gán đã kiểm.

## E0-door-open-before-entry.png — PASS_OBSERVED_VIEW

- Ảnh gốc: `/tmp/mgl-house-native-route01/capture/images/E0-door-open-before-entry.png`
- SHA256: `7304dc91240d556be76de63a0d483c6ab75469c8045c7356921f08b706fac96d`
- Quan sát00: Từ trước cửa đã mở thấy khung cửa, không gian mái trong, altar và vách sau. Đây là mốc ngoài cửa; không dùng chính ảnh này để khẳng định đã đi vào trong.

## I0-interior-f-off.png — UNVERIFIED

- Ảnh gốc: `/tmp/mgl-house-native-route01/capture/images/I0-interior-f-off.png`
- SHA256: `a5714f1b882774be99980b49069260938f7755e42cada5d75c60632957463904`
- Quan sát00: Căn phòng bao quanh và góc nhìn lệch trục cửa hỗ trợ ENTRY_OBSERVED sau native walk. Thấy tường, bàn thờ và sàn foreground; dải sàn dưới altar đen, vùng sàn phải cũng gần đen. Phản hồi readability toàn phần chưa đóng; không gọi đây màn hình đen P0.

## I1-interior-f-on.png — UNVERIFIED

- Ảnh gốc: `/tmp/mgl-house-native-route01/capture/images/I1-interior-f-on.png`
- SHA256: `5bea6657b451ff2d3fc2ce613813997c0ca5760e806db79e71c863e402fa939a`
- Quan sát00: Cùng commanded location/heading: thêm hotspot trên vách phải/bên altar, các mảng bậc sáng và outline vẫn rõ. Sàn dưới altar/phải vẫn tối, trong khi beam hiện chủ yếu trên vách, nên cần ảnh aim xuống sàn trước khi quy lỗi material/shadow/post hoặc đổi ánh sáng. Không tuyên bố đã sửa tối hoặc chỉ quy mọi khác biệt cho F vì còn flicker/easing.

## Chuyển bước

Native entry được hỗ trợ bằng I0/I1, không suy đo pose từ thời gian giữ phím hoặc saveopen. H4 trong vùng đang thấy không có floating rõ. H1/H2 parallax/junction vẫn UNVERIFIED; readability toàn nội thất vẫn OPEN do dải sàn tối chưa được chiếu kiểm trực tiếp. Cần hai góc ngoài có cùngjunction đủ rõ và một cặp F-off/F-on hướng xuống sàn trong phòng. Không tự tăngambient/exposure/đổi shader, xóa cây hoặc dịch ụ rơm khi chưa định vị lỗi; giao đúng03/04/02 sau bằng chứng.

Chưa có P0/P1 mới được xác nhận từ các vùng đã quan sát; không có nghĩa không còn lỗi. KnownP1 torch/contact, Gate2/3/4 và toàn cảnh vẫn OPEN. Thiếu baseline ảnh tương ứng để quy regression: REGRESSION_UNDETERMINED. Native10/capture success không thay đánh giá ảnh hoặc closingfeedback.05 hoàn tất report/copy/guard rồi formalSTOP; phần chụp bổ sung cần exactmethodPRE riêng.
