# Nhóm làm game kinh dị 3D: 1 điều phối + 5 chuyên môn

## Mục tiêu hiện tại

Sản phẩm đang phát triển là **MA GIẤU — LẠC** (`0.1.0`, app ID `vn.magiau.lac`): game kinh dị 3D góc nhìn thứ nhất trong bối cảnh làng quê Việt Nam xưa, chơi ngoại tuyến trên Windows. Đọc `docs/superpowers/specs/2026-11-29-ma-giau-lac-design.md` và `docs/superpowers/plans/2026-11-29-ma-giau-lac.md`. Toàn bộ mã nguồn mới nằm trong `src/ma-giau-lac/`, dùng `tsconfig.ma-giau-lac.json`, `vitest.ma-giau-lac.config.ts` và `playwright.ma-giau-lac.config.ts`. Output phát hành đặt tại `release/ma-giau-lac/0.1.0/`.

## Phân công

| Agent | Trách nhiệm | Phạm vi mã nguồn dự kiến |
| --- | --- | --- |
| 00 Coordinator | Đọc yêu cầu, giao việc cho 01–05, theo dõi phụ thuộc, kiểm tra bàn giao và tổng hợp tiến độ | `TEAM.md`, `agents.json`, `docs/coordination/` |
| 01 Narrative / Level Lead | Thiết kế tuyến làng, manh mối, mục tiêu và lời thoại tiếng Việt | `docs/superpowers/`, `src/ma-giau-lac/` |
| 02 Gameplay Lead | Contract, state, input, FPS camera, logic ma, tương tác, save và tích hợp | `src/ma-giau-lac/contracts.ts`, `src/ma-giau-lac/core/`, `src/ma-giau-lac/main.ts` |
| 03 Environment Lead | Làng quê Việt, nhà hai phòng, cửa 3D có va chạm, props và ánh sáng | `src/ma-giau-lac/world/` |
| 04 Visual / UI Lead | Tay–đèn pin 3D, spotlight/beam/animation, menu và HUD tiếng Việt | `src/ma-giau-lac/flashlight/`, `src/ma-giau-lac/ui/` |
| 05 QA / Integration Lead | Kiểm hành vi thật, cửa 3D, luật ma, đèn pin và hành trình chơi | `src/ma-giau-lac/**/*.test.ts`, `tests/e2e/ma-giau-lac/`, `docs/qa/ma-giau-lac/` |

Root sở hữu cấu hình dự án, `src/ma-giau-lac/audio/`, Electron, scripts, build assets và đóng gói.

### Quyền tự chủ của Lead

Người dùng cho phép Lead chủ động tạo thêm worker khi có nhiệm vụ độc lập hữu ích, thêm skill và công cụ hỗ trợ trong phạm vi dự án mà không cần hỏi lại từng bước. Giữ 00 và năm Lead hiện có làm nòng cốt, bảo toàn UUID. Trước khi ghi nguồn, chốt brief, đầu vào/đầu ra, một người ghi mỗi tệp và điều kiện bàn giao; đăng ký UUID, parent và lease với 00.

## Phối hợp

- Đọc `TEAM.md` trước khi nhận việc. Agent 00 Coordinator là đầu mối giao nhiệm vụ và tổng hợp kết quả cho người dùng.
- Một agent chỉ nhận một đầu việc đang thực hiện; tránh nhiệm vụ trùng hoặc cùng ghi một tệp.
- Báo cáo gồm: kết quả, tệp thay đổi, cách kiểm chứng, điều còn thiếu và phần bàn giao.
- Không báo hoàn tất game khi mới có thiết kế hoặc khung dự án; mọi khẳng định chạy được phải có kiểm chứng thực tế.
- Lưu bảng tiến độ và nội dung chờ người dùng vào `docs/coordination/STATUS.md`.

## Ngôn ngữ

Trao đổi với người dùng bằng tiếng Việt. Ngôn ngữ trong game là tiếng Việt tự nhiên.

## Personal video defaults

For any video creation or editing task, read and apply the saved user preferences in `C:/Users/phamt/.codex/skills/video-audio-preferences/SKILL.md` when narration or audio treatment is relevant. Prioritize expressive, natural narration with meaningful emphasis, pauses and varied pacing; time the picture to the voice. Preserve explicit language, tone, narration, music and silence choices. Current user instructions take precedence.

The user produces videos for international viewers. Use English as the working default for narration, on-screen text and subtitles unless the current task names another market or language. Continue communicating with the user in Vietnamese. No country or accent is fixed; adapt to a specified audience.
