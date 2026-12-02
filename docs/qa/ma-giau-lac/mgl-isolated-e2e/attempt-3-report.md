# Bàn giao QA05 — E2E attempt 3 trên SOURCE FREEZE 3 cách ly

- **Agent:** 05 — QA, Playthrough & Release Verification, UUID `01a225c9-2f81-7ff0-b57b-561c4dff8a9a`.
- **Trạng thái kiểm thử:** **BLOCKED — 8 PASS / 2 FAIL, Playwright Exit `1`**. Hai FAIL giữ nguyên, không chuyển thành PASS nhờ chẩn đoán bổ sung.
- **Worktree duy nhất:** `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`.
- **Authority:** `docs/coordination/SOURCE-AUTHORITY-ISOLATED.json`, trạng thái đọc khi bắt đầu `SOURCE_FREEZE_3_ISOLATED_RUNTIME`.
- **Phạm vi nguồn:** first slice `03I + 02I + 03J`; torch vẫn baseline `08d0c174…bc3dbce` có P1 đã biết. Chiến dịch tám màn/cutscene chỉ là spec, không nằm trong nghiệm thu runtime này.
- **Chưa ký:** visual, Gate 1–4, hành trình toàn game hoặc hết P0/P1. SOURCE FREEZE chỉ do Root kết thúc.

## 1. Tệp ghi và ràng buộc lease

Đã đọc AGENTS, LEASES, hồ sơ QA05, QUALITY-GATES, kiến trúc, source authority, freeze manifest, ledger và toàn bộ năm tệp E2E/support liên quan trước chạy. Chỉ tạo báo cáo này cùng `attempt-3-artifacts/**` trong lease QA05. Không sửa source, test, cấu hình, assertion, duration hoặc timeout; không sửa hoặc xóa các báo cáo attempt 1/2. Không khởi động lại/kill server, không commit/push, không ghi runtime thư mục chính.

Server riêng đã có sẵn `http://127.0.0.1:5174`; dùng Chrome cài sẵn (`channel: 'chrome'`), viewport `1280×800`, một worker. Screenshot/trace/video **OFF** theo cấu hình; `MGL_SKIP_SCREENSHOTS=1` chặn ảnh thủ công trong test. Không chụp/gửi ảnh cho Claude. Root tự thực hiện vòng visual riêng.

## 2. Lệnh thực chạy và thời gian

Chạy **đúng một lần**, từ worktree trên:

```sh
MGL_SKIP_SCREENSHOTS=1 node node_modules/@playwright/test/cli.js test --config /tmp/mgl-isolated-qa.config.ts --workers=1
```

- Bắt đầu `2026-11-30T10:16:09.609066+00:00` (17:16:09 giờ Việt Nam).
- Kết thúc `2026-11-30T10:18:34.846205+00:00` (17:18:34 giờ Việt Nam).
- Thời gian wrapper đo bằng monotonic clock: **145.2400502919918 s**; Playwright tóm tắt **2.4m**.
- **Playwright Exit `1`**. Wrapper lưu bằng chứng hoàn tất Exit `0` không làm thay đổi mã thoát Playwright đã ghi trong `result.json` và `exit-code.txt`.
- Không retry/rerun 10 bài để lấy kết quả khác. Không chạy lại typecheck/unit/build trong lượt QA này; bằng chứng 174 unit/typecheck/UI/build do Root/owner bàn giao là độc lập, không gán là lệnh QA05 vừa chạy.

## 3. Kết quả 10 bài nguyên bản

| Tệp / bài | Kết quả | Mốc thực kiểm |
| --- | --- | --- |
| `doors.spec.ts:3` — mở/đóng bằng E, dạy Q-peek | **FAIL** | Đã tới `Mở cửa`, hướng dẫn Q hiện, Q-down → chờ 220 ms → E; dừng tại **dòng 21** đòi `Đóng cửa` hiện ở tâm nhìn không đổi. |
| `first-slice.spec.ts:3` — vào menu/cảnh tiếng Việt | PASS | Menu, scene, focus canvas và thao tác cơ bản qua fixture. |
| `first-slice.spec.ts:22` — foreign legacy save | PASS | Continue bị disabled; giữ nguyên invalid-save fixture được phép. |
| `first-slice.spec.ts:37` — malformed JSON | PASS | Continue bị disabled; giữ nguyên invalid-save fixture. |
| `first-slice.spec.ts:37` — foreign product ở current key | PASS | Continue bị disabled; giữ nguyên invalid-save fixture. |
| `first-slice.spec.ts:44` — Continue sau reload bằng gate save thật | PASS | W 2200 ms, E mở, đọc earned save, reload, Continue enabled và mở đúng gate state. Không seed save kiếm được. |
| `rendering.spec.ts:3` — đổi viewport liên tiếp | PASS | `1280×800`, `960×640`, `1920×1080`; lit WebGL sample và kích thước canvas đạt assertion. |
| `rendering.spec.ts:28` — F và input thật | PASS | Bật/tắt F làm đổi mẫu sáng thật; mouse/D và canvas focus qua assertion. |
| `ui.spec.ts:24` — focus nút qua 12 RAF, Enter mở | **FAIL** | Nút Mở cửa đã giữ kết nối/focus qua **12 RAF** và Enter được gửi; dừng tại **dòng 38** đòi `Đóng cửa` ở tâm nhìn không đổi. |
| `ui.spec.ts:42` — paused Retry bằng Tab/Enter | PASS | Earned gate checkpoint, pause, Tab/Enter, giữ focus 12 RAF, hồi playing/canvas và reset cửa cùng clues/landmarks/checkpoint đã kiếm. |

Cả hai lỗi là `expect(locator).toBeVisible()` timeout **10000 ms**, locator `getByRole('button', { name: /Cổng phên tre đầu xóm: Đóng cửa/ })`, `element(s) not found`. Error-context của cả hai cho thấy HUD mục tiêu/control còn hoạt động, chỉ còn nút `Tạm dừng`, không có action prompt. Không có lỗi fixture Runtime/WebGL/offline-network nào xuất hiện trong log của lượt 10 bài. `stderr.log` chỉ có cảnh báo Node `NO_COLOR` bị `FORCE_COLOR` bỏ qua; đây không phải console lỗi của game.

**Giới hạn lỗi đầu tiên:** các assertion phía sau `doors.spec.ts:21` chưa chạy trong bài gốc: đọc save dòng 22, nhả Q, E đóng/mở lại, Q khi cửa mở và đi W 1700 ms qua cổng. Không nhận các bước đó là PASS của attempt 3. Ở bài UI, save assertion sau dòng 38 cũng chưa được thực thi trong bài gốc.

## 4. Đối chiếu native chỉ đọc sau lỗi — không thay kết quả suite

Để phân biệt việc mở thất bại với việc ray không còn trúng cánh đã xoay, chạy một chẩn đoán hẹp bằng Playwright/Chrome, Node Exit `0`, từ `2026-11-30T10:20:18.519Z` đến `2026-11-30T10:20:39.434Z` (thời gian chính xác lưu JSON). Hai browser context mới, chỉ click `Bắt đầu`, W 2200 ms và hai đường input `Q→E` hoặc focus nút thật/`Enter`. Mọi đọc trang chỉ dùng DOM, `document.activeElement`, `localStorage.getItem` của save game vừa tự ghi, WebGL context/drawing buffer và `requestAnimationFrame`. Không gọi app internals, không teleport, không ghi save/settings, không điều khiển mesh/state bằng evaluate.

Kết quả của **cả hai** đường input:

1. Sau W, DOM có `Mở cửa`, earned-save `village-gate.open=false`.
2. Sau Q→E hoặc Enter, giữ nguyên hướng nhìn, earned-save thành **`open=true`** và prompt **hidden**. Đường Enter có 12 mẫu focus/connected đều `true` trước activation.
3. Bấm E tại tâm khe trống vẫn **`open=true`**, không tạo target sticky/proxy.
4. Xoay chuột thật sang trái tìm cánh vật lý, DOM xuất hiện **`Đóng cửa`**. Cả hai lần thu được ở bước 22 của chuỗi mouse move 20 px/bước; đây là quan sát diagnostic, không phải cam kết tọa độ/yaw cố định cho mọi máy.
5. Bấm E khi đang nhắm cánh, earned-save thành **`open=false`** và DOM lại hiện **`Mở cửa`**.

Chẩn đoán lưu `runtimeFaults=[]` ở cả hai context; không external request, WebGL2 `1280×800`, `contextLost=false` ở mọi sample. Các sample lấy 12 RAF liên tiếp, nhịp đo khoảng 16.7 ms; số lượng và min/max chính xác trong `native-diagnostic-summary.json`. Không thấy chứng cứ RAF bị đóng băng, WebGL/runtime/network lỗi hoặc activation không mở cổng trong hai chẩn đoán này.

Nguồn sản phẩm được đọc chỉ để đối chiếu: `main.ts` tìm target bằng ray tâm vào object thật với reach; E/open xóa peek intent; `world/index.ts` gắn village target vào hai cánh thật, không có hitbox dính trong khe; `doors.ts` xoay bản lề và cập nhật collider/occluder cùng hình học. Quan sát native phù hợp việc ray tâm đi qua khe khi cánh mở. **Không đo trực tiếp góc mesh hoặc AABB bằng app internals trong chẩn đoán này**, không dùng DOM/save để tuyên bố đã nghiệm thu toàn bộ hình học, ánh sáng hay góc 18°/90° bằng mắt.

### Đề xuất chỉ đọc cho Root / PRE tiếp theo

Hai bài gốc đang đòi action close tại vị trí ray không còn trúng cánh sau khi mở. Có thể đề xuất PRE sửa đúng native aim của test: giữ assertion earned-save mở thật ngay sau activation; xác nhận prompt ẩn ở khe, E tại khe không đóng; dùng mouse thật nhắm cánh còn trong reach rồi assert `Đóng cửa`, E đóng và earned-save `false`; đưa hướng nhìn về tuyến chính trước các assert mở lại/Q-ignored/passage hiện có. Bài UI vẫn phải giữ nguyên 12 RAF connected/focused trên nút thật trước Enter; bài doors vẫn giữ Q→E và toàn bộ assertion đóng/mở/qua cổng, không thay bằng save-only.

**Chưa sửa bất kỳ test/helper nào, chưa gửi PRE hoặc chạy test mới.** Cách aim cụ thể cần review độ ổn định và proof trên nguồn đóng băng; không sửa gameplay thành sticky-target hoặc thêm proxy để làm hai bài này xanh. Hai FAIL hiện tại vẫn là BLOCKED của suite. Mọi coverage Q-ignored/passage hoặc góc/collider chưa chạy tới phải được kiểm thật trong lượt QA được Root giao sau review.

## 5. Hash guard và bằng chứng

Manifest: `docs/coordination/visual-review/mgl-vis-01/source-freeze-3-isolated-manifest.json`.

- Manifest SHA256: `fda346afe5ba2bf0681985f556c55710f8db1a17e65bf2685bb06d363ecf63f0`.
- **37/37 tệp** khớp SHA trước/sau suite và sau native diagnostic; không thiếu tệp, không đổi hash.
- Runtime inventory dưới `src/ma-giau-lac/**`: **25/25** mục đúng tập manifest, không thêm/bớt.
- `/tmp/mgl-isolated-qa.config.ts` SHA256: `9328ef77c72c79ee4323e72125560790bf072dcabb271d3c1366183905f670b9`, giữ nguyên.
- `sourceSHAStable`, `manifestStable`, `qaConfigStable` đều `true`. Final guard kiểm cả SHA và mtime so với trước suite; chi tiết `hashes-final.json`.
- Toàn bộ `/tmp/mgl-isolated-qa-attempt3` đã sao chép vào QA `reporter-results/`, gồm `.last-run.json` và hai `error-context.md`. Không có screenshot/trace/video.

Bằng chứng nằm trong `docs/qa/ma-giau-lac/mgl-isolated-e2e/attempt-3-artifacts/`:

| Artifact | Nội dung |
| --- | --- |
| `stdout.log`, `stderr.log`, `combined.log` | Đầu ra raw của đúng một lượt 10 E2E. |
| `run-start.json`, `result.json`, `exit-code.txt` | Lệnh, cwd, UTC, duration, Playwright Exit 1 và kết quả guard. |
| `hashes-before.json`, `hashes-after.json`, `hashes-final.json` | SHA từng tệp, mtime, config và inventory; đọc trước/sau. |
| `source-freeze-3-isolated-manifest.json`, `temp-config.ts.txt` | Bản sao manifest/config đúng lượt chạy. |
| `git-status-before.txt`, `git-status-after.txt` | Trạng thái worktree để đối chiếu phạm vi thay đổi. |
| `reporter-results/**` | Bản sao đầy đủ output tạm, giữ error-context của hai FAIL. |
| `native-closeprompt-diagnostic.json` | Save/DOM/RAF/WebGL/network facts và chuỗi mouse native bổ sung. |
| `native-diagnostic-summary.json` | Tóm tắt nhịp RAF, số request, faults và giới hạn kết quả bổ sung. |
| `artifact-hashes.json` | Hash toàn bộ artifact và báo cáo, không tự hash chính nó. |

## 6. Giới hạn và bàn giao tiếp

- **Người nhận:** Root / 00. Dừng chạy và dừng ghi sau bàn giao; không tự lift freeze hoặc sửa test/source.
- Dùng kết quả này duy nhất cho worktree cách ly/cổng 5174 và source hash đã nêu. Kết quả 6 PASS / 4 FAIL freeze 2 tại thư mục chính không đại diện cho nguồn này; cũng không dùng attempt 3 đại diện cho thư mục chính đang có writer ngoài phiên.
- P1 đèn pin vẫn mở. Chưa visual review, kiểm toán hình học 07, chữ ký 08, AI/ghost, đủ hành trình, campaign/cutscene runtime hoặc Windows `file://` forced-offline. Không tuyên bố hết P0/P1 hay Gate đạt.
- Root quyết định phần PRE/test aim tiếp theo và thời điểm lift SOURCE FREEZE. Diagnostic cung cấp khả năng phân loại hai assertion; không cấp quyền thay đổi nguồn hoặc nới chuẩn.
