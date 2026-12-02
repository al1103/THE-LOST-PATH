# MGL-OPENING-UI-01 — Đề xuất tối thiểu UI / viewmodel

- Lead `04`, UUID `01a225c9-2fc0-78b2-9e52-c0f2bae93ca7`; ngày 2026-12-01. Chỉ proposal `/tmp`, CHƯA Claude PRE / source / runtime / Gate / visual PASS.
- Authority duy nhất: `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`; SOURCE FREEZE5 giữ nguyên. Không ghi original, source/docs/spec/assets; không Claude, test, browser, capture, render hoặc subagent. P1 torch/contact và Gate 2 vẫn mở.
- Đã đối chiếu AGENTS, TEAM/UUID/profile04/LEASES, README, ARCHITECTURE, GATES, design/plan gốc (các mô tả mỹ thuật cũ bị AGENTS thay thế), CAM02 và source liên quan. Outline OPENING01 v1 chưa READY/PASS: không chép hai câu mới hoặc nhân bản literal vào UI. API dưới đây chỉ để `02` PRE, chưa là hợp đồng được duyệt.

## 1. Hiện trạng và delta nhỏ

`ui/index.ts` có năm panel theo GamePhase; `lastPhase` chỉ focus lúc đổi phase, prompt giữ DOM nếu signature không đổi. `main.ts` dùng cùng `begin()` cho Start/Continue/Retry, Start vào chơi và xin pointer lock ngay; J chỉ toast, chưa có reader/journal hay replay UI hoàn chỉnh. Không nhận đây là cutscene đang hoạt động.

Giữ nguyên menu/HUD, palette, font, button và vị trí hiện có. Thêm một lớp `presentation` trong chính root UI: canvas 3D vẫn nhìn thấy, vùng phụ đề hẹp ở dưới, nút `Bỏ qua (Esc)` ở trên; dùng `.mgl-button` và focus-visible sẵn có. Không dùng nền `.mgl-screen` đang phủ tối gần toàn màn, card truyện, ảnh nền, slideshow chữ hay màn đen thay native 3D. UI chỉ phủ chữ/nút; camera/renderer/shot do `02/03` cung cấp qua PRE riêng.

## 2. Hợp đồng tối thiểu cần 02 chốt trước consumers

Đề xuất bổ sung, không thêm GamePhase/campaign/save field trong UI:

```ts
UISnapshot.presentation?: Readonly<{
  sessionId: string;
  subtitle?: Readonly<{ cueId: string; text: string }>;
  caption?: Readonly<{ cueId: string; text: string }>;
}>;
UICallbacks.onSkipPresentation?(): void;
FlashlightRig.setViewmodelHidden?(hidden: boolean): void;
```

- `presentation` có mặt nghĩa là controller đã cấp độc quyền trình bày; thiếu thì đường UI cũ giữ nguyên. `sessionId` mới cho mỗi lần phát/replay, ổn định xuyên các frame/cue; chỉ dùng cho vòng đời/focus, không receipt tiến trình và không serialize. UI không nhận cả catalog tương lai, không đọc `providedIntros`/clues để tự suy quyền.
- Callback/method optional chỉ cho giai đoạn chuyển hợp đồng giữ strict typecheck xanh trước consumers. Điều kiện start-ready của `02` bắt buộc xác minh callback thật, UI đã sẵn sàng, method viewmodel và camera/audio dependencies hợp lệ trước acquire/receipt. Không phát nếu thiếu, không stub/no-op, không fallback hide group. Snapshot sai/consumer lỗi phải đi qua error-unwind của `02`, không giữ input vô hạn.
- `02` sở hữu Start origin, clocks, input lease, receipt/save/migration, restore pose/FOV/stance, finish/skip/error/replay. UI đọc snapshot bằng `textContent`, không timer riêng cho cue, không gọi progression/save/credit, không tự cấp paper-map/tutorial/checkpoint hoặc nhiệm vụ. `onSkipPresentation()` chỉ gửi ý định tới controller; UI không tự xóa snapshot hay bật phase playing.
- `02` cần PRE riêng kênh xem lại nội dung đã mở, kể cả skip, trước khi nhận đầy đủ yêu cầu CAM02. UI01 không tự phát minh replay eligibility/transcript schema hoặc dùng J-toast hiện nay làm bằng chứng đã có replay; selector/API xem lại là bước phụ thuộc kế tiếp, không đưa spoiler catalog vào hợp đồng tối thiểu này.

## 3. Chữ, âm thật và trợ năng

- Subtitle và caption là hai vùng khác nhau, chỉ chứa cue đang active từ cùng presentation clock của `02/06`; UI không tự suy caption từ shot hay elapsed time. Không lấy `engine-stall`/tone-noise hiện có làm bằng chứng giọng kể/tiếng trẻ đã sản xuất.
- Mọi thông tin bắt buộc vẫn hiện chữ tiếng Việt khi muted hoặc volume=0; không dùng `settings.muted` để ẩn subtitle/caption. Caption âm chỉ được producer gửi khi sự kiện âm tương ứng thực sự có asset/cue đã duyệt và được lên lịch; muted làm im đầu ra nhưng vẫn giữ caption của sự kiện logic ấy. Không gắn caption tiếng trẻ cho âm tổng hợp chưa được duyệt. Chưa có âm hợp lệ thì báo thiếu dependency, không bịa caption để chứng nhận âm hoàn tất.
- `GameSettings` hiện không có `subtitles`; `main` chỉ có extra local field chưa được đọc/lưu. Không mở thêm schema hay toggle subtitle trong UI01. Chữ bắt buộc hiện mặc định; copy lấy từ producer của `01` sau READY/PRE, không nhúng lại nội dung vào markup UI.
- Vùng chữ có tên trợ năng, `aria-live="polite"` / `aria-atomic="true"`; chỉ thay text/announce khi cueId hoặc nội dung đổi, không mỗi rAF. Nút semantic `type="button"`, focus-visible, ≥44 px; chữ wrap trên viewport hẹp, không che nút. Dùng font/token offline sẵn có, không remote/emoji/HTML từ content.
- CSS mới tôn trọng cả `settings.reducedMotion` và `prefers-reduced-motion`; không animation vào/ra hoặc fade chữ bắt buộc chờ. Không thay menu/HUD để tiện áp style. Camera tĩnh/cut/crossfade và giữ FOV thuộc `02/03`; UI không ép chuyển camera.

## 4. Frame đầu, quyền overlay và focus

1. `02` chuẩn bị world/rig, acquire độc quyền và gọi `ui.update()` đồng bộ ngay sau Start, trước await audio/asset hoặc rAF đầu. Lúc mở lớp, nút skip có mặt, enabled và focus ngay; không logo/wait/hold/xác nhận lần hai. Input đã kích Start được tiêu thụ đến nhả phím, nhưng một nhấn Esc mới luôn skip được từ frame đầu.
2. Khi `presentation` active, chỉ lớp này được hiển thị/tương tác/đọc trợ năng; ẩn menu, HUD/prompt, pause/death/ending/toast cạnh tranh. Không để loop theo phase focus nút cũ rồi giành lại focus mỗi frame. Không tự acquire khi reader/pause/modal khác đang sở hữu; `02` xử lý điểm chuyển quyền, không UI tự đóng chúng.
3. `02` chặn Esc trước nhánh Esc pause/resume hiện tại bằng presentation input gate ở capture phase; consume `preventDefault` + propagation phù hợp trước listener player/main. UI xử lý Enter/Space trên nút skip bằng semantic activation hoặc handler ngăn default tương đương, đảm bảo đúng một callback và không click tổng hợp lọt sau đóng. Repeated key vẫn bị consume; không skip lặp hoặc double finish. Pointer/click skip không lọt xuống canvas xin pointer lock.
4. `02` clear held movement/look/E/F/Q/R và quarantine phím đang giữ đến keyup trước khi nhận lần nhấn mới; chỉ `player.clear()` một lần chưa đủ vì listener player hiện vẫn nhận repeat. `player.attach(..., enabled)` và mọi callback gameplay đều dùng cùng input authority. UI chỉ consume thao tác của chính nó; không tự sửa player/door/torch.
5. Focus entry chỉ một lần theo sessionId; giữ nguyên node skip qua các cue/frame. Lúc đóng, UI dọn chữ/active state và listener của mình; controller restore camera/pose/viewmodel + context trước resume. Nếu trả gameplay thì `02` focus canvas; nếu trước là pause/reader thì focus đúng control còn connected/visible, vẫn pause. UI không gọi `onResume`, không tự unpause hoặc xin pointer lock; blur/visibility mất focus cũng không auto-unpause khi quay lại.

## 5. Viewmodel-only: giữ nguyên rig thật và ánh sáng

Cây thực hiện hành trong `flashlight/index.ts`:

```text
player.camera -> mgl-right-hand-torch-rig (group)
  -> mesh bàn tay/áo/vỏ/reflector/emitter/switch + right-thumb -> các mesh ngón cái
  -> torch-lens-origin (lens)
       -> torch-glass-lens (mesh)
       -> torch-lens-spotlight (SpotLight)
       -> torch-aim-target (Object3D)
       -> torch-dust-beam (mesh shader)
```

Hiện `update()` đặt `group.visible` từ phase, rồi `enabled = group.visible && torch.on && charge > 0`; hide group/lens sẽ làm mất SpotLight/beam. Không dùng cách ấy, không hide world/ma/occluders, không gắn beam mới trước cinematic camera.

`04` đề xuất triển khai method trên bằng danh sách tham chiếu mesh bề mặt thu một lần sau dựng rig: toàn bộ mesh dưới group NGOẠI TRỪ đúng object `beam`, gồm glass dưới lens và mesh con switch/thumb. Không reparent/chuyển layer/group, không đổi tên/hình học/cây lens/light/target/beam. Lần hidden=true đầu lưu `mesh.visible` từng mesh rồi đặt false; gọi lặp không ghi đè mask. hidden=false khôi phục đúng từng giá trị gốc (kể cả mesh vốn ẩn), rồi bỏ mask; gọi false lại an toàn. `dispose()` bỏ mask, giữ thu hồi tài nguyên hiện có. Một controller presentation duy nhất được sở hữu mask; không nesting tự đoán.

Không đổi `group.visible`, `light.visible/intensity`, beam.visible/clip/uniforms, lens pose, charge/on, solver/contactCandidates/hull/clearances hoặc geometry. `02` phải giữ ngữ cảnh ánh sáng/rig đúng snapshot khi hold, không gán menu/ending để ẩn tay hoặc dời camera FPS theo shot; hợp đồng freeze/restore rig cần PRE trước main. Đây chỉ là che bề mặt FPS khi dùng camera trình bày, không chữa/chốt P1 torch clipping hoặc thu nhỏ model. Không đổi camera, FOV, pose hoặc battery để làm đẹp cảnh.

## 6. Thứ tự, lease, consumers và kiểm tra dự kiến

Thứ tự bắt buộc: Root/00 chốt phạm vi + PRE `02` hợp đồng → `02` additive contracts và typecheck xanh → PRE/`04` triển khai UI + method viewmodel trong lease → `02` main controller/camera/audio integration tiêu thụ method đã có → `05` cập nhật tests qua Start thật → QA/reviewer. Không activation giữa chừng khi dependencies còn thiếu. Literal mới chờ `01 ↔ 09` và Claude; audio `06`, world/shot `03/07` độc lập nhưng theo contract đã bàn giao. Root ghi ledger/architecture, giữ freeze cho tới limited thaw rõ ràng.

| Owner | File cần chạm sau PRE/thaw | Mục đích |
| --- | --- | --- |
| 02 | `src/ma-giau-lac/contracts.ts`, `src/ma-giau-lac/main.ts` | Optional snapshot/callback/rig API; readiness, input gate/clock/focus/camera restore và Start/Continue/Retry tách origin. |
| 04 | `src/ma-giau-lac/ui/index.ts`, `src/ma-giau-lac/ui/style.css`, `src/ma-giau-lac/ui/check-ui.mjs` | Lớp chữ/skip, focus không churn, reduced-motion, static semantics/offline checks. |
| 04 | `src/ma-giau-lac/flashlight/index.ts`; mới `src/ma-giau-lac/flashlight/presentation-visibility.test.ts` | Method mask bề mặt; test Three.js/Node được Vitest config hiện tại nhận. Không sửa `geometry.ts`. |
| 05 | Mới `tests/e2e/ma-giau-lac/opening.spec.ts`; cập nhật `ui.spec.ts`, `first-slice.spec.ts`, `rendering.spec.ts`, `doors.spec.ts`, `native-door-aim.ts`, `test-support.ts` cùng thư mục | Các luồng đang giả định Start → canvas focus ngay phải đi qua finish/skip thật; giữ test hành vi cũ sau handoff, không xóa assertion để xanh. Không sửa legacy tests/e2e/v2. |
| 00 | `docs/ARCHITECTURE.md`, `docs/coordination/TASK-LEDGER.md`, authority/freeze/handoff trong lease 00 | Chỉ sau review/thaw; UI04 không ghi hộ. |

Đã grep toàn bộ `src/ma-giau-lac/**` và `tests/**` cho shared symbols/object names: UISnapshot/GameUI chỉ có định nghĩa, `main.ts` và `ui/index.ts`; UICallbacks là contracts/UI, main truyền object inferred. FlashlightRig chỉ contracts/flashlight; FlashlightContext thêm `flashlight.test.ts`. createFlashlight/rig.group/lens/light/getLensPose/beam-name còn được `flashlight.test.ts` và `composition.test.ts` đọc. GameSettings ngoài main/UI còn `core/player.ts`; không đổi schema ở đề xuất này nên player không cần source edit, nhưng listener/enable là consumer input cần `02` kiểm. Các Start consumers E2E đầy đủ ở bảng trên. `check-ui.mjs` hiện chỉ đọc string/CSS, không chứng minh runtime. Không consumer khác của tên hierarchy trong src/tests tại hash đã đọc.

QA sau được phép, không phải kết quả đã chạy: Node test mask idempotent + restore mixed visibility; light intensity/visibility, beam length/power, hierarchy, getLensPose và transforms không đổi ở F-off/on/charge thấp; existing contact/composition tests giữ nguyên. UI checker + toàn bộ `npm run typecheck`/`npm test`; `05` E2E phím/DOM/state không ảnh: skip frame đầu/giữa/cuối bằng Esc và Enter/Space/click, Start bằng chuột/phím, repeat/held-key leak, focus 12 frame, muted/volume0/active-caption truth, reduced-motion OS/settings, hẹp màn, blur, lỗi/stop-start, Continue/Retry không tự lặp, replay từ pause không auto-unpause. `02` kiểm before/after pose/FOV/clock/progress và quyền gọi callback; offline file:// và resource/listener lifecycle theo owner khi Gate cho phép.

Chỉ đạo hiện hành không chụp ảnh được giữ nguyên: không đề nghị tự mở browser/capture/render để thay quyết định người dùng. Các kiểm tra DOM/state trên không chứng nhận góc quay đủ sáng, clipping, readability thị giác hoặc art style; không actual-render/VIS PASS, không đóng Gate/P1 bằng proposal này.

## 7. Read guard và STOP

Lượt này chỉ chạy đọc/list/search/hash, không chạy typecheck/unit/UI checker/E2E/build nên không có Exit 0 kiểm thử để báo. Read guard 19 tệp dưới đây khớp lúc đọc và ngay trước tạo proposal; guard lại sau ghi được in trong tool result. Không diễn giải hash thành guard toàn repository hoặc bằng chứng runtime. Nếu drift: STOP, báo Root, không tự revert/ghi đè. Sau bàn giao proposal: STOP chờ Root dispatch đúng phần; không sửa producer đang HOLD.

| Tệp guard | SHA256 |
| --- | --- |
| `AGENTS.md` | `e36d28089c3300deaf19ff0c55a7d8cac6649420fd38542a4b7cc448255a9b25` |
| `TEAM.md` | `172c40d23a46ecc305375482163f45d15fd086682a583d9dcc29cb52f5edd46a` |
| `docs/README.md` | `0f5f0c7b33c5809381e172cf525d9d4834451e59101282e8acdc9f47cb30b92c` |
| `docs/ARCHITECTURE.md` | `411e3f435f2d6a20847f0b2c8019528681dab95f25444be6d02f7851292d34ae` |
| `docs/QUALITY-GATES.md` | `509a3f7b0e39e0af76a7b7a4b7dcd59c426758f98f19b6b1956ac828d37c3949` |
| `docs/coordination/LEASES.json` | `73d6bac6fb682eb7413fa29942f5931eb2ae710a1327c314a67aff93a4736686` |
| `docs/agents/04-ui-developer.md` | `cb126ee18d4080b1ed796db7f52b74b9e6d2bd1e2a0164ae3fe7b10052908775` |
| `docs/coordination/narrative-campaign/mgl-cam-02/final-cutscene-spec-aea8127d.md` | `aea8127dfaad5bebebb29d8d0834685576ce9d2b6e7d51e35e79766de3df7cff` |
| `/tmp/mgl-opening01-outline-v1.md` | `7ea2ac3a3939ca32f430cb435b7dedd62b3db43afcaee5371f2b93072aaf475f` |
| `src/ma-giau-lac/contracts.ts` | `fc543ed9ddb333fe1b3ff6ee55959ee470808b9b83305a0d5bcc72f937ce6e1f` |
| `src/ma-giau-lac/main.ts` | `10f76dbdc76fe777326fa18ed26390c74263b6e835f8a5ea49ebb463b0c30e46` |
| `src/ma-giau-lac/ui/index.ts` | `28dc0dc677f36520c7af7efa2ff9ed5f3677d9ded5613d35418f253f0c44fde3` |
| `src/ma-giau-lac/ui/style.css` | `d16d263ce1b8343edc9bcfb7bdb41fa04360e86ae33e973d084a7210a969d2b8` |
| `src/ma-giau-lac/ui/check-ui.mjs` | `c76262a66cca538bd4a0d392e70c433fc511dc466936ed4ab03ea0f563676a51` |
| `src/ma-giau-lac/flashlight/index.ts` | `08d0c1745e576ff6ec22719824b8ec1209be6224dab78ba0d65c2d295bc3dbce` |
| `src/ma-giau-lac/flashlight/geometry.ts` | `f0ca8761bd86c7557f4d30f8e998ceed0047276f9cf989646f0b698587143092` |
| `src/ma-giau-lac/flashlight/flashlight.test.ts` | `65b0fbc5a1490739a9dff68b4faa4235d7c6f39c1d2baafd55ee3aa81704ff12` |
| `src/ma-giau-lac/flashlight/composition.test.ts` | `6ff127414a1c380b134694f726dbca8376430e0df6f43d0756521aa0a9198c02` |
| `tests/e2e/ma-giau-lac/ui.spec.ts` | `5c9142e2b9c04195ce9b7a424e1b42255ee0f8547b7d32791805cf916fda639a` |
