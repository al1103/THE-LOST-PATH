# BUILD-04 — bàn giao module UI

> Hồ sơ lịch sử 0.1.0. Bàn giao hiện tại 0.2.0 ở INTEGRATION-V2.md; không dùng số liệu/ảnh V1 này làm V2 pass.

- Export sẵn: `createUI(container: HTMLElement, callbacks: UiCallbacks): GameUI` từ `src/ui/index.ts`; CSS import nội bộ, không dependency/engine/CDN/font ngoài.
- Gọi `update(snapshot)` khi trạng thái đổi hoặc mỗi frame; các phần tử tĩnh và input được giữ nguyên, chỉ thay danh sách khi dữ liệu đổi.
- Runtime sở hữu state, input, âm thanh, render brightness và lưu settings. UI gọi `onSettings` với toàn bộ Settings: volume 0–1, brightness 0.5–1.8, sensitivity 0.2–3 (hệ số), reducedMotion boolean; khớp sanitizeSettings hiện tại của 02.
- `onStart`, `onContinue`, `onResume`, `onRestartChapter`, `onMenu`, `onInteract`, `onToggleMemory`, `onChoice(id)`, `onJournal`, `onSkipCinematic` nối đúng contracts. Resume dùng cho thoát pause/journal hoặc rời lựa chọn; runtime vẫn kiểm tra điều kiện tương tác.
- HUD stamina/danger/resource.value là tỷ lệ 0–1. progress/total là số bước. Chỉ snapshot hiện tại được hiển thị; UI không import danh sách chương.
- Journal lấy giao của `snapshot.journal` và `save.collected`, không đọc `chapter.documents`. Thu tài liệu: runtime lưu collected, chuyển phase journal rồi gọi `showDocument(doc)`; UI không tự thay đổi gameplay phase.
- `subtitle(line|null)` do cinematic runtime quản lý thời lượng. `toast(text)` tự ẩn sau 4.5 giây. Dialog pause/settings/journal có focus native; bàn phím ở modal không truyền xuống gameplay. Runtime nên bỏ pressed keys và pointer lock khi rời playing/hub.
- `destroy()` dọn listener, timer, dialog và DOM; không động canvas hoặc save.
- Kiểm chứng riêng: `node src/ui/check-ui.mjs` chạy UI thật qua Vite tạm và Edge headless có sẵn; đổi `UI_BROWSER_CHANNEL` nếu cần Chrome. Không cần thay config/dependency. Ảnh kiểm tra tại `src/ui/check-ui.png`.
- Đây là presentation của bản playable; cảnh 3D, cinematic camera, progression, save và tác dụng âm thanh/brightness/sensitivity thuộc 02/03, cần kiểm chứng khi tích hợp.

## Bằng chứng kiểm chứng ngày 2026-11-29

- `node src/ui/check-ui.mjs --game`: PASS UI contract và smoke runtime thật, exit 0; Edge headless có sẵn. Có menu với canvas 3D, Begin → hub, Esc pause, settings thực sự lưu localStorage, giảm chuyển động, resume và journal; không pageerror trong lượt chạy.
- Kiểm tra riêng UI sau chỉnh sửa cuối: `npx tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution bundler --lib ES2022,DOM,DOM.Iterable src/ui/index.ts src/ui/styles.d.ts` exit 0; chạy lại `node src/ui/check-ui.mjs` PASS/exit 0.
- Contract check: callback thật qua button/input, journal chặn tài liệu chưa collected, 120 update không mất slider focus, 60 update nội dung puzzle không mất focus lựa chọn, trở lại opener từ settings, phụ đề dùng textContent/ẩn ở menu, cinematic skip, retry/ending/continue, desktop 800×600 và destroy.
- Đã xem ảnh `check-game-menu.png`, `check-game-hud.png`, `check-game-settings.png`: menu chừa cảnh 3D, HUD gọn, settings đọc được; ảnh nằm trong thư mục này để 00/root kiểm tra.
- Lượt build tích hợp đầu đã exit 0. Lượt kiểm tra chung sau đó, khi các module khác tiếp tục được sửa, dừng tại `src/world/index.ts:141` do `portalMaterial` chưa khai báo (03); không sửa thay owner.
- Lượt `npm test` gần nhất: 50 pass / 5 fail; thiếu hồ sơ chương 10–12 (01), so sánh chính xác chiều cao `1.6999999999999997` với `1.7` ở tests/state.test.ts:62 (02), và world `portalMaterial` (03). 00 cần chạy lại sau bàn giao của các owner.
- Chưa kiểm thử toàn bộ hành trình 12 chương, chất lượng âm thanh nghe trực tiếp hoặc bộ cài Electron; các ảnh trên là renderer thực và fixture riêng, không phải bằng chứng toàn game đã hoàn tất.
- Đã nhận lease root độc quyền build/dist + packaging; không còn build đang chạy, không chạy lại lệnh ghi dist trước khi 00/root release.
