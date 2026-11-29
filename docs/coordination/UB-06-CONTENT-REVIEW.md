# UB-06-CONTENT-REVIEW — Content Improvement Specialist

Người dùng cho phép rõ ngày2026-11-29 tạo đúng một worker06 dưới Narrative/Level Lead01. Đây là ngoại lệ cụ thể đối với giới hạn cũ không tạo thêm phiên; không tạo Lead mới, không cho phép thêm worker khác. Năm UUID Lead và Chief hiện hữu giữ nguyên.

## Nhiệm vụ đầu tiên

Đọc AGENTS.md, TEAM.md, docs/UNCLE-BAY-SPEC.md, docs/UNCLE-BAY-PLAN.md và src/uncle-bay/content.ts. Có thể đọc docs/uncle-bay/voice-handoff.md, twelve-nights.md, interaction-matrix.md, handoff.md để hiểu canon và bàn giao hiện tại. Review nội dung cho game kinh dị3D Chú Bảy, Tú ở nhà nông thôn Việt Nam lúc02:00,12 đêm; không quay lại canon Elias/V2.

Chỉ được tạo/sửa **docs/uncle-bay/content-improvement-review.md**. Đây là tệp mới riêng của06, được loại trừ khỏi glob ghi rộng của01. Không sửa content.ts, bất kỳ source/canon/audio/voice manifest nào hoặc tài liệu khác của01. Không build/test/runtime/browser/save/dependency/config. Không tạo agent/phiên hay tự dispatch. Trao đổi và viết review bằng tiếng Việt.

## Acceptance / đầu ra

1. Đề xuất cụ thể và ưu tiên cho story/voice/pacing/clue/choice; không viết lại toàn bộ game hoặc thêm mechanic/engine.
2. Mỗi đề xuất dẫn night/step ID, voice ID hoặc evidence ID thực có trong content.ts; phân biệt trích hiện trạng với đề xuất. Không bịa ID.
3. Có before/after cụ thể, mức ưu tiên/ảnh hưởng/lý do và kiểm tra tuân thủ SPEC/canon. Nêu rủi ro đối với reveal timing, earned evidence, tính chủ động và giọng Chú Bảy/Tú.
4. Tách chỉnh nhỏ có thể xem xét với thay đổi cần thu/bake lại voice hay thay thứ tự/prerequisite;38 voice IDs/text hiện đã đóng băng để QA/build0.3, nên mọi đề xuất chỉ là review, chưa triển khai.
5. Kết thúc bằng bàn giao Lead01: các mục nên nhận/để sau, cách kiểm, câu hỏi/rủi ro còn lại. Không đòi người dùng reapproval cho việc review đã cho phép.
6. Đọc lại tệp và kiểm ID tham chiếu trước báo kết quả. Báo tệp, phương pháp, giới hạn: review source không phải native playthrough hay chất lượng38 WAV đã nghe.

## Phối hợp / không chặn game

03 đang hoàn tất B world state consumers;05 giữ checkpoint đã kiếm N3stage0/completed[1,2];04 hand đã được root nhận; runtime/audio/entry đang giữ nguyên. Review06 là nhánh độc lập, không được làm chậm source window, QA hoặc build. Chief00 dispatch/nhận kết quả;Lead01 review và tích hợp quyết định/đề xuất. Mọi canonical/runtime integration cần đúng lease của01 và lịch source window do00/root điều phối; không tự thay dữ liệu đang đóng băng.
