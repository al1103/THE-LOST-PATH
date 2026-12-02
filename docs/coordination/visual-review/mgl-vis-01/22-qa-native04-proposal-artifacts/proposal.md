# MGL-QA-NATIVE-04 — PRE proposal: native aim vào cánh thật và trả hướng bằng input đảo ngược

**Trạng thái:** READY_FOR_CLAUDE_PRE — **CHƯA APPLY**, chưa được phép triển khai, không thay kết quả attempt 3 **8 PASS / 2 FAIL**. SOURCE FREEZE 3 vẫn hoạt động; chỉ tạo ứng viên và bằng chứng dưới `/tmp`.

**Owner dự kiến:** QA05 (`01a225c9-2f81-7ff0-b57b-561c4dff8a9a`), đúng lease `tests/e2e/ma-giau-lac/**`. Mọi đường dẫn repo dưới đây tương đối với **duy nhất** `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`; không ghi source/test/config thư mục chính.

## 1. Đúng phần cần review và nguyên nhân

Chỉ sửa hai bài trượt tại `doors.spec.ts:21` và `ui.spec.ts:38`, đồng thời thêm một helper test dùng input native. Hai bài cũ đòi `Đóng cửa` ở tâm nhìn không đổi sau mở. Attempt 3 và native diagnostic chứng minh Q→E/Enter đã mở và lưu `open=true`, nhưng ray tâm lúc đó đi qua khe; chỉ aim cánh thật mới có action close. Không sửa runtime/UI để giữ target trong khoảng trống, không sticky-target/proxy, không đổi quyền focus sau Enter.

Root đã đối chiếu: bài UI không có assertion node/focus sau Enter; giữ nguyên kiểm 12 RAF trên cùng node thật **trước** Enter. Proposal này không tạo yêu cầu product UI mới.

**Tài liệu patch exact:** `/tmp/mgl-qa-native04.patch`, SHA256 **`fc9553b88c8a6e239bcf3086ea2dce9ab8d85a7b0c016c3430c42fd37dad3e23`**. Ba full candidate file nằm dưới `/tmp/mgl-qa-native04/candidate/`. Claude phải review đúng proposal + patch + full helper này; bản preliminary không phải ứng viên trình duyệt.

## 2. Complete file list, source-before và candidate hash

| Tệp repo sẽ ghi nếu được duyệt | SHA256 trước | SHA256 ứng viên |
| --- | --- | --- |
| `tests/e2e/ma-giau-lac/doors.spec.ts` | `a4266c1598c821e7c5d0047fe64184be2993cbc636c665b7d29bfda9da5dee28` | `129388b46cb40b2bedc2b896a6d5ceda372092fa77fbb8d1f37f5e58f8461f97` |
| `tests/e2e/ma-giau-lac/ui.spec.ts` | `a709d2847d9a62ac4e4add6c39c026f64adce5134fa2be2ab14db86a23cd0895` | `5c9142e2b9c04195ce9b7a424e1b42255ee0f8547b7d32791805cf916fda639a` |
| `tests/e2e/ma-giau-lac/native-door-aim.ts` | `ABSENT (new file)` | `c4531239470eb5c5f9c12d3cd8587b8691bbd0308f1321c75dcdc3b88fb2f115` |

Không tệp nào khác trong repo thuộc patch. `test-support.ts` giữ nguyên SHA `1178cfac7e1de8a2ee62cb9bf09431ec452c66650972d63631ddf8b55c0eaf96`; paused Retry và nguyên hàm `expectStableFocusThroughFrames` trong UI test giữ **byte-exact**. First-slice/rendering tests, runtime, CSS/UI sản phẩm, source contracts, package/config không đổi.

Nguồn trước là SOURCE FREEZE 3 manifest SHA `fda346afe5ba2bf0681985f556c55710f8db1a17e65bf2685bb06d363ecf63f0`: đủ **37 tệp**, runtime inventory **25 tệp**, QA config `/tmp/mgl-isolated-qa.config.ts` SHA `9328ef77c72c79ee4323e72125560790bf072dcabb271d3c1366183905f670b9`. Toàn bộ 37 hash trước/sau diagnostic ở `diagnostic-result.json`; `hashes-final.json` xác nhận lại cuối tác vụ. Helper mới phải còn ABSENT trước apply; không đè helper sẵn có nếu phát hiện drift.

## 3. Exact behavior đề xuất

### 3.1. Gốc chuột thật, không pre-aim

`startWithNativeMouseOrigin(page)` đọc public DOM bounding box của nút **Bắt đầu**, kiểm visible/enabled, chọn tâm CSS pixel đã làm tròn, rồi `page.mouse.click(origin.x, origin.y)` thật tại đó. Vị trí này là gốc cuối của thiết bị chuột Playwright. Không dùng `mouse.move` sau click và trước Q/Enter; không đổi camera/player/angle bằng API; không đổi vị trí spawn. Việc click diễn ra trên menu trước khi camera game nhận điều khiển.

Hai bài giữ nguyên **W 2200 ms**. Bài doors giữ nguyên **Q-down → 220 ms → E tại đúng hướng tâm ban đầu**; không aim bản lề trước Q để tránh regression của seam/held-Q. Bài UI giữ nguyên focus nút Mở cửa, settleRendering và 12 RAF cùng node connected/focused rồi Enter, chưa aim trước Enter.

### 3.2. Sau activation phải chứng minh đã mở thật và khe không có target

- Poll earned save `village-gate.open === true` ngay sau E/Enter, giữ direct assertion open của bài doors.
- Bài doors nhả Q ở vị trí tương ứng sau saved-open như cũ.
- Assert DOM prompt hidden tại hướng tâm; assert active DOM element không phải form control để E tiếp theo thực sự đi qua game key handler (BODY hoặc CANVAS đều hợp lệ, không đòi product đổi focus).
- Gửi **E thật tại khe trống**, đọc earned save vẫn `true`. Không gọi action nội bộ hay click target đã ẩn.

### 3.3. Aim driver deterministic, bounded, không hardcode số bước quan sát

`aimAtOpenGateLeaf(page, origin)`:

1. Yêu cầu closePrompt đang hidden trước scan, viewport cố định có origin cách biên ít nhất 8 px.
2. Yêu cầu public DOM `document.pointerLockElement` chính là canvas thật trước/sau mỗi bước. Nếu thiếu/mất pointer lock: **FAIL**, không request lock bằng evaluate, không đổi sang app API/force click.
3. Gửi native `page.mouse.move(origin.x - step * 20, origin.y)` từng bước, hoàn toàn trong viewport. Sau mỗi bước chờ **hai RAF thật** để game tiêu thụ delta, tránh dồn input/clamp; không thêm fixed wait hoặc sửa bất kỳ timeout/duration cũ.
4. Stop chỉ khi **button riêng của Cổng phên tre đầu xóm: Đóng cửa** thực sự visible. `maxSteps = min(32, floor((origin.x - 8) / 20))`, không phụ thuộc số 15 hay 22 đã quan sát; không tìm mãi hoặc tăng reach.
5. Ghi các tọa độ đã gửi trong mảng Node-side `visited`; trả closure restore. Restore đi ngược **từng tọa độ** trong visited về đúng origin, hai RAF giữa mỗi bước, không nhảy một delta lớn, không set yaw hay đọc góc player.
6. Nếu scan không tìm được action trong giới hạn: thử unwind chuỗi đã hoàn tất rồi throw; không bỏ qua assertion. Nếu pointer lock/RAF hỏng đến mức không unwind được thì test FAIL/timeout, không tuyên bố đã phục hồi.

Scope helper là Chrome desktop/headless trong cấu hình hiện tại đã chứng minh pointer lock thật. Đây không phải driver fallback tổng quát khi trình duyệt từ chối pointer lock; trường hợp đó fail đóng, không che hành vi bằng cách giả input.

### 3.4. Giữ tất cả assertion cũ và phần tiếp theo

**Doors:** sau aim, giữ nguyên assertion closePrompt visible → E thật → poll/direct earned-save false. `finally` restore input chuột theo đường đảo. Sau restore **await Open prompt trên tuyến chính**, rồi E mở lại, poll save true, giữ nguyên **400 ms**, Q-down/W-down **1700 ms**, keyup W/Q, prompt hidden và save open true như cũ. Không bỏ Q-ignored-open/passage/close/reopen hoặc thay thành save-only. Các assertion được dời vị trí cho đúng điều kiện ray, không bị xóa.

**UI:** trước Enter giữ nguyên full helper focus12RAF, elementHandle là cùng node; Enter phải poll earned-open true. Chỉ sau đó kiểm khe/E và aim cánh thật để thực hiện **nguyên assertion closePrompt visible**, không thay assertion này bằng save-only. `finally` restore cùng chuỗi input; thêm kiểm tâm khe hidden/save vẫn true. Không đóng cổng trong bài UI vì bài gốc kết thúc ở trạng thái mở; nhánh doors kiểm close/reopen đầy đủ.

## 4. False-positive guards và những điều không được làm

- Save mở phải do Bắt đầu/W/Q/E hoặc Enter kiếm thật; chỉ `localStorage.getItem`, không seed/viết save/settings. Ba invalid-save fixtures ở bài khác nguyên trạng.
- Không pre-aim; code/diagnostic ghi nhận **0 mouse.move sau click menu và trước activation**. Helper click là input menu thực, không teleport.
- E tại khe bị kiểm khi receiver không phải form control và prompt hidden; saved-open trước/sau; không giả target sticky.
- Close action phải thuộc đúng named gate và visible qua native aim, sau đó E close ở bài doors phải thật sự thay earned save false; restore và await openPrompt phải qua trước reopen/passage.
- Mỗi delta aim/restore nhỏ 20 px, có hai RAF giữa bước; bounded search; không một cú dịch lớn vượt clamp rồi tự cho rằng yaw đã trả đúng. Diagnostic ghi toàn bộ native input; delta tổng bằng 0 và cursor endpoint đúng origin.
- Không `force`, không `dispatchEvent` giả, không `page.evaluate` đọc/đặt player/camera/angles/meshes/state hoặc gọi hàm app, không proxy object, không sửa hàm game/RAF/clock. Evaluate chỉ đọc public DOM/save và đợi RAF.
- Giữ fixture pageerror/console/WebGL/requestfailed/external-network gốc; không whitelist mới, không nới test timeout **45000**, expect timeout **10000**, approach **2200**, Q wait **220**, reopen wait **400**, passage **1700** hoặc assertion nào.
- Prompt/save/input không thay thế ảnh visual, góc mesh/AABB/collider measurement hoặc Gate. Diagnostic cuối giữ đúng mức bằng chứng của old passage assertions; không đọc pose và không giả đã đo tọa độ qua cổng.

## 5. Một diagnostic bổ sung đã thực chạy — không phải suite PASS

Lệnh từ worktree cách ly:

```sh
node /tmp/mgl-qa-native04/diagnostic.mjs
```

- **Một lần duy nhất**, hai native path đã định trước; không rerun 10 bài gốc, không chạy/apply candidate spec bằng Playwright runner trước PRE.
- Node import trực tiếp **exact candidate TypeScript helper** hiện hash trong §2 qua khả năng native TS của Node 26. Script diagnostic nằm ngoài repo, không chỉnh app.
- Bắt đầu `2026-11-30T10:32:12.189671+00:00`; kết thúc `2026-11-30T10:32:29.072626+00:00`; **16.884873 s**, **Exit 0**.

| Đường native | Origin public DOM | Input aim/return thực tế | Tổng delta | Kết quả giới hạn |
| --- | --- | --- | --- | --- |
| `doors-held-Q-center-E-close-return-reopen-Q-passage` | `{'x': 320, 'y': 421}` | 15 trái + 15 phải | `{'x': 0, 'y': 0}` | PASS diagnostic |
| `UI-same-node-12RAF-Enter-aim-return` | `{'x': 320, 'y': 421}` | 15 trái + 15 phải | `{'x': 0, 'y': 0}` | PASS diagnostic |

- Doors: W2200 → Q220→E **không pre-aim** → earned true/khe hidden/E khe không đóng → aim cánh/closePrompt → E/saved false → native reverse về origin/Open prompt → reopen → wait400/Q/W1700/final old assertions đều thực chạy qua.
- UI: W2200 → nguyên 12 mẫu cùng node connected/focused đều true → Enter/saved true → khe/E → aim cánh/closePrompt → reverse về origin/khe hidden/save true, đều qua. BODY sau Enter được chấp nhận như hành vi hiện có, không đòi sửa UI.
- Mỗi path 15 bước ra + 15 bước về ở lượt này; helper không hardcode 15/22. Native delta x/y tổng 0, cursor endpoint bằng origin. WebGL2 1280×800 không contextLost, `runtimeFaults=[]`, không external request.
- Guard **37/37 SHA + mtime**, runtime inventory25 và configSHA giữ nguyên; helper mới trong repo vẫn ABSENT. Freeze3 chưa lift.
- Đây là diagnostic thực nghiệm cho **proposal**, không phải kết quả suite sau implementation. **Attempt3 vẫn 8 PASS / 2 FAIL**, Gate/visual/P1 torch chưa đổi.

Artifacts: `/tmp/mgl-qa-native04/diagnostic.mjs`, `diagnostic-stdout.log`, `diagnostic-stderr.log`, `diagnostic-run.json`, `diagnostic-result.json`, `hashes-final.json`.

## 6. Kiểm tra tĩnh và rủi ro còn lại

- `git apply --check /tmp/mgl-qa-native04.patch` **Exit 0**, đọc-only không apply vào repo.
- Typecheck strict ba candidate file **Exit 0** với TypeScript CLI, `--ignoreConfig --noEmit --strict --target ES2022 --module ESNext --moduleResolution Bundler --lib DOM,ES2022 --skipLibCheck` và ba đường dẫn `/tmp` cụ thể; full command/log ở `final-checks.json`.
- Lần chuẩn bị typecheck đầu trả **Exit1 / TS5112** vì TypeScript hiện tại yêu cầu `--ignoreConfig` khi truyền tệp trong thư mục có tsconfig; log đầu giữ nguyên. Một phép thử transpile chuẩn bị không dùng được enum API của package đang cài; không có candidate/runtime write từ phép thử đó. Đã dùng native TypeScript import đúng helper, diagnostic Exit0, và final strict check Exit0. Không gọi các lỗi chuẩn bị này là lỗi game hoặc âm thầm xóa log typecheck đầu.
- Một diagnostic không chứng minh độ ổn định trên mọi tốc độ máy/browser. Cần bộ 10 E2E mới sau PRE/apply/freeze4 đúng thứ tự. Pointer-lock/layout drift hoặc không tìm được leaf trong scan phải làm test fail thay vì fallback/nới bước.
- Restore chứng minh chuỗi input đảo và behavior tâm prompt, không đọc/đặt góc app để ép nghiệm thu. Không tăng bề rộng/độ với ray, không thay source 03I/02I/03J.

## 7. Tiêu chí nghiệm thu và thứ tự sau PRE

1. **Root gửi Claude độc lập** đúng phần MGL-QA-NATIVE-04 với proposal hash, exact patch hash, ba candidate source và native diagnostic. Yêu cầu PASS/BLOCKED rõ cho bounded native aim, không pre-aim, restore và coverage không bị cắt.
2. Chỉ sau **Claude PASS đúng phiên bản**, Root ghi ledger và **lift freeze3**, rồi giao duy nhất QA05 apply đúng ba file; không writer/source/config khác song song.
3. Ngay trước mỗi ghi, fresh-read/check hai before hash và helper ABSENT; `git apply --check`; nếu drift dừng báo, không overwrite. Apply byte-exact candidate; kiểm ba after hash, dependency test-support hash và mọi runtime/source/config không đổi; git diff rà chỉ ba file.
4. Chạy actual **full-project** `npm run typecheck`, `npm test`, UI checker `node src/ma-giau-lac/ui/check-ui.mjs`, strict test-file typecheck và `git diff --check` → Exit0; lưu log/mã thoát, không gán static checks hiện tại thay các lệnh sau write. Root điều phối để không CPU contention hoặc ghi ngoài lease.
5. Root đóng **SOURCE FREEZE4** manifest mới gồm helper mới/test hashes + toàn bộ runtime inventory/configSHA, server5174 reload nguồn đúng. QA05 chạy **một lượt 10 E2E native** trên installed Chrome nguyên timeouts/durations, hash guard trước/sau; lưu result/error contexts. Không sửa test/source trong freeze, không tự rerun để đổi kết quả.
6. Chỉ report PASS nếu cả10 bài và fixture/guard thực sự qua; nếu fail giữ assert step thực và giao Root phân loại. **Không ký visual/Gate/hếtP1** từ patch test này; torchP1 vẫn mở. Root tự visual review theo chỉ đạo hiện hành.

## 8. Handoff

Nhận bàn giao: Root/00 để Claude PRE, ghi ledger, liftfreeze3/apply/freeze4. QA05 dừng ở proposal/patch/bằng chứng `/tmp`; chưa apply, chưa ghi repo thêm, chưa commit/push/restart server. Manifest SHA toàn bộ artifact và proposal ở `/tmp/mgl-qa-native04/artifact-hashes.json` (tự loại chính file manifest để tránh vòng hash).
