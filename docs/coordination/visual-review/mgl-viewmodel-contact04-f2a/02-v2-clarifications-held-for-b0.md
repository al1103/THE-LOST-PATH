# CONTACT04-F2-A V2 — Sáu điểm sửa sau PRE BLOCKED

04 · 03/12/2026 · **OUTLINE/ADDENDUM ONLY. Không harness,CPU,importfactory,source,tests hoặc browser.**

Bản này ưu tiên nếu khác cách diễn đạt củaF2V1 SHA0221b87f68bfb713ea856544655e28a4b2a1603031c9c14d5f400686f11c4f52. V1 vàreviewBLOCKED SHAccf8c7c6e21bcf2a884be5d7289f2ba5152f141bbf9bc3b49715e4d784aa438d giữ nguyên. Không tự đổiBLOCKED thànhPASS.

**Quyết định hiện tại:** cuffhollow là sửa semantics đáng nghiên cứu,nhưng PartA chưa đủ đểpromote/source vì thiếu liên tục ởproximal.460 vàthiếu upperarm/bodyattachment. Đề xuất thứ tự **B0 authored-continuity design trước**,rồi Root quyết định PRE riêng phầnprototypeA theoV2. Chưa xinCPUprototype khicontinuity này chưa đượcchốt;không épPROMOTABLE bằng cáchcắt/lùi/đónglỗ đểche mesh thiếu. Nếu Root duyệt nghiên cứu hình họcA riêng trướcB0,kết quả vẫn bắt buộcPROXIMAL_UNPROVEN/PRODUCTION_BLOCKED,không vượt cổng đó.

## 1. Đầu proximal.460 — continuity thật,không suy từ bị che

Primarysource hiện tại:skinloft kếtthúc/cap ởc9=(.223,−.247,.430);cuff kếtthúc ở(.242,−.270,.460),outerradii(.060,.052). Không có explicitupper-arm/torso receiver mesh trongrig. Chênh.030m theo riglocalZ là **khoảng thiếu nguồn tiếp nối**,không được đổi tên thành đo khoảng hởworld hoặc tựcho rằngloop sẽngoàifrustum.

Prototype/design phải có `proximalContinuityGate` với bảngsemantic bắtbuộc:

- `receiverMeshId`,receiverouter/innerloopIDs vàactualrenderedreceivergeometry;loop phải nối đúng12outer+12inner cuff vertices tạiz=.460. Ánh xạedgeID 1–1,ngượcchiều,khôngunpairededge hoặcpositive-volumeđè nhau. Maxpositionmismatch≤epsPosở§3;gầnbiên/khôngrõ→UNPROVEN. Chỉmask/occlusion/camera crop không được tính làreceiver.
- Skincontinuation từactualskinboundaryc9 ở.430 phải làmeshthật nối vàoactualupperarm/skinreceiver,không kéo dàicloth rỗng quanh mộtkhúc tay đãkếtthúc. Không gọic9 làelbow/shoulder khi nguồn chưa định nghĩa.
- Ghi chaintransform/bone/material/visibility của receiver vàlogicdispose. Không cóid/loop/mesh nguồn→`PROXIMAL_LOOP_UNMATCHED` và`SKIN_CONTINUATION_ABSENT`,**chặn production**. CurrentSource hiện thuộc nhánh này,đã biết qua đọc mã,chưa chạy kiểm tra mô hình.

Chỉringclosed/manifold của riêngvỏvải không chứng minh nó nối vàocơthể. Giữcapđặc cũ ở.460 cóthể tránh một lỗ mới nhưng **không chứng minhattachment**;đóngmộtcap mới đểcóPASS cũng không chấp nhận. V2 không lén mở thêm torso/fullpose.

### B0 authoredgeometry tiếp theo — task cụ thể,chưa implementation-ready

04 phải nộp mộtbản thiết kế riêng có: (a)actual`right-upper-sleeve`distalouter/innerloops trùng cuffprox.460;(b)skinbridge bắt đầu từ đúngc9loop.430 vàendcapremoval chỉ khi cóunionmeshliền thật;(c)namedupperarm/bodyroot vàrestjointframes/body-yaw-only,parentchain/dispose;(d)exactcoordinates/radii/bone-length/jointlimits của phần mới trước bất cứprototype nào.

Mộtreceiver skinring ứng viên **có thể định nghĩa từnguồn thay vìgiả định nhântrắc**:a=normalize(c9−c4);c_receiver=c9+((.460−c9.z)/a.z)·a,radii lấy(.051,.043)củac9. Đây chỉ vị trí mặt cắt tiếp nối đếnplane.460 đểtácgiảdựngmesh,không tựthànhupperarm/elbow/bodyanchor hoặc chứng minhreached/bodyclearance. Vị trí bodyroot và upperarmmesh chưa tồn tại nên chưa ghi sốbịa đểchốt. B0 phải tự author cácgeometry cònthiếu,rồi exactPRE với07/Root;không cần hỏiuser routineconfirmation.

B0 không được chỉdời điểm kếtthúc sangsaunear đểgiấu hoặc shrinkgeometry. Toàn bộgeometry mới phải thamgia world/selfcollision vàall9fixture khi sau này cóposeplan. Những phần đó làscopeB mới cần PRE riêng,không làđiềukiệnđãđạt củaA.

## 2. Reuse vàpredicate mới — đính chính giả định của reviewer

ĐãđọcprimaryF1 evaluatorSHA2d595318d024cbbe67b7ca028f2adc9b4a7b51a1d6f1bb3a2518f459d70ec3dd. **F1 không cómanifold/point-in-solid/tetra-containment engine.** `shapeCheck` kiểmstrain/edge lengths vàgiữindices,khôngedge-incidence=2 hoặcoriented-solidvolume. `triangleSurface`/`surfaceDiagnostic` chỉsurfacepairdiagnostic. Vì vậy nhậnxét “reuse hạ tầngF1” không làfact;không ghi làđã có rồi.

Chỉreuse/vector-math/hash/metadata/readcurrentgeometry/parentchain vàexactjointmap đãPRE nhưcode thuần;không chạy lại evaluatorF1. Cácassert hardcount4386/74/180 củaF1 không được bê sang đểgiả newtopology đúng. Oldsource factory vẫn4386;prototypehollowcuff dựkiến4456 riêng,newmesh144vertices/288trianglesphải ghi đúngversion.

**Tám thuật toán mới dựkiến,CHƯA viết:**

|Tên|Phạm vi cố định|
|---|---|
|`buildKnownLoftPartitions`|Chỉ6rings×12sidescuff và10rings×12sidespalm;buildhollowshell+known-cellpartition,khôngnhậparbitrarymesh|
|`orient3d6`|Double scalar triple product,6×signedtetvolume|
|`indexedBoundaryLedger`|Edge-IDincidence/orientation vàsignedboundaryvolume;khôngfuzzyweld|
|`partitionBoundaryMatch`|Cancelinternalorientedtetfaces,sođúng renderedtriangleIDs/diagonals vàorientation|
|`classifyPointTet`|4normalizedface-plane signs cho1positivevolumeTet;khôngray/windinggenericmesh|
|`classifyTetPairSAT`|Tetraface+edge-crossaxes,disjoint/materialoverlap/boundary;≤44axes/pair|
|`auditKnownPartitions`|Chỉkiểm những fixedcells/pairs của2lofts,controls/3states vàsurfaceIDs đãchỉđịnh|
|`proximalContinuityGate`|Bảngreceiver/loop/skincontinuation ở§1;thiếu dữliệu→UNPROVEN,chặnproduction|

Đây làđềxuất **code mới**,không actualfunction/LOCđãtồn tại. Scopebudgetreview dựkiến≤8namedalgorithms,≤300nonblanklogical lines choalgorithms(excludingreusedI/O/deform);nếu đểđúng cần thêmgenericmesh/engine/geometrytype thìSTOP/rescopePRE,không néncode đểnéđếm.

Partitionkhóa:annularwedgehexahedronv0=O_i,v1=O_(i+1),v2=I_(i+1),v3=I_i,v4=O'_i,v5=O'_(i+1),v6=I'_(i+1),v7=I'_i. Tets6 theoIDs `[1,0,3,7],[1,3,2,7],[1,2,6,7],[1,6,5,7],[1,5,4,7],[1,4,0,7]`;đúngouterdiagonalv1–v4 nhưoldloft. Cloth≤5×12×6=360tetra. Palmtriangularprismv0=lowercenter,v1/v2=lowerouterpair,v3=uppercenter,v4/v5=upperouterpair:tets `[0,1,2,3],[1,2,3,4],[2,3,4,5]`,≤9×12×3=324tetra. Capcenters đầu/cuối dùngactualmeshvertices,interiorcenterschỉanalysisIDs.

Neutral chọnorientation cho từngtet **một lần**,lưufixedwinding;posedstate đảo sign thìREJECT,khôngswapverticesmỗi stateđểgiấu inversion. Boundarytraceskhôngđúngrenderedfaces hoặcpartitionoverlap→BLOCKED;khôngretriangulate mặt ngoài/đổilocaps đểcứu. No genericconcavedecomposition/point-in-meshengine.

Maxpair inventory/state:clothC(360,2)=64620,skinC(324,2)=52326,cross360×324=116640,tổng233586;3states≤700758pairslots. ConservativeAABB chỉbroadphase,khôngbỏSAT vớicandidate;ghi tested/rejected/NOT-RUN counts. Không dùngconvexhull lấpVOIDđểđọcmaterialcloth.

## 3. Epsilon vàphân loại cố định — không được dùng như allowedpenetration

Đơn vịmét,m³;khóa trướcprototype,numericboundary chưa rõ làINSUFFICIENT:

- `epsPos=epsPlane=1e−7m`;sourceFloat32positions đượcđọc đúng,khôngsnap/quantize. Loopwelding dùng **exactsemanticIDmap**,không dùngepsđểhàn nhầmvertex.
- `epsDet6=1e−12m³` cho`orient3d6`. Neutral|det6|≤epsDet6→degenerate/INSUFFICIENT;poseddet6≤epsDet6→REJECThoặcINSUFFICIENTtheosign,khôngpositive bằngđổiwinding.
- Edges đượcunit-normalize trướcedgecross;`epsAxis=1e−12`dimensionless. Zeroaxisđúngparallel cóthểdedupe;nonzeroaxis quá nhỏ/khôngchuẩn hóa tin cậy→AMBIGUOUS,khôngim lặnggắnDISJOINT.
- `classifyPointTet`:normalizedsigneddistance của4faces,mỗi face hướnginterior. All>epsPlane→INSIDE;ít nhất1<−epsPlane→OUTSIDE;còn lại→BOUNDARY_AMBIGUOUS.
- SATunitaxisgapg=max(Bmin−Amax,Amin−Bmax). Có1g>epsPlane→DISJOINT. Mọi candidateaxis cóg<−epsPlane→POSITIVE_MATERIAL_OVERLAP/REJECT. Maxg trong[−epsPlane,+epsPlane]→BOUNDARY_AMBIGUOUS. Chỉknownadjacenttet vớiexactsharedfaceIDs,oppositeneutral/posedinteriorhalfspaces đúng đượcnhậnEXPECTED_SHARED_BOUNDARY;duplicatecell/unknownpairkhông đượcmiễntrừ. Unknownaxis/predicate nonfinite→INSUFFICIENT.

Khoảngeps không phải “cho phép xuyên0.1µm”:mọi kếtquả trongband khôngPASS. Cácbody/lens2mm/20mm,F1strain.80..1.25,headnear.035/affecteddepth.036 vàall9criteria khôngđổi.

**Sáucontrolrecords cố định (≤7queries),khôngsource/scene mới:** C1voidpoint tại midpointcenterlinerings2–3 phảiOUTSIDEclothmaterial;C2certifiedbarycenterpositiveclothTet phảiINSIDE;C3tinyTet(radius.001m)đặttrongVOIDphảiDISJOINTcloth;C4tinyTetđặt hoàn toàntrong1clothTetphảiOVERLAP/REJECTdùkhôngsurfacecross;C5duplicatecell IDs khácphảiREJECTpositiveoverlap;C6pointtrênactualmaterialboundaryface vàmộtpointdịch+.5epsPlane theo normal,khôngadjacencyID,đềuAMBIGUOUS/khôngPASS. C4radius=minfaceDistance(barycenter)/8;≤10epsPos→controlINSUFFICIENT,khôngđổi expected. Positive/degenerate/expectedneighborchecks củaactualpartition vẫn làconstructionaudit,khôngcontrolfixture bổsung hoặc3jointstates mới.

## 4. k_i — gọi đúng lànonuniformradialoffset

Giữδ=.0015m và`k_i=min(1−δ/rx_i,1−δ/ry_i)`. Đây là **coinnerellipse theo tỉ lệ chung,xấp xỉoffsetkhôngđều**:hai axisgapsrx_i(1−k_i),ry_i(1−k_i)đều≥δ,cóít nhất1bằngδ. Không phải constantnormalthickness1.5mm trên toàn mặt. Không tựnội suyđộdàychuẩn đểđánhPASSstrain hoặcsolidclearance. Tất cảactualnewtriangles/innerwalls/annularrims vẫn phảiqua shape/materialchecks;không đổiδ/outerradii nếucontrolfail. Outer72positions/material/seam khôngco/phồng.

## 5. Budget15wall/5CPU — gồmstartup,khôngbrowser

Không cóbrowser ởA. Nếu sauPRE+RootGO đượcchạy riêng:wrapperđo từ**trướcspawnNode**,wholewall15s bao gồmguard/import/typeerase/modelbuild/6controls/3states/dispose/finalguard/write. CPUđếmNodeprocess từkhởiđộng(khôngtrừbaseline saubootstrap) cộnglauncherCPU;nativeworkers trongprocess cũngđếm. Wrapperabsolute15stimeout vàCPU/deadlinecheck từngstage/mỗi≤256pair;vượtcap giữBUDGET/NOT-RUN,khôngtăngbudget hoặcchạy lạiđểđủbảng.

|Stage|Wallcap|CPUallocation|Nội dung|
|---|---:|---:|---|
|S0|3s|.75s|Startup/fullsourceguard/import,continuityinventory,1neutralassembly|
|S1|3s|.75s|Topology/partitionbaseline+6controlrecords|
|S2|7s|3s|Đúng3uniquejointstates,≤700758pairslots;max1sCPU/state|
|S3|2s|.5s|Dispose/finalguard/artifactflush|

Tổng15s/5s,không thêmwindow ngoàiS0–S3. NeutralassemblyS0 không đánhgiálạijointstate;neutral thuộc1trong3statesS2. Không camkếtđủmọistate nếuoverhead/correctnessaudit vượtbudget. Source/continuityfault vàknownproductionblock vẫn ghi đúng,khôngcoiExit0làpromotable. Hiện **chưa cóCPU-GOhoặcharnessV2**.

## 6. Clearanceconsumer thực tế và giới hạn chứng minh hull

Primary`flashlight/index.ts:284–304`:constructortraverse **mọimeshvertex**,chỉbỏbeam,chuyểnobject→group,dựngConvexHull mộtlần,lấyhullVertices rồi cache`clearances`. `contactPose:369–381` dùngcacheđó với currentgroupmatrix/rays;**khôngrebuildhull khi buffergeometry đổi**. Không đúng nếu nóiconsumerchỉdùngouterpoints hoặc luônfreshhull. Currentruntime chưaarticulatebuffers;futureBdeform màkhôngrebuild/refit cache sẽlàlỗi khác.

F1`aggregate` đọcfull`state.posed` từngstate;`metrics` lấymintrênfullposedworldpoints. Chúng **không dùng cache runtime** vàkhông làmanifold/solidengine. Proofinnerpoint=C+k(O−C)∈conv(oldouterring) chỉgiữ **hình convexhull** khiC làconvexcombinationoldoutervertices,k∈[0,1],outerkhôngđổi vàouter/innercùngper-ringaffinemap. Bỏoldcapcenters ởtronghull khôngđổishape. NếufutureBskinmap khôngchungframe/parameter hoặcinnerverts khácphépbiếnđổi,proofkhôngcarry.

Vìruntimechỉray-samplescachedhullvertices,geometrichullinvariance không tựchứngminhbitexactraybehavior/numericQuickHullvertexselection. Prototype chỉđượcreportshapeproof+actualconstructionhash,**khôngclaimruntimeequivalence**. Nếu sau nàyáp source,helperphảidựngnewshelltrongconstructor **trước**hullcachebuild. Khôngreplacecuffgeometry saucreateFlashlight rồi giảvờcacheđãupdate. Sourcepatch/movingcontact/all9/nativegameplayimages vẫn cầnPRE/QA riêng;unsafeBASEbranchvẫnchưađượcsửa.

**Kết luậnV2:** đãbổsungcụthể6điểmBLOCKED,khôngnhậnprototype/sourcePASSthayClaude. PartAproductionvẫnBLOCKED ởproximalcontinuity/upperarm/bodyattachment. ƯutiênnộpB0authoredgeometry/frame/loopmanifest cụthểtrước;khôngđẩyhollowholevàogameđểclaimP1đãxong.04FORMALSTOPWRITE/STOPRUN—chỉaddendum/tmp,khôngcode/execution. Root gửiđúngV1+priorityV2 trước bất cứprototypeGO nào.
