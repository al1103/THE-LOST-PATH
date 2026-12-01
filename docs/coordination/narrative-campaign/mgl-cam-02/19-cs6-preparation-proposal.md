# CAM02-CS6-PREP-02 — Đo ứng viên góc A/B và xác minh tuyến thật tới CS6

## Đúng phần xin duyệt

Chuẩn bị phần sửa hai lỗi camera đã được audit12 chứng minh. Chưa sửa runtime/camera/geometry trong phần này. Nền worktree b306 HEADa77d7ff + PRE06/PRE07/LIGHT01;70 source/test/config paths của18manifest hiện vẫn khớp. Không chạy lại audit60mẫu,291unit hoặc các stage đã xong khi chưa có source change. Main checkout tiếp tục STOPWRITE.

Hai đầu ra độc lập nhưng cùng phục vụ CS6A/B:07 đo các camera ứng viên trong RAM trên scene thật và viết đúng báo cáo lease;05 thêm một test Playwright tuyến earned qua thao tác thật, thu ảnh CS6 hiện tại nếu tới được. Đây là quyền viết harness/test05, KHÔNG là quyền ghi runtime.

## Ý nghĩa và ranh giới giữ nguyên

CS6§8 đã được01/09 và Claude duyệt: A chốt/cầu ở trạng thái thật; B dấu nước cùng cửa/gian ngoài nhà ao, không giấy/nội thất gian trong; C đèn dầu và mép lối miếu. Giữ ba cận độc lập, tổng15s hiện tại; không nội dung/asset/literal/audio mới. Không đổi staging/reveal hoặc thay vật khác vai trò. Nếu kết quả đòi thay nghĩa, trở về01/09 trước proposal implementation. C, fallback shot, bridge/door-state thiếu và whole-CS6 lighting/Gate vẫn chưa nghiệm thu, không lấy phần A/B để ký toàn bộCS6.

## Bằng chứng sẵn có, không lặp đo hiện trạng

Audit07 `spatial-audit-cam02-cs6-current.md` hash841875eb…: A look=levergrouporigin dưới chân nên grip/pawl ngoài frustum20/20hàng; B 10/20hàng camera point trong solid xà/mái; C/fallback chưa đủ. Geometry/camera chưa đổi từ audit. LIGHT01 đã sửa nguồn sáng/beam thật bị tắt sai trong phim, actualearnedCS1 on/off đã được QA/root xem ảnh. Không dùng probe torch cũ để kết luận source mới.

## Nhánh07 — chỉ đo ứng viên, không sửa source

- Đọc lại/hash49runtime và70reference paths; chỉ báo cáo `docs/reviews/ma-giau-lac/spatial-audit-cam02-cs6-candidates.md` được ghi. Dùng Node/three/nativeTSstrip+vm RAM như reproducer audit12, không cache/temp/dependency/network. Không rerun toàn audit12; tái sử dụng loader/inventory, chạy phép đo mới cho ứng viên.
- A dùng chính Box3 grip/pawl và fold-bridge-leaf thực. Chọn local view phía trước/bên cùng cụm bến, eye height1.4–1.9m; aim theo tâm union target thật, không origin chân nhóm. Cần centers và Box3 grip/pawl nằm trong frustum có biên NDC≤.9; bridge leaf center trong frustum và đo extent để đánh giá đủ nhận biết cầu. Báo pixel extents ở1280x800, không gọi đó là readability thật.
- B dùng đúng flood-line-front-west và house-front-doorway-lintel + vùng cửa gian ngoài thật. Camera phía ngoài facade, eye height1.5–1.9m, không đi vào porch beam/roof; giữ đồng thời dấu nước/cửa trong khung, không chỉ aim lintel. Aim theo union targets và ghi rõ bbox/mask vùng cấm giấy/gian trong.
- Tìm hữu hạn trên các offset cục bộ so với target/cụm thật: ưu tiên một fixed view(from=to) cho mỗi cận để loại hẳn đường máy xuyên xà; nếu cặp endpoints có lợi thì dịch≤.35m và phải chứng minh đường nối. Thời lượng/segment boundaries không đổi; reduced-motion dùng cùng fixed view hoặc endpoints đã kiểm. Đây là phương án kỹ thuật hiệu chỉnh framing, không viết tọa độ production lúc này.
- Dùng đúng FOV68/near.035/far150; cả16:9 và16:10. Kiểm sphere envelope radius.07m quanh camera không giao solidBoxGeometry/collider; nếu cặp endpoints, kiểm swept-path/envelope bằng phân tích hoặc đủ samples và ghi giới hạn, không tuyên bố kiểm liên tục chỉ từ endpoint. Near-plane corners cũng phải không xuyên solid.
- Ray tới center/corners targets, phân biệt self/transparent/opaque; ghi vật che và không coi ray/frustum là GPU visualPASS. Không dời/hide world hoặc actor, không tạo/tăng light hoặc aim đèn theo camera.
- Đầu ra gồm ứng viên khuyến nghị và lý do, pose/look/phạm vi pixel/collision/ray results, unknowns, script/lệnh/exit tái lập; source không đổi. Nếu không có ứng viên đủ điều kiện, ghi blocker thực, không hạ chuẩn hoặc phát minh geometry.

## Nhánh05 — test đường gameplay earned tới CS6

- Chỉ tạo `tests/e2e/ma-giau-lac/cs6-route.spec.ts` và artifacts dưới `docs/qa/ma-giau-lac/cs6-repair/19-*`; không sửa test-support/existing tests hoặc runtime/config trong phần này. Có thể tái dùng existing navigator/telemetry và các tuyến trong story-progression.spec.ts/layout/cluegeometry. Test mới là harness dựa vào Playwright mouse/keyboard thật; không build framework.
- StartNew thật, skip CS1–CS5 khi thực sự xuất hiện và re-acquire pointerlock bằng clickcanvas. Input được kiểm qua actual F9 telemetry và UI. Navigation dùng waypoint theo scene/path thật, có bounded corrective look/walk/sprint và phản ứng cinematic pause; không dựa vào canvasfocus đồng nghĩa lock. Không nhập internalAPI, gọi callbacks game, sửa DOM để kích progress, injectsave/state/seen, teleport, thay thời gian/AI/collision hoặc force torch.
- Earn ba clue theo thứ tự well→yard→pond bằng E trên target thật, đọc save earned đểassert provenance; đi các zone cần thiết trong chain CS2→CS5 khi đủ prerequisite. Nếu đi vào zone trước đủ điều kiện thì phải đi tuyến hợp lệ vào lại, không sửa eligibility. Sau pond/hunt-ended, vào level06 để mởCS6 thật. Giữ actualghost, playerpose và door/bridge state; không dựng state bên ngoài.
- URL profile1 có sẵn chỉ đọc scene/playercamera/composer; telemetry/log/save chỉ đọc (game tự lưu). Không dùng renderer riêng hoặc preview-world. Chỉ đọc profile để biết rendercamera và chụp lúc A/B/C thật; nativeframe timing, không seek movie hoặc đồng hồ giả. Chụp before-fix A/B nếu route đạt; F-on hoặc F-off bằng F thật trước cinematic, tuyệt đối không dời nguồn sáng.
- Run bounded: testtimeout tối đa8min, bước navigate có giới hạn; nếu thiếu progress/stuck/dead/chain không tới được thì fail ở assertion và lưu latestplayerpose/target/save/checkpoint/UI/runtimefaults. Không rerun vô hạn. Chỉ tối đa2 lần nếu lần đầu là harness launch/input handling lỗi rõ và chỉ sửa test của05; product blocker phải báo00 trước code.
- Trước/sau test guard49runtime+70baselinepaths và hash test mới. Không bộcheckcũ lặp, không đổi runtime. Nguồn runtime giữ STOPWRITE.07 kiểm49runtime/70paths khôngđổi, biết test mới05 là đường dẫn add được00 cho phép trong phase19; không coi artifact/test mới này là writer lạ.

## Điều kiện kết thúc và bước tiếp tự động

- Root ghi PASS ledger trước dispatch.07 và05 chạy song song đúng lease, dùng source ổn định; report chỉfacts/measurements/unknowns. Root đọc report/probes, tự mở ảnh thực nếu có, không gửi ảnh Claude.
- PASS phần này chỉ cho phép chuẩn bị đo/validation harness. Khi có candidate và actualrouteproof,00 viết proposal sửa camera đúng số đã đo và gửi Claude PRE riêng trước giao03 TDD+runtime. Không hỏi lại người dùng permission sauPASS.
- Nếu route bị bug thật, ghi nguyên nhân tại đúng boundary và mở PRE hẹp cho owner tương ứng; không dùng testfixture hoặc bỏ ánh sáng/occlusion để né proof. Nếu thiếu fallback/state/lowlight thì giữ các giới hạn nghiệm thu đó, không giả wholeCS6PASS.
