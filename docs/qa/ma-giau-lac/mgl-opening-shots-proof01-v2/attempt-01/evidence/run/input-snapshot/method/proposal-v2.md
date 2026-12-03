# MGL-OPENING-SHOTS-PROOF01 V2 — Chín ảnh camera tĩnh CS1

03 · 02/12/2026 · **READY_FOR_PRE, PROPOSAL ONLY.** Chỉ ghi `/tmp`; không source, tests/compiler, probe, browser, render hoặc Claude. Nguồn duy nhất `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`. Giữ nguyên V1 SHA `ec7d524d7fd5e75642726840443a8dc63f9791dd77564d5926c61182ef8eaafe`; V2 thay phạm vi execution của V1, chưa được duyệt hoặc thực thi.

## 1. Phạm vi nhỏ và tiêu chuẩn không thay đổi

Chỉ xét **ba STATIC fallback A/B/C**, ba viewport CSS, DPR input1: **9 cases/9 PNG gốc**. Sáu candidate profiles cũ chỉ là tài liệu nền; không kiểm/certify primary, micro-pan, DPR2, portrait/ultrawide hoặc replay. Các phạm vi đó giữ **OPEN**, không được thừa hưởng kết quả V2.

Đích của người dùng giữ nguyên: hình có ý nghĩa, đọc được đường/bánh gãy/cổng-đèn khi F-off, đúng tỷ lệ/tiếp đất, không cắt/xuyên hoặc lộ spoiler; mốc/sờn, viền mực toàn cảnh, cel-shading phẳng, chiaroscuro và sepia→đen. **Chỉ giảm số cấu hình, không hạ chuẩn thị giác hoặc hứa chứng minh visibility bằng sampling.** Không thêm generic polygon-occlusion engine.

Kết luận tối đa là **COMPONENT_STATIC_CLEAR cho từng case/profile đúng phạm vi**. Hai người03 và Root phải tự mở đủ chín ảnh; chỗ không chắc chắn vẫn OPEN. PNG component không là actual main/gameplay/native opening. Sau C02 còn bắt buộc ảnh actual main và QA riêng theo AGENTS; không gửi ảnh cho Claude, không nhận Gate/VO/auditory PASS. Lỗi nhà/cây/nội thất của người dùng chưa được đóng từ các góc cổng này.

## 2. Nguồn dùng chung và policy init đề nghị C02 PRE

Không API production mới. Fixture chỉ dùng public `createWorld`, `createRunState`, `PlayerController`, `createFlashlight`, `createUI`, `createGameRenderPipeline`; **không import main/audio/save hoặc inject state vào main**. Dựng full world, không studio scene, shader copy, đèn mới, exposure/fog/material override, auto-F hoặc worldhide.

Bindings hiện có: render pipeline `637b9a15c819c6cc306a6430d58b23cf34f59ff464db8151e1e4674081d9935c`; world `a4709d668f2bb96313d8ecbcca61849a3ef7a2c636defe1fd730e4fd8960490d`; doors `3a1842ab79f1b12dfa23f17e8a79ee352b610d7f3e655ab87283eb9a58d90952`; UI `79ec62216e7dda4aae7c52e6502498df72e52dd64774425d4a168b5b6959b862`; CSS `5f81fbd43cdfab2a0522cd6c284c1c8bc2a4c3200ab97716903099d25a7e6ec3`; rig `4a0255876b5af6452734f7028ea177aad4a6782621e216e8abc03e72bc73a0a5`. Root cấp manifest/hash đầy đủ trước run; không dùng danh sách rút gọn này thay guard.

**Đây là binding đề nghị để02 đưa vào C02 PRE, không tự nhận main hiện tại đã hold như vậy:**

1. Fresh state public, phase playing; `world.prepareRunDoors(state.doors)` đúng một lần, phải true. Absent/false/throw dừng setup, không fallback dt dương hoặc render world có thể đã đổi một phần.
2. Player reset đúng spawn `(0,1.6,4.4), yaw0,pitch0,crouching=false`. FPS camera giữ pose/FOV/stance; camera phim riêng không di chuyển body. Torch `{on:false,charge:1,cells:0,toggledAt:0,replacedAt:0}`.
3. Một lần `world.update(0,{state,time:0,peekingDoorId:null})`, scene matrices; một lần rig.update với phase playing/time0/không đi-chạy-cúi/reducedMotion=true và occluders thật; sau đó `rig.setViewmodelHidden(true)`. Xác nhận light invisible/intensity0 và beam invisible; không ẩn group/lens/light/target thay mask.
4. HOLD sau init: không gọi world/player/rig update trong các case. Lights, doors/Box3/actions, FPS và torch giữ nguyên; chỉ camera phim, resize và UI fixture đổi.

Constructor gate light4.0 khác giá trị sau update theo base9.5+hai sin tại phase0.4/0.68. Phải ghi actual light census **sau bước3**, không chụp constructor4, tự gán9.5, chọn pha sáng nhất hoặc lọc lights ngoài far. Nếu C02 chọn flicker/cosmetic time/thứ tự init khác thì V2 không tương đương; sửa binding/PRE lại trước execution.

Camera phim unparented, upY/roll0/zoom1; không clone FPS children. Dùng chính `pipeline.resize(...)` và `pipeline.render(camera,{readback:true})`; factory hiện có đồng bộ beauty/normal/near-far và trả final canvas. Không lấy normalTarget/composer.readBuffer làm ảnh cuối.

## 3. Exact chín case

| ID prefix | Position | lookAt tĩnh | FOV dọc | near/far |
| --- | --- | --- | --- | --- |
| AF |(0,1.6,4.4)|(0,.055,2.65)|38°|.035/90|
| BF |(.25,1.6,1.4)|(-1.35,.42,1.08)|44°|.035/90|
| CF |(0,1.6,3.25)|(0,2.85,-1.35)|35°|.035/5.8|

Với mỗi prefix chỉ `-4x3`=960×720, `-16x10`=1152×720, `-16x9`=1280×720; DPR input1. Các ID đầy đủ: **AF-4x3,AF-16x10,AF-16x9,BF-4x3,BF-16x10,BF-16x9,CF-4x3,CF-16x10,CF-16x9**. Không pan/animation/dolly/FOV zoom hoặc tự đổi pose sau failure.

UI/CSS thật: từng A/B/C dùng đúng subtitle CS1 đang có, một đoạn tại một thời điểm; C ghi thêm rect của caption `[Tiếng trẻ đếm ở cuối ngõ]` như **layout fixture**, không giả audio event hoặc ghép thoại đang phát. Mỗi case vẫn một PNG canonical subtitle. Nếu caption rect lớn hơn subtitle hoặc có layout chưa kiểm được thì case OPEN, không thêm ảnh ngoài9 để tự mở rộng run. Đo Skip/focus ring/cue rect thật; UI phải connected, `isPresentationReady()`true, không HUD/prompt/toast/panel khác phủ. Không claim native skip/input hoặc media-clock.

Required để03/Root nhìn và ghi nhận trong ảnh:

- **A:** finite lane patch world x[-.55,.55],z[1.80,2.90],y=.055 trên `lane-packed-earth`; không yêu cầu toàn lane32m.
- **B:** bánh gãy phải `cart-broken-wheel-right` gồm rim+4spokes, điểm tiếp đất và ngữ cảnh rail phải `cart-side-rail-1`; không thay bằng bánh trái. Patch rail cart-local x=.4375,y[.59,.79],z[-.25,.45] phải dùng cart.matrixWorld cuối. Đất y=.055 quanh world wheel center±.45x/z; quan hệ rim–đất phải nhìn rõ. Trục/basket/toàn xe ngoài patch không bắt buộc.
- **C:** cage base/cap/posts/handle thật của `gate-warm-lantern-cage`; glass/flame riêng không thay opaque cage. Cả hood, crossbar, tassel0..6 và phần post worldy[2.75,3.28]; closed-strip hai leaf/planks worldx[-.70,.70],y[2.08,2.40],z[-1.40,-1.27]. Phần chân/leaf dưới y1.95 được crop; lamp/hood/tassels không.

Các tên phải resolve duy nhất. Không được âm thầm thu required set vì ảnh khó thấy.

## 4. Numeric gọn, bảo thủ và các nhánh không đủ chứng minh

Lưu transforms và geometry thực: positions/index/drawRange/groups/material side. Camera P/near rectangle không được cắt opaque triangles; AABB chỉ broad-phase. P còn nằm trong opaque bounds mà chưa chứng minh ngoài solid thì INSUFFICIENT, không suy thiếu một ray hit là ngoài khối. Clip **actual triangles bằng đủ6 homogeneous frustum planes**, rồi divide. Kiểm required bị near/far/canvas cut và margin8CSSpx; whole world CF far5.8 có mép cắt nhân tạo trong viewport thì flag và xem ảnh, không fog-che hoặc tăng far để cứu. Hình học unsupported/epsilon ambiguity thì INSUFFICIENT, không tự bỏ qua. Sau PRE, trước browser, utility clip phải qua các synthetic self-check nhỏ: triangle có ba vertices ngoài nhưng cắt frustum; triangle hoàn toàn ngoài; chạm biên phải ambiguous. Failure dừng setup; đây không là chạy self-check trong tác vụ proposal này.

**Protected:** toàn renderable descendants của `village-house`, `route-marker-well`, `pond-side-verge`, distant-village-hut0..2, gồm altar/tablet/shrouds/alcove/glints/cloth/water; không chỉ origin, collider hoặc normal-visible meshes. Paper gồm hai broad faces localz=±.007 của `map-note` và toàn handwriting0..2; side-edge slab là phần duy nhất được phép xuất hiện.

Để CLEAR protected trong V2, **toàn bộ triangles của tập đó phải ngoài frustum**. Nếu một triangle còn trong/cắt/chạm frustum hoặc không phân loại chắc được: **INSUFFICIENT, case OPEN**, kể cả rail/cổng có thể đang che. Không suy “đã bị che” từ center ray, màu đen/fog, alpha hoặc việc mắt không thấy ở ảnh. Không triển khai polygon splitting/occlusion certificate hoặc render ID/mask riêng. Paper broadface vào frustum là lý do xin pose delta/PRE riêng, không lý do viết engine hoặc ẩn giấy.

Required corners/projection/native Raycaster đa điểm trên bề mặt thật chỉ ghi **diagnostic**: điểm nào lọt khung, mesh hit trước, physical occluder và actual material/ancestor visibility. Không dùng phần trăm sample hoặc một center hit làm visibility proof toàn vật; không gắn near/frustum CLEAR thành “nhìn rõ”.

Brightness chỉ đọc `FinalGameFrame.rgba` của shared factory, kiểm size/byte length/camera/frameSerial và rowOrigin bottom-left. Ghi histogram/percentile `Y′=.2126r′+.7152g′+.0722b′` trên RGB bytes normalized, vùng fullframe và projected required bbox; bbox có background nên **không gọi là isolated subject luminance**. Số này bắt all-black/đối chiếu ảnh, không lux, không art PASS bằng threshold hoặc mẫu pixel sáng. Không lọc ink để tăng số.

Quyết định case cần cả numeric không mâu thuẫn, required nhìn rõ trong ảnh và **03 + Root đều mở PNG gốc, ghi manual judgment cụ thể**: ý hình, tỷ lệ/tiếp đất, che/cắt/xuyên, thiếu sáng, mốc/sờn, ink/cel/chiaroscuro/sepia và UI che điểm nhìn. Không chắc, không mở đủ ảnh hoặc có bất đồng chưa xử lý => OPEN. Nếu A chỉ là mảng đen vô nghĩa thì fail ý shot, không tự tune light/pose. Numeric sampling và ảnh không được dùng để xóa protected-INSUFFICIENT.

## 5. Execution, failures và evidence sau PRE

Hiện Freeze12 và HOUSEQA đang chạy: **không browser/test/probe lúc soạn**. Sau HOUSEQA formal STOP, Root cấp GO riêng và full source freeze thực tế gồm54/41 hoặc successor được kiểm lại;05 không tự dùng số cũ nếu source đổi. Production writers STOP, một Chrome/một worker/retries0; không CPU/GPU QA khác đồng thời.

Đề xuất05-owned fixture HTML/TS + runner/evidence dưới `docs/qa/ma-giau-lac/mgl-opening-shots-proof01-v2/**`, runner `/tmp`; không source/API helper mới. HTML HTTP thật qua existing5174, không route.fulfill, flags/permission bypass/tắtHMR/restart server. Không import main/audio hoặc `window.setState`; fixture chỉ quản các public component riêng. Native browser capture fullviewport, PNG gốc không crop/retouch/relight/đặt annotation. Chín filename khớp chín ID;03 và Root mở đủ9 bản gốc, contact sheet nếu có không thay ảnh gốc. Không gửi Claude ảnh.

Budget đề nghị: setup≤60s, mỗi case≤30s, batch≤6phút; quá budget giữ NOT-RUN/INSUFFICIENT, không tự tăng timeout. Source drift, HTTP/fixture mismatch, console.error/pageerror/requestfailed, external request hoặc GL/context-loss => đóng browser và STOP batch. Một case diagnostic/visual fail có thể được ghi rồi tiếp tục các case độc lập **trong cùng run**, không sửa assertion/scene rồi rerun. Chưa đủ9 case/9PNG/manual reviews thì không nhận whole-scope CLEAR.

Evidence: approved method/version, plan9IDs trước launch; source/harness/config SHA+mtime/size/inventory trước-sau; command/cwd/UTC/wall/actualexit/browser/viewport/navigation; init light/door/FPS/torch snapshots; camera/readback metadata; actual triangle clip/protected findings; diagnostic rays/brightness;9PNG/hash và từng03/Root manual judgment. Cleanup finally restore mask, dispose UI/rig/world/pipeline, DOM/listeners; gọi dispose không tự chứng minh resource/Gate sạch.

Nếu fallback fail/INSUFFICIENT, giữ ảnh/log, chỉ đề xuất exact pose delta để PRE riêng. Chuyển từ primary sang **fallback-only** trong C02 cũng cần policy PRE, không âm thầm đổi spec hoặc mở main. Sau component còn C02 integration + ảnh actual main/native opening/restore/skip theo05/07/08; không audio/asset/pacing20–30s/Windowsfile:// hoặc Gate claim từ V2.

**03 formal STOP sau proposal.** Root có thể copy bản này vào coordination theo lease rồi gửi Claude review method;03 chưa chạy bất cứ kiểm tra/render/capture nào.
