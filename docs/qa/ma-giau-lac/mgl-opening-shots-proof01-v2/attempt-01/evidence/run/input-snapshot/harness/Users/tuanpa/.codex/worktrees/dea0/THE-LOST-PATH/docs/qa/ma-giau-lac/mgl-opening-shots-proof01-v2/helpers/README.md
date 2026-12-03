# PROOF01V2 helper03 — Preparation only, chưa thực thi

03 · 03/12/2026 · **READY_FOR_QA05_INTEGRATION / STOPWRITE / STOPRUN.** Chỉ ba tệp ESM và tài liệu trong `/tmp/mgl-opening-shots-proof01-v2-helper03/`. Không sửa source hoặc tệp thuộc05.

**Chưa parse/import module, chưa syntax-check/compiler/test hoặc gọi self-check, factory, HTTP, browser, render/capture.** Không có test count, Exit0 execution, numeric verdict hoặc profile/VIS/Gate PASS. Chỉ đọc source, viết code và manual source review. Mọi function dưới đây mới là định nghĩa để05 sử dụng sau GO; không có timer/RAF, factory import, Three import, renderer/shader implementation hoặc browser launcher trong helper.

## Binding duyệt và freeze

- Canonical method: `docs/coordination/visual-review/mgl-opening-shots-proof01-v2/proposal-v2.md`, SHA283fb78b5d1a93ba5424bd0073ed32c3d159ab79a58d3239c2fc1bbcb1796a64.
- Notes: `02-method-implementation-clarifications.md`, SHA5b4977eed4e656ad60d2a6c5d828cf178ae40e1559ac8c762c31ab0d11d4c4a3.
- Actual method Claude PASS đã được00 đọc/ledger, không đồng nghĩa helper này đã chạy hoặc profile đạt.
- Guard đọc đúng Freeze14 `docs/coordination/narrative-campaign/mgl-opening-player-p02/source-freeze-14-manifest.json`, SHA243c7b08d7378609f29e90d4251d8447ef4b42a24023dc455d3f6039b2e30d58,54 source metadata/inventory41. Chờ F1CPU và05 House browser formal STOP, Root GO riêng. Không tự chạy từ việc nhận code.

## Ba module và contract cho05

### clip.mjs

- `clipTriangleHomogeneous([[x,y,z,w],...])`: sáu planes WebGL x/y/z∈[-w,w], clipping trước divide. Trả OUTSIDE/INSIDE/INTERSECTS/AMBIGUOUS/UNSUPPORTED, polygon/NDC và crossed/touched planes.
- Tolerance homogeneous tương đối1e−9×max(1,abs(coords)) chỉ dùng đánh dấu ambiguity; không nới clip volume. Vertex chạm biên, divisor gần0 và projected area suy biến giữ AMBIGUOUS; unsupported không được dùng làm OUTSIDE. Một plane phân cách nghiêm ngặt có thể chứng minh OUTSIDE dù vertex gần plane khác.
- `worldTriangleToClip`, `transformPoint`: chỉ đọc native matrices đã cập nhật, không update/invert/mutate object. Camera phải do fixture/pipeline đồng bộ trước kiểm tra.
- `clipPolygonAxisBounds` chỉ cắt actual triangle theo fixed required patch/slab đã duyệt; không polygon-occlusion engine hoặc certificate che khuất. Không áp dụng nó để cứu protected set.
- `SELF_CHECK_DEFINITIONS`:5 case chưa chạy: vertices đều ngoài nhưng triangle cắt; hoàn toàn ngoài; chạm biên phải; strictly-inside; chạm near. `runClipSelfChecks()` có định nghĩa nhưng KHÔNG tự gọi.05 chỉ gọi ở step được Root cho CPU/execution và lưu actual result; failure STOP, không sửa expected để lấy xanh.

### bindings.mjs

`buildProofBindings(scene)` chỉ nhận scene thật do05 tạo bằng public factory. Không gọi createWorld, import main, cấp geometry/light hoặc đổi visibility. Resolve name duy nhất; duplicate/missing/unsupported phải STOP. Generators xử lý toàn geometry positions/index, giữ drawRange/groups và material metadata; không group-origin hoặc center-only test.

| Binding | Nguồn và lựa chọn actual triangles |
| --- | --- |
|AF/A-road|`lane-packed-earth`; top-world-y.055 trong x[-.55,.55],z[1.8,2.9].|
|BF/B-wheel|`cart-broken-wheel-right`: đúng rim phải và4spokes, full geometry.|
|BF/B-cart-context|`cart-side-rail-1`, actual mesh.matrix sang cart-local; mặt x.4375,y[.59,.79],z[-.25,.45], rồi cart.matrixWorld cuối.|
|BF/B-contact-ground/rim|Lane top trong world wheel-center±.45x/z; rim thật phần world-y≤.065. Wheel center là actual matrixWorld cuối, không cộng origin chưa correction.|
|CF/C-lamp|Opaque base/cap/4posts/handle; glass/flame là auxiliary riêng, không cứu brightness cage.|
|CF/C-upper-gate/posts|Full hood/crossbar/tassel0..6; actual post surfaces world-y[2.75,3.28].|
|CF/C-closed-strip|Full descendants của hai gate-leaf roots, actual triangles cắt volume x[-.70,.70],y[2.08,2.40],z[-1.40,-1.27].|
|Protected6roots|Toàn Mesh descendants nhà/marker/pond/3distant huts, kể cả glints và transparent surfaces. Không lọc bằng normal-outline/alpha/độ tối/visibility để clear.|
|Protected paper|Hai broad faces của BoxGeometry depth.014 (phải đúng4triangles) và toàn handwriting0..2; side edges không bị gán broadface.|
|allVisibleGeometry|Toàn scene Mesh thực đang visible theo ancestor, dùng P/near/far diagnostics. Masked rig/beam bị loại vì actual visibility; protected list ở trên không kế thừa filter này. Non-Mesh renderables unsupported STOP.|

- `bindingTriangles(binding)`: iterator full selected triangles; polygon patch chỉ là phần của original triangles, không mesh dựng thay. Empty binding hoặc paper face count sai STOP.
- `classifyProtectedBinding(binding,camera)`: chạy **tất cả** triangles. Chỉ toàn OUTSIDE mới CLEAR; mọi INSIDE/INTERSECTS/AMBIGUOUS ⇒ INSUFFICIENT. Không alpha, ray, ảnh đen hoặc suy occluded. Thu examples bị chặn, không dùng cap examples để cắt tổng count.
- `diagnoseRequiredBinding`: full selected triangle clipping/crossed/touched planes/projected bbox/margin8; kết quả luôn diagnosticOnly/visibilityProven=false. Bbox clipped lọt khung không xóa OUTSIDE/crossed hoặc chứng minh toàn vật nhìn rõ.
- `diagnoseCameraAgainstVisibleGeometry`: full triangles near/far flags trong frustum; camera P nằm trong/near1e−5m bất kỳ mesh bounds cũng INSUFFICIENT. Bao gồm cả nonopaque conservatively; không phải point-in-solid hoặc occlusion proof. Far flag cần ảnh/manual judgment, không fog-che hoặc tự tăng far.
- `describeBindings`, `exportGeometryEvidence`: mapping và positions/index/drawRange/groups/matrices/materials thực; deduplicate geometry UUID, giữ per-instance transforms. Việc serialize geometry không chạy trong preparation này.

Static BufferGeometry full drawRange/indexed hoặc nonindexed được hỗ trợ; morph/skinned/instanced/batched, partial drawRange, malformed positions/index, ShaderMaterial hoặc material groups không xác định ⇒ unsupported. Các nguồn đã bind dự kiến thuộc subset này nhưng CHƯA construct/import để xác nhận. Không silently drop geometry để giữ run.

### recipe.mjs

- `EXACT_CASES`: đúng9 IDs AF/BF/CF×4x3/16x10/16x9, width960/1152/1280,height720,DPR1. `STATIC_RECIPES` đúng poses/FOV/near/far theo method; không pan/DPR2/replay.
- `INIT_POLICY`: metadata một prepare, một world.update0/time0, một rig.update0/time0 rồi HOLD, reducedMotion=true. Fixture05 phải thực hiện và đếm calls thật; helper không gọi các methods này thay fixture và không chứng thực provenance chỉ từ counters.
- `assertInitMetadata`: nhận world/rig/fpsCamera, **playerPose lấy bằng public player.pose()**, torch/state/counters; kiểm spawn/default FPS68/.035/90/zoom1, full charge F-off, viewmodel meshes hidden nhưng group/lens còn visible, light/beam off. Ghi expected/actual gate-light formula `9.5+sin(.4)*.45+sin(.4*1.7)*.22`;0.4/0.68 là radians, không time. Không set intensity.
- `createHoldObserver`: snapshot semantic transforms/Euler/quaternion/matrices/visibility/layers/material values/lights/door collider+target refs/actions/FPS/torch/state. So JSON qua cùng observer; numeric−0 ở transforms/Box3 được giữ riêng. Không gọi update hoặc pose. Snapshot baseline nên lấy SAU init và pipeline construction ban đầu; camera phim phải unparented để resize/render camera được phép không làm đổi scene body.
- FPS aspect/projection matrices, renderer-owned caches/shadow-map handles/dirty flags không được nhận là gameplay drift; chúng không được đưa vào semantic snapshot. Đây không resource-leak audit. Caller vẫn lưu camera/viewport/frame metadata riêng và Root kiểm phạm vi tương đương C02.
- `inspectFinalFrame(frame,camera,size,previousSerial=0)` dùng **RenderSizeInput** có devicePixelRatio1, không GameFrameSize thiếu field; kiểm actual FinalGameFrame từ factory. Gọi trong browser realm trước serialize RGBA; không đưa fake frame object từ Node làm proof.
- `validateUiMetadata`: inputs từ real DOM `getBoundingClientRect`, UI readiness và panel checks; caption lớn hơn subtitle/overflow ⇒ OPEN. Helper không tạo/đọc DOM hoặc dùng caption làm audio event.05 phải đo rect/callback/focus/Skip thật và restore canonical subtitle trước PNG; mỗi case vẫn một PNG.
- `brightnessProxy`: final RGBA bottom-left; lật row đúng một lần khi lấy CSS bbox. Whole canvas hoặc projected bbox có background; quantized Yprime histogram/p10/p50/p90, không lux/isolated luminance, không lọc ink và không art verdict. Empty samples ⇒ insufficient/null metrics.

## Trình tự đề nghị05 sau GO riêng — chưa thực hiện

1. Copy byte-exact3ESM sang thư mục05 sở hữu, ghi helper/source hashes; nếu sửa lỗi implementation, lưu raw failure+exact delta/newhash, không đổi meaning/poses/threshold ngoài PRE. Root bind full freeze/harness.
2. Chạy synthetic self-check đúng step được cấp, rồi fixture HTTP thật qua existing5174. No route.fulfill/flags/tắtHMR/main import/RAF/timer/driver riêng.
3. Dựng full world/rig/UI/pipeline công khai; đúng init approved, mask/F-off, post-init light census. Tạo một unparented film camera và9cases hữu hạn, không update world/player/rig sau init.
4. Với mỗi case, pipeline.resize+set camera/canonical UI; actual render readback; inspect metadata, full bindings/triangles diagnostics, protected verdict và HOLD compare; real DOM UI/caption layout, không fake caption event.05 sở hữu native Raycaster multi-point diagnostic, HTTP/console/request/GL guards và runner deadlines.
5. Native browser PNG fullviewport gốc cùng case sau render, không postprocessing/crop/annotation. KHÔNG thêm animation driver để giữ canvas; nếu capture/readback/compositor không tương đương thì STOP xử lý method, không preserveDrawingBuffer hoặc shader fork. Lưu9PNGs/hash đúng9 IDs.
6.03 vàRoot tự mở đủ9ảnh, từngcase ghi nhận xét/mức độ/protected verdict vàPASS_OBSERVED_VIEW/FAIL/UNVERIFIED; thiếu/không chắc giữOPEN. Không gửi ảnhClaude, không actual main/nativeopening/Gate/audio/Windows claim.

## Gaps bắt buộc trước khi nhận kết quả

- Code này **chưa được JS parser/import hoặc synthetic/self-check thực thi**. Không lấy manual review làm compilation/test PASS; source pins không chứng minh current world fits geometry subset cho tới execution có GO.
-05 còn phải tích hợp fixture/runner/real Three camera/Raycaster/DOM/PNG+readback capture và source guards, budget60s setup/30s case/6min batch, fault handling/cleanup/PNG9manifest. Không có browser harness hoàn chỉnh trong helper03.
- Pixel visibility/occlusion/point-in-solid không được helper chứng minh. Required còn cần Raycaster diagnostic+ảnh; protected vào frustum không được ảnh/rays/alpha cứu.
- World-to-clip matrices phải là actual camera hiện hành SAU cùng render/resize; stale matrices phải fail fixture, helper không tự update camera để che lỗi.
- Source Freeze14/54/41 là binding preparation, không browser GO; nếu Root chuyển successor trước run thì guard mới bắt buộc. Primary/micro-pan/DPR2/replay/C02 actual main/auditory/Gate vẫnOPEN.

**Formal STOP.** Chỉ code/tài liệu `/tmp`, không thay runtime/QA05 sources và không chạy stages. Hash/index/guard đi kèm; Root quyết định integration/GO, không có permission phát sinh ngầm từ README.
