# MGL-OPENING-UI-COMPONENT-QA-01 v1 — harness component Chrome thật

- Lead05 UUID `01a225c9-2f81-7ff0-b57b-561c4dff8a9a`; 2026-12-01. **READ-ONLY PROPOSAL / STOP.** Chỉ tạo đúng tài liệu `/tmp/mgl-opening-ui-component-qa01-proposal.md`; chưa tạo/chạy harness, chưa Claude PRE, source/test/config/browser/render/capture write hoặc subagent.
- Authority duy nhất `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Hiện `LIMITED_THAW_AUDIO_01_A_PILOT` cho06 sửa đúng `audio/index.ts` và `audio/audio.test.ts`; mọi source khác STOP. Guard42 unrelated + inventory31, không báo audio delta hợp lệ là conflict hoặc tuyên bố44file stable.
- Phạm vi tương lai: import **public `createUI` thực** vào document component riêng trên installed Chrome, dùng fixture `UISnapshot` và callbacks của component. Không import/khởi động `main`, world/player/audio/content/core, không game/save/private-state injection; không thay native opening E2E, âm thanh/shot/visual acceptance hoặc Gate.

## 1. Bindings và điều kiện bắt đầu

| Đầu vào | SHA256 / trạng thái |
| --- | --- |
| UI v1 `/tmp/mgl-opening-ui01-proposal.md` | `38c9d3aada41830603faad4c73317431f04f4a200d5c7f1628aed90506e4f2c3` |
| UI v2 `/tmp/mgl-opening-ui01-v2-addendum.md` | **`7c9a65a09743af983d77e6a3bf70ed0dd7e5945c96da02b6530705d4a1e1c5c5`** |
| Freeze7 `docs/coordination/audio/mgl-audio-01/source-freeze-7-audio-manifest.json` | `d6866c6902d96b5d438c2f4d160113e0dcc76087c4680ebde501bd52a559f472`; baseline44, hai audio paths có quyền đổi |
| UI source hiện đọc | `ui/index.ts` SHA `28dc0dc677f36520c7af7efa2ff9ed5f3677d9ded5613d35418f253f0c44fde3`; chưa có presentation/readiness/replay methods |
| CSS source hiện đọc | `ui/style.css` SHA `d16d263ce1b8343edc9bcfb7bdb41fa04360e86ae33e973d084a7210a969d2b8`; dùng CSS thật khi test, không copy CSS sang fixture |

Đã đọc lại addendum đầy đủ, UI source/contracts/profile05 và guard manifest. V2 thay các chỗ keyboard/replay/readiness còn mở của v1. Runtime/producer/audio status ghi trong các proposal không cấp quyền test hoặc activation.

Chỉ tạo/chạy script sau:02 additive contract đã handoff →04 implementation/handoff đúng5file đã PRE → Root freeze mới/source hashes và server/config đã chọn → QA-PRE đúng harness/version + Root dispatch. Hash source/CSS/contracts thực sau04 thay cho baseline hiện tại. **Legacy10 regression vẫn chờ Root giao sau audio final**, không tự chạy song song hoặc reuse10/10 cũ.

## 2. Harness dự kiến: Chrome thật, component riêng, không fake DOM

Script tương lai duy nhất đề xuất: `/tmp/mgl-opening-ui-component-qa01.mjs`, QA05 sở hữu; chỉ tạo sau PRE/thaw rõ phạm vi. Chạy một installed Chrome headless `channel: chrome`, worker/process1, không retry, screenshot/trace/video off. Root chọn executable/server/baseURL;05 không tự restart/kill Vite hoặc sửa config/package/dependency.

Harness dùng server Vite có source authority đúng hash do Root cung cấp. Playwright chỉ fulfill **một URL HTML riêng** như `/__mgl_ui_component_qa01__.html`; HTML chứa container và focus-sink/underlay fixtures, **không app entry script**. Browser import trực tiếp `/src/ma-giau-lac/ui/index.ts` qua Vite và CSS được import từ module thật. Không fulfill/stub module UI/CSS/contracts, không copy MARKUP hoặc implementation vào harness; không dùng jsdom/happy-dom, không patch `getBoundingClientRect`, `.focus`, `document.activeElement`, `isConnected` hoặc kết quả readiness.

Orchestrator giữ JSHandle của fixture component: public return `ui = createUI(container, callbacks)`, spies/counters và container DOM. Chỉ gọi `ui.update(snapshot)`, `ui.isPresentationReady()`, `ui.toast()` và `ui.dispose()` công khai trên **instance component này**. Không tạo window debug hook trong game, không truy cập `mountedSessionId`, `lastPhase`, closure nội bộ hoặc sửa production API. `page.evaluate` trong harness này chỉ phục vụ component fixture và DOM observation, không được chuyển cách đó sang native gameplay E2E.

`UISnapshot` fixture là plain data đúng exported contract: đủ RunState/settings/canContinue/title/objective, cùng optional presentation/canReplayOpening; callbacks bắt buộc đều là spies, optional skip/replay có hoặc thiếu theo case. Dùng chuỗi tiếng Việt thử nghiệm trung tính, session/cue IDs fixture riêng; không nhúng/copy catalog cốt truyện hoặc suy quyền thật từ fixture progress. Không đọc/ghi localStorage/save, không import `createRunState` hoặc producer để kiếm quyền, không VO/audio clock/timeline giả.

Mỗi isolated case tạo instance/document mới, teardown thật trong chính document trước khi đóng page. Fault listeners bắt pageerror/console.error/requestfailed/external HTTP(S), record module requests và fail nếu lỡ tải `main` hoặc runtime gameplay. Chỉ origin loopback Root chọn và Vite/CSS transitive imports hợp lệ; không whitelist lỗi mới để xanh. Không bật WebGL/render/game canvas hoặc gọi app `startGame/stop`.

## 3. Ma trận readiness — dùng layout/focus/connectivity thật

True-path bắt buộc thật sự qua Chrome: document đang dùng được, container gắn DOM, `ui.update()` nhận valid nonempty session đồng bộ, Skip thật visible/enabled/tab-focusable/named, target≥44×44 CSSpx và focus entry thành công trước khi update trả về. Ngay sau update kiểm `ui.isPresentationReady() === true`, activeElement là chính Skip và callbacks chưa chạy; không đợi rAF mới “sửa” readiness. Trước first presentation update phải false.

| Case | Setup public/DOM thật | Expected query/kiểm bổ sung |
| --- | --- | --- |
| R01 pre-mount | createUI đã append nhưng chưa presentation; update menu/paused không presentation | false; query không tự mount/focus/start callback |
| R02 mount tốt | Callback skip function, connected container, valid session, CSS thật | true đồng bộ; visible/name/tab/focus và rect≥44×44 đo thật; không tự bắt đầu media |
| R03 session không active | Presentation absent hoặc sessionId rỗng; session cũ đã unset | false; không dùng token mount trước làm true. Session mới hợp lệ phải re-enter đúng một lần; không sửa private mounted token |
| R04 thiếu callback | Instance mới thiếu optional onSkipPresentation | false dù markup tồn tại; update/query không throw hoặc gọi callback không có; không render nút hoạt động giả |
| R05 detached/ownership | Remove container/root/Skip, hoặc chuyển root sang container khác vẫn connected | false. `isConnected=true` riêng không đủ nếu không thuộc đúng container/root; không tự reattach/sửa DOM |
| R06 hidden | Root/container/panel ancestor `[hidden]`, CSS display:none/visibility:hidden; Skip hidden | false trong từng case độc lập; layout nonzero không cứu aria/inert failure |
| R07 inert/aria-hidden | Container hoặc ancestor thật đặt inert, aria-hidden=true | false; không bỏ cờ để “hồi phục”; snapshot không được tự mở modal ngoài component |
| R08 disabled/focusability/name | Skip disabled, tabIndex=-1 hoặc mất mọi accessible name | false, từng lý do riêng; không tự enable/tab/focus/name lại khi query |
| R09 ngưỡng layout | Tạo rect thật width43×height44 rồi44×43; kiểm exact rect bằng Chrome. Positive boundary44×44 và default CSS≥44×44 | Hai case thiếu một chiều false; boundary44 và default true nếu mọi điều kiện khác còn đúng. Override CSS fixture chỉ tạo trạng thái âm/boundary, không giả getBoundingClientRect |
| R10 focus entry thất bại thật | Focus-sink fixture redirect focusin đầu của Skip sang button ngoài bằng `.focus()` DOM thật; không patch focus API | Update không được commit ready=true khi Skip chưa giữ focus entry. Query false và không cố focus lại. Sau bỏ adversary và một session mới hợp lệ, true-path phải tự hoạt động |
| R11 unset/dispose | update bỏ presentation; dispose×2; update/toast muộn | false, không resurrect DOM/focus/callback/timer; repeated dispose an toàn |
| R12 query chỉ đọc | Sau setup true hoặc từng lỗi trên, flush observer rồi query lặp | Không mutation/focus/callback/phase change. Query không sửa điều kiện lỗi. UI readiness không thành owner/session/media receipt |

Các mutations hidden/inert/disabled/rect/DOM chỉ vào fixture component thử nghiệm, để kiểm **false path**; positive path lấy nguyên component/CSS thật. Không sửa source04. Root/panel/Skip selectors cụ thể nhận từ04 final handoff; ưu tiên role/name Skip và DOM handle trong container đã biết. Không bịa data-hook chưa tồn tại. Replay/Resume hooks đã được v2 bind: `[data-ui-action="replay-opening"]`, `[data-ui-action="resume"]`.

Focus readiness được v2 mô tả là **entry focus đã thành công**, không đồng nghĩa UI sở hữu global focus trap mãi mãi. Query sau người dùng chủ động đổi focus phải không giành lại focus; không tự đặt thêm current-focus rule ngoài04 PRE. Main kiểm session/generation trước/sau query và quản lý trap; component no-argument method không chứng minh token main hoặc freshness async. True-path observation đồng bộ không thay native Start→frame1 test.

## 4. Stable Skip, ARIA và overlay

- Giữ handle chính Skip, update cùng session/cue qua ít nhất12 rAF thật: cùng node connected, focus không churn, không callback hoặc focusin lặp. Đổi subtitle/caption/session vẫn giữ node Skip như addendum; session mới chỉ focus entry một lần. Không thay bằng kiểm số nút bằng nhau sau replaceChildren.
- MutationObserver DOM thật gắn sau initial update: lặp snapshot identical không được ghi lại live-region text/aria mỗi frame. Đổi subtitle một cue tạo đúng một payload commit cho vùng subtitle; caption không đổi không bị reannounce. Đổi caption tương tự; unset xóa/hide text cũ. Observer record raw DOM mutations và semantic payload theo delivery; **không gắn nhãn đã đo số lần screen reader đọc**.
- `aria-live=polite`, `aria-atomic=true` và accessible region names lấy DOM thật; text nhận bằng textContent. Fixture có chuỗi literal `<b>chữ thử nghiệm</b>` phải hiển thị như chữ, không tạo element/HTML/request. Cue IDs/text của fixture không là các credit/nhiệm vụ thật.
- Khi presentation active, menu/HUD/prompt/paused/dead/ending/toast cạnh tranh phải hidden theo04 semantics; callbacks khác không chạy. Toast trước/đang presentation không lộ overlay chồng. Không cần dựng game để kiểm thuộc tính visible/hidden component này.
- Kiểm normal1280×800, narrow640×480 và360×640: Skip/replay≥44×44 **CSS px**, focus-visible có computed outline/style thật, subtitle/caption wrap và rect không che Skip/không tràn viewport. 360×640 chỉ chứng minh UI component; không duyệt shot/frustum portrait của native3D game. Không nhận legibility/art contrast đầy đủ bằng rect/style hoặc ảnh không được phép.
- Setting reducedMotion và OS reduce được fixtures/emulateMedia riêng, CSS computed không entrance wait/fade buộc chờ. Muted/volume0 trong UISnapshot không ẩn subtitle. Caption fixture chỉ kiểm UI render dữ liệu được truyền; **không chứng minh child event/VO thật**, việc chỉ cấp caption khi06B event hợp lệ vẫn main/audio QA.

## 5. Replay conditions và focus boundary

Predicate exact theo v2: nút `Xem lại đoạn mở đầu` hiện chỉ khi `phase === paused && !presentation && canReplayOpening === true && typeof onReplayOpening === function`. Matrix5phases×flag absent/false/true×callback absent/function×presentation off/on =60 cells nhanh bằng component snapshots; chỉ assert UI, không mô phỏng earned permission/game progression. Mỗi callback-availability case dùng instance mới, không sửa private callback closure.

Khi đủ điều kiện: semantic button type button, hook v2 ổn định,≥44×44; native Tab order **Resume→Retry→Replay→Menu**; khi không replay giữ Resume→Retry→Menu. Pointer click hoặc native Enter/Space trên Replay lúc paused gọi replay spy đúng một lần và không gọi Resume/Retry/Menu; callback records replay đã được focus đồng bộ để main có origin ref. UI không tự đổi phase hoặc đặt presentation chỉ vì callback chạy; chỉ fixture consumer gọi update tiếp.

Khi bỏ presentation, test đổi về paused và playing trong các case riêng, ghi focusin/counters: UI không tự focus Resume/Replay/menu trên chính transition ấy, không gọi onResume/unpause/requestLock. Không yêu cầu hidden Skip tiếp tục focused hoặc một activeElement UA cụ thể. Sau đó **fixture consumer** có thể focus replay/Resume qua hook public, đo chúng còn connected/visible/enabled và focus dùng được. Đây chỉ chứng minh UI cung cấp target và không giành focus, **không chứng minh main chọn đúng origin/fallback/generation**.

Completed/skipped replay về origin, lỗi/blur về Resume, stale session không focus sau Menu/stop và canvas focus lúc new-run là trách nhiệm main02. Giữ các cases đó ở opening E2E/pure lifecycle tests sau C02; không nhận component fixture tự gọi `.focus()` là actual focus-return PASS của game. True canReplay fixture không là current-context shot proof hoặc quyền replay thật.

## 6. Click/keyboard đúng một callback dưới main capture policy

Tách hai nhóm bằng chứng:

1. **UI click thật:** native mouse click Skip trong active component → skip spy1; không callback gameplay/underlay, event không lọt xuống nền. Click assistive/programmatic nếu dùng cho stale-lifecycle chỉ gắn nhãn component DOM event, không native gameplay. Không presentation/missing callback/disabled/disposed → không gọi skip spy. Callback spy không tự làm phim xong; UI giữ state đến khi fixture consumer update.
2. **Main-policy fixture adapter, không import main:** trước khi mount, harness cài named capture handler rất nhỏ theo policy v2: fresh Esc/Enter/Space được preventDefault+stopImmediatePropagation, phát **một** skip intent qua callback fixture; consume matching keyup và repeat/held code tới nhả. UI không thêm keydown skip song song. Từng phím dùng `page.keyboard.down/up` thật, record key/defaultPrevented/click/callback counts; sau down+up phải skip1, UI synthesized-click bổ sung0, Resume/underlay0.

Adapter chỉ là **reference policy thuộc harness component**, được QA-PRE cùng script, không giả actual production input gate. Có case callback fixture update bỏ presentation rồi consumer focus Resume, sau đó keyup Space/Enter cũ vẫn không activate Resume. Có case initiating Enter/Space held trước mount rồi repeat/release: không tự skip tới nhả và fresh press mới skip. Kiểm không double activation khi render khác session; callbacks chậm/stale sau dispose không sống lại UI.

Không tạo false proof bằng cách dispatch KeyboardEvent synthetic, patch PlayerController/window handlers, gọi onSkip của game hoặc chép main rồi nhận là integration test. Harness adapter giúp phát hiện UI tạo click/key path trùng **khi policy đúng**; actual main capture ordering/quarantine/token/skip frame1 vẫn cần02 tests + native E2E. Nếu final main policy đổi, adapter và QA-PRE phải đổi trước chạy, không silently cập nhật oracle sau fail.

## 7. Lifecycle trong chính component

`dispose()`×2 khi presentation active: root khỏi DOM, query false, callback counts không đổi. Giữ refs DOM công khai cũ để kiểm late click/update/toast không tạo lại root hoặc focus; nếu reattach root thử listener cleanup thì ghi rõ **harness cố tình reattach để test âm**, không gọi đó là UI resurrect. Không fake renderer/audio/GPU memory evidence từ DOM removal. Đợi qua timeout toast nếu case tạo toast trước dispose, chỉ khoảng timeout đã public source/handoff; không nới timeout suite hoặc sleep vô hạn.

Callbacks/spies/frame observers/capture adapter thuộc harness phải remove/disconnect ở teardown, mỗi case bắt đầu sạch. Teardown UI và observers xong trước page.close, để lỗi component không bị page-close che. Không monkeypatch EventTarget để đếm listener rồi ảnh hưởng kết quả; public callback counts/no-late-effect +04 implementation review là bằng chứng component, chưa full app stop/start disposal.

## 8. Tệp/chủ sở hữu, acceptance và các lệnh chỉ đề xuất

04 sole writer sau PRE: `ui/index.ts`, `ui/style.css`, `ui/check-ui.mjs`, `flashlight/index.ts`, mới `flashlight/presentation-visibility.test.ts`. QA05 **không sửa bất kỳ5tệp này**, geometry/contact/composition, contracts/main, config hoặc dependencies. Component harness không kiểm rig mesh/light/beam; phần đó04 Node/Three tests + owner handoff riêng.

QA05 sở hữu script `/tmp` đã PRE và component test evidence; evidence tương lai trong `docs/qa/ma-giau-lac/mgl-opening-ui-component-qa01/**` chỉ khi Root cho ghi lease. Nếu cần đưa script/spec vào repo lâu dài, đó là delta mới trong lease05 phải Root/PRE chốt, không âm thầm viết dưới ui/** hoặc scripts/**.

Acceptance trước run:04 handoff methods/hooks/phase+focus semantics đúng v2, actual source/CSS/contracts hashes; Root freeze mới đủ inventory kể cả file test mới, không writer song song ngoài allowlist rõ; exact approved harness/hash, installed Chrome/version/launch options, Vite origin/cwd/hash và output path mới. API thiếu/constant/no-op là BLOCKED, không default query false hoặc patch positive path. Static check-ui/string PASS không thay component true-path.

Lệnh tương lai minh họa, **chưa tạo/chạy script**, không ngầm cấp quyền khởi động server:

```sh
MGL_COMPONENT_BASE_URL=http://127.0.0.1:5174 node /tmp/mgl-opening-ui-component-qa01.mjs
```

Root phải bind actual origin trước QA-PRE; giữ server Root chọn, không mặc định5174 nếu authority khác. Script case deadlines bounded (đề xuất10s/case, tổng không natural24s); retries0, một lượt. First failure giữ raw logs/results, STOP gửi04/00, không đổi assertion/target44 hoặc blind rerun. Source đổi làm evidence cũ giới hạn, cần Root chọn phần rerun đúng.

Evidence máy đọc được cần: exact command/cwd/harness hash, Chrome version, source/CSS/contracts/manifest hashes trước/sau/final, UTC+monotonic times, từng case actual values (DOM rect/focus/connectivity/disabled/ARIA mutations/callback counts), request/runtime fault log, process exit/test counts. Không ảnh/trace/video. Chỉ báo số PASS/Exit sau kết quả thật và readback; không invent download/file output hiện tại.

Owner source acceptance vẫn full typecheck/npm test/check-ui theo Root sau thaw; legacy10 và opening E2E là run riêng Root giao, **không chạy như phần ngầm của component harness**. Component PASS không chứng minh media/camera/FOV/clocks/torch/quest/save/quarantine actual main, native Start→finish/skip, hình đủ sáng, Windows offline hoặc Gate1–4.

## 9. Read guard và STOP

Trước ghi đã đối chiếu Freeze7 bằng Python integers: **42/42 unrelated SHA256+mtime_ns+size khớp**, source inventory **31/31**. Hai audio paths được Root authorize pilot nên không đưa vào strict no-change guard; không gọi delta đó là outside-writer conflict. UIv1 và addendumv2 đúng hashes ở§1. Guard lại sau ghi/readback, in hash kết quả, không tạo manifest phụ vì lượt này chỉ được viết proposal.

Chưa chạy compiler/test/Chrome/browser/server/Claude/probe/capture hoặc tạo harness. **STOPWRITE/STOPRUN** sau tài liệu này và hash bàn giao. Chờ04 handoff, Root freeze mới, QA-PRE và dispatch; không tự triển khai, tự mở Gate hoặc tự chạy legacy10 khi audio final chưa được Root giao.
