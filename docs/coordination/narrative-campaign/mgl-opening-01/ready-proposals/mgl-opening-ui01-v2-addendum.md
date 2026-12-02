# MGL-OPENING-UI-01 — Addendum v2: readiness thật, replay một CS1 và mask an toàn

Lead `04`, UUID `01a225c9-2fc0-78b2-9e52-c0f2bae93ca7`; 2026-12-01. **READ-ONLY PROPOSAL, chưa PRE/PASS hoặc quyền implementation.** Chỉ tạo tệp `/tmp/mgl-opening-ui01-v2-addendum.md`; UI v1 giữ byte-exact. Authority duy nhất `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`, Freeze7 ACTIVE; không source/docs/spec/assets/test write, Claude, browser/render/capture hoặc subagent. Không actual-render/VO/Gate/VIS PASS; P1 torch/contact/visual vẫn mở.

## 1. Binding và phần thay v1

| Đầu vào đã đọc | SHA256 |
| --- | --- |
| UI v1 `/tmp/mgl-opening-ui01-proposal.md` | `38c9d3aada41830603faad4c73317431f04f4a200d5c7f1628aed90506e4f2c3` |
| Runtime v1 `/tmp/mgl-opening-runtime01-proposal.md` | `06cd3a29b80bdc2ef4c363a8cd3a879e86325fa0435be5be0e4bd06d27b674f1` |
| Runtime v2 `/tmp/mgl-opening-runtime01-v2-addendum.md` | `52db9d40c762ab156895e242a8e7caf943ea89e034386c61a36d89d419e99cab` |
| Producer01 v4 `/tmp/mgl-cs-data01-proposal-v4.md` | `00c0d2b968e3f9f938f69ddc57ab90cd234ec973de2cae438fcc51a738a50b7a` |
| Freeze7 manifest `docs/coordination/audio/mgl-audio-01/source-freeze-7-audio-manifest.json` | `d6866c6902d96b5d438c2f4d160113e0dcc76087c4680ebde501bd52a559f472` |

V2 thay điểm keyboard-skip và replay còn để mở trong UI v1, chốt semantics readiness mà runtime v1 yêu cầu; mọi ràng buộc UI/viewmodel-only khác giữ nguyên. Trạng thái outline chưa READY trong UI v1 là lịch sử: đầu vào01v4 xác nhận literal opening đã qua review riêng, nhưng API/producer/runtime/UI/media-B vẫn chưa được phép triển khai. Không chép literal hoặc tạo catalog mới. Bind một board `cs1` gồm đúng ba cue `cs-text-01-opening-a`, `cs-text-01-opening-b`, `cs-text-01-a`, lấy qua producer01v4 có canonical/earned guard; UI không import content/core hoặc suy quyền từ RunState/save.

## 2. Exact contract delta xin PRE A02 trước consumer04

Chỉ thêm các member dưới đây vào interface tương ứng trong `src/ma-giau-lac/contracts.ts`; không thay GamePhase/GameSettings/RunState/SaveData/GameAudio. Ba text types của01v4 do02 append đúng bản riêng, không định nghĩa bản UI cạnh tranh.

| Interface | Member bổ sung chính xác |
| --- | --- |
| `UISnapshot` | `presentation?: Readonly<{ sessionId: string; subtitle?: Readonly<{ cueId: string; text: string }>; caption?: Readonly<{ cueId: string; text: string }> }>;` |
| `UISnapshot` | `canReplayOpening?: boolean;` |
| `UICallbacks` | `onSkipPresentation?(): void;` |
| `UICallbacks` | `onReplayOpening?(): void;` |
| `GameUI` | `isPresentationReady?(): boolean;` |
| `FlashlightRig` | `setViewmodelHidden?(hidden: boolean): void;` |

Optional chỉ giữ hợp đồng additive để02 typecheck xanh trước consumers. Consumer04 sau PRE phải cung cấp method readiness/mask thật, không stub/no-op. `canReplayOpening` thiếu mặc định false; callback thiếu không được render nút giả. C02 chỉ activation sau khi cả dependency thật và PRE/handoff đã đủ, không dùng optional chaining làm thay kiểm readiness.

## 3. isPresentationReady(): query DOM của session vừa mount, không vòng phụ thuộc

**No-argument signature được giữ nguyên theo runtime v1.** Nó trả tình trạng của presentation trong lần `ui.update()` gần nhất; không nhận ID, cấp owner, start media, focus, mutate phase hoặc chạy callback.

- Preflight tĩnh của02 chỉ kiểm method/callback/rig capabilities tồn tại; **không yêu cầu query trả true trước mount**. Sau accepted request, effect `prepare-media` giữ input, đặt camera/mask và `ui.update({ ...snapshot, presentation: { sessionId } })` đồng bộ, rồi mới query. Main kiểm generation/session vẫn hiện hành trước và sau query; không suy no-argument method thành xác nhận một token cũ.
- Chỉ true khi tất cả đúng: UI chưa disposed; root/panel/Skip còn connected và thuộc đúng root/container; có `mountedSessionId` không rỗng khớp exact sessionId của snapshot active cuối; panel đã visible, không nằm dưới hidden/inert/aria-hidden ancestor; Skip là button đang enabled, tab-focusable, có accessible name và named click listener đã bind; `typeof callbacks.onSkipPresentation === 'function'`; layout target Skip ít nhất44×44 CSS px; focus Skip đã thành công đồng bộ ở entry. Không hardcode true từ việc markup string chứa chữ Skip.
- UI commit mountedSessionId chỉ sau dựng/hiện đúng lớp và focus entry thành công, không ngay lúc nhận request. `isPresentationReady()` chỉ đọc điều kiện hiện tại; không tự sửa DOM hoặc gọi focus để biến false thành true. Trước first presentation update, sau update bỏ presentation, root/panel/Skip bị detached/ẩn/disabled, callback thiếu hoặc sau dispose đều false.
- Sau async chuẩn bị, main phải recheck generation/session và query DOM ngay trước `media-ready`. False/throw vào cùng error-unwind/paused path của02; không phát media/receipt, không chờ một logo. UI không tự phát `media-ready`; query true chỉ là **UI capability của session đang mount**, không chứng minh camera/mask đã đúng hoặc audio đang running.
- Preparing vẫn giữ hình 3D shotA và Skip ngay; UI không await audio hoặc rAF. Deadline5s/Start budget30s, một media clock, return/restored và no-catch-up là authority runtime v2, không UI timers hoặc thời lượng chữ tự đặt.

## 4. Replay, focus và input đúng một đường

Chỉ thêm nút pause `Xem lại đoạn mở đầu`, `type="button"`, `data-ui-action="replay-opening"`, sau Retry và trước Menu để giữ Tab đầu tới Retry như cũ. Nút chỉ hiện khi phase paused, không presentation, `canReplayOpening === true` và callback là function. Click chỉ gọi `onReplayOpening()` sau guard; không nhận introId, liệt kê màn sau, đổi phase, reset cửa/torch hoặc tự gọi onResume. Main cung cấp flag theo live earned-CS1 + current-context proof; Continue/cold reload không tự được quyền. Flag false vì shot proof chưa có nghĩa là replay chưa hoàn tất, không phải UI đã cung cấp đủ CAM02.

- Một Skip node được tạo một lần trong createUI, giữ identity qua frame/cue/session. Lần vào session mới focus một lần; update cùng session/cue không replace node, không gọi lại focus/aria-live mỗi frame. Không để lastPhase loop focus menu/pause trong presentation. Tất cả panel/HUD/prompt/toast cạnh tranh hidden; nền lớp mới transparent để world thật vẫn hiện, không màn đen/card truyện/slideshow chữ.
- **Thay UI v1 §4.3:** main capture là đường skip bàn phím duy nhất cho fresh Esc/Enter/Space và consume default/propagation + matching keyup/quarantine như runtime v1/v2. UI không thêm keydown skip riêng và không để native synthesized click kích lần hai. UI chỉ xử lý pointer/click/assistive activation của button, kiểm active mounted session/not-disposed và consume để không lọt canvas. Tab vẫn điều hướng trong presentation với Skip focusable; main giữ quyền focus/input trap và quarantine, không chặn navigation bằng cách disable button.
- UI không tự quyết exit focus. Khi presentation được bỏ, suppress auto-focus phase cũ trong chính transition ấy; main commit phase/focus dưới generation guard theo OpeningExit runtime v2. Để giữ API tối thiểu, main được dùng hook DOM ổn định trong overlay do chính main tạo: `[data-ui-action="replay-opening"]` và hook Resume hiện có `[data-ui-action="resume"]`; selectors này là binding chung UI/main/check-ui/05, không tra nhãn text. Replay click có thể focus chính button đồng bộ trước callback để main giữ origin ref.
- Main restore replay-origin còn connected/visible/enabled cho completed/skipped replay, nếu mất thì Resume. Blur/hidden/media/clock/timeout/frame-gap lỗi luôn Resume/paused; menu/superseded/stop không focus phiên cũ. New-run completed/skipped focus canvas. Các đường này không auto onResume/unpause/request-lock; main theo policy runtime v2, không dùng focus canvas làm chứng nhận pointer lock.
- `ui.dispose()` có disposed guard, dọn named listener/timer, mounted session/cue/focus refs và root đúng một lần; update/toast/click đến muộn không dựng lại DOM, focus hoặc gọi callback. Query sau dispose false, repeated dispose an toàn.

Chữ dùng textContent từ board/cue active, không timer riêng; muted/volume0 không ẩn phụ đề cần thiết. CueId/text không đổi thì không announce lại. Caption trẻ chỉ main gửi từ real approved B06 event cùng media clock, không suy từ shot/plan/06A Promise resolve hoặc dùng noise làm tiếng trẻ. GameAudio sáu cue hiện tại không có VO/child/media-clock API: **B06 chưa approved, không thêm method/asset URL/clock/event schema giả vào addendum này.** Reduced-motion = settings hoặc OS; UI mới không entrance wait/fade bắt buộc. Font/palette/menu/HUD giữ nguyên; Skip/replay focus-visible, target tối thiểu44×44, caption wrap ở màn hẹp, không network/emoji.

## 5. Mask chỉ Mesh, snapshot đủ descendants và restore đúng

Giữ đúng API một method `setViewmodelHidden(hidden: boolean)` đã nêu. Tập M lấy recursive toàn bộ descendants của `mgl-right-hand-torch-rig` sau khi dựng hoàn chỉnh, chỉ `THREE.Mesh`, loại bằng identity mọi beam mesh do rig sở hữu (hiện có đúng `torch-dust-beam`, không loại bằng regex/name prefix). Gồm cả mesh lồng dưới powerSwitch, `right-thumb` và glass dưới `torch-lens-origin`; không chỉ direct children. Không ẩn Group/Object3D parent.

- true đầu: lưu cặp reference + original visible của từng mesh trong M rồi chỉ đặt visible=false trên M. true lặp giữ mask gốc, không chụp lại các false vừa đặt. false: restore đúng từng giá trị mixed trước phim rồi bỏ mask; false khi chưa acquire/false lặp không làm gì. Một presentation owner, không nesting tự suy.
- cancel/skip/completed/abort đi qua same main unwind gọi false trước mở input/ACK restored. Mask restore lỗi giữ paused/error owner, không ACK giả. Replay acquire mới chụp mask mới sau lần trước đã release. UI/rig không tự resume vì nhận false.
- Dispose khi đang hidden phải release/clear mask để không giữ refs/visibility tạm rồi thực hiện resource dispose hiện hành đúng một lần; dispose lặp, true/false gọi muộn sau disposed là no-op và không hồi sinh rig/light. Không thêm GPU resource/listener chỉ để mask.
- Mask tuyệt đối không ghi `group.visible`, lens/light/target/beam.visible, light intensity, beam uniforms/scale, material visibility/opacity, transforms, geometry/camera/FOV/battery/torch state hoặc occluders/world. Group -> lens -> glass/SpotLight/aim-target/beam hierarchy, IDs và parent refs giữ nguyên. Main hold cả flashlight.update (dt0 cũng có mutation) theo runtime v2; không fake phase menu/ending hay off torch để che tay. Đây không sửa/đóng P1 geometry/contact/visual.

## 6. Files, consumer delta và acceptance nhỏ sau được phép

02 sole writer `contracts.ts` trước; 04 sau đó chỉ `ui/index.ts`, `ui/style.css`, `ui/check-ui.mjs`, `flashlight/index.ts` và mới `flashlight/presentation-visibility.test.ts` dưới `src/ma-giau-lac/`. Không sửa flashlight/geometry.ts hoặc contact/composition expectations. 02 sau handoff04 mới sửa main.ts để consume query/mask/replay flag/callback và DOM focus hooks; core/opening tests do02. 05 owns `tests/e2e/ma-giau-lac/opening.spec.ts`/UI DOM tests và Start helpers; không04 ghi hộ. Consumer inventory UI v1 giữ nguyên, thêm GameUI readiness ở contracts/UI/main/check-ui và replay DOM hooks ở UI/main/check-ui/05. Không import01 producer vào UI hoặc06 audio vào04.

Các bài dưới đây là **đề xuất, chưa chạy/tạo**:

1. Three.js/Node Vitest mask: recursive nested meshes gồm glass/thumb/switch, mesh vốn false, beam on/off; true×2/false×2; acquire→cancel→acquire; dispose while hidden×2/late calls. Assert mọi mesh M khôi phục exact flags; Group/lens/light/target/beam identity/visibility/intensity/transform/beam uniforms/getLensPose không đổi do mask; resource disposal không nhân đôi. Giữ nguyên existing flashlight/composition tests, không coi chúng là thị giác PASS.
2. `check-ui.mjs` chỉ static contracts/semantics: readiness method không constant/no-op; references snapshot.presentation/canReplayOpening và callbacks skip/replay; Skip/replay/Resume hooks, type button/aria labels/live vùng cue, focus-visible, CSS target44, OS+settings reduced-motion, transparent presentation, offline/no emoji. Regex chỉ là smoke guard, không chứng minh function readiness đúng hoặc ảnh/âm đạt.
3. UI DOM/component QA05 sau implementation: query false trước mount/missing callback/detached-hidden-disabled Skip/disposed; true chỉ session đang mount hợp lệ và focus Skip; unset→false; stable node/focus12 frame; chỉ một aria update mỗi cue; replay button absent/default-false/true; completed/skip replay về đúng button vẫn paused, lỗi về Resume, stale callbacks sau menu/stop không focus. Nếu cần browser harness cho DOM thì05 xin đúng scope sau freeze; không thêm jsdom dependency hoặc giả DOM true-path trong Node để nhận real readiness.
4. Native QA sau C02 activation theo05/runtime v2: fresh skip frame1/prepare/mid/near-end bằng Esc/Enter/Space/click, initiating held/repeat không skip/leak/double; caption event truth muted/volume0, narrow target44, reduced-motion, no overlay stack, dispose/start-stop. Full typecheck/npm test/UI checker/diff-check và hashes theo Root sau thaw, ghi lệnh/Exit thật. Không chạy test/browser/ảnh trong lượt addendum này; không thay native/visual/audio proof bằng static smoke checks.

Thứ tự binding: exact PRE/ledger +02 additive types xanh →04 implementation thật/UI+mask+readiness checks →02 main consume và B02/C02 theo dependency runtime v2. Producer01v4,03 door prep/shot proof,06 B media plan/API/implementation phải đủ trước C02. Không coi hợp đồng unused hoặc query true là permission kích hoạt opening; không tự mở full campaign/tám phim hoặc làm receipt/save credit.

## 7. Hash guard và STOP

Đã kiểm trước viết bằng Python integer: Freeze7 **44/44 SHA256 + mtime_ns + size**, source inventory **31/31**, năm input hashes ở bảng giữ nguyên. Guard sau chỉ ghi addendum và readback sẽ báo trong tool result; không roundtrip nanosecond qua JavaScript Number. Đây là guard đọc, không test Exit0 hoặc nghiệm thu runtime. Chỉ file addendum này được tạo; v1 được bảo toàn. **STOPWRITE / STOPRUN bàn giao Root gom exact PRE; chưa PASS, chưa tự triển khai.**
