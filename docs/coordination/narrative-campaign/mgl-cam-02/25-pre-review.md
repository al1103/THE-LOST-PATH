BLOCKED

Các điểm mơ hồ/rủi ro/tiêu chí còn thiếu cho đúng phần CAM02-CS6-C-PREP-01 (PRE25 đo RAM ứng viên C):

1. **Công thức eyeY chưa rõ:** liệt kê 3 giá trị cố định `eyeY[1.55,1.70,1.85]` nhưng đồng thời yêu cầu "eyeheight so ground tại cameraXZ trong 1.4–1.9m". Không rõ 3 giá trị này là `worldY` tuyệt đối hay offset cộng vào groundY(cameraXZ) rồi mới kiểm band 1.4–1.9m. Nếu địa hình quanh bến lệch cao độ, cùng một worldY cố định có thể rơi ngoài band ở điểm camera này nhưng trong band ở điểm khác — cần chốt công thức tính eyeY trước khi chạy, không để 07 tự suy diễn khi đo.

2. **Điểm tham chiếu cho "path projected extent ≥96px×24px" chưa chỉ rõ:** bộ lọc màn hình yêu cầu extent tối thiểu nhưng không nói rõ bbox này tính từ 4 góc rect LEVEL_LINKS gốc hay từ 9 điểm surface của đúng patch đang đo (3 patch có x-range khác nhau, nên bbox sẽ khác nhau tùy lựa chọn). Thiếu chốt này sẽ khiến bộ lọc áp dụng không nhất quán giữa 3 patch.

3. **Ngưỡng "cao độ khác gây cản không đi" chưa định lượng:** tiêu chí loại điểm (ngoài water/non-ground) dựa trên "cao độ khác gây cản" nhưng không có số (chênh lệch Y tối đa giữa 2 điểm liền kề, hoặc góc dốc tối đa) để phân biệt khách quan giữa "mấp mô đi được" và "cản không đi". Nếu để 07 tự phán đoán, hai lần đo có thể cho kết quả unqualified/qualified khác nhau cho cùng địa hình.

4. **Danh sách mesh forbidden (back-room05 + level07 tablet/name/glyph/altar-name) chưa được liệt kê tên cụ thể**, chỉ nói "07 xác định từ source". Cần 07 chốt rõ full list tên object trước khi chạy 9-sample check, nếu không nguy cơ bỏ sót một mesh ẩn tương đương sẽ không được kiểm tra nhưng báo cáo vẫn ghi "no reveal" gây hiểu nhầm là đã kiểm đủ.

Phần còn lại của spec (scope read-only, 225 fixed-view budget, sphere/near-plane/ray/NDC filters, patch 9-point+4-corner method, output tối đa 3 pose hoặc NONE, cấm claim visual/Gate) đã đủ rõ và nhất quán với các giới hạn đã khóa trước đó.

Sửa 4 điểm trên và gửi lại bản đã chốt số/định nghĩa trước khi 07 triển khai đo.