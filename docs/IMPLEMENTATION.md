# Twelve Final Doors — kế hoạch triển khai

**Mục tiêu:** APP GAME CÀI TRÊN WINDOWS, 3D góc nhìn thứ nhất chạy thật, hành trình 12 chương từ đầu tới ending; kèm 12 hồ sơ A–H và kế hoạch sản xuất bản cinematic đầy đủ. Người dùng đã giao phát triển bằng MASTER PROMPT và làm rõ cần app Windows; triển khai ngay trong phạm vi này.

**Quyết định của người triển khai, đã thông báo:** Windows x64, keyboard/mouse; Electron đóng gói Three.js + Vite + TypeScript renderer; electron-builder NSIS tạo bộ cài `.exe`. Chạy offline, không external CDN/font, không yêu cầu người chơi cài runtime. Nội dung game tiếng Anh cho bản đầu, tài liệu và trao đổi tiếng Việt. Đây là bản playable tiền sản xuất có 12 chương cô đọng, không hứa 12 chương thương mại mỗi chương 30–60 phút. Không video dựng sẵn, không bắt buộc lồng tiếng; thoại thể hiện bằng phụ đề, âm thanh môi trường thủ tục.

**Hình ảnh:** noir sci-fi, bê tông ướt, đồng oxy hóa, màu hổ phách và cyan nhạt, vùng tối vẫn đọc được. Hero đầu: thành phố trống, tháp có 12 cửa và đồng hồ 03:17. Không gian thật, sương chiều sâu, ánh sáng cục bộ, shadow, light shafts nếu khả thi; mỗi thế giới có hình dáng/chất liệu/silhouette khác nhau. Không che cảnh bằng dashboard. Menu kiểu bìa phim, HUD tiết chế, chữ rõ, hỗ trợ giảm chuyển động.

## Phân công 1 + 5 và quyền sở hữu đợt BUILD

- Phiên chính: scaffolding/dependency, `src/contracts.ts`, `electron/`, đóng gói bộ cài Windows và `vite.config.ts`; sau đó kiểm tra app/renderer, ảnh, tích hợp với lease của 00. Không tạo phiên mới.
- **00 Coordinator:** đọc spec/kế hoạch/contracts; cập nhật TEAM/STATUS, dùng đúng 5 ID; giao song song, nhận bàn giao, build/test và yêu cầu sửa cho tới có bản chạy. Không dừng ở kế hoạch hoặc yêu cầu người dùng xác nhận lại đề bài.
- **01 Narrative/Game Director:** `src/content/chapters.ts`, `docs/chapters/01-*.md` đến `12-*.md`, `docs/game-design/` — game/narrative/level/cinematic design; đủ A–H. Nội dung runtime phải thống nhất bản đồ dưới. Export `CHAPTERS: ChapterDefinition[]` theo contracts. Không import engine. Có ít nhất 2 tài liệu/chương, 3 cinematic line arrays/chương, mục tiêu/hint không spoil các chương sau.
- **02 Gameplay/AI Programmer:** `src/main.ts`, `src/core/`, `src/player/` — startup, renderer, input, movement/collision, tương tác, 12 mechanic, cinematic runtime, patrol/gaze chase, save, endings và tích hợp. Import `CHAPTERS`, `createWorld`, `createAudio`, `createUI` theo contracts. Đây là người tích hợp mã chính; không sửa phần người khác khi chưa nhận lease. Viết unit test state trước code vào `tests/state.test.ts`.
- **03 Environment/Character/Technical/Sound Artist:** `src/world/` — 13 không gian (hub + 12) qua `createWorld`; vật liệu thủ tục có aging, lighting/sương, pocket watch và bóng Elias/The First có silhouette người; `createAudio` Web Audio synth/môi trường/footsteps/threat. Không cần dịch vụ trả phí hoặc asset ngoài. Đọc skill 3dviz-pro-max và lighting guide; kiểm tra scale/light pools. Nội dung 03:17 không giải thích quá sớm.
- **04 UI/Cinematic presentation:** `src/ui/` — CSS/DOM menu, HUD, subtitle, objective, tương tác/puzzle choices, journal không spoil, pause, settings âm lượng/độ sáng/sensitivity/reduced motion, death/retry, ending. `createUI` theo contracts; không import engine. Menu vẫn thấy thế giới 3D; không giấu toàn màn hình bằng gradient.
- **05 QA:** `tests/content.test.ts`, `tests/e2e/`, `playwright.config.ts`, `docs/qa/`, `README.md` — test tính toàn vẹn 12chapters, progression/save/endings qua public funcs, kiểm thử renderer/app các control thật; ít nhất 1 smoke launch Electron qua Playwright `_electron`, ghi lộ trình 12 chương và hạn chế. Được đọc mọi nguồn; báo lỗi qua00. Không test giả bằng cách chỉnh save rồi khẳng định chơi từ đầu tới cuối. README hướng dẫn app/bộ cài Windows là chính.

## Hợp đồng và lộ trình 12 chương (quyết định triển khai)

`src/contracts.ts` là giao tiếp chung; chỉ sửa với sự đồng bộ toàn đội. Mỗi chapter có 3–5 target gameplay, ít nhất 2 document, một exit. Target nằm trong x/z ±18, y≈1; spawn `[0,1.7,19]`, exit `[0,1.5,-22]`. World dùng layout đủ khoảng trống và collider hợp lý; không đặt target trong tường. Hub có 12 door targets `door-1`…`door-12`, thứ tự unlock rõ, spawn nhìn thấy tháp.

| ID | Tên / theme | Mechanic riêng phải chạy | Câu hỏi / tiết lộ được phép |
| --- | --- | --- | --- |
| 01 | The City That Held Its Breath / city | `resonance`: dò đúng chuỗi radio 3→1→7, sai có phản hồi và cho thử lại | Vì sao thông báo biết hơi thở của anh? Có tiếng anh trên bản ghi ngày mai; chưa nói mô phỏng. |
| 02 | A Room for Someone Else / house | `memory`: bật lens, phân biệt vật thật/echo và chọn ký ức theo thứ tự | Vì sao căn nhà nhận anh là người cha? Bóng trẻ không phải người bị bỏ lại; không tiết lộ toàn hệ thống. |
| 03 | The Last Train / station | `signal`: vượt các cửa tín hiệu theo nhịp xanh, tránh đường tàu; chờ là hành động có nghĩa | Vé có cùng số nhận dạng trên mọi hành khách; dấu tick lệch 03:17. |
| 04 | Do No Harm / hospital | `circuit`: định tuyến công tắc theo mẫu 1–0–1; lựa chọn duy trì kho ký ức thay vì lối nhanh lưu compassion | Chữ ký bác sĩ là của anh; điện không duy trì một cơ thể. |
| 05 | A Sea of Paper / archive | `flood`: thu bằng chứng và vận hành valve trước khi nước dâng; retry rõ | Những bản tin trái nhau đều được ký bởi Elias; có dự án bảo tồn. |
| 06 | The Orchard of Faces / orchard | `gaze`: thực thể chỉ áp sát khi không bị nhìn, dùng ánh nhìn mở đường và cúi tránh tầm khác | Một hình người mang cùng vết sẹo; The First từng bảo vệ người chơi. |
| 07 | Three Minutes, Seventeen / school | `echo`: ghi hành động lên plate rồi phát lại để giữ cửa và tự đi qua | Đồng hồ là chìa khóa đồng bộ, không tua ngược thế giới thật. |
| 08 | The Sky Beneath Us / observatory | `gravity`: đổi hướng không gian/trạng thái trọng lực để tiếp cận node khác | Các thế giới dùng cùng tọa độ; bằng chứng rõ hệ thống tái dựng, chưa đọc nguyên twist. |
| 09 | The Long White Road / convoy | `warmth`: chạy giữa các vùng ấm, quản lý nhiệt/đèn, chọn cứu bản ghi | Hành tinh không còn tín hiệu sống; “đoàn cứu hộ” là ký ức. |
| 10 | Cathedral of Borrowed Voices / server | `identity`: kiểm tra chứng cứ chọn đúng phản hồi console, không tin giọng nói giống mình | Elias đã xây hệ thống; The First là bản đầu tiên. |
| 11 | The Eleven Who Stayed / mirrors | `testimony`: đối chiếu lời khai và lựa chọn có giá, nhận/cự tuyệt các phiên bản | 12 cửa là các lần thử ý thức chấp nhận sự thật; người chơi cũng là một bản. |
| 12 | The Door That Opens Inward / tower | `final`: ghép đồng hồ 03:17, xem lại chứng cứ đã thu, ra quyết định dựa trên flags | 03:17 là lúc tải ý thức/kết thúc thế giới; chấp nhận là trách nhiệm với những ý thức còn lại. |

Không được triển khai 12 cơ chế bằng cùng một “ấn E ba lần” không khác điều kiện. Menu puzzle có lựa chọn thực, lens thực sự làm lộ vật khác, radio có trật tự, signal có cửa sổ thời gian, circuit có trạng thái bật/tắt, flood/warmth có tài nguyên theo thời gian, gaze có AI theo góc nhìn, echo có hai hành động đồng thời, gravity đổi target truy cập, identity/testimony yêu cầu lựa chọn nội dung, final có kết quả khác theo trạng thái.

## Điều khiển và luồng

WASD hoặc arrows đi, mouse nhìn khi pointer lock; drag-to-look dự phòng. Shift chạy, Ctrl/C cúi, E tương tác, Q memory lens, F đèn, J journal, Tab objectives/journal, Esc pause. Hint có thể bật từ pause; không chặn chơi nếu không lấy được pointer lock. Mouse sensitivity, volume, brightness có hiệu lực thật. Motion reduction tắt bob/shake. Không chạm mỗi vật từ xa để hoàn thành. Có checkpoint chương, death retry không softlock, save localStorage validate/version và tiếp tục.

Menu → mở cảnh city/hub → cửa unlocked → opening camera/subtitles → exploration/puzzle/discovery/threat → mid event → mở exit/final reveal → lưu/unlock → hub/chương sau. Hoàn thành 12 mở ending. Không tiết lộ tài liệu chương chưa mở ở chapter select/journal. Ending reset, release hoặc acceptance; acceptance đổi theo truth/compassion và evidence. Không ending nào nói thế giới thật chưa bị hủy vì trái canon.

## Public state API để QA test

`src/core/state.ts` exports `newSave(): SaveData`, `parseSave(raw: string|null): SaveData|null`, `completeChapter(save:SaveData,id:number):SaveData`, `availableEndings(save:SaveData):EndingChoice[]`, `resolveEnding(save:SaveData,choice:EndingChoice):EndingResult`.

Save schema ở contracts. newSave chỉ unlock1; completeChapter chỉ chấp nhận đúng chương kế tiếp đã mở, invalid/out-of-order trả bản không đổi, idempotent. parseSave reject JSON lỗi, sai version/type/range/progression; không crash khi storage bị chặn (caller catch). availableEndings rỗng khi chưa tới12; tại12 có reset/release/accept. resolveEnding throw nếu chưa unlocked12; accept + truth≥3 + compassion≥2 + collected≥6 → shared acceptance, còn lại solitary acceptance; reset/release có kết quả riêng. Lựa chọn chương lưu thực sự, không fake metrics.

## Kế hoạch và bằng chứng

- [x] Lưu yêu cầu và chọn phạm vi bản đầu; nền tảng/contracts chung.
- [ ] 00 đọc trạng thái và giao đủ5 nhiệm vụ BUILD với phạm vi trên; không tạo agent mới.
- [ ] 01 bàn giao content và12 hồ sơ đầy đủ; 02 state unit test đỏ→xanh và runtime;03 world/audio;04UI;05 test đầu vào rồi e2e.
- [ ] Tích hợp, chạy `npm test`, `npm run build`, `npx playwright test` với renderer/app thực; `npm run dist:win` tạo bộ cài `.exe` và kiểm tra app đóng gói mở được.
- [ ] Kiểm tra ảnh menu/hub và ít nhất3 theme; controls, pause/settings, save/retry, toàn bộ mechanics/endings. Điểm chưa chơi trực tiếp phải ghi rõ.
- [ ] Sửa lỗi có tái hiện; bàn giao README, lệnh chạy, link local khi server thực sự hoạt động và QA report phân biệt hiện trạng với production backlog.

## Ngoài phạm vi bản đầu nhưng phải có backlog thực tế

Asset nhân vật rig/mocap, lồng tiếng diễn viên, texture scan/PBR chuyên nghiệp, nhiều giờ môi trường độc bản, cutscene diễn xuất đầy đủ, asset streaming, localization, controller/console, lưu cloud, chứng nhận và phát hành. Không dùng chữ “đã xong” cho các phần này.
