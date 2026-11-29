# 05 — The Park of Smiles

> Canon 0.2.0, BUILD-V2-01. Thay hồ sơ chương 0.1.0 đang hoạt động; bản cũ chỉ ở ZIP nguồn đã chốt. Nội dung được author, chưa tự chứng nhận đầy đủ scene/camera/cơ chế hoặc hành trình app.

## A. Chapter Identity

- Chương V / theme park / mechanic attractions.
- Bối cảnh: Công viên neon không khách, vòng quay, nhà gương, tàu ma và nhà hát mascot.
- Cảm xúc: Vui giả tạo thành cảm giác bị diễn cho khán giả.
- Câu hỏi: Ai đang xem hành trình Elias như một chương trình?
- Objective runtime: Win a memory fragment at each of the three attractions, then enter the theater.
- Bí mật dành đội: An image shows Elias controlling a simulation; the observer viewpoint remains inside the fiction.
- Hiểu lầm thay đổi: Mascot không phục vụ khách; cuộc trình diễn và hệ thống quan sát đang hướng vào Elias.
- Full dự kiến: 40–55 phút. Playable0.2 mục tiêu: 8–12 phút, **chưa đo thực tế**. Mục tiêu không phải thời lượng đã nghiệm thu.
- Phạm vi dữ liệu đã xuất: 4 mandatory step, 2 journal evidence, stage cinematics/thoại và transition; các beat vật lý/actor cần kiểm theo beat-matrix-v2.

## B. Opening Cinematic

Bốn shot mở đầy đủ trường dưới đây là chỉ dẫn shot production. Runtime dùng cinematic event đúng nguyên nhân; không kích chuông/album/shatter sớm chỉ để làm opening. Track camera, nhân vật thủ tục và phụ đề không được nhận thành mocap/voice acting. Reduced Motion giữ essential beat với khung tĩnh; Skip đi cùng checkpoint.

| Shot number | Camera angle | Camera movement | Environment | Character animation | Lighting | Sound | Dialogue | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shot 01 | Toàn cổng neon | Dolly qua lối trống | Wheel/mirror/ride ba silhouette khác | Mascot xa vẫy cánh tay | Neon ấm có vùng nghỉ tối | Nhạc vui hơi lệch nhịp | Không thoại; dùng im lặng và hành động trong khung. | 7 giây |
| Shot 02 | Cận bảng trò | Pan ba biểu tượng | Ghế chờ không khách | Elias miết vết token trên bảng | Chữ neon đọc rõ | Một nhịp nhạc hụt | Park Announcer: Welcome back. We have kept every seat for you. | 6 giây |
| Shot 03 | Trung mascot/CCTV | Trượt ngang cột | Camera theo lối vừa qua | Mascot ngừng vẫy khi thấy Elias nhìn | Ánh viền cyan, mặt mascot tối | Servo và bước lệch sau lưng | Elias: Then why is there nobody in line? | 7 giây |
| Shot 04 | Chủ quan wheel | Lùi về spawn | Các đường tới trò và theater thấy được | Tay Elias hạ để bắt đầu | Đánh dấu cửa sổ timing bằng shape | Nhạc hạ không áp âm quá mạnh | Không thoại; dùng im lặng và hành động trong khung. | 6 giây |

## C. Gameplay Sequence

Mandatory IDs/actions/positions lấy trực tiếp V2_LAYOUT. Chỉ current step nhận tương tác; ID trùng vị trí giữa các stage không cho nhảy bước. Không còn mẫu node-1/2/3 hoặc exit cố định cho mọi chapter.

| Đoạn | Mục tiêu | Hướng dẫn thực | Tương tác | Điều kiện hoàn thành | Chuyển đoạn | Fail / Retry |
| --- | --- | --- | --- | --- | --- | --- |
| Exploration | Chọn tuyến ba trò | Quan sát game signs và mascot | wheel/mirror/ride | Biết mỗi trò cho mảnh khác | Bắt đầu wheel | Không chung một thao tác xác nhận cho cả ba |
| Puzzle | Chơi ba điều kiện khác | Stop wheel đúng modulo4<1.5, Q ở mirror, giữ gần cart 6 giây | park-wheel/park-mirror/park-ride | Ba fragment và scene từng trò biến đổi | CCTV/midpoint làm rõ quan sát | Sai wheel được thử, lens tắt không qua mirror, rời cart ngừng hold |
| Discovery | Nhận hình hành trình mình | Xem CCTV và token memories | CCTV/recorded frames | Ghi đúng footage thật hay reconstruction | Mục tiêu tới theater | Không nói ảnh dựng là video người chơi đã đi |
| Threat | Giữ mascot ở xa | Nhìn khi nghe bước, không quay liên tục không hướng | mascot-gaze | Đi được giữa trò không bị chạm | Cửa theater sẵn sau đủ trò | Có vị trí/âm báo, death retry không mất checkpoint trước |
| Escape / confrontation | Vào khán phòng | Tới park-theater khi đủ trò | theater screen/mascots | Mascot ngồi thành hàng, Elias ở monitor | Camera đổi góc người xem trong fiction | Không truy dữ liệu người dùng hoặc webcam |
| Final reveal | Nghe lời đòi chương mới | Theo outro và màn người điều khiển | outro | Màn chuyển không gán danh tính người xem thật | Nối lab6 | Skip giữ các fragment |

### Chuỗi action chính xác và anchor

| Thứ tự | Interaction ID | Action | Position / yêu cầu |
| --- | --- | --- | --- |
| 1 | park-wheel | stop | [-10,1.2,9] |
| 2 | park-mirror | reflection | [9,1.2,0] |
| 3 | park-ride | ride | [-8,1.2,-10] |
| 4 | park-theater | watch | [0,1.2,-21] |

Exit dùng getExitPosition(5) = [0,1.5,-22]. Spawn mặc định [0,1.7,19], nhưng vị trí player phải giữ nguyên khi camera cinematic chạy. Hint runtime: Stop the wheel in its marked window, use Q to reveal the mirror-house clue, and remain beside the ghost-train cart for the ride. Watch the mascots when you turn.

## D. Environmental Storytelling

Token broken-eye/turned-face/monitor; mascot vẫy không khách; biển trò thay sau game. CCTV phải phân loại nguồn footage. Màn theater là bằng chứng một Elias điều khiển nhưng chưa toàn disaster.

Bằng chứng journal dưới đây trùng nguyên văn runtime. Chỉ thêm journal sau nhặt/đọc đúng đối tượng. Chúng có thể optional, không tự biến thành gate số lượng. Phone/bell/scene evidence thuộc mandatory action không nhất thiết là paper pickup.

### c05-doc-1 — Three Attraction Tokens

Position [-13,1.2,13], secret=false.

> The wheel token carries a broken eye. The mirror-house token carries a face turned away. The ghost-train token carries a seated figure before a monitor. When placed together they form a single observation diagram, not a prize. Each token bears a fragment of a memory that changes the attraction behind you.

### c05-doc-2 — Surveillance Operator’s Card

Position [13,1.2,-13], secret=true.

> Review the subject’s route locally. A recorded view is not a second observer: it is a view of a moment already passed. If recording is unavailable, label any reconstruction as a reconstruction. Do not feed the subject’s private files into the display. The auditorium is already seated.

Ảnh/vật chứng/âm/actor phải có hình hoặc hành động được kiểm riêng; text xuất hiện chưa chứng minh ảnh động hay scene đã làm. CCTV/phone dùng video local thật nếu có; fallback bắt buộc ghi reconstructed local scene, không giả video gameplay.

## E. Cinematic Events

| Event | Trigger | Camera | Điều khiển player | Sound | State sau |
| --- | --- | --- | --- | --- | --- |
| Mở | Transition trực tiếp từ chương trước, không hub | Shot B, camera riêng; giữ pose player | Tạm khóa movement nếu có track, giữ Skip/Pause; không reset vị trí | Nhạc vui hơi lệch nhịp | Awake/establishing xong mới playing; không cấp step do xem phim |
| Giữa | sau từng game nhận fragment; theater chỉ sau đủ ba game | CCTV cho thấy đoạn vừa đi nếu runtime có local recording; nếu không, chữ reconstructed local scene hiện cùng ảnh dựng. Mascot đã đổi vị trí. | Timeline actor vẫn chạy khi input khóa; Pause thật mới dt0 | Midpoint F, nhịp im theo canon | Giữ đúng current step; không thu document hoặc reward vì Skip |
| Cao trào | Đủ mandatory step và tới exit/trigger có điều kiện | Mọi mascot ngồi nhà hát; màn chiếu Elias bên máy điều khiển mô phỏng, camera kéo ra góc một người xem trong fiction. | Chặn double interaction; Reduced Motion vẫn giữ action chính | Outro F rồi bridge H | Savev2/branch commit một lần; không chết trong khung mất điều khiển |

Event và shot là contract content đã author; scene phải animate tương ứng. Không lấy subtitle hoặc array event tồn tại làm bằng chứng action thực. Xem beat-matrix-v2 và owner handoff để biết beat còn partial/production-only.

## F. Dialogue

Nội dung trong game bằng tiếng Anh; toàn bộ câu runtime và các câu nhánh được ghi đầy đủ. Các speaker không bắt buộc có lồng tiếng: bản đầu có phụ đề, không nhận voice production.

| Speaker | Trigger / điều kiện | Dialogue đầy đủ |
| --- | --- | --- |
| Park Announcer | intro 1; theo trigger E đúng nguyên nhân | Welcome back. We have kept every seat for you. |
| Elias | intro 2; theo trigger E đúng nguyên nhân | Then why is there nobody in line? |
| Recorded Elias | midpoint 1; theo trigger E đúng nguyên nhân | Keep the observer in the room. |
| Elias | midpoint 2; theo trigger E đúng nguyên nhân | That is my route on the screen. |
| Theater Announcer | outro 1; theo trigger E đúng nguyên nhân | The audience is waiting for the next chapter. |
| Elias | outro 2; theo trigger E đúng nguyên nhân | Who is sitting on the other side of that screen? |

Phone/record strings tại D và event-specific dialogue giữ nghĩa canon. Nếu runtime chưa dispatch đúng object/time, đó là gap tích hợp, không sửa câu/đổi trigger để che. First11/Machine8 chỉ đổi lời/framing liên quan, không đọc cả ba nhánh cùng lượt.

## G. Chapter Ending

- Sự kiện kết: Mọi mascot ngồi nhà hát; màn chiếu Elias bên máy điều khiển mô phỏng, camera kéo ra góc một người xem trong fiction.
- Người chơi hiểu khác: Mascot không phục vụ khách; cuộc trình diễn và hệ thống quan sát đang hướng vào Elias.
- Cliffhanger runtime: The audience is waiting for the next chapter. The view pulls back toward an observer within the fiction.
- State/lựa chọn: Mỗi game có điều kiện và fragment riêng, không reward vì mở choice. CCTV không thêm dữ liệu ngoài app. Lưu progression đủ trò rồi vào6, không gọi hậu trường là lời giải đầy đủ.
- Save version2/key riêng0.1; chỉ New Game rõ ràng mới xóa history. Retry theo checkpoint không nhân reward, cinematic/credits Skip không bỏ event cuối hoặc tự đổi quyết định. Chưa kiểm input thật thì ghi partial.

## H. Transition

- Hình/âm nối trực tiếp: Nhạc vui tắt trên nốt lệch, tiếng máy chiếu thành quạt phòng lab. Màn hình phóng đầy khung rồi rút thành kính bồn TEST01.
- State: complete chapter → savev2 hợp lệ → scene kế, giữ settings/earned evidence/branches. Không hub chọn12màn giữa mọi chương; hành lang12cửa là cảnh cuối1 riêng.
- Giữ player pose khi camera điện ảnh chạy; dispose scene/audio cũ ở owner, scene mới có support an toàn trước trả input. Pause dt0 cả timeline; cinematic dt vẫn chạy actor/world. Reduced Motion static nhưng không bỏ clue.
- Kiểm chứng cần QA: route/action theo bảngC, optional riêng, death/retry/reload, Skip xem hết cùng checkpoint; không fabricated save/teleport. Chapter12 có đủ ba ending và credits/postcredit/Loopcity bằng control thật.
