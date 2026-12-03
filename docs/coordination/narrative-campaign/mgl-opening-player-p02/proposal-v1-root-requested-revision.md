# MGL-OPENING-PLAYER-P02 — Input attachment lifecycle, proposal trước PRE

02 Gameplay Lead, UUID `01a225c9-2ec1-7b02-8b4a-2ddd750903a4` · 03/12/2026.

**PROPOSAL ONLY / READY_FOR_ROOT_PRE / STOPWRITE / STOPRUN.** Chỉ ghi tệp/tmp này, không candidate/source/tests/compiler/browser/Claude. P02 độc lập audio/asset/camera/main activation; không áp từ C02 proposal đã có. Root cần Claude PRE đúng proposal này, ledger và GO serial sau QA trước code.

## 1. Scope và lý do không chọn no-op/test-only

Exact write set đề nghị chỉ `src/ma-giau-lac/core/player.ts` và `core/player.test.ts`, thuộc02. Không main/contracts/UI/audio/world/render/coreopening/package/config write. Không public input API/debughook, không skip/quarantine/mainphase/pointerunlock policy mới.

Actual player SHA `a4c980147e6a18f265fb579ba3e04ea2c1199f1268b11882d16844030bade7e9`; test SHA `541cc150453c49dc88832a9c6ba5be30c8b54f898e91d44958c770261fe602f1`. C02 primary proposal SHA `ac48a494757b1d6d9c7f3570890e83a557b730f069334d954ebee3eec8b7f2ed` được đọc lại, không sửa nó.

Có defect lifecycle cụ thể từ source, chưa chạy repro:

- Returneddetach chỉ gỡ9listeners; không this.clear nên heldkeys, tappedkeys và queuedlook có thể còn trong cùng PlayerController để update/attach sau dùng lại. Test-only/no-op không làm các giá trị ấy mất đi.
- Local clear của blur resetdragging/lastXY nhưng giữ fallbackLook=true; callback requestPointerLock.catch và document.pointerlockerror luôn setfallback=true, không active/request ownership check.
- PromiseA cũ có thể settle sau blur/detach/requestmới. A.catch chỉ sửa closureA, **không tự nó sửa closureB đã tạo mới**; không phóng đại lỗi này. Tuy nhiên nativeerror toàn document được listenerB nhận vôđiềukiện có thể bật fallbackB dù B chưa có request.
- Gọi attachB trước khi detachingA hiện để hai bộ listeners cùng sửa một player; không có single-owner transfer. DetachA lần nữa sau B cũng chưa có idempotence guard cho việc clear mới sẽ bổ sung.

Do đó cần source delta nhỏ cho cleanup/request admission, không chỉ thêm tests. Các vấn đề không nằm ở movement/collision hoặc render nên không chỉnh chúng.

## 2. Quy tắc ownership và exact delta đề nghị

Một PlayerController có tối đa **một active input attachment**. Thêm đúng một private slot giữ disposer hiện tại; attach mới retire attachment cũ bằng chính disposer trước khi bind9listeners mới. Không registry toàn cục hoặc requestPointerLock monkeypatch. Signature attach(canvas,settings,enabled) và returned disposer giữ nguyên; không sharedtypes.

Mỗi attachment giữ private active flag, lifetime epoch identity, một currentrequest identity + kind(promise/event-only), dragging/fallbackLook/lastX/lastY. Identity object/token dùng làm generation, không phụ thuộc Date.now hoặc frame clock. Request mới supersede currentrecord, không retry nativecall hoặc tạo hàngchờ. OldPromise có thể vẫn tồn tại ở browser; không tuyênbố hardabort/nativepromise memory bound.

Delta chỉ thêm private ownership slot và thay thân attach; giữ **nguyên byte body** của shouldCaptureGameplayKey, advancePlayer, constructor/reset/clear/look/queueLook/pose/update cùng existing constants/fields. Publicclear giữ semantics cũ; C02 vẫn phải dùng detach ở owner boundary để clear closure, không suy publicclear tự làm hết.

| Operation | Hành vi chính xác |
| --- | --- |
| attachB | DisposerA nếu có chạy một lần trước khi B bind; B bắt đầu local flagsfalse/coordsundefined/requestnull. A stale callbacks không còn quyền. |
| localclear/blur | Khi attachment cònactive: đổi epoch, bỏ currentrequest, dragging=false,fallback=false,lastXYundefined rồi this.clear để bỏ keys/taps/queuedlook và movementflags. Không đổi yaw/pitch/pose/crouch/walkTime. |
| detach | Nếu đãinactive thì return ngay, không this.clear/gỡlistenerB. Lầnđầu đặtinactive+invalidate epoch/request **trước** cleanup; clear local+playerinput, remove đúng9listeners, clear private owner slot chỉ khi vẫn là owner này. |
| event callback | Active/currentattachment check trước mọi mutation/đọc callback settings/enabled. Keyup vẫn bỏ key kể cả enabledfalse khi cònactive, theo semantics hiện tại; không cho oldkeyup xóa keyB. |
| enabledfalse quan sát được | Không nhận input/fallback. Nếu pointer/move/lock callback hoặc result thấy disabled, invalidate local request/drag/fallback/coords và clear pendinginput của owner này; không tự resume khi enabledtrue lại. |

enabled là getter, không subscription: false→true giữa hai lần gọi không thể được P02 biết. C02 phải detach/reattach ở ownership boundary như proposal; không thêm observer/timer/publicAPI để đoán lịch sử enabled. Mọi callback cũ sau detach/replacement là no-op, không clear player hoặc owner mới.

## 3. Pointer request completion và native events

Fresh pointerdown chỉ khi currentactive+enabled, giữ dragging/coords và **một** native request như hiện tại. Không đổi movement/sensitivity/drag direction. Mỗi call nhận request identity gắn epoch. Không xóa fallback hợp lệ từ fresh denial cũ trong cùng epoch chỉ vì bắt đầu retry gesture mới; blur/detach/disabled-observed mới reset toàn bộ.

- Promise return: gắn fulfillment và rejection handlers vào **chính Promise này**. Chỉ matching activeepoch/currentrequest và enabled mới có quyền xử lý. Currentrejection hoặc sync throw →fallback=true, retire request; giữ coords của pointerdown để existing firstmouse delta còn đúng. Fulfillment không tự arm fallback hoặc xin lock lần nữa, chỉ retire currentrecord; actual documentlock vẫn là nguồn locked movement hiện hành. Oldresolve/reject, hoặc result của request đã supersede/clear, không mutate gì.
- Void/event-only return: giữ currentrecord chờ nativechange/error hoặc lifecycle clear; không synthetic Promise.resolve(void) rồi xóa pending trước nativeevent. Không timeout/retry/timer mới. Record chờ không khóa dragging hoặc game update.
- Nativeerror: chỉ được setfallback nếu currentactive+enabled có **current event-only pending request**. Nếu Promise-return request, dùng request-specific rejection thay vì lỗi document không định danh. Norequest/oldcleared/Bunrequested/errortrùng đều no-op. Sync throw đã là authoritative failure của currentfreshgesture, không chờ event.
- Nativechange: currentactive+enabled vẫn xử lý actual document.pointerLockElement===canvas và reset coordinates/fallback theo baseline để tránh jump; không tự request, focus hoặc setphase. Trong disabled state chỉ clear local. Old attachment handler không còn quyền dù queued result đến muộn.

**Giới hạn provenance và compatibility phải được reviewer xét rõ:** nativechange/error không mang identity của requestA/B mà caller này có thể chứngthực. Khi B có fresh event-only request pending, staleerrorA trùng thời điểm là không phânbiệt được; policy chỉ biết B đã có freshgesture, không claim gán nguồn tuyệtđối. Một stale actual browsergrant làm document.pointerLockElement=canvas cũng không thể bị gỡ antoàn ở P02 mà không biết main/run owner; P02 **không** exitPointerLock hoặc tuyênbố đã chặn mọi raw lockedmousemove sau grantcũ. Generation/exitlatelock policy của C02 và realnativeQA vẫn cần.

Actual main.begin gọi requestPointerLock **bên ngoài attach**. Nếu request đó bị deny và chỉ phát documenterror, proposal strictgate trên sẽ không bật free-look ngay; locked grant vẫn hoạt động, freshcanvasclick/drag + own denied request vẫn có fallback. Đây là **compatibility delta cụ thể**, không đổi toán look nhưng có thu hẹp unsolicited-error admission. Root/Claude phải chấp nhận rõ hoặc BLOCKED để chọn scope khác; không lẳnglặng gọi hành vi external-denial cũ là unchanged. P02 không sửa main, không patch native method để “bắt” external request, không thêm public notifyrequest API. Source-only task này không tự nhận Start-denied native route đã đạt.

## 4. Invariants và consumers đã quét ALLsrc/tests

Không thay PLAYER_STEP.05/MAX_CATCH_UP.5/MAX_LOOK_STEP.25, radius.23, eye1.6/.95, walk/sprint/crouch speeds, mouse signs/sensitivity/pitch clamp, body collision, sway hoặc key shorttap/focusedcontrol rules. Publicpose vàcamera optics không reset khi cleanup; chỉ queued input/moving/sprinting và attachment local flags được clear. Không scene/GPU/audio/storage/assets/DOMnode resources mới.

Actual target namespace:

- main.ts import PlayerController/advancePlayer, tạo một player tạisetup, attach(canvas,settings,isPlaying) dòng201, dùng advancePlayer trongframe và returned disposer ởstop. Không sửa caller này.
- core/player.test.ts gọi publicattach helper; existing3tests gồm deniedpointer fallback, mouseclamp/sensitivity và shortWtap phải giữ.
- flashlight/flashlight.test.ts, flashlight/composition.test.ts và world/world.test.ts dùng PlayerController/advancePlayer, không attach; là fullregression consumers, không sửa tests của họ để nới physics.
- shouldCaptureGameplayKey chưa có consumer ngoài ownmodule. Các tests/e2e MA GIẤU kiểm hành vi qua game, không gọi attach trực tiếp.
- src/player/controller.ts và src/main.ts cùng tests/state.test.ts dùng legacyclass riêng; tests/e2e/v2 observe monkeypatchlegacy và testInfo.attach là reporterAPI, không targetconsumer; không import/sửa chúng.

Sau apply phải quét lại ALLsrc/tests theo class/export/attach/requestPointerLock để bắt consumer mới. Main externalrequest là điểminterop ở§3, không bỏ sót vì nó không gọi helperprivate. Không thay signature hoặc đưa mainpolicy vàoplayer.

## 5. Test method và acceptance định lượng — chưa chạy

Chỉ mở rộng core/player.test.ts, dùng realPlayerController + NodeEventTarget window/document/canvas fixtures như test hiện hành, controllable deferred native requestPromises/void/sync throw, enabled flag và public document.pointerLockElement fixture. Observe keys, yaw/pitch/pose/movement sau publicupdate và add/removeEventListener spies. Không đọc/ghi private fields, test-only export/debugAPI, browser, real wait hoặc GPU.

**Test-first repro thật sau GO:** thêm assertions dưới đây rồi chạy againstoldsource; mỗi defect test phải có expectedfailure cụ thể, không gọi syntax/setup error là RED. Sau đó sourcefix và finalfocus/fullchecks. Existing3tests và mọi physics consumers không bị hạ assertions.

| Cases bắtbuộc | Assertions |
| --- | --- |
| HeldW, short tap W và queuedlook trước detach | Sau detach+publicupdate, không còn movement/turn từ inputcũ; pose/yaw/stance trước update không bị detach reset. |
| Freshdenied promise, sync throw và void+currenterror | Existing fallback không cần giữnút sau denial vẫn nhận đúng chiều/delta/sensitivity; oldfirstmove expectation -0.08 giữ. Void không bị retire sớm bằng syntheticresolvedpromise. |
| Blur sau fallback đã active hoặc request còn pending | No oldfree-look/keys/queuedlook; late reject/voiderror không re-enable; freshpointergesture mới vẫn usable. |
| Two requests A→B cùngattachment | Resolve/rejectA muộn không đổi B/currentcoords/fallback; B result được xử lý một lần; Promise nativeerror trước rejection không được arm nhầm. |
| DetachA→reattachB, hoặc attachB thayA | Oldpromiseresolve/reject/event không bật fallback của B chưa request; B freshrequest/keyboard hoạtđộng. DetachA lầnnữa không clear keys/look của B. |
| Disable quan sát trong pendingresult/move/nativeevent | Không arm fallback khi disabled; khi re-enable không tự arm từoldresult, freshgesture vẫn dùng được. Không claim nhìn thấy false→true không đượcquan sát. |
| Duplicate detach/blur/nativeerror/result | Idempotence; không duplicate nativecalls, listener removal hoặc requestrecord rearm. Newinput sau B không bị oldcleanup xóa. |
| Nativegrant với actualcanvas lock | Locked movementX/Y vẫn theo code cũ; reset coordinatebaseline hợp lệ. Nêu rõ fixture không chứngthực grant provenance hoặc tự gỡ stalebrowserlock. |
| main-like externalrequest deny (không ownpointerdown) | Documenterror bịignore, không freelooktựbật; subsequent freshcanvaspointer/drag fallbackusable. Test ghi đây là intentional compatibilitychange cần PRE chấp nhận. |
| Listener lifecycle | Mỗi activeattachment đúng9listeners cũ/0listener mới; replace removeA9 trước addB9; repeateddetachA không removeB; finaldetachB removeB9. Không hoạtđộng input sau finaldetach. |

Đừng viết tests dựa private state chỉ để mirror implementation. Promise hoànthành không thay documentstate trừ khi fixture explicitmôphỏng; NodeEventTarget/spies là unitproof, không browsercapture/bubbling/useractivation hoặc full app provenance proof.

**Lệnh sau PRE+ledger+serialGO:** focusedplayer RED/GREEN; npm run typecheck; npm test toànproject; UIchecker; git diff --check; consumer inventory; sourcebeforeafter/exactpatch và raw commands/exit/time/failures. Root build theolease riêng. Physics methods/constant blocks phải byte-equivalent; không assert sốtests dựkiến trước khi chạy.

Future native QA sau sourcefreeze theo05PRE: Start mouse-look (granted/denied/unsupported), realcanvas click/drag fallback, pause/blur/stop/start và futureC02detach/reattach; listener/resource lifecycle, không stale input/camera jump. Không tự chạy hoặc sửa E2E ở P02. Unitgreen không là nativeintegration/GPU/VIS/Gate PASS; P1torch/contact/AI/story/assets không đóng.

## 6. Guard, risks và handoff

Freeze13 `docs/coordination/audio/mgl-opening-media-b06/source-freeze-13-manifest.json`, SHA90a651f0f7cde12b6d7e95440aee90ab7f7164574789c5b07789877d48253381, allproductionSTOP. Đã đọc player/test/currentmain/C02/02profile/leases vàquét ALLsrc/tests; chỉ đọc/hash và ghi-readback proposal/tmp. Chưa test/repro/browser/Claude hoặc sửa source. Guard54metadata vàinventory41 đốichiếu trước/sau; không dùng sourceproof làm unitPASS.

Risks cần Claude PRE xét: strict nativeerror admission ảnhhưởng mainexternaldeny (§3); undefined/void ordering và event không có token; nativepromises không thể hardcancel; owner transfer phải invalidate trước clear/remove để olddisposer không clear newinput; disabledgetter không có lịch sử; không vôý reset pose/stance/physics. Không cài dependency hoặc tăng scope để lách điểm khó.

Root nhận đúng proposal này để PRE riêng, lưu PASS/BLOCKED thật và chỉ GO serial sauQA/authority. Nếu compatibility requirement không cho phép strictgate thì BLOCKED phầneventpolicy, không tự nới hoặc sửa main/API. Không hỏiuserconfirmation vì thiết kế/review thuộc phạmvi đãủyquyền. **02 STOPWRITE / STOPRUN — proposal only.**
