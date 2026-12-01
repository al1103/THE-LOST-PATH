# CAM02-CS6-C-PREP-01 — PRE25 chỉ đo ứng viên C trong RAM

## Phạm vi và lý do

Chỉ07 đo ứng viên cậnC mới trong scene thật, không sửa runtime/test/camera/geometry/light/actor. Chỉghi report docs/reviews/ma-giau-lac/spatial-audit-cam02-cs6-c-candidates.md. Worktreeb306, mainSTOPWRITE. Sourcefreeze5 manifest24:71reference/49source, camera4a175ee568f550c96dbd40cb0ce673d395e2144b7e5c2b017aa543adb3bfd10d;Cgiữnguyêntừaudit12/sourcegốc. A/B implementation21 đãGREEN/parity36 nhưng chưavisualPASS; actualQA23đangchạysongsong trênfrozenruntime, chưathayC.

Root/QA đã mởactualC19: đèndầu nhậnbiếtđược nhưngcộtđỡlanternchiếmdảigiữa/phải, lốimiếuchưađọcđược. Khôngchạy lạiaudit12/current60/gridAB675 hoặc318unit/48targeted/checks/07parity36đãxong. Đâylà phépđo mới cho vịtríC, không thayhiệntrạnghayclaimvisual.

CS6§8 đãduyệt: C đèndầu +méplối sangmiếu, khôngradar/newma/trẻ/đọchộvậtchứng/futuretext, giữposeplayer/torchstate. Chuẩn bị này khôngviếtcốttruyện mới/khôngđổiýnghĩa. Camera C sau này phảiPREimplementation riêng đúngnumbers vàactualphotos, chưacấp03write.

## Đối tượng đúngvai và vùngđo

Đèn: actual object level06-landing-oil-lantern-cage vàcáccon củađènhiệncó, dùng Box3world thật, khôngoriginđất/post. Lối: đúngLEVEL_LINKS name landing-bank-path-to-shrine, from06/to07, rect x[-18.2,-14],z[-21.4,-19.2]. Khôngthaybằnglốiđình/markerhưcấu.

Khóa3patchphysical cùngđường đó trướcđo: westx[-18.1,-17.1],centerx[-16.6,-15.6],eastx[-15.1,-14.1]; cả3 z[-21.0,-19.6]. Mỗipatch9gridpoints (3x3 đều) và4corners. Dùngverticalray tạiđúngXZ đểghi first actualvisiblegeometry surface vàworldY, từY3 xuốngY-1; nếu phầnđầutiên làwater/khôngphảisurfaceđất/đá/ledge thực hoặc caođộ khácgâycảnkhôngđithìpatchkhôngđủqualified, báo rõmesh/điểm, KHÔNGnângpatch/nângxz/dờiworldđểqua. Nếu9điểmkhôngđủgroundsurface thật, giữpatchunqualifiedthayvìbiếnlogicrectanglethànhđườngđãnhìnthấy. Mọipoint/corner dựa surface thật; center đểaim lấy Box3world union(actualcage+9surfacepoints) center, không bịađộcaogiữa trời. Ghi rõmặtsân/topologyđãxácnhậnvàgiớihạnmeshvswalkability; khôngsuyraytựchứngminhpathfinder/Gate.

225fixedviewtốiđa=3patch×5cameraX[-17.1,-16.1,-15.1,-14.1,-13.1]×5cameraZ[-16,-15.5,-15,-14.5,-14]×3eyeY[1.55,1.70,1.85]. Khôngrerun thêmgrid hoặc tựmởvùngsearch saukhithấykếtquả; nếu khôngcóqualified thìbáoblockerđúng, mởPREkhácchứkhônghạthreshold. Chỉfixedview from=to, khôngsweep/đườngcamera. Loạiposekhôngngoàisolid; eyeheight soactualgroundởcameraXZ trong1.4–1.9m, ghi bothworldYvàgroundrelative. Cáctọađộcamerađềuởcụmbếnđúngrole,khôngdờiđèn/cây/cột.

## Bộlọc số khóa trướckếtquả

CameraFOV68,near.035,far150; đúng2aspect1280x720 và1280x800. Tất8corners Box3cage và4corners pathpatch phảiabsNDCxy≤.85, z∈[-1,1]. Cageextent tối thiểu40pxrộng×60pxcao ởcảaspect; pathprojectedextent≥96pxrộng×24pxcao. Đây chỉscreenfilter, khôngreadability/horror/visualPASS.

Spherecamera r=.07m khônggiao313colliderAABB hoặc toàn1492BoxGeometrykểcảtransparent(đếm lạiactualcurrentinventory đểkhôngassume sốnếunguồnkhác).4nearplane corners/aspect khôngnằmtrongbox/collider. DùngphépclosestpointlocalOBB/conservativeworldtransformnhưPRE19, ghi nonBoxGeometry limitations thayvìgọiallgeometrysafe.

Raycamera→cagecenter+8bboxcorners; center khôngbịopaque khácđènchắn, tối thiểu5/9mẫuclear/self; transparent ghi riêngkhôngtựtínhclear. Path9surfacepoints phải9/9nhìnđượctớichínhsurface đãchọn, khôngđụngopaque/transparentkháctrướcsurface(choepsilonpoint1e-5m), khôngđếmraytớidướiđấtxuyênnềnlàclear. Query includes actualtargetmeshes chophânbiệthitsurfaceSelf, registeredoccluders vàinventoryblockers; khôngregister/reparent/modifyworld.

Giữphòngaovàtablet/futuretextngoàireveal: inventorynamedactualback-room05 +level07tablet/name/glyph/altar-namemesh liênquan03/07xácđịnhtừsource, khôngtựgiấu. Cho9samples(center+8corners)/mesh, nếucósampletrongfrustum màkhôngbịopaquechặn thìcandidatekhôngqualified cho forbiddenfilter; trảnames/blockers rõ, khônggọi9samples làđảmbảomọipixel. Không dựngactor/AIhaysuyabsenceactortrongbareworldlàproofgameplay. Viewngoàifrustrum depth hợp lệphảikiểm, khôngchỉx/y.

## Output vàhandoff

Tốiđa3recommendedqualified fixedposes, positions/look/patchsurfacecoords/meshIDs/extents/NDC/sphere/nearplane/rays/forbiddenmasks, rejectcountsfirstfailure vàunknowns. Nếukhôngqualified thìNONE vớiblocker, khôngchọnshortlisttrànthresholdđểtựký. NativeTSstrip/vm loaderRAM đãcó, stdinNodekhôngcache/temp/dependency/network/Vite/browser; outputboundedsummary khôngrawJSONhàngchụcKBđểtooltruncate. Reproducer/scriptSHA/hashnguồn/lệnh/exit/guard trước–sau; runtime49/ref71khôngthêm/mất/đổi, QA23chỉtạoreport/ảnh/logđượclease05khôngsourcewrite.

RootghiClaudePASS trướcdispatch07; tựlàmsauPASSkhôngxinuserconfirm. Sauđo07STOPWRITE, rootđọcảnhABC mớicủaQA23 vàcandidateC, ưu tiênsửaABnếuvẫnFAIL. Không03Cimplementation trướcPREriêng đúngpose/method; khôngclaimC/fallback/lowlight/state/replayculling/wholeCS6/Gate. KhôngảnhClaude, root/QA giữ quyền tựreviewảnhgameplay.
