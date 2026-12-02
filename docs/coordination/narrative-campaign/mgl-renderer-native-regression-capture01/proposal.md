# MGL-RENDERER-NATIVE-REGRESSION-CAPTURE-01

**Đề xuất nhỏ để Claude PRE; chưa chạy test/browser/capture.** QA05,02/12/2026. Chỉ ghi/tmp. QA02-run02 đã formalSTOP với58componentPASS; không dùng kết quả đó thay kiểm game main sau refactor.

## 1. Scope và nguồn nghiệm thu

Mục tiêu: chạy lại Native10 trên main đã dùng renderer factory; chụp sáu góc gameplay main thật, agent05 vàRoot mở xem. Không renderer fixture, shadercopy, privatecamera/state/pose injection, debugglobal, sửa source/test/config/dependency hoặc kích hoạt opening/media/campaign.

Root đã báo independent644tests/typecheck/UI/build/diff Exit0; đó là evidence owner/Root riêng. Trước run05 phải bind và kiểm đầy đủ **Freeze11:51files/inventory38**, manifest `docs/coordination/narrative-campaign/mgl-opening-render-pipeline-01/source-freeze-11-manifest.json` SHA d78474cd6bbc195dba036e54e20592f2ed9373e66c6db8e582cddd1b475754c3; authority SHA f28cec0a64772bbf5805e51c203a33cc1cfb90f3cbbcb35688e62f799236d842. Không dùng manifest49/36 cũ. Mọi writer vàCPU inference/compiler giữSTOP trong browser window.

05 chỉ tạo/tmp harness+outputs và `docs/qa/ma-giau-lac/mgl-renderer-native-regression-capture01/**`. Root quản lý server5174; trước browser kiểm HTTP200 root/UI/CSS/@vite/client và marker main thật, ghiheaders/hash/time. Server/health lỗi thìSTOP, không tựrestart hoặc retry.

## 2. Pha A — một suite Native10 không đổi assertions

Giữ nguyên bốn specs doors/first-slice/rendering/ui vàhai helpers test-support/native-door-aim (hashphụlục). Không thêm test vào testDir hoặc sửa selectors/assertions/luma criteria.

Giữ `/tmp/mgl-isolated-qa.config.ts` SHA9328ef77c72c79ee4323e72125560790bf072dcabb271d3c1366183905f670b9: timeout45000ms/expect10000ms, installedChrome channelchrome/headless, viewport1280×800,1worker,retries0,baseURL127.0.0.1:5174, screenshot/trace/videooff. Không dùng repo config30s/port5176 hoặc tăng timeout.

```sh
MGL_SKIP_SCREENSHOTS=1 node node_modules/@playwright/test/cli.js test --config=/tmp/mgl-isolated-qa.config.ts --workers=1 --retries=0 --max-failures=1 --output=/tmp/mgl-renderer-native-regression-capture01/native10
```

CLI max-failures1 chỉ dừng sau lỗi đầu; report đúng PASS/FAIL/NOT-RUN, không sửa test. Env giữ suite không ghi đè ảnhlegacy. Giữ fault fixture hiện hành: pageerror/console.error/requestfailed/externalHTTP/graphics errors fail; không whitelist mới.32sample readPixels trong helper Native10 giữ nguyên, **không thêm readPixelsprobe/factorycomponent**. One suite trênsource mới; chỉ10/10PASS+guard nguyên mới sangPhaB. Failure→formalSTOP, không fix/rerun mù. Native10PASS không làVIS/GatePASS.

## 3. Pha B — một hành trình main, sáu PNG native

Harnesstmp riêng, một realChrome/browser/worker,1280×800, record actualDPR/browser; retries0;10s cho mỗi condition/action,90s tổng journey. Load `/` thật, freshcontext không fake save/settings. Screenshot page viewportPNG/fullPagefalse; giữHUD và ánhsáng/hậu kỳ game. Không dùng preview-world.html, render riêng, CSSẩnHUD, chỉnhsáng/crop/retouch ảnh hoặc pause giả để lấy frame.

NativeStartclick tại centernút thật, ghi mouseorigin; require canvasfocus/HUDplaying và realpointerlock cho mọi mouseaim. Mỗi ảnh chờ2RAF+200ms như helper hiện có, lưu publicDOM/prompt/focus/viewport/canvassize/inputledger/UTC. Không đọc world/player/camera internals. Keyup mọi phím owned trongfinally, kể cả lỗi.

| PNG | Native recipe và phạm vi |
| --- | --- |
|01-spawn-f-off.png|ClickBắtđầu, chưaF/chưa di chuyển. FreshStart source đặtFoff; không có publicHUDtorchstate nên ghi expectedstate từinputledger và kiểm ảnh, khônginventprivatebool. Tổngthể tầmmắtngười chơi.|
|02-spawn-f-on.png|NativeF đúng1lần khi canvasfocus; cùngvịtrí/hướng. Xembeam/viewmodel/ink/cel; actualFtoggle numeric regression đã ởNative10.|
|03-gate-cart-f-on.png|HoldW2200ms/up theoexistingtest; publicprompt Cổng phên tre đầu xóm:Mởcửa xuất hiện trong5s. Chụp gate/cart. Nếu xe không thấyđủ thìUNVERIFIED choxe.|
|04-gate-peek-f-on.png|Closedgateprompt→Qdown220ms, giữQ khi chụp. Ảnhkhecửa/tay/đèn; không suy ra góc18° chínhxác chỉ từảnh.|
|05-gate-open-leaf-f-on.png|ĐangQdown pressE rồiQup; read-only earnedgamesave gateopen nhưexistinghelper, khôngsavewrite. Native20pxmouse-step scan trái tốiđa32steps đếnpubliccloseprompt nhưaimAtOpenGateLeaf; chụpleaf/hinge/viewmodel rồi reverse nativepath vềorigin.|
|06-house-exterior-f-on.png|Gateopen/restoreaim→holdW1700ms/up nhưexistingpassage route; canvasfocus/promptẩn. Nativeaimphải20px×tốiđa20steps (<=400px, trongviewport) từđườngđãđiquacổngthật; nhàởphảilàn theo source. Đây proposedanglechưađo; nếu khôngthấy rõnhà/tree junction thìhouseUNVERIFIED, khôngtiêmpose đểlấyảnh.|

Mouse inputs phải là page.mouse/nativeevents, không syntheticmovementX/dispatchEvent. Lượnginput không được ghi thành yaw/pose3D đo thật. Không cópointerlock/promptđúng→STOP, không bypasscollision. Nếu screenshot không đủ framing thì ghiUNVERIFIED vàRoot tựgiao targetedrecapture theo scope/PRE phùhợp; không coi đãthấy subject.

Sauảnh06, publiclifecycle smoke bằng Escape→paused→Tab đếnMenu/Enter→menu→nativeStart mới; expect1canvas/1overlay/HUDplaying/canvasfocus. Không gọi closure/privategame.stop hoặc importmain/startGame lần2. Browserclosefinally. Lỗi→giữmọiảnhđãcó vàSTOP, không sửa nguồn.

## 4. Nhà và nội thất — giữ phản hồi người dùng mở rõ

Người dùng đã báo **cây/vật phụ trông xuyên nhà và nội thất tối không thấy**. Shot06 phải xem cột/mái/vậtphụ/táncây nối/chekhuất ra sao; spawn/gate ảnhkhông thay kiểmnhà. Nếu nhàkhông đủrõ thìUNVERIFIED.

Existing Native10/helpers chỉ có routecổng, **chưa có nativehouse/interiorroute đã kiểm**. Không hứa vàođượcnhà trongpartnhỏ này. **Interiorreadability vẫnUNVERIFIED**, không đóng lỗi nhà từảnhngoài. Phần kế riêng MGL-HOUSE-NATIVE-ROUTE-01 cầnPRE: điWASDtheolốithật→publichouse-front prompt→E→quacửa/colliderthật→F soi nội thất/bànthờ/tree-vậtphụ. Không teleport/fakeopen/poseinjection. Root tựtiếp tục phần thiếu, không hỏi xácnhận người dùng chungchung.

## 5. Agent xem ảnh và phân loại lỗi

UserAGENTS02/12 yêu cầu capture gameplay+selfreview, mới hơn lệnh cũ khôngchụp. **05 phải mởtừngPNGgốc bằngimageviewer;Root cũngphải mởảnhthật**, không chỉ đọc report/metadata. Không gửi ảnh choClaude.

Mỗiảnh ghi source/imageSHA,angle/inputstep,đãmởxem, vùngảnh/lỗi/severity/owner/expectedfix. Xem ink toàncảnh ởvùngđủsáng, celbậcphẳng, torchchủđạo nhưngbeam vẫn đọcđượcsubject, sepia→đen, aspect/outlinekhôngcắt/méo, tay/đèn khôngmất/xuyêncửa rõràng, cổng/xe/nhà/cây khôngchìm/xuyên/bồngbềnh thấyđược, tiếngViệt/UI khônglỗi. Không đòi nhìnthấyoutline trênvậtđen tuyệtđối, không lấy Fofftối làmcớ cho Fonđen.

Kếtluận từngview: PASS_OBSERVED_VIEW / FAIL_P0_OR_P1 / UNVERIFIED. Khôngảnh/ảnhchưamở/subjectkhôngrõ→UNVERIFIED;05/Rootbấtđồng giữOPEN. KhôngwholegameVISPASS.

TagEXISTING chỉ khi cóprioractualevidence đúngissuefingerprint; geometryunchanged không chứngminh hìnhảnhunchanged. Thiếu baselineảnh tươngứng→REGRESSION_UNDETERMINED. P0/P1 dùexisting/new vẫnblock visual/Gate; không dùng oldtorch/contactP1 đểchoqua. Giaođúngowner sửa, freeze/hashmới và chỉrecheckphầnbịảnhhưởng;QA05 không sửasource.

## 6. Disposal và giới hạn bằng chứng

Đọc ownerfactorytests/logs về disposeidempotence/resourceownership/initfailure/latecalls và mainstopwiring. Currentmain không publicUI đểgọistopinstance đangchạy;page.reload/page.close/menu không chứngminh stop→startGame GPU/listener100%. Vìvậy publiclifecycle smoke+browserclose chỉbắt lỗiobvious; **nativeGPU/listener100% UNPROVEN** nếuchưa có lifecycleobservability đượcPREriêng. Không cài counters/hooks/debugglobal hoặc sửaSOURCEFREEZE đểtriggerHMR. Mocktests không làGPUproof.

## 7. Bằng chứng và kết thúc

Bind51source files/inventory38+6E2Einputs+config/harness hashes trước/sauNative10, trước/saucapture/cuốicopy; SHA256/size/mtime_ns lossless. Drift→STOP/invalidate phầnliênquan, không bỏfilemới hoặc silent rebase. Lưu actualcommand/exits/UTC/monotonicwall, pass/fail/notrun, allconsole/requestfaults, healthheaders/hash, publicDOM/focus/inputledger, PNGpaths/hashes,05+Rootselfreview vàartifactindex/copyreadback. Không overwriteQA02 hoặc Native10 cũ. Không khẳngđịnh Windowsfile://offline từlocalhostdev.

SaupartdùPASS,05formalSTOP vàRoot đọc raw/report trướcthaw. Không chạy lại Native10đãPASS chỉđểlấykếtquảcósẵn; không thaymethod/timeout/assertion/route ngoàiđềxuất màchưaPRElại. Khôngcutscene/media/posecomponent/visualGate acceptance trongpartnày.

## Phụ lục — hash Native10 inputs giữ nguyên

- `tests/e2e/ma-giau-lac/doors.spec.ts`: `129388b46cb40b2bedc2b896a6d5ceda372092fa77fbb8d1f37f5e58f8461f97`
- `tests/e2e/ma-giau-lac/first-slice.spec.ts`: `8b63da83ee218a1c4952f67d08dbbf5ddf7d2574c4941ec06e1e29c127acf299`
- `tests/e2e/ma-giau-lac/rendering.spec.ts`: `2e034f0470639ba803ebf66dd4026c081f94978f228d04044cd6721c08aa8dfd`
- `tests/e2e/ma-giau-lac/ui.spec.ts`: `5c9142e2b9c04195ce9b7a424e1b42255ee0f8547b7d32791805cf916fda639a`
- `tests/e2e/ma-giau-lac/test-support.ts`: `1178cfac7e1de8a2ee62cb9bf09431ec452c66650972d63631ddf8b55c0eaf96`
- `tests/e2e/ma-giau-lac/native-door-aim.ts`: `c4531239470eb5c5f9c12d3cd8587b8691bbd0308f1321c75dcdc3b88fb2f115`

PROPOSAL ONLY: chưa browser/test/capture/readPixelsprobe mới. Root gửi đúngbản nàyClaudePRE;chỉsauPASS+ledger+GO mớithực hiện.
