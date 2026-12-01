# CAM02-CS6-C-ANGULAR — PRE35, một phương pháp ngắm mới, chỉ đọc

## Đúng phần sắp làm

07 chỉ đo đúng MỘT camera origin và một hướng nhìn xác định bằng angular bounds của target thật, không grid/tối ưu lặp, không runtime implementation. Worktree C:/Users/phamt/.codex/worktrees/b306/game; main STOPWRITE. Ghi duy nhất report mới docs/reviews/ma-giau-lac/spatial-audit-cam02-cs6-c-angular.md. Tất cả source/tests/config đóng theo freeze8 `34-freeze8-before-manifest.json`, actual SHA256 b0321c35588251341e88e68701462f48eb8729940f0c7fd969fc23c17da52572;71refs/49source. QA33 đang chạy chỉ tạo ảnh/log, không sửa nguồn. Không ảnh gửi Claude.

Hai phần trước đã dừng: PRE25b225/NONE, PRE32 54/NONE. Không chạy lại. Report32 b09e324db2eb705d2c47658732593179119d7c6fddf8049946d744872c8071cc ghi54 fail framing; hai rejected examples có cage ngoài trái trong khi path lọt khung. Đó chỉ là hai mẫu, không chứng minh cùng nguyên nhân cho mọi54. World AABB union center cân theo khoảng cách không đảm bảo cân góc nhìn từ camera. Vì vậy thay PHƯƠNG PHÁP aim bằng midpoint angular bounds, không spam cùng grid hoặc hạ tiêu chí. Chưa tuyên bố hướng mới sẽ đạt và không cấp03 ghi camera.

## Exact origin/target/aim đã khóa trước đo

Origin duy nhất absolute world coordinates `[-10.8,1.7,-18.5]`, from=to. Không cộng groundY, không điều chỉnh nếu fail. Chọn một vị trí phía Đông xa hơn vùng54 để thử nhìn cả lamp+path; đây là giả thuyết bố cục chưa đo, không gọi ground/safety đã đạt. FOV68°, near.035m,far150m; camera up[0,1,0], roll0;1280x720 và1280x800. Không thay FOV/zoom hoặc nghiêng up để cứu.

Lamp đúng object `level06-landing-oil-lantern-cage`; verify unique/nonempty, actual Box3 world,8corners. Lối đúng LEVEL_LINKS `landing-bank-path-to-shrine` from level-06 to level-07, rectX[-18.2,-14],Z[-21.4,-19.2]. Chỉ chọn east patch X[-15.1,-14.1],Z[-21,-19.6];9points=3x3 min/mid/max X/Z,4corners là subset. Đo first actual visible mesh downward tại từngXZ từY3→−1, không chọn nền thấp hơn firsthit. Camera ground cũng đo như vậy. Chỉ firsthit thuộc bảy eligible literals: village-ground,pond-earth-bank,level06-ben-ao-ground-pad,level06-east-bank-ledge,level06-ben-ao-ground-apron,level07-mieu-ground-pad,level07-mieu-ground-apron. Miss/water/noneligible reject, không nâng/dời. Dùng actual hit Y; range9Y≤.12m và12neighborpairs |dy|≤.12m. Eyeheight=1.7−actualcameraGroundY phải[1.4,1.9]m. Chỉ là mesh continuity proxy, không full walkability.

Nếu unique/inventory hoặc surface invalid thì báo INVALID/NONE và không bịa hướng từ số cũ. Nếu đủ17targetpoints=8cagecorners+9actualsurfacepoints, tính MỘT LẦN:
- d_i=point_i−origin; tất cả finite và length>0.
- theta_i=PI+atan2(sin(atan2(d_i.z,d_i.x)−PI),cos(atan2(d_i.z,d_i.x)−PI)); đây là unwrap quanh hướng world−X, không sweep anchor. Nếu range theta≥PI thì reject angular-span, không tự chọn seam khác.
- phi_i=atan2(d_i.y,hypot(d_i.x,d_i.z)). theta=(minTheta+maxTheta)/2; phi=(minPhi+maxPhi)/2.
- direction=[cos(phi)*cos(theta),sin(phi),cos(phi)*sin(theta)]; look=origin+direction. `PerspectiveCamera.lookAt(look)` với up[0,1,0], updateMatrixWorld/updateProjectionMatrix.
- Ghi unrounded origin/look/direction, theta/phi bounds/range. Không thêm Cartesian aim candidate/patch khác, không centering iteration. Angular midpoint không mặc nhiên là projection optimum; actual projection tests dưới mới quyết định.

## Mọi acceptance threshold giữ nguyên

Hai aspect phải cùng đạt:8cagecorners+9actualsurfacepoints finite, |NDCx|≤.85,|NDCy|≤.75,NDCz∈[-1,1]. Cage extent≥40x60px và đúng east path extent≥96x24px, min/max từ actual projected targetpoints. Không dùng full linkrect hoặc vật khác thay target. Letterbox margin chỉ proxy, chưa UI/GPUproof.

Camera sphere r.07m không giao bất kỳ actual collider AABB hoặc tất cả BoxGeometry kể cả transparent. Đếm lại inventory thực sau flatpawl, không assume1492Box/1404nonBox cũ. Local OBB closestpoint cho orthogonal transforms; nonorthogonal inverse-Frobenius conservative và ghi số. Bốn near-plane corners mỗi aspect không ở trong collider/Box. Report limitations nonBox solids, không gọi mọi triangle safe.

Ray actual camera→cagecenter+8bboxcorners, center không bị foreignopaque; ít nhất5/9 clear/self. Transparent ghi riêng, không countclear. Query actual visible inventory+registered occluders+targets; ghi first object/status/distance, không register/reparent/hide. Path9points phải9/9 first hit chính selectedsurface cách endpoint≤1e-3m; foreignopaque/transparent trước endpoint hơn1e-5m blocked; miss/earlier same target/belowground/invalid endpoint không clear.

Forbidden inventory literal73 ở dưới: verify40meshes dưới level05-back-room +33namedtablet descendants khớp exactly. Khác→INVALID dừng, không tự sửa inventory.9samples(center+8worldbboxcorners)/mesh, full frustumx/y/depth ở một trong2aspect. Sample trongfrustum mà không có opaque foreign blocker trước endpoint>1e-5m thì reject. Firsttransparent giữunknown conservative, không dò xuyên để cứu. Mọi tablet ornament kiểm bảo thủ, không gọi tất cả là glyph/futuretext. Ghi pose/offendingmesh/sample/firstblocker/status đầy đủ;9samples không bảo đảm mọi pixel. Không actor/AI/newma/revealtext/runtimeproof từ bareworld.

Khác thứ tự shortcircuit PRE32: khi source/surface/camera parameters valid, đo TẤT CẢ category framing,pixels,collision,cagerays,pathrays,forbidden đúng một origin này, kể cả category trước fail, để không che blocker tiếp theo. Báo per-filter evaluated/pass/fail và qualified chỉ khi ALL pass; không tính notrun=pass. Đây không thay threshold. Nếu surface invalid không có actual17points, phần phụ thuộc NOTRUN rõ. Không đo thêm origin/aim sau kết quả.

## Thực thi/bằng chứng/quyền ghi

Native Node stripTypeScriptTypes/vm stdin RAM, local installed Three, không browser/GPU/network/install/temp/cache/script sourcefile. world.dispose() finally và disposedflag. Reuse thuật toán đã ghi report32 AppendixB để nạp/query actualworld; thay đúng neworigin/singleeast/angularaim/allcategory-evaluation/output, không chạy lại grid54/225. Ghi reproduceractual, scriptSHA, command/exit, Node/Three, full numeric evidence và limitation. Không chạy lại325tests/48/36 hoặc QA33.

Guard actual source/e2e/rootconfig pathsets71/49, mọi hash khớp freeze8 trước/sau; hash chính manifest/proposal, không thêm/mất nguồn. Drift→dừng báo, khôngrevert. Root ghi ClaudePASS của đúng proposalSHA vào TASK-LEDGER trước dispatch07, chỉ sau freshguard sạch. Report mới exclusivecreate/readback/hash, không sửa reports cũ; STOPWRITE07 khi xong.

Output một qualified fixedpose hoặc NONE/INVALID, không shortlist giả. Stdout JSON một origin tối đa12000characters có counters/evaluated/targetbounds/rays/forbiddenoffenders/guard; kiểm length trướcemit, nếu raw lớn tách finite chunks trong CÙNG một measurement/toolresult vào functions.store RAM trước display, giữ full detail cho report. Không rerun measurement vì output truncation; báo limitation. Root kiểm report/hash/scope sauSTOPWRITE. Nếu NONE nữa, dừng nhánh này và đánh giá layout/spec requirement dưới PRE riêng, không tự thêm vị trí/hạ ngưỡng. Nếu numericqualifies, vẫn phải PRE implementation đúng exactnumbers/tests riêng rồi actual earned gameplay/root+QA ảnh on/off, không lấy numeric PASS thay visual.

Chưa claim C readability/horror/Gate/fallback/state/replayculling/fullCS6. Không ảnh Claude/commit/merge/mainwrite/release. Sau ClaudePASS vàguard sạch tự dispatch đo, không hỏi xác nhận chung.

## Forbidden full literal names (73)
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
