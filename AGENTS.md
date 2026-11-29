# Hệ thống Đa Agent Chặt chẽ: 1 Điều phối + 5 Lead Nòng cốt + 3 Chuyên gia Kiểm định

## 1. Mục tiêu Sản phẩm Hiện tại

Sản phẩm duy nhất đang phát triển là **MA GIẤU — LẠC** (`0.1.0`, App ID `vn.magiau.lac`): game kinh dị 3D góc nhìn thứ nhất lấy bối cảnh xóm quê Việt Nam nghèo khổ cổ xưa **những năm 1900** (nhà tranh mái lá xơ xác, vách đất bùn trát rơm lộ cốt phên tre, xe kéo gỗ gãy, chõng tre, đèn dầu leo lét), chơi ngoại tuyến 100% trên Windows x64.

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
2. **Tuân thủ cứng các bất biến trong `docs/ARCHITECTURE.md`:**
   - Khóa lưu duy nhất `ma-giau-lac-save-v1`; không bao giờ nhận save ngoại lai.
   - Cửa 3D xoay bản lề thật `0°` / `18°` (`Q`-peek `~0.25 m`) / `90°` (`E` hủy `Q` mở thẳng `90°`; `Q` bị bỏ qua khi cửa đang mở), đồng bộ tuyệt đối giữa mesh, `Box3` collider và `occluders`.
   - Thực thể trốn tìm chỉ đổi chỗ khi cả 4 điểm mẫu bị che kín và nằm ngoài frustum + `12°`; bị nhìn thì dừng tối đa `2 s` rồi lùi bộ `≤ 0.8 m/s`; cảnh báo săn `≥ 5 m` và tối thiểu `3 s` trước khi bắt ở `≤ 1.1 m` khi khuất tầm nhìn.
   - Giải phóng sạch 100% `BufferGeometry`, `Material`, `Texture`, `AudioContext` và `EventListener` trong `dispose()` / `stop()`.
   - Offline tuyệt đối dưới `file://`, không gọi mạng ngoài ở runtime, không viết comment thừa trong code.
   - **Phong cách hình ảnh bắt buộc là cel-shading phẳng + viền mực đen (xem Mục 4). TUYỆT ĐỐI không dùng PBR tả thực (`MeshStandardMaterial`), không `ACESFilmicToneMapping`.**
3. **Bàn giao bằng bằng chứng thật (`docs/coordination/HANDOFF-TEMPLATE.md`):**
   - Mọi báo cáo hoàn tất phải kèm lệnh đã chạy thực tế (`npm run typecheck`, `npm test`, `check-ui.mjs`, `test:e2e`) với Exit `0`.
   - Không qua mốc mới nếu `07` (cho Gate 2–3), `05` (QA) và `08` (Gate Reviewer độc lập) chưa xác nhận sạch lỗi `P0`/`P1` theo `docs/QUALITY-GATES.md`.
   - Trong cửa sổ `SOURCE FREEZE` (E2E hành trình hoặc đóng gói Windows), mọi nhóm ngừng sửa mã nguồn để bảo toàn hiệu lực bằng chứng kiểm thử.

## 4. Phong cách Hình ảnh Bắt buộc (Cel-Shading + Viền Mực)

> **Đây là bất biến nghệ thuật của dự án, ngang hàng với các bất biến vật lý/công bằng ở Mục 3.** Mọi lớp hiển thị PHẢI ra "truyện tranh / viền mực", KHÔNG được ra ảnh thật mượt. Khi sửa `src/ma-giau-lac/main.ts`, `world/**`, `flashlight/**`, `ui/**` phải giữ đúng 5 điều sau. Chỉ đổi lớp hiển thị; không đụng gameplay, cửa 3D bản lề, đèn pin, save `ma-giau-lac-save-v1`, hay quy tắc dispose.

1. **Tone mapping — CẤM `ACESFilmicToneMapping`.** Trong `main.ts` dùng `renderer.toneMapping = THREE.NoToneMapping`, giữ `outputColorSpace = THREE.SRGBColorSpace`. (ACES làm mượt chuyển sắc → mất chất phẳng.)
2. **Vật liệu — CẤM `MeshStandardMaterial`/`MeshPhysicalMaterial`.** Dùng `MeshToonMaterial` với một `gradientMap` là `DataTexture` 2–4 bậc, `minFilter = magFilter = THREE.NearestFilter`, `needsUpdate = true`. Bỏ `roughness`/`metalness`. Áp cho toàn bộ `world/`, `world/doors.ts`, `flashlight/`.
3. **Viền mực đen — bắt buộc có outline.** Dùng `OutlineEffect` từ `three/examples/jsm/effects/OutlineEffect.js` (bundle qua Vite, **không CDN** vì chạy offline). Trong vòng lặp render gọi `effect.render(scene, camera)` thay cho `renderer.render(scene, camera)`. Nếu cần nét mực trong lòng vật thể, thêm post-process Sobel qua `EffectComposer` cũng được bundle offline.
4. **Ánh sáng gom bậc rõ:** 1 `AmbientLight`/`HemisphereLight` nền mạnh + đúng 1 `DirectionalLight` hướng chính; hạn chế nhiều point light mềm làm nhòe bậc Toon. Không khí kinh dị tối giữ bằng `gradientMap` ít bậc và vùng tối, không phải bằng PBR.
5. **Tiêu chí nghiệm thu (đưa vào bằng chứng handoff):** `npm run typecheck` và `npm run build` Exit `0`; `grep` toàn repo **0 kết quả** `MeshStandardMaterial` và `ACESFilmic` trong runtime; render thật 1 khung hình thấy **bề mặt phẳng theo bậc + có nét viền đen quanh vật thể**. Còn chuyển sắc mượt hoặc không có viền = CHƯA ĐẠT, bị `08` chặn.

## 5. Ngôn ngữ

- Trao đổi với người dùng và viết tài liệu điều phối bằng **tiếng Việt**.
- Toàn bộ nội dung hiển thị trong game là **tiếng Việt tự nhiên**, đúng bối cảnh nông thôn Việt Nam xưa.

## Personal video defaults

For any video creation or editing task, read and apply the saved user preferences in `C:/Users/phamt/.codex/skills/video-audio-preferences/SKILL.md` when narration or audio treatment is relevant. Prioritize expressive, natural narration with meaningful emphasis, pauses and varied pacing; time the picture to the voice. Preserve explicit language, tone, narration, music and silence choices. Current user instructions take precedence.

The user produces videos for international viewers. Use English as the working default for narration, on-screen text and subtitles unless the current task names another market or language. Continue communicating with the user in Vietnamese. No country or accent is fixed; adapt to a specified audience.
