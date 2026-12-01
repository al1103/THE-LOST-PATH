# CAM02-CS6-PAWL-DIAG — PRE29

Phần sắp làm: chẩn đoán chỉ đọc pawl/grip tại đúng A2. Run27 thật Exit0 nhưng root+QA tự mở ảnh thấy pawl vẫn chìm nền khi F-on/F-off. Không ảnh gửi Claude. Lamp đã range6/base9 đủ reach; không tự tăng tiếp.

Freeze6:28-freeze6-before-manifest.json SHA0043f0dbd1dd5222b52b9a570459790a6749b86c2dffe1d4cf940f4d680c95cb,71files/49source. Mọi source/test/config STOPWRITE. 07 chỉ ghi docs/reviews/ma-giau-lac/spatial-audit-cam02-cs6-pawl-diagnostic.md. Native Node TS strip/vm RAM như audit trước; không browser/Vite/cache/install/network/sourcewrite, không ảnh/scene mutation. Dispose world cuối. Không repeat grid675/audit60/parity36/test322/run27.

Đúng một pose A2[-14.825606694295978,1.6,-15.68890974068524], look tại unionCenter actualBox3 grip/pawl/bridgeleaf như current buildCs6 (không dùng tọa độ làm tròn), FOV68 near.035 far150; hai viewport1280x720/800. Hai target level06-bridge-lever-grip(radius.052,height.15,7sides,zrot.78), level06-bridge-lever-pawl(radius.02,height.26,6sides,xrot1.2). Xác nhận unique/nonempty, geometry parameters/matrixWorld/material type/color/gradientMap/emissive/side.

Từ actual transformed vertices cylinder: project hai tâm nắp, lấy vector trục màn hình; min/max vertex projection lên phương vuông góc trục cho silhouette thickness px, báo chiều dài trục px và AABBscreen extent riêng. Require mọi projected point nằm valid depth; nếu gần0axis hoặc clipping ghi invalid, không tự fallback. So thickness với hai viền2.6px(uOutlineThickness); chỉ là proxy, không kết luận shader phủ hết vì normal/depth sampling phụ thuộc neighbor. Đọc actual uNormalThreshold.3/uDepthThreshold/toonramp/postthresholds, không giả lập GPU hoặc visualPASS.

Ray từ A2 tới center và4centerlinepoints local y=(-.4,-.2,.2,.4)*height transformed matrix của mỗi target. Query actual scene meshes có geometry/material và effective visible theo ancestor, sort intersections, tách transparent(material.transparent vàopacity<1), target-self và foreign opaque. Ghi foreign opaque nếu nằm trước first target self hơn1e-5m; nếu target miss thì ghi miss, không clear. Ghi actual first target self normal qua inverse-transpose, dot hướng normalized tới existing landing lamp worldposition và distance. Chỉ proxy hình học, không GPUlight proof. Không đổi side/lights/camera production; camera query riêngRAM, không attach scene.

Báo2views×2targets và10ray, facts/inference riêng: quá mảnh/normalink, vật liệu0x43352c tối, hay foreign occlusion. Tối đa2hướng sửa nhỏ kèm đánh đổi, không chọn literal mới hoặc tự implementation. Không thêm pose/grid/shaderexperiment. Root soạn PRE implementation riêng sau kết quả.

Guard71files/49source trước/sau và pathset; report read-before-write/readbackhash đúnglease. Drift thì dừng, không revert. Lệnh thực/Exit/report/hash, giữ limitation invalid/miss/transparent. Không rerun tests unchangedsource, không visual/wholeCS6/Gateclaim.
