# QA Notes — Tuyến manh mối (tờ họa đồ → giếng → sân đình → nhà bên ao)

- **Ngày kiểm thử:** 2026-12-01
- **Agent:** 05 (QA, Playthrough & Release Verification Lead)
- **Tệp test:** `tests/e2e/ma-giau-lac/story-progression.spec.ts`
- **Helper mới:** `RealisticNavigator`, `readPlayerTelemetry` trong `tests/e2e/ma-giau-lac/test-support.ts`

## 1. Phương pháp kiểm thử

Vì không có API nội bộ nào lộ ra để test, tôi dùng chính phím tắt debug **F9** đã có sẵn
trong `main.ts` (`saveDevScreenshot`) để đọc thật vị trí/góc nhìn/raycast-target của người
chơi qua toast UI (`DEV: x=... y=... z=... yaw=...° · nhìn: <id>`), từ đó lái chuột/bàn phím
thật (`page.keyboard`, `page.mouse`) tới đúng vật thể rồi nhấn `E` tương tác — đúng tinh thần
"Evidence Over Assertions" (không gọi hàm nội bộ, không set state khống). Toạ độ world các
mốc (tờ họa đồ, giếng, sân đình, nhà bên ao) được tính từ `src/ma-giau-lac/world/index.ts`
và `src/ma-giau-lac/world/levels/{02-gieng,03-san-dinh,05-nha-ben-ao}.ts` + `layout.ts`
(cộng offset `zone.origin` với toạ độ cục bộ từng prop), sau đó xác nhận lại bằng quan sát
thực tế (F9) trước khi đưa vào test.

## 2. Những gì đã xác nhận chạy PASS (phiên bản nguồn ổn định)

Chạy bằng `npx playwright test story-progression.spec.ts` trỏ vào một dev-server Vite
riêng (cổng 5179, không chung với các agent khác) khi `npm run typecheck` sạch tại thời
điểm chạy:

- `shows the pre-map objective, then the post-map objective after inspecting the cart note`
  — **PASS** (xác nhận 2 lần độc lập, ~23–28s/lần): HUD hiện đúng
  `NARRATIVE_COPY.hud.beforeMap`, nhặt được `map-note` qua raycast thật (yaw≈1°, pitch≈−32°
  so với camera, khớp vị trí thật của prop trên xe kéo), toast đúng nội dung, objective đổi
  sang `afterMap`, `clues` trong save chứa `paper-map`.
- `diagnostic: confirms real player telemetry via the F9 dev overlay stays stable after a
  short walk` — **PASS** (nhiều lần): xác nhận W di chuyển thật ngay sau khi bấm Bắt đầu.

## 3. Những gì VIẾT ĐÚNG logic nhưng CHƯA xác nhận PASS ổn định trong phiên này

- `rejects the communal-yard notice before the well paper is collected`
- `collects well -> communal yard -> pond clues in order with matching objective and
  checkpoint updates` (gồm cả việc nhặt lại `clueRepeated`)
- `persists the checkpoint and collected clues after reloading mid-playthrough`

Logic 3 test này đúng theo `src/ma-giau-lac/core/progression.ts` (thứ tự
`LANDMARK_ORDER`/`LANDMARK_CLUES`) và `content/narrative.ts`. Tôi đã **xác nhận bằng tay**
(không qua assertion) rằng việc nhặt mảnh giấy ở giếng (`level02-well-paper`) hoạt động thật
khi đi bộ+ngắm bằng chuột thật tới gần toạ độ world `(-9.1, -3.1)` (log F9: xuất hiện
`nhìn: level02-well-paper` ở khoảng cách ~1.4 m, yaw ~55°). Tuy nhiên, chưa ghi được một lượt
chạy đầy đủ 3 mốc PASS hoàn toàn trong phiên này — xem Mục 4 lý do.

## 4. Lý do chưa xác nhận PASS ổn định — môi trường thực tế lúc chạy, KHÔNG phải lỗi thiết kế test

Trong suốt phiên kiểm thử, nhiều agent khác (ít nhất 02/03/06, theo `git diff` các tệp
`main.ts`, `core/state.ts`, `audio/*`, `contracts.ts` đổi liên tục trong lúc tôi đang chạy)
**đang sửa `src/ma-giau-lac/**` cùng lúc**, trái với khuyến nghị SOURCE FREEZE khi chạy E2E
(Mục 3, `AGENTS.md`). Bằng chứng cụ thể tôi gặp phải, mỗi lần đều tự hết khi source ổn định
lại rồi lại tái phát khi có agent khác lưu tệp tiếp:

1. `npx tsc --noEmit -p tsconfig.ma-giau-lac.json` có lúc báo lỗi thật (không phải tôi gây
   ra): `Property 'seenCutscenes' is missing...`, `Property 'presentingCutscene' is missing
   in type 'FlashlightContext'`, `onSkipCutscene, onReplayCutscene` thiếu trong
   `UICallbacks` — rõ ràng một tính năng **cutscene mới** đang được thêm vào `main.ts`/
   `flashlight/**` song song, có lúc khiến cả project không biên dịch được vài chục giây.
2. `pageerror` thật xuất hiện giữa chừng: `profileEnabled is not defined`,
   `normalTarget is not defined` — trùng thời điểm `main.ts` đang bị ghi dở bởi agent khác.
3. **Game tự reload toàn bộ về màn hình spawn giữa một lượt test đang chạy** (vị trí người
   chơi nhảy ngược về `(0, 1.6, 4.4)` dù đang ở giữa map) — chỉ có thể do Vite HMR full-reload
   khi một file được lưu, không phải do test của tôi.
4. **Phát hiện quan trọng nhất, cần báo gấp cho điều phối**: ngay cả bài test **đã có sẵn và
   từng PASS trước đây** `tests/e2e/ma-giau-lac/first-slice.spec.ts` (`starts the Vietnamese
   MA GIẤU roadside scene...`) khi tôi chạy lại kiểm chứng (không đụng vào tệp đó) thì **FAIL**
   ở bước `await expect.poll(() => document.activeElement?.tagName).toBe('CANVAS')` —
   `document.activeElement` vẫn là `BUTTON` (nút "Bắt đầu"), canvas không nhận focus như kỳ
   vọng. Đây khớp định nghĩa **P0** trong `docs/QUALITY-GATES.md` ("kẹt điều khiển sau khi
   bấm Bắt đầu"): nếu focus còn ở nút "Bắt đầu", các phím `E`/`Q`/`F`/`J` (không nằm trong
   whitelist `MOVEMENT_KEYS` của `core/player.ts`) sẽ bị `isControl(event.target)` chặn ở
   `main.ts` → người chơi đi được nhưng **không tương tác/không bật đèn pin/không hé cửa
   được**. Tôi nghi đây là tác dụng phụ tạm thời của tính năng cutscene đang được thêm dở (có
   thể cutscene mở màn chèn vào trước khi `canvas.focus()` có hiệu lực, hoặc một phần tử mới
   giành focus) — **tôi KHÔNG tự sửa vì `main.ts` thuộc lease của Agent 02, chỉ ghi nhận và
   báo gấp**. Cần Agent 02 xác nhận lại khi cutscene hoàn thiện, và 00/08 không nên mở khoá
   Gate tiếp theo nếu `first-slice.spec.ts` còn đỏ vì lý do này.

## 5. Phát hiện bố cục quan trọng khác — nhà cũ (`village-house`/`house-front`) vẫn nằm
   trong hành lang chính

Đọc mã nguồn (`src/ma-giau-lac/world/index.ts` + `world/levels/layout.ts`), xác nhận bằng
chơi thật (đi thẳng theo trục giữa lối đi sau khi mở cổng `village-gate`):

- Nhà cũ (`village-house`, cửa `house-front`) đặt tại world `(3.8, 0, -7.7)`, chiếm khoảng
  `x ∈ [0.1, 7.5]`, `z ∈ [-11.9, -5.3]` (tường/trụ có collider thật).
- `HAMLET_LANE_RECT` (hành lang chính nối 8 màn mới) là `x ∈ [-1.9, 1.9]`,
  `z ∈ [-26, 5]` — **chồng lấn** với nhà cũ ở dải `x ∈ [0.1, 1.9]`, `z ∈ [-11.9, -5.3]`.
  Tường trái của nhà cũ (`house-side-wall--1`) nằm ở world `x ≈ 0.21`, ngay giữa hành lang.
- Thực tế chơi: đi thẳng theo trục `x=0` từ cổng xuống phía nam **sẽ đụng tường nhà cũ**
  trước khi tới được các nhánh rẽ phía nam (ngõ sau đình/nhà bên ao); phải né sang mép tây
  (`x < 0`) để đi tiếp — không chặn cứng hoàn toàn nhưng gây cảm giác lạc đường, và cửa
  `house-front` (cơ chế `E`/`Q`/`18°`/`90°` vẫn hoạt động, xem `doors.spec.ts`) giờ không
  gắn với bất kỳ mục tiêu cốt truyện nào (`collectStoryClue` chỉ nhận diện
  `level02-well-paper` / `level03-yard-notice` / `level05-pond-house-letter`). Đây đúng là
  điều Agent 07 nghi ngờ: **nhà cũ và 8 màn mới đang cùng tồn tại, gây lạc hướng chơi thật**,
  cần 00 quyết định: dỡ nhà cũ, hoặc thu nhỏ lại ngoài hành lang chính, hoặc gắn nó vào cốt
  truyện.
- `village-gate` (cổng tre đầu xóm) nằm đúng tâm hành lang (`x=0, z=-1.35`) nên **vẫn chắn
  đường chính**, người chơi bắt buộc phải mở nó — cơ chế `E`/`Q` ở đây vẫn đúng tuyến chơi
  thật (đã test ở `doors.spec.ts`, tôi xác minh lại bằng tay: hoạt động đúng lúc source ổn
  định).

## 6. Việc đã làm, chưa làm

- Đã viết 5 test case theo đúng yêu cầu (HUD trước/sau khi nhặt họa đồ, nhặt sai thứ tự,
  nhặt đúng thứ tự 3 mốc + checkpoint/objective/toast, lưu/tải, chẩn đoán điều khiển).
- Đã chạy thật nhiều lần bằng Playwright thật (không giả lập), có ảnh chụp
  `docs/qa/ma-giau-lac/*.png` từ các bài test cũ còn nguyên (không bị tôi ghi đè).
- **Chưa đóng dấu PASS cuối cùng** cho 3/5 test (đơn hàng, chuỗi 3 mốc, lưu/tải) do môi
  trường (xem Mục 4) — khuyến nghị: chạy lại trong cửa sổ SOURCE FREEZE thật (không agent nào
  ghi `src/ma-giau-lac/**` trong lúc chạy), test sẽ không cần sửa gì thêm vì logic + toạ độ
  đã xác nhận đúng bằng chơi thật từng phần.
- Không có yêu cầu nào tự sửa `src/ma-giau-lac/**`; mọi phát hiện lỗi/mâu thuẫn bố cục đã ghi
  lại ở đây để báo điều phối, không tự ý sửa.
