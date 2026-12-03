# CONTACT04-F1 — Bàn giao finite evaluation, NO SAFE / P1 OPEN

04 · 03/12/2026 · **FORMAL STOPRUN / STOPWRITE cho F1.** Chỉ/tmp;không source/tests/browser hoặc vòng tìm khác. CPU đã kết thúc;Root đã xác nhậnPID27095 không còn.

## Kết quả có ý nghĩa

Đã hoàn thành đúng phương phápF1+addendum+Rootnotes trênFreeze14.16jointstates,9fixtures×3orientations tạo432slots;216regions và156endpointchecks,không dùng hết cap864. Có55rawpassing endpoints nhưng chỉ giữ đúng1witness đầu/fixture:4witness ởS-F/S-R/C-F/C-R. **Không có production witness được chấp nhận.**

Cả4selectedwitness qua independentFloat32 reconstruction/clearance/projection. Cả4 bị `REJECTED_OR_UNVERIFIED_SURFACE_DIAGNOSTIC`:surface diagnostic thấy0newcrossings,88rest-crossingpairs,trong đó36pairs thay đổi quan hệ hình học so với rest. Đây chủ yếu skin–cuff tại cap đầuống tay; **không được gọi là36giao xuyên mới**. Có thể liên quan intended sleeve–skin join cần định nghĩa lớp vải/solid/attachment. Không blanket-exempt hoặc tự nhận selfsolidPASS.51rawpassing endpoints khác chưa được chọn vàoC,không được gán verdictC thay chúng.

Hai corner không có region trong đúng3orientation/miềnt đã xét;hai frontpitch0 vàfourwalls córegions nhưng không cópassingendpoint trong≤2điểm/region. Đây là NO_WITNESS_WITHIN_SCOPE,không globalinfeasibility. Không tăng grid/bounds/tolerances sau khi thấy kết quả. Runtimecontact vẫn trảunsafeBASE ởbranchallblocked và chưa được sửa;P1/Gate2/3/4 vẫnOPEN/NOTPASS.

## Lệnh, thời gian, lỗi và bảo toàn bằng chứng

Invocation01: `node /tmp/mgl-contact04-f1/evaluator.mjs --binding <canonical>/docs/coordination/visual-review/mgl-viewmodel-contact04-f1/03-root-freeze14-cpu-binding.json`.

- ActualNodeExit1,08:23:59.606006→08:23:59.671935UTC,0.065960s. `inventory_drift` là lỗi helperharness lặp relativization ở mỗi cấp recursion;nguồn thực không đổi.0factoryimports/0states/0slots/0regions/0endpoints,432NOT-RUN. Rawrun01-*.log/result vàfreeze14-run01/result.json giữ nguyên.
- Root chấp thuận sửa đúng inventoryhelper,đã đọc helper+inverse proof: mỗi lầnwalk giữ absolutepath,chỉstripROOT/sort một lần ởngoài. `inventory-fix.patch`SHA826706686020ae17f1fbaf9e5b877e3873c5dce978e77565abd8b30fc8ffbd2a;newharness→oldhelper bằng toàn bộoldfilebyteexact. Không đổi bất cứ map/axes/fixtures/threshold/bounds/budget/counter/loader/oracle nào. Đã đọc lại toàn bộ243lineoriginal,phần147–153 được đọc riêng vìtooloutput bịtruncated. Không chạy lạistage đã hoàn tất vìrun01 chưa đụng geometry.

Invocation02: `node /tmp/mgl-contact04-f1/evaluator.mjs --binding <canonical>/docs/coordination/visual-review/mgl-viewmodel-contact04-f1/04-root-freeze14-cpu-run02-binding.json`.

- **ActualNodeExit0**,08:28:16.889133→08:28:17.850296UTC,wrapper0.961208875s. Evaluatorwall858.315750ms,CPU1403.629ms. Nodecompiler/typeeraser nativeworkers có thể khiếnCPU lớn hơnwall;không coi số này làruntimeperformance.
- A134.699500ms≤5s;B497.803250mswall/724.509msCPU≤30swall/20sCPU;C220.739083ms≤15s;whole<50s.0timeout/0NOT-RUNslots. Chỉ một finite evaluation thực sự,không repeat completedstates/regions.
- Chỉ stderr là Node `ExperimentalWarning: stripTypeScriptTypes` được giữ;không ẩn warning,không lỗi factory/import/runtime khác. Không HTTP/browser/GPU/renderpipeline hoặc actualgameplaycapture trongF1.

## Binding và kiểm tra công cụ

- Freeze14manifestSHA243c7b08d7378609f29e90d4251d8447ef4b42a24023dc455d3f6039b2e30d58,54metadata/inventory41.
- CurrentevaluatorSHA2d595318d024cbbe67b7ca028f2adc9b4a7b51a1d6f1bb3a2518f459d70ec3dd;run02bindingSHAcc8c4e9cd884c30cace8b355d2d3e9b464f766f7136722ddca80fce7c0ea9b90;authority tại run02f2f33749f538108f7022705f5b6f0b04c450ce39730493798d02a51a3fa9cd3c.
- P02input-only delta đi trước đượcRootproofa833486955d5ea3543dc769b3dd16351ee201d61b5c524dcf2b47dca19548b4e;harness còn tự đối chiếu11function/constant blocks,constructor/reset/pose/update/look/queue/advancePlayer vẫnbyteexact vớiPlayer13.
- Source-before/after củaPythonwrapper mỗi invocation,Nodefinal và freshsource-readback-final.json cùng54metadata/41inventory. mtime_ns trongNode được đọc losslessstring/BigInt. Không nguồn/thư viện/depswrite.
- Factory hiện tại đượcstripTypes từ đúng3sourcefiles dướicanonical,knownfileimports tớiThree/ConvexHull/generatedgeometry;khôngcachedoldcompiledmodule. Rawsource/moduleSHA vàactualparentchains lưu trongresult. `/tmp` và`/private/tmp` là cùngscratch quaNodecanonicalization.
- Actualrest4386vertices/180affected,lens[0,0,−.186];parentchain lens→rig→actualPlayercamera→isolatedScene được kiểm. DeclaredDoubleframe lỗi lớn nhất2.220446049250313e−16≤1e−12,closedformuladifference0. Không dùngFloat32centroid đểnới frame tolerance.

## StageA và tất cả9fixture

8/16states qua shape guards:indices5,8,9,10,11,12,13,14.8states còn lại bịreject bởistrain/edge/cuff:đãgiữ extrema và tốiđa24badexampleIDs/state. Neutralindex9 bitwise grouprest/rawFloat32positions/normals;distalgeometrygiữ. Không hạ sigma/area/edge limits đểchoalpha−60hoặcnear-miss−30/β−15đạt.

|Fixture|Slots|Regions|Endpointchecks|Rawpassingendpoints|Selectedraw|
|---|---:|---:|---:|---:|---:|
|S-F|48|24|4|1|1|
|S-R|48|24|38|27|1|
|S-FR|48|24|0|0|0|
|C-F|48|24|4|1|1|
|C-R|48|24|38|26|1|
|C-FR|48|24|0|0|0|
|S-F0|48|24|34|0|0|
|C-F0|48|24|34|0|0|
|C-4W0|48|24|4|0|0|

Mỗi fixture có24SHAPE_REJECT_NOT_EVALUATED slots,không được tính làPASS. Maxhalfspaces thực18single/20corner/24fourwall,khôngdropconstraints. `final-summary.json` chứastatuscounts đủ9fixture,16states/extrema vàexact4witness q/t/joint/metrics. Rawresult1.43MB giữ đầy đủrows/endpointmetrics/trianglepair examples/hashes.

SelectedfrontS-F/C-F:state11(alpha0,beta25),orientation0,independentcoverage0.3769380057,bodymargin≈2.425694mm,lens≈50.563145mm,headfail0,armdepth≈.036392085m. SelectedrightS-R/C-R:state5(alpha−30,beta0),orientation0,coverage≈.275046858/.280033183,headfail0. Các con số này **không visual/anatomyPASS**:wholecanvas clippedvertices vẫn958/176/958/954được báo,không che metric;số đo bbox theo đúngmetric cũ không chứng minh silhouette tự nhiên.

Surface diagnostics gồm moved–moved vàso exactresttrianglepair,không containmentoracleengine. Bodytorso/shoulder chưaapproved;`BLOCKED_SELF_SOLID / ATTACHMENT_UNPROVEN` giữ cho cả4. Gọiisolatedrig.dispose trongfinally;không tự nhận100%GPU/listenercleanup hoặcWindowsfileacceptance.

## Handoff và bước tiếp theo

`artifact-index.json` là danh mục path/size/SHA của toàn bộ bằng chứng trongscratch này,trừchínhindex;raw lỗi01,draftsnapshots,fixproof,bindingreferences,currentfactories,result02 vàsourceguards đều giữ. Rawresult02SHA5c944c0d77acfa02075f1e3eccf6e25a7d9645c9b852d7cefa6fc5b17f5fcefe. Không chạy lại để lấy kết quả đã có.

Quyết định:chưa có patchproduction đủ all9fixtures/skin-solid/attachment;không mergecontactfix. Phần tiếp theo chỉ proposal/tmp riêng cho narrowphysicaljoint/mesh/attachmentrepair,bắt đầu xem đúngskin–cuff restjoin/cap semantics đểphân biệt flag với xuyênmới;không bounds/tolerance/shrink/hide/unsafeBASE. Exactscope mới cầnClaudePRE+RootGO trước bất cứ evaluation/source nào.

**04 FORMALSTOPRUN/STOPWRITE F1.**
