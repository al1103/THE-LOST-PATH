# 06 — Experiment Twelve

> Canon 0.2.0, BUILD-V2-01. Thay hồ sơ chương 0.1.0 đang hoạt động; bản cũ chỉ ở ZIP nguồn đã chốt. Nội dung được author, chưa tự chứng nhận đầy đủ scene/camera/cơ chế hoặc hành trình app.

## A. Chapter Identity

- Chương VI / theme lab / mechanic clones.
- Bối cảnh: Cơ sở nghiên cứu với đúng 12 bồn TEST01…12, logs, breaker và terminal escape.
- Cảm xúc: Hoảng vì nhận mình không duy nhất, khẩn cấp bị thay thế.
- Câu hỏi: Nếu TEST12 bị chấm dứt, ai đang chuẩn bị lần13?
- Objective runtime: Read the restoration log, inspect the active twelfth pod, release the breaker, and reach the terminal before the clone escape seals the lab.
- Bí mật dành đội: Twelve Elias instances exist; the restoration process does not yet explain every failure.
- Hiểu lầm thay đổi: TERMINATED mô tả một thử nghiệm của hệ thống, không có nghĩa game đã xóa run của người chơi.
- Full dự kiến: 40–55 phút. Playable0.2 mục tiêu: 7–11 phút, **chưa đo thực tế**. Mục tiêu không phải thời lượng đã nghiệm thu.
- Phạm vi dữ liệu đã xuất: 4 mandatory step, 2 journal evidence, stage cinematics/thoại và transition; các beat vật lý/actor cần kiểm theo beat-matrix-v2.

## B. Opening Cinematic

Bốn shot mở đầy đủ trường dưới đây là chỉ dẫn shot production. Runtime dùng cinematic event đúng nguyên nhân; không kích chuông/album/shatter sớm chỉ để làm opening. Track camera, nhân vật thủ tục và phụ đề không được nhận thành mocap/voice acting. Reduced Motion giữ essential beat với khung tĩnh; Skip đi cùng checkpoint.

| Shot number | Camera angle | Camera movement | Environment | Character animation | Lighting | Sound | Dialogue | Duration |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Shot 01 | Toàn 12 bồn | Dolly từ TEST01 về cuối | Đánh số 01…12 rõ, không nhân bản một nhãn | Elias ngừng giữa hai hàng | Lạnh trắng, bồn12 ấm nhạt | Quạt và nhịp dịch | Không thoại; dùng im lặng và hành động trong khung. | 7 giây |
| Shot 02 | Cận ba gương mặt | Pan tuổi/sẹo/áo bệnh viện | Cùng Elias biến thể khác | Một bản mở mắt thật | Viền mặt đủ nhận dạng | Tim máy dồn một nhịp | Elias: TEST 01. TEST 02. They kept all of them. | 7 giây |
| Shot 03 | Chủ quan TEST12 xa | Push chậm trước vùng trigger | Bồn12 còn sáng | Bản trong bồn đặt tay lên kính | Ánh sau lưng, bóng tay rõ | Kính rít nhỏ | Không thoại; dùng im lặng và hành động trong khung. | 6 giây |
| Shot 04 | Trung breaker/exit route | Lùi về điểm thao tác đầu | Route đèn tới terminal | Elias giơ tay rồi ngừng chờ người chơi | Lối thoát sáng ổn định | Tiếng điện ngắt thoáng báo trước | Không thoại; dùng im lặng và hành động trong khung. | 6 giây |

## C. Gameplay Sequence

Mandatory IDs/actions/positions lấy trực tiếp V2_LAYOUT. Chỉ current step nhận tương tác; ID trùng vị trí giữa các stage không cho nhảy bước. Không còn mẫu node-1/2/3 hoặc exit cố định cho mọi chapter.

| Đoạn | Mục tiêu | Hướng dẫn thực | Tương tác | Điều kiện hoàn thành | Chuyển đoạn | Fail / Retry |
| --- | --- | --- | --- | --- | --- | --- |
| Exploration | Đếm đúng mười hai bồn | Đọc restoration log, quan sát biến thể | lab-record/pods01…12 | Log đã đọc, kiến trúc12 có thật | Tới active pod | Không dùng số bồn chỉ ghi trên menu |
| Puzzle | Kích hoạt chuỗi containment | Inspect pod12 rồi release breaker | pod-twelve/lab-breaker | Pod12 đập kính, mất điện, bồn mở lần lượt | Bắt đầu escape75s | Không mở toàn clones chỉ bằng dòng chữ |
| Discovery | Nghe lời cảnh báo13 | Giữ camera thấy tay đập và miệng/silhouette phản ứng | pod12 event | Đủ câu cảnh báo, không toàn nguyên nhân | Đi tuyến escape | Cinematic giữ timeline action nhưng không hazard giết khi mất input |
| Threat | Tránh các bản đang đi | Dùng lối sáng, không bắn clones | clone hazard | Không chạm và tới terminal trước75s | Được thao tác terminate | Timer hết hoặc chạm có Retry, không mất save |
| Escape / confrontation | Kết thúc tiến trình12 | Tương tác lab-terminal hợp lệ | lab-terminal | Còn thời gian và đúng thứ tự | Hai dòng TERMINATED/PREPARING13 | Không hiện fake menu Game Over |
| Final reveal | Tự khẳng định còn tồn tại | Qua cửa lab trong outro | outro | Complete6 lưu | Nối đảo đền7 | Continue vẫn tới7, không đọc số13 thành chapter13 |

### Chuỗi action chính xác và anchor

| Thứ tự | Interaction ID | Action | Position / yêu cầu |
| --- | --- | --- | --- |
| 1 | lab-record | read | [-8,1.2,11] |
| 2 | pod-twelve | inspect | [9,1.2,0] |
| 3 | lab-breaker | release | [-8,1.2,-10] |
| 4 | lab-terminal | terminate | [0,1.2,-21] |

Exit dùng getExitPosition(6) = [0,1.5,-22]. Spawn mặc định [0,1.7,19], nhưng vị trí player phải giữ nguyên khi camera cinematic chạy. Hint runtime: Check the twelve numbered pods before touching the breaker. After release you have an escape window: follow the lit route to the terminal, avoiding the moving copies.

## D. Environmental Storytelling

Đúng12bồn với mặt Elias khác tuổi/vết thương/uniform; một mắt mở; tấm service plate giải nghĩa trạng thái, không kể đầy đủ thảm họa.

Bằng chứng journal dưới đây trùng nguyên văn runtime. Chỉ thêm journal sau nhặt/đọc đúng đối tượng. Chúng có thể optional, không tự biến thành gate số lượng. Phone/bell/scene evidence thuộc mandatory action không nhất thiết là paper pickup.

### c06-doc-1 — Memory Restoration Log

Position [-13,1.2,13], secret=false.

> RESTORATION SERIES: retrieve episodic memory without forcing a complete loss event. TEST 01 through TEST 11 remain available for comparison. Do not mistake an older face, a wound or a hospital uniform for a different source identity. The reason for repeated failure is withheld from this restoration record.

### c06-doc-2 — Pod Twelve Service Plate

Position [13,1.2,-13], secret=true.

> TEST 12 — ACTIVE. Consciousness pattern: ELIAS. Breaker release opens the containment sequence; opened pods cannot be shut by the front panel. The service terminal remains accessible for seventy-five seconds after release. Termination refers to the test process. It is not permission to erase the subject’s saved record.

Ảnh/vật chứng/âm/actor phải có hình hoặc hành động được kiểm riêng; text xuất hiện chưa chứng minh ảnh động hay scene đã làm. CCTV/phone dùng video local thật nếu có; fallback bắt buộc ghi reconstructed local scene, không giả video gameplay.

## E. Cinematic Events

| Event | Trigger | Camera | Điều khiển player | Sound | State sau |
| --- | --- | --- | --- | --- | --- |
| Mở | Transition trực tiếp từ chương trước, không hub | Shot B, camera riêng; giữ pose player | Tạm khóa movement nếu có track, giữ Skip/Pause; không reset vị trí | Quạt và nhịp dịch | Awake/establishing xong mới playing; không cấp step do xem phim |
| Giữa | inspect pod-twelve cho lời cảnh báo; lab-breaker mới mở pods/escape75s | Bản trong bồn12 đập kính nói cảnh báo; đèn mất, rồi bồn lần lượt mở và clones có chuyển động thật. | Timeline actor vẫn chạy khi input khóa; Pause thật mới dt0 | Midpoint F, nhịp im theo canon | Giữ đúng current step; không thu document hoặc reward vì Skip |
| Cao trào | Đủ mandatory step và tới exit/trigger có điều kiện | Terminal hiện TEST12 TERMINATED rồi PREPARING TEST13 trong khi Elias vẫn thoát được; trạng thái game tiếp tục. | Chặn double interaction; Reduced Motion vẫn giữ action chính | Outro F rồi bridge H | Savev2/branch commit một lần; không chết trong khung mất điều khiển |

Event và shot là contract content đã author; scene phải animate tương ứng. Không lấy subtitle hoặc array event tồn tại làm bằng chứng action thực. Xem beat-matrix-v2 và owner handoff để biết beat còn partial/production-only.

## F. Dialogue

Nội dung trong game bằng tiếng Anh; toàn bộ câu runtime và các câu nhánh được ghi đầy đủ. Các speaker không bắt buộc có lồng tiếng: bản đầu có phụ đề, không nhận voice production.

| Speaker | Trigger / điều kiện | Dialogue đầy đủ |
| --- | --- | --- |
| Elias | intro 1; theo trigger E đúng nguyên nhân | TEST 01. TEST 02. They kept all of them. |
| Elias in Pod Twelve | midpoint 1; theo trigger E đúng nguyên nhân | Do not let them make you for the thirteenth time! |
| Elias | midpoint 2; theo trigger E đúng nguyên nhân | Open it. There is someone alive in there. |
| Lab Terminal | outro 1; theo trigger E đúng nguyên nhân | TEST 12 — TERMINATED. |
| Lab Terminal | outro 2; theo trigger E đúng nguyên nhân | PREPARING TEST 13. |
| Elias | outro 3; theo trigger E đúng nguyên nhân | I am still here. |

Phone/record strings tại D và event-specific dialogue giữ nghĩa canon. Nếu runtime chưa dispatch đúng object/time, đó là gap tích hợp, không sửa câu/đổi trigger để che. First11/Machine8 chỉ đổi lời/framing liên quan, không đọc cả ba nhánh cùng lượt.

## G. Chapter Ending

- Sự kiện kết: Terminal hiện TEST12 TERMINATED rồi PREPARING TEST13 trong khi Elias vẫn thoát được; trạng thái game tiếp tục.
- Người chơi hiểu khác: TERMINATED mô tả một thử nghiệm của hệ thống, không có nghĩa game đã xóa run của người chơi.
- Cliffhanger runtime: TEST 12 — TERMINATED. PREPARING TEST 13. You are still moving.
- State/lựa chọn: Breaker bắt đầu escapeTime75s thực. TEST13 chỉ là tiến trình in-world, game vẫn12chapter. Logs journal sau thu thật. Retry reset pods/timer/clones; complete6 mở7.
- Save version2/key riêng0.1; chỉ New Game rõ ràng mới xóa history. Retry theo checkpoint không nhân reward, cinematic/credits Skip không bỏ event cuối hoặc tự đổi quyết định. Chưa kiểm input thật thì ghi partial.

## H. Transition

- Hình/âm nối trực tiếp: Hơi lạnh lab thành mây trắng, nhịp bồn thành gió đá. Ngưỡng terminal mở ra bờ đảo có chân đứng thật, không hub.
- State: complete chapter → savev2 hợp lệ → scene kế, giữ settings/earned evidence/branches. Không hub chọn12màn giữa mọi chương; hành lang12cửa là cảnh cuối1 riêng.
- Giữ player pose khi camera điện ảnh chạy; dispose scene/audio cũ ở owner, scene mới có support an toàn trước trả input. Pause dt0 cả timeline; cinematic dt vẫn chạy actor/world. Reduced Motion static nhưng không bỏ clue.
- Kiểm chứng cần QA: route/action theo bảngC, optional riêng, death/retry/reload, Skip xem hết cùng checkpoint; không fabricated save/teleport. Chapter12 có đủ ba ending và credits/postcredit/Loopcity bằng control thật.
