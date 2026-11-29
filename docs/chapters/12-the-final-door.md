# 12 — The Final Door

> Canon 0.2.0, BUILD-V2-01. Thay hồ sơ chương 0.1.0 đang hoạt động; bản cũ chỉ ở ZIP nguồn đã chốt. Nội dung được author, chưa tự chứng nhận đầy đủ scene/camera/cơ chế hoặc hành trình app.

## A. Chapter Identity

- Chương XII / theme white / mechanic final.
- Bối cảnh: Phòng trắng chỉ ghế và First; sau mọi ending là credits rồi điện thoại/bàn tối/watch03:17.
- Cảm xúc: Im lặng, tự quyết, sau đó bất an meta.
- Câu hỏi: Nếu thế giới thật đã hết, vì sao cả hai còn tiếp tục?
- Objective runtime: Listen in the silent room, then choose Erase, Sacrifice or Loop. Each choice has its own consequence and post-credit scene.
- Bí mật dành đội: There is no restored Earth behind the door. Erase, sacrifice and loop remain distinct and freely available.
- Hiểu lầm thay đổi: Không có ending duy nhất kiếm bằng điểm; người chơi có thể erase, sacrifice hoặc loop sau khi biết sự thật.
- Full dự kiến: 35–50 phút. Playable0.2 mục tiêu: 6–10 phút, **chưa đo thực tế**. Mục tiêu không phải thời lượng đã nghiệm thu.
- Phạm vi dữ liệu đã xuất: 2 mandatory step, 0 journal evidence, stage cinematics/thoại và transition; các beat vật lý/actor cần kiểm theo beat-matrix-v2.

## B. Opening Cinematic

Bốn shot mở đầy đủ trường dưới đây là chỉ dẫn shot production. Runtime dùng cinematic event đúng nguyên nhân; không kích chuông/album/shatter sớm chỉ để làm opening. Track camera, nhân vật thủ tục và phụ đề không được nhận thành mocap/voice acting. Reduced Motion giữ essential beat với khung tĩnh; Skip đi cùng checkpoint.

| Shot number | Camera angle | Camera movement | Environment | Character animation | Lighting | Sound | Dialogue | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shot 01 | Toàn trắng tĩnh | Dolly cực chậm rồi dừng | Chỉ ghế và First, không đồng hồ/console/paper | First ngồi, Elias chưa tới gần | Trắng dịu không burn mắt | Im lặng hoàn toàn trước lời | Không thoại; dùng im lặng và hành động trong khung. | 8 giây |
| Shot 02 | Trung First | Push rất nhẹ hoặc static reduced | Ghế giữ đường viền | First ngẩng nhìn, vai mỏi | Bóng mềm dưới ghế | Chỉ lời phụ đề/voice nếu có, không ambience | The First: I have lived in this room for a very long time. | 7 giây |
| Shot 03 | Cận chủ quan khoảng giữa | Giữ khung không sway | Khoảng trắng không đồ thừa | Elias ngừng một nhịp sau No | Ánh không nhấp nháy | Khoảng im đủ hiểu câu hỏi | Elias: Does the real world still exist? | 7 giây |
| Shot 04 | Trung rộng cửa/ghế | Lùi nhẹ mở quyền tự chọn | Cửa là ranh giới, không cảnh Earth | First không chỉ tay bắt chọn | Không phân màu đạo đức | Im lặng trước action A/B/C | The First: No. / Elias: Then why do we keep going? / The First: Because you have never accepted that you failed. | 7 giây |

## C. Gameplay Sequence

Mandatory IDs/actions/positions lấy trực tiếp V2_LAYOUT. Chỉ current step nhận tương tác; ID trùng vị trí giữa các stage không cho nhảy bước. Không còn mẫu node-1/2/3 hoặc exit cố định cho mọi chapter.

| Đoạn | Mục tiêu | Hướng dẫn thực | Tương tác | Điều kiện hoàn thành | Chuyển đoạn | Fail / Retry |
| --- | --- | --- | --- | --- | --- | --- |
| Exploration | Ở lại trong im lặng | Tới ghế khi đã qua khoảng silence, đọc đủ5câu | final-chair | Lời theo thứ tự và HUD gameplay ẩn | Hiện3action rõ sau hội thoại | Chưa có forced choice trong introđen |
| Puzzle | Ra quyết định tự do | Chọn erase/sacrifice/loop không threshold | final-choice | Một branch lưu định danh riêng | Cinematic riêng đúng branch | Không accept/reset/release alias V1 |
| Discovery | Hiểu cái giá nhánh đã chọn | A worlds disappear; B đổi chỗ; C trắng biến mất | branch3Daction | Có thay scene/actor/light thật không chỉ text | Đưa tới credits | Skip vẫn giữ ending/history đúng một lần |
| Threat | Đối diện hậu quả không bị tấn công | Không AI/hazard trong phòng; giữ reduced motion | ending sequence | Không mất input vì phase lỗi | Credits20s | Pause timeline thật, không cue jumpscare |
| Escape / confrontation | Qua credits tới postcredit | Xem hoặc Skip credits ở mọi branch | credits/postcredit | Mọi nhánh đều có phone/darkdesk/watch03:17/messages | THE END | Skip không bỏ postcredit; không đọc dữ liệu ngoài app |
| Final reveal | Chọn trở lại phù hợp ending | Loop có ContinueLoop vào city1 thật, giữ history/evidence | ending/onContinueLoop | City1thức dậy thật, clock03:17; NewGame riêng mới xóa history | Kết hoặc run mới | Không giả loop chỉ đổi đoạn text |

### Chuỗi action chính xác và anchor

| Thứ tự | Interaction ID | Action | Position / yêu cầu |
| --- | --- | --- | --- |
| 1 | final-chair | listen | [0,1.2,-5] |
| 2 | final-choice | ending | [0,1.2,-5] |

Exit dùng getExitPosition(12) = [0,1.5,-22]. Spawn mặc định [0,1.7,19], nhưng vị trí player phải giữ nguyên khi camera cinematic chạy. Hint runtime: All three final actions are available. Erase ends the system; Sacrifice leaves Elias in The First’s place; Loop begins another run while preserving your history.

White room không HUD gameplay, không ambience trước lựa chọn, không document/paper/console thêm cho đủ số. A/B/C không gate bằng evidence/truth/compassion; thoại5câu phải giữ nguyên thứ tự.

## D. Environmental Storytelling

Trong trắng chỉ chair/First và ranh giới cửa: KHÔNG tạo document pickup để đủ số. D bằng chứng là5câu đối đáp, scar First, actor đổi chỗ hoặc dissolves; phone/watch chỉ ở postcredit. Footage local thật nếu có, nếu không ghi reconstructed local scene.

Bằng chứng journal dưới đây trùng nguyên văn runtime. Chỉ thêm journal sau nhặt/đọc đúng đối tượng. Chúng có thể optional, không tự biến thành gate số lượng. Phone/bell/scene evidence thuộc mandatory action không nhất thiết là paper pickup.

### Bằng chứng cảnh thay cho vật nhặt

First: “No.” xác nhận Earth không còn. Câu cuối gắn tiếp tục với việc Elias chưa chấp nhận thất bại. A thấy thế giới mất/instances được giải phóng; B thấy đổi chỗ; C thấy trắng tan. Post-credit mới có phone và watch03:17, cùng hai message nguyên văn ở F. Không dựng một archive desk trong white room.

Ảnh/vật chứng/âm/actor phải có hình hoặc hành động được kiểm riêng; text xuất hiện chưa chứng minh ảnh động hay scene đã làm. CCTV/phone dùng video local thật nếu có; fallback bắt buộc ghi reconstructed local scene, không giả video gameplay.

## E. Cinematic Events

| Event | Trigger | Camera | Điều khiển player | Sound | State sau |
| --- | --- | --- | --- | --- | --- |
| Mở | Vào white room, khoảng im trước thoại | Shot B, camera riêng; giữ pose player | Tạm khóa movement nếu có track, giữ Skip/Pause; không reset vị trí | Im lặng hoàn toàn trước lời | Awake/establishing xong mới playing; không cấp step do xem phim |
| Giữa | final-chair đủ5câu; final-choice sau khoảng im, mọi nhánh luôn có | Sau5câu bắt buộc và khoảng im, cả3hành động hiện rõ. Framing/thoại phụ tùyFirst11 nhưng không thêm props trái phòng trắng. | Timeline actor vẫn chạy khi input khóa; Pause thật mới dt0 | Midpoint F, nhịp im theo canon | Giữ đúng current step; không thu document hoặc reward vì Skip |
| Cao trào | Final choice hợp lệ, không threshold | Erase: worlds mất, instances giải phóng, Elias qua cửa. Sacrifice: Elias thay ghế First, First ra, tối dần. Loop: trắng tan, trở về city qua luồng sau postcredit. | Chặn double interaction; Reduced Motion vẫn giữ action chính | Outro F rồi bridge H | Savev2/branch commit một lần; không chết trong khung mất điều khiển |
| Ending erase | Chọn erase sau hội thoại | Các thế giới mất tuần tự, versions giải phóng, Elias bước qua | Skip phải giữ branch/history, không bypass postcredit | Lời nhánh F; pause giữ timeline | Credits rồi postcredit cho cùng branch, không aliasV1 |
| Ending sacrifice | Chọn sacrifice sau hội thoại | First đi ra, Elias đổi chỗ ngồi, trắng tối dần | Skip phải giữ branch/history, không bypass postcredit | Lời nhánh F; pause giữ timeline | Credits rồi postcredit cho cùng branch, không aliasV1 |
| Ending loop | Chọn loop sau hội thoại | Elias từ chối, white tan; saupostcredit cóluồngcity1thật | Skip phải giữ branch/history, không bypass postcredit | Lời nhánh F; pause giữ timeline | Credits rồi postcredit cho cùng branch, không aliasV1 |
| Post-credit mọi nhánh | Credits hết hoặc Skip credits | Phone local footage/reconstruction rồi dolly bàn tối/watch03:17, màn tắt | Có phụ đề/Reduced Motion, không đọc dữ liệu ngoài app | Hai message F theo thứ tự, khoảng im trước THE END | THE END; Loop có ContinueLoop về city1 giữ history |

Event và shot là contract content đã author; scene phải animate tương ứng. Không lấy subtitle hoặc array event tồn tại làm bằng chứng action thực. Xem beat-matrix-v2 và owner handoff để biết beat còn partial/production-only.

## F. Dialogue

Nội dung trong game bằng tiếng Anh; toàn bộ câu runtime và các câu nhánh được ghi đầy đủ. Các speaker không bắt buộc có lồng tiếng: bản đầu có phụ đề, không nhận voice production.

| Speaker | Trigger / điều kiện | Dialogue đầy đủ |
| --- | --- | --- |
| The First | intro 1; theo trigger E đúng nguyên nhân | I have lived in this room for a very long time. |
| Elias | intro 2; theo trigger E đúng nguyên nhân | Does the real world still exist? |
| The First | intro 3; theo trigger E đúng nguyên nhân | No. |
| Elias | intro 4; theo trigger E đúng nguyên nhân | Then why do we keep going? |
| The First | intro 5; theo trigger E đúng nguyên nhân | Because you have never accepted that you failed. |
| The First | midpoint 1; theo trigger E đúng nguyên nhân | I will not choose for you. |
| Elias | outro 1; theo trigger E đúng nguyên nhân | This choice is mine. |
| Elias | Ending erase only | Let them go. No more trials. |
| Elias | Ending sacrifice only | Go. I will stay. |
| The First | Ending sacrifice only | Then this is goodbye. |
| Elias | Ending loop only | I will not choose. |
| The First | First choice trust only; không khóa final | I will stand beside the door. The decision remains yours. |
| The First | First choice reject only; không khóa final | You do not have to trust me to make your own choice. |
| Elias | First choice control only; không khóa final | No one else will authorize it for me. |
| Phone | Sau credits mọi branch; đúng thứ tự | You have completed 12 chapters. |
| Phone | Sau credits mọi branch; đúng thứ tự | But who is playing this game? |

Phone/record strings tại D và event-specific dialogue giữ nghĩa canon. Nếu runtime chưa dispatch đúng object/time, đó là gap tích hợp, không sửa câu/đổi trigger để che. First11/Machine8 chỉ đổi lời/framing liên quan, không đọc cả ba nhánh cùng lượt.

## G. Chapter Ending

- Sự kiện kết: Erase: worlds mất, instances giải phóng, Elias qua cửa. Sacrifice: Elias thay ghế First, First ra, tối dần. Loop: trắng tan, trở về city qua luồng sau postcredit.
- Người chơi hiểu khác: Không có ending duy nhất kiếm bằng điểm; người chơi có thể erase, sacrifice hoặc loop sau khi biết sự thật.
- Cliffhanger runtime: After the credits, a phone asks who is playing this game.
- State/lựa chọn: lastEnding=erase|sacrifice|loop và run/history giữ machine/First. Không threshold truth/compassion. Loop preservehistory/evidence/playtime, chỉ reset currentrun; NewGame rõ riêng mới xóa. Credits/postcredit không double reward.
- Machine choice key chính xác choices["machine-8"] = shutdown/restart/deeper; First choices["first-11"] = trust/reject/control. Mirror save.branches theo state API. Không dùng điểm ẩn để khóa erase/sacrifice/loop.
- Save version2/key riêng0.1; chỉ New Game rõ ràng mới xóa history. Retry theo checkpoint không nhân reward, cinematic/credits Skip không bỏ event cuối hoặc tự đổi quyết định. Chưa kiểm input thật thì ghi partial.

## H. Transition

- Hình/âm nối trực tiếp: Mọi nhánh → credits có Skip → local gameplay phone hoặc fallback ghi rõ → camera lùi bàn tối/watch03:17 → You have completed 12 chapters. → But who is playing this game? → màn tắt/THE END. Loop sau đó có nút vào city1 thật.
- State: complete chapter → savev2 hợp lệ → scene kế, giữ settings/earned evidence/branches. Không hub chọn12màn giữa mọi chương; hành lang12cửa là cảnh cuối1 riêng.
- Giữ player pose khi camera điện ảnh chạy; dispose scene/audio cũ ở owner, scene mới có support an toàn trước trả input. Pause dt0 cả timeline; cinematic dt vẫn chạy actor/world. Reduced Motion static nhưng không bỏ clue.
- Kiểm chứng cần QA: route/action theo bảngC, optional riêng, death/retry/reload, Skip xem hết cùng checkpoint; không fabricated save/teleport. Chapter12 có đủ ba ending và credits/postcredit/Loopcity bằng control thật.
