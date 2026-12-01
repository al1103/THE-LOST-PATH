# CAM02-POND-DOOR-PREFLIGHT — PRE38, chỉ đo đầu vào hình học

## Phần chính xác

Agent07 đọc hình học thật trong RAM một lần để cung cấp kích thước ba khe cửa level05 và chứng cứ đường graph hiện tại. Không tạo DoorRuntime mới, không sửa scene/source/state/graph, không chọn camera C. Chỉ tạo báo cáo mới `docs/reviews/ma-giau-lac/spatial-audit-cam02-pond-door-preflight.md`; không ghi bất kỳ tệp khác. Đây là thu thập đầu vào cho PRE implementation riêng, không nghiệm thu cửa/AI/physics.

Worktree: `C:/Users/phamt/.codex/worktrees/b306/game`; main Documents/game STOPWRITE. Mọi source/tests/config đang đóng. Baseline exactpath:
`docs/coordination/narrative-campaign/mgl-cam-02/34-freeze8-before-manifest.json`
SHA256 của chính manifest (64hex):
```text
b0321c35588251341e88e68701462f48eb8729940f0c7fd969fc23c17da52572
```
`files` trong JSON là71records{path,sha256,bytes,mtimeUtc}:49source(47TS+2nonTS),10e2e,12root. Quét lại mọi actualfile source/e2e vàroot index.html/package*.json/*.config.ts/tsconfig*.json; pathset/hash trước/sau exactly khớp manifest. Hash manifest/proposal cũng giữ; unexpecteddrift thì dừng báo,khôngrevert. QA33 xong/05STOPWRITE,02audit37b và03/07 cũ FINALSTOPWRITE. 01/09 chỉ đang đọc/soạn outlineCS6 bằngtext,khôngsourcewrite.

Đầu vào sự cố: audit37-state-audit-result.md SHA45d5381d02925dddbf02fd710084ec8426f3f65e3d9a8419184b29fa8cefd83d ghi hai pondIDs cóstate/graphnhưngchưaruntime/target; inneredgekhôngquakhefrontnodeởsaufrontplane. Cóba khungfront/inner/rear, hai IDs hiệnhữu chofront/inner; rear chưachốtcontract, chỉđofacts, khôngđặttênIDmớihaytáidùngroomID. C35 NONE/dừngnhánh; không đo C thêm hoặc hạ tiêu chí.

## World và đối tượng đo

Dùng localinstalledThree + native stripTypeScriptTypes/vm loader qua stdin Node, nạp createWorld và POND_HIDING_GRAPH trong RAM. Không browser/GPU/network/install/temp/cache/scriptfile. Build world một lần, scene.updateMatrixWorld(true); world.dispose() trong finally, giữdisposedflag. Chỉreadmatrix/geometry/raycast; không reparent/hide/register/addCollider/createDoor/actor/AI hoặc gọi worldupdate để sửastate/culling. Nguồnfreeze8 phải khôngthêm/mất/đổi.

Verify unique/nonempty `level05-pond-house`, đúngparentlevel05. Mỗi prefix front/inner/rear `level05-house-<prefix>-doorway` có đúngjamb--1,jamb-1,lintel,sill. Đây là12mesh BoxGeometry; đối chiếu đúngsourcelevel05:168–200. Đọc actual localgeometrycorners/matrixWorld vàworldBox3, không thaynhững hằngsốnominal thành kếtquảđo. Kèm 6adjacentwall meshes: level05-house-wall-front-west/east, level05-house-partition-west/east, level05-house-wall-rear-west/east. Đọc floor-slab/porch-deck/porch-step-stone. Đếm lại inventoryactual, khôngassume1493Box/313collider cũ. Nếu missing/duplicate/type/transform khôngđủ thìbáoINVALID phầnphụthuộc, khôngfallbackname.

Cho mỗikhe: xuất world/local coords8corners/Box3 của4pieces và2walls, rotation/basis/scale; report khoảngclearX bảo thủ [max(leftjamb.maxX,leftwall.maxX),min(rightjamb.minX,rightwall.minX)], baseY=sill.maxY,headY=lintel.minY,midZ=mean(jambcenterZ). Đây là common axis-aligned slab-clearance proxy từ boundingboxes thật, không fullbooleanopening hay manufacturing guarantee. Ghi nếu wall/jambtilt làm boundquábảothủ. Nếu nhà khôngidentityorientation/unit-scale trong1e-9 thì khôngsuy DoorSpec bằngtrụcthếgiới, chỉtrảactualfacts/UNSUPPORTED. Nếuinterval/height≤0 báoINVALID,khôngnới.

Chỉ tính INPUT đềxuất từproxychomỗikhe: centerX=(minX+maxX)/2,baseY=sill.maxY+.01,width=clearWidth−.02,height=(headY−sill.maxY)−.02,thickness=.07,z=midZ. Chuyểnpositionvềparenthouse bằngmatrixinverse thật. Mọi clearance tínhmét, khôngroundtrước khi tính. Không instantiate leaf hoặc chọn hinge/swing hoặc tuyênbốfit0/18/90; các bước đó phải PRE/worldimplementation và nativegeometryaudit riêng. Rear chỉlabelrear,khônggánDoorId. Khôngthayframe/wall/furnituređểlấywidthđẹp.

## Graph và floor facts bounded

Đọc actual POND_HIDING_GRAPH: verify5nodes/8directededges, dedupe5undirectedsegments; nếu khác báoinventorydrift và dừng phầngraph, khôngtựbỏedge. Ghi toànnodepositions/edgeIDs/doorId/declareddistance vàactualEuclideandistance. Không dựngghostactor; chỉpoint-rayproxy, khôngcapsule/fairnessPASS.

Đúng15raycasts=5undirectedsegments×3offsetheight[.25,.9,1.6]m trên Ydeclared của endpoints, finiteorigin/endpoint, castsegmentexactlength. Query actualvisiblemeshes+registeredoccluders, materialside/transparent đúnghiệncó, broadphaseBox3allowed. Ghi firsthitstatus/object/distance và tất wall/partition/frame hitnames/distance trướcendpoint (loạichỉhít sauendpoint,tolerance1e-5m). Firsttransparent ghi rõ, không gọiclear. Chỉ ghi rayintersections proxy; không coi nohit là chứngminhsweptbodykhôngxuyêntường.

Đúng8downwardrayqueries từabsoluteY1.0→−1, khôngY3 vì mái cóthể che mụcđích đo nền:5currentnodeXZ +3canonicalXZ derives từkhefront/inner ởtrên. Canonicalpoints chỉinputs để02thiếtkế sau: porchXZ=[front.centerX,front.midZ+.6];mainXZ=midpoint(front.centerXZ,inner.centerXZ);innerXZ=[inner.centerX,inner.midZ−.6]. Chỉdùng nếuhouseworldaxesidentity nhưtrên,khôngtốiưu/tìmthêmpoint nếu firsthitfurniture. Report actualfirstvisiblemesh/worldhitY/normal/distance/transparent vàsourceeligiblegroundrole nếu có; khôngbỏfirsthit đểchọnfloorbeneath. Không chấpnhận cácpointlànewgraphnodes,tựgánYhoặcqualified;thấtbạivẫn làdata. KhôngraytớiC/path/forbidden từPRE35.

## Bằng chứng và giới hạn

Tấtcảsốunrounded vàfinite, reportmét/radian/sourceIDs rõ; đặttên12pieces đểkhôngnhầmlintelminkhácwallheader. RawJSONbounded≤18000chars trướcemit; nếu cần chia finitechunks trongcùngmeasurement/toolresult vàgiữfullRAM trướcdisplay,khôngtruncate/rerunđểlấylog. Lưu command/Exit,Node/Three,reproduceractual+SHA,sourceguardsbeforeafter/time/hash/pathsets,actualinventory vàdisposedflag trongreport. Reportexclusivecreate/readback/hash rồi07STOPWRITE;mọireportcũ/source/maingiữ.

Output chỉ rawgeometry/clearanceinputs/intersections/unknowns, khôngqualifiedcamera/graph/door/Gate/P0runtimeclaim; khôngđo lại325tests/48/36/225/54/1Cangular/QA33. RootghiClaudePASS củađúngproposalSHA trướcgiao07 vàfreshguard. Mọi nhậnđịnhkhôngcósource/measurement thìNOTPROVEN; khôngtựsửaAPI/narration/spec/world. SauPASSguardclean thìtựlàm khônghỏiconfirmchung.
