# Bàn giao QA05 — AudioPilot native regression / SOURCE FREEZE8

- **Agent:**05 — QA, Playthrough & Release Verification, UUID `01a225c9-2f81-7ff0-b57b-561c4dff8a9a`.
- **Kết quả giới hạn:** **10/10 PASS, 0 FAIL, 0 SKIP, Playwright Exit0**, đúng một lượt suite hiện hành, không retry/rerun.
- **Authority:** `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`; Freeze8 `ACTIVE_AUDIO_PILOT_NATIVE_PCM_QA`; mọi source writer STOP suốt lượt chạy và báo cáo.
- **Audio runtime mới:** `42ca085c09217e5ddc23485a4cbdf6cd7e9d97350d0966bbecb17e2ce5c00ad9`.
- **Trạng thái bàn giao:** READY_FOR_ROOT_REVIEW trong phạm vi regression dưới đây, **không ký opening/voice/spatial/Windows/Gate/VIS**. P1 torch-contact/visual Gate2 vẫn mở.

## 1. Tệp tạo và phạm vi bảo toàn

Chỉ tạo báo cáo này trong lease05 cùng artifacts `/tmp/mgl-audio01-pilot-native-qa-artifacts/` và runner output `/tmp/mgl-audio01-pilot-native-qa/`. Không sửa source, test, helper, config, assertion, timeout, duration hoặc fixture whitelist. Sáu tệp QA gốc còn nguyên Freeze8 trước/sau/cuối. Không ghi original repo, không restart/kill server5174 của Root, không đụng5173, không commit/push.

Component UI proposal vẫn pending; không tạo/chạy component harness hoặc opening tests. Không compiler/unit/check-ui/build/Claude/probe/capture hay PCM measurement bổ sung trong lượt này. Owner checks ghi trong manifest là đầu vào Root, không giả thành lệnh QA05 vừa chạy.

## 2. Ràng buộc đã kiểm và source guard

Manifest `docs/coordination/audio/mgl-audio-01/source-freeze-8-audio-pilot-manifest.json` SHA256:

`eb8f692cab414d603dae2d3a6496734a951166da1fcd2f91e1bcfa55253f0dbd`

- **44/44** file SHA256 + `mtime_ns` + size khớp manifest trước chạy, ngay sau suite và cuối báo cáo; metadata dùng Python integers, không roundtrip nanosecond qua JavaScript Number.
- Runtime inventory `src/ma-giau-lac/**` **31/31** đúng tập manifest, không thêm/bớt. Không chỉ guard42 như lúc pilot còn thaw; Freeze8 kiểm **cả hai audio files**.
- Config `/tmp/mgl-isolated-qa.config.ts` SHA256 `9328ef77c72c79ee4323e72125560790bf072dcabb271d3c1366183905f670b9` nguyên trạng; manifest hash cũng nguyên trạng.
- Audio test source SHA256 `f420cee2e7dfede844651f464125abbe673a85bfe1dd63fb376927ee6a3c7df6`; main SHA256 `10f76dbdc76fe777326fa18ed26390c74263b6e835f8a5ea49ebb463b0c30e46`.
- Không phát hiện frozen-source writer drift. Git status tracked trước và sau suite giữ nguyên; báo cáo QA mới không được dùng để che source diff.

Đây là bảo toàn nguồn và regression các assertions hiện có, không chứng minh hình học/AI/toàn bộ lifecycle hoặc chất lượng âm thanh bằng hash.

## 3. Lệnh thực chạy và thời gian

```sh
MGL_SKIP_SCREENSHOTS=1 node node_modules/@playwright/test/cli.js test --config /tmp/mgl-isolated-qa.config.ts --workers=1 --output=/tmp/mgl-audio01-pilot-native-qa
```

- Cwd: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`.
- UTC bắt đầu: **2026-12-01T09:30:43.502705+00:00**; kết thúc: **2026-12-01T09:31:09.575798+00:00**.
- Giờ Việt Nam: **2026-12-01T16:30:43.502705+07:00** → **2026-12-01T16:31:09.575798+07:00**.
- Monotonic NS: `457730967661708` → `457757040754375`; wall time **26.073092667s**. Playwright summary thực: **10 passed (25.7s)**.
- Actual Playwright exit: **0**; wrapper cũng kết thúc Exit0. `runCount=1`, `reruns=0`, không repeat/retry-on-failure.
- Config Root chọn: installed Google Chrome/channel chrome, headless, viewport1280×800, worker1, timeout45000ms, expect10000ms, không retry. Không dùng repo config30s/port5176 thay thế.
- `--output` chỉ tách artifacts mới; không sửa config đang có outputDir attempt3. Server Root-owned `http://127.0.0.1:5174` có sẵn, giữ nguyên process.
- Ảnh/trace/video off; `MGL_SKIP_SCREENSHOTS=1` chặn screenshot thủ công. Runner output chỉ có `.last-run.json`, `status: passed`, `failedTests: []`, không PNG/video/trace.

| Case thực chạy | Kết quả | Assertions đã qua trong phạm vi bài hiện hành |
| --- | --- | --- |
| doors.spec.ts:4 | PASS | Native Start/origin, W2200, Q220/E override, earned gate-open; prompt khe hidden/E không đóng; aim cánh bằng mouse/pointer lock thật, E-close/savefalse, reverse native aim, E-reopen, wait400/Q+W1700. |
| first-slice.spec.ts:3 | PASS | Menu tiếng Việt/offline note, Start→HUD/canvas/focus; mouse và phím cơ bản. Không chụp ảnh. |
| first-slice.spec.ts:22 | PASS | Foreign legacy save không mở Continue. |
| first-slice.spec.ts:37 — malformed JSON | PASS | JSON hỏng dưới current key không mở Continue. |
| first-slice.spec.ts:37 — foreign product/current key | PASS | Sản phẩm ngoại lai dưới current key không mở Continue. |
| first-slice.spec.ts:44 | PASS | Earn gate bằng W/E thật, reload Continue enabled, giữ gate-open và canvas focus. |
| rendering.spec.ts:3 | PASS | 1280×800→960×640→1920×1080; live GL samples32/peak64/bright sample và bounds/focus theo thresholds nguyên bản. |
| rendering.spec.ts:28 | PASS | F đổi mean sáng thật±5 theo bài gốc; mouse/D/focus/context còn usable. |
| ui.spec.ts:25 | PASS | Cùng elementHandle connected/focused12RAF; Enter mở gate/save thật, prompt khe/E no-op; native leaf aim/reverse giữ đủ checks. |
| ui.spec.ts:55 | PASS | Earn gate→pause→Tab/Enter Retry; same-node/focus12RAF, playing/canvas, cửa reset và checkpoint/clues/landmarks giữ nguyên. |

Auto fixture của cả10case đều qua assertion Runtime/WebGL/offline-network: không pageerror, console.error, requestfailed/external HTTP(S), graphics failure hoặc unapproved graphics warning bị fixture phát hiện. Không thêm whitelist; hai mẫu graphics warning vô hại cũ giữ nguyên. Raw stderr chỉ có Node warning `NO_COLOR` bị `FORCE_COLOR` bỏ qua; không phải browser/game console error.

## 4. Bằng chứng và readback

| Artifact | Nội dung |
| --- | --- |
| `/tmp/mgl-audio01-pilot-native-qa-artifacts/run-start.json` | Exact args/command/cwd, env override, UTC/monotonic start, hashes và runCount1. |
| `stdout.log`, `stderr.log`, `result.json`, `exit-code.txt` cùng thư mục | Raw output thực, exit0, counts10/0/0, cả10case IDs, elapsed26.073092667s. |
| `hashes-before.json`, `hashes-after.json`, `hashes-final.json` | Expected/actual metadata44, inventory31, config/manifest guards. |
| `source-freeze-8-audio-pilot-manifest.json`, `temp-config.ts.txt` | Bản sao byte-exact đầu vào lượt này. |
| `git-status-before.txt`, `git-status-after.txt`, `git-status-final.txt` | Trạng thái đọc để đối chiếu; không source mutation. |
| `reporter-output-inventory.json`, `last-run.json` | Inventory runner output và copy `.last-run.json` thực; output gốc giữ nguyên. |
| `final-summary.json`, `artifact-hashes.json` | Report hash/guard summary và hash artifacts, không tự hash manifest của chính nó. |

Đã đọc raw stdout/stderr, result và `.last-run.json`; đối chiếu case IDs/counts/exit. Báo cáo sau ghi được readback; guard cuối vẫn khớp. Không thay tên một lượt diagnostic hoặc PCM thành kết quả E2E này; không replay stage đã hoàn tất.

## 5. Giới hạn còn lại

Lượt này là **regression native10 hiện hành trên audio hash42ca mới**, không phải kiểm thử opening/cutscene/runtime producer/UI readiness/replay, An VO/child count, audio audition/PCM/loudness/spatialization, công bằng ma/hành trình đầy đủ, geometry/collider bằng phép đo riêng, art/toon/torch-contact/VIS hoặc Windows forced-offline `file://`. Localhost0external trong fixture không là Windows offline PASS.

Kết quả mới không sửa/relabel historical attempt3/attempt4 hoặc kết luận Gate cũ. Không nhận audio đã hoàn tất theo yêu cầu người dùng chỉ vì regression xanh. Root PCM/owner tests có evidence riêng, không thuộc lệnh QA05 thực chạy ở đây. P1 torch-contact/visual và các dependencies opening còn nguyên; không tự mở Gate1–4.

## 6. Handoff và STOP

**Người nhận Root/00:** raw regression10/10 Exit0 và metadata Freeze8 trước/sau/cuối đã sẵn sàng để review. Báo cáo chỉ có giá trị ở source/config hashes trên; nếu thaw/sửa source tiếp, Root quyết định phần kiểm tra phải chạy lại theo dependency.

**STOPRUN / STOPWRITE** sau báo cáo/hash. Không tự lift Freeze8, không tự chạy legacy10 lần hai hoặc component/opening QA. Root chỉ chuyển authority/thaw contracts02 sau nhận STOP của05;05 không ghi tiếp source/test/config hoặc khởi động browser khác.
