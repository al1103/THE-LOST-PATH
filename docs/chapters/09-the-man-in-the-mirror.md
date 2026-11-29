# 09 — The Man in the Mirror

> Canon 0.2.0, BUILD-V2-01. Thay hồ sơ chương 0.1.0 đang hoạt động; bản cũ chỉ ở ZIP nguồn đã chốt. Nội dung được author, chưa tự chứng nhận đầy đủ scene/camera/cơ chế hoặc hành trình app.

## A. Chapter Identity

- Chương IX / theme mirrors / mechanic reflection.
- Bối cảnh: Mê cung gương với Elias già/bị thương/khóc, đường phản chiếu và mảnh kính.
- Cảm xúc: Sợ bản sao, lời nhận mình sống sót không thể tin ngay.
- Câu hỏi: Một người tự nhận sống sót có quyền nói Elias chỉ là bản sao?
- Objective runtime: Read the mirrored route, use the memory lens to find the physical reflection path, and crouch past the shattered glass.
- Bí mật dành đội: The survivor’s copy claim is testimony, not final narration. The last mirror reveals a hospital memory.
- Hiểu lầm thay đổi: Gương không chỉ phản lại người chơi: nó cho lối và chứng cứ view thường không cung cấp.
- Full dự kiến: 40–55 phút. Playable0.2 mục tiêu: 7–11 phút, **chưa đo thực tế**. Mục tiêu không phải thời lượng đã nghiệm thu.
- Phạm vi dữ liệu đã xuất: 4 mandatory step, 2 journal evidence, stage cinematics/thoại và transition; các beat vật lý/actor cần kiểm theo beat-matrix-v2.

## B. Opening Cinematic

Bốn shot mở đầy đủ trường dưới đây là chỉ dẫn shot production. Runtime dùng cinematic event đúng nguyên nhân; không kích chuông/album/shatter sớm chỉ để làm opening. Track camera, nhân vật thủ tục và phụ đề không được nhận thành mocap/voice acting. Reduced Motion giữ essential beat với khung tĩnh; Skip đi cùng checkpoint.

| Shot number | Camera angle | Camera movement | Environment | Character animation | Lighting | Sound | Dialogue | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shot 01 | Toàn mê cung | Trượt giữa mặt nghiêng | Elias già/thương/khóc mỗi hướng | Elias quay chậm, các bản không khớp | Màu machine branch phản rõ | Bước chân nhiều hướng | Không thoại; dùng im lặng và hành động trong khung. | 7 giây |
| Shot 02 | Cận handprint trong gương | Rack focus thường/phản | Cửa chỉ thấy trên mặt gương | Tay thử tiến rồi dừng | Viền Q cyan tương phản | Một tiếng kính ngân | Elias: Every reflection is a different age. | 7 giây |
| Shot 03 | Trung bản tự nhận sống | Push nhẹ rồi giữ khoảng | Khuôn mặt giống nhưng mắt mệt | Other Elias đứng khác tư thế | Đèn lạnh nửa mặt | Hơi thở không đồng bộ | Không thoại; dùng im lặng và hành động trong khung. | 6 giây |
| Shot 04 | Chủ quan đường clue | Lùi về spawn | Lối thật phân biệt gap | Tay hạ, đèn pin đọc được | Không lóa toàn scene | Hum giữ theo machine8 | Không thoại; dùng im lặng và hành động trong khung. | 6 giây |

## C. Gameplay Sequence

Mandatory IDs/actions/positions lấy trực tiếp V2_LAYOUT. Chỉ current step nhận tương tác; ID trùng vị trí giữa các stage không cho nhảy bước. Không còn mẫu node-1/2/3 hoặc exit cố định cho mọi chapter.

| Đoạn | Mục tiêu | Hướng dẫn thực | Tương tác | Điều kiện hoàn thành | Chuyển đoạn | Fail / Retry |
| --- | --- | --- | --- | --- | --- | --- |
| Exploration | Tìm manh mối đối chiếu | Xem sketch và mirror đầu | mirror-clue | Clue được inspect | Bật Q tìm path | Không gọi image claim là narrator truth |
| Puzzle | Dùng reflection thật để qua | Q bật, đi bridge có support phụ thuộc mirror state | mirror-path | Camera/feet thực qua gate được hỗ trợ | Gặp Other Elias | Không floor thường che gap; tắt Q không cho vượt ảo |
| Discovery | Nghe bản khác tự nhận | Theo ba câu đối đáp | Other Elias event | Biết survivor/copy là lời nhân vật | Bản kia đập gương | Chưa retcon trách nhiệm apocalypse |
| Threat | Né mảnh kính | C/Ctrl cúi và đi vùng an toàn | mirror-shards | Crouch/position hợp lệ mới qua | Tới mirror-bed | Có collision/hazard/retry, không boss đánh nhau |
| Escape / confrontation | Nhìn gương giường bệnh | Tới mirror-bed bằng đường mới | mirror-bed | Elias với máy nối đầu hiện thật | First cảnh báo sau lưng | Không chỉ subtitle mô tả giường không có |
| Final reveal | Bước qua ký ức bị cấm | Theo camera hoặc Skip | outro | Giữ machine branch cùng framing | Tới city apocalypse10 | Không đổi sang ending cũ |

### Chuỗi action chính xác và anchor

| Thứ tự | Interaction ID | Action | Position / yêu cầu |
| --- | --- | --- | --- |
| 1 | mirror-clue | inspect | [-9,1.2,10] |
| 2 | mirror-path | cross | [8,1.2,1] |
| 3 | mirror-shards | dodge | [-8,1.2,-10] |
| 4 | mirror-bed | look | [0,1.2,-21] |

Exit dùng getExitPosition(9) = [0,1.5,-22]. Spawn mặc định [0,1.7,19], nhưng vị trí player phải giữ nguyên khi camera cinematic chạy. Hint runtime: Inspect the first mirror, then use Q to reveal the supported path. The glass hazard requires a low profile. Do not trust the survivor’s claim without evidence.

## D. Environmental Storytelling

Sketch đường chỉ qua reflection; bệnh viện chỉ là hình trong gương V2, không quay về chapter hospital V1. Mảnh kính có vùng né, không chỉ particle vô hại.

Bằng chứng journal dưới đây trùng nguyên văn runtime. Chỉ thêm journal sau nhặt/đọc đúng đối tượng. Chúng có thể optional, không tự biến thành gate số lượng. Phone/bell/scene evidence thuộc mandatory action không nhất thiết là paper pickup.

### c09-doc-1 — Mirror-Maze Maintenance Sketch

Position [-13,1.2,13], secret=false.

> The normal view omits the narrow passage marked by a reflected handprint. Observe it through the lens before stepping onto its support. The bridge is real only while the local reflection state is active. A warning below the sketch reads: duck beneath the broken surface; arguing with the image will not stop the glass.

### c09-doc-2 — Unverified Survivor’s Statement

Position [13,1.2,-13], secret=true.

> The reflection calls himself the one who survived. His statement includes no date, no independent witness and no account of the other reflections. Someone has written beneath it: a claim in a familiar face is still a claim. The last mirror carries a hospital lead mark rather than a signature.

Ảnh/vật chứng/âm/actor phải có hình hoặc hành động được kiểm riêng; text xuất hiện chưa chứng minh ảnh động hay scene đã làm. CCTV/phone dùng video local thật nếu có; fallback bắt buộc ghi reconstructed local scene, không giả video gameplay.

## E. Cinematic Events

| Event | Trigger | Camera | Điều khiển player | Sound | State sau |
| --- | --- | --- | --- | --- | --- |
| Mở | Transition trực tiếp từ chương trước, không hub | Shot B, camera riêng; giữ pose player | Tạm khóa movement nếu có track, giữ Skip/Pause; không reset vị trí | Bước chân nhiều hướng | Awake/establishing xong mới playing; không cấp step do xem phim |
| Giữa | sau mirror-clue/physical path mới mirror-shatter; bed ở mirror-bed | Other Elias nói ba câu rồi đập mặt gương; đường thường và reflection phải khác về thông tin/reachability. | Timeline actor vẫn chạy khi input khóa; Pause thật mới dt0 | Midpoint F, nhịp im theo canon | Giữ đúng current step; không thu document hoặc reward vì Skip |
| Cao trào | Đủ mandatory step và tới exit/trigger có điều kiện | Gương cuối cho thấy Elias nằm giường nối máy đầu; First phía sau cảnh báo chiếc gương tiếp theo. | Chặn double interaction; Reduced Motion vẫn giữ action chính | Outro F rồi bridge H | Savev2/branch commit một lần; không chết trong khung mất điều khiển |

Event và shot là contract content đã author; scene phải animate tương ứng. Không lấy subtitle hoặc array event tồn tại làm bằng chứng action thực. Xem beat-matrix-v2 và owner handoff để biết beat còn partial/production-only.

## F. Dialogue

Nội dung trong game bằng tiếng Anh; toàn bộ câu runtime và các câu nhánh được ghi đầy đủ. Các speaker không bắt buộc có lồng tiếng: bản đầu có phụ đề, không nhận voice production.

| Speaker | Trigger / điều kiện | Dialogue đầy đủ |
| --- | --- | --- |
| Elias | intro 1; theo trigger E đúng nguyên nhân | Every reflection is a different age. |
| Other Elias | midpoint 1; theo trigger E đúng nguyên nhân | I am the one who survived. |
| Elias | midpoint 2; theo trigger E đúng nguyên nhân | Then who am I? |
| Other Elias | midpoint 3; theo trigger E đúng nguyên nhân | You are only a copy. |
| Elias | outro 1; theo trigger E đúng nguyên nhân | That is me in the hospital bed. |
| The First | outro 2; theo trigger E đúng nguyên nhân | Do not look into the next mirror. |

Phone/record strings tại D và event-specific dialogue giữ nghĩa canon. Nếu runtime chưa dispatch đúng object/time, đó là gap tích hợp, không sửa câu/đổi trigger để che. First11/Machine8 chỉ đổi lời/framing liên quan, không đọc cả ba nhánh cùng lượt.

## G. Chapter Ending

- Sự kiện kết: Gương cuối cho thấy Elias nằm giường nối máy đầu; First phía sau cảnh báo chiếc gương tiếp theo.
- Người chơi hiểu khác: Gương không chỉ phản lại người chơi: nó cho lối và chứng cứ view thường không cung cấp.
- Cliffhanger runtime: The First warns you not to look into the next mirror.
- State/lựa chọn: machine8 giữ palette/monitor/heartbeat khác ở scene9. Reflection path và crouch là gate thật. Lời copy không tự thêm một truthflag định mệnh. Complete9 tới10.
- Machine choice key chính xác choices["machine-8"] = shutdown/restart/deeper; First choices["first-11"] = trust/reject/control. Mirror save.branches theo state API. Không dùng điểm ẩn để khóa erase/sacrifice/loop.
- Save version2/key riêng0.1; chỉ New Game rõ ràng mới xóa history. Retry theo checkpoint không nhân reward, cinematic/credits Skip không bỏ event cuối hoặc tự đổi quyết định. Chưa kiểm input thật thì ghi partial.

## H. Transition

- Hình/âm nối trực tiếp: Vết nứt gương thành đường phố city1, ánh machinebranch nhường trời đỏ. Tiếng kính vỡ thành cửa kính bị sóng đẩy ở apocalypse.
- State: complete chapter → savev2 hợp lệ → scene kế, giữ settings/earned evidence/branches. Không hub chọn12màn giữa mọi chương; hành lang12cửa là cảnh cuối1 riêng.
- Giữ player pose khi camera điện ảnh chạy; dispose scene/audio cũ ở owner, scene mới có support an toàn trước trả input. Pause dt0 cả timeline; cinematic dt vẫn chạy actor/world. Reduced Motion static nhưng không bỏ clue.
- Kiểm chứng cần QA: route/action theo bảngC, optional riêng, death/retry/reload, Skip xem hết cùng checkpoint; không fabricated save/teleport. Chapter12 có đủ ba ending và credits/postcredit/Loopcity bằng control thật.
