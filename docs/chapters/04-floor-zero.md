# 04 — Floor Zero

> Canon 0.2.0, BUILD-V2-01. Thay hồ sơ chương 0.1.0 đang hoạt động; bản cũ chỉ ở ZIP nguồn đã chốt. Nội dung được author, chưa tự chứng nhận đầy đủ scene/camera/cơ chế hoặc hành trình app.

## A. Chapter Identity

- Chương IV / theme office / mechanic loop.
- Bối cảnh: Văn phòng hiện đại nhân viên bất động; terminal records, looping corridor và phòng giám đốc.
- Cảm xúc: Nghi chính danh, bất an vì không gian biết lịch sử mình.
- Câu hỏi: Hồ sơ gọi Elias thất bại vì anh không chấp nhận điều gì?
- Objective runtime: Read the test records, identify what changes in each corridor loop, and reach the director’s office.
- Bí mật dành đội: The office tracks consciousness and subject versions; the original catastrophe is not yet explained.
- Hiểu lầm thay đổi: Đi vòng không phải lời nguyền vô điều kiện: phải quan sát và nhận ra thay đổi để được qua.
- Full dự kiến: 35–50 phút. Playable0.2 mục tiêu: 7–11 phút, **chưa đo thực tế**. Mục tiêu không phải thời lượng đã nghiệm thu.
- Phạm vi dữ liệu đã xuất: 5 mandatory step, 2 journal evidence, stage cinematics/thoại và transition; các beat vật lý/actor cần kiểm theo beat-matrix-v2.

## B. Opening Cinematic

Bốn shot mở đầy đủ trường dưới đây là chỉ dẫn shot production. Runtime dùng cinematic event đúng nguyên nhân; không kích chuông/album/shatter sớm chỉ để làm opening. Track camera, nhân vật thủ tục và phụ đề không được nhận thành mocap/voice acting. Reduced Motion giữ essential beat với khung tĩnh; Skip đi cùng checkpoint.

| Shot number | Camera angle | Camera movement | Environment | Character animation | Lighting | Sound | Dialogue | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shot 01 | Toàn văn phòng ngang mắt | Dolly qua hàng máy | Nhân viên ngồi bất động | Elias bước theo vết nước khô dần | Huỳnh quang trắng nhạt | Máy tính hum lệch nhịp | Không thoại; dùng im lặng và hành động trong khung. | 7 giây |
| Shot 02 | Cận hồ sơ tên Elias | Pan nhiều màn cùng tên | Ngày/kết quả/consciousness/version | Tay Elias tìm bàn phím đăng nhập | Màn xanh đọc được | Phím không có người gõ xa | Elias: They all have my name. Every file. | 6 giây |
| Shot 03 | Trung corridor lần đầu | Trượt ghi nhớ layout | Ghế, portrait, employee seat, door cùng khung | Elias quay đầu tự nhiên | Đèn trần ổn định làm mốc | Một tiếng chân dừng khi mình dừng | Không thoại; dùng im lặng và hành động trong khung. | 7 giây |
| Shot 04 | Chủ quan terminal đầu | Lùi về vị trí tương tác | Đường về corridor không bị chắn | Tay hạ để bắt đầu | Pool sáng đủ chữ | Hum hạ, không nhạc dọa | Không thoại; dùng im lặng và hành động trong khung. | 6 giây |

## C. Gameplay Sequence

Mandatory IDs/actions/positions lấy trực tiếp V2_LAYOUT. Chỉ current step nhận tương tác; ID trùng vị trí giữa các stage không cho nhảy bước. Không còn mẫu node-1/2/3 hoặc exit cố định cho mọi chapter.

| Đoạn | Mục tiêu | Hướng dẫn thực | Tương tác | Điều kiện hoàn thành | Chuyển đoạn | Fail / Retry |
| --- | --- | --- | --- | --- | --- | --- |
| Exploration | Đăng nhập và đọc record | Xem date/result/state/failure/version trên terminal | login record | Biết TEST04 và mã version | Mở loop đầu | Không login bằng một nút giải mọi chapter |
| Puzzle | Nhận thay đổi qua từng vòng | So ghế mất, tranh lật, nhân viên hiện, cửa mở; chọn điều thực thấy | corridor loop recognition | Chọn đúng thay đổi mới tiến, scene/collider đổi | Cho vòng kế | Sai cho quan sát lại, không hết timer tự qua |
| Discovery | Tìm bản thân bị theo dõi | Đọc hồ sơ, ghi mốc corridor cũ | test log, observations | Hiểu đây là test thất bại, chưa trọn lý do | Nhân viên chỉ tới vùng đã ghé | Không spoil toàn disaster |
| Threat | Tránh employee xuất hiện sau | Dùng warning âm/ánh và quay camera ở vùng cũ | visited-area employee | Có đường tránh tới director | Door mở ở vòng đúng | Không spawn sát vô lý trong khu chưa đi; death retry về loop checkpoint |
| Escape / confrontation | Vào phòng giám đốc | Qua cửa vừa mở do nhận biết đúng | director door/chair | Đủ loop, đi tới ghế | Voice chào và ghế quay | Không nói ghế trống khi model vẫn có người |
| Final reveal | Nhìn ảnh từ sau lưng | Thu ảnh sau ghế trống | director photo | Journal chỉ ảnh đã lấy, event xong | Nối park5 bị quan sát | Skip giữ record và trạng thái loop |

### Chuỗi action chính xác và anchor

| Thứ tự | Interaction ID | Action | Position / yêu cầu |
| --- | --- | --- | --- |
| 1 | office-login | login | [-8,1.2,11] |
| 2 | loop-chair | chair | [0,1.2,-4] |
| 3 | loop-picture | picture | [0,1.2,-4] |
| 4 | loop-worker | worker | [0,1.2,-4] |
| 5 | office-director | enter | [0,1.2,-19] |

Exit dùng getExitPosition(4) = [0,1.5,-22]. Spawn mặc định [0,1.7,19], nhưng vị trí player phải giữ nguyên khi camera cinematic chạy. Hint runtime: Compare each return with the previous corridor: chair, portrait, employee, door. Name the actual change; walking another lap alone does not open the way.

Loop gate phải được đi qua thật; ba nhận biết theo thứ tự chair/picture/worker, rồi cửa mở là hậu quả quan sát được. Không thêm yêu cầu “chờ đủ thời gian” hoặc choice thứ tư khác contract.

## D. Environmental Storytelling

Tên Elias trên nhiều record; ghế mất/tranh lật/employee/cửa mở khác từng vòng; ảnh director chụp từ sau; không thuyết minh trước nguyên nhân thực tại.

Bằng chứng journal dưới đây trùng nguyên văn runtime. Chỉ thêm journal sau nhặt/đọc đúng đối tượng. Chúng có thể optional, không tự biến thành gate số lượng. Phone/bell/scene evidence thuộc mandatory action không nhất thiết là paper pickup.

### c04-doc-1 — Subject Record — Test 04

Position [-13,1.2,13], secret=false.

> SUBJECT: ELIAS. TEST 04. STATUS: FAILED TO ACCEPT REALITY. Consciousness state: retained. Result: recurrence authorized. Test date: 03:17 session marker. Version entry: 04. This is a test log, not a birth record; no explanation of the original event is attached.

### c04-doc-2 — Photograph from Behind the Tower Visitor

Position [13,1.2,-13], secret=true.

> You stand outside the tower, photographed from behind. The bus stop and fountain locate the shot in the city you just left. The photographer must have been close enough to touch your shoulder. A note on the director’s desk reads: Observation continues after the subject leaves the room.

Ảnh/vật chứng/âm/actor phải có hình hoặc hành động được kiểm riêng; text xuất hiện chưa chứng minh ảnh động hay scene đã làm. CCTV/phone dùng video local thật nếu có; fallback bắt buộc ghi reconstructed local scene, không giả video gameplay.

## E. Cinematic Events

| Event | Trigger | Camera | Điều khiển player | Sound | State sau |
| --- | --- | --- | --- | --- | --- |
| Mở | Transition trực tiếp từ chương trước, không hub | Shot B, camera riêng; giữ pose player | Tạm khóa movement nếu có track, giữ Skip/Pause; không reset vị trí | Máy tính hum lệch nhịp | Awake/establishing xong mới playing; không cấp step do xem phim |
| Giữa | loop-chair/loop-picture/loop-worker sau đi gate thật và trả lời đúng | Record hiện đủ failure/version; sau mỗi vòng một vật khác đổi có thể so trước sau, không đổi ngẫu nhiên không có đáp án. | Timeline actor vẫn chạy khi input khóa; Pause thật mới dt0 | Midpoint F, nhịp im theo canon | Giữ đúng current step; không thu document hoặc reward vì Skip |
| Cao trào | Đủ mandatory step và tới exit/trigger có điều kiện | Ghế giám đốc quay thật để lộ trống; ảnh trên bàn cho thấy lưng Elias trước tháp. | Chặn double interaction; Reduced Motion vẫn giữ action chính | Outro F rồi bridge H | Savev2/branch commit một lần; không chết trong khung mất điều khiển |

Event và shot là contract content đã author; scene phải animate tương ứng. Không lấy subtitle hoặc array event tồn tại làm bằng chứng action thực. Xem beat-matrix-v2 và owner handoff để biết beat còn partial/production-only.

## F. Dialogue

Nội dung trong game bằng tiếng Anh; toàn bộ câu runtime và các câu nhánh được ghi đầy đủ. Các speaker không bắt buộc có lồng tiếng: bản đầu có phụ đề, không nhận voice production.

| Speaker | Trigger / điều kiện | Dialogue đầy đủ |
| --- | --- | --- |
| Elias | intro 1; theo trigger E đúng nguyên nhân | They all have my name. Every file. |
| Office Terminal | midpoint 1; theo trigger E đúng nguyên nhân | TEST 04 — SUBJECT FAILED TO ACCEPT REALITY. |
| Elias | midpoint 2; theo trigger E đúng nguyên nhân | There is a version number where my name should be. |
| Director’s Voice | outro 1; theo trigger E đúng nguyên nhân | You finally made it. |
| Elias | outro 2; theo trigger E đúng nguyên nhân | There is nobody in the chair. Who took this photograph? |

Phone/record strings tại D và event-specific dialogue giữ nghĩa canon. Nếu runtime chưa dispatch đúng object/time, đó là gap tích hợp, không sửa câu/đổi trigger để che. First11/Machine8 chỉ đổi lời/framing liên quan, không đọc cả ba nhánh cùng lượt.

## G. Chapter Ending

- Sự kiện kết: Ghế giám đốc quay thật để lộ trống; ảnh trên bàn cho thấy lưng Elias trước tháp.
- Người chơi hiểu khác: Đi vòng không phải lời nguyền vô điều kiện: phải quan sát và nhận ra thay đổi để được qua.
- Cliffhanger runtime: An empty chair turns toward you. The desk holds a photograph of your back outside the tower.
- State/lựa chọn: Loop index/recognition gắn thay đổi thật, không elapsed-only. Chỉ spawn visited employee ở vùng đã ghi nhận. Evidence login/photo độc lập; complete4 sang park5, không arc hospital/circuit cũ.
- Save version2/key riêng0.1; chỉ New Game rõ ràng mới xóa history. Retry theo checkpoint không nhân reward, cinematic/credits Skip không bỏ event cuối hoặc tự đổi quyết định. Chưa kiểm input thật thì ghi partial.

## H. Transition

- Hình/âm nối trực tiếp: Hum máy tính thành nhạc carousel vui lệch nhịp; ảnh như bị camera chụp thêm một lần, cut sang cổng neon park.
- State: complete chapter → savev2 hợp lệ → scene kế, giữ settings/earned evidence/branches. Không hub chọn12màn giữa mọi chương; hành lang12cửa là cảnh cuối1 riêng.
- Giữ player pose khi camera điện ảnh chạy; dispose scene/audio cũ ở owner, scene mới có support an toàn trước trả input. Pause dt0 cả timeline; cinematic dt vẫn chạy actor/world. Reduced Motion static nhưng không bỏ clue.
- Kiểm chứng cần QA: route/action theo bảngC, optional riêng, death/retry/reload, Skip xem hết cùng checkpoint; không fabricated save/teleport. Chapter12 có đủ ba ending và credits/postcredit/Loopcity bằng control thật.
