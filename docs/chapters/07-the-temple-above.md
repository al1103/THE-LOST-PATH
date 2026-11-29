# 07 — The Temple Above

> Canon 0.2.0, BUILD-V2-01. Thay hồ sơ chương 0.1.0 đang hoạt động; bản cũ chỉ ở ZIP nguồn đã chốt. Nội dung được author, chưa tự chứng nhận đầy đủ scene/camera/cơ chế hoặc hành trình app.

## A. Chapter Identity

- Chương VII / theme temple / mechanic platforms.
- Bối cảnh: Đảo đá bay giữa mây, cầu gãy, khối đẩy, các tầng platform và guardian khổng lồ không đánh.
- Cảm xúc: Kinh ngạc, sợ rơi, nhận cái chết như hồ sơ thay vì thành tích.
- Câu hỏi: Mười hai cái chết thuộc về ai nếu Elias chưa từng rơi trong hành trình này?
- Objective runtime: Move the block, jump and climb between the islands, collect three bell fragments, and answer the guardian using the archived symbols.
- Bí mật dành đội: Twelve archived deaths predate this run; the guardian is not asking for twelve new falls.
- Hiểu lầm thay đổi: Câu hỏi guardian nói các hồ sơ thử nghiệm đã kết thúc, không yêu cầu người chơi tự chết12 lần.
- Full dự kiến: 45–60 phút. Playable0.2 mục tiêu: 10–15 phút, **chưa đo thực tế**. Mục tiêu không phải thời lượng đã nghiệm thu.
- Phạm vi dữ liệu đã xuất: 7 mandatory step, 2 journal evidence, stage cinematics/thoại và transition; các beat vật lý/actor cần kiểm theo beat-matrix-v2.

## B. Opening Cinematic

Bốn shot mở đầy đủ trường dưới đây là chỉ dẫn shot production. Runtime dùng cinematic event đúng nguyên nhân; không kích chuông/album/shatter sớm chỉ để làm opening. Track camera, nhân vật thủ tục và phụ đề không được nhận thành mocap/voice acting. Reduced Motion giữ essential beat với khung tĩnh; Skip đi cùng checkpoint.

| Shot number | Camera angle | Camera movement | Environment | Character animation | Lighting | Sound | Dialogue | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shot 01 | Toàn đảo và vực | Crane nhẹ ra mép rồi dừng | Cầu gãy rõ, mây dưới không floor | Elias kéo chân khỏi mép | Trời sáng dịu, neo vàng | Gió rộng và đá rơi xa | Không thoại; dùng im lặng và hành động trong khung. | 7 giây |
| Shot 02 | Cận wall symbols | Pan 12 nét đã cũ | CLOSED TRIALS trên đá | Tay lần theo nét không khắc mới | Ánh xiên đọc rãnh | Một âm chuông thiếu đuôi | Elias: There is nothing under these islands. | 7 giây |
| Shot 03 | Trung block và ledge | Trượt ngang giữ độ cao | Khối ở bờ, island1 cao hơn | Elias thử chạm khối | Pool nhẹ ở điểm leo | Đá cạ báo có thể đẩy | Elias: Those marks were carved before I arrived. | 6 giây |
| Shot 04 | Toàn guardian xa | Lùi về start bờ an toàn | Các island khác cao, bridge chưa active | Guardian đứng im không đe dọa | Silhouette khổng lồ nhưng rõ lối | Không trống combat, chỉ gió | Không thoại; dùng im lặng và hành động trong khung. | 6 giây |

## C. Gameplay Sequence

Mandatory IDs/actions/positions lấy trực tiếp V2_LAYOUT. Chỉ current step nhận tương tác; ID trùng vị trí giữa các stage không cho nhảy bước. Không còn mẫu node-1/2/3 hoặc exit cố định cho mọi chapter.

| Đoạn | Mục tiêu | Hướng dẫn thực | Tương tác | Điều kiện hoàn thành | Chuyển đoạn | Fail / Retry |
| --- | --- | --- | --- | --- | --- | --- |
| Exploration | Đọc hồ sơ trước câu hỏi | Xem wall12marks và khảo sát bờ | archive symbols/temple-block | Biết12 là archived, thấy void thật | Đẩy block | Rơi trả bờ an toàn, không đếm làm điều kiện story |
| Puzzle | Tạo đường vật lý | Push block, Space jump, E climb, lấy bell1; invert rồi qua bridge tới bell2/3 | block/bell-one/gravity/bell-two/bell-three | Ba fragment và feet có support thật đúng cao | Đến guardian | Không floor vô hình; fall recovery, không softlock phía bridge tắt |
| Discovery | Đọc ký ức trong mảnh | Quan sát ba memory thất bại | fragments/wall records | Đủ clue trước câu hỏi | Guardian hỏi | Không yêu cầu run death12 |
| Threat | Giữ thăng bằng qua độ cao | Canh landing, climb ledge không vượt tầm | surfaces/gravity platforms | Tới island cuối bằng chuyển động thật | Mở đối thoại guardian | Fall không mất fragment/checkpoint vô lý |
| Escape / confrontation | Đáp bằng symbol và rung chuông | Chọn twelve archived marks, ring đủ ba mảnh | temple-guardian/temple-bell | Đáp đúng hồ sơ, chuông lắp/rung | Thế giới dừng,12Elias/12đảo | Sai đáp cho xem lại symbol, không buộc tự chết |
| Final reveal | Bước tới cửa giữa trời | Theo event freeze/cửa xuất hiện | outro/sky door | Có đường support tới cửa | Xuống machine8 | ReducedMotion vẫn thấy12bản và cửa |

### Chuỗi action chính xác và anchor

| Thứ tự | Interaction ID | Action | Position / yêu cầu |
| --- | --- | --- | --- |
| 1 | temple-block | push | [-5,1.2,12] |
| 2 | bell-one | take | [-5,2.2,6] |
| 3 | temple-gravity | invert | [-3,2.2,5] |
| 4 | bell-two | take | [9,4.2,-5] |
| 5 | bell-three | take | [1,5.2,-13] |
| 6 | temple-guardian | twelve | [-7,5.2,-17] |
| 7 | temple-bell | ring | [0,5.2,-22] |

Exit dùng getExitPosition(7) = [0,5.5,-22]. Spawn mặc định [0,1.7,19], nhưng vị trí player phải giữ nguyên khi camera cinematic chạy. Hint runtime: Space jumps; E near a climbable lip climbs. Push the block before the first island and unlock gravity bridges at the control. Count the twelve archived marks, not your falls this run.

Temple không floor chung. Symbols archive ở support đầu, trước guardian. Gravity control trên island1 [-3,2.2,5], không trên bridge còn khóa. Jump/climb/gravity cần surface cao thật; exit5.5 nằm trên island cuối top4. Run deathcount không thay đáp án12.

## D. Environmental Storytelling

Wall CLOSED TRIALS gieo nghĩa12 trước guardian; fragment chứa hand/bridge/door failures. Block/platform nhìn thấy chính là support collision, không sàn ẩn.

Bằng chứng journal dưới đây trùng nguyên văn runtime. Chỉ thêm journal sau nhặt/đọc đúng đối tượng. Chúng có thể optional, không tự biến thành gate số lượng. Phone/bell/scene evidence thuộc mandatory action không nhất thiết là paper pickup.

### c07-doc-1 — Wall of Archived Symbols

Position [-3,1.2,16], secret=false.

> Twelve carved marks are grouped beneath the title CLOSED TRIALS. Each group ends with the same falling figure and a bell stroke. The fresh ledge has no thirteenth mark. A smaller inscription reads: The record counts those who came before you. It does not demand that you join them.

### c07-doc-2 — Bell Fragment Memory

Position [-4,2.2,5], secret=true.

> Three fragments carry three incomplete scenes: a hand missing a ledge, a bridge turning away, a door closing before a falling shadow. Their reverse sides fit the twelve archived marks. When assembled, the bell remembers the failures; it does not require a new fall to make a sound.

Ảnh/vật chứng/âm/actor phải có hình hoặc hành động được kiểm riêng; text xuất hiện chưa chứng minh ảnh động hay scene đã làm. CCTV/phone dùng video local thật nếu có; fallback bắt buộc ghi reconstructed local scene, không giả video gameplay.

## E. Cinematic Events

| Event | Trigger | Camera | Điều khiển player | Sound | State sau |
| --- | --- | --- | --- | --- | --- |
| Mở | Transition trực tiếp từ chương trước, không hub | Shot B, camera riêng; giữ pose player | Tạm khóa movement nếu có track, giữ Skip/Pause; không reset vị trí | Gió rộng và đá rơi xa | Awake/establishing xong mới playing; không cấp step do xem phim |
| Giữa | guardian sau ba fragment; temple-bell chỉ sau đáp twelve và ring | Guardian không tấn công, hỏi sau khi người chơi có cơ hội thấy12marks và ba fragment; camera giữ bờ an toàn. | Timeline actor vẫn chạy khi input khóa; Pause thật mới dt0 | Midpoint F, nhịp im theo canon | Giữ đúng current step; không thu document hoặc reward vì Skip |
| Cao trào | Đủ mandatory step và tới exit/trigger có điều kiện | Chuông thật rung, thế giới dừng;12Elias trên12đảo, guardian nói12lần trong hồ sơ rồi cửa xuất hiện giữa trời. | Chặn double interaction; Reduced Motion vẫn giữ action chính | Outro F rồi bridge H | Savev2/branch commit một lần; không chết trong khung mất điều khiển |

Event và shot là contract content đã author; scene phải animate tương ứng. Không lấy subtitle hoặc array event tồn tại làm bằng chứng action thực. Xem beat-matrix-v2 và owner handoff để biết beat còn partial/production-only.

## F. Dialogue

Nội dung trong game bằng tiếng Anh; toàn bộ câu runtime và các câu nhánh được ghi đầy đủ. Các speaker không bắt buộc có lồng tiếng: bản đầu có phụ đề, không nhận voice production.

| Speaker | Trigger / điều kiện | Dialogue đầy đủ |
| --- | --- | --- |
| Elias | intro 1; theo trigger E đúng nguyên nhân | There is nothing under these islands. |
| Elias | intro 2; theo trigger E đúng nguyên nhân | Those marks were carved before I arrived. |
| Guardian | midpoint 1; theo trigger E đúng nguyên nhân | How many times have you died? |
| Elias | midpoint 2; theo trigger E đúng nguyên nhân | You mean the deaths in these records. Not this journey. |
| Guardian | outro 1; theo trigger E đúng nguyên nhân | You have died here twelve times. |
| Elias | outro 2; theo trigger E đúng nguyên nhân | And somebody kept every record. |

Phone/record strings tại D và event-specific dialogue giữ nghĩa canon. Nếu runtime chưa dispatch đúng object/time, đó là gap tích hợp, không sửa câu/đổi trigger để che. First11/Machine8 chỉ đổi lời/framing liên quan, không đọc cả ba nhánh cùng lượt.

## G. Chapter Ending

- Sự kiện kết: Chuông thật rung, thế giới dừng;12Elias trên12đảo, guardian nói12lần trong hồ sơ rồi cửa xuất hiện giữa trời.
- Người chơi hiểu khác: Câu hỏi guardian nói các hồ sơ thử nghiệm đã kết thúc, không yêu cầu người chơi tự chết12 lần.
- Cliffhanger runtime: The bell freezes twelve islands and twelve Elias figures; a door appears in the sky.
- State/lựa chọn: deaths local chỉ hỗ trợ retry, không thay đáp án twelve. Bell fragments/progress không nhân khi rơi. Gravity tác động support/reachability thật; complete7 vào8.
- Save version2/key riêng0.1; chỉ New Game rõ ràng mới xóa history. Retry theo checkpoint không nhân reward, cinematic/credits Skip không bỏ event cuối hoặc tự đổi quyết định. Chưa kiểm input thật thì ghi partial.

## H. Transition

- Hình/âm nối trực tiếp: Âm chuông trầm thành nhịp tim cơ khí. Đi qua cửa trời rồi xuống shaft dưới tháp; đá cổ thành ống máy, không teleport qua hub.
- State: complete chapter → savev2 hợp lệ → scene kế, giữ settings/earned evidence/branches. Không hub chọn12màn giữa mọi chương; hành lang12cửa là cảnh cuối1 riêng.
- Giữ player pose khi camera điện ảnh chạy; dispose scene/audio cũ ở owner, scene mới có support an toàn trước trả input. Pause dt0 cả timeline; cinematic dt vẫn chạy actor/world. Reduced Motion static nhưng không bỏ clue.
- Kiểm chứng cần QA: route/action theo bảngC, optional riêng, death/retry/reload, Skip xem hết cùng checkpoint; không fabricated save/teleport. Chapter12 có đủ ba ending và credits/postcredit/Loopcity bằng control thật.
