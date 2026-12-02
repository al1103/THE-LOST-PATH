# QA05 — UI component QA02 / Freeze10 — BLOCKED

**Kết quả thực: 0 PASS / 1 FAIL / 57 NOT-RUN, planned58. Node Exit1. Đúng một browser/harness run; retries0/reruns0. STOP ở R01.**

Lỗi navigation HTTP tới server5174 là `net::ERR_CONNECTION_REFUSED`, trước khi nhận response hoặc import UI/CSS. Không có DOM assertion, địa chỉ server response, HTTP headers, HMR frame hoặc component true-path nào được kiểm. Không kết luận UI defect hoặc đã sửa LNA. Browser/page đã đóng qua finally và Node kết thúc; không restart server, sửa source/test, whitelist, flag hoặc chạy lại.

## 1. Approval và binding

Đã đọc actual recovery PRE OVERALLPASS CLI0 `docs/coordination/narrative-campaign/mgl-opening-ui-component-qa02/01-recovery-v1-pre-review.md`, proposal SHA7ba577ebb38bd15168828a421211558dc198409d572b1c921870cec4057c6798 và note trước implementation SHA f4b7975eca73457acfcd2ede8e247e973a5e8646f674219c2665d88d4a3d35de. Root cấp GO riêng đúng một run sau02/03/06STOP và Freeze10.

- Canonical root duy nhất `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Không ghi original Documents root.
- Binding `root-run-binding.json` SHA `0011e2c568eae6cd490f7789c0c293fc59546b8f3c6a30f4314bd7c6ee2278c6`.
- Freeze10 manifest SHA `b91f84298460658bd2175764f8e9ef696c86d38c71a34b9c85848595cc01602d`, **49file metadata SHA256/mtime_ns/size + runtime inventory36**. Không dùng lại guard47/34. Python integer và Node bigint/lossless mtime kiểm độc lập.
- Frozen authority status `SOURCE_FREEZE_10_UI_COMPONENT_QA02`, permittedWrites[], SHA357e66e9175c947665c10bc364d219fe0fc1363f28dc1fb1e843d7a5e50d8578.
- UI source SHA79ec62216e7dda4aae7c52e6502498df72e52dd64774425d4a168b5b6959b862; CSS5f81fbd43cdfab2a0522cd6c284c1c8bc2a4c3200ab97716903099d25a7e6ec3.
- Harness SHA `58c54101e6b5e53ad35431615e8a06d1fece59436905a2d3cf2f2623bd945b10`; QA05 fixture574bytes SHAe5c1b8a6f200062dc9cfb5c1572817033ff74dbde6d0a0516527a6be51734e4b, bằng expectedhash decoded từ literal01 tính trước ghi.
- Toàn bộ58case bodies/options/R13 nguyên byte: block SHA fed71d29c6ff2598043161d1c468ba24b896edd94c026f157c7d4c2199b3f67b; fixture/reference helper block a1b8534dd3c87b7fb7b1cac6058032a2601b42727e93fc962b0ecb2039f58539.

Bản chuẩn bị có lỗi delimiter nội bộ trước ghi HTML/harness, đã giữ preparation-build-attempt01 và sửa; không phải browser run. Syntax cuối Exit0 riêng. Các preparation artifacts được giữ, không trộn với run này. QA01 failure/history giữ nguyên.

## 2. Lệnh và môi trường thực

```sh
node /tmp/mgl-opening-ui-component-qa02.mjs /Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/docs/coordination/narrative-campaign/mgl-opening-ui-component-qa02/03-root-run-binding.json
```

Cwd canonical như trên. Wrapper UTC **2026-12-02T05:06:52.834513+00:00 → 2026-12-02T05:06:57.919875+00:00**, wall **5.087969000s**. Harness UTC 2026-12-02T05:06:53.037Z → 2026-12-02T05:06:57.914Z, wall 4.876520542s. NodeExit**1**, wrapper deadline660s không chạm. Deadline case10000ms giữ nguyên; R01 chạy 0.694998042s, không phải timeout.

Installed Chrome **158.0.8127.89**, channel chrome/headless, một browser/worker, viewport1280×800; retries0, screenshot/trace/video false. Không phát sinh Native10, PCM, main/gameplay injection, ảnh/quay/trace hoặc audio model inference do05.

Legacy config45s SHA9328ef77c72c79ee4323e72125560790bf072dcabb271d3c1366183905f670b9 giữ nguyên; component deadline10s nằm trong harness riêng. Actual isolated Vite config SHAe0268c78c63b7599a441fd21d61ac526dd314af4268e3a85a8cbfe782a73980f không đổi. Không restart/kill/create server trong phạm vi05.

## 3. First failure và điều quan sát được

R01 navigation URL:

```text
http://127.0.0.1:5174/docs/qa/ma-giau-lac/mgl-opening-ui-component-qa02/fixture.html
```

Raw requestfailed:

```text
net::ERR_CONNECTION_REFUSED
```

Stack dừng tại `page.goto`, `/private/tmp/mgl-opening-ui-component-qa02.mjs:136:31`. Raw case values **[]**, requests đúng1 URL navigation, WebSockets **[]**. Chưa có response object: HTTP status/headers/serverAddr/bodyhash/markers/fromServiceWorker **không có**, không tự điền0/127.0.0.1/200 hoặc suy diễn đã qua fixture guard. Không có UI import hoặc DOM assertion.

Vì server endpoint từ chối kết nối, recovery HTTP thật **chưa được đánh giá**; không biết lỗi LNA cũ đã hết hay còn. Không tự phân loại service chết/port sai/firewall là nguyên nhân sâu vì chưa có kiểm tra server trong scope. Root cần xác minh/làm sống lại server do Root sở hữu rồi cấp một lượt mới riêng;05 không tự retry.

## 4. Exact subsets

- PASS: không có.
- FAIL: `R01` — navigation prerequisite HTTP không kết nối được.
- NOT-RUN: đúng57IDs dưới đây. Không gọi là skipped/pass:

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

Full IDs/descriptions/status nằm tại case-status.json và run-01/plan.json. R02 true-readiness, R13 entry latch, target44, ARIA, replay matrix/tab, input reference, disposal đều chưa thực thi trong QA02.

## 5. Evidence và source guard

- run-01/cases.json/jsonl: raw first failure, stack, faults/requests/empty values/sockets.
- run-01/result.json: actualcounts/sourceguard/config/browser/firstFailure.
- run-01/binding.json, plan.json: exact Rootbinding, source/config/method/harness hashes và actual argv, planned58.
- run-01/guard-before-js.json, guard-after-js.json: loaded successor49metadata/inventory36, lossless nanoseconds.
- wrapper-01/run-start.json, result.json, stdout.log, stderr.log: actualcommand/cwd/UTC/wall/NodeExit1; stderr rỗng không làm case PASS.
- wrapper-01/before-guard.json, after-guard.json và final-guard.json: Python integer **49/49metadata +36inventory** khớp trước/sau/cuối. Không production source change do05.
- Source/binding/config snapshots, fixture và harness-attempt-02.mjs: input thật byte-exact, không overwrite attempt01.
- copy-readback.json: từng source/copy SHA khớp; artifact-hashes.json: index tất cả evidence.

Owner source checks602test/typecheck/UI của Root là evidence riêng;05 không chạy lại và không dùng chúng thay component cases chưa chạy. P1 torch/contact/visual, native opening/media/camera/voice, file://Windows và Gates vẫn chưa đóng bởi lượt này.

## 6. STOP và giới hạn

**BLOCKED / STOPRUN / STOPWRITE.** One-run được cấp đã dùng và kết thúc. Browser CPU window05 đã kết thúc; không job05 còn chạy. Giữ source authority để Root quyết định,05 không tự thaw hoặc đổi source/hash. Không có component/VIS/Gate PASS. Không sửa/rerun/whitelist tiếp sau lỗi này.
