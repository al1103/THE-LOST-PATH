# BUILD — THE TWELVE FINAL DOORS

Được phép triển khai ngày 2026-11-29. Chuẩn ưu tiên: yêu cầu hiện tại → AGENTS.md → docs/MASTER_SPEC.md → docs/IMPLEMENTATION.md → src/contracts.ts. Đợt BUILD thay các giới hạn chỉ chuẩn bị trong hồ sơ SETUP cũ. Không xin duyệt lại đề bài hoặc tạo phiên mới.

## Hợp đồng tích hợp cố định cho đợt này

- Root/phiên nguồn sở hữu package, lockfile, dependencies, vite/TypeScript/Vitest config, contracts và Electron/installer. Báo nhu cầu qua 00, không tự sửa.
- 01: `src/content/chapters.ts` export `CHAPTERS: ChapterDefinition[]` (import type từ contracts).
- 03: `src/world/index.ts` export `createWorld(chapter: ChapterDefinition | null): GameWorld` và `createAudio(): GameAudio` (có thể re-export từ audio.ts). null là hub/menu, chapter là một trong 12 thế giới. Không sửa contracts.
- 04: `src/ui/index.ts` export `createUI(container: HTMLElement, callbacks: UiCallbacks): GameUI`. Chỉ DOM/CSS, không import Three.js.
- 02: `src/main.ts` khởi tạo và nối ba module trên. `src/core/state.ts` giữ đủ public state API trong IMPLEMENTATION. Không đổi chữ ký mà chưa báo 00/root.
- Nội dung runtime và UI tiếng Anh; tài liệu/báo cáo tiếng Việt. Không CDN, font từ xa, remote fetch hoặc dịch vụ ngoài. Electron renderer phải chạy bằng file:// sau build, không phụ thuộc server.
- WorldTarget cho interactables giữ nguyên definition.id/kind/position. World tạo thêm target cho từng document, id=document.id, kind=`document`, data.documentId=document.id; không tự tạo exit nếu chapter đã có. Hub targets door-1…door-12.
- 01 ưu tiên xuất runtime content trước rồi hoàn thiện hồ sơ. Mỗi chapter có 3 node cơ chế + exit, ID node-1/node-2/node-3/exit (phân biệt theo chapter hiện tại), kind puzzle/exit. data có thể chứa thông tin narrative/options; 02 phân nhánh theo mechanic. Document ID duy nhất c01-doc-1...c12-doc-2, có position rõ ràng. node vị trí lần lượt [-10,1.2,7], [9,1.2,-2], [-7,1.2,-12]; exit [0,1.5,-22]. Có thể thêm mục tiêu khi cần nhưng báo 00 trước để giữ tích hợp.
- 03 xây không gian quanh các anchor trên, spawn [0,1.7,19], không đặt collider chặn mục tiêu hoặc lối đi. 02 phải kiểm tra khoảng cách/raycast thực; không hoàn thành bằng tương tác từ xa.

## BUILD-01 — Narrative/Game Director

Phiên `01a225c9-2f3c-75a3-8cc5-f21f0b0637b2`.
Chỉ ghi `src/content/chapters.ts`, `docs/chapters/`, `docs/game-design/`.

1. Hiện thực đủ 12 ChapterDefinition theo bảng IMPLEMENTATION và giao tiếp trên; mỗi chương >=2 tài liệu nội dung cụ thể, intro/midpoint/outro, objective/hint đúng cơ chế. Không spoil hệ thống ở chương đầu; 03:17 giữ ý nghĩa tới cuối.
2. Viết 12 tệp chương riêng, đầy đủ A–H của MASTER_SPEC. B mỗi chương >=4 shot với đủ 9 trường; C đủ 6 đoạn; D bằng chứng nguyên văn; E >=3 event có trigger/control/camera/audio/state; F thoại đầy đủ; G flags; H chuyển tiếp cụ thể. Phân biệt thời lượng bản full và playable.
3. `docs/game-design/` lưu narrative/mechanic matrix, nghiệm thu và backlog thực tế; không nhận full production đã làm.
4. Đọc lại/kiểm tra data cùng contracts, chạy test content khi có, báo các tệp và cơ chế cần 02 kết nối.

## BUILD-02 — Gameplay/AI + integration

Phiên `01a225c9-2ec1-7b02-8b4a-2ddd750903a4`.
Chỉ ghi `src/main.ts`, `src/core/`, `src/player/`, `tests/state.test.ts`. Không sửa package/config/contracts/module của người khác.

1. TDD state API: viết tests/state.test.ts và chứng minh đỏ trước state.ts, rồi xanh. Đủ progression hợp lệ/idempotent, reject save malformed, immutable, endings/thresholds/caller storage catch.
2. Startup WebGL/renderer + real movement, collision, mouse/pointer lock và drag fallback, WASD/arrows, Shift, crouch, lens Q, torch F, E, J/Tab/Esc. Đèn và settings có tác dụng thật, reducedMotion tắt bob/shake.
3. Hub 12 doors unlock theo progression; cinematic/subtitles/skip; journal chỉ collected; lựa chọn flags/evidence thực; save checkpoint/retry/continue; đủ 12 cơ chế khác nhau đúng IMPLEMENTATION, không chỉ E ba lần.
4. Threat patrol/gaze, hazard fail/retry, timed signal/flood/warmth, echo đồng thời, gravity gating, identity/testimony/final endings đúng canon. UI lựa chọn không bỏ qua range/lens/timing.
5. Dùng exports cố định phía trên; bắt lỗi storage và start/audio. Public QA chỉ dùng state API hoặc thao tác người dùng, không tạo cheat global mặc định. Tự npm test/build khi phần phụ thuộc sẵn sàng; báo lỗi thuộc người khác cho 00.

## BUILD-03 — World/character/audio

Phiên `01a225c9-2efe-7e30-8275-94d4aced0fd5`.
Chỉ ghi `src/world/` (toàn bộ procedural, không cần asset ngoài). Đọc skill 3dviz-pro-max và lighting guide liên quan.

1. createWorld + createAudio theo chữ ký trên. 13 scene thực (hub+12), silhouette/địa hình/props/palette/theme khác nhau, sương chiều sâu/lighting/shadow/material aging. Vùng tối vẫn thấy đường/targets. Khuôn hình menu nhìn thấy thành phố và 12-door tower.
2. Pocket watch đọc 03:17; người/bóng Elias/The First có silhouette người chứ không chỉ sphere. scale người ~1.7m, bố trí ánh sáng/mục tiêu không bị collider che.
3. World targets chính xác content, document targets, memoryOnly ẩn khi lens tắt, update water/gravity/threat theo WorldContext, enemy group nếu thích hợp. Không tự xử lý tiến trình gameplay.
4. Synth Web Audio: ambience/footstep/threat/cue, audio.resume được gọi từ user gesture bởi runtime; volume và dispose sạch. Không tự nhận có voice acting/photoreal.
5. Kiểm tra type/build, mô tả cách 02 cập nhật context và các giới hạn hình ảnh/audio. Không sửa main/UI/content/contracts.

## BUILD-04 — UI/presentation

Phiên `01a225c9-2fc0-78b2-9e52-c0f2bae93ca7`.
Chỉ ghi `src/ui/`; createUI theo chữ ký trên. Có thể đọc skill UI phù hợp, không hỏi duyệt lại thiết kế đã có.

1. Menu kiểu bìa phim THE TWELVE FINAL DOORS vẫn thấy 3D; HUD gọn, mục tiêu/prompt/lens/torch/stamina/danger/resource/progress; subtitle readable; cinematic skip.
2. Choices thực bằng callbacks, document/journal chỉ dữ liệu snapshot hiện có, pause/resume/settings/death/retry/ending/new game/continue. Không hiện spoiler chapter chưa mở.
3. Âm lượng, brightness, sensitivity, reducedMotion gọi onSettings hợp lệ; runtime áp dụng. Keyboard/focus và accessible label; thao tác menu không làm người chơi lạc focus/input; click-to-play dễ hiểu.
4. CSS responsive desktop, không overlay dashboard che scene; không remote font/CDN. update không dựng lại toàn DOM mỗi frame khiến input/focus reset. destroy dọn listener/DOM.
5. Test type/build và báo event/data mà 02 cần nối; không sửa gameplay/world/content/contracts.

## BUILD-05 — QA/test/README

Phiên `01a225c9-2f81-7ff0-b57b-561c4dff8a9a`.
Chỉ ghi `tests/content.test.ts`, `tests/e2e/`, `playwright.config.ts`, `docs/qa/`, `README.md`. tests/state.test.ts thuộc 02. Không package/config khác.

1. Viết content tests đúng runtime contract và 12 docs A–H; kiểm tra id/theme/mechanic duy nhất, đủ documents/dialogue/position/exit, không chỉ file tồn tại.
2. E2E renderer với control thật: new game, cinematic skip, movement/look/interact, settings pause/journal, first puzzle và save/continue/retry. Không chỉnh save rồi gọi đó là chơi 12 chương.
3. Ít nhất một smoke Electron thật bằng Playwright _electron (file:// offline), bắt pageerror/renderer crash và remote request. Build/app có thể chưa sẵn sàng ngay: viết tests trước, chờ file xuất hiện rồi chạy, không bàn giao chỉ vì tạm thiếu dependency.
4. Kiểm tra public state progression/endings bằng hàm thật; kiểm thử từng mechanic khi runtime sẵn. Ghi rõ cái nào đã thao tác, cái nào mới unit/static và hướng dẫn 12 chương có thể tái hiện.
5. README hướng dẫn bộ cài/app Windows là chính, dev commands phụ; QA report có command/output/actual evidence/limitations/backlog, không fake UI traversal. Báo lỗi tái hiện và owner qua 00.

## Nghiệm thu và phối hợp

- Một việc đang chạy/agent, tệp riêng; không tự tạo thread/subagent. Có blocker thật thì báo 00 và tiếp tục phần độc lập. Không thay model/cài toàn máy.
- Agent báo tệp thay đổi, lệnh/đầu ra, điều còn thiếu, giao diện tích hợp; không dừng ở đề xuất. Các bản thiết kế/metadata từ SETUP cũ không chặn BUILD được cấp phép.
- 00 chạy npm test, npm run build, npx playwright test khi đủ module; lỗi giao về đúng owner. Root độc quyền dependency/Electron/installer, tự kiểm tra hình ảnh/app/installer. Không tự nhận installer đã chạy trước bằng chứng root.
- Bản playable 12 chương cô đọng + đủ hồ sơ A–H là mục tiêu. Phân biệt playable/procedural/subtitle với full cinematic nhiều giờ, photoreal/mocap/voice production.

## BUILD-01-R1 — đồng bộ tài liệu sau CH04 fix

Owner01, sau BUILD-01 completed/idle. Chỉ cập nhật docs/game-design/ và docs/chapters/04-do-no-harm.md nếu cần; KHÔNG sửa src/content hoặc bất kỳ source nào trong cửa sổ source-stable/QA. CH04 hiện tách relay1–0–1 khỏi allocation cuối, preserve/disconnect đều hoàn thành với care1/defiance0 và care0/defiance1; allocation đã hoàn thành không đổi và replay không nhân flags. Đánh dấu blocker handoff là đã sửa (giữ lịch sử), cập nhật acceptance/matrix/backlog/chapter4 cho đúng hiện trạng, không nhận UIbranch đã test nếu chưa có evidence. Đọc source02/regression để đối chiếu, kiểm content không ghi dist, rồi báo00 file/kếtquả/giới hạn.
