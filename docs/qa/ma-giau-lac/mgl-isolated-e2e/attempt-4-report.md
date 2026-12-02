# Bàn giao QA05 — E2E attempt 4 / SOURCE FREEZE 4 cách ly

- **Agent:** 05 — QA, Playthrough & Release Verification, UUID `01a225c9-2f81-7ff0-b57b-561c4dff8a9a`.
- **Kết quả giới hạn:** **10/10 PASS, 0 FAIL, 0 SKIP — Playwright Exit `0`**, đúng **một lượt suite10 bài**, không rerun/retry.
- **Worktree duy nhất:** `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`; server có sẵn `http://127.0.0.1:5174`, giữ nguyên process.
- **Authority khi chạy:** `SOURCE_FREEZE_4_ISOLATED_RUNTIME`, đã đọc source authority/ledger/lease và freeze manifest trước chạy.
- **Source:** `03I + 02I + 03J` cùng test-only `MGL-QA-NATIVE-04` byte-exact PRE22; không có campaign/cutscene runtime hoặc final torch.
- **Không ký:** visual, Gate 1–4, hếtP0/P1, AI/hành trình đầy đủ hoặc Windows forced-offline. **P1 đèn pin vẫn mở; SOURCE FREEZE4 chưa tự lift.**

## 1. Phạm vi ghi / bảo toàn

Chỉ tạo báo cáo này và `attempt-4-artifacts/**` trong lease QA05. Không sửa runtime, test, helper, config, duration, timeout, assertion hoặc fixture whitelist. Không ghi thư mục chính, không restart/kill server, không commit/push. Không chụp hoặc gửi ảnh cho Claude.

**Attempt3 nguyên trạng:** báo cáo và toàn bộ 21 tệp thuộc report/artifacts attempt3 đã ghi SHA/mtime trước/sau/cuối, tất cả không đổi. Attempt3 vẫn **8 PASS / 2 FAIL, Exit1**; kết quả attempt4 mới không sửa nhãn hoặc nội dung bằng chứng cũ.

## 2. Lệnh thực chạy / thời gian / cấu hình

```sh
MGL_SKIP_SCREENSHOTS=1 node node_modules/@playwright/test/cli.js test --config /tmp/mgl-isolated-qa.config.ts --workers=1 --output=/tmp/mgl-isolated-qa-attempt4
```

- Cwd: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`.
- Bắt đầu **`2026-11-30T10:52:26.816605+00:00`**, tức 17:52:26 ngày30/11/2026 giờ Việt Nam.
- Kết thúc **`2026-11-30T10:53:24.360048+00:00`**, tức 17:53:24 cùng ngày giờ Việt Nam.
- Wrapper monotonic wall time **57.543881083 s**; Playwright summary **56.7s**.
- **Actual Playwright Exit `0`**, `.last-run.json` có `status: passed`, `failedTests: []`. Wrapper lưu artifacts cũng kết thúc Exit0.
- `--output` là override duy nhất, chỉ tách đường dẫn artifact khỏi attempt3. File cấu hình gốc vẫn có outputDir attempt3 nhưng được CLI override, không chỉnh sửa file cấu hình.
- Cùng installed Google Chrome (`channel: chrome`), headless, viewport1280×800, một worker, test timeout45000/expect timeout10000, không retry. Cùng fixture tự động Runtime/WebGL/offline-network.
- **Screenshot/trace/video OFF** theo config, `MGL_SKIP_SCREENSHOTS=1` chặn các screenshot thủ công trong specs. Không có ảnh/video/trace trong output; không dùng lượt này làm visual acceptance.

## 3. Kết quả từng bài

| Bài thực chạy | Kết quả | Điều đã qua trong phạm vi assertions |
| --- | --- | --- |
| `doors.spec.ts:4` — gate E/Q | PASS | W2200 → Q220/E tại tâm không pre-aim → earned-open → prompt khe hidden/E khe không đóng → aim cánh bằng native mouse/closePrompt → E/save false → đảo input về tuyến/Open prompt → E reopen → wait400/Q+W1700 → prompt hidden/save true. Giữ đủ assertions cũ và phần native04 đã duyệt. |
| `first-slice.spec.ts:3` — menu/cảnh tiếng Việt | PASS | Vào cảnh, HUD/canvas/focus và các thao tác cơ bản; fixture không phát hiện runtime fault. |
| `first-slice.spec.ts:22` — foreign legacy save | PASS | Continue disabled với fixture save ngoại lai cũ nguyên bản. |
| `first-slice.spec.ts:37` — malformed JSON | PASS | Continue disabled với JSON lỗi; không dùng fixture này để kiếm tiến trình. |
| `first-slice.spec.ts:37` — foreign product ở current key | PASS | Continue disabled với sản phẩm ngoại lai dưới current save key. |
| `first-slice.spec.ts:44` — earned Continue | PASS | Save gate kiếm bằng gameplay thật, reload, Continue enabled và khôi phục cửa mở; không seed earned save. |
| `rendering.spec.ts:3` — successive viewports | PASS | 1280×800 → 960×640 → 1920×1080, canvas bounds/lit WebGL samples/context kiểm theo bài gốc. |
| `rendering.spec.ts:28` — F và input | PASS | Bật/tắt F đổi mẫu sáng thật, mouse/D và focus/scene vẫn usable theo assertions. |
| `ui.spec.ts:25` — same-node12RAF/Enter/native leaf | PASS | Cùng elementHandle connected/focused đủ12RAF trước Enter, earned-open thật, khe hidden/E khe no-op, native aim cánh để assert closePrompt, native reverse về gốc/khe hidden/save true. Không đòi product UI đổi focus sau Enter. |
| `ui.spec.ts:55` — paused Retry | PASS | Earned gate checkpoint, pause/Tab/Enter, giữ node/focus12RAF, về playing/canvas, reset cửa và giữ checkpoint/clues/landmarks. |

Cả10 auto fixture teardown đều qua assertion lỗi Runtime/WebGL/offline-network. Không có pageerror, console.error, graphics-failure hoặc unapproved graphics warning, requestfailed/external-network fault bị fixture phát hiện trong lượt này. Giữ nguyên hai mẫu graphics warning vô hại mà fixture đã cho phép từ trước, không thêm whitelist. `stderr.log` chỉ có cảnh báo Node `NO_COLOR` bị `FORCE_COLOR` bỏ qua; đây không phải lỗi console của game.

Hai bài từng fail ở closePrompt trong attempt3 nay được kiểm qua **runner và fixture thật** với patch test đã PRE/apply, không dùng diagnostic bên ngoài thay kết quả suite. Không chạy thêm diagnostic hoặc lặp suite ở attempt4.

## 4. Guard trước / sau / cuối

Manifest `docs/coordination/visual-review/mgl-vis-01/source-freeze-4-isolated-manifest.json` SHA256:

`364fc5ef1e243fd74cf5fc3dfda75bb0f1fe280afa60e085e28c5c7814d0b8c0`

- **38/38 SHA256, mtimeNS và size** khớp manifest trước chạy, ngay sau suite và cuối tác vụ; zero mismatch. Tất cả 38 records trước/sau/cuối giống nhau.
- Runtime inventory dưới `src/ma-giau-lac/**`: **25/25** mục đúng tập manifest, không thêm/bớt.
- `/tmp/mgl-isolated-qa.config.ts` SHA256 **`9328ef77c72c79ee4323e72125560790bf072dcabb271d3c1366183905f670b9`**, nguyên trạng; repo config nằm trong tập38 nguyên trạng.
- Manifest SHA giữ nguyên. Attempt3 report/artifacts SHA/mtime giữ nguyên; không dùng CLI output mặc định để đè artifact cũ.
- Native04 after hashes trong tập38: doors `129388b46cb40b2bedc2b896a6d5ceda372092fa77fbb8d1f37f5e58f8461f97`, UI `5c9142e2b9c04195ce9b7a424e1b42255ee0f8547b7d32791805cf916fda639a`, helper `c4531239470eb5c5f9c12d3cd8587b8691bbd0308f1321c75dcdc3b88fb2f115`.
- Không phát hiện writer ngoài phiên thay đổi frozen files trong cửa sổ suite hoặc lúc lập báo cáo.

## 5. Bằng chứng / readback

Thư mục `docs/qa/ma-giau-lac/mgl-isolated-e2e/attempt-4-artifacts/`:

| Artifact | Nội dung |
| --- | --- |
| `stdout.log`, `stderr.log`, `combined.log` | Raw output đúng một lượt10 bài. |
| `run-start.json`, `result.json`, `exit-code.txt` | Exact command/cwd, UTC/wall time, actual Playwright Exit0, 10/0/0, runCount1/reruns0 và guard summary. |
| `hashes-before.json`, `hashes-after.json`, `hashes-final.json` | 38 expected/actual SHA, mtimeNS, size, inventory25/config, attempt3 immutability. |
| `source-freeze-4-isolated-manifest.json`, `temp-config.ts.txt` | Bản sao manifest và config đúng lượt này. |
| `git-status-before.txt`, `git-status-after.txt`, `git-status-final.txt` | Trạng thái để đối chiếu phạm vi không source writes. |
| `reporter-results/.last-run.json`, `reporter-inventory.json` | Bản sao toàn bộ `/tmp/mgl-isolated-qa-attempt4`: status passed/failedTests rỗng. Không có error-context vì không bài nào fail; không bịa artifact lỗi. |
| `artifact-hashes.json` | Hash toàn bộ artifacts và báo cáo này, trừ chính manifest. |

Raw result, `.last-run.json` và final guard đã đọc lại trước ghi báo cáo; báo cáo sau ghi cũng được readback. Báo cáo unit/typecheck/UI/strict/diff của apply giữ riêng tại `native04-apply-report.md` (174/174 unit và năm kiểm tra Exit0); không chạy lại các lệnh đó hoặc build trong lượt E2E này.

## 6. Giới hạn và bàn giao Root / 00

**STOPRUN / STOPWRITE sau báo cáo**, giữ freeze4 để Root kiểm bằng chứng và quyết định bước tiếp. Kết quả chỉ áp dụng worktree cách ly/cổng5174 với source/test hashes trên; không đại diện thư mục chính có writer ngoài phiên, không thay các báo cáo cũ.

Lượt này xác nhận 10 bài first-slice/native hiện có qua, **không tự chứng minh** góc mesh/AABB/collider bằng ảnh/số đo, hình ảnh toon/sepia, contact đèn pin, AI công bằng, đủ chiến dịch tám màn/cutscene, đủ hành trình hoặc bản Windows forced-offline `file://`. Old passage assertions được giữ và chạy qua; không đọc pose nội bộ để suy ra số đo qua cổng. Không nâng phạm vi bằng chứng từ lời mô tả test.

**P1 đèn pin và Gate vẫn mở.** Không ký visual/Gate hoặc hếtP0/P1; cần các vòng visual/07/08 và bằng chứng mốc tương ứng theo QUALITY-GATES. Không tự lift SOURCE FREEZE hoặc sửa tiếp source/test/config sau kết quả xanh này.
