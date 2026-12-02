# QA05 — UI component attempt01 / Freeze9 — BLOCKED

- Agent05 UUID `01a225c9-2f81-7ff0-b57b-561c4dff8a9a`.
- **Kết quả thực:** **0 PASS /1 FAIL /57 NOT-RUN**, planned58 cases. Actual Node Exit**1**; đúng một browser/harness run, retries0/reruns0.
- **Dừng ở R01 theo quy tắc first failure.** Các DOM assertions của R01 cho kết quả đúng, nhưng auto fault check fail do Vite HMR WebSocket bị Chrome Local Network Access chặn. Không đổi thành R01 PASS, không gọi57case chưa chạy là skip/pass.
- **Không kết luận lỗi UI sản phẩm.** Chưa thực thi true-path R02, entry-latch R13, target44, stableSkip/ARIA, replay, native keyboard-reference hoặc dispose cases. Component acceptance vẫn BLOCKED.

## 1. Tệp và scope

Chỉ tạo `/tmp/mgl-opening-ui-component-qa01.mjs`, tmp run/wrapper artifacts, cùng evidence dưới thư mục QA05 này. Không sửa năm file04, contracts/main, test/config/package/dependencies hoặc Vite/server. Không tạo fixture save/private debug hook, không import/khởi động main/world/audio/player/content/core. Không restart/kill server5174 hoặc đụng cổng5173. Không chạy Native10/PCM/Claude, không screenshot/trace/video.

Method PRE đã đọc: `docs/coordination/narrative-campaign/mgl-opening-ui-component-qa01/01-method-v1-pre-review.md` OVERALL PASS, CLIExit0; binding method SHA `711e16a3a54c305eeb2b3c18782fef93b4bd8d6617302a158c66788c04c95993`. Đã đọc và hiện thực R13 cụ thể từ `02-r13-implementation-clarification.md` **trước tạo harness**; R13 nằm trong plan nhưng chưa chạy do stop tại R01. Chỉ dùng public createUI/CSS thực trong isolated document; reference capture được dán nhãn không phải production main.

## 2. Frozen source và setup được bind

- Freeze9 manifest SHA256 **`a8085606b8b8171dfc73766dec3dd2277d7d0c42a6654564de7b27c6965dadd7`**; sourceRoot duy nhất `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`.
- UI/index SHA `79ec62216e7dda4aae7c52e6502498df72e52dd64774425d4a168b5b6959b862`; CSS SHA `5f81fbd43cdfab2a0522cd6c284c1c8bc2a4c3200ab97716903099d25a7e6ec3`; contracts SHA `8e00d8ee5fa4f313c44b100f7d2b9a0bf6e58b089b9c108455905f476750670b`.
- **47/47 SHA256+mtime_ns+size**, inventory**34/34** đúng trước run, sau run và cuối evidence. Python integers đối chiếu mtime; Node guard cũng parse mtime_ns thành decimal strings và so fs.stat bigint, không dùng rounded JS Number để kết luận drift.
- Config legacy `/tmp/mgl-isolated-qa.config.ts` SHA `9328ef77c72c79ee4323e72125560790bf072dcabb271d3c1366183905f670b9` giữ nguyên. Component dùng config riêng trong `run-01/binding.json`, không sửa config E2E45s hoặc khởi động webServer.
- Harness SHA256 **`ccafa66f7b4b1ffe1aeb0549c3a48eb01aea715a7890d9f64bec52e15bf725a3`**; bản copy byte-exact `harness-attempt-01.mjs`.
- Installed Chrome **158.0.8127.38**, channel chrome/headless, viewport1280×800, một process/worker, case deadline**10000ms**, retries0, screenshots/trace/video false. Không performance claim; ONNX scratch công việc khác có thể đang chạy theo Root.

## 3. Lệnh thực, runtime và lỗi gốc

```sh
node /tmp/mgl-opening-ui-component-qa01.mjs
```

Cwd `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Wrapper UTC **2026-12-01T10:11:58.748432+00:00→2026-12-01T10:12:00.054824+00:00**; giờ Việt Nam **2026-12-01T17:11:58.748432+07:00→2026-12-01T17:12:00.054824+07:00**; monotonic wall **1.303756459s**. Node harness internal wall **1.100313042s**. R01 mất **0.477019583s**, không phải timeout10s. Node exit**1**; wrapper lưu logs exit0 chỉ có nghĩa đã lưu evidence, không làm test thành PASS.

Isolated HTML URL: `http://127.0.0.1:5174/__mgl_ui_component_qa01__.html`, chỉ fulfill document fixture. Public UI TS và CSS được server Vite thật cung cấp; không stub module/CSS/DOM APIs. Trình duyệt request UI/index, style.css, `/@vite/client` và env.mjs của Vite. Không thấy request import gameplay bị cấm trong trace đã chạy.

**Lỗi đầu tiên được auto fixture bắt:**

```text
WebSocket connection to 'ws://127.0.0.1:5174/?token=…' failed:
Error in connection establishment: net::ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS
```

Sau đó raw log còn một WebSocket error cùng loại, `[vite] failed to connect to websocket`, và `Failed to send error to Vite server: TypeError: Cannot read properties of undefined (reading 'send')` từ `/@vite/client`. Tổng case raw faults ghi4console.error. Mọi raw token/text/stack giữ trong `run-01/cases.json`; trích đoạn trên rút token cho dễ đọc, không sửa log.

**Chẩn đoán chỉ đọc:** fault quan sát nằm ở đường dev-client HMR/WebSocket/Chrome LNA của harness. Chưa chứng minh nguyên nhân sâu hoặc production UI bug; có thể cần Root xem lại cách phục vụ document fixture/address-space/network policy. Không thử flag, sửa route/server, loại Vite client, thêm whitelist console hoặc chạy lại để kiểm giả thuyết. Không hạ fault assertion để lấy xanh.

### Raw DOM R01 — quan sát đã thực hiện

| Stage | Query | Query DOM mutations | Query focus events | same focus/HTML/counters |
| --- | --- | ---: | ---: | --- |
| createUI trước presentation | false | chưa probe | chưa probe | initial active BODY; Skip không hiển thị |
| menu không presentation | false,false | 0 | 0 | true/true/true; active Start |
| paused không presentation | false,false | 0 | 0 | true/true/true; active Resume |

Public readiness method có thật. Skip connected/owned, type button/name Bỏ qua; panel presentation hidden, rect0×0 phù hợp trạng thái chưa mount. Tất cả callbacks0. Các giá trị này đủ cho các assertions DOM hẹp của R01, **không vượt qua fault fixture** nên case tổng vẫn FAIL. Không suy ra true readiness/44px/focus-entry đã đúng từ case false-path này.

## 4. Exact subsets và raw evidence

- **Passed:** không có.
- **Failed:** `R01` — component runtime/network fault check.
- **Not-run:** đúng57 IDs dưới đây; không gọi skipped:

- `R02`
- `R03-empty`
- `R03-whitespace`
- `R04`
- `R05-container-detached`
- `R05-root-detached`
- `R05-skip-detached`
- `R05-wrong-container`
- `R05-skip-outside-panel`
- `R06-container-hidden`
- `R06-root-hidden`
- `R06-panel-hidden`
- `R06-skip-hidden`
- `R06-display-none`
- `R06-visibility-hidden`
- `R07-container-inert`
- `R07-ancestor-aria-hidden`
- `R08-disabled`
- `R08-tabindex`
- `R08-empty-name`
- `R08-aria-disabled`
- `R09-43x44`
- `R09-44x43`
- `R09-44x44`
- `R10`
- `R11-unset`
- `R12`
- `R13`
- `S01`
- `A01`
- `O01`
- `L01-1280x800`
- `L01-640x480`
- `L01-360x640`
- `M01-setting`
- `M01-os`
- `M02-muted`
- `M02-zero`
- `P01-matrix-false`
- `P01-matrix-true`
- `P02-tab-false`
- `P02-tab-true`
- `P03-replay-pointer`
- `P03-replay-Enter`
- `P03-replay-Space`
- `F01-exit-playing`
- `F01-exit-paused`
- `C01-pointer-skip`
- `K01-reference-Escape`
- `K01-reference-Enter`
- `K01-reference-Space`
- `K02-reference-return-Enter`
- `K02-reference-return-Space`
- `K03-reference-held-Enter`
- `K03-reference-held-Space`
- `D01-presentation-dispose`
- `D02-toast-dispose`

`case-status.json` chứa đầy đủ58 IDs/descriptions/status; `run-01/plan.json` là plan trước launch; `run-01/result.json` giữ counts, firstFailureR01 và danh sách57not-run. Không đổi plan/harness/assertions sau failure.

| Evidence | Nội dung |
| --- | --- |
| `run-01/cases.json`, `cases.jsonl` | Raw R01 values, faults4, requests5, AssertionError/stack. |
| `wrapper-01/stdout.log`, `stderr.log`, `result.json`, `run-start.json` | Raw stdout, stderr rỗng, actual NodeExit1, exact command/cwd/time/harness hash; runCount1/reruns0. |
| `run-01/binding.json`, `plan.json`, `result.json` | Method/R13/source/config hashes, actual Chrome/config, planned58 và exact subsets. |
| `wrapper-01/before-guard.json`, `after-guard.json`, `final-guard.json` | Authoritative Python metadata47/inventory34 trước/sau/cuối. |
| `run-01/guard-before-js.json`, `guard-after-js.json` | Independent lossless-bigint JS metadata/hash/inventory checks. |
| `harness-attempt-01.mjs`, `source-freeze-9-ui-dom-manifest.json`, `unchanged-isolated-config.ts.txt` | Byte-exact inputs. |
| `copy-readback.json`, `artifact-hashes.json`, `final-summary.json` | Copy hashes/readback và bàn giao. |

## 5. Giới hạn và quyết định cần Root

Không có true-path component PASS; R13/ARIA/44px/replay/keyboard/disposal đều **chưa được nghiệm thu**. Không có native opening/game/main-input quarantine/camera/media/voice/shot/VIS/offline-Windows hoặc Gate claim. Owner B04 418unit/mask9/typecheck/checker logs là evidence riêng, không thay case component chưa chạy; P1 torch/contact/visual vẫn mở.

Cần Root xử lý/bind phương án harness infrastructure cho lỗi LNA/HMR rồi cấp một lượt mới rõ phạm vi nếu muốn tiếp tục.05 không tự xin/chạy permission flag, không sửa production, không bỏ fault-check hoặc quyết định đây là harmless warning. Giữ nguyên attempt01 để review; không overwrite hoặc che failure bằng kết quả sau.

## 6. STOP và handoff

**BLOCKED / STOPRUN / STOPWRITE.** Browser/page đã đóng trong finally; Node process kết thúc. Root nhận raw failure + guards47/34 và harness byte-exact. Không có browser/performance/PCM job tiếp tục bởi05; không rerun Native10 hoặc component. Chỉ Root chuyển source authority/thaw02/D03 sau nhận STOP;05 không tự lift Freeze9.
