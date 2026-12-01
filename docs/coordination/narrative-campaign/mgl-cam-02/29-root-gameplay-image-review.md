# Root — tự review gameplay run 27

Root mở thật bốn ảnh A/B/C/A-off bằng view_image. Run27 hiện hữu Exit0,1passed,255842ms,runtimeFaults[]. Không chạy lại. QA guard71ref/49source/68artifact cũ không đổi.

NEEDS_VISUAL_FIX: tay nắm/cầu có mảng sáng hơn, nhưng pawl chưa tách khỏi cơ cấu/nền, đồng thuận P1 QA27-A-01. A-off đúng torch off và cùng A2. B còn trụ che một phần, C cột lớn che lối. Viền mực/cel/sepia–đen được giữ; không thấy leak xác định chắc trong bốn góc, không suy rộng toàn vùng.

Tiếp theo kiểm tra độ dày hình chiếu lẫy và lớp viền/vật liệu, không tăng sáng tùy ý. State cầu/cửa/fallback/replayculling/C/Gate vẫn mở.

- `27-cs6-current-a.png` SHA256 `74671b51df4a739d8cadd64153879d94a670cc51dd6370c605f68d3eb14f74f4`
- `27-cs6-current-b.png` SHA256 `afdabc462546e72b3e996d8ba2dc89d65bb91d0dcc0b1f1b558e8a22c38e6e2b`
- `27-cs6-current-c.png` SHA256 `6df425b8068604f68295b789b1e3b9d3a3cf7112049b76fb762b6fd203e0c37d`
- `27-cs6-a-off.png` SHA256 `707f8bc13276564b5efe6b3cd8d52f84e23b1501b7f2693499e42558baf3b7bb`
