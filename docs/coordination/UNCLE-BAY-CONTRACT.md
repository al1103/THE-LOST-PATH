# UB-02 — Contract S1

Đã archive GO; chỉ mã mới `src/uncle-bay/`. Nguồn chuẩn là `src/uncle-bay/contracts.ts`; không dùng contract Elias. Mét, giây, radian; +Y lên, mặt trước nhà +Z; charge 0..1. Root giữ renderer exposure cố định khi F thay đổi.

## Module và export chính xác

- 01 `content.ts`: `NIGHTS: NightDefinition[]` (id1..12), `EVIDENCE: EvidenceDefinition[]`, `VOICE_LINES: VoiceLine[]` (`id,text,speaker`, delivery tùy chọn). Mọi voice ID được phát bởi core và tra subtitle cùng manifest. Không cần chờ voice file để first render.
- 03 `world/index.ts`: `createWorld(): GameWorld`. Trả scene, spawn, targets, colliders, occluders, update(dt,context), dispose(). `context.state` chỉ đọc. Không import gameplay/content/audio. Figure/door/drawer/light đọc state; world nội suy hình học và cập nhật collider động cùng khung hình.
- 04 `flashlight/index.ts`: `createFlashlight(camera,scene): FlashlightRig`. Core thêm camera vào scene; rig gắn camera, lens và spotlight gắn đúng mô hình. Trả group/lens/light, update(dt,context), getLensPose(), dispose(). Torch on/charge/timestamps là authority của core. Không tự drain pin hoặc đổi ambient/exposure. Beam raycast `context.occluders`, recursive, bỏ qua rig, clip tại opaque hit gần nhất.
- 04 `ui/index.ts`: `createUI(container,callbacks): GameUI`; update(snapshot), toast(text), dispose(). Snapshot/callback đầy đủ trong contract; labels tiếng Việt. onInteract(action?) cho các hành động cửa nhiều lựa chọn; E dùng hành động mặc định theo state. Không bắt/phá native Enter/Space của button.
- Root `audio.ts`: `createAudio(): GameAudio`; start() sau user gesture; cue(SoundCue,position?), voice(id,position?), update(PlayerPose), setVolume(volume,muted), setPaused(bool), dispose(). Audio không đổi state. Nguồn local/manifest/provenance root quản lý. VOICE_LINES speaker/text phục vụ subtitle; không hứa voice khi chưa có tệp.
- 02 `main.ts`: export `startGame(container?: HTMLElement)`; tự chạy trên #app. Root đổi entry khi 02 báo tệp thực sự tồn tại. `core/` xử lý state/input/collision/perception/save.

## Tọa độ nhà / target

`TARGET_ANCHORS` trong contract là ID và world anchor chính xác. Nhà x[-6,6], z[-7,7]; phòng khách z[0,7], phòng ngủ trái phía sau, kho phải phía sau, bếp x[1,6] z[-12,-7], lối hông x≈7, hiên z7..9/sân z9..14. Có thể tinh chỉnh khi 03 báo va chạm nhưng phải cập nhật một chỗ trước khi bake content.

`TARGET_ACTIONS` là bảng exact actions cho descriptor03, đã đối chiếu mọi direct interaction NIGHTS (gồm courtyard.listen mới). Observe shine/extinguish/relight/turn vẫn do perception, không tạo nút giả để vượt điều kiện. Core E ưu tiên action của step hiện tại nếu target khớp; cửa còn khóa dùng unlock trước. UI có thể gửi action cụ thể nhưng chỉ trong actions của target.

Spawn eye[0,1.6,3.8], yawπ nhìn +Z tới cửa trước. Door front[0,1.05,7], bedroom[-3,1.05,0], storage[3,1.05,0], kitchen[3,1.05,-7], side-gate[7,1.05,7]. Front/storage khóa bằng item cùng ID `front-key`/`storage-key`; **giữ chìa trong inventory sau mở khóa**. Khóa→mở khóa→khóa→mở khóa dùng lại chìa đã nhặt, không tiêu hao và không softlock. Chỉ khóa khi panel đã đóng.

Targets phải gắn object thật, dùng object.getWorldPosition cho tương tác động. `position` là anchor/đối chiếu. Collider Box3 dùng thân người bán kính≈.23m; core kiểm tra cao/thấp và cắt quãng bước. Reach2.2m từ camera tới object, cone ngắm và raycast chống tương tác xuyên tường. `occluders` chỉ opaque geometry thực (không label, trigger, beam, kính trong); giữ array identity. Mở cửa/drawer: cập nhật panel/handle/collider/occluder cùng update(), không dùng hộp kín chắn doorway.

## Gameplay/state/content

Một `GameState`: phase, night/stage, completedNights, torch, doors/lights/drawers, inventory/evidence/flags, figure, playtime. UI/world/rig không viết ngược. Phase playing mới nhận gameplay/drain/timer; pause/inspect/journal/menu/dead dừng chúng. Blur/lost focus xóa phím đang giữ. Chuyển đêm giữ evidence/nights đã kiếm được; retry từ checkpoint thật, không xoá đêm trước.

`NightDefinition`: start effects, steps có objective,target,action,requires,effects; trigger observe dành cho nhìn/chiếu/tắt-bật/quay lưng/chờ thực tế. Core đánh giá illuminated bằng spotlight thật (on,charge,range,cone,lens direction,occlusion) và looking/away bằng camera, dwell theo giây playing. Không thay actor bằng subtitle. 01 dùng các loại Condition/Effect đã công bố; nếu cần thêm, gửi delta qua00 trước. Mỗi step rõ ID; stage chỉ tăng đúng thứ tự sau hành động/quan sát hợp lệ. Không ép số tài liệu toàn cục.

Tương tác nền hoạt động ngoài step: cửa mở/đóng/khóa/mở khóa, switch đèn nhà, drawer/cabinet, nhặt cell/key, photo/document, phone/radio/altar/peek/listen. Hành động trả ActionOutcome (ok/message/sounds/voices/inspection), main phát audio/UI. Night cuối cần hành động/evidence có thật để effects ending; không tự thắng theo thời gian hay Next. Cửa nguy hiểm có cảnh báo trước, sai lựa chọn chết/retry công bằng; 01 đánh dấu warning trong bước liên quan.

Safety delta: mở `front-door`/`side-gate` chỉ an toàn khi flag `exterior-safe=true` do bước đã kiếm được đặt. Nếu chưa safe và cửa không khóa, lần mở1 chỉ cảnh báo (voice ub-door-bay-warning); lần2 mới chết, cửa vẫn đóng. 01 đặt/reset flag theo từng đêm trước route ra ngoài. Resource keys luôn giữ; cell mới là vật tiêu hao. Root audio dùng cue(id,position?) S1, map semantic torch-click→flashlight-click WAV, battery-replace→battery, footstep→tile-step, door-open/close→door-creak; URL tương đối BASE_URL/document.baseURI cho file://.

Pickup delta chính xác cho01/03: cell vật lý có `flags['picked:'+night+':'+targetId]`; thiếu/false = còn, true = đã lấy/ẩn trong đêm đó. Đổi đêm dùng prefix night mới, không xóa evidence/flags cũ, không reset bằng world.update. Key ẩn khi `inventory.includes('storage-key'/'front-key')`, giữ qua các đêm và mở khóa; Effect item cũng đi vào cùng inventory, không cần flag khác. Photo/document không biến mất sau inspect. Base action take battery cấp1 cell và đánh dấu picked; nếu authored step cùng action/target có Effect cells thì count đó THAY award mặc định, không cộng hai lần. Không thêm Effect cells cho pickup thông thường nếu không cần. Nếu lấy món cần cho step sớm hơn, core công nhận đã kiếm được khi tới step và không cấp resource lần nữa. Effect cells từ stash/search khác chỉ chạy một lần theo stage đã lưu; 03 không cấp resource từ animation/update. Main chỉ áp dụng night.start khi bắt đầu đêm mới, không chạy lại khi Continue/retry.

Torch ban đầu off, charge1, cells0; F toggle có timestamp và click, zero không sáng. R chỉ khi có cell đã nhặt, tiêu thụ1 và charge1; không tự cấp pin từ UI. Drain theo playing time. Có cell vật lý3điểm, reset supply từng đêm và start charge tối thiểu an toàn khi chuyển/retry để không softlock; số drain là tuning, không canon bắt buộc. Room light state hoàn toàn độc lập. Tiếng footsteps dựa chuyển động thực.

Save `chu-bay-save-v1`/settings `chu-bay-settings-v1`; product uncle-bay/version1, tách saveV1/V2. Parse và validate trước Continue, chuẩn hóa phase playing. Lưu earned checkpoint sau bước hợp lệ/đêm; giữ pin/inventory/evidence trung thực, retry về snapshot checkpoint. Không nhận completedNights không prefix hoặc night vượt12; không nhúng debug bypass/teleport.

## Thứ tự tích hợp / kiểm chứng

S1 contract →00/root thông báo01/03/04/05; 02 unit RED→GREEN pin/pause/key/ordered nights/save/retry. S2 main thật +house+hand, root đổi entry; source noEmit riêng và ảnh thật/actual input. S3/S4 root độc quyền build/package; unit pass không chứng nhận route12đêm hay binary. V2 dừng theo pivot, không ghi hoàn tất.

## Kế hoạch thực hiện 02

- [x] S1 ghi/đọc lại contract, strict typecheck riêng, thông báo00/root.
- [x] `tests/uncle-bay-state.test.ts`: RED pin/pause/depletion/cell, khóa/key, night order/save validation/retry. Giữ chìa regression RED→GREEN theo delta root.
- [x] `core/state.ts`: authority và checkpoint; `core/rules.ts`: authored conditions/effects và outcome. GREEN các rule tests.
- [x] `core/player.ts`: FPS1.6m/crouch/mouse/di chuyển chia bước chống xuyên collider; `core/perception.ts`: reach/cone/occlusion và lens illumination. Có regression thoát collider cửa động vừa đóng chồng người, không đi sâu xuyên tường.
- [x] `main.ts` đã ghi/đọc lại và báo00/root15:20: renderer exposure cố định, focus/phase, audio/subtitle, save+retry, callbacks/UI; chờ module owners xuất để tích hợp thực tế, chưa claim render.
- [ ] Đọc lại source/noEmit isolated; first-render actual input khi03/04 xuất module; báo lỗi/gap và source stable, không dùng unit pass thay actual12nights.

15:21 kiểm chứng02: `npx vitest run --config vitest.uncle-bay.config.ts tests/uncle-bay-state.test.ts` PASS9/9; strict tsc phạm vi contracts/core/tests exit0. Full `tsconfig.uncle-bay.json` hiện chưa qua vì dependency world/flashlight/ui và NIGHTS/EVIDENCE đang được owner triển khai; không dùng các kết quảV2 làm bằng chứng mới.

15:27 delta: NIGHTS/EVIDENCE đã có; own state15/15 PASS, strict contracts/content/core/state-tests tsc exit0. Rule component preflight chạy toàn12đêm bằng actions/conditions mockperception, không phải route render/actual input. Startup audio regression kiểm unpause→start→night-start→authored knock/voice. Main dùng root getVoiceDuration(id)+.2s cho subtitle FIFO. Effect evidence mới mở trang đúng của bước; inspect ngoài bước chỉ đọc lại evidence đã kiếm được, không tiết lộ lời chứng tương lai. Content QA đang1đỏ do assertion không chấp nhận rest làm hành động ending dù authored sleep có nhiều prereq; đã báo00/05 xem tiêu chí, không sửa ngoài lease.

15:28:50 state16/16 PASS sau coverage TARGET_ACTIONS, N09 mới dùng courtyard.listen đã bổ sung. Chưa có module world/UI ở lần đọc gần nhất; rig04 đã xuất source. Chưa có ảnh main tích hợp hoặc route thật.

15:35:29 state18/18 PASS, strict contracts/content/core/state-tests exit0. Main gửi state copy cho UI để phase trước không alias state live; có regression phase/battery snapshot. Chọn target theo tâm ngắm trong các ứng viên reach/occlusion hợp lệ, không theo arrayorder (regression door-gap/front-door). UI factory đã có, world/index chưa xuất ở lần đọc15:35; isolated full noEmit/ảnh main còn gate world (và UI lỗi type đã chuyển owner04). `core/check-integration.mjs` đã syntax-check; chỉ dùng actual product entry/native input, chưa chạy khi entry còn Elias.

## M2 — first integration source thực tế

Root đã đổi entry tiếng Việt sang `src/uncle-bay/main.ts`; world50124bytes15:45:33 đã đọc. `node src/uncle-bay/core/check-integration.mjs` exit0: Begin→playing, phímW, F làm UI off→on, mouseup/down đổi framing, Esc→paused,0pageerrors. Năm ảnh và report tại `src/uncle-bay/core/integration-evidence/`. Đã xem ảnh house/door/roof và handtorch thực, chưa duyệt grip vì hand rất tối; đã chuyển03/04/root đánh giá readability, giữ nguyên fixed exposure/corecollider.

Native audio observation: tám URL mở đầu trả200; decoded/scheduled voice4.764s, knock2.25s, click.16s và4ambience loops ở AudioContext running. Đây là bằng chứng pipeline khởi động, không phải chứng nhận đã nghe mix/offlinebinary. Hai generic404 console ban đầu đã được trace tối thiểu qua CDP: request favicon.ico404; lưu resource-diagnostic.json, chuyển root asset/entry owner. Chưa thấy failedapp/audioURL. Isolated noEmit tại15:48 vẫnsoleworld/index.ts148 TS2556 (tuple spread), đã chuyển03 qua00. Không build, không full12night rerun, không claim stable/packaged.
