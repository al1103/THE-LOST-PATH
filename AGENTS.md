# Nhóm làm game kinh dị 3D: 1 điều phối + 5 chuyên môn

## Mục tiêu hiện tại

Yêu cầu mới nhất chuyển sản phẩm đang phát triển sang **CHÚ BẢY — MƯỜI HAI ĐÊM**: Tú trong căn nhà quê Việt lúc 02:00, góc nhìn thứ nhất, tay phải 3D cầm đèn pin thật, ánh sáng/shadow/pin và mười hai đêm có gameplay. Đọc `docs/UNCLE-BAY-SPEC.md`, `docs/UNCLE-BAY-PLAN.md` và `docs/coordination/UNCLE-BAY-DISPATCH.md`. Mã mới nằm riêng trong `src/uncle-bay/`; 02 sở hữu contract mới tại đó, không sửa contract Elias. Giữ đúng 1 điều phối + 5 chuyên môn với các UUID hiện có. Bản cài/ZIP0.1.0 và ZIP nguồn V2 dang dở đã lưu phải giữ nguyên; V2 dừng theo đổi hướng của người dùng, không được ghi là đã hoàn tất. Chỉ root build/pack/dist; sản phẩm mới0.3.0 dùng app ID `vn.chubay.twelvenights` và output `release/uncle-bay/0.3.0`. Dùng `tsconfig.uncle-bay.json`, `vitest.uncle-bay.config.ts`, `playwright.uncle-bay.config.ts`; không lấy test lỗi của V2 dang dở để chứng nhận sản phẩm mới.

## Phân công

Yêu cầu bổ sung hiện tại: model và hình ảnh phải được chăm chút hơn. Đọc `docs/UNCLE-BAY-ART-POLISH.md`; thực hiện lượt chỉnh model thật, kiểm hình trong gameplay và giữ cơ chế đã chạy đúng. Người dùng cho phép tự cài skill cần thiết; root quản lý việc cài, không tạo thêm cửa xin phép. `threejs-geometry` và `threejs-materials` đã cài tại `C:/Users/phamt/.codex/skills/`; đọc đầy đủ trước khi áp dụng và đối chiếu API với bản Three.js của dự án.

| Agent | Trách nhiệm | Phạm vi mã nguồn dự kiến |
| --- | --- | --- |
| 00 Coordinator | Đọc yêu cầu, giao việc cho 01–05, theo dõi phụ thuộc, kiểm tra bàn giao và tổng hợp tiến độ | `TEAM.md`, `agents.json`, `docs/coordination/` |
| 01 Narrative / Level Lead | Cốt truyện, mười hai đêm, evidence và lời thoại tiếng Việt | `src/uncle-bay/content.ts`, `docs/uncle-bay/` |
| 02 Gameplay Lead | Contract, state, input, FPS camera, tương tác, pin, save và tích hợp | `src/uncle-bay/contracts.ts`, `core/`, `main.ts`, `tests/uncle-bay-state.test.ts` |
| 03 Environment Lead | Nhà quê Việt, props, cửa/tủ/nhân vật và đèn trong nhà | `src/uncle-bay/world/` |
| 04 Visual / UI Lead | Tay–đèn pin 3D, spotlight/beam/animation, menu và HUD | `src/uncle-bay/flashlight/`, `ui/` |
| 05 QA / Integration Lead | Kiểm hành vi thật, đèn pin, mười hai đêm và bằng chứng | `tests/uncle-bay-*` trừ state02, `tests/e2e/uncle-bay/`, `docs/qa/uncle-bay/` |

Root sở hữu audio mới, `public/uncle-bay/audio/`, cấu hình/entry/Electron/scripts/build assets và đóng gói. Không tự sửa vùng của owner khác. Các đường dẫn chung phía dưới là lịch sử; lease mới trong đặc tả/plan Uncle Bay được ưu tiên.

Worker 06 Content Improvement Specialist, UUID `01a2269e-5a31-7852-8aef-8ae9e9a61184`, nằm dưới Lead 01; không phải Lead mới. Phạm vi đã giao của 06 chỉ là `docs/uncle-bay/content-improvement-review.md`, không sửa nội dung chuẩn, runtime hoặc audio. Báo cáo 06 không chặn sửa world, QA hay bản phát hành hiện tại.

### Quyền tự chủ mới của Lead — 2026-11-29

Người dùng đã cho phép Lead chủ động tạo thêm agent khi thiếu người, thêm skill, cài ứng dụng/công cụ hỗ trợ và xử lý nhu cầu khác để nâng chất lượng và tiến độ ở mọi mảng, kể cả âm thanh. Quyền này thay giới hạn cũ chỉ có một worker 06; không cần hỏi lại người dùng cho từng công việc trong phạm vi dự án. Giữ 00 và năm Lead hiện có làm nòng cốt, bảo toàn UUID và kết quả đã kiểm.

Lead được tạo và quản lý worker thuộc phần việc của mình khi có nhiệm vụ độc lập hữu ích. Trước khi ghi nguồn, chốt brief, đầu vào/đầu ra, một người ghi mỗi tệp và điều kiện bàn giao; đăng ký UUID, parent và lease với 00. Không tạo người chỉ để tăng số lượng hoặc làm lại việc đã xong. Thông báo công cụ/skill đã thực sự cài và kết quả đã xác minh; không coi việc cài công cụ hay lập danh sách agent là hoàn thành game.

Đường dẫn mã nguồn trên là đề xuất; điều chỉnh khi biết engine. Trong giai đoạn chuẩn bị, mỗi agent viết tài liệu trong phạm vi được 00 giao rõ. 00 ghi nhiệm vụ vào `docs/coordination/` trước khi đánh thức các phiên để tránh phụ thuộc vào giới hạn độ dài prompt.

## Phối hợp

- Đọc `TEAM.md` trước khi nhận việc. Agent 00 Coordinator là đầu mối giao nhiệm vụ và tổng hợp kết quả cho người dùng.
- 00 điều khiển năm phiên Lead có ID trong `agents.json` bằng `send_message_to_thread`, `read_thread`, `wait_threads`. Mỗi Lead được điều phối worker do mình tạo trong phạm vi đã đăng ký. Phải thực sự gửi nhiệm vụ và kiểm tra kết quả, không chỉ mô tả một sơ đồ tổ chức.
- Đọc trạng thái phiên trước khi gửi; một agent chỉ nhận một đầu việc đang thực hiện. Không gửi trùng nhiệm vụ hoặc cùng sửa tệp.
- Dùng quyền tạo thêm worker theo mục Quyền tự chủ mới ở trên; tránh nhiệm vụ trùng hoặc cùng ghi một tệp. Không tự sửa tệp thuộc owner khác khi chưa chuyển lease rõ ràng.
- Agent 01 chốt thiết kế theo yêu cầu người dùng. Agent 02 định nghĩa giao tiếp giữa gameplay, world và UI trước khi các phần đó được triển khai song song.
- Thay đổi tệp dùng chung hoặc dependency phải được điều phối giao rõ người thực hiện; tránh nhiều agent ghi cùng tệp.
- Báo cáo gồm: kết quả, tệp thay đổi, cách kiểm chứng, điều còn thiếu và phần bàn giao.
- Không báo hoàn tất game khi mới có thiết kế hoặc khung dự án. Các khẳng định chạy được phải có kết quả kiểm chứng thực tế.
- Được cài dependency của dự án và triển khai, chạy, kiểm tra game theo kế hoạch. Không tự triển khai công khai hoặc phát hành lên dịch vụ ngoài.
- Phiên chính hỗ trợ phần nền tảng, contracts, kiểm tra trình duyệt và sửa tích hợp khi 00 giao rõ; 00 tiếp tục quản lý 5 chuyên môn. Kế hoạch hiện tại thay các giới hạn chỉ viết tài liệu ở đợt SETUP trước.
- Các phiên chỉ hoạt động khi nhận nhiệm vụ; không mô tả chúng là dịch vụ tự chạy liên tục. Lưu bảng tiến độ và nội dung chờ người dùng vào `docs/coordination/STATUS.md` để có thể tiếp tục.

## Ngôn ngữ

Trao đổi với người dùng bằng tiếng Việt. Ngôn ngữ trong game sẽ theo yêu cầu game được chốt.

## Personal video defaults

For any video creation or editing task, read and apply the saved user preferences in `C:/Users/phamt/.codex/skills/video-audio-preferences/SKILL.md` when narration or audio treatment is relevant. Prioritize expressive, natural narration with meaningful emphasis, pauses and varied pacing; time the picture to the voice. Preserve explicit language, tone, narration, music and silence choices. Current user instructions take precedence.

The user produces videos for international viewers. Use English as the working default for narration, on-screen text and subtitles unless the current task names another market or language. Continue communicating with the user in Vietnamese. No country or accent is fixed; adapt to a specified audience.
