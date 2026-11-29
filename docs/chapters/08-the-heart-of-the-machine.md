# 08 — The Heart of the Machine

> Canon 0.2.0, BUILD-V2-01. Thay hồ sơ chương 0.1.0 đang hoạt động; bản cũ chỉ ở ZIP nguồn đã chốt. Nội dung được author, chưa tự chứng nhận đầy đủ scene/camera/cơ chế hoặc hành trình app.

## A. Chapter Identity

- Chương VIII / theme machine / mechanic systems.
- Bối cảnh: Dưới tháp, kiến trúc cổ chuyển máy/ống khổng lồ nhịp tim, ba subsystem và Reality Access.
- Cảm xúc: Nhận sự thật từng phần, lựa chọn dưới quá tải.
- Câu hỏi: The First đã cố ngăn điều gì, và chiếc máy còn cố cứu ai?
- Objective runtime: Restore energy, cooling and control through their separate mechanisms, then choose how to handle the overloaded machine.
- Bí mật dành đội: The machine finds no surviving external world. Elias’s wish to save people does not erase responsibility.
- Hiểu lầm thay đổi: Hệ thống không đang tìm đường tới một hành tinh vẫn còn sống; lựa chọn máy đổi điều người chơi sẽ thấy tiếp.
- Full dự kiến: 40–55 phút. Playable0.2 mục tiêu: 8–12 phút, **chưa đo thực tế**. Mục tiêu không phải thời lượng đã nghiệm thu.
- Phạm vi dữ liệu đã xuất: 4 mandatory step, 2 journal evidence, stage cinematics/thoại và transition; các beat vật lý/actor cần kiểm theo beat-matrix-v2.

## B. Opening Cinematic

Bốn shot mở đầy đủ trường dưới đây là chỉ dẫn shot production. Runtime dùng cinematic event đúng nguyên nhân; không kích chuông/album/shatter sớm chỉ để làm opening. Track camera, nhân vật thủ tục và phụ đề không được nhận thành mocap/voice acting. Reduced Motion giữ essential beat với khung tĩnh; Skip đi cùng checkpoint.

| Shot number | Camera angle | Camera movement | Environment | Character animation | Lighting | Sound | Dialogue | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shot 01 | Toàn shaft dưới tháp | Dolly xuống tuyến có bờ | Đá cổ mọc ống, máy tim giữa | Elias bám lan can rồi buông | Đỏ sâu, dải cyan đọc lối | Nhịp tim máy thay chuông | Không thoại; dùng im lặng và hành động trong khung. | 7 giây |
| Shot 02 | Cận energy/cooling/control | Pan ba nhánh | Mỗi hệ shape khác | Tay theo nhãn trước chạm | Đèn từng subsystem tắt | Ba rhythm chưa khớp | Elias: The stone is growing pipes. | 7 giây |
| Shot 03 | Trung The First sau ống | Push nhẹ không che route | Silhouette scar quen ở khoảng tối | First nâng tay như ngăn từ xa | Viền vàng giữ mặt tối | Nhịp máy hụt khi First thở | Elias: That rhythm is coming from the whole tower. | 6 giây |
| Shot 04 | Chủ quan energy đầu | Lùi về điểm interaction | Lối tới overload console rõ | Elias hạ tay tự quyết | Vạch timing có shape | Hum thấp, không max volume | Không thoại; dùng im lặng và hành động trong khung. | 6 giây |

## C. Gameplay Sequence

Mandatory IDs/actions/positions lấy trực tiếp V2_LAYOUT. Chỉ current step nhận tương tác; ID trùng vị trí giữa các stage không cho nhảy bước. Không còn mẫu node-1/2/3 hoặc exit cố định cho mọi chapter.

| Đoạn | Mục tiêu | Hướng dẫn thực | Tương tác | Điều kiện hoàn thành | Chuyển đoạn | Fail / Retry |
| --- | --- | --- | --- | --- | --- | --- |
| Exploration | Đọc mục tiêu phục hồi | Khảo sát ba hệ và journal | machine-energy/board | Phân biệt ba kiểu control | Giải energy | Không skip hai hệ bằng chọn menu cuối |
| Puzzle | Phục hồi ba subsystem khác | Energy chọn101; cooling hold3s; control sync modulo4<1.5 | machine-energy/cooling/control | Scene/âm/three systems đổi độc lập | First xuất hiện trước quyết định | Sai pattern/timing cho thử; rời control ngừng hold |
| Discovery | Đối chiếu động cơ với lời First | Đọc prevention log, nghe ba câu | First event/journal | Hiểu muốn cứu không bảo đảm thành công | Máy quá tải | Không tha trách nhiệm Elias trước chapter10 |
| Threat | Giữ bình tĩnh khi overload | Nhìn chỉ báo, không phạt lựa chọn bằng jump scare | overload systems | Lối và UI còn đọc | Cho machine branch | Cinematic giữ hoạt ảnh nhưng dừng hazard khi khóa người |
| Escape / confrontation | Chọn cách đối xử với máy | Shutdown hoặc restart hoặc deeper | machine-decision | Lưu branch thật trước rời scene | Đèn/monitor/heartbeat đổi và truyền9–12 | Tất cả nhánh vẫn đi tiếp và cuối có A/B/C |
| Final reveal | Đọc cảnh báo thế giới mất | Tới Reality Access | outro/exit | Hai dòng đúng thứ tự | Nối mirror9 | Không cảnh thiên nhiên hồi sinh mâu thuẫn |

### Chuỗi action chính xác và anchor

| Thứ tự | Interaction ID | Action | Position / yêu cầu |
| --- | --- | --- | --- |
| 1 | machine-energy | 101 | [-10,1.2,10] |
| 2 | machine-cooling | cool | [9,1.2,2] |
| 3 | machine-control | sync | [-8,1.2,-8] |
| 4 | machine-decision | branch | [0,1.2,-20] |

Exit dùng getExitPosition(8) = [0,1.5,-22]. Spawn mặc định [0,1.7,19], nhưng vị trí player phải giữ nguyên khi camera cinematic chạy. Hint runtime: Route energy to 1–0–1, hold the cooling control for three seconds, and synchronize control during its marked window. Your shutdown, restart or deeper choice will remain visible later.

## D. Environmental Storytelling

Journal không nói Elias vô can, board ba cơ chế riêng, cảnh báo không có world sống. Những dấu authorization gieo trước chuỗi nguyên nhân chapter10.

Bằng chứng journal dưới đây trùng nguyên văn runtime. Chỉ thêm journal sau nhặt/đọc đúng đối tượng. Chúng có thể optional, không tự biến thành gate số lượng. Phone/bell/scene evidence thuộc mandatory action không nhất thiết là paper pickup.

### c08-doc-1 — Emergency Prevention Journal

Position [-13,1.2,13], secret=false.

> I built the protection sequence to keep people alive through the approaching failure. The warnings keep returning with my own authorization attached. Intention is not evidence of success. Preserve the incident chain even if the person who signed it begs you to remove his name. The missing activation record is routed to the city archive.

### c08-doc-2 — Three-System Recovery Board

Position [13,1.2,-13], secret=true.

> ENERGY: route the outside feeds on and the middle feed off, 1–0–1. COOLING: hold the valve until the three-second purge completes. CONTROL: synchronize inside the marked pulse window. Restoring one subsystem does not stand in for the other two. The final allocation is shutdown, restart or proceed deeper.

Ảnh/vật chứng/âm/actor phải có hình hoặc hành động được kiểm riêng; text xuất hiện chưa chứng minh ảnh động hay scene đã làm. CCTV/phone dùng video local thật nếu có; fallback bắt buộc ghi reconstructed local scene, không giả video gameplay.

## E. Cinematic Events

| Event | Trigger | Camera | Điều khiển player | Sound | State sau |
| --- | --- | --- | --- | --- | --- |
| Mở | Transition trực tiếp từ chương trước, không hub | Shot B, camera riêng; giữ pose player | Tạm khóa movement nếu có track, giữ Skip/Pause; không reset vị trí | Nhịp tim máy thay chuông | Awake/establishing xong mới playing; không cấp step do xem phim |
| Giữa | machine-control xong và trước machine-decision; branch tác động cảnh9–12 | Ba subsystem được khôi phục với hiệu ứng riêng; First đứng nơi máy che một phần và nói ba câu, không công bố danh tính đầy đủ. | Timeline actor vẫn chạy khi input khóa; Pause thật mới dt0 | Midpoint F, nhịp im theo canon | Giữ đúng current step; không thu document hoặc reward vì Skip |
| Cao trào | Đủ mandatory step và tới exit/trigger có điều kiện | Overload nhận branch, cửa REALITY ACCESS sáng với cảnh báo NO SURVIVING WORLD DETECTED; branch đổi ánh/nhịp về sau. | Chặn double interaction; Reduced Motion vẫn giữ action chính | Outro F rồi bridge H | Savev2/branch commit một lần; không chết trong khung mất điều khiển |

Event và shot là contract content đã author; scene phải animate tương ứng. Không lấy subtitle hoặc array event tồn tại làm bằng chứng action thực. Xem beat-matrix-v2 và owner handoff để biết beat còn partial/production-only.

## F. Dialogue

Nội dung trong game bằng tiếng Anh; toàn bộ câu runtime và các câu nhánh được ghi đầy đủ. Các speaker không bắt buộc có lồng tiếng: bản đầu có phụ đề, không nhận voice production.

| Speaker | Trigger / điều kiện | Dialogue đầy đủ |
| --- | --- | --- |
| Elias | intro 1; theo trigger E đúng nguyên nhân | The stone is growing pipes. |
| Elias | intro 2; theo trigger E đúng nguyên nhân | That rhythm is coming from the whole tower. |
| The First | midpoint 1; theo trigger E đúng nguyên nhân | I tried to stop you. |
| Elias | midpoint 2; theo trigger E đúng nguyên nhân | Who are you? |
| The First | midpoint 3; theo trigger E đúng nguyên nhân | You already know the answer. |
| Access Console | outro 1; theo trigger E đúng nguyên nhân | REALITY ACCESS. |
| Access Console | outro 2; theo trigger E đúng nguyên nhân | NO SURVIVING WORLD DETECTED. |
| Elias | outro 3; theo trigger E đúng nguyên nhân | Then what have we been trying to reach? |

Phone/record strings tại D và event-specific dialogue giữ nghĩa canon. Nếu runtime chưa dispatch đúng object/time, đó là gap tích hợp, không sửa câu/đổi trigger để che. First11/Machine8 chỉ đổi lời/framing liên quan, không đọc cả ba nhánh cùng lượt.

## G. Chapter Ending

- Sự kiện kết: Overload nhận branch, cửa REALITY ACCESS sáng với cảnh báo NO SURVIVING WORLD DETECTED; branch đổi ánh/nhịp về sau.
- Người chơi hiểu khác: Hệ thống không đang tìm đường tới một hành tinh vẫn còn sống; lựa chọn máy đổi điều người chơi sẽ thấy tiếp.
- Cliffhanger runtime: REALITY ACCESS. NO SURVIVING WORLD DETECTED.
- State/lựa chọn: machine=shutdown|restart|deeper lưu thật. Chapter9–12: shutdown auxiliary tối/đỏ; restart amber reboot; deeper cyan heartbeat. Không chỉ cộng điểm ẩn; không khóa cuối A/B/C. Complete8 vào9.
- Machine choice key chính xác choices["machine-8"] = shutdown/restart/deeper; First choices["first-11"] = trust/reject/control. Mirror save.branches theo state API. Không dùng điểm ẩn để khóa erase/sacrifice/loop.
- Save version2/key riêng0.1; chỉ New Game rõ ràng mới xóa history. Retry theo checkpoint không nhân reward, cinematic/credits Skip không bỏ event cuối hoặc tự đổi quyết định. Chưa kiểm input thật thì ghi partial.

## H. Transition

- Hình/âm nối trực tiếp: Nhịp máy giữ theo branch qua cửa Reality Access. Ống thành cạnh gương; màu red/amber/cyan phản sang scene9 để thấy hậu quả ngay.
- State: complete chapter → savev2 hợp lệ → scene kế, giữ settings/earned evidence/branches. Không hub chọn12màn giữa mọi chương; hành lang12cửa là cảnh cuối1 riêng.
- Giữ player pose khi camera điện ảnh chạy; dispose scene/audio cũ ở owner, scene mới có support an toàn trước trả input. Pause dt0 cả timeline; cinematic dt vẫn chạy actor/world. Reduced Motion static nhưng không bỏ clue.
- Kiểm chứng cần QA: route/action theo bảngC, optional riêng, death/retry/reload, Skip xem hết cùng checkpoint; không fabricated save/teleport. Chapter12 có đủ ba ending và credits/postcredit/Loopcity bằng control thật.
