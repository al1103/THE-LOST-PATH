Tôi sẽ rà soát đề xuất chuẩn bị cửa (door-preparation) này so với source hiện tại, không dùng tool nào (đây là review kỹ thuật thuần đọc text).

## Điểm mơ hồ / rủi ro chính

**1. Mâu thuẫn required vs optional cho `canPrepareRunPose`/`prepareRunPose` trên `DoorRuntime` (nghiêm trọng nhất)**
Đề xuất nói "Required internal methods buộc wrapper cập nhật đầy đủ" nhưng đồng thời khẳng định "không phải sửa core tests để nới semantics" và liệt kê `core/door-input.test.ts:16,121` là consumer của `DoorRuntime`. Nếu hai method mới là **bắt buộc** trên interface `DoorRuntime` (xuất từ `world/doors.ts`), thì bất kỳ object literal nào dựng thủ công khớp kiểu `DoorRuntime` trong `core/door-input.test.ts` sẽ không còn typecheck nếu thiếu hai method đó — buộc phải sửa một file ngoài phạm vi D03 đã cam kết ("Bốn world files ở trên là toàn bộ D03 write set"). Đây là mâu thuẫn trực tiếp với chính lời hứa phạm vi ghi của đề xuất, và tôi không có nội dung thật của `core/door-input.test.ts` để xác nhận mức độ ảnh hưởng — cần làm rõ trước khi triển khai: hoặc (a) làm hai method này **optional** trên `DoorRuntime` (nhất quán với pattern optional của `GameWorld.prepareRunDoors`), hoặc (b) xác nhận rõ ràng cần sửa `core/door-input.test.ts` và xin lease tương ứng.

**2. Mô tả kỹ thuật không chính xác về `Box3`**
Mục 3.1 nói readiness cần "geometry/position/boundingBox đã có theo constructor" — nhưng `Box3.setFromObject` tự tính trực tiếp từ vertex đã transform qua `matrixWorld`, không phụ thuộc cache `geometry.boundingBox` (vốn null cho tới khi gọi `computeBoundingBox()` tường minh). Không phải lỗi chặn, nhưng dễ khiến người triển khai thêm một bước tối ưu hoá không cần thiết hoặc hiểu sai điều kiện readiness thật sự cần kiểm.

**3. Wrapper gate chưa có state `disposed` ở cấp wrapper trong source hiện tại**
Đúng như đề xuất tự nhận ("Thêm lifecycle flag wrapper nếu cần") — đây là thiếu sót cần cụ thể hoá (một `let` closure mới trong `world/index.ts`), không phải lỗi logic nhưng nên ghi rõ trong task handoff thay vì để "nếu cần".

## Đối chiếu công bằng/collision với source hiện có

- Công thức endpoint signed-zero trong bảng mục 3.3 (`gate-left +0/+π2`, `gate-right -0/-π2`, `house-front -0/-π2`) khớp chính xác với công thức hiện có trong `doors.ts`: `degToRad(degrees * spec.swingDirection)` — vì `0 * -1 === -0` trong JS, nên không có thay đổi semantics nào so với `update()` hiện tại. Đây là điểm tốt, không phải regression.
- `prepareRunPose` tái dùng đúng chuỗi refresh hiện có (`updateWorldMatrix(true,true)` rồi `collider.setFromObject(panel)`) giống hệt `refreshCollider()` trong `doors.ts` hiện tại — không có rủi ro lệch collider/occluder.
- Không phát hiện chồng lấn AABB mới hay thay đổi hình học — đề xuất chỉ chạm góc xoay + collider refresh của 3 leaf vật lý đã tồn tại, không thêm mesh/geometry.
- Điểm bất đối xứng đáng chú ý (không chặn): §4.2 bước 3 yêu cầu mutate `target.actions[0]` **in-place**, trong khi `update()` hiện tại trong `world/index.ts` luôn **thay thế toàn bộ mảng** (`target.actions = context... ? ['close'] : ['open']`). Hai đường API có chính sách identity khác nhau cho cùng field — chấp nhận được vì là hai hàm riêng biệt với invariant riêng, nhưng nên ghi chú rõ để tránh hiểu lầm rằng ref-stability của `actions` được đảm bảo xuyên suốt gameplay (nó chỉ đúng giữa các lần gọi `prepareRunDoors` liên tiếp, không đúng sau khi `update()` chạy lại).

## Tiêu chí test còn thiếu

- Không có test case tách riêng "wrapper-level dispose vs single-leaf dispose" cho gate (ví dụ: dispose riêng `rightLeaf` rồi gọi `canPrepareRunPose` kỳ vọng false) — mục 4 trong ma trận doors.test.ts gộp chung "disposed hoặc detach/hỏng membership", nên cụ thể hoá thành case riêng cho gate hai cánh.
- Thiếu test xác nhận rằng khi `DoorRuntime` thêm hai method mới, toàn bộ project (bao gồm `core/door-input.test.ts`) vẫn typecheck — đây chính là cách duy nhất để xác nhận/loại bỏ rủi ro ở mục mơ hồ #1 trước khi coi D03 "closed write-set".

## Kết luận

**A (contracts.ts, `prepareRunDoors?`) — PASS.** Bổ sung optional, không đụng field cũ, không phá consumer nào đã biết; rủi ro duy nhất (namespace `src/contracts` legacy) đã được đề xuất tự loại trừ hợp lý bằng phân biệt đường import.

**D (4 file world) — BLOCKED.** Thiết kế hai-pha, signed-zero, collider/occluder reuse, chính sách false-vs-throw đều nhất quán với source hiện có và không gây regression công bằng/va chạm. Nhưng mâu thuẫn required/optional cho `DoorRuntime` ở mục #1 trực tiếp đe doạ lời hứa "chỉ 4 file, không đụng core" — đây là một giả định nền tảng của toàn kế hoạch phạm vi ghi, cần được làm rõ (chọn optional, hoặc xin mở thêm lease `core/door-input.test.ts`) trước khi cho triển khai.

**OVERALL: BLOCKED** — chỉ cần một điều chỉnh nhỏ (làm rõ optional/required cho hai method nội bộ mới, kèm xác nhận ảnh hưởng thật tới `core/door-input.test.ts`) là có thể gửi lại để duyệt PASS.
