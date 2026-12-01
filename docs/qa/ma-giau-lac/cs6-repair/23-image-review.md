# QA05 — Tự xem ảnh gameplay CS6 pha23 / Freeze5

Đã mở và xem đủ ba PNG bên dưới, chụp từ actual earned-route run duy nhất. Không gửi ảnh Claude, không chỉnh ảnh hoặc dùng custom renderer/preview world. Ảnh 1280×800 (16:10), có letterbox/UI thật. Mỗi khoảng chụp trước/sau đều movie=true, phase=playing, camera phim khác player, torchOn=true; native frames và camera pose có ở `23-captures.json`.

| Cận | PNG | Native frame trước→sau | SHA256 |
| --- | --- | --- | --- |
| A | `23-cs6-current-a.png` | 7878 → 7886 | `32728f8d9e0d95ab1b0b7d6c8d38ae508095476821d45467e7cc8be99ba13026` |
| B | `23-cs6-current-b.png` | 8060 → 8068 | `3c24ba3132a3a9bec8d3aa4bee06dcb77a15c9b790c7fc9d1e623edfb50e312c` |
| C | `23-cs6-current-c.png` | 8329 → 8337 | `53d95a68ebf8d62985971340ed97fdee0facbd944b44b13783ba4fe2246d582d` |

- **A — cải thiện bố cục nhưng ảnh này chưa đạt độ đọc chốt:** lá cầu dựng hiện trọn vẹn và cụm cần gạt ở tiền cảnh trong khung; không còn cận chủ yếu nhìn chân trụ/vòng dây như ảnh19. Tuy vậy grip/pawl tối sát đen và hoà vào các thanh gỗ, nên ảnh này chưa đủ để nhận biết rõ cơ cấu chốt theo tiêu chí thị giác. Đây là giới hạn readability/ánh sáng thật, không phải chứng minh geometry ngoài frustum. Cầu vẫn đang dựng trong trạng thái thật; không lấy lời phụ đề “đã gỡ/bỏ ngỏ” để xác nhận bridge state.
- **B — có vệt nước và cửa, chưa full-clear:** facade rộng hơn rõ so19; vệt nước ngang trên tường và vùng cửa gian ngoài cùng hiện trong khung. Cột tiền cảnh chiếm dải giữa, các mép khung/cửa còn bị che một phần và vùng cửa tối. Phù hợp giới hạn partial-jamb đã ghi; không gọi toàn bộ frame clear. Không thấy mảnh giấy sáng như nghi vấn ảnh19 ở PNG B này, nhưng một ảnh không chứng minh mọi pixel hoặc toàn track đều không lộ giấy/gian trong.
- **C — vẫn open:** đèn dầu rõ ở giữa, nhưng trụ lớn giữa/phải che hướng nhìn và lối sang miếu chưa đọc rõ. C không được sửa trong pha này; không dùng việc test đã chụp được C để nghiệm thu bố cục C.

Có viền mực đen toàn cảnh, mảng cel-shading rời, tương phản sáng/tối mạnh và palette sepia→gần đen. Chỉ ghi nhận trên ba ảnh hiện có, không thay nghiệm thu toàn track, low-light, fallback, replay culling xa, bridge/door-state hoặc Gate. Camera test PASS là bằng chứng kỹ thuật/earned route; visual vẫn cần root đối chiếu các hạn chế nêu trên.
