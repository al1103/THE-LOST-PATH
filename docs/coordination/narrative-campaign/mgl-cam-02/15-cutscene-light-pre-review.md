## Nhận xét CAM02-LIGHT-01

**Đúng phạm vi:** Đề xuất chỉ chạm `flashlight/index.ts` + test, không đổi `contracts.ts`/`main.ts` (cả hai đã có sẵn trường `presentingCutscene` và lời gọi cần thiết) — khớp gốc rễ lỗi thật: `group.visible = ... && !context.presentingCutscene` kéo theo `enabled = group.visible && torch.on && charge>0`, tắt cả `light`/`beam` khi presenting — đúng là bug audit07 đã nêu, không phải FramingCS6.

**Điểm hợp lý về kỹ thuật:**
- Gỡ `!context.presentingCutscene` khỏi `group.visible` là đủ để `enabled`, `light.intensity`, `beam.visible` theo đúng `torch.on/charge` thật trong cutscene, vì `phase` không đổi khi presenting (main.ts giữ `state.phase`, chỉ set `activeCutscene`).
- Vì `opaqueVisible()`/occluder-raycast đã loại trừ toàn bộ object `belongsToRig(group)`, việc ẩn `material.visible` của tay/vỏ không ảnh hưởng `contactPose`/`clipBeam`.
- Dùng `material.visible` (không phải `mesh.visible`) tận dụng được việc nhiều mesh dùng chung material (`skin`, `nail`...), giảm rủi ro bỏ sót mesh khi liệt kê.
- Yêu cầu snapshot **chỉ ở rising edge** (`false→true`) và restore ở falling edge, có test "lặp true/true/false và hai chu kỳ" — đúng chỗ dễ sai nhất (nếu snapshot lại mỗi frame trong lúc đang ẩn sẽ "khóa cứng" false vĩnh viễn).
- Giải thích rõ vì sao restore ở menu/dead/ending không "hồi sinh" ánh sáng cấm: `group.visible` vẫn theo `phase`, độc lập với cờ material.

**Ambiguity/rủi ro cần làm rõ (không chặn, engineer có thể tự quyết hợp lý):**
1. Chưa chỉ rõ cơ chế liệt kê "owned materials trừ beam" — nên tái dùng Set `materials` nội bộ đã có (trừ `beamMaterial`) thay vì liệt kê tên thủ công, để tự động bao phủ nếu thêm material sau này.
2. `torch-glass-lens` (kính đèn) được xếp vào "lensglass" trong đề xuất nhưng spec gốc (Mục 2.2) chỉ nói "tay và vỏ đèn pin" — cách hiểu kính lens thuộc "vỏ" là hợp lý nhưng là một diễn giải, nên ghi chú rõ trong handoff phòng khi `01/09` thắc mắc sau.
3. Test RED/GREEN cần assert tường minh: trong `presentingCutscene=true` + `torch.on=true` → `light.visible===true`, `beam.visible===true` (clipping thật), đồng thời material tay/vỏ `.visible===false` cùng lúc — proposal có liệt kê nhưng nên chốt đây là assertion bắt buộc, không chỉ "bao phủ".

Không phát hiện rủi ro phá vỡ cơ chế pin/sạc, dispose, hoặc rò rỉ sang world/main/contracts. Không thấy ánh sáng giả hoặc resurrection ngoài phase cho phép.

**Kết luận: PASS**