# 01 — The City Without People

> Canon 0.2.0, BUILD-V2-01. Thay hồ sơ chương 0.1.0 đang hoạt động; bản cũ chỉ ở ZIP nguồn đã chốt. Nội dung được author, chưa tự chứng nhận đầy đủ scene/camera/cơ chế hoặc hành trình app.

## A. Chapter Identity

- Chương I / theme city / mechanic awakening.
- Bối cảnh: Khu phố hiện đại mở nhỏ: quảng trường, bus stop/bus mở cửa, store, office, fountain và tháp.
- Cảm xúc: Mất phương hướng, bị gọi tên, tò mò buộc tới tháp.
- Câu hỏi: Ai đã gửi tin nhắn bằng tên của người vừa mất tên?
- Objective runtime: Explore the empty city, read the phone inside the bus, and follow the lights into the tower.
- Bí mật dành đội: The sender and rooftop figure suggest another Elias; the empty city and 03:17 remain unexplained.
- Hiểu lầm thay đổi: Con đường ra khỏi thành phố không dẫn ra ngoài; nó trả về tháp, và giọng gọi biết mình.
- Full dự kiến: 35–45 phút. Playable0.2 mục tiêu: 6–10 phút, **chưa đo thực tế**. Mục tiêu không phải thời lượng đã nghiệm thu.
- Phạm vi dữ liệu đã xuất: 3 mandatory step, 2 journal evidence, stage cinematics/thoại và transition; các beat vật lý/actor cần kiểm theo beat-matrix-v2.

## B. Opening Cinematic

Bốn shot mở đầy đủ trường dưới đây là chỉ dẫn shot production. Runtime dùng cinematic event đúng nguyên nhân; không kích chuông/album/shatter sớm chỉ để làm opening. Track camera, nhân vật thủ tục và phụ đề không được nhận thành mocap/voice acting. Reduced Motion giữ essential beat với khung tĩnh; Skip đi cùng checkpoint.

| Shot number | Camera angle | Camera movement | Environment | Character animation | Lighting | Sound | Dialogue | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shot 01 | Chủ quan sát mặt đường | Sau input E/W/Space mới tilt từ ướt lên skyline | Cửa sổ cao tầng tối, bus mở | Elias tự chống tay đứng khi người chơi bắt đầu | Đường cyan, tháp hổ phách xa | Thở, kim loại rơi, còi xa; chưa nhạc | Không thoại; dùng im lặng và hành động trong khung. | 7 giây |
| Shot 02 | Toàn ngang bus stop | Dolly theo Elias vừa đứng | Fountain/store/office thành landmark đọc được | Tay còn run, không tutorial che khung | Điện thoại sáng trong bus tối | Còi rút xa, giày trên nước | Elias: Where is everyone? | 6 giây |
| Shot 03 | Cận ghế bus | Push vào hàng điện thoại | Hàng chục màn cùng 03:17 | Elias nghiêng xem một màn chưa chạm | Ánh màn lên tay, không flash | Một rung điện thoại đơn độc | Không thoại; dùng im lặng và hành động trong khung. | 6 giây |
| Shot 04 | Chủ quan hướng tháp | Pan từ phố trống về đường sáng | Đèn chưa bật hết, lối optional thấy được | Elias hạ tay nhận điều khiển | Pool sáng đường đi rõ | Ambience city nhẹ rồi khoảng im | Không thoại; dùng im lặng và hành động trong khung. | 6 giây |

## C. Gameplay Sequence

Mandatory IDs/actions/positions lấy trực tiếp V2_LAYOUT. Chỉ current step nhận tương tác; ID trùng vị trí giữa các stage không cho nhảy bước. Không còn mẫu node-1/2/3 hoặc exit cố định cho mọi chapter.

| Đoạn | Mục tiêu | Hướng dẫn thực | Tương tác | Điều kiện hoàn thành | Chuyển đoạn | Fail / Retry |
| --- | --- | --- | --- | --- | --- | --- |
| Exploration | Tự thức dậy và định hướng | Sau black nhấn E/W/Space để đứng, rồi đi vài bước mới trợ giúp nhẹ | awake player input, city landmarks | Đứng từ input thực và được điều khiển | Đi tới bus | Không autointro stand-up hoặc hub/tutorial ngay khung đầu |
| Puzzle | Đọc tin và thử đường ra | Chạm phone, xem hai message; quay về hướng ra phố nếu muốn | phone, city loop | Hai tin đúng thứ tự; đường rời trả về landmark có dấu | Đèn tháp bắt đầu gọi | Không khóa optional sau đọc phone, không nói loop là lỗi map |
| Discovery | Tìm ký ức tự chọn | Vào store lấy ảnh, office xem TEST01 | photo, terminal | Chỉ bằng chứng thực thu vào journal | Quay quảng trường theo ý người chơi | Bỏ cả hai vẫn tới được tháp |
| Threat | Cảm giác bị dẫn đường | Tiến gần tháp, quay lại để thấy đèn đã đổi | approach tower event | Ambience giảm, đèn tuần tự có nhân quả khoảng cách | Loa gọi tên | Không jumpscare/death cưỡng ép đoạn làm quen |
| Escape / confrontation | Qua hành lang mười hai cửa | Vào tháp, đi qua cửa đầu tự mở | corridor12doors, first door | Đã có hành lang 3D và di chuyển qua ngưỡng | Shot nhìn lại rooftop | Không đổi sang menu chọn chương |
| Final reveal | Thấy người giống mình trên mái | Theo camera hoặc Skip có cùng checkpoint | rooftop double, outro | Event kết, lưu chương1 | Ga lạnh chapter2 | Skip không bỏ hai optional đã lưu |

### Chuỗi action chính xác và anchor

| Thứ tự | Interaction ID | Action | Position / yêu cầu |
| --- | --- | --- | --- |
| 1 | city-phone | read | [-8,1.2,11] |
| 2 | city-tower | enter | [0,1.2,-7] |
| 3 | city-corridor | walk | [0,1.2,-18] |

Exit dùng getExitPosition(1) = [0,1.5,-22]. Spawn mặc định [0,1.7,19], nhưng vị trí player phải giữ nguyên khi camera cinematic chạy. Hint runtime: The bus doors are open. You may explore the shop and office before entering the tower. Follow changes in the streetlights if the streets bring you back.

RootM1: sau khung black, E/W/Space mới bắt đầu đứng; không tự play stand-up. Hint trễ sau input; optional store/office độc lập, không evidence gate tower.

## D. Environmental Storytelling

Ảnh mất mặt cha ở store, terminal TEST01 ở office, xe bus đầy phone, mọi cửa sổ tầng cao tối. Fountain không người; dấu ướt quay về cùng vỉa hè. Không kể thảm họa trong intro.

Bằng chứng journal dưới đây trùng nguyên văn runtime. Chỉ thêm journal sau nhặt/đọc đúng đối tượng. Chúng có thể optional, không tự biến thành gate số lượng. Phone/bell/scene evidence thuộc mandatory action không nhất thiết là paper pickup.

### c01-doc-1 — Torn Family Photograph

Position [-14,1.2,4], secret=false.

> A woman and a child stand outside the convenience store. The father has been torn out of the photograph, leaving the edge of a dark sleeve. A thumb has rubbed the torn edge smooth. On the back: Keep a place for him. There is no readable name.

### c01-doc-2 — Office Terminal — PROJECT ELIAS

Position [13,1.2,-4], secret=true.

> PROJECT ELIAS — TEST 01. Session status: awaiting arrival. The screen wakes when you approach, though the office tower above is dark. A route preview shows the square, the bus stop, the fountain and the tower; every outward route returns to the same block.

### Điện thoại bắt buộc — bằng chứng tại chỗ, không thay hai optional

> FROM: ELIAS. Do not enter the tower. / Do not trust the voice calling you.

Các phone bus cùng03:17. Hai tin là action city-phone; c01-doc-1 vẫn là shop photo và c01-doc-2 là office computer theo contract.

Ảnh/vật chứng/âm/actor phải có hình hoặc hành động được kiểm riêng; text xuất hiện chưa chứng minh ảnh động hay scene đã làm. CCTV/phone dùng video local thật nếu có; fallback bắt buộc ghi reconstructed local scene, không giả video gameplay.

## E. Cinematic Events

| Event | Trigger | Camera | Điều khiển player | Sound | State sau |
| --- | --- | --- | --- | --- | --- |
| Mở | Sau black và input E/W/Space | Shot B, camera riêng; giữ pose player | Tạm khóa movement nếu có track, giữ Skip/Pause; không reset vị trí | Thở, kim loại rơi, còi xa; chưa nhạc | Awake/establishing xong mới playing; không cấp step do xem phim |
| Giữa | city-phone đúng read; tower-lights ở city-tower, không đợi progress/2 | Điện thoại hiện tin thứ hai khi tin đầu đã đọc; tiếng rung ngừng, có thể quay lại store/office. | Timeline actor vẫn chạy khi input khóa; Pause thật mới dt0 | Midpoint F, nhịp im theo canon | Giữ đúng current step; không thu document hoặc reward vì Skip |
| Cao trào | Đủ mandatory step và tới exit/trigger có điều kiện | Đèn dẫn vào corridor12doors, cửa đầu tự mở; camera nhìn lại thành phố và silhouette Elias trên mái. | Chặn double interaction; Reduced Motion vẫn giữ action chính | Outro F rồi bridge H | Savev2/branch commit một lần; không chết trong khung mất điều khiển |

Event và shot là contract content đã author; scene phải animate tương ứng. Không lấy subtitle hoặc array event tồn tại làm bằng chứng action thực. Xem beat-matrix-v2 và owner handoff để biết beat còn partial/production-only.

## F. Dialogue

Nội dung trong game bằng tiếng Anh; toàn bộ câu runtime và các câu nhánh được ghi đầy đủ. Các speaker không bắt buộc có lồng tiếng: bản đầu có phụ đề, không nhận voice production.

| Speaker | Trigger / điều kiện | Dialogue đầy đủ |
| --- | --- | --- |
| Elias | intro 1; theo trigger E đúng nguyên nhân | Where is everyone? |
| Phone — sender: Elias | midpoint 1; theo trigger E đúng nguyên nhân | Do not enter the tower. |
| Phone — sender: Elias | midpoint 2; theo trigger E đúng nguyên nhân | Do not trust the voice calling you. |
| Public Address | outro 1; theo trigger E đúng nguyên nhân | Elias. You are late. |
| Elias | outro 2; theo trigger E đúng nguyên nhân | Who is that on the roof? |

Phone/record strings tại D và event-specific dialogue giữ nghĩa canon. Nếu runtime chưa dispatch đúng object/time, đó là gap tích hợp, không sửa câu/đổi trigger để che. First11/Machine8 chỉ đổi lời/framing liên quan, không đọc cả ba nhánh cùng lượt.

## G. Chapter Ending

- Sự kiện kết: Đèn dẫn vào corridor12doors, cửa đầu tự mở; camera nhìn lại thành phố và silhouette Elias trên mái.
- Người chơi hiểu khác: Con đường ra khỏi thành phố không dẫn ra ngoài; nó trả về tháp, và giọng gọi biết mình.
- Cliffhanger runtime: A figure with your shape watches from the roof as the first of twelve doors opens.
- State/lựa chọn: Thu phone/ảnh/terminal riêng bằng ID thực. Optional không gate exit. Complete1 mở trực tiếp2, không hub. Không gán nghĩa 03:17 hoặc xác nhận ai trên mái.
- Save version2/key riêng0.1; chỉ New Game rõ ràng mới xóa history. Retry theo checkpoint không nhân reward, cinematic/credits Skip không bỏ event cuối hoặc tự đổi quyết định. Chưa kiểm input thật thì ghi partial.

## H. Transition

- Hình/âm nối trực tiếp: Tiếng kim loại cổng thành cửa ga, sáng tháp tắt thành đèn huỳnh quang lạnh. Đường đi qua cửa đầu nối thẳng platform2, giữ cảnh rooftop như câu hỏi.
- State: complete chapter → savev2 hợp lệ → scene kế, giữ settings/earned evidence/branches. Không hub chọn12màn giữa mọi chương; hành lang12cửa là cảnh cuối1 riêng.
- Giữ player pose khi camera điện ảnh chạy; dispose scene/audio cũ ở owner, scene mới có support an toàn trước trả input. Pause dt0 cả timeline; cinematic dt vẫn chạy actor/world. Reduced Motion static nhưng không bỏ clue.
- Kiểm chứng cần QA: route/action theo bảngC, optional riêng, death/retry/reload, Skip xem hết cùng checkpoint; không fabricated save/teleport. Chapter12 có đủ ba ending và credits/postcredit/Loopcity bằng control thật.
