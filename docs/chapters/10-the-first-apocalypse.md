# 10 — The First Apocalypse

> Canon 0.2.0, BUILD-V2-01. Thay hồ sơ chương 0.1.0 đang hoạt động; bản cũ chỉ ở ZIP nguồn đã chốt. Nội dung được author, chưa tự chứng nhận đầy đủ scene/camera/cơ chế hoặc hành trình app.

## A. Chapter Identity

- Chương X / theme apocalypse / mechanic collapse.
- Bối cảnh: City1 với bus stop/fountain/tower giữ vị trí nhận diện, trời đỏ, sập đổ và sóng năng lượng.
- Cảm xúc: Tội lỗi trực tiếp, chạy trong ký ức không thể cứu lại.
- Câu hỏi: Vì sao Elias đã nhấn nút gây thảm họa khi muốn cứu tất cả?
- Objective runtime: Recover the activation record, relive the failed rescue attempt, and outrun the collapsing route to witness the rooftop decision.
- Bí mật dành đội: Elias activated the system to save humanity; its failure destroyed the real world, while the simulation retained surviving consciousnesses.
- Hiểu lầm thay đổi: Ý định cứu người không khiến Elias vô can đối với hành động kích hoạt và hậu quả.
- Full dự kiến: 45–60 phút. Playable0.2 mục tiêu: 8–13 phút, **chưa đo thực tế**. Mục tiêu không phải thời lượng đã nghiệm thu.
- Phạm vi dữ liệu đã xuất: 4 mandatory step, 2 journal evidence, stage cinematics/thoại và transition; các beat vật lý/actor cần kiểm theo beat-matrix-v2.

## B. Opening Cinematic

Bốn shot mở đầy đủ trường dưới đây là chỉ dẫn shot production. Runtime dùng cinematic event đúng nguyên nhân; không kích chuông/album/shatter sớm chỉ để làm opening. Track camera, nhân vật thủ tục và phụ đề không được nhận thành mocap/voice acting. Reduced Motion giữ essential beat với khung tĩnh; Skip đi cùng checkpoint.

| Shot number | Camera angle | Camera movement | Environment | Character animation | Lighting | Sound | Dialogue | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shot 01 | Toàn city landmark | Match-cut từ gương rồi dolly | Bus/fountain/tower như1 nhưng trời đỏ | Elias giật tay nhận ra nơi | Đỏ trời, route an toàn vàng | Còi evacuate quen từ1 | Không thoại; dùng im lặng và hành động trong khung. | 7 giây |
| Shot 02 | Cận activation memory | Pan lab vào nút đỏ | Lab/warning/evac chuỗi hình 3D | Tay Elias trên control, không tay người lạ | Ánh warning đọc chữ | Authorization nói đúng tên | Elias: The fountain. The bus. This is the city before the silence. | 7 giây |
| Shot 03 | Toàn mặt phố sập | Crane giữ đường trước rõ | Xe hất, công trình gãy sau tuyến | Elias co người tránh bụi | Hạt/sương không che support | Sóng trầm tới gần | Không thoại; dùng im lặng và hành động trong khung. | 6 giây |
| Shot 04 | Chủ quan record đầu | Lùi về bờ checkpoint | Đèn evacuate chỉ tuyến chân | Tay hạ để tự chạy | Không camera shake khi reduced | Còi giảm đủ nghe bước | Không thoại; dùng im lặng và hành động trong khung. | 6 giây |

## C. Gameplay Sequence

Mandatory IDs/actions/positions lấy trực tiếp V2_LAYOUT. Chỉ current step nhận tương tác; ID trùng vị trí giữa các stage không cho nhảy bước. Không còn mẫu node-1/2/3 hoặc exit cố định cho mọi chapter.

| Đoạn | Mục tiêu | Hướng dẫn thực | Tương tác | Điều kiện hoàn thành | Chuyển đoạn | Fail / Retry |
| --- | --- | --- | --- | --- | --- | --- |
| Exploration | Nhận city cũ trong ngày hủy diệt | Đọc incident chain, nhìn bus/fountain/tower | apocalypse-record | Liên hệ city1 không chỉ palette mới | Tới switch memory | Không giữ arc vô can cũ |
| Puzzle | Chứng kiến kích hoạt | Tương tác switch tái hiện hành động Elias trong ký ức | apocalypse-switch | Authorization/lỗi/sóng liên kết rõ | Bắt đầu escape70s | Không hiểu đang có nút cứu lại quá khứ |
| Discovery | Đọc chuỗi lab/warning/evac | Quan sát ký ức từng phần và log | memory events/roof log | Biết động cơ cứu và lỗi gây hủy diệt | Sóng ép tuyến tiến | Không phán mọi chuyện do người khác |
| Threat | Chạy khỏi đoạn đường sập | WASD theo support hiện, tránh vùng collapse theo thời gian | apocalypse-run/energy wave | Tới checkpoint trước thời hạn | Lối mái mở | Death Retry có mốc công bằng; camera không che action |
| Escape / confrontation | Lên mái và nhìn bản khác | Tới apocalypse-roof | roof/button double | Model thực nhấn nút giữa skyline quen | Đối thoại vì sao | Không yêu cầu nhảy vào khoảng vô support |
| Final reveal | Chấp nhận chuỗi nguyên nhân | Nghe First trả lời động cơ | outro | Nối incident chứng cứ chứ không xóa tội | Control11 | Skip vẫn lưu bằng chứng/progression |

### Chuỗi action chính xác và anchor

| Thứ tự | Interaction ID | Action | Position / yêu cầu |
| --- | --- | --- | --- |
| 1 | apocalypse-record | read | [-8,1.2,11] |
| 2 | apocalypse-switch | activate | [9,1.2,2] |
| 3 | apocalypse-run | escape | [-8,1.2,-10] |
| 4 | apocalypse-roof | witness | [0,1.2,-22] |

Exit dùng getExitPosition(10) = [0,1.5,-22]. Spawn mặc định [0,1.7,19], nhưng vị trí player phải giữ nguyên khi camera cinematic chạy. Hint runtime: Follow the evacuation lights after activation. The collapse has checkpoints; keep moving along visible support and remember the fountain and tower from the empty city.

## D. Environmental Storytelling

Incident chain nêu rõ activation/failure/destruction/preserved consciousness. Landmark city1 tái dùng recognizable; rooftop payoff khép dấu gieo trước.

Bằng chứng journal dưới đây trùng nguyên văn runtime. Chỉ thêm journal sau nhặt/đọc đúng đối tượng. Chúng có thể optional, không tự biến thành gate số lượng. Phone/bell/scene evidence thuộc mandatory action không nhất thiết là paper pickup.

### c10-doc-1 — Activation Incident Chain

Position [-13,1.2,13], secret=false.

> Operator Elias activated the consciousness-protection system in an attempt to save humanity. The system failed during activation. The resulting energy cascade destroyed the real world. Surviving consciousness patterns were retained inside the simulation. Do not rewrite this incident as an unrelated disaster Elias merely witnessed. Authorization and consequence belong to the same chain.

### c10-doc-2 — Evacuation and Roof Log

Position [13,1.2,-13], secret=true.

> Warning acknowledged. Evacuation incomplete. Red control released by Elias. External survival failed after the energy wave. A roof camera records a man with Elias’s face pressing the control while the bus below rises on the shock front. The earlier city view preserved this same rooftop silhouette from behind.

Ảnh/vật chứng/âm/actor phải có hình hoặc hành động được kiểm riêng; text xuất hiện chưa chứng minh ảnh động hay scene đã làm. CCTV/phone dùng video local thật nếu có; fallback bắt buộc ghi reconstructed local scene, không giả video gameplay.

## E. Cinematic Events

| Event | Trigger | Camera | Điều khiển player | Sound | State sau |
| --- | --- | --- | --- | --- | --- |
| Mở | Transition trực tiếp từ chương trước, không hub | Shot B, camera riêng; giữ pose player | Tạm khóa movement nếu có track, giữ Skip/Pause; không reset vị trí | Còi evacuate quen từ1 | Awake/establishing xong mới playing; không cấp step do xem phim |
| Giữa | apocalypse-switch mới bắt đầu escape70s; rooftop sau run thực | Ký ức nối lab→authorization Elias→warning→evac→nút đỏ→cascade; không tách thảm họa thành sự kiện ngoài hệ thống. | Timeline actor vẫn chạy khi input khóa; Pause thật mới dt0 | Midpoint F, nhịp im theo canon | Giữ đúng current step; không thu document hoặc reward vì Skip |
| Cao trào | Đủ mandatory step và tới exit/trigger có điều kiện | Trên mái, một Elias khác nhấn nút đúng silhouette chapter1; Elias hỏi vì sao và First trả lời muốn cứu mọi người. | Chặn double interaction; Reduced Motion vẫn giữ action chính | Outro F rồi bridge H | Savev2/branch commit một lần; không chết trong khung mất điều khiển |

Event và shot là contract content đã author; scene phải animate tương ứng. Không lấy subtitle hoặc array event tồn tại làm bằng chứng action thực. Xem beat-matrix-v2 và owner handoff để biết beat còn partial/production-only.

## F. Dialogue

Nội dung trong game bằng tiếng Anh; toàn bộ câu runtime và các câu nhánh được ghi đầy đủ. Các speaker không bắt buộc có lồng tiếng: bản đầu có phụ đề, không nhận voice production.

| Speaker | Trigger / điều kiện | Dialogue đầy đủ |
| --- | --- | --- |
| Elias | intro 1; theo trigger E đúng nguyên nhân | The fountain. The bus. This is the city before the silence. |
| Emergency Recording | midpoint 1; theo trigger E đúng nguyên nhân | SYSTEM ACTIVATION AUTHORIZED: ELIAS. |
| Elias | midpoint 2; theo trigger E đúng nguyên nhân | I turned it on. The failure spread from the system. |
| Elias | outro 1; theo trigger E đúng nguyên nhân | Why did I do that? |
| The First | outro 2; theo trigger E đúng nguyên nhân | Because you wanted to save everyone. |

Phone/record strings tại D và event-specific dialogue giữ nghĩa canon. Nếu runtime chưa dispatch đúng object/time, đó là gap tích hợp, không sửa câu/đổi trigger để che. First11/Machine8 chỉ đổi lời/framing liên quan, không đọc cả ba nhánh cùng lượt.

## G. Chapter Ending

- Sự kiện kết: Trên mái, một Elias khác nhấn nút đúng silhouette chapter1; Elias hỏi vì sao và First trả lời muốn cứu mọi người.
- Người chơi hiểu khác: Ý định cứu người không khiến Elias vô can đối với hành động kích hoạt và hậu quả.
- Cliffhanger runtime: A double on the roof presses the button you remember activating.
- State/lựa chọn: Choice machine8 tiếp tục phản qua cảnh máy/monitor; không thay sự thật causality10. Escape70s và checkpoints kiểm thật. Complete10 vào control11; không mở finalending ngay.
- Machine choice key chính xác choices["machine-8"] = shutdown/restart/deeper; First choices["first-11"] = trust/reject/control. Mirror save.branches theo state API. Không dùng điểm ẩn để khóa erase/sacrifice/loop.
- Save version2/key riêng0.1; chỉ New Game rõ ràng mới xóa history. Retry theo checkpoint không nhân reward, cinematic/credits Skip không bỏ event cuối hoặc tự đổi quyết định. Chưa kiểm input thật thì ghi partial.

## H. Transition

- Hình/âm nối trực tiếp: Sóng đỏ freeze thành ảnh trên màn control11. Còi tắt thành một âm monitor, camera không đưa tới thế giới còn sống.
- State: complete chapter → savev2 hợp lệ → scene kế, giữ settings/earned evidence/branches. Không hub chọn12màn giữa mọi chương; hành lang12cửa là cảnh cuối1 riêng.
- Giữ player pose khi camera điện ảnh chạy; dispose scene/audio cũ ở owner, scene mới có support an toàn trước trả input. Pause dt0 cả timeline; cinematic dt vẫn chạy actor/world. Reduced Motion static nhưng không bỏ clue.
- Kiểm chứng cần QA: route/action theo bảngC, optional riêng, death/retry/reload, Skip xem hết cùng checkpoint; không fabricated save/teleport. Chapter12 có đủ ba ending và credits/postcredit/Loopcity bằng control thật.
