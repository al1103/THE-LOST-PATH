# CONTACT04-F2-A — Sửa mô hình ống tay có độ dày thật, không đánh tráo P1

04 · 03/12/2026 · **PROPOSAL ONLY — chỉ phầnA sẵn sàng PRE phương pháp prototype.** Chưa code,CPU,tests,browser,ảnh hoặc sourcewrite. F1 đãformalSTOP;không chạy lại states/regions/endpointchecks đã hoàn tất. Nguồn duy nhất worktree cách ly.

## 1. Phát hiện đã kiểm từ nguồn và rawF1

F1 resultSHA5c944c0d77acfa02075f1e3eccf6e25a7d9645c9b852d7cefa6fc5b17f5fcefe:4selectedwitness qua independentmetrics,0new surfacecrossingpairs,88rest-crossingpairs,trong đó36 đổi quan hệ tương đối. **Không có bằng chứng36xuyên mới.** Mỗiwitness chỉlưu32examples đầu;32/32 đều `right-palm-forearm` với`right-sleeve-cuff`,restCrossing=true,relativePairRigidInvariant=false. Bốn changedpairs còn lại chưa cóID trongexamplecap;không tự gán chúng vào cùng nhóm hoặc chạy lại F1 để lấp danh sách.

Source`flashlight/index.ts:89–97` dùng `loft(sixSections)` cho cuff. `geometry.ts:11` mặc địnhcaps=true và29–39 tạo **đĩa đặc kín đầu/cuốiống**,không phải thànhvải có lỗ. Cuff có74vertices:72outerringvertices+2capcenters;144triangles:120outer+12disc ởmỗiđầu. Cufflocaltriangle120..131 đúng đĩa đầu tạiz=.252m;globalcapcenter194=meshstart122+local72. Các32examples đã lưu đều chạm chínhnhóm120..131. Palmtriangle168..191 ởbayring7→8,z=.163..265,đi xuyên mặtphẳngmiệngtayáo là vị trí cần có **lỗ cho cẳngtay**,không phải khối vải lấp kín cả tiết diện.

Đó là mô hình cloth-layer chưa đúng và là lý do không được dùng flagchangedRestCrossings để kết tội skinpenetration. Nguồn chưa có meshsemantic lớp vải/torso/shoulderđủ để miễn trừ khác;không blanket-exempt mọi skin–sleeve pair.

## 2. Sửa vật lý nhỏ đề xuất: hollow cuff, giữ hình ngoài

Chỉ prototype trong/tmp sau đúngPRE+RootGO riêng. Không sản xuất ngay. Cụm bàn tay/4ngón/thumb/torch/lens/beam và mọi scale/chiều dài xương giữ nguyên. **Không đổi`loft()` mặc định** vì palm cần cap kín. Một helper riêngiống`hollowSleeve` chỉ thay cuff bằng khối vải rỗng có thành và hai mép vànhkhuyên.

Exactrestprofiles nguồn hiện có `(z,x,y,rx,ry)`:
`(.252,.123,−.123,.039,.034)`, `(.256,.125,−.126,.041,.036)`, `(.266,.130,−.133,.042,.036)`, `(.273,.134,−.138,.041,.035)`, `(.340,.171,−.186,.047,.041)`, `(.460,.242,−.270,.060,.052)`.

- Giữ nguyên72outerpositions/thứtựoutertriangles vàmaterialtoon/nâusồng/sờncũ,seam. Outerposition không co/phồng để qua clearance.
- Mỗi ring có12innervertices. GọiC_i là mean của12actualoutervertices;chọn `k_i=min(1−.0015/rx_i,1−.0015/ry_i)` và `inner_ij=C_i+k_i(outer_ij−C_i)`. Đây là thiết kế thànhvải mỏng tối thiểu theo trục1.5mm,không thông số y học. k∈(0,1);nguồn/ringkhác→STOP/rebind,không tăng thickness/outer tùy ý.
- Innerwalls dùng winding ngượcouter;hai đầu nối outer–inner bằng annularstrip24triangles/đầu. Không disc xuyên lòngống. Newcuff144vertices/288triangles,soold74/144;toànrig dựkiến4456vertices(+70). Đó là **thay topology nhỏ cần PRE mới**,không được giả vờ giữ F1resthash/4386count.
- Bỏ hai filledcapcenters/disc topology vì chúng diễn tả vải lấp kín cẳngtay;sửa bằng shell có thànhvàmép hữu hình. Không bỏskin/hand/torch hoặc đặt phần khó saucamera/near để giấu. Normals phải tính lại đúng mặt ngoài/mặt trong/mép nên có thể đổi shading ở mép,phải review ảnh game thật nếu sau này áp source.
- Mỗi outer/inner pair cùngring dùng chung frame vàbindparameter của cuffring theo materialcoordinates;không để innerlayer trượt khácouter. Không scale toàncụm,không thay camera/rigposition để cứu fit.

**Không hứa sửa all9 bằng cuffshell:** mọiinnerpoint là convexcombination củaoldouterringvertices;outervertices khôngđổi,oldcapcenters ởtrongoldhull. Do đó convexhull hỗtrợ worldclearance giữ nguyên (phải kiểm lại công thức/Float32 tại prototype);focus/palm/finger/headgeometry không đổi. Shellrepair chỉ sửa clothsolid semantics,không thể tự tạo witness cho corner/pitch0/fourwall đã thiếu. Không xin chạy lại9F1families đểtạo số tiến bộ giả.

## 3. Prototype hữu hạn cần thiết trước bất kỳ patch

Sau PRE+CPU-GO khi nhómQA đãSTOP,chỉ/tmp/mgl-contact04-f2a/**. Mộtneutral modelbuild và đúng **3unique jointstates** cần layercheck:neutral(0,0),alpha0/beta25 vàalpha−30/beta0 từ4savedwitness F1. Không chạy lại16grid/432regions/864checks hoặc thêm orientations. Đây là **geometry mới**,chỉ đo phần mới:skinF1records dùng làmreference,không rebrandF1numerics thành kết quả sửa9fixture.

A. Kiểm outer72positions bitexact/material/transform/scale;newcounts144/288;mọiweldedge dùng2faces,orientedvolume đúng dấu,inner/outer không tựcắt;annularopening thông thật. Không lấy topology kín thay embedded-solidproof.

B. Có thể kiểm solidvải bằng decomposition hữu hạn theo đúng6rings×12sectors:5bays×12annularwedges×≤6tetra=≤360tetra. Mỗi tetra phải positivevolume,neighborfaces khớp;unionboundary phải bằng đúngrendered shelltriangles,không dùngconvexhull lấp lỗ. Tetraization khôngkhớpboundary/nonmanifold/ambiguous→INSUFFICIENT,không viết genericcontainmentengine hoặc đổi renderedouterdiagonals đểgiấu lỗi.

C. Kiểm PALMclosedloft bằng cùng actualrenderedtriangles/knownringcells;không coi oldfullhull là bodyđặc ở trong lỗống. InnerVOID chứa da không là va chạm với vật liệu vải. Positive-volumecloth–skin overlap phảiREJECT;boundary/numericambiguity chưa rõ giữOPEN. Baselinefingergrip/torch không bị nới exemption. Đối chiếu exact32savedpair IDs vàmọinew shellfaces,không xóa flag chỉ vìđổi tênmesh.

Cácnegativecontrols nhỏ dựkiến:point tạiinnerVOID phảioutsidecloth;pointgiữainne/outer phảiinsidecloth;skin nằmtrongVOIDkhôngfalsecollision;skin lấn vàothànhcloth phảiREJECT;overlappingannularcells phảiREJECT;boundaryambiguous khôngPASS. Không label arbitrary open/unknown part thànhsupported để lấycertificate.

D. Lặp đúng3states trên shellmới:mọiedge/triangle mới giữ F1strain bounds(.80..1.25,area.80..1.25,normaldot≥.5);ringradii/centerline/scale invariants giữ. Negative/ambiguous→STOP đúng phần. Nếu phầnskin/cuff bêndưới cần đổibind đểđạt,đó là delta mới phải PRE lại,không tự đổi mapE4/angles/threshold.

Trầnwholeprototype15swall/5sCPU,6controls/1build/3states;quábudget giữNOT-RUN. Disposefinally,sourcefullmetadata/inventory/hash trước/sau vàownedarrays/model/harness/rawpredicateIDs. Sourcewriter hoạtđộng→chưa chạy. Đây chưa là actualgameplay art/performance/attachmentPASS.

## 4. All9 acceptance và phần vẫn phải giải — không đổi mục tiêu

| NhómF1 | Bằng chứng hiện có | ShellA có thể giải gì? | Điều kiện trước P1closure |
|---|---|---|---|
|S-F/S-R/C-F/C-R|4selected independentmetricsPass;skin–filledcapdiagnostic chưa adjudicate|Mô tả đúng vật liệu vải/lỗ tay và kiểm thật overlap|Khôngsolidpenetration,skin/wrist tựnhiên,approvedbodyattachment và ảnhgame thật|
|S-FR/C-FR|0region trong3q/miềnt F1|Không thay outerhull;không tự córegion mới|Cần **pose/joint/bodyattachment mới có witness cụ thể**,không nới walls/.325/bounds hoặc unsafeBASE|
|S-F0/C-F0|17nonemptyregions/fixture nhưng2sampleskhôngpassing|Không thayfocusgeometry nên không hứa cải thiệnprojection|Cần một pose thực sự đọc được ởcamera ngang,không suyinfeasible từ2samples|
|C-4W0|2nonemptyregions/4checks,0witness|Không giả vờ A sửa được fixture khó|Giữfullfourwalls.23/floor/crouch,shape/near/head/hand đủ vàattachment thật|

**PhầnBphysically attached pose chưaREADY_FOR_IMPLEMENTATION.** Cần tácgiả04 chốt wrist–forearm/end–upperarm hierarchy và một số ít authoredtuckposes nhắm đúng3nhóm cònthiếu(front0,corner+.4,fourwall0),sau khiclothsolid ổn định. Không được gọiforearmendc9 làshoulder hoặc dùngplayerradius.23 làm torsoengầm. Không đềxuất thêm một optimizer/orientation sweep mù. Exactattachmentanchors/jointframes/mesh đểnối vềthân phải được PRE như art/kinematicdesign,không xin người dùng routineconfirmation. Chưa có bản đó thì P1vẫnOPEN;**không áp shellA và tuyênbốcontactsolver đã sửa**.

## 5. Phạm vi source/QA nếu prototypeA thật sự đạt — chưa có quyền ghi

Dựkiến chỉ`flashlight/geometry.ts` thêmhelperriêng,`flashlight/index.ts` đổi đúng lời gọi dựngcuff,thêmownedunitfile. Existingloft/palm/finger/torch/contactCandidates/contactPose/clipBeam/update/mask/contracts/main/world/UI/audio không đổi. Rgconsumer trước sourcewrite:geometryhelpers chỉindeximport,rigcallersmain+3testfiles+05componentfixtures;newtopology cần sourceguard/count mới,không dùng manifest14 hoặcF1hash thay.

Nếu được exactimplementationPRE+lease thì chạyfocusedmodel/oldphysics/composition/mask/fullprojecttypecheck/tests/UI/diff,Rootbuild/freeze,QA05regression và ảnhactualmain sau reload.04+Root tựmở neutralfar,frontnear vàchuyểncận/đèn on/off đểxem mépốngtay,skinconnection,normals/viền/cel/sepia/aging;khôngcomponentrender thay actualmain,không gửiảnhClaude. Đây là acceptance của **shellA**,không ký cảP1/all9/Windows/Gates. F1oldrecords vẫn lịch sử.

**04 FORMALSTOP — proposal/tmp only;chưa gọiClaude hoặc chạycode/môhình mới. Root cóthể gửi đúngPARTA choPRE;PARTB còn thiếu concretegeometry nên không đưa vàosourceGO.**
