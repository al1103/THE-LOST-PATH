# BUILD-V2-04 — kế hoạch UI và sổ bàn giao

## Trạng thái
- Ngày 2026-11-29; owner 04, nhận việc/báo cáo qua 00 trong cùng UUID.
- Đã đọc AGENTS, TEAM, CHAPTER_SPEC_V2, IMPLEMENTATION-V2 và BUILD-V2/Task04.
- Đã nhận V2-CONTRACT go từ 00; đang triển khai theo contract đã publish và delta awaitingWake.
- Giữ bản khảo sát ban đầu làm lịch sử; hiện contracts V2 đã được đọc và áp dụng trong phạm vi UI.
- Chỉ 02 định nghĩa/sửa contract; chờ exact keys, semantics và go, không đoán chữ ký.
- Chỉ root build/dist/package. Không đổi package, contracts, Electron, release hoặc save.
- Áp dụng executing-plans theo phạm vi chuyên môn; user cấm thêm agent/phiên.
- Ruling: ghi kế hoạch/sổ tiến độ trong src/ui/; không tạo worktree/ledger ngoài phạm vi vì workspace không Git và quyền ghi đã giới hạn.

## Inventory hiện tại
| Thành phần | Giữ lại | Việc cần làm sau go |
| --- | --- | --- |
| createUI / DOM / CSS | Export và giao tiếp callback | Ánh xạ chính xác snapshot V2, giữ engine độc lập |
| Menu | Cảnh 3D vẫn thấy, New Game/Continue | Nhãn 0.2.0, mô tả khởi đầu city1; bỏ giả định hub12 |
| HUD | Objective, bước biến độ dài, resource | Gate HUD/tutorial/prompt theo quyền hiển thị từ runtime |
| Help | Keyboard/mouse, lens/torch/journal | Jump/climb/gravity theo phím và điều kiện do 02 chốt |
| Choices | Keyed DOM, giữ focus, chuyển nguyên ID | Machine8, First11, ba ending V2; không lọc theo điểm ẩn |
| Journal | Chỉ giao snapshot.journal và save.collected | Giữ không spoil, cập nhật fixture save V2 |
| Cinematic | Subtitle, letterbox, nút skip | Tách khỏi pause; chỉ callback, không dừng world hoặc đổi camera/pose |
| Ending | Hiện tại chỉ modal text | Đồng bộ cinematic riêng, credits/post-credit và loop thực |
| Settings | Callback, focus, reduced motion | Giữ key/storage do runtime sở hữu, không reset theo New Game/loop |
| Checker | Fixture + smoke trình duyệt V1 | Bằng chứng V2 riêng, Chrome/source5174, bỏ giả định hub/save1 |

## Kế hoạch sau V2-CONTRACT go
1. Đọc lại exact contract/semantics và phần runtime của 02; không sửa contract thay owner.
2. Viết/chạy regression UI thất bại cho V2 trước khi đổi presentation tương ứng.
3. Nối snapshot mới, hidden HUD và tutorial delay; bàn giao first integration sớm.
4. Cập nhật menu/version/help theo phím vật lý đã chốt; giữ cảnh world là phần chính.
5. Hoàn thiện machine8/First11/final A-B-C, cinematic/credits/post-credit và loop controls.
6. Chạy regression UI, kiểm chứng tích hợp source5174, noEmit; ghi kết quả/gaps và báo stable về 00.

## Nguyên tắc trạng thái và phụ thuộc cần 02 xác định
- Runtime giữ timeline/delay và trạng thái hiển thị HUD/tutorial; UI không dùng timer riêng để tự kết thúc waking/silence.
- hideHUD chỉ ẩn gameplay HUD; essential accessible action xuất hiện đúng mốc, không lộ tutorial sớm.
- Subtitle và skip có quy tắc riêng ở waking/cinematic/ending/credits/post-credit theo snapshot.
- Cinematic không tương đương pause thật: UI không ngừng world/timeline hoặc viết player camera/pose.
- Pause/settings đóng về đúng trạng thái trước đó bằng callback của contract, không tự ép playing.
- Machine8 và First11 chuyển nguyên option ID, runtime commit lựa chọn và phát hậu quả scene/thoại.
- Final đủ erase/sacrifice/loop theo runtime; không dùng truth/compassion để ẩn/disable A-B-C.
- Credits skip đi post-credit; không gọi cinematic skip/onMenu để bỏ qua post-credit.
- Hai thông điệp post-credit xuất hiện theo timeline, rồi THE END; không hiện đồng loạt trên menu.
- Loop dùng thao tác runtime riêng để về city1 và giữ lịch sử; tuyệt đối không ánh xạ sang onStart/New Game vốn xóa save.
- Nút Begin New Story vẫn xác nhận hành động thay save; loop/continue không ngầm xóa lịch sử hoặc settings.
- Chờ exact callback/phase và dữ liệu playback nếu có; không tự nhận ảnh dựng hoặc fixture là video gameplay đã ghi.

## Kiểm chứng dự kiến
- Waking và white silence: không HUD/tutorial/prompt trước mốc, accessible action/skip xuất hiện đúng quyền.
- Variable total/resource và journal collected-only; không còn giả định ba node hoặc danh sách chương V1.
- Machine8/First11 giữ ID và callback; cả ba final action khả dụng bằng chuột/bàn phím.
- Skip cinematic/credits không double callback; credits luôn tới post-credit trước end controls.
- Loop callback riêng, có bằng chứng runtime về actual city1 và history; fixture chỉ chứng minh presentation.
- Không focus churn sau nhiều update; focus quay về opener; không input gameplay lọt qua modal.
- Settings giữ nguyên, reduced motion và chữ đọc được ở cửa sổ nhỏ; không animation bắt buộc để đọc credits.
- NoEmit và checker Chrome. Dev/source5174 chỉ đọc/chạy; không build hoặc ghi dist.
- World animation/player pose, ba cinematic ending và playback cần kiểm chứng cùng 02/03/05; UI text không phải bằng chứng những beat này đã chạy.

## Bằng chứng và mốc
- M0 inspection/plan trước go: hoàn tất; khi đó chỉ thêm tài liệu này, hash bốn tệp runtime/checker được đối chiếu trước/sau.
- M1 contract go: ĐÃ NHẬN 00; đã đọc src/contracts.ts và V2-CONTRACT.md.
- M2 module UI V2 đã xuất; checker fixture Chrome, noEmit riêng UI và smoke source5174 city1 đều đạt. Ảnh V2 riêng trong src/ui/.
- Delta M1: dùng awaitingWake + controlsHint từ runtime; nút Stand up gọi onInteract, không tự đứng dậy hoặc tạo timer UI; không skip qua awaitingWake.
- M3 UI stable/checks: hoàn tất trong scope UI; bằng chứng và lỗi chung theo owner ở INTEGRATION-V2.md.
- M4 runtime finale/journey evidence: còn chờ 02/03/05; fixture không thay bằng chứng hành trình/scene thật. Ảnh awake hiện chưa đen hoàn toàn, đã ghi gap cho 02/03.
- Bằng chứng checker/ảnh trong INTEGRATION.md hiện tại thuộc V1; không dùng làm V2 pass.
- Nếu turn cap: phục hồi cùng UUID theo docs/SESSION_RECOVERY.md, đọc trạng thái thao tác dở rồi tiếp tục; không tạo phiên thay thế.
