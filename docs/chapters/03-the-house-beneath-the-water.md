# 03 — The House Beneath the Water

> Canon 0.2.0, BUILD-V2-01. Thay hồ sơ chương 0.1.0 đang hoạt động; bản cũ chỉ ở ZIP nguồn đã chốt. Nội dung được author, chưa tự chứng nhận đầy đủ scene/camera/cơ chế hoặc hành trình app.

## A. Chapter Identity

- Chương III / theme house / mechanic water.
- Bối cảnh: Nhà cũ ngập gối có living room, bedroom, kitchen, child room và basement.
- Cảm xúc: Thương nhớ, đau vì lời hứa, hoảng khi nước nhấn chìm.
- Câu hỏi: Elias đã bỏ lỡ ngày nào, và vì sao ký ức khô ráo chỉ tồn tại khi giữ nhìn?
- Objective runtime: Hold your gaze on the album, use the valves to change the water and floating route, then escape the basement as the house collapses.
- Bí mật dành đội: A fragmented accident ties Elias to the child; its complete history remains unrevealed.
- Hiểu lầm thay đổi: Ký ức không phải giấy đứng yên: nó đổi bố trí và làm lời hứa trở thành trách nhiệm cá nhân.
- Full dự kiến: 40–55 phút. Playable0.2 mục tiêu: 8–12 phút, **chưa đo thực tế**. Mục tiêu không phải thời lượng đã nghiệm thu.
- Phạm vi dữ liệu đã xuất: 6 mandatory step, 2 journal evidence, stage cinematics/thoại và transition; các beat vật lý/actor cần kiểm theo beat-matrix-v2.

## B. Opening Cinematic

Bốn shot mở đầy đủ trường dưới đây là chỉ dẫn shot production. Runtime dùng cinematic event đúng nguyên nhân; không kích chuông/album/shatter sớm chỉ để làm opening. Track camera, nhân vật thủ tục và phụ đề không được nhận thành mocap/voice acting. Reduced Motion giữ essential beat với khung tĩnh; Skip đi cùng checkpoint.

| Shot number | Camera angle | Camera movement | Environment | Character animation | Lighting | Sound | Dialogue | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shot 01 | Chủ quan từ cửa toa | Dolly vào nước | Living room ngập gối, bếp xa | Chân Elias bước tạo gợn | Phản sáng nước méo trên trần | Ray dứt, nước chạm giày | Không thoại; dùng im lặng và hành động trong khung. | 7 giây |
| Shot 02 | Toàn năm lối nhà | Pan giữ địa hình đọc được | Cửa bedroom/child/basement có dấu | Tay chạm lan can ẩm | Vệt sáng từng phòng | Gỗ rên nhỏ | Elias: The train cannot have stopped inside a house. | 6 giây |
| Shot 03 | Cận album | Push tới ảnh và giữ | Elias nhỏ, phụ nữ, ghế lệch | Tay lật trang chậm | Đèn ấm trên ảnh, cyan nước | Tiếng ghế khô vọng ngắn | Không thoại; dùng im lặng và hành động trong khung. | 7 giây |
| Shot 04 | Trung van và vật nổi | Lùi về tuyến thao tác | Chest dưới landing gãy, thước mức | Tay Elias dừng trước van | Lock được chiếu rõ | Ống nước có áp | Không thoại; dùng im lặng và hành động trong khung. | 6 giây |

## C. Gameplay Sequence

Mandatory IDs/actions/positions lấy trực tiếp V2_LAYOUT. Chỉ current step nhận tương tác; ID trùng vị trí giữa các stage không cho nhảy bước. Không còn mẫu node-1/2/3 hoặc exit cố định cho mọi chapter.

| Đoạn | Mục tiêu | Hướng dẫn thực | Tương tác | Điều kiện hoàn thành | Chuyển đoạn | Fail / Retry |
| --- | --- | --- | --- | --- | --- | --- |
| Exploration | Khảo sát năm phòng | Đi từng cửa và nhận đường về | album, rooms | Đường liên kết nhà đọc được | Tới album | Không có phòng chỉ mang tên mà không lối tiếp cận |
| Puzzle | Mở lối bằng nhân quả nước | Giữ nhìn album; low mở latch, high nâng chest và đổi đường/lock | album gaze, valves, floating chest | Mực nước/collider/chest/gate đổi đúng thứ tự | Memory khô và ghế về chỗ | Sai mức vẫn có van quay về, không khóa vĩnh viễn |
| Discovery | Nghe lời hứa và ngày tai nạn | Quan sát dry memory và trẻ quay lưng | woman/child events | Đủ hai câu, chưa giải thích trọn tai nạn | Đi xuống basement | Không buộc chốt lỗi hoàn toàn của Elias ở chương này |
| Threat | Nhà sụp/nước tăng | Đọc đường sáng, tránh vùng collapse | timed flood, changing corridor | Phát hiện exit có thay đổi cấu trúc | Chạy khỏi basement | Fail có checkpoint trước chase; không ngõ cụt do van |
| Escape / confrontation | Thoát tầng hầm | Chạy tuyến đọc được khi nước tăng nhanh | escape passage | Ra ngoài sống | Trẻ xuất hiện ngoài nhà | Cinematic không giấu hazard bắt phải né |
| Final reveal | Nghe lời cáo buộc | Đứng ngoài nhà theo outro | child-outside | Trẻ nói rồi biến mất | Nối office4 | Không tự xóa collected hoặc hiểu nhầm Game Over |

### Chuỗi action chính xác và anchor

| Thứ tự | Interaction ID | Action | Position / yêu cầu |
| --- | --- | --- | --- |
| 1 | house-album | gaze | [-8,1.2,11] |
| 2 | water-low | lower | [8,1.2,7] |
| 3 | basement-key | take | [-8,1.2,-2] |
| 4 | water-high | raise | [8,1.2,-6] |
| 5 | floating-raft | cross | [-7,3.2,-13] |
| 6 | house-escape | escape | [0,1.2,-22] |

Exit dùng getExitPosition(3) = [0,1.5,-22]. Spawn mặc định [0,1.7,19], nhưng vị trí player phải giữ nguyên khi camera cinematic chạy. Hint runtime: Study the album without looking away. Lower water to expose a passage, raise it to move the floating object, and watch which lock and reflection change.

Water là mét: initial0.55, low0.15, high2.0; raft cùng cao mực nước. Key/latch chỉ khi low; high làm vật nổi/lối đổi thật. Từ sàn lên2m cần intermediate visible step/climb≤1.3m; thiếu bậc là blocker03/02, không được hứa chỉ đi bộ tới target trên cao.

## D. Environmental Storytelling

Ảnh Elias nhỏ cùng người phụ nữ, ghế khô khác vị trí, chest nổi dịch chuyển thật, cửa chỉ lộ khi low. Vệt nước và phản sáng chứng minh trạng thái, không dựa HUD resource đơn lẻ.

Bằng chứng journal dưới đây trùng nguyên văn runtime. Chỉ thêm journal sau nhặt/đọc đúng đối tượng. Chúng có thể optional, không tự biến thành gate số lượng. Phone/bell/scene evidence thuộc mandatory action không nhất thiết là paper pickup.

### c03-doc-1 — Watermarked Family Album

Position [-5,1.2,13], secret=false.

> Elias as a child stands beside a woman in the living room. In the next picture the same chair is nearer the kitchen door. Water has softened the edges, but the woman’s hand remains sharp. Looking steadily at the page brings back the dry room and the scrape of that chair.

### c03-doc-2 — Basement Valve Diagram

Position [11,1.2,7], secret=true.

> LOW WATER exposes the lower latch and the kitchen passage. HIGH WATER lifts the loose wooden chest beneath the broken landing. The chest moves with the water, not with the light. Return the level only after checking which doorway will close. Someone has crossed out the instruction to leave the child’s room sealed.

Ảnh/vật chứng/âm/actor phải có hình hoặc hành động được kiểm riêng; text xuất hiện chưa chứng minh ảnh động hay scene đã làm. CCTV/phone dùng video local thật nếu có; fallback bắt buộc ghi reconstructed local scene, không giả video gameplay.

## E. Cinematic Events

| Event | Trigger | Camera | Điều khiển player | Sound | State sau |
| --- | --- | --- | --- | --- | --- |
| Mở | Transition trực tiếp từ chương trước, không hub | Shot B, camera riêng; giữ pose player | Tạm khóa movement nếu có track, giữ Skip/Pause; không reset vị trí | Ray dứt, nước chạm giày | Awake/establishing xong mới playing; không cấp step do xem phim |
| Giữa | house-album giữ gaze3s, không đợi tới raft; child room là event riêng | Giữ nhìn album chuyển cảnh khô; ghế trở về vị trí, tiếng phụ nữ. Trẻ vẫn quay lưng ở phòng riêng. | Timeline actor vẫn chạy khi input khóa; Pause thật mới dt0 | Midpoint F, nhịp im theo canon | Giữ đúng current step; không thu document hoặc reward vì Skip |
| Cao trào | Đủ mandatory step và tới exit/trigger có điều kiện | Nước tăng nhanh, nhà rung/sụp, corridor đổi; sau khi ra ngoài trẻ buộc tội rồi biến mất. | Chặn double interaction; Reduced Motion vẫn giữ action chính | Outro F rồi bridge H | Savev2/branch commit một lần; không chết trong khung mất điều khiển |

Event và shot là contract content đã author; scene phải animate tương ứng. Không lấy subtitle hoặc array event tồn tại làm bằng chứng action thực. Xem beat-matrix-v2 và owner handoff để biết beat còn partial/production-only.

## F. Dialogue

Nội dung trong game bằng tiếng Anh; toàn bộ câu runtime và các câu nhánh được ghi đầy đủ. Các speaker không bắt buộc có lồng tiếng: bản đầu có phụ đề, không nhận voice production.

| Speaker | Trigger / điều kiện | Dialogue đầy đủ |
| --- | --- | --- |
| Elias | intro 1; theo trigger E đúng nguyên nhân | The train cannot have stopped inside a house. |
| Woman, Memory | midpoint 1; theo trigger E đúng nguyên nhân | You promised you would come back. |
| Child, Facing Away | midpoint 2; theo trigger E đúng nguyên nhân | Do you remember that day? |
| Child, Outside | outro 1; theo trigger E đúng nguyên nhân | You let me die. |
| Elias | outro 2; theo trigger E đúng nguyên nhân | Wait. Tell me what happened. |

Phone/record strings tại D và event-specific dialogue giữ nghĩa canon. Nếu runtime chưa dispatch đúng object/time, đó là gap tích hợp, không sửa câu/đổi trigger để che. First11/Machine8 chỉ đổi lời/framing liên quan, không đọc cả ba nhánh cùng lượt.

## G. Chapter Ending

- Sự kiện kết: Nước tăng nhanh, nhà rung/sụp, corridor đổi; sau khi ra ngoài trẻ buộc tội rồi biến mất.
- Người chơi hiểu khác: Ký ức không phải giấy đứng yên: nó đổi bố trí và làm lời hứa trở thành trách nhiệm cá nhân.
- Cliffhanger runtime: Outside the collapsing house, the child says: You let me die.
- State/lựa chọn: Water/gaze/chest là trạng thái gameplay thật. Lấy album/diagram chỉ journal sau hành động được hỗ trợ, không tự thêm vì chuyển memory. Complete3 vào office4; retry đặt mức nước/chest về checkpoint an toàn.
- Save version2/key riêng0.1; chỉ New Game rõ ràng mới xóa history. Retry theo checkpoint không nhân reward, cinematic/credits Skip không bỏ event cuối hoặc tự đổi quyết định. Chưa kiểm input thật thì ghi partial.

## H. Transition

- Hình/âm nối trực tiếp: Tiếng nước nhỏ thành máy điều hòa; hành lang thoát mở ra thảm văn phòng khô, vệt chân nước dừng đột ngột tại cửa Floor Zero.
- State: complete chapter → savev2 hợp lệ → scene kế, giữ settings/earned evidence/branches. Không hub chọn12màn giữa mọi chương; hành lang12cửa là cảnh cuối1 riêng.
- Giữ player pose khi camera điện ảnh chạy; dispose scene/audio cũ ở owner, scene mới có support an toàn trước trả input. Pause dt0 cả timeline; cinematic dt vẫn chạy actor/world. Reduced Motion static nhưng không bỏ clue.
- Kiểm chứng cần QA: route/action theo bảngC, optional riêng, death/retry/reload, Skip xem hết cùng checkpoint; không fabricated save/teleport. Chapter12 có đủ ba ending và credits/postcredit/Loopcity bằng control thật.
