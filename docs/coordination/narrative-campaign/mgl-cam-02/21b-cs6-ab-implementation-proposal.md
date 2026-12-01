# CAM02-CS6-AB-01 v2 — Sửa camera A/B và ổn định harness earned-route

## Đúng phần xin duyệt trước triển khai

Chỉ sửa framing/camera hai cận A/B của CS6 đã có; không viết thêm ý nghĩa, lời, asset, audio hay câu chuyện. Nhánh03 chỉ world/cutscenes.ts và world/cutscenes.test.ts; nhánh05 chỉ tests/e2e/ma-giau-lac/cs6-route.spec.ts và docs/qa/ma-giau-lac/cs6-repair/21-* artifacts. Main checkout STOPWRITE. Hai writer tách tệp, mọi browser run đợi source freeze; không thay sharedcontracts/global resolveAnchor.

Nguồn runtime49 và reference70 vẫn khớp manifest18 sau PRE19. Camera hiện tại hash f4b10d90f3121d3d33a6fa636237a684bd551caecbd384969c1075be9a0ba5ec; testcutscenes af587803fea219268d2dba77d6d8df20935ac596fad397d77ae74e0148993eb0; test earned-route c0292c9fa1c20ef1107cbf2f61bea553e90a9fb175748414a6395ec2c831d72d. Chưa sửa runtime dưới PRE19.

## Facts mới và giới hạn

Audit12 chứng minh grip/pawl ngoài khung20/20A và10/20B máy ở trong xà/mái. PRE19 RAM675fixedviews +130Bfineprobes, báo cáo07 hash5e90b228ac6395b2f4c54fdb1a23beabd57d4198e224b78df9b96d75b9d1eb17. A2 qualified; B1 là shortlist số đo, KHÔNG visibility PASS: westjambcenter bị front-westwall che, còn các centers floodline/eastjamb/lintel/sill self, openingclear. Bộ lọc framing không là bằng chứng mọi hình khối nhìn thấy. Forbidden backroom40meshes/360samplepoints opaque-blocked, hai portal masks tách SAT dương; không là đảm bảo mọi pixel không lộ. Không hạ tiêu chí hay dời/hidegeometry để làm đẹp kết quả.

QA19 actual earned StartNew→E map→well→yard→pond→level06, save checkpointpond/seenCS1–6/ghosthidden, runtimefaults[]. Chụp A/B/C qua actualcomposer ở nativeframes7783/8011/8224; root và05 đã mở xem: A nhìn chân trụ quá thấp, B cắt cửa mạnh, C đèn rõ nhưng cột che lối miếu. Có chi tiết giấy méptráilower B chưa định danh; không gửi ảnhClaude. Test19 hai runs Exit1: run1 assert trước ranhzoneCS5 (đã sửa duy nhất waypoint/assert); run2 sau đủ3captures vấpTOCTOU DOMvisible→profile tại cuối phim. Không coi Exit1 làPASS; không chạy lần3 dưới PRE19. Phần mới21 cho phép một browserrun sau camera/harness mới, không rerun vô cớ trên source cũ.

##03 — Thay đúng hai segment

Giữ segments3×5=15s và C byte-equivalent, mọi shot khác và globalresolver/presenter không đổi. A/B fixedview from=to, normal/reduced cùng pose. Không camera move xuyên mái.

Trong buildCs6 thêm một hàm cục bộ nhỏ trả center của union Box3 world của đủ namedobjects, sau updateWorldMatrix(true,true), không sửa transforms/visibility. Nếu thiếu bất kỳobject hoặcboxempty, trảnull và giữ segment A/B fallback cũ tương ứng; KHÔNG tuyên bố fallback cũ đạt hay tái thiết kế per-shotfallback trong phần này. Chỉ tính ởbegin, không thêm công việc per-frame hay resources.

A union names: level06-bridge-lever-grip, level06-bridge-lever-pawl, level06-fold-bridge-leaf. Center đo được [-16.825606694,1.338318160,-17.688909741]. Look=center; fixed position=[center.x+2,1.6,center.z+2]=[-14.825606694,1.6,-15.688909741] (A2). Mục tiêu sửa aimgrouporigin dưới đất bằng union actualgeometry; không giả bridge đãhạ.

B union names: level05-flood-line-front-west, level05-house-front-doorway-jamb--1, level05-house-front-doorway-jamb-1, level05-house-front-doorway-lintel, level05-house-front-doorway-sill. Openingquad nằm trong unionframe nên không cầnobject giả. Center đo [-16.610000017,1.234934237,-9.1]. Look=center; fixed position=[center.x-2,1.6,center.z+2.25]=[-18.610000017,1.6,-6.85] (B1). Đây là candidate triển khai để kiểm ảnh thật, không tự ký B đãclearocclusion. Nếu ảnh không đọc được cửa/dấu nước hoặc lộ giấy/gian trong, đánhFAIL và mở proposal hẹp tiếp; không tự dời world, đèn hoặc nới tiêu chí.

## TDD và acceptance kỹ thuật03

Viết test trước, targeted RED trên runtime cũ phải fail đúng framing/fixedview, rồi sửa tối thiểu GREEN. Dùng world thật, cảaspect1280x720/1280x800, FOV68 near.035 far150, normal/reduced và samplesu=0,.25,.5,.75,1 mỗiA/B; A thờiđiểm5*u giây (t=5 vẫnA theo <=); B thờiđiểm5+epsilon+u*(5-2*epsilon), epsilon=0.0001giây, nên B từ5.0001 đến9.9999, không lẫn C hoặcA. Camera position fixedtolerance1e-6m; forwarddirection so look-center sai sốEuclidean≤1e-6. A tám corners từngBox3 absNDCxy≤.9 vàvalidz; bridgeextent≥120px×160px, grip/pawl mỗi trục≥4px; B toàncorners flood/frame/opening abs(NDCx/y)≤0.9 và NDCz∈[-1,1] ở cảhaiaspect. Camera poses phải khớp candidate07 tolerance1e-6;07 đã đo sphere.07/nearplanecorners khônggiao tất1492BoxGeometry kểcảtransparent vàcolliders cho đúngpose này. Test giữ15s, C không đổi, skip/dispose và invariants cũ. Missingobjectfallthrough khôngthrow giữoldbehavior, không đánhfallthroughvisualPASS. Không test chỉ so công thức copy-paste thay meaningfulframing.

Owner03 đọc lại/hashngaytrướcwrite, rg mọiconsumer toànsrc/tests, targetedRED→GREEN, npm run typecheck/npm test/UIchecker/build/diffcheck toànproject, gửistdout/exit/hash/actualdiff rồiSTOPWRITE. Không tựcommit/merge hoặc ghi coordination ngoàilease.

##05 — Harness21, không productfixture

Đọc lại test19 ngaytrướcwrite, giữroute actual đã tớiCS6, giới hạn8min/1worker/khôngretries. Chỉ sửa observer/captureguard vàprefix21: lấy profileRead atomic trong mỗi vòng; nếu movie=false thì kết thúc và assert cuối; chỉ assert renderUUID≠playerUUID khi snapshot.movie=true. Nếu snapshot.movie=true mà dùngplayercamera thìFAIL, khôngbỏassert. Không lấy DOMisVisible từlầnreadtrước để assertUUID sauend. Sauphim assert camera đãtrảplayer/pose và saveearned vẫnđúng, runtimefaults[].

Nhận diện A/B theo hai literal độc lập A2=[-14.825606694,1.6,-15.688909741], B1=[-18.610000017,1.6,-6.85] so với read-only profileRead.render.position; Euclidean distance≤0.0001m (0.1mm, lớn hơn sai số làmtròn9chữsố nhưng nhỏ hơn mọi dịch camera cóýnghĩa). Không lấy p.anchors cũ để dựng A/B, không cần profilefield/runtime mới. A/B dùng distance branch riêng, TUYỆT ĐỐI không phépchia deltaSquared=0; C mới giữ t/error linegeometry cũ với delta nonzero. Chụp A/B khi thực sựcamerađúngpose, vẫnnativeRAF/nativeclock; logcamerabefore/after/screenshothashes đểloạiảnhboundary. Nếu camera/phasekhôngkhớp thìFAIL, không seek/callpresenter. Dùng prefix21 giữnguyênartifacts19; root tạo freeze manifest71files gồm70referencecậpnhật+test05, điều chỉnhreferencepath/count, before/after/testsha phảigiữ. Không sửa test-support/existingtests/runtime/config.

Sau03và05STOPWRITE, rootfreeze,05chạy đúng1earnedroute8min mới trênsource21 rồi dừng. Khôngseed save/state/seen, teleport, changeAI/collision/time/light, gọi callbackgame hoặcfake renderer. Actual route chỉkeyboard/mouse, game tựpersist; torchF thật như19. Nếu lỗi harness rõroot phânxử, khôngblindretry hayhạassert; nếuproductblocker giữlog/ảnh rồimởđúngownerPRE.

## Review cuối và ranhgiới nghiệmthu

Root đọcpatch, độc lậpchecks phùhợp trênsource mới,07 so implementedpose vớicandidate vàsourcehash chỉread, reviewer độc lậpso exactscope. Root/05 mở ảnh gameplaymới tựreview; KHÔNG ảnhClaude. A phải đọcđượcchốt/cầu thực, B dấu nước+cửa gianngoài, không vậtchứng/giantrong; bright/dark/occlusion bịảnhche vẫnFAIL. Partialjamb occlusion đượcghi đúngfact, không được gọi toànframeclear. Nếu B khôngđạt, giữphát hiệnvàmởPREkhác; khônglấyunitGREEN đểkývisual.

Phần này không sửa/đạt C/lốimiếu, localfallback đủvai, bridge/doorstate chưađượcwire, replayculling xa, lowlight toàntrack hayGate/toàngame. Các mụcđó vẫn open theoaudit; không đổi lời đểchestatebug. Khônglặp291unit/11browser/8baseline trênsourcecũ; saucamerađổi fullunit/typecheck/build là freshverificationhợplệ. Không chạy lại8browserbaseline khôngliênquan vì2baselinecloseprompt đãđượcchứngminhriêng. ClaudePASS cho phần này tựđộnggiao03/05, khônghỏilạiuser.

## Xử lý đầy đủ BLOCKED của PRE21 v1

1. E2Epose tolerance0.0001m; unitposition1e-6m vàforward1e-6 nêu rõ trên.
2. Epsilon0.0001s và côngthức samplesAB rõ ởtrên, không tựđổiboundary runtime.
3. B absNDCxy≤0.9,z∈[-1,1], haiaspect ghi tườngminh.
4.05 chỉso literalworldpose độc lập trongtest đượclease, không đổiprofile/runtime, khôngfitzerodelta.
5. BaobjectA đã được07 nạp bằng createWorld thật trong PRE19, đọcBox3world vàrayself ở report§5A1/A2/A3: grip65.308×64.977px; pawl57.408×44.701; leaf204.037×451.618 ở16:9A2. Cácnames khai báo thật tronglevels/06-ben-ao.ts:194leaf,259grip,269pawl; reporthash5e90b228…b9d1eb17 làprovenance này.03 trướcviếtRED phải assert/log baAobject cùngnămBobject tồn tại duy nhất trong actualcreateWorldscene và nonemptyBox3; nếu thiếuthìfail bướcfixture rõ, KHÔNG tính làREDframing. UnitRED mới chạyframing sau inventorypass, nên khôngnhậnREDdoobjectmissingthaybugcamera. Trườnghợpmissing cầntestfallthroughriêng vớisceneclonehoặcremoveobjecttrongunit, khôngmutate productionworld/gameplay.

V1 chưa được triển khai, mọi runtimehashvẫnmanifest18. Không thay scope/candidate/semantic đểnéreview; chỉkhóa chínhxác acceptance vàobserver.
