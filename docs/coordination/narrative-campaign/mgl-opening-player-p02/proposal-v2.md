# MGL-OPENING-PLAYER-P02 V2 — Một request owner cho Start và canvas

02 Gameplay Lead, UUID `01a225c9-2ec1-7b02-8b4a-2ddd750903a4` · 03/12/2026.

**PROPOSAL ONLY / READY_FOR_ROOT_PRE / STOPWRITE / STOPRUN.** Không source/candidate/test/compiler/browser/Claude. V1 SHAef8134632d323bf766e966f30b54d9aed6f86eaba356833241413b81f7512f1f giữ nguyên lịch sử; chưa từng gửi Claude và không được gọi là BLOCKED verdict của Claude. V2 sửa compatibility problem do Root đọc source phát hiện.

## 1. Chọn một phương án cụ thể

Chọn **ba files02**: core/player.ts, core/player.test.ts và main.ts. Thêm đúng **một production public method** ở PlayerController: `requestPointerLock(): Promise<void> | void`. Đây là entry có input-attachment owner dùng cho cả freshStart và canvaspointerdown; không debughook/API điều khiển game.

Không chọn bản hai files chỉ cleanup rồi giữ documenterror vôđiềukiện: nó không ngăn unsolicited/staleerror bật fallback ở attachment mới. Cũng không giữ strictgate V1 trong khi main vẫn gọi nativeAPI ngoài owner: làm vậy mất freshStart-denied fallback. Một callee replacement ở main là phần nhỏ nhất để hai đường hợp lệ có cùng ownership mà không monkeypatch native method hoặc thêm notify hook.

Không đổi attach signature/returned disposer, physics/look math, keyboard/shorttap, mainpolicy, C02/media/cutscene/skip/quarantine, renderer/art hoặc contracts. Không publicAPI nào khác, không sửa namespace legacy.

## 2. Baseline và main delta exact

- Player SHAa4c980147e6a18f265fb579ba3e04ea2c1199f1268b11882d16844030bade7e9; test SHA541cc150453c49dc88832a9c6ba5be30c8b54f898e91d44958c770261fe602f1.
- Main SHAe4343dbd391c4b40d521f4e9f6fc22d966ca7959362b5618fbc8c81861ab1530. Freshread actualbegin cho thấy request được gọi sau state.phase=playing, canvasfocus/reset/save; attachment đã được tạo trước callbackStart.
- Main đổi **duy nhất một occurrence** `const result = canvas.requestPointerLock();` thành `const result = player.requestPointerLock();`. Giữ nguyên surroundingtry/catch, noopresult.catch và mọi byte khác. Không sửa audio.start.then, focus, begin/reset, input handlers hoặc frame.

Public method trả về **chính nativePromise** khi nativeAPI trả Promise, void nếu nativevoid/không currentactive+enabled attachment/syncfailure đã xử lý. Internal handlers được gắn trước return; giữ caller `.catch(()=>{})` cũ vẫn hợp lệ và không duplicate nativecall. Đó không phải readiness Promise hoặc gameplay command. Method không tự focus, xin lại quyền, dispatchsyntheticevent hoặc tạo timer.

Static planned-main byteproof (chưa candidate/source): thực hiện đúng single-string replacement trên main trên cho SHA **bfd4cf677dbc9f952535fea8a3d41e04a35f0fa6a361f32589aa9edfd5895189**; reverse replacement phải bằng baseline UTF-8. Nếu main drift trước GO phải đọc/gửi binding lại, không ghi bản cũ đè lên.

## 3. Ownership và lifecycle delta trong player

Một private attachment owner slot trên PlayerController giữ owned request function và disposer. attachB retireA qua disposer trước khi bind B; mới có tốiđa một active bộ9listeners. Không registry global/patch canvas.requestPointerLock, không thay document state. Public entry chỉ delegate currentowner.

Attachment giữ active flag, lifetimeepoch và currentrequest identity/kind(promise/event-only). Clear/blur/detach invalidate epoch+pending trước sideeffects; reset dragging/fallback/lastXY rồi this.clear để bỏ keys/taps/queuedlook/moving/sprinting. Không reset yaw/pitch/position/crouch/walkTime/optics. Old detach idempotent: lần hai sau B attach không clear B hoặc xóa ownerB. Mọi event/result guard active+currentowner; oldcallbacks không được gọi this.clear lên owner mới.

Publicclear/reset/queueLook/update và các thuật toán cũ giữ body nguyên byte; publicclear không được suy là biết closurelifecycle. Chỉ thêm privateowner field, publicrequestmethod và thay attachbody. C02 sau này vẫn phải detach/reattach ở owner boundary; enabled là getter, không cho P02 biết một false→true hoàn toàn không được quan sát.

Observeddisabled trong request/move/lock/result không nhận fallback/input và invalidate localpending state. Keyup cònactive vẫn bỏ key ngay cả khi disabled như hiện tại; oldattachmentkeyup không có quyền xóa keyB. Không thêm capture/main phase logic vào player.

## 4. Common request path và fallback tương thích

**Main Start:** main gọi publicentry trên activeattachment, do đó không còn external unownedrequest. Gọi nativeAPI một lần trong chính gesture stack; nếu rejected/unsupported/voideventfailure thì owner này bật fallback như freshrequest. Không cần canvaspointerdown lần hai để được fallback sau Start-denied.

**Canvas pointerdown:** gọi **cùng publicentry/currentowner** một lần. Commonentry reset dragging và lastXY baseline cho request mới nhưng không xóa fallback đã được freshgesture cho phép trong cùng epoch. Pointerhandler sau call kiểm owner còn current rồi gán dragging=true và lastX/Y từ chính event vừa nhận; không đặt chúng lại nếu call gây detach/replacement. Như vậy syncfailure hoặc Promise rejection vẫn giữ baseline pointerdown100→move140, yaw−.08 của test cũ. Mainentry không gán coords/dragging giả; lầnmousemove đầu sau Start-denied anchor, lần sau quay như baseline.

Mỗi request dành một identity trước nativecall, ghi returnkind khi call trả. Request mới supersede currentrecord; không queue/retry. Một currentrecord không phải bảođảm chỉ một nativePromise chưa settle dưới hàng loạt gesture; nativePromises không hardcancel. Không call nativeAPI từ completion/event handler.

- **Promise-return:** attach fulfillment/rejection handlers lên chính Promise; chỉ matching epoch/currentrequest, activeowner và enabled được xử lý. Currentrejection→fallbacktrue, retirepending; giữ currentcoords. Fulfillment chỉ retirepending, không tự armfallback/request/focus. Stale/cleared/superseded/oldattachmentresult no-op. Promise nativeerror dùng request-specific rejection; documenterror không arm fallback cho promise-mode.
- **Sync throw hoặc unsupported:** currentownedentry catch, fallbacktrue và retirepending, returnvoid; main’s outercatch vẫn giữ nguyên. FreshStart và canvasgesture đều có fallback, không đợi một nativeerror có thể không tới.
- **Void/event-only:** giữ currentrecord đến nativechange/error/clear/newrequest; không Promise.resolve(void) làm retire sớm. Currentactive+enabled event-only pending mới được nativeerror bật fallback; no pending/errortrùng/Bchưa request đều no-op. Record đang xác định returnkind không tự arm từ một unsolicited reentrant error; fixtures valid dispatch nativeevent sau nativecallreturn.
- **Nativechange:** activeenabled owner vẫn dựa actual document.pointerLockElement===canvas và reset fallback/coordinate baseline như cũ; matching event-onlypending có thể retire. Disabled chỉclear. Không xinlock, exitlock, focus, pause/resume hoặc thay physics từ callback.

Cả freshStart-denied và ownpointer-denied đều không phụthuộc unsolicitedglobalerror nữa. Giữ lockedmovementX/Y, fallback không cần giữnút sau currentdenial, sensitivity/sign/clamp và shorttap. Existing `.catch` ởmain chỉ giữ legacy no-op handling của returned nativePromise, không làm owner bật/tắt lần hai.

## 5. Giới hạn native provenance, không giấu debt

Promise result có identity của call; documentchange/error của nativevoid không có requesttoken mà player có thể chứng thực. Nếu B có fresh event-onlyrequest, staleerrorA trùng lúc không thể phân biệt tuyệtđối; policy chỉ biết B đã có freshgesture/pending. Không tuyênbố cryptographic provenance hoặc API hardabort.

Actualbrowsergrant có thể thay document.pointerLockElement sau A bị retire; P02 không gỡ lock vì không có run/main authority. Rawlockedmovement vẫn theo actualcanvaslock để giữ Start-granted behavior. Vì vậy không claim P02 đã chặn mọi staleactualgrant hoặc thay C02 desiredgeneration/exitlatelock/nativeintegration. P02 bảođảm staleclosure/ownedPromise không rearm fallback và unsolicitederror không arm attachment không có pendingrequest; chỉ từng ấy.

Mọi MA GIẤU native requestcall tìm thấy sau change phải nằm trong ownedentry implementation; main dùng publicentry. Nếu consumer mới gọi thẳng canvasnative ngoàiowner xuất hiện, phải sửa caller theo PRE/lease trước khi nhận coverage; không phục hồi unownederror loophole. Không cài nativewrapper để che việc thiếu consumerinventory.

## 6. Consumers đã quét ALLsrc/tests và ràng buộc giữ nguyên

- main.ts tạo một PlayerController; attach tại201, advancePlayer tại274, nativebeginrequest tại152 là **callee duy nhất** cần chuyển. Begin xảy ra qua UI callback sau attachsetup; không thêm dependency nhập/export vì class đã import sẵn.
- core/player.test.ts dùng publicattach và sẽ thêm publicrequest tests; fixture nativecanvas stub vẫn cần để observe browsercall thật của ownedentry.
- flashlight/flashlight.test.ts, flashlight/composition.test.ts, world/world.test.ts dùng PlayerController/advancePlayer nhưng khôngattach; regression consumers, không sửa họ để nới physics.
- shouldCaptureGameplayKey chưa consumer ngoàimodule. MA GIẤU E2E quan sát game; không sửa E2E/timeouts ở P02.
- src/player/controller.ts/src/main.ts/tests/state.test.ts vàtests/e2e/v2 observe là legacyclass khác; testInfo.attach là reporter API, không consumer của method này. Không sửa chúng.

Giữ moduleconstants, oldfield defaults và body của shouldCaptureGameplayKey/advancePlayer/constructor/reset/clear/look/queueLook/pose/update nguyên byte. Không thay yaw/pitch/movement/speeds/radius.23/height1.6/.95/step.05/catchup.5/lookclamp.25 hoặc keyboard/focusedcontrol/shorttap logic. Attach listeners vẫn đúng9 loại/targets, khôngglobal/DOMtimer/network/resources mới. Private owner bookkeeping không cần sharedcontracts. Source/art/viewmodel/VO không đổi.

## 7. Test method và acceptance sau PRE/GO — chưa chạy

Chỉ mở rộng player.test.ts bằng actualPlayerController, NodeEventTarget window/document/canvas, controllable nativePromise/void/throw và enabled flag. Observe publickeys/pose/yaw/pitch/update cùng add/removeListener spies; không privatefieldinjection/test-only export/debugstate/syntheticinput production. Unitfixture dispatch không là browser useractivation/bubbling/lock-provenance proof.

Test-first RED cho defects có thể gọi bằng **oldAPI đã tồn tại**: detach không bỏ queuedW/shorttap/look; blur không clearfallback. Newmethod missing/TypeError/compilefail không được gọi là lifecyclebug repro. Saufix thêm ownedentry/compatibilitytests và chạy GREEN.

| Cases bắtbuộc | Assertions |
| --- | --- |
| Main-like freshStart: publicentry, **không canvaspointerdown** | One nativecall; rejectedPromise→fallback từ hai mousemoves; voidreturn+nativeerror→same; syncthrow/unsupported→same. Không cần secondStart/canvasclick để bật fallback. |
| NativePromise return | Publicentry trả exactPromiseidentity; caller main-style noopcatch cùnginternalhandler không duplicate nativecall hoặc fallbacksideeffects; fulfilled không tự arm. |
| Freshcanvasdenied | Existing test100→140/yaw−.08 và fallback saupointerup vẫn qua; pointermove/newcoords không bị mất bởi commonentry. |
| Beforeattach/disabled/afterdetach | Publicrequest returnsvoid,0nativecall/0fallback; freshB active dùng được. |
| HeldW/shorttap/queuedlook rồi detach/blur | Publicupdate không di chuyển/quay từ oldinput; detach không reset pose/stance/optics tức thời. |
| Arequest→Brequest cùngowner | LateAresolve/reject không thay B; B denial/grant đúngmode; Promise documenterror trước rejectedPromise không arm nhầm. |
| DetachA→attachB hoặc B thayA | Stalepromise/error không arm Bchưa request; repeateddetachA không clear Bkeys/look/listeners; BfreshStart/pointer fallback usable. |
| Void pending / duplicateerror / Promise fulfillment | Void không retire sớm; one matchingerror xử lý; afterclear/no pending/nativeerrortrùng no-op. Promise fulfillment không giả lock hoặc fallback. |
| Observeddisabled/blur với pending | Invalidate trước late result; re-enabled không tự rearm oldresult; freshgesture vẫn được. Không claim theo dõi hidden false→true của getter. |
| Actualcanvaslock fixture | movementX/Y và baseline reset giữ; staleactualgrant được ghi là nativeprovenancedebt, không testmongđợi player tựexitlock. |
| Listeners | Activeowner đúng9listeners cũ; replace removeA9 trước addB9; olddetach khôngremoveB; finalBdetach removeB9 mộtlần. 0newlisteners/timers/requestretry. |

Sau apply verify main.reverse-single-replacement **byte-equal baseline** và plannedSHA bêntrên; sourcecallinventory chỉownednativecall. Physics bodies/constants byte-equivalent. Fulltypecheck/npmtest giữold3player tests vàworld/rig regressions, UIchecker/diff; rawexit/time/failures/exactpatch/sourcebeforeafter/unrelatedmetadata+inventory. Root build theo lease riêng. Không đoán testcount hoặc reuse checks cũ làm P02PASS.

05 nativeQA sau approvedmethod/freeze: actualStart→mouse-look với granted/denied/unsupported, canvasdrag/currentdenial fallback, pause/blur/stop/start/reattach, callbacks muộn vàlistener lifecycle. Không hạ E2E assertion, không fakepointerlock hoặc appstate. P02unit/mainbyteproof không là actualnativeintegration/GPU/VIS/Gate PASS. C02 media/camera/assets và P1 khác giữOPEN.

## 8. Guard và bàn giao

Freeze13 manifest90a651f0f7cde12b6d7e95440aee90ab7f7164574789c5b07789877d48253381; allproductionSTOP. QA đã STOP faviconfailure; đọc proposal không restartbrowser/retry/whitelist. Source54metadata/inventory41 đốichiếu trước/sau. Chỉ cat/sed/rg/readhash và ghi-readback V2/tmp; không implementation/tests/Claude. V1 và C02 primary giữ nguyên SHA.

Root nhận **một phương án ba files cụ thể** này để Claude PRE riêng, ledgeractualresult rồi serialGO sauQA. Không hỏiuserconfirmation và không tự mởlease từproposal. **02 STOPWRITE / STOPRUN — PROPOSAL ONLY.**
