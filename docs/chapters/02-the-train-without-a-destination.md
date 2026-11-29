# 02 — The Train Without a Destination

> Canon 0.2.0, BUILD-V2-01. Thay hồ sơ chương 0.1.0 đang hoạt động; bản cũ chỉ ở ZIP nguồn đã chốt. Nội dung được author, chưa tự chứng nhận đầy đủ scene/camera/cơ chế hoặc hành trình app.

## A. Chapter Identity

- Chương II / theme station / mechanic fuses.
- Bối cảnh: Ga ngầm rộng với platform, cột khuất, tủ nguồn, panel/ray và đường hầm khác bản đồ.
- Cảm xúc: Lạnh, nghi kỵ đám đông bất động, sợ bị nhìn lại.
- Câu hỏi: Vì sao một hành khách biết Elias đã từng trở lại?
- Objective runtime: Collect three separate fuses, restore station power, switch the track, and open the tunnel without drawing the attendant close.
- Bí mật dành đội: The unmasked passenger has Elias’s face; no narrator confirms the full reason.
- Hiểu lầm thay đổi: Đoàn tàu tưởng đưa đi nơi khác đang đưa về một hành trình từng được trải qua.
- Full dự kiến: 40–50 phút. Playable0.2 mục tiêu: 7–11 phút, **chưa đo thực tế**. Mục tiêu không phải thời lượng đã nghiệm thu.
- Phạm vi dữ liệu đã xuất: 6 mandatory step, 2 journal evidence, stage cinematics/thoại và transition; các beat vật lý/actor cần kiểm theo beat-matrix-v2.

## B. Opening Cinematic

Bốn shot mở đầy đủ trường dưới đây là chỉ dẫn shot production. Runtime dùng cinematic event đúng nguyên nhân; không kích chuông/album/shatter sớm chỉ để làm opening. Track camera, nhân vật thủ tục và phụ đề không được nhận thành mocap/voice acting. Reduced Motion giữ essential beat với khung tĩnh; Skip đi cùng checkpoint.

| Shot number | Camera angle | Camera movement | Environment | Character animation | Lighting | Sound | Dialogue | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shot 01 | Toàn rộng platform | Dolly từ cầu thang xuống | Bảng LAST SERVICE 03:17, toa tối | Elias đưa tay chống lan can | Trắng xanh lạnh, cabin tối | Quạt thông gió và ray rung | Không thoại; dùng im lặng và hành động trong khung. | 7 giây |
| Shot 02 | Cận supply cabinet | Pan qua ba khe trống | Dây relay và sơ đồ panel | Tay Elias kiểm khóa mất điện | Đèn báo nguồn đỏ thấp | Tiếng relay chưa bắt | Elias: LAST SERVICE — 03:17. Where does it go? | 6 giây |
| Shot 03 | Chủ quan dọc cửa kính | Trượt theo toa | Silhouette hành khách ngồi trong bóng | Không ai cử động khi chưa có điện | Viền mặt bị tối che | Một đồng hồ khép nắp xa | Không thoại; dùng im lặng và hành động trong khung. | 6 giây |
| Shot 04 | Trung rộng lối tìm fuse | Lùi về vùng an toàn | Cột che, ba alcove và attendant xa | Elias thu vai chậm đi | Đèn an toàn dẫn đường | Bước chân lẻ từ khu khác | Không thoại; dùng im lặng và hành động trong khung. | 6 giây |

## C. Gameplay Sequence

Mandatory IDs/actions/positions lấy trực tiếp V2_LAYOUT. Chỉ current step nhận tương tác; ID trùng vị trí giữa các stage không cho nhảy bước. Không còn mẫu node-1/2/3 hoặc exit cố định cho mọi chapter.

| Đoạn | Mục tiêu | Hướng dẫn thực | Tương tác | Điều kiện hoàn thành | Chuyển đoạn | Fail / Retry |
| --- | --- | --- | --- | --- | --- | --- |
| Exploration | Khảo sát ga mất điện | Đọc cabinet/map, nhìn ba khe | station map, power cabinet | Biết cần đủ ba fuse và trình tự | Tìm fuse | Không dùng một vật thay cho ba cái |
| Puzzle | Khôi phục đường tàu | Nhặt ba fuse riêng, lắp nguồn, bật panel, đổi ray, mở tunnel | three fuses, power, panel, track, tunnel | Đủ điều kiện từng bước và scene thay đổi | Nguồn bật gọi passenger/head-turn event | Thiếu fuse hoặc sai thứ tự bị từ chối, không mất fuse |
| Discovery | Đối diện người có watch | Nhìn passenger khi toa sáng | passenger-watch event | Nghe cảnh báo và thấy đồng hồ giống | Mọi đầu hành khách quay đồng thời | Không chỉ hiện subtitle trên toa vẫn trống |
| Threat | Tránh attendant không mặt | Giữ nhìn khi trống, dùng cột và cúi; chạy phát noise | gaze enemy, pillar cover | Tới interlock mà không bị chạm | Mở đường lên tàu | Enemy ngoài nhìn mới tiến; che khuất phải có dấu âm để né; death có Retry |
| Escape / confrontation | Lên toa theo ray đã mở | Đi thật qua cửa tunnel/train | train door | Power/panel/track/tunnel hợp lệ | Passenger đứng lên và tháo mask | Tới sớm cho phản hồi khóa còn thiếu |
| Final reveal | Nhận mặt mình | Theo mask reveal và nhìn map thiếu hầm | outro/train movement | Train vào đường hầm phi bản đồ | Cửa toa mở tới nhà3 | Không giải thích hệ thống ở chương2 |

### Chuỗi action chính xác và anchor

| Thứ tự | Interaction ID | Action | Position / yêu cầu |
| --- | --- | --- | --- |
| 1 | fuse-a | take | [-10,1.2,10] |
| 2 | fuse-b | take | [10,1.2,5] |
| 3 | fuse-c | take | [-8,1.2,-5] |
| 4 | station-power | install | [8,1.2,-10] |
| 5 | station-rail | switch | [-7,1.2,-17] |
| 6 | station-tunnel | open | [0,1.2,-22] |

Exit dùng getExitPosition(2) = [0,1.5,-22]. Spawn mặc định [0,1.7,19], nhưng vị trí player phải giữ nguyên khi camera cinematic chạy. Hint runtime: Search the platform alcoves for three fuses. Restore power before the panel and track switch. Watch the faceless attendant; pillars block sight and running makes noise.

## D. Environmental Storytelling

Service map không có tunnel cuối, watch passenger cùng hình, mặt hành khách trong bóng; ba chỗ fuse thật. Tàu ma chạy qua vùng không có ray phải có scene action để được đánh implemented.

Bằng chứng journal dưới đây trùng nguyên văn runtime. Chỉ thêm journal sau nhặt/đọc đúng đối tượng. Chúng có thể optional, không tự biến thành gate số lượng. Phone/bell/scene evidence thuộc mandatory action không nhất thiết là paper pickup.

### c02-doc-1 — Station Power Instructions

Position [-13,1.2,13], secret=false.

> Three fuses are missing from the supply cabinet. Fit all three before energizing the passenger cars. Power does not set the points: use the control panel, then the track lever, then the tunnel release. Do not cross a closed interlock.

### c02-doc-2 — Service Map with an Extra Tunnel

Position [13,1.2,-13], secret=true.

> LAST SERVICE — 03:17. The printed map ends at the platform wall. A pencil line continues into blank paper and is labeled RETURN. Somebody has pressed a watch against the corner hard enough to leave its circular rim in the card.

Ảnh/vật chứng/âm/actor phải có hình hoặc hành động được kiểm riêng; text xuất hiện chưa chứng minh ảnh động hay scene đã làm. CCTV/phone dùng video local thật nếu có; fallback bắt buộc ghi reconstructed local scene, không giả video gameplay.

## E. Cinematic Events

| Event | Trigger | Camera | Điều khiển player | Sound | State sau |
| --- | --- | --- | --- | --- | --- |
| Mở | Transition trực tiếp từ chương trước, không hub | Shot B, camera riêng; giữ pose player | Tạm khóa movement nếu có track, giữ Skip/Pause; không reset vị trí | Quạt thông gió và ray rung | Awake/establishing xong mới playing; không cấp step do xem phim |
| Giữa | station-power đủ ba fuse rồi lắp; power-on trước passenger head-turn | Điện bật, hàng chục mặt trong bóng quay đồng loạt; người có watch nói câu cảnh báo. Attendant có vị trí được báo trước. | Timeline actor vẫn chạy khi input khóa; Pause thật mới dt0 | Midpoint F, nhịp im theo canon | Giữ đúng current step; không thu document hoặc reward vì Skip |
| Cao trào | Đủ mandatory step và tới exit/trigger có điều kiện | Hành khách đứng và một người tháo mặt nạ thành mặt Elias; tàu chạy vào hầm không có trên bản đồ. | Chặn double interaction; Reduced Motion vẫn giữ action chính | Outro F rồi bridge H | Savev2/branch commit một lần; không chết trong khung mất điều khiển |

Event và shot là contract content đã author; scene phải animate tương ứng. Không lấy subtitle hoặc array event tồn tại làm bằng chứng action thực. Xem beat-matrix-v2 và owner handoff để biết beat còn partial/production-only.

## F. Dialogue

Nội dung trong game bằng tiếng Anh; toàn bộ câu runtime và các câu nhánh được ghi đầy đủ. Các speaker không bắt buộc có lồng tiếng: bản đầu có phụ đề, không nhận voice production.

| Speaker | Trigger / điều kiện | Dialogue đầy đủ |
| --- | --- | --- |
| Elias | intro 1; theo trigger E đúng nguyên nhân | LAST SERVICE — 03:17. Where does it go? |
| Passenger with the Watch | midpoint 1; theo trigger E đúng nguyên nhân | You should not have come back. |
| Elias | midpoint 2; theo trigger E đúng nguyên nhân | How do you know me? |
| Unmasked Passenger | outro 1; theo trigger E đúng nguyên nhân | We have taken this train before. |
| Elias | outro 2; theo trigger E đúng nguyên nhân | That tunnel is not on the map. |

Phone/record strings tại D và event-specific dialogue giữ nghĩa canon. Nếu runtime chưa dispatch đúng object/time, đó là gap tích hợp, không sửa câu/đổi trigger để che. First11/Machine8 chỉ đổi lời/framing liên quan, không đọc cả ba nhánh cùng lượt.

## G. Chapter Ending

- Sự kiện kết: Hành khách đứng và một người tháo mặt nạ thành mặt Elias; tàu chạy vào hầm không có trên bản đồ.
- Người chơi hiểu khác: Đoàn tàu tưởng đưa đi nơi khác đang đưa về một hành trình từng được trải qua.
- Cliffhanger runtime: A passenger removes his mask: your own face. The tunnel beyond is not on the map.
- State/lựa chọn: Mỗi fuse chỉ thu một lần theo trạng thái chương; power/track/tunnel không được skip bằng cinematic. Tài liệu journal chỉ khi nhặt. Complete2 vào house3; Retry reset patrol và vật thể chương theo checkpoint.
- Save version2/key riêng0.1; chỉ New Game rõ ràng mới xóa history. Retry theo checkpoint không nhân reward, cinematic/credits Skip không bỏ event cuối hoặc tự đổi quyết định. Chưa kiểm input thật thì ghi partial.

## H. Transition

- Hình/âm nối trực tiếp: Âm ray ngập trong tiếng nước. Train dừng, cửa mở thẳng living room ngập đến gối; khung toa thành khung cửa nhà, không hub.
- State: complete chapter → savev2 hợp lệ → scene kế, giữ settings/earned evidence/branches. Không hub chọn12màn giữa mọi chương; hành lang12cửa là cảnh cuối1 riêng.
- Giữ player pose khi camera điện ảnh chạy; dispose scene/audio cũ ở owner, scene mới có support an toàn trước trả input. Pause dt0 cả timeline; cinematic dt vẫn chạy actor/world. Reduced Motion static nhưng không bỏ clue.
- Kiểm chứng cần QA: route/action theo bảngC, optional riêng, death/retry/reload, Skip xem hết cùng checkpoint; không fabricated save/teleport. Chapter12 có đủ ba ending và credits/postcredit/Loopcity bằng control thật.
