# 11 — The Creator of Twelve Worlds

> Canon 0.2.0, BUILD-V2-01. Thay hồ sơ chương 0.1.0 đang hoạt động; bản cũ chỉ ở ZIP nguồn đã chốt. Nội dung được author, chưa tự chứng nhận đầy đủ scene/camera/cơ chế hoặc hành trình app.

## A. Chapter Identity

- Chương XI / theme control / mechanic creator.
- Bối cảnh: Trung tâm điều khiển lớn, màn các thế giới, bàn review chứng cứ đã thu, First lộ diện.
- Cảm xúc: Lý giải bằng chứng, lựa chọn có quyền và giới hạn.
- Câu hỏi: Ai tạo các trial, và chấp nhận sự thật có đồng nghĩa phục tùng First?
- Objective runtime: Review your recovered records, compare the eleven trial purposes, and choose your relationship with The First before opening the final door.
- Bí mật dành đội: The First is the earliest Elias to complete the trials; he tried to protect the others from the pain of the truth.
- Hiểu lầm thay đổi: Mười một phép thử có mục đích cụ thể; hiểu First không bắt buộc phải tin hoặc giao quyền cho anh.
- Full dự kiến: 45–60 phút. Playable0.2 mục tiêu: 8–12 phút, **chưa đo thực tế**. Mục tiêu không phải thời lượng đã nghiệm thu.
- Phạm vi dữ liệu đã xuất: 4 mandatory step, 2 journal evidence, stage cinematics/thoại và transition; các beat vật lý/actor cần kiểm theo beat-matrix-v2.

## B. Opening Cinematic

Bốn shot mở đầy đủ trường dưới đây là chỉ dẫn shot production. Runtime dùng cinematic event đúng nguyên nhân; không kích chuông/album/shatter sớm chỉ để làm opening. Track camera, nhân vật thủ tục và phụ đề không được nhận thành mocap/voice acting. Reduced Motion giữ essential beat với khung tĩnh; Skip đi cùng checkpoint.

| Shot number | Camera angle | Camera movement | Environment | Character animation | Lighting | Sound | Dialogue | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shot 01 | Toàn control lớn | Dolly qua màn các thế giới | 11views đúng thứ tự V2 | Elias đứng giữa những cảnh đã qua | Machine branch red/amber/cyan còn rõ | Nhiều ambience thu về hum nhẹ | Không thoại; dùng im lặng và hành động trong khung. | 7 giây |
| Shot 02 | Cận evidence desk | Tilt từ khoảng trống sang giấy đã thu | Chỉ journal player có, không fullarchive bịa | Tay đặt vật chứng của mình | Đèn trung tính đọc được | Một beep xác nhận nguồn | Elias: All those places fit on the same wall. | 7 giây |
| Shot 03 | Trung First ngoài màn | Push chậm tới scar | Màn TEST01 ở sau nhưng không đổi identity player | First bước ra ánh lần đầu rõ | Viền ấm trên mặt mệt | Khoảng im trước lời nhận | Không thoại; dùng im lặng và hành động trong khung. | 7 giây |
| Shot 04 | Chủ quan control-records | Lùi về điểm review | Lối tới cửa cuối thấy được | Elias giữ tay khỏi console chờ choice | Không màu branch tốt/xấu | Hum nhẹ không thoại dồn | Không thoại; dùng im lặng và hành động trong khung. | 6 giây |

## C. Gameplay Sequence

Mandatory IDs/actions/positions lấy trực tiếp V2_LAYOUT. Chỉ current step nhận tương tác; ID trùng vị trí giữa các stage không cho nhảy bước. Không còn mẫu node-1/2/3 hoặc exit cố định cho mọi chapter.

| Đoạn | Mục tiêu | Hướng dẫn thực | Tương tác | Điều kiện hoàn thành | Chuyển đoạn | Fail / Retry |
| --- | --- | --- | --- | --- | --- | --- |
| Exploration | Đối chiếu đã thu với màn trial | Review record thật trong journal; không bịa archive đủ hoặc ép countgate | control-records/collected | Đối chiếu nguồn đã có, không auto cấp giấy | AI giải thích ngắn theo thao tác | Không thêm gate2docs; specificprops/prerequisites vẫn kiểm đúng |
| Puzzle | Xem11 mục đích theo thứ tự | So city/perception tới control/choice rồi gọi First | control-first/trial monitor | Đủ thứ tự V2 và identity original | First admission | Không chèn hospital/archive/orchard/school/convoyV1 |
| Discovery | Nghe First có động cơ phức tạp | Đọc admission và so hành trình | First reveal/dialogue | Hiểu bảo vệ không đồng nghĩa có quyền quyết định | Cho branch tự do | Không biến thành villain boss đơn giản |
| Threat | Chọn quyền lực và quan hệ | Trust hoặc reject hoặc control | control-decision | Lưu FirstChoice thật | Scene12 framing/thoại đổi | Không hidden score khóa final choices |
| Escape / confrontation | Mở cửa cuối | Tới control-door sau choice | control-door | Boundary hệ thống xác định, chưa hứa Earth sống | Only one line | Không xóa branch machine8 |
| Final reveal | Bước vào sự im lặng | Theo outro/Skip | outro | Lưu transition trực tiếp | White room12 | Giữ quyền erase/sacrifice/loop |

### Chuỗi action chính xác và anchor

| Thứ tự | Interaction ID | Action | Position / yêu cầu |
| --- | --- | --- | --- |
| 1 | control-records | review | [-9,1.2,10] |
| 2 | control-first | reveal | [9,1.2,-2] |
| 3 | control-decision | branch | [-8,1.2,-12] |
| 4 | control-door | open | [0,1.2,-22] |

Exit dùng getExitPosition(11) = [0,1.5,-22]. Spawn mặc định [0,1.7,19], nhưng vị trí player phải giữ nguyên khi camera cinematic chạy. Hint runtime: Review what you actually recovered; no invented complete archive is required. Trust, reject or take control: all three final A/B/C actions remain available.

## D. Environmental Storytelling

11monitor-purpose đúng canon V2; evidence desk chỉ record đã thu; admission First không excuse toàn trách nhiệm. Không giữ metric gate sharedacceptanceV1.

Bằng chứng journal dưới đây trùng nguyên văn runtime. Chỉ thêm journal sau nhặt/đọc đúng đối tượng. Chúng có thể optional, không tự biến thành gate số lượng. Phone/bell/scene evidence thuộc mandatory action không nhất thiết là paper pickup.

### c11-doc-1 — Eleven Trial Purposes

Position [-13,1.2,13], secret=false.

> 01 CITY: perception. 02 STATION: memory. 03 HOUSE: emotion. 04 OFFICE: identity. 05 PARK: observation. 06 LAB: self. 07 TEMPLE: death. 08 MACHINE: truth. 09 MIRRORS: copy. 10 APOCALYPSE: responsibility. 11 CONTROL: choice. None promises to restore the destroyed Earth. The twelfth door leaves the decision to the subject.

### c11-doc-2 — First Instance Admission

Position [13,1.2,-13], secret=true.

> I reached the end before the others and returned knowing the world was gone. I changed what they could see because I was afraid of what the full truth would do to them. Protecting them from pain became another way of controlling them. You may understand why I did it without agreeing to let me decide again.

Ảnh/vật chứng/âm/actor phải có hình hoặc hành động được kiểm riêng; text xuất hiện chưa chứng minh ảnh động hay scene đã làm. CCTV/phone dùng video local thật nếu có; fallback bắt buộc ghi reconstructed local scene, không giả video gameplay.

## E. Cinematic Events

| Event | Trigger | Camera | Điều khiển player | Sound | State sau |
| --- | --- | --- | --- | --- | --- |
| Mở | Transition trực tiếp từ chương trước, không hub | Shot B, camera riêng; giữ pose player | Tạm khóa movement nếu có track, giữ Skip/Pause; không reset vị trí | Nhiều ambience thu về hum nhẹ | Awake/establishing xong mới playing; không cấp step do xem phim |
| Giữa | control-first sau review bằng chứng; control-decision trước cửa | Màn11trial đúng thứ tự, review dùng evidence thật; First bước ra cho thấy nguyên bản và lời thú nhận không toàn tri. | Timeline actor vẫn chạy khi input khóa; Pause thật mới dt0 | Midpoint F, nhịp im theo canon | Giữ đúng current step; không thu document hoặc reward vì Skip |
| Cao trào | Đủ mandatory step và tới exit/trigger có điều kiện | Choice trust/reject/control đã lưu, final door mở với câu Only one of us may step through. | Chặn double interaction; Reduced Motion vẫn giữ action chính | Outro F rồi bridge H | Savev2/branch commit một lần; không chết trong khung mất điều khiển |

Event và shot là contract content đã author; scene phải animate tương ứng. Không lấy subtitle hoặc array event tồn tại làm bằng chứng action thực. Xem beat-matrix-v2 và owner handoff để biết beat còn partial/production-only.

## F. Dialogue

Nội dung trong game bằng tiếng Anh; toàn bộ câu runtime và các câu nhánh được ghi đầy đủ. Các speaker không bắt buộc có lồng tiếng: bản đầu có phụ đề, không nhận voice production.

| Speaker | Trigger / điều kiện | Dialogue đầy đủ |
| --- | --- | --- |
| Elias | intro 1; theo trigger E đúng nguyên nhân | All those places fit on the same wall. |
| System AI | midpoint 1; theo trigger E đúng nguyên nhân | Consciousness was uploaded when the real world was lost. The trials compare selves that can face the same truth. |
| The First | midpoint 2; theo trigger E đúng nguyên nhân | I was the first to pass through every trial. I knew what was left. I wanted to spare you the pain. |
| Elias | midpoint 3; theo trigger E đúng nguyên nhân | You kept me from the truth to protect me from it. |
| The First | outro 1; theo trigger E đúng nguyên nhân | Only one of us may step through. |
| Elias | outro 2; theo trigger E đúng nguyên nhân | Through the system’s boundary. Not into an unharmed Earth. |

Phone/record strings tại D và event-specific dialogue giữ nghĩa canon. Nếu runtime chưa dispatch đúng object/time, đó là gap tích hợp, không sửa câu/đổi trigger để che. First11/Machine8 chỉ đổi lời/framing liên quan, không đọc cả ba nhánh cùng lượt.

## G. Chapter Ending

- Sự kiện kết: Choice trust/reject/control đã lưu, final door mở với câu Only one of us may step through.
- Người chơi hiểu khác: Mười một phép thử có mục đích cụ thể; hiểu First không bắt buộc phải tin hoặc giao quyền cho anh.
- Cliffhanger runtime: Only one of us may step through the system’s final boundary.
- State/lựa chọn: first=trust|reject|control lưu thật, truyền12. Trust cạnh exit, reject xa hoặc qua kính, control framing quyền quyết định qua ánh/camera không thêm console vào white room. Machine8 vẫn có hậu quả, cả3finalchoices luôn sẵn.
- Machine choice key chính xác choices["machine-8"] = shutdown/restart/deeper; First choices["first-11"] = trust/reject/control. Mirror save.branches theo state API. Không dùng điểm ẩn để khóa erase/sacrifice/loop.
- Save version2/key riêng0.1; chỉ New Game rõ ràng mới xóa history. Retry theo checkpoint không nhân reward, cinematic/credits Skip không bỏ event cuối hoặc tự đổi quyết định. Chưa kiểm input thật thì ghi partial.

## H. Transition

- Hình/âm nối trực tiếp: Hum control giảm về im hoàn toàn trước phòng trắng. Cửa final lấp khung, khoảng trắng giữ ghế/First, không overlay HUD.
- State: complete chapter → savev2 hợp lệ → scene kế, giữ settings/earned evidence/branches. Không hub chọn12màn giữa mọi chương; hành lang12cửa là cảnh cuối1 riêng.
- Giữ player pose khi camera điện ảnh chạy; dispose scene/audio cũ ở owner, scene mới có support an toàn trước trả input. Pause dt0 cả timeline; cinematic dt vẫn chạy actor/world. Reduced Motion static nhưng không bỏ clue.
- Kiểm chứng cần QA: route/action theo bảngC, optional riêng, death/retry/reload, Skip xem hết cùng checkpoint; không fabricated save/teleport. Chapter12 có đủ ba ending và credits/postcredit/Loopcity bằng control thật.
