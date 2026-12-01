# CAM02-CS6-C-EAST — PRE32, chỉ đọc vùng mới

Phần sắp làm: kiểm tra54fixedposes mới, disjoint grid225 đã hoàn tất. Không viết C runtime. Cũ225NONE/Exit0:15eyeheight,136framing,7pixels,64pathrays,3forbidden. Report77cde8bd328062574a5ca3d47857368fcf6f499016605efefbca288740853840, không lặp grid đó để lấy phần stdout mất. 03 đang thử albedo grip/pawl PRE30b; geometry/camera/light không đổi. QA30actual sẽ chạy sau freeze7. Không ảnh gửiClaude.

Lý do vùng mới: gridcũ dừng ởX−13.1, gần lamp[-13.42,1.725,-16.3] và supportpost[-13.05,1.215,-16.15]; nhiều frame không ôm cả lamp+path hoặc rays qua cơ cấu cầu. Chọn vùng phíaĐông xa hơn để tăng khoảng cách nhìn chung và nhìn ngang qua cầu/cột. Đây là giả thuyết bố cục, chưa tuyên bố các pose an toàn/đủground hay thấyđược.

Chỉ các thay đổi so phương pháp25b dưới đây (fullmethod/literalinventory được đínhkèm làm authority):
1. Candidateexact54=3patchwest/center/east cũ ×3cameraX[-12.2,-11.7,-11.2] ×3cameraZ[-19,-18.5,-18] ×2absoluteWorldY[1.55,1.70]. Không có điểm trùng gridcũ, không mở thêm hoặc hạ ngưỡng nếuNONE. Eyeheight vẫn1.4–1.9 so firstactualeligibleground, firsthit non-ground/water/miss reject. Không nhấccamera/đất khi fail.
2. Giữ nguyên ba patch,9surfacepoints, eligible7names, continuity.12, aimunionactualcage+patch, fixedfrom=to,FOV68/.035/150,1280x720&1280x800, NDCx.85/y.75, lamp40x60/path96x24, sphere.07/allBoxGeometry+313actualcolliders/nearplanecorners, cagerays/path9self và full73forbiddenliteral/mask/rayconservative. Không đổi thuật toán firsttransparentunknown để cứuNONE. Cả53? KHÔNG: đúng54poses như tích trên, zero tambahan. NonBoxlimitations giữ.
3. Source baseline bắt buộc là31-freeze7-before-manifest.json do root tạo/readback từactual71hash/49source sau03+05STOPWRITE. Tại thời điểm soạn chưa có31hash vì bytes còn writewindow; không bịa hash. ClaudePASS chỉ duyệt phương pháp mới, root chỉ dispatch07 SAU khi đã có31actualSHA/guardclean đượcghi ledger và mọi source/tests/configSTOPWRITE.07 đọc/hash71/49/pathset trước/sau chính31, không dùng28baselineđểbỏqua albedodelta. QA30 chỉ tạoảnh/log, không sourcewrite, cóthểsongsongreadonly07. Sourcechanged bấtngờ thìdừngkhôngrevert.
4. Tránh mất evidence nhưlầntrước: Node stdout JSONcompact tốiđa6000characters trướcemit, chứa exact54 count/qualifiedcount/firstfailurecounts/guardhashes; tốiđa3shortlist đủpose/look/margins/extents/rays/forbiddencounts. Nếu cóforbiddenreject, log cảpose+first3offendingmesh/status/blocker cho mọi suchreject ở report RAM, không xuất giantJSON hàngchụcngàn tokens. Dữliệuchi tiết cóthểgiữtrongfunctions.store RAM trướcdisplay, không tạo script/temp/cache/runtimefile. Toolmaxbudget rõ cho compactsummary. Không rerun54 chỉđểlấystdout nếuvẫntruncated; báo limitation. Script/reproduceractual+hash/lệnhExit vàguard vào report, không bịa phầnmất.
5. Chỉghi reportmới docs/reviews/ma-giau-lac/spatial-audit-cam02-cs6-c-east-candidates.md, không sửa reportcũ. Read-before-exclusivecreate/readbackhash/STOPWRITE. Không writer03/05dispatchtheoPREnày. Tốiđa3numericqualifiedposes hoặcNONE; không visual/Gate/fallback/state/replayculling/actor/gameplayproof. NếuNONE nữa dừng search vàrootđánhgiánguyênnhân/thayphươngán dướiPREriêng, khôngtiếptụcspamgrid.

RootghiPASS trướcdispatch, làmtiếptựđộngsauprecondition. Không ảnhClaude; root/QA tự mở gameplay khi cóimplementation đượcPREriêng sau này. Không triểnkhai C chỉvìnumericpassed.

## Phương pháp25b tham chiếu nguyên bản (grid225 khôngđược chạy lại;54vàbaseline31/reportmới ởtrên thay cho scope/đầu ra cũ)

# CAM02-CS6-C-PREP-01 — PRE25b v2 chỉ đo ứng viên C trong RAM

## Phạm vi và lý do

Chỉ07 đo ứng viên cậnC mới trong scene thật, không sửa runtime/test/camera/geometry/light/actor. Chỉghi report docs/reviews/ma-giau-lac/spatial-audit-cam02-cs6-c-candidates.md. Worktreeb306, mainSTOPWRITE. Sourcefreeze6 manifest28:71reference/49source,SHA0043f0dbd1dd5222b52b9a570459790a6749b86c2dffe1d4cf940f4d680c95cb, camera4a175ee568f550c96dbd40cb0ce673d395e2144b7e5c2b017aa543adb3bfd10d;Cgiữnguyêntừaudit12/sourcegốc. A/B implementation21 đãGREEN/parity36 nhưng chưavisualPASS; actualQA27đãkếtthúcExit0,root+QAđãmởC27cộtvẫnchelối; khôngbrowserđangchạy vàchưathayC.

Root/QA đã mởactualC19và27: đèndầu nhậnbiếtđược nhưngcộtđỡlanternchiếmdảigiữa/phải, lốimiếuchưađọcđược. Khôngchạy lạiaudit12/current60/gridAB675 hoặc322unit/48targeted/checks/07parity36đãxong. Đâylà phépđo mới cho vịtríC, không thayhiệntrạnghayclaimvisual.

CS6§8 đãduyệt: C đèndầu +méplối sangmiếu, khôngradar/newma/trẻ/đọchộvậtchứng/futuretext, giữposeplayer/torchstate. Chuẩn bị này khôngviếtcốttruyện mới/khôngđổiýnghĩa. Camera C sau này phảiPREimplementation riêng đúngnumbers vàactualphotos, chưacấp03write.

## Đối tượng đúngvai và vùngđo

Đèn: actual object level06-landing-oil-lantern-cage vàcáccon củađènhiệncó, dùng Box3world thật, khôngoriginđất/post. Lối: đúngLEVEL_LINKS name landing-bank-path-to-shrine, from06/to07, rect x[-18.2,-14],z[-21.4,-19.2]. Khôngthaybằnglốiđình/markerhưcấu.

Khóa3patchphysical cùngđường đó trướcđo: westx[-18.1,-17.1],centerx[-16.6,-15.6],eastx[-15.1,-14.1]; cả3 z[-21.0,-19.6]. Mỗipatch9gridpoints (3x3 đều) và4corners. Dùngverticalray tạiđúngXZ đểghi first actualvisiblegeometry surface vàworldY, từY3 xuốngY-1; nếu phầnđầutiên làwater/khôngphảisurfaceđất/đá/ledge thực hoặc caođộ khácvượtproxycontinuity dướiđâythìpatchkhôngđủqualified, báo rõmesh/điểm, KHÔNGnângpatch/nângxz/dờiworldđểqua. Nếu9điểmkhôngđủgroundsurface thật, giữpatchunqualifiedthayvìbiếnlogicrectanglethànhđườngđãnhìnthấy. Mọipoint/corner dựa surface thật; center đểaim lấy Box3world union(actualcage+9surfacepoints) center, không bịađộcaogiữa trời. Ghi rõmặtsân/topologyđãxácnhậnvàgiớihạnmeshvswalkability; khôngsuyraytựchứngminhpathfinder/Gate.

225fixedviewtốiđa=3patch×5cameraX[-17.1,-16.1,-15.1,-14.1,-13.1]×5cameraZ[-16,-15.5,-15,-14.5,-14]×3worldYtuyệtđối[1.55,1.70,1.85], KHÔNGcộnggroundY. Khôngrerun thêmgrid hoặc tựmởvùngsearch saukhithấykếtquả; nếu khôngcóqualified thìbáoblockerđúng, mởPREkhácchứkhônghạthreshold. Chỉfixedview from=to, khôngsweep/đườngcamera. Loạiposekhôngngoàisolid; eyeheight soactualgroundởcameraXZ trong1.4–1.9m, ghi bothworldYvàgroundrelative. Cáctọađộcamerađềuởcụmbếnđúngrole,khôngdờiđèn/cây/cột.

## Bộlọc số khóa trướckếtquả

CameraFOV68,near.035,far150; đúng2aspect1280x720 và1280x800. Tất8corners Box3cage và9actualsurfacepoints của đúngpatch hiện tại (bao gồm4corners) phảiabsNDCx≤.85, absNDCy≤.75, z∈[-1,1]. BiênY.75 giữ khoảng tránh11vhletterbox, không phảiUIpixelproof. Cageextent tối thiểu40pxrộng×60pxcao ởcảaspect; pathprojectedextent≥96pxrộng×24pxcao tính từmin/maxscreenXYcủa9actualsurfacepoints đúngpatch đó; KHÔNGdùngfullLEVEL_LINKSrect haypatchkhác. Đây chỉscreenfilter, khôngreadability/horror/visualPASS.

Spherecamera r=.07m khônggiao313colliderAABB hoặc toàn1492BoxGeometrykểcảtransparent(đếm lạiactualcurrentinventory đểkhôngassume sốnếunguồnkhác).4nearplane corners/aspect khôngnằmtrongbox/collider. DùngphépclosestpointlocalOBB/conservativeworldtransformnhưPRE19, ghi nonBoxGeometry limitations thayvìgọiallgeometrysafe.

Raycamera→cagecenter+8bboxcorners; center khôngbịopaque khácđènchắn, tối thiểu5/9mẫuclear/self; transparent ghi riêngkhôngtựtínhclear. Path9surfacepoints phải9/9nhìnđượctớichínhsurface đãchọn, khôngđụngopaque/transparentkháctrướcsurface(choepsilonpoint1e-5m), khôngđếmraytớidướiđấtxuyênnềnlàclear. Query includes actualtargetmeshes chophânbiệthitsurfaceSelf, registeredoccluders vàinventoryblockers; khôngregister/reparent/modifyworld.

Giữphòngao và toànmeshbài vịmiếu ngoài reveal: full literal inventory73meshes dưới đây khóa trướcgrid, khôngtựgiấu. Traverseverifytập40mesh dưới level05-back-room và33namedtablet thực khớp exactly; khácinventorythìdừngbáo, KHÔNGtựbỏ/ thêmđểđạtfilter. Mọiornamenttabletđượckiểmbảo thủvìkhôngcóglyphmeshrời, khônggọitoànornamentlàfuturetext. Cho9samples(center+8corners)/mesh, nếucósampletrongfrustum màkhôngbịopaquechặn thìcandidatekhôngqualified cho forbiddenfilter; trảnames/blockers rõ, khônggọi9samples làđảmbảomọipixel. Không dựngactor/AIhaysuyabsenceactortrongbareworldlàproofgameplay. Viewngoàifrustrum depth hợp lệphảikiểm, khôngchỉx/y.

## Output vàhandoff

Tốiđa3recommendedqualified fixedposes, positions/look/patchsurfacecoords/meshIDs/extents/NDC/sphere/nearplane/rays/forbiddenmasks, rejectcountsfirstfailure vàunknowns. Nếukhôngqualified thìNONE vớiblocker, khôngchọnshortlisttrànthresholdđểtựký. NativeTSstrip/vm loaderRAM đãcó, stdinNodekhôngcache/temp/dependency/network/Vite/browser; outputboundedsummary khôngrawJSONhàngchụcKBđểtooltruncate. Reproducer/scriptSHA/hashnguồn/lệnh/exit/guard trước–sau; runtime49/ref71khôngthêm/mất/đổi, mọisource/test/configgiữSTOPWRITE; QA27đãSTOPWRITE.

RootghiClaudePASS bản25b trướcdispatch07; tựlàmsauPASSkhôngxinuserconfirm. Sauđo07STOPWRITE, rootđãđọcảnh27, đọc thêmbáocáocandidateC, A P1đangdiagnose riêngPRE29; phépđoCreadonlyđộc lập, khôngchặnưu tiênAfix. Không03Cimplementation trướcPREriêng đúngpose/method; khôngclaimC/fallback/lowlight/state/replayculling/wholeCS6/Gate. KhôngảnhClaude, root/QA giữ quyền tựreviewảnhgameplay.


## Định nghĩa v2 khóa trước đo

EyeY là absolute worldY1.55/1.70/1.85; groundY lấy từ vertical ray cameraXZ Y3→−1 theo chính nguyên tắc actualsurface dưới đây. Eyeheight=worldY−groundY trong[1.4,1.9], không tựdờiy.

Mỗi patch9điểm là3x3gồmmin/mid/maxX vàmin/mid/maxZ,4corners làsubsetkhôngpointmới. Firsthit downward tớiactualvisiblemesh phải thuộc eligible literal names: village-ground; pond-earth-bank; level06-ben-ao-ground-pad; level06-east-bank-ledge; level06-ben-ao-ground-apron; level07-mieu-ground-pad; level07-mieu-ground-apron. Nếu firsthit khác(kểcảnước/đồtrangtrí) hoặc miss thìpatch/cameraXZkhôngqualified; không xuyên vật khác để chọn grounddưới. Mỗi hit dùng actualworldpointY. Overall maxY−minY≤.12m và12neighborpair (6horizontal+6vertical) |dy|≤.12m. Chỉ là continuityproxy bảo thủ, không fullwalkability/navmesh/colliderproof.

Path visibility: normalizedcamera→surfacepoint, queryregisteredoccluders+actualtargetgroundmeshes+actualvisibleinventory. Nếu firsttarget surfacehit cách selectedpoint≤1e-3m làself-valid; foreignopaque/transparent trước selectedpoint hơn1e-5m thìblocked. Targetmiss hoặc hitbelowground/thấphơnpoint tolerance làinvalid, khôngcountclear. Cage rays center+8corners báo actual firstself/foreign/clear/miss, yêu cầu center khôngforeignopaquevà≥5/9clear/self, transparentkhôngclear; finiteproxy khôngsilhouetteproof.

Forbidden full names (73):
- `level05-back-room-plank-bed`
- `level05-back-room-plank-bed-seam`
- `level05-back-room-plank-bed-seam-2`
- `level05-back-room-plank-bed-leg--2--1.68`
- `level05-back-room-plank-bed-leg--2--0.52`
- `level05-back-room-plank-bed-leg--0.6--1.68`
- `level05-back-room-plank-bed-leg--0.6--0.52`
- `level05-back-room-torn-mat`
- `level05-back-room-mat-roll`
- `level05-back-room-net-rail`
- `level05-back-room-torn-net-0`
- `level05-back-room-torn-net-1`
- `level05-back-room-torn-net-2`
- `level05-back-room-side-net`
- `level05-back-room-broken-chest`
- `level05-back-room-chest-lid`
- `level05-back-room-chest-band`
- `level05-back-room-chest-lock`
- `level05-back-room-chest-split`
- `level05-back-room-candle-dish`
- `level05-back-room-candle-stub`
- `level05-back-room-candle-flame`
- `level05-back-room-candle-core`
- `level05-back-room-candle-halo`
- `level05-back-room-broken-pot`
- `level05-back-room-pot-shard-0`
- `level05-back-room-pot-shard-1`
- `level05-back-room-bamboo-basket`
- `level05-back-room-bamboo-basket-rim`
- `level05-back-room-tipped-basket`
- `level05-back-room-cobweb-west`
- `level05-back-room-cobweb-rear`
- `level05-rear-doorway-cobweb`
- `level05-pond-house-letter`
- `level05-pond-house-letter-glyph-0`
- `level05-pond-house-letter-glyph-1`
- `level05-pond-house-letter-glyph-2`
- `level05-pond-house-letter-glyph-3`
- `level05-pond-house-letter-glyph-4`
- `level05-pond-house-letter-fold`
- `level07-mieu-shrine-tablet-left-foot`
- `level07-mieu-shrine-tablet-left-plinth`
- `level07-mieu-shrine-tablet-left-body`
- `level07-mieu-shrine-tablet-left-body-back`
- `level07-mieu-shrine-tablet-left-gold-rail--1`
- `level07-mieu-shrine-tablet-left-gold-rail-1`
- `level07-mieu-shrine-tablet-left-gold-top`
- `level07-mieu-shrine-tablet-left-gold-foot`
- `level07-mieu-shrine-tablet-left-crown`
- `level07-mieu-shrine-tablet-left-shoulder--1`
- `level07-mieu-shrine-tablet-left-shoulder-1`
- `level07-mieu-shrine-tablet-middle-foot`
- `level07-mieu-shrine-tablet-middle-plinth`
- `level07-mieu-shrine-tablet-middle-body`
- `level07-mieu-shrine-tablet-middle-body-back`
- `level07-mieu-shrine-tablet-middle-gold-rail--1`
- `level07-mieu-shrine-tablet-middle-gold-rail-1`
- `level07-mieu-shrine-tablet-middle-gold-top`
- `level07-mieu-shrine-tablet-middle-gold-foot`
- `level07-mieu-shrine-tablet-middle-crown`
- `level07-mieu-shrine-tablet-middle-shoulder--1`
- `level07-mieu-shrine-tablet-middle-shoulder-1`
- `level07-mieu-shrine-tablet-right-foot`
- `level07-mieu-shrine-tablet-right-plinth`
- `level07-mieu-shrine-tablet-right-body`
- `level07-mieu-shrine-tablet-right-body-back`
- `level07-mieu-shrine-tablet-right-gold-rail--1`
- `level07-mieu-shrine-tablet-right-gold-rail-1`
- `level07-mieu-shrine-tablet-right-gold-top`
- `level07-mieu-shrine-tablet-right-gold-foot`
- `level07-mieu-shrine-tablet-right-crown`
- `level07-mieu-shrine-tablet-right-shoulder--1`
- `level07-mieu-shrine-tablet-right-shoulder-1`

Không có numeric candidate hoặc runtime implementation trongproposal. Kết quảNONE làhợplệ, khôngmởgrid/hạthreshold/tựchọnpose. Sourceguard trước/sau71/49 và pathset, chỉreportlease07. KhôngảnhClaude.
