# BUILD-V2-04 — UI stable / bàn giao 00

Ngày 2026-11-29. Áp dụng CONTRACT GO của 00, src/contracts.ts và V2-CONTRACT.md, gồm delta awaitingWake. Chỉ thay đổi src/ui/; không build/dist/package, không sửa contract/gameplay/world/Electron.

## Module và dữ liệu
- Giữ export `createUI(container, callbacks): GameUI`; DOM/CSS độc lập engine, không CDN/font/fetch ngoài.
- Menu ghi 0.2.0, help có Space jump, E interact/climb, G gravity khi được mở, lens/reflection và cơ chế môi trường. Settings vẫn do runtime lưu ở tfd-settings; UI không đụng save/key/settings storage.
- `hideHUD` ẩn toàn bộ gameplay HUD; `awaitingWake` cũng chặn HUD/skip cinematic. Không tự đứng dậy, không tự đếm delay. `controlsHint` hiện đúng chuỗi runtime; khi awaitingWake và hint đã có, affordance gọi onInteract.
- Sau intro phòng trắng, prompt tương tác do runtime cấp trong phase playing có nút essential riêng; không bật lại gameplay HUD và không tự chạy lời thoại/choice.
- Objective/progress/total/resource lấy snapshot. Resource bar dùng tỷ lệ runtime cấp; label giữ nguyên đơn vị (water có m theo runtime). Journal chỉ giao snapshot.journal với save.collected.
- Chương temple có nút Jump/Climb/Toggle gravity chuyển thẳng tới onJump/onClimb/onToggleGravity; runtime kiểm tra support/unlock/va chạm.
- Choices giữ nguyên ID/label/description từ runtime, keyed DOM giữ focus. Không lọc machine8, First11 hoặc erase/sacrifice/loop theo truth/compassion/evidence.

## Cinematic và finale
- Không tạo clock, requestAnimationFrame, camera hoặc pose trong UI. Letterbox/subtitle/ending cue chỉ trình bày snapshot; cinematic/credits không mở pause modal.
- Native input Space/Enter trên nút UI không truyền thêm xuống shortcut gameplay. Skip cinematic chỉ gửi một lần trước khi event/time/phase chuyển; awaitingWake không được skip thay hành động đứng dậy.
- Credits hiển thị lines/elapsed/duration runtime, không auto-scroll/animation bắt buộc. onSkipCredits riêng, chặn bấm lặp; UI không tự chuyển post-credit.
- Post-credit chỉ hiển thị message của stage hiện tại, không đưa sẵn hai thông điệp tương lai. Không fetch video; world sở hữu phone/playback. Có URL blob/data video thì ghi nhãn local recording; thiếu thì giữ fallback trung thực từ snapshot.
- Modal THE END chỉ hiện khi runtime gửi phase ending, sau post-credit. Chỉ nhánh loop có Return to the city → onContinueLoop; tuyệt đối không gọi onStart. New Story có xác nhận thay save; runtime sở hữu việc giữ run/history/evidence/settings.
- destroy dọn timer toast/listener/DOM/dialog; không dispose canvas, world hoặc save. Reduced motion tắt transition UI; runtime chịu camera/audio/motion gameplay.

## Kiểm chứng đã chạy
- RED đầu: checker V2 bắt hideHUD không được UI cũ tuân thủ. Regression bổ sung bắt skip còn hiện lúc awaitingWake và skip bị ẩn sau khi người chơi đã đứng dậy; đã sửa và GREEN.
- `node src/ui/check-ui-v2.mjs` — PASS/exit 0 trên Chrome headless. Kiểm delayed/manual wake; prompt trắng; callbacks jump/climb/gravity; machine8/First11/final A-B-C đầy đủ với flags 0; 120 update giữ slider focus; 60 update giữ choice focus; restore opener; collected-only/safe document text; credits skip không double; post-credit message đúng thứ tự; loop không gọi New Game; destroy.
- Checker dùng fixture V2 riêng để kiểm presentation/callback, không sửa save thật hoặc coi fixture là hành trình đã chơi.
- `node src/ui/check-ui-v2.mjs --source` — PASS cả fixture và source thật http://127.0.0.1:5174/; canvas/menu → New Game → HUD ẩn khi chờ → hint runtime → Enter trên Stand up → skip intro → city1 HUD. Có pause/settings/resume/journal, reducedMotion giữ qua New Game, không pageerror. Profile trình duyệt kiểm tra là tạm riêng.
- NoEmit riêng UI sau thay đổi cuối: `npx tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution bundler --lib ES2022,DOM,DOM.Iterable src/ui/index.ts src/ui/styles.d.ts` — exit 0.
- Đã xem ảnh source awake/stand/city và fixture finale/credits. Small-window kiểm 800×600 (HUD vật lý không che stamina/resource) và menu 375×812; không horizontal overflow ở kích thước đã kiểm.
- Ảnh V2 trong thư mục này: v2-source-menu/awake/stand/city/settings.png; v2-check-settings/temple-hud/finale/credits.png. Tách khỏi bằng chứng V1.

## Gaps và phụ thuộc lúc bàn giao
- Ảnh v2-source-awake.png hiện thấy thành phố trong khi awaitingWake, chưa đen hoàn toàn. UI đã ẩn HUD; 02/03 cần hoàn thiện black/waking camera/actor. Không dùng màn đen UI để giả hoạt cảnh world.
- Source smoke mới xác minh luồng UI tại city1; chưa đi thực từ city tới station hoặc qua 12 chương. Chưa xác minh bằng actual gameplay ba ending/cinematic, credits→post-credit, loop về city giữ history, world animation khi cinematic và pose không reset. Các callback/phase presentation đã kiểm ở fixture; actual journey thuộc 02/03/05 và root.
- Lượt noEmit toàn repo đã chạy: lỗi world còn theme V1, thiếu surfaces/palette V2 và fixture tests/e2e/v2/physical.spec.ts thiếu WorldContext mới; không có lỗi UI. Đây là trạng thái module song song, cần 00 kiểm lại sau owner bàn giao.
- Lượt npm test đã chạy: 42 pass / 11 fail. 9 scene assertions V2 của 03 đang RED; gaze occlusion assertion của 02 RED; content assertion của 05 đòi mọi line dài >5 ký tự nên bác câu canon ngắn “No.” ở chương12. Không tự sửa source/test của owner khác hoặc kéo dài lời thoại canon để qua test.
- Chưa build/pack/app installer V2, không có lệnh ghi dist đang chạy. Root giữ độc quyền bước này.

## Mốc
- First module integration + checker: đã xuất và pass trong phiên này.
- UI stable theo contract và smoke city source: đã bàn giao; báo lỗi tái hiện về 00 để sửa đúng owner.
- Chưa nhận toàn game/cinematic production hoặc packaged journey đã hoàn tất.
