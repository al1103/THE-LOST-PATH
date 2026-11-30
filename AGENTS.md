# Hệ thống Đa Agent Chặt chẽ: 1 Điều phối + 5 Lead Nòng cốt + 3 Chuyên gia Kiểm định

## 1. Mục tiêu Sản phẩm Hiện tại

Sản phẩm duy nhất đang phát triển là **MA GIẤU — LẠC** (`0.1.0`, App ID `vn.magiau.lac`): game kinh dị 3D góc nhìn thứ nhất lấy bối cảnh xóm quê Việt Nam cổ xưa bỏ hoang, **ma mị, rùng rợn** (nhà cột cao bê tông cũ mốc nứt nẻ đặt trên đế đá loe, mái dốc xà lộ tối màu xiêu vẹo, cổng tre mục, xe kéo gỗ gãy, đèn dầu/nến bàn thờ leo lét) — **ĐÃ loại bỏ hoàn toàn** định hướng "nhà tranh vách đất bùn trát rơm nghèo khổ" trước đây (chính thức đổi hướng theo yêu cầu người dùng 2026-11-30: "bỏ nhà tranh vách đất đi và đập hết đi làm lại từ đầu sao cho ma mị"), render theo phong cách **3D toon / graphic-novel kinh dị** (viền mực đen toàn cảnh, cel-shading phẳng, đèn pin là nguồn sáng chính, sepia→đen), chơi ngoại tuyến 100% trên Windows x64.

- **Tài liệu gốc bắt buộc đọc:**
  1. [docs/README.md](docs/README.md) — Chỉ mục toàn bộ tài liệu dự án
  2. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Kiến trúc phân lớp & hằng số vật lý/công bằng bất biến
  3. [docs/QUALITY-GATES.md](docs/QUALITY-GATES.md) — 4 Cổng Mốc kiểm duyệt (`Gate 1` → `Gate 4`) & tiêu chí chặn `P0`/`P1`
  4. [docs/superpowers/specs/2026-11-29-ma-giau-lac-design.md](docs/superpowers/specs/2026-11-29-ma-giau-lac-design.md) & [docs/superpowers/plans/2026-11-29-ma-giau-lac.md](docs/superpowers/plans/2026-11-29-ma-giau-lac.md)
- **Không gian mã nguồn & công cụ:** Toàn bộ mã runtime đặt độc lập tại `src/ma-giau-lac/`, kiểm tra bằng `tsconfig.ma-giau-lac.json`, `vitest.ma-giau-lac.config.ts`, `playwright.ma-giau-lac.config.ts`. Đầu ra phát hành đặt tại `release/ma-giau-lac/0.1.0/`.

## 2. Cơ cấu Đội ngũ & Phạm vi Độc quyền (`Single-Writer Leases`)

Giữ nguyên UUID của `00 Coordinator` và 5 Lead nòng cốt (`01`–`05`), đồng thời bổ sung 3 Agent chuyên gia (`06`–`08`) để khóa chặt âm thanh ngoại tuyến, kiểm toán hình học/công bằng và kiểm duyệt độc lập từng mốc:

| Mã | Vai trò | Hồ sơ quy chuẩn | Phạm vi được phép ghi (Không chồng chéo) |
| --- | --- | --- | --- |
| `00` | Chief Coordinator & Release Governor | `docs/agents/00-coordinator.md` | `AGENTS.md`, `TEAM.md`, `ORCHESTRATION.md`, `agents.json`, `docs/*.md`, `docs/coordination/**`, `docs/agents/**` |
| `01` | Narrative, Folklore & Level Lead | `docs/agents/01-game-designer.md` | `src/ma-giau-lac/content/**`, `docs/superpowers/**` |
| `02` | Gameplay Systems, State & Ghost AI Lead | `docs/agents/02-gameplay-developer.md` | `src/ma-giau-lac/contracts.ts`, `src/ma-giau-lac/main.ts`, `src/ma-giau-lac/core/**` |
| `03` | 3D Environment & Physical Doors Lead | `docs/agents/03-3d-artist.md` | `src/ma-giau-lac/world/**` |
| `04` | 3D Viewmodel & Accessible UI Lead | `docs/agents/04-ui-developer.md` | `src/ma-giau-lac/flashlight/**`, `src/ma-giau-lac/ui/**` |
| `05` | QA, Playthrough & Release Verifier | `docs/agents/05-qa-tester.md` | `tests/e2e/ma-giau-lac/**`, `docs/qa/ma-giau-lac/**` |
| `06` | Soundscape & Offline Audio Specialist | `docs/agents/06-audio-specialist.md` | `src/ma-giau-lac/audio/**`, `public/ma-giau-lac/audio/**` |
| `07` | Spatial Geometry & Fairness Auditor *(Read-only)* | `docs/agents/07-spatial-fairness-auditor.md` | Chỉ ghi báo cáo kiểm toán `docs/reviews/ma-giau-lac/spatial-audit-*.md` |
| `08` | Independent Milestone Gate Reviewer *(Read-only)* | `docs/agents/08-gate-reviewer.md` | Chỉ ghi biên bản cổng mốc `docs/reviews/ma-giau-lac/milestone-*-review.md` |
| `Root` | Platform, Packaging & Build Owner | `TEAM.md` | `package.json`, `package-lock.json`, `index.html`, `vite.config.ts`, `*.config.ts`, `tsconfig*.json`, `electron/**`, `scripts/**`, `build/**`, `dist/**`, `release/ma-giau-lac/**`, `.claude/agents/**` |

Các định nghĩa subagent tương ứng cũng có sẵn trong `.claude/agents/mgl-*.md` để gọi trực tiếp khi kiểm tra hoặc triển khai theo từng mảng.

## 3. Quy tắc Kỹ thuật & Phối hợp Bắt buộc

1. **Một người ghi mỗi tệp (`One Writer Per File`):** Đối chiếu `docs/coordination/LEASES.json` trước mọi thao tác ghi. Không tự ý sửa vùng của Agent khác khi chưa được `00` chuyển lease tường minh.
   - **Bắt buộc chống ghi đè đồng thời ngoài tầm kiểm soát (bài học sự cố 2026-11-30):** nhiều phiên Claude Code có thể cùng mở trên cùng một thư mục dự án song song mà hệ thống lease tĩnh này KHÔNG tự phát hiện được. Trước khi bắt đầu sửa một tệp đã lease, agent phải `Read` lại tệp đó NGAY TRƯỚC khi ghi (không dùng bản đã đọc từ đầu phiên nếu phiên kéo dài nhiều phút). Sau khi hoàn tất một tác vụ ghi kéo dài (> ~2 phút hoặc > 5 lượt sửa), agent PHẢI kiểm tra lại `git diff`/thời gian sửa đổi của tệp đó xem có bị ai khác ghi đè trong lúc mình đang làm hay không, trước khi báo cáo hoàn tất.
   - Nếu phát hiện tệp đã đổi nội dung theo hướng mình không kiểm soát (vật liệu/kiến trúc/giá trị số khác lạ không phải do mình vừa sửa): **TUYỆT ĐỐI không tự ý ghi đè hay âm thầm revert** — dừng lại, báo cáo rõ nội dung xung đột cho điều phối/người dùng quyết định trước khi tiếp tục (xem cách Agent 03 xử lý đúng sự cố ghi đè `world/index.ts` ngày 2026-11-30 làm mẫu).
   - **Nguyên tắc chung (áp dụng cho MỌI thay đổi xuyên lease, không riêng ví dụ nào):** khi một thay đổi động tới bất kỳ kiểu/hàm/hằng số dùng chung (ví dụ `DoorId`, `InteractionTarget`, tên object 3D mà agent khác tra cứu theo chuỗi, key trong `SaveData`...), agent phải tự `grep` toàn bộ `src/ma-giau-lac/**` (và `tests/**`) để liệt kê HẾT nơi tiêu thụ trước khi coi là xong — không chỉ tự tin vì tệp mình sở hữu đã xanh. Người điều phối (`00`) CHỈ ĐỊNH THỨ TỰ tường minh cho từng Agent liên quan (ai sửa hợp đồng gốc trước, ai cập nhật nơi tiêu thụ sau) thay vì chạy song song không kiểm soát, để tránh trạng thái biên dịch lỗi kéo dài hoặc hai bên tự đoán sai ý nhau. (Ví dụ đã xảy ra: sửa `DoorId` trong `contracts.ts` kéo theo `world/**`.)
   - **Tự kiểm tra trước khi báo cáo hoàn tất (Self-Verification — áp dụng cho MỌI loại việc, không chỉ xung đột ghi tệp):** không được coi một việc là "xong" chỉ vì `typecheck`/`test` của riêng phạm vi mình xanh. Trước khi gửi báo cáo hoàn tất, agent phải tự đặt câu hỏi "lỗi cơ bản nào người dùng sẽ thấy ngay khi mở game lên mà mình chưa tự kiểm?" và chủ động kiểm tra, cụ thể:
     - Thay đổi hình học/bố cục 3D: tự rà soát toạ độ các object mới/vừa dời có `Box3`/AABB chồng lấn bất hợp lý với object khác không (ví dụ cột chồng lên ghế) — đừng để người dùng tự chụp ảnh rồi phát hiện ra.
     - Thay đổi hợp đồng dùng chung: chạy `npm run typecheck`/`npm test` ở **toàn bộ project**, không chỉ tệp mình sửa, trước khi báo cáo Exit 0.
     - Thay đổi liên quan hiển thị/game thật: nếu có thể, tự chạy thử (chụp ảnh gameplay thật qua `scripts/capture-worlds.mjs` hoặc tương đương) thay vì chỉ suy luận từ số liệu, để bắt lỗi "cơ bản" sớm nhất có thể thay vì để lộ ra ở vòng phản hồi sau với người dùng.
2. **Tuân thủ cứng các bất biến trong `docs/ARCHITECTURE.md`:**
   - Khóa lưu duy nhất `ma-giau-lac-save-v1`; không bao giờ nhận save ngoại lai.
   - Cửa 3D xoay bản lề thật `0°` / `18°` (`Q`-peek `~0.25 m`) / `90°` (`E` hủy `Q` mở thẳng `90°`; `Q` bị bỏ qua khi cửa đang mở), đồng bộ tuyệt đối giữa mesh, `Box3` collider và `occluders`.
   - Thực thể trốn tìm chỉ đổi chỗ khi cả 4 điểm mẫu bị che kín và nằm ngoài frustum + `12°`; bị nhìn thì dừng tối đa `2 s` rồi lùi bộ `≤ 0.8 m/s`; cảnh báo săn `≥ 5 m` và tối thiểu `3 s` trước khi bắt ở `≤ 1.1 m` khi khuất tầm nhìn.
   - Giải phóng sạch 100% `BufferGeometry`, `Material`, `Texture`, `AudioContext` và `EventListener` trong `dispose()` / `stop()`.
   - Offline tuyệt đối dưới `file://`, không gọi mạng ngoài ở runtime, không viết comment thừa trong code.
   - **Phong cách hình ảnh: 3D toon / graphic-novel kinh dị — mô hình 3D thật nhưng render giống trang truyện tranh/webtoon vẽ tay: viền mực đen dày bao quanh MỌI vật thể, cel-shading phẳng từng mảng (không gradient mượt), tương phản sáng/tối cực mạnh (chiaroscuro), đèn pin là nguồn sáng chính, bảng màu nâu/sepia ở vùng sáng → gần đen tuyền ở vùng tối. Nghiệm thu bằng ẢNH CHỤP gameplay thực tế, không phải grep. Xem Mục 4 (đã cập nhật 2026-11-30, thay thế định hướng PBR-mềm trước đây).**
3. **Bàn giao bằng bằng chứng thật (`docs/coordination/HANDOFF-TEMPLATE.md`):**
   - Mọi báo cáo hoàn tất phải kèm lệnh đã chạy thực tế (`npm run typecheck`, `npm test`, `check-ui.mjs`, `test:e2e`) với Exit `0`.
   - Không qua mốc mới nếu `07` (cho Gate 2–3), `05` (QA) và `08` (Gate Reviewer độc lập) chưa xác nhận sạch lỗi `P0`/`P1` theo `docs/QUALITY-GATES.md`.
   - Trong cửa sổ `SOURCE FREEZE` (E2E hành trình hoặc đóng gói Windows), mọi nhóm ngừng sửa mã nguồn để bảo toàn hiệu lực bằng chứng kiểm thử.

## 4. Phong cách Hình ảnh Bắt buộc (3D Toon / Graphic-Novel Kinh dị — Cập nhật 2026-11-30)

> **Bất biến nghệ thuật, ngang hàng các bất biến ở Mục 3. Thay thế hoàn toàn định hướng "PBR mềm + viền chỉ nhân vật" cũ, theo yêu cầu đổi hướng chính thức của người dùng ngày 2026-11-30.** Mô hình 3D vẫn dựng thật (hình học, ánh sáng thật trong scene three.js), nhưng lớp hiển thị cuối (render/post-process) phải cho cảm giác như một trang truyện tranh/webtoon kinh dị vẽ tay: **viền mực đen dày bao quanh MỌI vật thể** (môi trường lẫn nhân vật/đồ vật, không còn giới hạn chỉ nhân vật/vật chính), **cel-shading phẳng từng mảng** (không gradient mượt kiểu PBR liên tục), **tương phản sáng/tối cực mạnh (chiaroscuro)**, **đèn pin là nguồn sáng chính** dẫn dắt tầm nhìn, **bảng màu nâu/sepia ở vùng sáng → gần đen tuyền ở vùng tối**. Chỉ đổi lớp hiển thị; không đụng gameplay, cơ chế cửa 3D (góc bản lề/collider/occluder), cơ chế đèn pin (pin/sạc), save `ma-giau-lac-save-v1`, hay quy tắc dispose.

1. **Viền mực (ink outline) TOÀN CẢNH:** mọi vật thể trong cảnh đều có viền đen dày, rõ nét — không còn giới hạn chỉ nhân vật/vật thể tương tác như quy định cũ. Có thể mở rộng từ pass edge-detection (normal + depth) đã có trong `main.ts`, nhưng phải tăng độ dày/độ tương phản viền và áp cho toàn bộ hình học trong cảnh.
2. **Cel-shading phẳng từng mảng:** lượng tử hoá độ sáng vật liệu thành các bậc sáng-tối rời rạc (ví dụ 2–4 bậc rõ rệt) thay vì gradient mượt liên tục. Có thể giữ hình học/bóng đổ thật của three.js nhưng thêm bước lượng tử hoá trong shader post-process hoặc đổi sang vật liệu có gradient map rời rạc (`MeshToonMaterial` + `gradientMap`, hoặc `onBeforeCompile` lượng tử hoá ánh sáng).
3. **Chiaroscuro cực mạnh, đèn pin là nguồn sáng chính:** giảm mạnh/triệt tiêu ánh sáng nền (hemisphere/trăng), để đèn pin là nguồn sáng chủ đạo dẫn dắt tầm nhìn; vùng ngoài chùm đèn pin tối gần như đen tuyền.
4. **Bảng màu:** vùng được chiếu sáng ngả nâu/sepia ấm; vùng tối chuyển gần như đen tuyền (thay cho tông bạc màu/nâu-vàng nến dịu của quy định cũ).
5. **`renderer.toneMapping`:** không bắt buộc giữ `ACESFilmicToneMapping`/`AgXToneMapping` như quy định cũ — được phép dùng `NoToneMapping` hoặc tone mapping khác nếu phù hợp với hiệu ứng cel-shading/chiaroscuro, miễn giữ `outputColorSpace = THREE.SRGBColorSpace`.
6. **Không khí kinh dị:** `THREE.Fog`/`FogExp2` tối, **vignette + grain** (post nhẹ, bundle offline), bụi lơ lửng — giữ nguyên tinh thần nhưng có thể tăng cường độ cho khớp chiaroscuro mạnh hơn.
7. **Nghiệm thu = SO ẢNH, KHÔNG grep:** chụp màn hình gameplay thực tế (`node scripts/capture-worlds.mjs` hoặc ảnh từ `npm run verify:win`) rồi đối chiếu với mô tả phong cách ở trên (viền mực toàn cảnh, cel-shading phẳng, chiaroscuro mạnh, đèn pin là nguồn sáng chính, palette nâu/sepia→đen). `docs/art-reference/` (khung mẫu PBR mềm cũ) không còn là chuẩn đối chiếu bắt buộc duy nhất cho tới khi có khung mẫu mới; Agent `08` + QA `05` + người dùng xác nhận trực tiếp qua ảnh chụp gameplay mới qua. Vì là đích THỊ GIÁC, tiêu chí này KHÔNG thay bằng grep từ khóa được.

## 5. Ngôn ngữ

- Trao đổi với người dùng và viết tài liệu điều phối bằng **tiếng Việt**.
- Toàn bộ nội dung hiển thị trong game là **tiếng Việt tự nhiên**, đúng bối cảnh nông thôn Việt Nam xưa.

## Personal video defaults

For any video creation or editing task, read and apply the saved user preferences in `C:/Users/phamt/.codex/skills/video-audio-preferences/SKILL.md` when narration or audio treatment is relevant. Prioritize expressive, natural narration with meaningful emphasis, pauses and varied pacing; time the picture to the voice. Preserve explicit language, tone, narration, music and silence choices. Current user instructions take precedence.

The user produces videos for international viewers. Use English as the working default for narration, on-screen text and subtitles unless the current task names another market or language. Continue communicating with the user in Vietnamese. No country or accent is fixed; adapt to a specified audience.
