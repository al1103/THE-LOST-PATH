# Post code04A/04B/02R

## Kết luận tổng hợp

**POST_CODE_MGL_VIS_04A: PASS**
**POST_CODE_MGL_VIS_04B: PASS**
**POST_CODE_MGL_VIS_02R: PASS**

---

### 04A — `contactPose` / binary search / hull clearance

Invariant `low = blocked / high = safe` được giữ đúng:
- `candidate = find(item => !blocked(1, item))` xác lập `amount=1` **đã kiểm chứng an toàn** cho candidate đó trước khi vào vòng lặp.
- Trong vòng `for` 8 bước: nhánh `blocked(mid)` true → `low=mid` (vẫn chặn); nhánh false → `high=mid` (đã xác minh an toàn). Vì `high` chỉ được gán ở nhánh else, `high` luôn là điểm đã `blocked()==false` tại thời điểm gán — không có đường nào khiến `high` mang giá trị chưa kiểm chứng.
- Dòng cuối `if (blocked(high, candidate)) place(1, candidate);` — lệnh gọi `blocked(high,...)` đã tự gọi `place(high,...)` bên trong trước khi trả về, nên rig **luôn** được đặt ở `high` trước; chỉ khi test lại tại `high` vẫn ra blocked (trường hợp đường nội suy không đơn điệu — vị trí/rotation lerp có thể cắt qua chướng ngại khác không tuyến tính) thì mới ép về `amount=1` (điểm đã chứng minh an toàn tuyệt đối qua `find`). Đây là lưới an toàn hợp lý, không phải lỗi — kết quả cuối luôn là một trong hai điểm **đã được xác minh explicit bằng raycast thật**, không có nhánh nào gán pose chưa kiểm chứng.
- Nhánh không tìm được `candidate` nào an toàn ở `amount=1`: phục hồi `basePosition/baseRotation` (pose gốc đang animate). Đây **không tự nhận là "safe"** — chỉ là fallback giữ nguyên trạng thái trước đó, đúng như mô tả giới hạn của bạn. Trong miền player hợp lệ (clearance ≥0.23m, 4 tường bao, góc nghiêng, corner hai tường — đều có test cụ thể và PASS), nhánh "không có candidate an toàn" không bao giờ được kích hoạt theo bộ test hiện tại; nó chỉ là lưới dự phòng cho trạng thái camera lọt vào solid (ngoài miền hợp lệ), đúng như bạn mô tả — **không phải blocker** cho miền player hợp lệ đã kiểm.
- `group.scale` không bị `contactPose`/`place` đụng tới (`scale.toArray()===[1,1,1]` được test xác nhận) — không có gian lận scale xuống để né va chạm.
- Không có allocation trong vòng lặp nóng (`probe`, `cameraOrigin`, `raycaster`, `hits` đều tái sử dụng biến ngoài); `dispose()` vẫn gom đủ geometries/materials/textures qua `Set`.

Ghi chú không chặn (nên theo dõi, không phải bug của diff này): hull `clearances` được dựng **một lần** tại thời điểm tạo rig, từ vertex ở tư thế nghỉ ban đầu. Khi `thumb.rotation.x` hoặc `powerSwitch.position.y` animate lúc bấm nút (biên độ rất nhỏ, ≤0.04 rad / ≤0.0018m, cửa sổ 0.22s), hull tĩnh không phản ánh đúng 100% hình bao tại khung hình đó. Biên độ nhỏ nên rủi ro va chạm thực tế thấp, nhưng nếu muốn tuyệt đối chặt cần cập nhật hull theo tư thế động — không bắt buộc sửa ngay.

### 04B — cache chữ ký prompt UI

Chỉ rebuild `actionContainer` khi `JSON.stringify([target,label,actions])` đổi giá trị (so sánh theo nội dung, không theo tham chiếu mảng) — giữ đúng node/focus khi state cập nhật liên tục nhưng prompt không đổi. `target-label` vẫn update text độc lập (nhẹ, không ảnh hưởng focus). Không phát hiện lỗi logic.

### 02R — Retry ở dead|paused

Thay điều kiện từ chỉ `dead` sang `dead || paused`, khớp đúng yêu cầu. Test mới (`it.each`) xác nhận: `retryFromCheckpoint` là hàm thuần (không mutate `state` gốc — `state.doors[...]` vẫn `true` sau khi gọi, object trả về mới là bản reset), checkpoint/clues/playTime được giữ, doors/ghost reset đúng, và `state.phase` gốc không bị đổi ngầm trước khi `begin()` gán state mới. Không có lỗi.
