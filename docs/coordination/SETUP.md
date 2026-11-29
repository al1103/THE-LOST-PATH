# Thiết lập đội game kinh dị 3D

Ngày giao: 2026-11-29 (Asia/Saigon).
00 Coordinator: `01a225d5-bee1-70e2-9fd6-9f76b21ea098`.

## Phạm vi

- 00 nhận yêu cầu từ phiên chính, quản lý đúng 5 phiên chuyên môn trong `agents.json`, giao nhiệm vụ và kiểm chứng bàn giao.
- Đã chốt thể loại **kinh dị 3D**; lối chơi, chủ đề cụ thể, mục tiêu, engine, nền tảng và ngôn ngữ game còn chờ yêu cầu/quyết định.
- Đợt này chỉ cập nhật tài liệu vai trò, không viết mã game, thiết kế vòng chơi, chọn engine, cài công cụ/dependency, tạo dự án hoặc phát hành.
- Không tạo thêm phiên, không thay 5 ID. 00 chỉ sửa tệp thuộc quyền điều phối; mỗi chuyên môn chỉ sửa đúng tệp được giao.

## Điều kiện chung SETUP-01 đến SETUP-05

1. Đọc `AGENTS.md`, `TEAM.md` và mục nhiệm vụ của mình trong tệp này.
2. Cập nhật đúng tệp được giao, giữ nội dung chuyên môn còn phù hợp; viết tiếng Việt, tối đa 70 dòng.
3. Nêu rõ **00 Coordinator** là người điều phối: nhận việc và báo cáo về 00 trong chính phiên hiện có.
4. Nêu rõ thể loại đã chọn là **kinh dị 3D**, bỏ các phát biểu cũ rằng thể loại chưa chốt. Không suy diễn lối chơi, bối cảnh, góc nhìn, engine hoặc nền tảng.
5. Ghi lối chơi/engine/nền tảng đang chờ; chỉ làm tiếp theo phạm vi do 00 giao. Phiên hoạt động theo nhiệm vụ, không phải dịch vụ tự chạy liên tục.
6. Không tạo agent/phiên khác, không gửi việc cho phiên khác, không sửa tệp chung hoặc tệp vai trò khác.
7. Đọc lại tệp; báo cáo kết quả, tệp thay đổi, cách kiểm chứng (kể cả số dòng), điều còn thiếu và phần bàn giao cho 00. Không báo game chạy được khi chỉ có tài liệu.

## Bảng nhiệm vụ riêng

| Mã | Agent / ID phiên | Tệp duy nhất được sửa | Tiêu chí bàn giao riêng |
| --- | --- | --- | --- |
| SETUP-01 | 01 Game Designer / `01a225c9-2f3c-75a3-8cc5-f21f0b0637b2` | `docs/agents/01-game-designer.md` | Đồng bộ thể loại và tuyến 00; giữ trách nhiệm chốt thiết kế theo yêu cầu người dùng, ghi chờ lối chơi, chưa thiết kế game cụ thể. |
| SETUP-02 | 02 Gameplay Developer / `01a225c9-2ec1-7b02-8b4a-2ddd750903a4` | `docs/agents/02-gameplay-developer.md` | Đồng bộ thể loại và tuyến 00; giữ trách nhiệm định nghĩa giao tiếp gameplay/world/UI sau thiết kế và trước triển khai song song, chưa viết hợp đồng hoặc mã dựa trên giả định. |
| SETUP-03 | 03 3D Artist / `01a225c9-2efe-7e30-8275-94d4aced0fd5` | `docs/agents/03-3d-artist.md` | Đồng bộ thể loại và tuyến 00; ghi phụ thuộc thiết kế 01/giao tiếp 02, chưa chọn bối cảnh/phong cách hoặc dựng màn chơi/tài nguyên. |
| SETUP-04 | 04 UI Developer / `01a225c9-2fc0-78b2-9e52-c0f2bae93ca7` | `docs/agents/04-ui-developer.md` | Đồng bộ thể loại và tuyến 00; giữ phụ thuộc thiết kế 01/giao tiếp 02; ngôn ngữ game còn chờ, chưa thiết kế hoặc viết UI. |
| SETUP-05 | 05 QA Tester / `01a225c9-2f81-7ff0-b57b-561c4dff8a9a` | `docs/agents/05-qa-tester.md` | Đồng bộ thể loại và tuyến 00; ghi chưa có bản chơi để kiểm thử/đo hiệu năng, không tự đặt tiêu chí hoặc ngưỡng cho game chưa chốt. |

## Kiểm chứng của 00

- Trước giao việc đã đọc cả 5 phiên: `idle`, lượt trước `completed`.
- Gửi đúng một nhiệm vụ riêng đến mỗi ID, trỏ mã SETUP tương ứng; ghi xác nhận lượt giao vào `STATUS.md`.
- Chờ có giới hạn bằng `wait_threads`, đọc kết quả mới từng phiên bằng `read_thread`, không dùng báo cáo cũ làm bằng chứng đợt này.
- Đọc trực tiếp 5 tệp, kiểm tra 00 điều phối, thể loại, quyết định còn chờ, vai trò và số dòng.
- Đối chiếu danh sách tệp và SHA256 trước/sau do workspace chưa là Git repository; ghi rõ sai lệch hoặc hạn chế.
- Xác minh `agents.json`: 1 coordinator + đúng 5 chuyên môn = 6 ID khác nhau; 5 ID cũ được giữ nguyên.
- Ghi đủ 5 trạng thái, kết quả kiểm chứng, việc thiếu và bước tiếp vào `STATUS.md`.

## Sau đợt này

Chờ người dùng mô tả lối chơi/chủ đề/mục tiêu và nền tảng; engine chỉ chọn sau khi biết yêu cầu. Thứ tự: 01 thiết kế → 02 giao tiếp kỹ thuật → gameplay/3D/UI theo nhiệm vụ đã giao → 05 kiểm thử bản tích hợp → sửa lỗi và kiểm chứng. Hoàn tất chuẩn bị đội không đồng nghĩa hoàn tất game.

## Hiệu chỉnh bàn giao SETUP-02-R1

- Sau khi đọc lượt SETUP-02 completed và phiên idle, 00 kiểm tra thấy tài liệu chưa nêu đầy đủ điều kiện chung về phiên hiện có và hoạt động theo nhiệm vụ.
- Chủ sở hữu: 02, giữ nguyên ID và tệp `docs/agents/02-gameplay-developer.md`.
- Chỉ bổ sung: nhận việc/báo cáo về 00 trong chính phiên hiện có; chỉ tiếp tục theo phạm vi 00 giao; phiên hoạt động khi có nhiệm vụ, không phải dịch vụ tự chạy; không gửi việc cho phiên khác.
- Giữ nội dung còn lại và giới hạn 70 dòng; đọc lại, báo số dòng và bàn giao về 00. Đây là sửa thiếu sót bàn giao, không giao lại nhiệm vụ ban đầu.
