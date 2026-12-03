# MGL-FAVICON-NETWORK-DIAGNOSTIC01 — PROPOSAL ONLY

QA05,03/12/2026. Chỉ ghi/tmp phương pháp này, chưa harness/browser/HTTPprobe/test. Closeup02 đã formalSTOP: Native13 0PASS/1FAIL/9NOT-RUN vì `/ma-giau-lac-icon.svg net::ERR_ABORTED` trong runtimeFaults fixture; O/I chưa bắtđầu. Không sửa/whitelist hoặc chuyển lỗi thànhPASS.

## 1. Mục tiêu và giới hạn

Quan sát thứtự requestlifecycle của app thật so với mainload, nativeStart và page/context/browserclose trong **một kịchbản tối giản mới**. Không chạy lại Native10 hoặc chụp house để thử may. Trace mới không tự là reproduction hoặc rootcause của requestcũ; nếu thiếuprovenance thìUNKNOWN.

Root đã GETicon200/454bytesSHA6122d56ae2cf75218c90ad8c497f559588262b602d4503a9a314ae803d9bc64d lúc04:52:36UTC; đó là trạngthái saufailure, không chứngminh browserrequestcũ harmless/đãfix. Server đãwarm, không giả đây làcold-cache reproduction. Không thêm HTTPfaviconwarmup, clearcache, reload hoặc thaycachepolicy để cứu kếtquả.

05 chỉ tạo/tmp harness và docs/qa/ma-giau-lac/mgl-favicon-network-diagnostic01/** sauClaudePREPASS+Rootledger/GO. Khôngsource/test/config/asset/dependency edits, responseintercept/routes, networkignore/whitelist, browserflags, HARreplay, studiofixture hoặc game/privatePlaywrightinternals. Không ảnh/trace/video trongpartnày.

## 2. Bind nguồn và one-run setup

Root cấpactualsource manifest/hash/authorityhash khi mọiwriterSTOP; giữ failedFreeze13source/config nếu chưa códelta đượcreview. Allmetadata/hash/size/mtime_ns/inventory trước/sau, gồmE2E6inputs/config/appHTML. **Faviconasset chưa nằmtrong54manifest**: bổsung riêng readonlyinputbinding filepath+SHA6122…+size454+mtime_ns trước/sau vàsourcecopy; không giả nó đãđượcfrozen trongfailurecũ. Nếu asset/source/configdrift→STOP, khôngsilent rebase hoặc tiếpchạy trênversionkhác.

Một installedChrome/channelchrome/headless, mộtfreshcontext, mộtpage, viewport1280×800, workers1/retries0. Ghi actualbrowser/Playwrightversions,CLI/cwd/config/harness/sourcehash. Không dùng signed-inprofile, không addInitScript/patchbrowserAPI/privategamehook. ServerRootquảnlý; healthread-onlyroot/main/UI/CSS/@vite/client200+mainmarker ngaytrướcbrowser, khôngfaviconGET tronghealthnày; healthfail→STOPkhôngrestart.

**Hardwall45s từtrướclaunch**, activephase tốiđa35s,10scuối dànhkeyup/mouseup/close/drain/ghi kếtquả. Mỗioperationtimeout=min(giớihạnbước,remainingactive); không tạo thêmthờigian khi gầndeadline. Managedsupervisor ghiownedchildPID và chỉ đượcterminate trackedchild/owneddescendants nếu45s đãhết màcleanupchưatrả; tuyệtđối khôngpkill/unownedbrowser. Cleanupkhônghoànthành→TIMEOUT_UNKNOWN/Exitnonzero, khôngclaimcleanpass. Không jobdetached/nohup.

## 3. Event log thụ động gắn trước navigation

Dùng publicPlaywrightAPI đã đối chiếu installedtypes; không rawCDP thêm, không networkinterception. Gắn page vàcontext networklisteners trướcgoto. Mỗi Requestobject nhận harnessID bằng WeakMap identity publicobject; cùngrequest được2emitter nhìnthấy thìgiữcùngID vàemittertag, không gộp chỉtheoURL. Không dùng `_guid` hoặcprivateprotocolfields.

Mỗievent ghi monotonichrtime_ns dạngstring +elapsedMs+UTC+sequence. Đây là thờiđiểm Node nhận event, không tự gọi là timestampnetwork chínhxác trongChromium.

- request/requestfinished/requestfailed/response: ID,URL,method,resourceType,isNavigationRequest,requestframeID/URL nếuavailable; failure.errorText; responsestatus/URL/content-type/fromServiceWorker và request.timing() nguyên bản nếuavailable. Khôngrequestbody/cookies/authheaders hoặcresponse.body() đểtránhlấy thêm dữliệu/thaytiming.
- FrameID là WeakMappublicFrameobject; frame()/field khôngavailable hoặcgetterthrows thì lưuUNKNOWN/reason, không tựgánmainframe. Logframenavigated/frameattached/framedetached, pageDOMContentLoaded/load/crash/close,contextclose,browserdisconnected.
- pageerror,console.error,graphicsfailure,requestfailed,externalHTTP giữthànhfault. Cácconsolemessages/warnings khác vẫnlưuraw; không miễn riêngfaviconERR_ABORTED. Ghiendpoint/eventscope chưa quan sátđược, không giả events phủ mọibrowserinternalrequest.

Cómarker trước/sau từngAPI action/close: navigationstart/return,Startclickstart/return,observationstart/end,pagecloseintent/return,contextcloseintent/return,browsercloseintent/return. Tạimarker đọc publicURL/closedstate/readyState/DOMcanvascount/visiblephase nếuavailable; không privateposition/gamecontroller. Bắt lỗi quan sátmetadata thànhPROVENANCE_GAP/UNKNOWN, không điền dữliệu giả.

## 4. Kịchbản tối thiểu, không chờ/favicon để thay timing

1. Launch(timeout<=10s), context/page/listeners; goto`http://127.0.0.1:5174/` vớiwaitUntil=load/timeout<=10s. Không waitFavicon/requestfinished/networkidle đểgate bước.
2. Khi publicnútBắtđầu visible/enabled(timeout<=5s), nativeclickcenter đúngmộtlần vàrecordmarker. KhôngWASD/Q/E/F/pause/reload. Main thật tựStart nhưflowhiệnhành; không khởitạomainlần2.
3. Nếu chưacófault, quan sát thụđộng **8s sauStartclickreturn**, không input. Hếthoặcchạmactivebudget thìghi observationend→pagecloseintent→page.close(). Không claim việc0fault8s làđãfix.
4. Saupageclose, giữcontext/browsertốiđa **2s eventdrain** trongbudget đểnhận latefinished/failed; rồi contextclose,browserclose với đầyđủintent/returnmarkers. Cóthểdrain Nodeeventqueue<=250ms nếu còn45s. Không thêmnavigation/page khác.

**Nếu fault trướcStart thì khôngclickStart. Nếu fault bấtkỳtrướcnormalclose, không thêmgameinput:** ghifirstfault, thu thập thụđộng tốiđa2s trongremainingbudget rồiclosevới marker`first-fault-cleanup`. Crash/sourcefault khôngđợi8s. Không nuốtlỗi để tiếpflowchuẩn; tiếpnhận passiveevents chỉ nhằmgiữtimeline, verdict vẫnfault/Exit1. Faultxảyra tronghoặcsauclose cũng đượcghi/fail, khôngwhitelist làexpectedabort.

## 5. Phân loại evidence — chronology không là cause

Mỗifaviconrequest có chain request→response→finished/failed nếu nhận đủ. Bảngtổng hợp đặtquan sát đótrước/sau navigation/Start/pageclose/contextclose/browserclose markers; nhận dạng requesttrùngURL bị thaythế nếu có, không gộp chúng thànhmột thànhcông. Nếu chỉ quan sátfailure saucloseintent, chỉghi **observed-after-close-intent**; không suyrằngclose đãgâylỗi/harmless. Nodeeventqueue trễ không cho phép giả browser-sidecausalorder.

Nếu faviconkhôngxuấthiện, khôngđủframe/nav/timing, hoặc lỗiNative13cũ thiếuchain thì **UNKNOWN**. Nếu khôngtái diễn, kếtluận **NOT_REPRODUCED_IN_THIS_MINIMAL_RUN**, khôngFIXED/Native10PASS. Nếufavicon200/finishedtrongrunmới thìchỉchứngminh requestcụthể đócompleted. RequestcũvẫnFAIL; không chỉnh lại artifact cũ.

## 6. Bàn giao và stop

Bấtkỳ requestfailed/pageerror/console.error/graphicsfailure/externalHTTP→diagnosticfault/NodeExit1, kểcả abortkhiđóng; khônghạtiêuchí. NodeExit0 chỉ nghĩaobserver hoànthành kịchbảnmới khôngnhậnfault, không làgame/regression/visual/offlineWindows/Gateacceptance. Observer/giao thứcprovenance/timeout lỗi→nonzero hoặcUNKNOWN đúngbằngchứng.

Lưu eventJSONL+JSON (cảsuccess/fault), IDmapping/publicframelifecycle, action/closemarkers, command/cwd/exits/UTC/wall/ownedprocesscleanup/sourceguards/config+source+iconinputs/copyreadback/artifactindex vàreport với UNKNOWN rõràng. Root đọc raw rồi quyếtđịnh recovery/correctowner và PRE riêng nếu đổi asset/source/test/method. Mộtbrowser/mộtcontext/mộtpage/0retry; không Native10/capturehouse tiếp trongpartdiagnostic. FormalSTOP sau handoff,không tựfix/rerun.

**Hiện proposal-only: chưa browser/probe/test/capture/harness.**
