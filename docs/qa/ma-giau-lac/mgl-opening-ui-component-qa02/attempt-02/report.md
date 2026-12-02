# QA05 — QA02-run02 / Freeze10 — PASS trong phạm vi component UI

**58/58 PASS, 0 FAIL / 0 NOT-RUN; actual Node Exit0; một lượt browser được cấp riêng, retries0. STOPRUN / STOPWRITE sau bàn giao.** Đây là kết quả public UI/CSS component thật trên Chrome, không nghiệm thu opening/main/gameplay/media/camera/voice/VIS hoặc Gate.

## 1. Recovery và các lần trước

QA01 failed LNA/HMR và QA02-run01 failed ERR_CONNECTION_REFUSED giữ nguyên. Report run01 SHA09f9515c138894f7a1c5b216c9bbe703432ba6b009e9c2222bd1c602ec70851b không đổi. Không đổi failed thành passed hoặc gộp counts qua các attempt.

Root đã xác minh process Vite cũ/port vắng rồi khôi phục đúng server/config/cwd; evidence tại coordination/...qa02/04-server-recovery/health-readback.json. Đã đọc `05-second-run-authorization.md` và được cấp đúng ONE QA02-run02 sau recovery rõ nguyên nhân service không có.05 không tự restart server, thay source/config/deps hoặc blindretry.

Harness attempt02 chỉ đổi **hai literal metadata** từ bản58c54101…: OUT mới `/tmp/mgl-opening-ui-component-qa02-run-02` và expectedrunId `QA02-run02`. Exact diff trong metadata-only-diff.patch. Fixture/helper/reference adapter,58case bodies/options/R13,10s deadline và mọi fault assertions giữ byte-exact. Syntax check bản mới Exit0 trước browser.

- Harness `/tmp/mgl-opening-ui-component-qa02-attempt02.mjs` SHA **8ca45563ddf304d943e04fb9ab4e8969ac9578a962515b08cc1c6fa99ce98ed0**.
- Case block SHA **fed71d29c6ff2598043161d1c468ba24b896edd94c026f157c7d4c2199b3f67b**; helper block **a1b8534dd3c87b7fb7b1cac6058032a2601b42727e93fc962b0ecb2039f58539**.
- Fixture574bytes SHA **e5c1b8a6f200062dc9cfb5c1572817033ff74dbde6d0a0516527a6be51734e4b**, đúng decoded literal gốc/expectedhash trước ghi; không route.fulfill document.
- Recovery method Claude actual OVERALLPASS + implementation notes giữ nguyên; đây không thay scope/criteria đã duyệt.

## 2. Lệnh, thời gian và source binding thực

```sh
node /tmp/mgl-opening-ui-component-qa02-attempt02.mjs /Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH/docs/coordination/narrative-campaign/mgl-opening-ui-component-qa02/05-root-run-binding-attempt02.json
```

Cwd `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Wrapper UTC **2026-12-02T05:11:06.916384+00:00 → 2026-12-02T05:11:20.490885+00:00**, wall **13.577484709s**; harness wall **13.372369500s**. Actual NodeExit**0**, wrapper deadline không chạm. Longest case D02-toast-dispose **4.433647958s** (<10000ms). Không đổi timeout để lấy xanh.

Installed Chrome **158.0.8127.89**, channel chrome/headless; một browser/worker, viewport1280×800 mặc định; ba layout cases dùng1280×800/640×480/360×640 như plan. retries0, screenshot/trace/video false. Không Native10/PCM/main/runtime injection hoặc audio inference do05 trong CPU window.

Root binding SHA **75872d8b1e76e9591182ce8fb38dd54d3b5424b094ebf4978886146f8318bc2b**. Freeze10 manifest SHA **b91f84298460658bd2175764f8e9ef696c86d38c71a34b9c85848595cc01602d**, authority SHA **357e66e9175c947665c10bc364d219fe0fc1363f28dc1fb1e843d7a5e50d8578**, status SOURCE_FREEZE_10_UI_COMPONENT_QA02/permittedWrites[]. **49/49metadata SHA256+mtime_ns+size và inventory36 khớp trước/sau/cuối**, gồm hai core/opening files mới; không dùng lại manifest47/34. Python integers và Node bigint/lossless nanoseconds xác minh độc lập.

UI source79ec62216e7dda4aae7c52e6502498df72e52dd64774425d4a168b5b6959b862/CSS5f81fbd43cdfab2a0522cd6c284c1c8bc2a4c3200ab97716903099d25a7e6ec3 giữ approved hashes. Legacy QA config9328ef77… và isolated Vite confige0268c78… không đổi.05 không ghi production/test/config/dependency hoặc original Documents root.

## 3. HTTP/HMR recovery được quan sát

Ngay trước browser05 kiểm HTTP thật **5/5 endpoints200**: root, fixture, UI TS, CSS, /@vite/client. Fixture đủunderlay/container/focus-sink markers. Full response headers/hash/size/time của health preflight lưu wrapper/health-before-browser.json; không chạy JS/main khi health fetch.

Trong **58/58 case**, navigation thật trảHTTP200, serverAddr127.0.0.1:5174, fromServiceWorker=false, content-type text/html, đủ3markers. Body response sau Vite injection cùng SHA **453508e4699208b56d3e5850b58d51cc27fb6310215f2d6abbb8f3ea8fc14261** ở58case; khác hash fixture source là dự kiến do injection, không ép byte-equal response/file.

Quan sát **58 WebSockets/58case có HMR frame type connected**, **0socketerror**, tổng**0faults** pageerror/console.error/requestfailed/externalHTTP/forbidden gameplay import. Không whitelist hoặc tắt HMR/permission/flag. Browser navigation evidence ghi content-type header, không giả định capture toàn bộ browser response headers; fullheaders chỉ có HTTP preflight.

Recorder không nhận socket close event trước serialization (`closed:false` trong raw); không dùng field này để khẳng định lifecycle từngsocket. `page.close()` và `browser.close()` trong finally được await, Node kết thúc bình thường.58connected/0fault chứng minh đường HMR của **run này** không gặp lỗi cũ, không phải chứng nhận mọi browser/version hay rootcause address-space của run01.

## 4. Những hành vi component thực tế đã qua

| Nhóm | Quan sát hẹp, đúng scope |
| --- | --- |
| Readiness R01–R13,29expandedcases | False-path trước presentation; invalidsession/missingcallback/detach/reparent/hidden/inert/ARIA/disabled/name/tabindex; queries không mutation/focus/callback. Mount valid nhậnfocusSkip đúngname/type. Threshold43×44 và44×43 false,44×44 true. |
| R10/R13 | Focus bịredirect khiếnentrylatchfalse cho sessionđó; newSessionkhôiphụctrue. Sau entry thành công rồi chủ độngfocusfixture,querytruegiữfocusfixture,0mutation/0focus/callback; newsessionfocusSkip lại. |
| StableSkip S01 | Cùng native Skipnode/connected/focused qua12RAF; cuechange không thaynode/refocus; newSessionđúng1entryfocus. |
| ARIA/text A01 | Lặp cùngcue12RAF có0delivery; đổi subtitle/caption mỗi loại1MutationObserverdelivery; literal `<b>…</b>` thànhtext,0childElements. aria-livepolite/atomictrue. Không đo screenreader. |
| Overlay/layout/reducedmotion/mute | Presentation ẩn panels/prompt/toast trong5phase; nềncomponenttransparent. NativeCSS target>=44,focus-visibleoutline3px, textwrap/viewportbounds ở3sizes; settings/OSreducedmotion computed khônganimation; muted/volume0 vẫn cótext. Không artVISclaim. |
| Replay predicate/tab/activation |60predicatecells (5phase×3flag×2callback×2presentation) đúng; chỉ1cell hợp lệ. Tab paused: Resume→Retry→Replay→Menu khi bật; khi tắt bỏReplay. Nativepointer/Enter/Space callback đúng1lần, không đổi phase. |
| Exitfocus/nativeSkip | Gỡpresentation không tựchọnreturnfocus; consumerfixture có thểfocusResume. NativeSkipclicktrusted1lần,underlay/gameplaycallbacks0. Không coi consumerfixture làmain. |
|7keyboardreferencecases | NativeEscape/Enter/Space/keyup/held-keyquarantine qua captureadapter thamchiếu. Đây **REFERENCE ONLY**, không chứng minh productionmain inputgate. |
| Dispose D01/D02 | Dispose2lần/lateupdate/toast/query không hồi sinh. Gắn lại disposedroot chỉ để nativeclicknegativecheck:callback0. Toasttimer đợi4300ms thật,0lateDOMmutation/focus. Không GPU/audio disposetest. |

Skip tự nhiên ở1280×800 đo90.21875×50px;360×640 giữcùngtarget vàsubtitle/captionwrap trongviewport, khôngchồngSkip. Các đây làDOM/CSS measurements, không hình ảnh nghiệm thu cảnh3D.

## 5. Exact subsets và raw evidence

**PASS đúng58 IDs:** `R01`, `R02`, `R03-empty`, `R03-whitespace`, `R04`, `R05-container-detached`, `R05-root-detached`, `R05-skip-detached`, `R05-wrong-container`, `R05-skip-outside-panel`, `R06-container-hidden`, `R06-root-hidden`, `R06-panel-hidden`, `R06-skip-hidden`, `R06-display-none`, `R06-visibility-hidden`, `R07-container-inert`, `R07-ancestor-aria-hidden`, `R08-disabled`, `R08-tabindex`, `R08-empty-name`, `R08-aria-disabled`, `R09-43x44`, `R09-44x43`, `R09-44x44`, `R10`, `R11-unset`, `R12`, `R13`, `S01`, `A01`, `O01`, `L01-1280x800`, `L01-640x480`, `L01-360x640`, `M01-setting`, `M01-os`, `M02-muted`, `M02-zero`, `P01-matrix-false`, `P01-matrix-true`, `P02-tab-false`, `P02-tab-true`, `P03-replay-pointer`, `P03-replay-Enter`, `P03-replay-Space`, `F01-exit-playing`, `F01-exit-paused`, `C01-pointer-skip`, `K01-reference-Escape`, `K01-reference-Enter`, `K01-reference-Space`, `K02-reference-return-Enter`, `K02-reference-return-Space`, `K03-reference-held-Enter`, `K03-reference-held-Space`, `D01-presentation-dispose`, `D02-toast-dispose`

FAIL: không có. NOT-RUN: không có. `case-status.json` liệt kê descriptions/status/wall từngcase, không có skipped hoặc retry.

- run/cases.json/jsonl: rawDOM/navigation/requests/faults/HMR frames/callback/focus/trustedinput/ARIA/mutation values.
- run/result.json/binding.json/plan.json: actualcounts/browser/config/argv/method/sourcebindings.
- run/guard-before-js.json/guard-after-js.json: successor full49/inventory36 và pinned UI/CSS/input hashes.
- wrapper/before-guard.json/after-guard.json và final-guard.json: independentPython integer49/36 trước/sau/cuối.
- wrapper/run-start.json/result.json/stdout.log/stderr.log: exactcommand/cwd/UTC/wall/NodeExit0; stderr rỗng.
- wrapper/health-before-browser.json:5HTTP200/fullheaders/bodyhash/markers trướcbrowser.
- preparation.json/metadata-only-diff.patch/syntax-check.json/harness.mjs và copiedinput snapshots: exacttwo literals, immutablecase/helperblocks, syntaxExit0.
- copy-readback.json/artifact-hashes.json: source/copy đọc lại byte/hash, index evidence. Quan sát tổng hợp từ raw tại observations-summary.json.

Root sourcechecks602tests/typecheck/UI/diff là evidence riêng;05 không chạy lại hoặc nhận thành kiểm thử của05. QA01 và QA02-run01 failures nguyênvẹn, không replaylượt đãPASS để lấy kếtquả sẵn.

## 6. Formal STOP và giới hạn

**PASS — component UI/CSS method đã duyệt trên exact frozen source49/36. STOPRUN / STOPWRITE.** Browser/page đã đóng, Node kết thúc; CPUwindow05 đã xong. Không job05 tiếp tục; không tự thawsource hoặc chạy tiếp.

Không chứng nhận actualcutscene/newrunStart/media/masterclock/voicequality/camera/shots/viewmodelruntime/inputquarantine thật/save/ghost/doors/Windowsfileoffline/visualart/Gate. Referenceadapter,UI-onlylayout và DOMpass không thay nativegame/07/08/Gate signatures. CácP1torch/contact/visual vẫn mở theo authority dự án. Root đọcreport/raw và tựchuyển phần tiếp theo theo lease.
