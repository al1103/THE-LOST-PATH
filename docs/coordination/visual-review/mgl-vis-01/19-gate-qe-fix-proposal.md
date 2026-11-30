# PRE đề xuất — MGL-GATE-03I → MGL-GATE-02I

Ngày 2026-11-30. Trạng thái: READ-ONLY PROPOSAL; chưa triển khai nguồn, chưa Claude PASS, chưa ký Gate. NAR-02C tạm HOLD theo hướng campaign 8 màn; 02A/B chỉ giữ baseline.

## 1. Vấn đề đã đo

- Current world SHA256: 0bc7052fd423ed4dc22d6ec750c86d172a1080fa2e162bf31e5b87484379c561.
- Current main SHA256: 7c9038b501aeafae6c9a753acb8ca2caa47022e24065ff605875ed2acbb70133.
- Current doors SHA256: 9053af3bedc7b6d7b0b04140619ba84e31ed1b4e26bdf73e25b44c5df784de32.
- Current contracts SHA256: e693001a1737785acd38a3f91c67d8ad9ed0386fd4681f8485cc95c4f31ff698.
- Actual PlayerController + advancePlayer + createWorld + nguyên hàm findTarget trích từ main: W 2.2 giây logic ở 2/4/10/30/60 FPS đưa camera đến [0,1.6,0.44], yaw/pitch 0. Center ray không hit, lệch NDC X ±.005 hit actual panel ở 1.75501 m. Mouse X25/yaw -.05 hit right plank ở 1.740175 m. Reach cổng 2.45 m, ray far 2.5 m.
- Hai actual panel có mép ±2.1457672083613488e-8 m tại seam X0: khe Float32 4.2915344167226976e-8 m khiến exact center ray lọt qua.
- Actual createDoor trong probe riêng dùng W=Math.fround(1.42)=1.4199999570846558 và tâm ±W/2: collider trái maxX0, phải minX0; exact center ray hit cả hai actual panel ở 1.7549999998509882 m. Không dùng epsilon overlap/proxy ray.
- Actual Q220ms tại camera [0,1.6,.44]: center ray tiếp tục miss do khe hé THẬT. Current main chỉ gọi E khi promptTarget tồn tại nên cần giữ intent Q hợp lệ; không bịt khe hoặc sửa general ray.
- Native Chrome: 133 RAF/2217ms ≈59.99 FPS, pose cuối Z .4103, prompt hidden, canvas focused, pageerror []. main dùng advancePlayer(elapsed), cap dt .05 không gây lỗi movement này; không đổi timing test.

## 2. Writer order và phạm vi chính xác

1. Root gửi PRE 03I riêng cho Claude; ghi PASS vào ledger rồi giao 03 chỉ world/index.ts + world/world.test.ts. 03 dùng một const gateLeafWidth=Math.fround(1.42), cùng width đó cho hai createDoor, vị trí tâm ±gateLeafWidth/2. Không sửa createDoor, hinge/swing/height/thickness/material, collider hoặc occluder registrations. Không fuzz ray, tăng reach hay epsilon overlap.
2. 03 kiểm actual closed center ray + bounds chạm0, Q18 khe thật và E90 còn đúng, mesh/collider/occluder sync, fullproject checks; bàn giao hash rồi DỪNG GHI world.
3. Root gửi PRE 02I này với source mới sau 03I; ghi PASS ledger rồi giao 02 chỉ main.ts + NEW core/door-input.ts + NEW core/door-input.test.ts. Không world, contracts, UI, audio, flashlight, config hoặc test E2E writes. Không chỉnh nguyên hàm findTarget, không fuzzy rays, không đổi ray order/reach/material behavior.
4. 05 chạy lại native E2E trên SOURCE FREEZE mới sau cả hai owner hoàn tất. Tất cả code source phải đúng snapshot đã kiểm; không dùng kết quả cũ thay mới.

## 3. API 02I đề xuất

core/door-input.ts import Three.js và type từ ../contracts, không DOM/world/UI/audio/flashlight. Hàm đọc bounds Three hiện tại; không đổi state, key, transform, geometry, material hoặc collection; có thể cập nhật cache world matrix khi lấy bounds.

```ts
export interface PeekIntent {
  readonly id: DoorId;
  readonly target: InteractionTarget;
  readonly object: THREE.Object3D;
}
export interface PeekContext {
  readonly state: Readonly<RunState>;
  readonly qHeld: boolean;
  readonly eye: THREE.Vector3;
  readonly targets: readonly InteractionTarget[];
  readonly occluders: readonly THREE.Object3D[];
  readonly scene: THREE.Object3D;
}
export function resolvePeekTarget(
  intent: PeekIntent | null,
  context: PeekContext,
): InteractionTarget | undefined;
```

Chỉ trả lại CÙNG target đã được Q nhận từ exact center findTarget; helper không tạo intent, chọn cửa mới hoặc chuyển sang cửa khác. Main giữ qHeld:boolean và peekIntent:PeekIntent|null ngoài RunState; peekingDoorId tiếp tục là transient field truyền world, không vào save.

Điều kiện hợp lệ đồng thời:

- intent khác null; qHeld true; state.phase === playing; id là village-gate/house-front; state.doors[id].open === false.
- targets vẫn chứa CHÍNH target reference; target.id === intent.id và target.object === intent.object; target còn actions open. Không tự nhận replacement có cùng string ID.
- target.object còn thuộc scene và visible qua toàn bộ ancestor chain. Tìm actual opaque leaf trong occluders là descendant của intent.object; chỉ lấy leaf và ancestors đang visible, material visible. Không hard-code tên mesh, không dùng target.position hoặc mesh/proxy mới. Không có leaf đủ điều kiện => invalid.
- Với MỖI actual leaf, lấy world Box3.setFromObject(leaf,true), bỏ bounds rỗng/non-finite; tính distanceToPoint(eye). Dùng MIN riêng từng leaf; KHÔNG lấy một union Box3 bao cả hai cánh vì union lấp khoảng trống giữa cánh.
- Min distance <= Math.min(2.5,target.reach ?? 2.2), finite và limit>0. Không tăng reach, không cộng epsilon. Đây là kiểm giữ intent từ bounds actual leaf, không thay raycast ban đầu. Camera/eye non-finite => invalid.

Không yêu cầu exact ray tiếp tục chạm lá khi đã giữ Q: ray qua khe thật chính là ca cần sửa. Không tự có intent chỉ vì ở gần cửa. Camera quay khi giữ Q không tự chuyển target; vẫn là cùng cửa đã chủ động hé và trong reach. Không thay chính sách che khuất/tia tương tác chung ở task này.

## 4. Main wiring ngắn nhất

- Q keydown hợp lệ: giữ qHeld=true, resolve prompt mới bằng exact ray hiện có; chỉ khi là cửa đóng đang target hợp lệ mới tạo PeekIntent; xác thực qua helper rồi đặt peekingDoorId.
- Không auto acquire/reacquire trong frame và không từ key repeat. Q lúc cửa open bị bỏ qua; đóng bằng E trong khi vẫn giữ Q không tự hé lại. Phải keyup rồi keydown mới có intent mới.
- Mỗi frame trước world.update và sau movement: validate intent; invalid thì xóa vĩnh viễn peekIntent/peekingDoorId, không phục hồi khi lại gần dù vẫn giữ Q. Dùng snapshot vị trí/matrix mới nhất.
- Prompt trong lúc intent hợp lệ ưu tiên cùng target đang hé; ngoài trường hợp đó dùng nguyên exact findTarget. Vì vậy UI prompt E vẫn có khi tia qua khe thật mà không sửa UI.
- Trước xử lý E/onInteract, validate lại để không dùng frame prompt cũ. Nếu intent hợp lệ thì E chọn open của target đó; đi qua nhánh cửa hiện có để state.doors[id].open=true, phát đúng 1 cue interact và save đúng 1 lần; xóa peekIntent/peekingDoorId ngay. qHeld vẫn thể hiện phím đang giữ nhưng không reacquire.
- Q keyup xóa qHeld, intent và peekingDoorId ngay. releaseInput, blur, phase rời playing, pause/menu/begin/retry/stop cũng clear cả ba. Target removed/replaced/detached, hidden/material hidden, door open, action stale, leaf removed, bounds invalid hoặc ra ngoài reach => cancel ngay; E sau cancel chỉ còn luồng ray bình thường và không tự mở target cũ.
- begin/Retry/Continue không serialize/khôi phục intent. Không đổi các API, ID, clue, save, doors 0/18/90 hoặc vật lý hiện tại.

## 5. Bằng chứng reach đã probe thêm

Probe /tmp/mgl-gate-peek-reach-probe.json dùng createWorld actual, leaves lấy từ actual occluders theo ancestry của target, không sửa nguồn:

- Đóng, eye [0,1.6,.44]: min leaf-bounds distance 1.7549999998509886 m.
- Q220ms, cùng eye: min 1.7573588657241084 m, vẫn <=2.45 m dù center ray miss.
- Eye [0,1.6,5]: min 6.316782448468779 m, phải hủy.
- Eye căn theo một leaf-bounds: distance 2.449999 / 2.45 / 2.4500010000000003 m cho biên -1e-6/0/+1e-6; chỉ hai ca đầu được giữ. Probe này chỉ đo bounds, chưa phải unit/native xác nhận implementation.

## 6. Acceptance bắt buộc

03I:
- Exact center từ spawn sau actual W2.2 logical sec có hit visible panel trong reach; closed seam bounds khít0 ở cả hai cánh; không phải tăng time/reach hoặc dịch camera.
- Closed0 / Q18 / E90: actual panel matrices, collider từ panel và occluders cùng pose; Q gap ray còn đi qua; collider/body vẫn chặn khi closed/peek, open đủ passage.

02I unit (actual createWorld/createDoor chỉ được import trong TEST, helper runtime không import world):
- Sau 03I, initial exact ray có thể acquire gate intent; Q220ms real gap khiến exact center ray miss nhưng helper giữ đúng gate khi phase playing/qHeld/closed/in-reach.
- Cả village-gate và house-front; min riêng từng actual leaf bounds; boundary reach ±1e-6 và exact equality; default reach2.2 và ray-far ceiling2.5; không leaf/bounds rỗng/NaN bị từ chối.
- Các case qHeld=false, non-playing từng phase, open, target removed/replaced cùng id/object replaced, hidden ancestor/material, detached object, action thiếu open, occluder bị xóa/không thuộc target, eye non-finite đều invalid.
- Sequence: acquire → peek → E opens → invalid; acquire → release → invalid; acquire → out-of-reach → cancel → return gần vẫn không tự acquire; Q trên open door không acquire, E đóng khi Q vẫn giữ không reacquire, fresh release/press mới được.
- Không sửa state/geometry/material/door rotation/occluder/collider arrays; helper không giữ resource/timer/listener; không có mesh/proxy mới.

Native QA05 sau source freeze mới, không seeded save/teleport để thay hành trình:
- Bắt đầu, W đến cổng, ngắm EXACT center, thấy Mở cổng; Q giữ220ms vẫn có prompt hợp lệ, E mở cổng, Q tiếp tục giữ không kéo cửa về18; nhảQ/mở90/đóngE/nhảvàgiữQ mới => đúng hành vi.
- Q rồi rời reach; E không mở cửa cũ; thảQ hoặc Pause/Retry/Menu không còn latch; chuột/phím/Enter focus vẫn dùng được. Để đóng cửa đã mở90 phải aim physical leaf nếu center nhìn qua passage; không giữ prompt giả khi không có Q intent.
- Chạy lại 10 E2E baseline và báo lỗi nhánh sau nếu còn; không hạ assertion/tăng duration để che. Cần review riêng nếu bài hiện có giả định aim center vẫn chạm leaf đã swing90; task này không hứa giả lập target vào khoảng trống.
- Full npm run typecheck / npm test / UI checker / git diff --check Exit0 ở từng owner và source freeze cho E2E. Chưa ký Gate hoặc visual toàn cảnh.

## 7. Sources đã đọc và consumers đã grep

Đã fresh-read main.ts (findTarget/input/callback/frame), contracts.ts, world/index.ts (gate definitions/update/targets), world/doors.ts, core/player.ts, world/world.test.ts, world/doors.test.ts, core/player.test.ts, tests/e2e/ma-giau-lac/{doors,first-slice,ui,rendering}.spec.ts, QA attempt-2-report và LEASES.json.

Đã rg toàn src/ma-giau-lac và tests cho peekingDoorId/village-gate/house-front/findTarget/KeyQ/KeyE/InteractionTarget/DoorId/doorRuntimes/createDoor. Consumer runtime: main.ts; contracts WorldContext; world/index.ts, world/doors.ts; core/state.ts; flashlight/contact.test.ts; core/state/progression tests; world door/world tests; native E2E doors/first-slice/ui. UI nhận prompt từ snapshot, không có logic Q riêng. Tests namespace legacy src/contracts không thay.

Artifacts chẩn đoán đã có: /tmp/mgl-gate-ray-probe.json, /tmp/mgl-gate-native-fps-probe.json, /tmp/mgl-gate-secondary-probe.json, /tmp/mgl-gate-peek-reach-probe.json. Tất cả probe thành công Exit0; không có source/test/config write. Phải fresh-read lease/targets và đối chiếu hash một lần nữa trước implementation sau Claude PASS + ledger; không tự duyệt.
