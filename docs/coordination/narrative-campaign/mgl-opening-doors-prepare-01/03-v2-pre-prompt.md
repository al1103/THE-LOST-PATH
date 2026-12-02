Review the revised D03 door-preparation design now. Previous D03 verdict was BLOCKED because the core test source was missing and a manual DoorRuntime fixture was hypothesized. The COMPLETE actual core test below shows both consumers use createDoor factory, not manual DoorRuntime object literals; judge that concrete evidence. Keep internal methods REQUIRED. The authoritative v2 clarification below also pins wrapper lifecycle and adds separate per-leaf disposal cases. A02 optional GameWorld method already has a separate PASS and is unchanged.

Use the pasted actual installed Three Box3 implementation to assess cache behavior; distinguish default precise=false from precise=true. No tools/execution/provenance/listening/visual claims. Scope remains only four world files after the one optional shared method, no core/test scope expansion, caller activation/art/lighting/clock changes. Identify remaining concrete defects or criteria gaps and conclude OVERALL PASS or OVERALL BLOCKED for revised D03.

AUTHORITATIVE v2

# Door preparation v2 — Giữ required internal methods, bổ sung bằng chứng consumer

Scope vẫn một optional GameWorld method do02 và đúng bốn world files do03. Không mở lease core test và không đổi hai internal methods thành optional.

1. Đã đọc toàn bộ actual core/door-input.test.ts: nó KHÔNG import hoặc tự dựng object literal DoorRuntime. fixture dòng16 gọi createDoor và suy kiểu từ factory; ca far-leaf dòng121 cũng gọi createDoor. Nó không dựng manual implementation thiếu method. Factory được bổ sung required canPrepareRunPose/prepareRunPose sẽ tự cung cấp cho cả hai calls. Manual gate wrapper tại world/index.ts thuộc chính bốn write files và phải implement đủ hai required methods. Không có lý do kỹ thuật cần sửa core test hoặc nới interface. Source nguyên tệp kèm prompt để kiểm tra kết luận này, không suy đoán.
2. tsconfig.ma-giau-lac.json include src/ma-giau-lac/**/*.ts, không exclude test files. npm run typecheck thực sự bao gồm core/door-input.test.ts. Sau D03 bắt buộc full typecheck/npm test gồm core tests nguyên byte; tiêu chí này giữ nguyên, không dùng kết quả trước implementation để chứng minh tương lai.
3. Chính xác Box3 ở Three đang cài: setFromObject mặc định precise=false. expandByObject dùng geometry.boundingBox cache, gọi computeBoundingBox nếu null rồi copy/applyMatrix4; chỉ precise=true mới duyệt position vertices. refreshCollider hiện gọi default setFromObject(panel), nên constructor đã prime cache. Readiness giữ kiểm geometry/position/boundingBox đã có, tránh lazy allocation sau cache bị phá. Đây là đối chiếu primary installed source đính kèm, không thay matrix/collider algorithm.
4. Gate wrapper phải có closure let gateDisposed=false tường minh. Wrapper dispose idempotent set flag trước delegate cả hai leaves; wrapper query reject khi flag hoặc bất kỳ leaf readiness false. Không còn cụm "nếu cần". World lifecycle flag tiếp tục theo actual owner implementation, không chỉ suy leaf trái.
5. Thêm cases tách riêng: gate wrapper dispose; dispose riêng left runtime; dispose riêng right runtime. Capture real createDoor returns bằng Vitest module spy tại factory trong chính world.test.ts nếu cần; không thêm production debug API/export hoặc sửa core test. Cả hai leaf cases query/preparation world phải fail trước commit, snapshots physical/actions giữ nguyên. Direct internal misuse throw trước mutation. Các fault-injection/native-throw tests cũ giữ nguyên, không fake rollback.
6. Actions ref stability chỉ trong prepare calls; world.update vẫn có thể thay actions arrays như trước. Không hứa identity xuyên simulation. Không động geometry/light/hinge/replay/dt0/damp14/epsilon1e-6/gameplay.

Mọi nội dung còn lại của proposal v1 giữ nguyên. Cần PRE lại D03 trên bản có bằng chứng consumer/Box3 này; A02 optional shared signature đã PASS độc lập nhưng chưa được ghi.


ACTUAL FULL CORE TEST
```ts
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import type { DoorId, GamePhase, InteractionTarget } from '../contracts';
import { createDoor } from '../world/doors';
import { createWorld } from '../world';
import { createRunState } from './state';
import { resolvePeekTarget, type PeekContext, type PeekIntent } from './door-input';

function fixture(id: DoorId = 'house-front') {
  const scene = new THREE.Scene();
  const parent = new THREE.Group();
  scene.add(parent);
  const material = new THREE.MeshBasicMaterial();
  const colliders: THREE.Box3[] = [];
  const occluders: THREE.Object3D[] = [];
  const door = createDoor({ parent, id, position: [0, 0, 0], width: 1.2, height: 2.4, thickness: 0.07,
    swingDirection: 1, hinge: 'left', material, handleMaterial: material, colliders, occluders });
  const target: InteractionTarget = { id, object: door.group, label: 'Cửa', actions: ['open'], position: new THREE.Vector3() };
  const intent: PeekIntent = { id, target, object: target.object };
  const state = createRunState();
  state.phase = 'playing';
  const context: PeekContext = { state, qHeld: true, eye: new THREE.Vector3(0, 1.6, 1), targets: [target], occluders, scene };
  scene.updateMatrixWorld(true);
  return { scene, parent, material, door, target, intent, state, context, colliders, occluders,
    dispose() { door.dispose(); material.dispose(); } };
}

describe('held Q door intent', () => {
  it.each(['village-gate', 'house-front'] as const)('keeps only the acquired %s target', id => {
    const f = fixture(id);
    try {
      expect(resolvePeekTarget(f.intent, f.context)).toBe(f.target);
      expect(resolvePeekTarget(null, f.context)).toBeUndefined();
      expect(resolvePeekTarget({ ...f.intent, id: 'map-note' as DoorId }, f.context)).toBeUndefined();
    } finally { f.dispose(); }
  });

  it.each(['menu', 'paused', 'dead', 'ending'] as GamePhase[])('rejects %s even when Q and the target are still present', phase => {
    const f = fixture();
    try {
      f.state.phase = phase;
      expect(resolvePeekTarget(f.intent, f.context)).toBeUndefined();
    } finally { f.dispose(); }
  });

  it.each(['released', 'open', 'removed', 'replaced-target', 'replaced-object', 'changed-id', 'stale-action',
    'hidden-target', 'hidden-parent', 'hidden-scene', 'hidden-leaf', 'hidden-material', 'detached-target',
    'detached-leaf', 'missing-occluder', 'foreign-occluder', 'non-mesh-occluder', 'empty-bounds', 'non-finite-bounds'] as const)(
    'cancels %s without finding a different door', kind => {
      const f = fixture();
      let context = f.context;
      let extraGeometry: THREE.BufferGeometry | undefined;
      try {
        if (kind === 'released') context = { ...context, qHeld: false };
        if (kind === 'open') f.state.doors['house-front'].open = true;
        if (kind === 'removed') context = { ...context, targets: [] };
        if (kind === 'replaced-target') context = { ...context, targets: [{ ...f.target }] };
        if (kind === 'replaced-object') f.target.object = new THREE.Group();
        if (kind === 'changed-id') f.target.id = 'village-gate';
        if (kind === 'stale-action') f.target.actions = ['close'];
        if (kind === 'hidden-target') f.target.object.visible = false;
        if (kind === 'hidden-parent') f.parent.visible = false;
        if (kind === 'hidden-scene') f.scene.visible = false;
        if (kind === 'hidden-leaf') f.door.leaf.visible = false;
        if (kind === 'hidden-material') f.material.visible = false;
        if (kind === 'detached-target') f.door.group.removeFromParent();
        if (kind === 'detached-leaf') f.door.leaf.removeFromParent();
        if (kind === 'missing-occluder') context = { ...context, occluders: [] };
        if (kind === 'foreign-occluder') context = { ...context, occluders: [new THREE.Mesh(f.door.leaf.geometry, f.material)] };
        if (kind === 'non-mesh-occluder') context = { ...context, occluders: [f.door.group] };
        if (kind === 'empty-bounds') { extraGeometry = new THREE.BufferGeometry(); f.door.leaf.geometry = extraGeometry; }
        if (kind === 'non-finite-bounds') f.door.leaf.position.x = NaN;
        expect(resolvePeekTarget(f.intent, context)).toBeUndefined();
        expect(f.state.doors['house-front'].open).toBe(kind === 'open');
      } finally { extraGeometry?.dispose(); f.dispose(); }
    },
  );

  it.each([NaN, Infinity, -Infinity])('rejects non-finite eye component %s', value => {
    const f = fixture();
    try {
      for (const axis of ['x', 'y', 'z'] as const) {
        const eye = f.context.eye.clone(); eye[axis] = value;
        expect(resolvePeekTarget(f.intent, { ...f.context, eye })).toBeUndefined();
      }
    } finally { f.dispose(); }
  });

  it.each([0, -1, NaN])('rejects invalid reach %s', reach => {
    const f = fixture();
    try { f.target.reach = reach; expect(resolvePeekTarget(f.intent, f.context)).toBeUndefined(); }
    finally { f.dispose(); }
  });

  it.each([undefined, 2.45, 10])('uses exact per-leaf distance at reach %s with the unchanged 2.5 m ceiling', reach => {
    const f = fixture();
    try {
      f.target.reach = reach;
      const limit = Math.min(2.5, reach ?? 2.2);
      const bounds = new THREE.Box3().setFromObject(f.door.leaf, true);
      for (const delta of [-1e-6, 0, 1e-6]) {
        const eye = new THREE.Vector3(0, 1.6, bounds.max.z + limit + delta);
        expect(resolvePeekTarget(f.intent, { ...f.context, eye })).toBe(delta <= 0 ? f.target : undefined);
      }
    } finally { f.dispose(); }
  });

  it('requires at least one visible material when a leaf has a material array', () => {
    const f = fixture();
    const hidden = new THREE.MeshBasicMaterial({ visible: false });
    try {
      f.door.leaf.material = [hidden];
      expect(resolvePeekTarget(f.intent, f.context)).toBeUndefined();
      f.door.leaf.material = [hidden, f.material];
      expect(resolvePeekTarget(f.intent, f.context)).toBe(f.target);
    } finally { hidden.dispose(); f.dispose(); }
  });

  it('does not fill the empty space between separate leaves with a union bounds', () => {
    const f = fixture('village-gate');
    const other = createDoor({ parent: f.door.group, id: 'far-leaf', position: [8, 0, 0], width: 1.2, height: 2.4, thickness: 0.07,
      swingDirection: -1, hinge: 'right', material: f.material, handleMaterial: f.material, colliders: f.colliders, occluders: f.occluders });
    try {
      f.door.group.position.x -= 4;
      f.scene.updateMatrixWorld(true);
      expect(new THREE.Box3().setFromObject(f.target.object).distanceToPoint(f.context.eye)).toBeLessThan(2.2);
      expect(resolvePeekTarget(f.intent, f.context)).toBeUndefined();
    } finally { other.dispose(); f.dispose(); }
  });

  it('preserves state, transforms, geometry, material, bounds and registrations', () => {
    const f = fixture();
    try {
      const state = structuredClone(f.state);
      const matrix = [...f.door.leaf.matrixWorld.elements];
      const positions = [...f.door.leaf.geometry.attributes.position.array];
      const collider = f.door.collider.clone();
      const geometry = f.door.leaf.geometry;
      const occluders = [...f.occluders];
      Object.freeze(f.state.doors['house-front']); Object.freeze(f.state.doors); Object.freeze(f.state);
      expect(resolvePeekTarget(f.intent, f.context)).toBe(f.target);
      expect(f.state).toEqual(state);
      expect(f.door.leaf.matrixWorld.elements).toEqual(matrix);
      expect(f.door.leaf.geometry).toBe(geometry);
      expect([...geometry.attributes.position.array]).toEqual(positions);
      expect(f.door.leaf.material).toBe(f.material);
      expect(f.door.collider.equals(collider)).toBe(true);
      expect(f.occluders).toEqual(occluders);
    } finally { f.dispose(); }
  });

  it('retains a real acquired gate through its Q gap until E, release, stale state or lost reach cancels it', () => {
    const world = createWorld();
    try {
      const state = createRunState(); state.phase = 'playing';
      const target = world.targets.find(item => item.id === 'village-gate')!;
      const intent: PeekIntent = { id: 'village-gate', target, object: target.object };
      const camera = new THREE.PerspectiveCamera(68, 1.6, 0.035, 90); camera.position.set(0, 1.6, 0.44);
      camera.updateMatrixWorld(true); world.scene.updateMatrixWorld(true);
      const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(), camera); ray.far = 2.5;
      expect(ray.intersectObject(target.object, true).length).toBeGreaterThan(0);
      const context: PeekContext = { state, qHeld: true, eye: camera.position, targets: world.targets, occluders: world.occluders, scene: world.scene };
      const left = world.scene.getObjectByName('door-village-gate-left')!;
      const before = left.rotation.y;
      expect(resolvePeekTarget(intent, context)).toBe(target);
      expect(left.rotation.y).toBe(before);
      for (let frame = 0; frame < 13; frame++) world.update(0.22 / 13, { state, time: 0, peekingDoorId: 'village-gate' });
      expect(ray.intersectObject(target.object, true)).toHaveLength(0);
      expect(resolvePeekTarget(intent, context)).toBe(target);
      expect(resolvePeekTarget(intent, { ...context, qHeld: false })).toBeUndefined();
      expect(resolvePeekTarget(intent, { ...context, eye: new THREE.Vector3(0, 1.6, 5) })).toBeUndefined();
      const peekAngle = left.rotation.y;
      state.doors['village-gate'].open = true;
      expect(resolvePeekTarget(intent, context)).toBeUndefined();
      expect(left.rotation.y).toBe(peekAngle);
      world.update(0.05, { state, time: 0, peekingDoorId: null });
      expect(left.rotation.y).toBeGreaterThan(peekAngle);
    } finally { world.dispose(); }
  });
});

```
ACTUAL TSC INCLUDES
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "types": ["vite/client", "node"]
  },
  "include": ["src/ma-giau-lac/**/*.ts"]
}

INSTALLED THREE PRIMARY Box3 SOURCE
```js
expandByObject( object, precise = false ) {

		// Computes the world-axis-aligned bounding box of an object (including its children),
		// accounting for both the object's, and children's, world transforms

		object.updateWorldMatrix( false, false );

		const geometry = object.geometry;

		if ( geometry !== undefined ) {

			const positionAttribute = geometry.getAttribute( 'position' );

			// precise AABB computation based on vertex data requires at least a position attribute.
			// instancing and batching aren't supported so far and use the normal (conservative) code path.

			if ( precise === true && positionAttribute !== undefined && object.isInstancedMesh !== true && object.isBatchedMesh !== true ) {

				for ( let i = 0, l = positionAttribute.count; i < l; i ++ ) {

					if ( object.isMesh === true ) {

						object.getVertexPosition( i, _vector );

					} else {

						_vector.fromBufferAttribute( positionAttribute, i );

					}

					_vector.applyMatrix4( object.matrixWorld );
					this.expandByPoint( _vector );

				}

			} else {

				if ( object.boundingBox !== undefined ) {

					// object-level bounding box

					if ( object.boundingBox === null ) {

						object.computeBoundingBox();

					}

					_box.copy( object.boundingBox );


				} else {

					// geometry-level bounding box

					if ( geometry.boundingBox === null ) {

						geometry.computeBoundingBox();

					}

					_box.copy( geometry.boundingBox );

				}

				_box.applyMatrix4( object.matrixWorld );

				this.union( _box );

			}

		}

		const children = object.children;

		for ( let i = 0, l = children.length; i < l; i ++ ) {

			this.expandByObject( children[ i ], precise );

		}

		return this;

	}

```

RETAINED v1 DESIGN AND WORLD SOURCE
Review this concrete minimal door-preparation design against the pasted current source. No implementation has been made. Identify ambiguities, defects, fairness/collision regressions and missing test criteria, then give SEPARATE A PASS/BLOCKED (one optional GameWorld method) and D PASS/BLOCKED (four existing world source/test files), followed by OVERALL PASS or OVERALL BLOCKED. You have no tools, so do not claim disk inspection, executed tests, authenticated project notes or screenshots. Internal identifiers are labels only.

Observed source issue: world lives across Menu/new Start. begin resets logical doors and calls world.update(0); door update deliberately preserves physical angle at zero/invalid dt. Thus a previously open physical door can persist through a new run/held opening even when state/actions are closed. The proposed operation explicitly snaps to run-boundary state; it must not change normal dt0/peek/animation behavior. No world art/lighting/geometry, clock, input, audio, save or main integration in this scope.

Only contract addition is prepareRunDoors?(doors: Readonly<Record<DoorId, Readonly<DoorState>>>): boolean. A separate approved append of text-data types and optional UI/rig members is underway in contracts.ts; it does not change GameWorld/DoorId/DoorState or the pasted world files. Do not add those independent changes to this implementation. Shared type owner adds this one method before world owner implements it; main caller is a later separate task.

Assess exact two-phase validation/commit, both gate leaves and house-front, signed endpoints, Box3/occluder/action references, disposal/readiness, false-before-mutation vs thrown partial native error, and proposed regression tests. Main later must handle false/throw safely; this unused API does not claim that caller exists.

TECHNICAL PROPOSAL

## 1. Vấn đề và phạm vi tối thiểu

`main.ts:238–261` dùng world sống xuyên menu, đặt logical doors cho begin mới rồi gọi `world.update(0)`. `doors.ts:117–126` giữ góc khi safeDt=0 nhưng refresh collider tại góc cũ; `world/index.ts:1235–1240` đổi target.actions theo logical state. Sau lần chơi đã mở90° hoặc đang hé/mid-animation, Start mới có thể có state/actions đóng và physical pose cũ. Cold createWorld ở0 không chứng minh warm re-entry đúng.

Chọn bước chuẩn bị đồng bộ **ngoài simulation**, trước commit begin/input/render phim. Không dựng lại world, không fake dt dương/lớn, không chờ vài frame damp, không clock tick hoặc pause replay reset. Không sửa art/geometry/material/light/fog/camera/torch/AI.

## 2. A02 — chỉ một shared method optional, đúng literal

02 thêm trên `GameWorld` trong `src/ma-giau-lac/contracts.ts`:

```ts
prepareRunDoors?(doors: Readonly<Record<DoorId, Readonly<DoorState>>>): boolean;
```

- Giữ nguyên `DoorId = 'village-gate' | 'house-front'`, `DoorState { open: boolean }`, `GameWorld.update(dt, context)`, `WorldContext`, save key/schema và mọi trường cũ.
- Optional chỉ để contract-first không phá consumers hiện hữu, không đồng nghĩa capability đã sẵn sàng. Không thêm stub world trả true/no-op để main xanh tạm.
- C02-MAIN sau này phải kiểm method thật và kết quả, không bắt đầu run khi absent/false. Method chỉ prepare hai door flags đã được caller xác thực theo đường Start/Continue/Retry; không kiểm checkpoint/save/AI capability thay02.
- Contract không hứa atomic rollback khi Three nội bộ ném lỗi giữa commit. `false` và exceptional throw được phân biệt rõ ở §5; caller không được `catch { return false; }` rồi tiếp tục world.

## 3. D03 — internal runtime methods, không tăng shared API khác

Trong `world/doors.ts`, thêm đúng hai operations bắt buộc của **DoorRuntime nội bộ world**:

```ts
canPrepareRunPose(open: boolean): boolean;
prepareRunPose(open: boolean): void;
```

`canPrepareRunPose` là query không mutation để world prevalidate đủ ba physical leaves trước khi đụng leaf đầu tiên. `prepareRunPose` là commit đồng bộ, direct caller phải qua readiness; tự kiểm cùng preconditions đầu method để direct misuse/disposed bị throw trước mutation. Đây là helper nội bộ, không xuất qua GameWorld và không được main gọi hoặc tự tìm pivot bằng tên-string.

### 3.1 Readiness từng physical runtime

Query phải kiểm `typeof open === 'boolean'`, chưa `disposed`, đúng group/leafGroup/panel/collider mà closure đã tạo và chuỗi parent/children còn nguyên; panel/collider vẫn đăng ký đúng một lần trong colliders/occluders gốc, không duplicate hoặc đổi slot/ref. Kiểm refs/transform cần dùng có kiểu/giá trị hữu hạn, auto-update configuration còn hợp lệ, geometry/position/boundingBox đã có theo constructor. Không gọi updateMatrix/updateWorldMatrix/refreshCollider hoặc sửa angle trong query.

Không reject chỉ vì physical angle/actions khác desired logical flag: **đó chính là warm state cần chuẩn bị**. Không yêu cầu chỉ0/18/90; mọi mid-angle hữu hạn hợp lệ đều được prepare về endpoint. Không hứa phát hiện một BufferGeometry đã bị bên ngoài gọi dispose qua public reference nếu Three không có trạng thái đáng tin để hỏi; disposed ở đây là lifecycle flag do runtime/world sở hữu.

Giữ expected references trong closure, không lookup/cấp collider mới. `refreshCollider()` của constructor đã prime geometry boundingBox (`Box3.setFromObject(panel)`); nếu cache/ref bị phá sau đó thì readiness=false, không lazy-allocate để chữa giữa commit.

### 3.2 Commit một leaf

1. Tính endpoint bằng chính quy tắc hiện có: `THREE.MathUtils.degToRad((open ? 90 : 0) * spec.swingDirection)`.
2. Gán **group.rotation.y** của physical runtime, không gate wrapper group hoặc leafGroup; không đổi position/x/z/scale, hinge/cấu tạo hoặc caller state.
3. Gọi refresh matrix/collider hiện có theo thứ tự: `group.updateWorldMatrix(true, true)` rồi `collider.setFromObject(panel)`. Box3/vectors và actual panel trong occluders giữ đúng identity. Phải có world matrix đúng trước khi return.
4. Không18° ở API begin: Q/peeking là transient do02 clear trước begin, không save/prepare thành18°.

| Physical leaf | closed canonical endpoint | open endpoint |
|---|---|---|
| gate-left, swing +1 | `+0` | `+Math.PI/2` |
| gate-right, swing -1 | `-0` | `-Math.PI/2` |
| house-front, swing -1 | `-0` | `-Math.PI/2` |

Đây là signed-zero policy của **explicit prepare**, nhất quán công thức target của update. Tests dùng Object.is cho±0; không để `===` làm mất phân biệt. Không đổi signed-zero/bitwise behavior của `update(0/-0/invalid)` và không nới epsilon1e-6/damp14.

`prepareRunPose` idempotent: gọi lặp cùng flags/parent state cho kết quả numeric/refs như sau lần prepare đầu, không tích lũy/sway hoặc clone resources. Không bắt early return chỉ vì angle bằng endpoint rồi để matrix/collider cũ sai; giữ refresh có tính xác định. “No-op lặp” là no change giá trị/identity/tài nguyên, không hứa Three không ghi lại dirty flags hoặc không có method call.

### 3.3 Gate wrapper đủ hai cánh và house-front

`world/index.ts:467–509` đã có `gateLeaves[0]`, `[1]` và wrapper `doorRuntimes['village-gate']`; `frontDoor` tại891–905 là runtime thật.

- Wrapper implement canPrepareRunPose bằng readiness của **cả hai leaves**, kiểm wrapper chưa disposed, group/leaf/collider/rightLeaf/rightCollider vẫn đúng captured refs. Thêm lifecycle flag wrapper nếu cần, không suy readiness từ leaf trái.
- Wrapper prepareRunPose phải precheck cả hai trước khi gọi commit trái rồi phải; open flag giống nhau, swingDirection do từng leaf tự áp. Bất thường commit vẫn theo §5, không trả false sau khi trái đã đổi.
- House dùng `frontDoor.prepareRunPose(houseOpen)`; không thêm inner-room hoặc door ID mới.
- World preflight phải xét gate wrapper/cả hai leaves **và** house-front trước khi gọi bất kỳ commit nào. Không prepare gate xong mới phát hiện house thiếu.

## 4. GameWorld.prepareRunDoors — hai pha trong cùng call stack

### 4.1 Prevalidate toàn bộ, không mutation

1. World chưa disposed. Validate input record/null/array và cả hai keys bắt buộc; mỗi nested door record có own data property `open` boolean. Snapshot hai booleans vào locals, không Boolean coercion hoặc đọc lại giữa commit. Không giữ/mutate input. Getter/accessor không được gọi để lấy cờ; record/accessor/proxy descriptor lỗi phát hiện ở validation thì false trước owned mutation. Extra properties không được đọc/applied; đây không là raw-save parser hoặc sandbox chống Proxy tự gây side effects bên ngoài world.
2. `doorRuntimes['village-gate']` và `['house-front']` là captured gate wrapper/frontDoor thật, có cả query+commit callable; wrapper/right refs và all three runtime readiness đều đúng. Không optional-chain bỏ qua leaf hỏng.
3. `doorTargets` đã có tại `world/index.ts:45,510–516,918–924` là authority target nội bộ. Lưu expected returned target refs từ `addDoorTarget(...)` lúc tạo để so sánh. Target tồn tại đúng một lần trong `targets`, đúng ID; gate.object===gateDoors, house.object===frontDoor.group; target.position/reach giữ finite/correct refs hiện có. **Không phát minh** world.getDoor/getTarget/actions API hoặc dùng scene.getObjectByName từ main.
4. Target.actions hiện là mutable native array một phần tử open/close; index0/length có thể ghi, không frozen/read-only accessor. Kiểm cả gate/house trước mutation để update actions không throw do frozen array sau khi đã đổi leaf. Value có thể đang open hoặc close trái desired flag; đó là tình trạng cần sync, không lý do reject. Retain actions array ref.
5. Kiểm stable colliders[]/occluders[]/targets[] và refs cần dùng, không add/remove/reorder các mảng. Tất cả validation failures return false; không góc/quaternion/matrix/Box3/action/reference/light/time nào của world do method đổi.

Đọc descriptor/validation bookkeeping có thể cấp object JS nhỏ. **Không claim zero-total-heap/V8 allocations.** No-allocation acceptance ở đây là không tạo/cấp mới scene/GPU resources, geometry/material/texture/Object3D/light/BufferGeometry/Box3/collider/occluder/actions arrays hoặc thay reference trong prepare; tests resource/ref census chứng minh phạm vi này. Scratch/ref caches khởi tạo một lần nếu cần, không new trong commit.

### 4.2 Commit và publish kết quả

Sau full prevalidation, không await, callback người dùng, event, RAF, input/save/render nằm giữa:

1. Gate wrapper prepare(capturedGateOpen) → left/right endpoint + matrices + Box3.
2. frontDoor.prepare(capturedHouseOpen) → endpoint + matrices + Box3.
3. Sửa **in-place** mỗi existing target.actions[0] sang `open ? 'close' : 'open'`, giữ length1/ref. Không thay target/object/position/reach hoặc mảng actions bằng literal mới.
4. Return true khi toàn bộ bước đồng bộ xong. Không gọi world.update(dt/time), không đổi lantern intensity, player/ghost/torch, state, checkpoint/receipt hoặc phát cue.

Renderer không chạy xen giữa synchronous call; true là publish boundary cho cả ba physical leaves/actions. Đây không là transaction engine có rollback cho mọi JS/native exception.

`world.update` hiện thay actions array theo logical state mỗi lần; đề xuất này **không viết lại cơ chế đó**, không claim actions array giữ identity xuyên các world.update khác. Cam kết no churn/idempotence áp dụng cho prepare call và các mảng colliders/occluders/targets; semantics gameplay update hiện hành giữ nguyên.

## 5. Chính sách failure chính xác — false atomic, không rollback giả

| Tình huống | Kết quả | Cam kết |
|---|---|---|
| invalid flags/missing key/accessor; world/runtime disposed; thiếu runtime/leaf/target/array membership; frozen actions; refs/transform không hợp lệ phát hiện được | `false`, trước commit | Method không mutation owned world; ngay cả lỗi ở house/leaf phải cuối cùng cũng không đổi gate trái. |
| Direct internal prepare misuse/readiness fail | throw trước mutation của leaf/wrapper | Không dùng helper void để fake bool result. World method đáng lẽ chặn trước. |
| Native rotation/matrix/Box3/action assignment bất thường ném lỗi **sau commit bắt đầu** | throw ra caller, **không đổi thành false** | Có thể đã mutation một phần; không hứa restore atomic và không che bằng catch-return-false. |

Đã đọc local Three `Object3D.updateWorldMatrix` và `Box3.setFromObject/expandByObject`: với native objects chuẩn, finite transforms và geometry cache hợp lệ, đây là đường đồng bộ mutation vào objects có sẵn, không có contract “throw rồi rollback”. Không có async hoặc user onBeforeRender trong đường này, nên lỗi mid-commit không phải đường readiness bình thường; vẫn không bảo đảm “không bao giờ throw”. Monkeypatch, geometry/parent bị phá hoặc lỗi thực thi có thể làm throw.

Nếu mid-commit exception: C02-MAIN sau này phải coi world hiện tại không đủ tin cậy, không commit next state/save/input/presentation hoặc tiếp tục render/gameplay bằng world nửa chuẩn bị; đưa lỗi ra boundary an toàn đã PRE. Recovery/rebuild world nếu được chọn cần chính C02/Root chốt, không thêm rebuild/rollback ngoài phạm vi D03. D03 không chạy thao tác rollback thứ hai qua cùng native calls có thể tiếp tục lỗi. Test fault injection chỉ chứng minh throw và không giả true/false-success; **không yêu cầu mesh đầu trở lại pose cũ** sau native throw.

## 6. Phạm vi ghi tương lai và thứ tự phụ thuộc

| Giai đoạn/owner | Exact files được đề xuất | Giới hạn |
|---|---|---|
| A02 /02 | `src/ma-giau-lac/contracts.ts` | Chỉ shared optional signature ở§2 trong phần này. Root cập nhật ARCHITECTURE theo lease khi triển khai thật. |
| D03 /03 | `src/ma-giau-lac/world/doors.ts` | Internal readiness/prepare; giữ update/dispose/hinge/collider registration. |
| D03 /03 | `src/ma-giau-lac/world/doors.test.ts` | New preparation unit cases; giữ nguyên03I/03J. |
| D03 /03 | `src/ma-giau-lac/world/index.ts` | Gate wrapper/target captured refs/two-phase method/return exposed implementation; không art. |
| D03 /03 | `src/ma-giau-lac/world/world.test.ts` | World coordination/actions/atomic false/resource invariants cases. |
| C02 /02, **sau D03 handoff** | `src/ma-giau-lac/main.ts`, tests thuộc C02 PRE riêng | Actual begin caller/integration, không03 tự sửa main. |
| Native regression /05 sau main | `tests/e2e/ma-giau-lac/opening.spec.ts` hoặc cases hiện hữu theo QA PRE | Menu từ gate-open→Start closed trước phim/input; không D03 tự ghi E2E. |

Bốn world files ở trên là **toàn bộ D03 write set**, gồm hai source +hai test; không file mới. Không sửa core/state/player/door-input/campaign/audio/flashlight/UI/config hoặc package. A02/typecheck handoff/hash trước D03; D03 full-owner checks/handoff/hash trước C02 caller. Root PRE/ledger/thaw riêng trước mỗi write; proposal hiện tại không mở lease.

C02 gọi prepare đúng một lần mỗi begin Start/Continue/Retry sau clear transient Q/peek/held input, trước player reset/cấp input/presentation/save commit. Start dùng fresh closed flags; Continue dùng validated saved flags; Retry dùng retry function closed flags. Không caller rotation/Box3 theo tên-string. Replay từ pause, pause/resume, frame/render, finish/skip/error unwind **không gọi prepare**, giữ mid-angle vật lý trong snapshot. Capability absent/false dừng attempt, không dùng update(0) hoặc fake dt fallback.

## 7. Consumer inventory đã quét, không tự sửa consumers

Đã `rg` toàn `src/ma-giau-lac/**` và `tests/**` cho prepareRunDoors/prepareRunPose/GameWorld/DoorRuntime/createDoor/createWorld/doorRuntimes/doorTargets; không chạy module hoặc probe.

- Hai method mới hiện **chưa có consumer/definition** trong source/tests. GameWorld declaration chỉ ởcontracts.ts:121. createWorld implementation ởworld/index.ts:31; actual main consumer ởmain.ts:57.
- DoorRuntime chỉworld/doors.ts:20 vàworld/index.ts import/wrapper; createDoor calls world/index.ts:468,482,891; tests trực tiếpworld/doors.test.ts:10 vàcore/door-input.test.ts:16,121. Required internal methods buộc wrapper cập nhật đầy đủ; factory returns tự kéo tests/createDoor consumers, không phải sửa core tests để nới semantics.
- world/world.test.ts vàworld/doors.test.ts tạo createWorld nhiều cases; core/door-input.test.ts:153 cũng dùngworld. Tất cả thuộc regression scope sau implementation, không chỉ tests mới.
- Native MA GIẤU e2e doors/first-slice/ui/rendering/native-door-aim/test-support liên quan hành vi dù không hit symbol runtime. Sau C02 cần kiểm lại toàn input journey; không03 sửa E2E hoặc thay timeouts.
- Raw GameWorld hits trongtests/state.test.ts vàtests/e2e/v2/{physical,navigation,...} import `src/contracts`/`src/world` legacy namespace khác. Không sửa/import legacy để dùng lại preparation.
- Trước A02/D03/C02 thực ghi, owner phải quét lại tất cảsrc/tests để bắt consumer mới; full project typecheck/npm test, không chỉworld tests. Các lệnh này chưa chạy ở lượt proposal.

## 8. Test matrix yêu cầu sau PRE/thaw — chưa có kết quả

### doors.test.ts

1. Parameterize swing±1, closed/open flags: cold created pose, warmed90°, warmed18°, intermediate ±.4rad, residual endpoint±.5e-6 và old signed±0 → canonical signed0/90 ngay trong một prepare call, không frame/dt.
2. Sau mỗi prepare: Object.is góc endpoint; quaternion/local+world matrices nhất quán; collider bằng Box3 thực của panel, giữ cùng Box3/min/max objects; same panel đúng một lần occluders; array lengths/order/refs không đổi.
3. Repeat cùng flags100lần sau lần đầu: Object.is numeric snapshots angle/quaternion/matrix/bounds, cùng resources/refs; không cumulative changes. Thử alternate open→closed→open canonical endpoints.
4. Query readiness không đổi mọi numeric/ref snapshot. Disposed runtime hoặc detach/hỏng membership trả queryfalse; direct prepare throws trước mutation. Không dùng disposed geometry sau dispose để bịa successful prepare.
5. Toàn03J `update` với `[0,-0,-.05,NaN,Infinity,-Infinity]` và mọi open/peek flags vẫn bitwise giữ angle/quaternion/matrix/Box3 tại signed0/residual/18°/90°/midpoints. Positive dt vẫn damp14/epsilon1e-6/open-over-peek, không snap mới.
6. Existing disposable resources được dispose đúng một lần, borrowed materials không bị method consume; canPrepare/prepare không cấp scene/GPU resources/collider/array mới.

### world.test.ts

7. Cold world: cả4 combinations gateOpen/houseOpen prepare đúng ba physical leaves với signs(+,-,-), immediate matrices/Box3/actions, no logical-state mutation.
8. Warm snapshots từ world.update dương để có90°,18°, và mid-animation; desired flags khác current: chuẩn bị cảgateleft+right+house, không cần world.update(0) sau đó để “hoàn tất”. Tests có thể drive các leaf tới state khác nhau để bắt wrapper chỉ-left; chuẩn bị không phụ thuộc lịch sử/clock.
9. Gate-open→Menu-equivalent hold→fresh closed doors: immediate seam/collider/ray closed và actions open trước mọi frame; tương tự Retry closed và Continue saved open flags. Đây unit boundary, chưa native Start regression.
10. False-atomic ma trận: missing/bad **house** flag trong khi desiredgate khác pose hiện tại; gate invalid; inherited/accessor/nonboolean/null/array flags; remove right-leaf occluder/collider membership, house target/membership/object ref; frozen actions phía **house**; detached runtime parent; worlddisposed. Snapshot cả3leaves/actions/arrays/lights trước call, assert false và owned values/refs Object.is giữ nguyên. Không snapshot trước khi test fixture tự tháo mesh rồi đổ việc tháo đó cho method.
11. Caller payload frozen/deep readonly vẫn không bị sửa. Cả2targetactions đổi in-place đúng close/open; target/object/position/reach identities và số2.45/2.25 giữ nguyên. Không cấp map-note credit/target thay đổi khác.
12. Repeated prepare100lần: scene object UUIDs, geometry/material/texture/resource sets, colliders/occluders/targets/action-array refs/length/order giữ nguyên; không new light/BufferGeometry/Box3 hoặc register duplicates. Không dùng census này claim zero total JS heap allocation.
13. Gate actual rays/collision: closed center seam bắt **cảhai leaves**, exact max.x/min.x seam và reach; open endpoint thông đường; closed body bị chặn. House tilted parent dùng world matrix/ray thật, không chỉ local angle. Existing18° gap/E/Q tests vẫn qua; prepare không cung cấp18°.
14. world.update(0/invalid) sau pose18°/midpoints không làm prepare ngầm; replay-like repeated update0 vẫn giữ physical numeric bits dù logical flags khác. Không đổi expectation cũ để che bug begin; chính explicit call mới reset.
15. Không có world.update, clock, lantern intensity/cue/player/ghost/torch/save/receipt side effect từ prepare. Kiểm lights/state/time snapshots và spies vào publicworld.update; helperkhông import các module khác.
16. Fault injection matrix refresh ở leaf thứhai/house: world call **throws**, không false/true giả; partial mutation có thể tồn tại. Caller boundary test sau C02 phải không activate/render/save bằng world ấy. Không thêm production test-only export/API để chọc private maps; chọn exposed refs/module-spy fixture đúng test harness, không nới readonly/lifecycle guards.

Lệnh acceptance tương lai: `npm run typecheck`, `npm test` toàn project, UI checker, `git diff --check`; owner/regression world/doors/core-door-input. Sau main có05native begin/re-entry/Continue/Retry/replay. Tác vụ này **không chạy** những lệnh ấy, không có Exit0/tests count hoặc P1 CLEARED để báo.07/05/08 vẫn review đúng evidence sau cùng.



BASELINE SOURCE src/ma-giau-lac/contracts.ts
```ts
import type * as THREE from 'three';

export const LANDMARK_ORDER = ['well', 'communal-yard', 'pond'] as const;
export type LandmarkId = typeof LANDMARK_ORDER[number];

export const STORY_CLUE_IDS = ['clue-well-youngest', 'clue-yard-household', 'clue-pond-brothers'] as const;
export type StoryClueId = typeof STORY_CLUE_IDS[number];
export type RunClueId = 'paper-map' | StoryClueId;

export const LANDMARK_CLUES: Readonly<Record<LandmarkId, StoryClueId>> = {
  well: 'clue-well-youngest',
  'communal-yard': 'clue-yard-household',
  pond: 'clue-pond-brothers',
};

export interface ClueDefinition {
  id: StoryClueId;
  landmark: LandmarkId;
  text: readonly string[];
  journal: string;
}

export const NAME_CHOICE_IDS = ['name-tran-van-lam', 'name-tran-van-loc', 'name-le-van-lam'] as const;
export type NameChoiceId = typeof NAME_CHOICE_IDS[number];

export interface NameChoiceDefinition {
  id: NameChoiceId;
  label: string;
}

export const CHECKPOINT_ORDER = ['gate', ...LANDMARK_ORDER, 'shrine'] as const;
export type CheckpointId = typeof CHECKPOINT_ORDER[number];

export type GamePhase = 'menu' | 'playing' | 'paused' | 'dead' | 'ending';
export type DoorId = 'village-gate' | 'house-front';
export type GhostPhase = 'hidden' | 'approaching' | 'warning' | 'exposed' | 'caught';

export interface DoorState {
  open: boolean;
}

export interface GhostState {
  phase: GhostPhase;
  anchorId: string | null;
}

export interface RunState {
  phase: GamePhase;
  completedLandmarks: LandmarkId[];
  clues: RunClueId[];
  checkpoint: CheckpointId;
  doors: Record<DoorId, DoorState>;
  ghost: GhostState;
  playTimeSeconds: number;
  deathReason: string | null;
}

export interface SaveData {
  product: 'ma-giau-lac';
  version: 1;
  state: RunState;
}

export type InteractionAction = 'inspect' | 'open' | 'close' | 'use';

export interface PlayerSpawn {
  position: [number, number, number];
  yaw: number;
  pitch: number;
  crouching: boolean;
}

export interface InteractionTarget {
  id: string;
  label: string;
  actions: InteractionAction[];
  object: THREE.Object3D;
  position: THREE.Vector3;
  reach?: number;
}

export interface WorldContext {
  state: Readonly<RunState>;
  time: number;
  peekingDoorId?: DoorId | null;
}

export interface TorchState {
  on: boolean;
  charge: number;
  cells: number;
  toggledAt: number;
  replacedAt: number;
}

export interface LensPose {
  position: [number, number, number];
  direction: [number, number, number];
}

export interface FlashlightContext {
  torch: Readonly<TorchState>;
  phase: GamePhase;
  time: number;
  walking: boolean;
  sprinting: boolean;
  crouching: boolean;
  reducedMotion: boolean;
  occluders: THREE.Object3D[];
}

export interface FlashlightRig {
  group: THREE.Group;
  lens: THREE.Object3D;
  light: THREE.SpotLight;
  update(dt: number, context: FlashlightContext): void;
  getLensPose(): LensPose;
  dispose(): void;
}

export interface GameWorld {
  scene: THREE.Scene;
  spawn: PlayerSpawn;
  targets: InteractionTarget[];
  colliders: THREE.Box3[];
  occluders: THREE.Object3D[];
  update(dt: number, context: WorldContext): void;
  dispose(): void;
}

export interface GameSettings {
  volume: number;
  muted: boolean;
  sensitivity: number;
  reducedMotion: boolean;
}

export interface InteractionPrompt {
  target: string;
  label: string;
  actions: InteractionAction[];
}

export interface UISnapshot {
  state: Readonly<RunState>;
  settings: GameSettings;
  canContinue: boolean;
  title: string;
  objective: string;
  prompt?: InteractionPrompt;
  message?: string;
}

export interface UICallbacks {
  onStart(): void;
  onContinue(): void;
  onResume(): void;
  onPause(): void;
  onInteract(action?: InteractionAction): void;
  onRetry(): void;
  onMenu(): void;
}

export interface GameUI {
  update(snapshot: UISnapshot): void;
  toast(message: string): void;
  dispose(): void;
}

export type AudioCueId = 'engine-stall' | 'night-ambience' | 'footstep' | 'interact' | 'torch-toggle' | 'map-found';

export interface GameAudio {
  start(): Promise<void> | void;
  cue(id: AudioCueId, position?: [number, number, number]): void;
  setPaused(paused: boolean): void;
  setVolume(volume: number, muted: boolean): void;
  dispose(): void;
}

export const CAMPAIGN_MISSION_ORDER = [
  'mission-1-gate', 'mission-2-well', 'mission-3-yard', 'mission-4-rear-lane',
  'mission-5-pond-house', 'mission-6-jetty', 'mission-7-shrine', 'mission-8-exit',
] as const;
export type CampaignMissionId = typeof CAMPAIGN_MISSION_ORDER[number];
export const CAMPAIGN_INTRO_IDS = ['cs1', 'cs2', 'cs3', 'cs4', 'cs5', 'cs6', 'cs7', 'cs8'] as const;
export type CampaignIntroId = typeof CAMPAIGN_INTRO_IDS[number];
export const CAMPAIGN_CHECKPOINT_IDS = [
  'gate-start', 'village-inner', 'well-paper', 'rear-lane',
  'pond-porch', 'jetty', 'shrine-bank', 'shrine-resolved',
] as const;
export type CampaignCheckpointId = typeof CAMPAIGN_CHECKPOINT_IDS[number];
export const CAMPAIGN_BOUNDARY_IDS = [
  'village-inside', 'yard-approach', 'rear-lane-entry', 'pond-porch-arrival',
  'jetty-entry', 'shrine-bank-arrival', 'exit-player-trigger',
] as const;
export type CampaignBoundaryId = typeof CAMPAIGN_BOUNDARY_IDS[number];
export const CAMPAIGN_WORLD_FACT_IDS = ['pond-shortcut-open', 'jetty-bridge-lowered'] as const;
export type CampaignWorldFactId = typeof CAMPAIGN_WORLD_FACT_IDS[number];

export interface CampaignProgress {
  completedMissions: CampaignMissionId[];
  clues: RunClueId[];
  checkpoint: CampaignCheckpointId;
  tutorialProvided: boolean;
  resolved: boolean;
  worldFacts: CampaignWorldFactId[];
  providedIntros: CampaignIntroId[];
  autoplaySuppressedThrough: number;
}

export interface CampaignCapabilities {
  schema: 'campaign-1';
  revision: string;
  missions: readonly CampaignMissionId[];
  checkpoints: readonly CampaignCheckpointId[];
  boundaries: readonly CampaignBoundaryId[];
  worldFacts: readonly CampaignWorldFactId[];
  tutorialOpportunity: boolean;
  shrineNameTransaction: boolean;
  resolvedExitState: boolean;
  realPlayerExitTrigger: boolean;
}

export interface CampaignRequirements {
  missions: readonly CampaignMissionId[];
  checkpoint: CampaignCheckpointId;
  boundaries: readonly CampaignBoundaryId[];
  worldFacts: readonly CampaignWorldFactId[];
  tutorialOpportunity: boolean;
  shrineNameTransaction: boolean;
  resolvedExitState: boolean;
  realPlayerExitTrigger: boolean;
}

export type CampaignEvent =
  | { type: 'map-inspected' }
  | { type: 'collect-paper'; id: StoryClueId }
  | { type: 'tutorial-provided'; opportunity: 'well-approach' | 'yard-fallback' }
  | { type: 'route-fact-earned'; id: CampaignWorldFactId }
  | { type: 'reevaluate-boundaries' }
  | { type: 'shrine-resolved' };

export interface CampaignObservation {
  phase: GamePhase;
  gameplayInputAvailable: boolean;
  hunt: 'inactive' | 'active' | 'unknown';
  playerBoundaries: readonly CampaignBoundaryId[];
}

export interface CampaignTransitionResult {
  status: 'changed' | 'repeat' | 'locked' | 'unavailable' | 'capability-blocked';
  progress: CampaignProgress;
  newlyUnlocked: CampaignMissionId[];
  introCandidate: CampaignIntroId | null;
  checkpointChanged: boolean;
}

export interface CampaignIntroStartContext {
  phase: GamePhase;
  origin: 'new-run' | 'mission-unlock' | 'manual-replay' | 'restore';
  presentationOwnership: 'granted' | 'blocked';
  presentationStartReady: boolean;
}

export type CampaignIntroStartResult =
  | { status: 'accepted'; receipt: 'added' | 'existing'; progress: CampaignProgress }
  | { status: 'repeat' | 'locked' | 'unavailable' | 'capability-blocked'; progress: CampaignProgress };

export interface CampaignSaveData {
  product: 'ma-giau-lac';
  version: 1;
  schema: 'campaign-1';
  state: { progress: CampaignProgress; playTimeSeconds: number };
}

export type CampaignSaveParseResult =
  | { ok: true; source: 'campaign' | 'own-legacy-gate' | 'own-legacy-well'; save: CampaignSaveData }
  | { ok: false; reason: 'invalid-save' | 'unsupported-schema' | 'own-legacy-advanced-migration-blocked' };
export type CampaignSaveBuildResult =
  | { ok: true; save: CampaignSaveData }
  | { ok: false; reason: 'invalid-save' | 'unsupported-world' };
export type CampaignRestorePlan =
  | { kind: 'checkpoint'; progress: CampaignProgress; checkpoint: CampaignCheckpointId; playTimeSeconds: number }
  | { kind: 'completed'; progress: CampaignProgress; playTimeSeconds: number };
export type CampaignRestoreResult =
  | { ok: true; plan: CampaignRestorePlan }
  | { ok: false; reason: 'invalid-save' | 'unsupported-world' };

```


BASELINE SOURCE src/ma-giau-lac/world/doors.ts
```ts
import * as THREE from 'three';

const DOOR_ENDPOINT_EPSILON = 1e-6;

export interface DoorSpec {
  parent: THREE.Object3D;
  id: string;
  position: [number, number, number];
  width: number;
  height: number;
  thickness: number;
  swingDirection: 1 | -1;
  hinge: 'left' | 'right';
  material: THREE.Material;
  handleMaterial: THREE.Material;
  colliders: THREE.Box3[];
  occluders: THREE.Object3D[];
}

export interface DoorRuntime {
  group: THREE.Group;
  leaf: THREE.Mesh;
  collider: THREE.Box3;
  rightLeaf?: THREE.Mesh;
  rightCollider?: THREE.Box3;
  update(open: boolean, peeking: boolean, dt: number): void;
  dispose(): void;
}

/** Build a hinged, collidable timber leaf. Door materials are borrowed; geometry is owned. */
export function createDoor(spec: DoorSpec): DoorRuntime {
  if (!(spec.width > 0 && spec.height > 0 && spec.thickness > 0)) {
    throw new RangeError('Door dimensions must be positive.');
  }

  const group = new THREE.Group();
  group.name = `door-${spec.id}`;
  // `position` is the center of the doorway; offset the pivot to the selected jamb.
  group.position.set(
    spec.position[0] + (spec.hinge === 'left' ? -spec.width / 2 : spec.width / 2),
    spec.position[1],
    spec.position[2],
  );
  const leafGroup = new THREE.Group();
  leafGroup.name = `door-${spec.id}-leaf-pivot`;
  group.add(leafGroup);
  const geometries = new Set<THREE.BufferGeometry>();
  let disposed = false;

  const own = <T extends THREE.BufferGeometry>(geometry: T): T => {
    geometries.add(geometry);
    return geometry;
  };
  const centerX = spec.hinge === 'left' ? spec.width / 2 : -spec.width / 2;
  const panel = new THREE.Mesh(
    own(new THREE.BoxGeometry(spec.width, spec.height, spec.thickness)),
    spec.material,
  );
  panel.name = spec.id === 'house-front' ? 'house-front-door-leaf' : `${spec.id}-door-leaf`;
  panel.position.set(centerX, spec.height / 2, 0);
  panel.castShadow = true;
  panel.receiveShadow = true;
  leafGroup.add(panel);

  // Narrow raised boards make the panel read as a hand-built plank door in the lantern light.
  const boardWidth = spec.width / 5 - 0.012;
  const boardGeometry = own(new THREE.BoxGeometry(boardWidth, spec.height - 0.04, 0.016));
  for (let index = 0; index < 5; index++) {
    const board = new THREE.Mesh(boardGeometry, spec.material);
    board.name = `door-${spec.id}-plank-${index}`;
    board.position.set(
      centerX + (index - 2) * (spec.width / 5),
      spec.height / 2,
      spec.thickness / 2 + 0.009,
    );
    board.castShadow = true;
    board.receiveShadow = true;
    leafGroup.add(board);
  }

  const handleX = centerX + (spec.hinge === 'left' ? -spec.width / 2 + 0.14 : spec.width / 2 - 0.14);
  const handleBase = new THREE.Mesh(own(new THREE.CylinderGeometry(0.045, 0.045, 0.025, 10)), spec.handleMaterial);
  handleBase.name = `door-${spec.id}-handle-base`;
  handleBase.rotation.x = Math.PI / 2;
  handleBase.position.set(handleX, 1.02, spec.thickness / 2 + 0.025);
  handleBase.castShadow = true;
  leafGroup.add(handleBase);
  const handle = new THREE.Mesh(own(new THREE.SphereGeometry(0.045, 10, 7)), spec.handleMaterial);
  handle.name = `door-${spec.id}-handle`;
  handle.position.set(handleX, 1.02, spec.thickness / 2 + 0.06);
  handle.castShadow = true;
  leafGroup.add(handle);

  const hingeGeometry = own(new THREE.CylinderGeometry(0.025, 0.025, Math.min(spec.height, 0.14), 7));
  for (const y of [0.12, spec.height / 2, spec.height - 0.12]) {
    const hinge = new THREE.Mesh(hingeGeometry, spec.handleMaterial);
    hinge.name = `door-${spec.id}-hinge`;
    hinge.position.set(0, y, 0);
    hinge.castShadow = true;
    leafGroup.add(hinge);
  }

  spec.parent.add(group);
  const collider = new THREE.Box3();
  const refreshCollider = () => {
    group.updateWorldMatrix(true, true);
    collider.setFromObject(panel);
  };
  refreshCollider();
  spec.colliders.push(collider);
  spec.occluders.push(panel);

  return {
    group,
    leaf: panel,
    collider,
    update(open, peeking, dt) {
      if (disposed) return;
      const safeDt = Number.isFinite(dt) ? Math.max(0, dt) : 0;
      const degrees = open ? 90 : peeking ? 18 : 0;
      const target = THREE.MathUtils.degToRad(degrees * spec.swingDirection);
      if (safeDt > 0) {
        const angle = THREE.MathUtils.damp(group.rotation.y, target, 14, safeDt);
        group.rotation.y = Math.abs(angle - target) <= DOOR_ENDPOINT_EPSILON ? target : angle;
      }
      refreshCollider();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      group.removeFromParent();
      const colliderIndex = spec.colliders.indexOf(collider);
      if (colliderIndex >= 0) spec.colliders.splice(colliderIndex, 1);
      const occluderIndex = spec.occluders.indexOf(panel);
      if (occluderIndex >= 0) spec.occluders.splice(occluderIndex, 1);
      for (const geometry of geometries) geometry.dispose();
      geometries.clear();
    },
  };
}

```


BASELINE SOURCE src/ma-giau-lac/world/index.ts
```ts
import * as THREE from 'three';
import type { DoorId, GameWorld, InteractionTarget, WorldContext } from '../contracts';
import { createDoor, type DoorRuntime } from './doors';

const H = Math.PI;

const clampSegment = (
  a: THREE.Vector3,
  b: THREE.Vector3,
  radiusTop: number,
  radiusBottom: number,
  material: THREE.Material,
  name: string,
  parent: THREE.Object3D,
  own: (geometry: THREE.BufferGeometry) => THREE.BufferGeometry,
  opaque = true,
  occluders?: THREE.Object3D[],
) => {
  const direction = new THREE.Vector3().subVectors(b, a);
  const mesh = new THREE.Mesh(own(new THREE.CylinderGeometry(radiusTop, radiusBottom, direction.length(), 7)), material);
  mesh.name = name;
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  if (opaque && occluders) occluders.push(mesh);
  return mesh;
};

export function createWorld(): GameWorld {
  const scene = new THREE.Scene();
  scene.name = 'ma-giau-lac-1900s-thatched-hamlet';
  scene.background = new THREE.Color(0x020202);
  scene.fog = new THREE.FogExp2(0x030302, 0.042);

  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const boxGeometries = new Map<string, THREE.BoxGeometry>();
  const colliders: THREE.Box3[] = [];
  const occluders: THREE.Object3D[] = [];
  const targets: InteractionTarget[] = [];
  const doorRuntimes: Partial<Record<DoorId, DoorRuntime>> = {};
  const doorTargets: Partial<Record<DoorId, InteractionTarget>> = {};
  const lanternLights: Array<{ light: THREE.PointLight; base: number; phase: number; flicker?: 'erratic' }> = [];
  let disposed = false;

  function own<T extends THREE.BufferGeometry>(geometry: T): T {
    geometries.add(geometry);
    return geometry;
  }

  function boxGeometry(width: number, height: number, depth: number) {
    const key = `${width.toFixed(4)}:${height.toFixed(4)}:${depth.toFixed(4)}`;
    let geometry = boxGeometries.get(key);
    if (!geometry) {
      geometry = own(new THREE.BoxGeometry(width, height, depth));
      boxGeometries.set(key, geometry);
    }
    return geometry;
  }

  const toonSteps = new Uint8Array([60, 140, 230]);
  const toonRamp = new THREE.DataTexture(toonSteps, toonSteps.length, 1, THREE.RedFormat);
  toonRamp.minFilter = THREE.NearestFilter;
  toonRamp.magFilter = THREE.NearestFilter;
  toonRamp.needsUpdate = true;
  textures.add(toonRamp);

  function matte(color: number, options: THREE.MeshStandardMaterialParameters = {}) {
    const { roughness: _r, metalness: _m, ...toonOptions } = options;
    const material = new THREE.MeshToonMaterial({ color, gradientMap: toonRamp, ...toonOptions });
    materials.add(material);
    return material;
  }

  function surfaceTexture(
    name: string,
    size: number,
    pattern: 'daub' | 'thatch' | 'wattle' | 'timber' | 'earth' | 'concrete',
    repeat: [number, number],
  ) {
    const pixels = new Uint8Array(size * size * 4);
    let seed = name.split('').reduce((value, char) => (value * 33 + char.charCodeAt(0)) >>> 0, 2166136261);
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const concreteLayers = pattern === 'concrete'
      ? [3, 6, 12].map(cells => ({ cells, values: Array.from({ length: cells * cells }, random) }))
      : [];
    const period = size - 1;
    const wrap = (value: number, length: number) => ((value % length) + length) % length;
    const concreteNoise = (x: number, y: number) => {
      let total = 0;
      for (let octave = 0; octave < concreteLayers.length; octave++) {
        const { cells, values } = concreteLayers[octave];
        const u = wrap(x / period * cells, cells);
        const v = wrap(y / period * cells, cells);
        const ix = Math.floor(u);
        const iy = Math.floor(v);
        const tx = u - ix;
        const ty = v - iy;
        const sx = tx * tx * (3 - 2 * tx);
        const sy = ty * ty * (3 - 2 * ty);
        const at = (dx: number, dy: number) => values[wrap(iy + dy, cells) * cells + wrap(ix + dx, cells)];
        total += THREE.MathUtils.lerp(THREE.MathUtils.lerp(at(0, 0), at(1, 0), sx), THREE.MathUtils.lerp(at(0, 1), at(1, 1), sx), sy) * 0.5 ** octave;
      }
      return total / 1.75;
    };
    const cracks = pattern === 'concrete' ? new Float32Array(size * size) : undefined;
    const wetStreaks = pattern === 'concrete'
      ? Array.from({ length: 3 }, () => ({ x: random() * period, y: random() * period, width: size * (0.012 + random() * 0.018) }))
      : [];
    if (cracks) {
      const mark = (x: number, y: number) => {
        const px = wrap(Math.round(x), period);
        const py = wrap(Math.round(y), period);
        cracks[py * size + px] = 1;
      };
      const walk = (startX: number, startY: number, initialAngle: number, steps: number, branch: boolean) => {
        let x = startX;
        let y = startY;
        let angle = initialAngle;
        for (let step = 0; step < steps; step++) {
          angle += (random() - 0.5) * 0.9;
          const length = size * (0.018 + random() * 0.026);
          const dx = Math.cos(angle) * length;
          const dy = Math.sin(angle) * length;
          const samples = Math.ceil(length * 2);
          for (let sample = 0; sample <= samples; sample++) mark(x + dx * sample / samples, y + dy * sample / samples);
          x += dx;
          y += dy;
          if (branch && (step === 5 || step === 10)) walk(x, y, angle + (random() > 0.5 ? 0.8 : -0.8), 5, false);
        }
      };
      for (let line = 0; line < 2; line++) walk(random() * period, random() * period, 0.8 + random() * 1.5, 17, true);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let r = 212;
        let g = 198;
        let b = 172;
        const grain = (random() - 0.5) * 38;

        if (pattern === 'daub') {
          const damp = Math.max(0, (y - size * 0.62) / (size * 0.38));
          const stain = Math.sin(x * 0.14) * Math.cos(y * 0.09) * 18;
          const straw = ((x * 7 + y * 3) % 29 === 0 && random() > 0.42) || ((x * 3 - y * 5 + 500) % 31 === 0 && random() > 0.48);
          const crack =
            (Math.abs(((x + Math.floor(Math.sin(y * 0.22) * 3)) % 43) - 11) === 0 && y > 14 && y < size - 10) ||
            (Math.abs(((y + Math.floor(Math.cos(x * 0.19) * 2)) % 51) - 23) === 0 && x % 43 > 8 && x % 43 < 24);
          let v = 204 + grain * 0.75 + stain - damp * 58;
          if (straw) v += 34;
          if (crack) v -= 62;
          r = v * 1.03;
          g = v * 0.95 - damp * 8;
          b = v * 0.82 - damp * 14;
        } else if (pattern === 'thatch') {
          const streak = Math.sin(x * 1.65 + random() * 0.9) * 26 + Math.sin(x * 0.47 + y * 0.08) * 14;
          const tierShadow = (y % 24 < 4 ? -44 : 0) + (y % 24 > 20 ? 12 : 0);
          const soot = y < size * 0.22 ? -22 : 0;
          const rotSpot = Math.sin(x * 0.19 + 1.3) * Math.sin(y * 0.21 + 0.7) > 0.72 ? -32 : 0;
          const v = 196 + streak + tierShadow + soot + rotSpot + grain * 0.55;
          r = v * 1.04;
          g = v * 0.94;
          b = v * 0.74;
        } else if (pattern === 'wattle') {
          const slatX = x % 16;
          const slatY = y % 16;
          const over = ((Math.floor(x / 16) + Math.floor(y / 16)) & 1) === 0;
          const gap = slatX < 2 || slatY < 2;
          let v = gap ? 78 : over ? 196 + Math.sin(y * 0.5) * 14 : 164 + Math.sin(x * 0.5) * 14;
          v += grain * 0.45;
          r = v * 1.04;
          g = v * 0.92;
          b = v * 0.71;
        } else if (pattern === 'timber') {
          const plankEdge = x % 24 === 0 || x % 24 === 1;
          const ring = Math.sin(x * 0.85 + Math.sin(y * 0.08) * 2.4) * 16;
          const rot = y > size * 0.78 ? -(y - size * 0.78) * 1.6 : 0;
          const v = 188 + ring + rot + (plankEdge ? -48 : 0) + grain * 0.5;
          r = v * 1.02;
          g = v * 0.9;
          b = v * 0.76;
        } else if (pattern === 'concrete') {
          const noise = concreteNoise(x, y);
          const mold = THREE.MathUtils.smoothstep(noise, 0.38, 0.7);
          let wet = 0;
          for (const streak of wetStreaks) {
            const offset = (concreteNoise(x + 17, y + 31) - 0.5) * size * 0.06;
            const distance = Math.abs(wrap(x - streak.x - offset + period / 2, period) - period / 2);
            const vertical = Math.abs(wrap(y - streak.y + period / 2, period) - period / 2) / period;
            wet += Math.exp(-((distance / streak.width) ** 2)) * THREE.MathUtils.smoothstep(0.38 - vertical, 0, 0.25);
          }
          const v = 199 + (noise - 0.5) * 30 + grain * 0.12 - mold * 91 - wet * 22 - cracks![wrap(y, period) * size + wrap(x, period)] * 48;
          r = v * 0.96;
          g = v * 0.94;
          b = v * 0.88 - mold * 3;
        } else {
          const puddle = Math.sin(x * 0.13) * Math.cos(y * 0.15) > 0.66 ? -36 : 0;
          const pebble = random() > 0.985 ? 36 : random() < 0.015 ? -44 : 0;
          const v = 184 + grain + puddle + pebble;
          r = v * 1.01;
          g = v * 0.93;
          b = v * 0.8;
        }

        const i = (y * size + x) * 4;
        pixels[i] = Math.round(THREE.MathUtils.clamp(r, 0, 255));
        pixels[i + 1] = Math.round(THREE.MathUtils.clamp(g, 0, 255));
        pixels[i + 2] = Math.round(THREE.MathUtils.clamp(b, 0, 255));
        pixels[i + 3] = 255;
      }
    }

    if (pattern === 'concrete') {
      for (let index = 0; index < size; index++) {
        for (let channel = 0; channel < 4; channel++) {
          pixels[(index * size + period) * 4 + channel] = pixels[index * size * 4 + channel];
          pixels[(period * size + index) * 4 + channel] = pixels[index * 4 + channel];
        }
      }
    }

    const texture = new THREE.DataTexture(pixels, size, size, THREE.RGBAFormat);
    texture.name = `${name}-wear`;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(...repeat);
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    textures.add(texture);
    return texture;
  }

  function mesh(name: string, geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = scene, opaque = true) {
    const object = new THREE.Mesh(geometry, material);
    object.name = name;
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    if (opaque) occluders.push(object);
    return object;
  }

  function box(
    name: string,
    size: [number, number, number],
    position: [number, number, number],
    material: THREE.Material,
    parent: THREE.Object3D = scene,
    collider = false,
  ) {
    const object = mesh(name, boxGeometry(...size), material, parent);
    object.position.set(...position);
    if (collider) {
      object.updateWorldMatrix(true, false);
      colliders.push(new THREE.Box3().setFromObject(object));
    }
    return object;
  }

  function cylinder(
    name: string,
    radiusTop: number,
    radiusBottom: number,
    height: number,
    position: [number, number, number],
    material: THREE.Material,
    parent: THREE.Object3D = scene,
    radialSegments = 8,
    collider = false,
  ) {
    const object = mesh(name, own(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegments)), material, parent);
    object.position.set(...position);
    if (collider) {
      object.updateWorldMatrix(true, false);
      colliders.push(new THREE.Box3().setFromObject(object));
    }
    return object;
  }

  const ground = matte(0x11110f, { map: surfaceTexture('village-ground', 64, 'earth', [6, 6]) });
  const lane = matte(0x1c1915, { map: surfaceTexture('mud-earth-lane', 96, 'earth', [5, 9]) });
  const packedEarth = matte(0x28241e, { map: surfaceTexture('packed-earth-verge', 64, 'earth', [4, 4]) });
  const mudWall = matte(0x887255, { map: surfaceTexture('mud-straw-daub', 128, 'daub', [2, 1]) });
  const mudWallDark = matte(0x63513c, { map: surfaceTexture('mud-straw-damp', 96, 'daub', [2, 1]) });
  const mossyBase = matte(0x423e2e, { map: surfaceTexture('moss-earth-plinth', 64, 'earth', [3, 1]) });
  const concreteWall = matte(0x9b9487, { map: surfaceTexture('aged-moldy-concrete', 256, 'concrete', [1, 1]) });
  const concreteDark = matte(0x5d5950, { map: surfaceTexture('damp-moldy-concrete', 256, 'concrete', [1, 1]) });
  const concreteMold = matte(0x3a3731, { map: surfaceTexture('moss-stained-concrete', 128, 'concrete', [1, 1]) });
  const concretePillar = matte(0x595349, { map: surfaceTexture('concrete-column-weather', 128, 'concrete', [1, 1]) });
  const wattleMat = matte(0x786142, { map: surfaceTexture('woven-bamboo-wattle', 64, 'wattle', [2, 2]) });
  const wood = matte(0x4c3727, { map: surfaceTexture('rotted-timber-dark', 96, 'timber', [1, 3]) });
  const woodLight = matte(0x745940, { map: surfaceTexture('weathered-timber-light', 96, 'timber', [1, 3]) });
  const bamboo = matte(0x626642, { map: surfaceTexture('aged-bamboo-culm', 64, 'timber', [1, 2]) });
  const bambooDry = matte(0x887d56, { map: surfaceTexture('dried-bamboo-pole', 64, 'timber', [1, 2]) });
  const thatchMain = matte(0x786648, { map: surfaceTexture('dried-palm-thatch', 128, 'thatch', [3, 2]) });
  const thatchDark = matte(0x5a4d37, { map: surfaceTexture('soot-rotted-thatch', 128, 'thatch', [3, 2]) });
  const thatchDry = matte(0x8e7b57, { map: surfaceTexture('sun-bleached-straw', 96, 'thatch', [2, 2]) });
  const rustedIron = matte(0x43352c);
  const tarnishedBrass = matte(0x756042);
  const hempRope = matte(0x7f6c4d);
  const parchment = matte(0xb59e72, { side: THREE.DoubleSide, map: surfaceTexture('do-paper', 64, 'daub', [1, 1]) });
  const ink = matte(0x2e251c);
  const fadedRedCloth = matte(0x7b4035, { side: THREE.DoubleSide });
  const fadedIndigoCloth = matte(0x41484d, { side: THREE.DoubleSide });
  const lanternFlameMat = matte(0xffba5c, { color: 0xffb34f, emissive: 0xff8a24, emissiveIntensity: 1.55 });
  const altarFlameMat = matte(0xffba5c, { color: 0xffb34f, emissive: 0xff8a24, emissiveIntensity: 2.4 });
  const lanternPane = matte(0xc9a165, { transparent: true, opacity: 0.34, side: THREE.DoubleSide });
  const foliage = matte(0x293b2c);
  const foliageLight = matte(0x425538);
  const bananaLeaf = matte(0x4f633e, { side: THREE.DoubleSide });
  const clayJar = matte(0x694231, { map: surfaceTexture('cracked-earthen-jar', 64, 'daub', [1, 2]) });
  const sootStone = matte(0x312e29);
  const waterMaterial = matte(0x1d3a3e, {
    color: 0x1d3a3e,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });
  const reedMaterial = matte(0x70744b);
  const charScar = matte(0x100e0c, { map: surfaceTexture('fire-charred-scar', 96, 'concrete', [1, 1]), roughness: 1 });
  const deadVine = matte(0x241f16);
  const cobweb = matte(0xd7dbd1, { transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false });
  const shroudCloth = matte(0x45433e, { side: THREE.DoubleSide, map: surfaceTexture('torn-burial-shroud', 64, 'daub', [1, 2]) });
  const boardedPlankMat = matte(0x241d15, { map: surfaceTexture('nailed-boarded-plank', 64, 'timber', [1, 1]) });
  const ashPile = matte(0x191713);
  const haunterGlint = matte(0x8fffc4, { color: 0x274436, emissive: 0x3fffa0, emissiveIntensity: 2.1 });

  function buildOilLantern(name: string, position: [number, number, number], parent: THREE.Object3D) {
    const lantern = new THREE.Group();
    lantern.name = `${name}-cage`;
    lantern.position.set(...position);
    parent.add(lantern);
    cylinder(`${name}-base`, 0.11, 0.13, 0.065, [0, -0.15, 0], rustedIron, lantern, 8);
    cylinder(`${name}-upper-cap`, 0.075, 0.13, 0.075, [0, 0.15, 0], rustedIron, lantern, 8);
    const glass = box(`${name}-glass`, [0.15, 0.22, 0.15], [0, 0, 0], lanternPane, lantern);
    glass.castShadow = false;
    glass.receiveShadow = false;
    glass.userData.outlineParameters = { visible: false };
    for (const x of [-0.082, 0.082]) {
      for (const z of [-0.082, 0.082]) {
        box(`${name}-cage-post-${x}-${z}`, [0.016, 0.25, 0.016], [x, 0, z], rustedIron, lantern);
      }
    }
    const flame = mesh(`${name}-flame`, own(new THREE.ConeGeometry(0.036, 0.12, 5)), lanternFlameMat, lantern, false);
    flame.position.set(0, -0.01, 0);
    flame.castShadow = false;
    flame.userData.outlineParameters = { visible: false };
    const handle = mesh(`${name}-handle`, own(new THREE.TorusGeometry(0.105, 0.011, 5, 12, Math.PI)), tarnishedBrass, lantern, false);
    handle.rotation.z = Math.PI;
    handle.position.y = 0.205;
    return lantern;
  }

  scene.add(new THREE.HemisphereLight(0x8899ad, 0x3b3022, 0.14));
  const moon = new THREE.DirectionalLight(0xb2c4dc, 0.24);
  moon.name = 'pale-1900s-moonlight';
  moon.position.set(-6, 13.5, 9);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  moon.shadow.camera.left = -18;
  moon.shadow.camera.right = 18;
  moon.shadow.camera.top = 18;
  moon.shadow.camera.bottom = -18;
  scene.add(moon);

  const spawn = { position: [0, 1.6, 4.4] as [number, number, number], yaw: 0, pitch: 0, crouching: false };
  const lawn = mesh('village-ground', own(new THREE.PlaneGeometry(46, 44)), ground);
  lawn.rotation.x = -H / 2;
  lawn.position.set(0, -0.065, -7);

  box('lane-packed-earth', [3.9, 0.12, 32], [0, -0.005, -10], lane);
  box('lane-left-verge', [0.32, 0.08, 25], [-2.1, 0.015, -10.5], packedEarth);
  box('lane-right-verge', [0.32, 0.08, 25], [2.1, 0.015, -10.5], packedEarth);
  for (let row = 0; row < 9; row++) {
    const z = -3.8 - row * 2.4;
    const rutLeft = box(`lane-cart-rut-left-${row}`, [0.11, 0.012, 1.25], [-0.58 + (row % 2) * 0.03, 0.058, z], mudWallDark);
    rutLeft.rotation.y = (row % 3 - 1) * 0.03;
    const rutRight = box(`lane-cart-rut-right-${row}`, [0.11, 0.012, 1.25], [0.58 - (row % 2) * 0.03, 0.058, z], packedEarth);
    rutRight.rotation.y = (row % 3 - 1) * -0.025;
  }

  const gate = new THREE.Group();
  gate.name = 'weathered-bamboo-village-gate';
  scene.add(gate);
  const gatePostZ = -1.35;
  const fenceSpineZ = gatePostZ - 0.8;
  for (const side of [-1, 1]) {
    const x = side * 1.42;
    const post = cylinder(`gate-post-${side}`, 0.11, 0.155, 3.28, [x, 1.64, gatePostZ], bambooDry, gate, 8, true);
    post.rotation.z = side * -0.018;
    cylinder(`gate-post-footing-stone-${side}`, 0.19, 0.24, 0.14, [x, 0.07, gatePostZ], sootStone, gate, 8);
    cylinder(`gate-post-footing-stone-inner-${side}`, 0.15, 0.19, 0.1, [x, 0.17, gatePostZ], mossyBase, gate, 7);
    for (let ringIdx = 0; ringIdx < 4; ringIdx++) {
      const nodeRing = mesh(
        `gate-post-node-${side}-${ringIdx}`,
        own(new THREE.TorusGeometry(0.135 - ringIdx * 0.006, 0.014, 5, 10)),
        hempRope,
        gate,
        false,
      );
      nodeRing.rotation.x = H / 2;
      nodeRing.position.set(x, 0.624 + ringIdx * 0.702, -1.35);
    }
    const fenceSectionCount = side === 1 ? 2 : 3;
    const fenceSlatCount = side === 1 ? 5 : 9;
    const fenceRailLength = side === 1 ? 1.65 : 3.5;
    const fenceRailCenterZ = side === 1 ? fenceSpineZ - 0.625 : fenceSpineZ - 1.1;
    for (let section = 0; section < fenceSectionCount; section++) {
      const z = fenceSpineZ - section * 1.25;
      const fPost = cylinder(`bamboo-fence-post-${side}-${section}`, 0.05, 0.07, 1.22, [side * 1.62, 0.61, z], bamboo, gate, 7, true);
      fPost.rotation.z = (section % 2 ? 1 : -1) * 0.035;
    }
    for (let rail = 0; rail < 2; rail++) {
      box(`bamboo-fence-rail-${side}-${rail}`, [0.08, 0.08, fenceRailLength], [side * 1.62, 0.42 + rail * 0.54, fenceRailCenterZ], bambooDry, gate, true);
    }
    for (let slat = 0; slat < fenceSlatCount; slat++) {
      const z = fenceSpineZ + 0.35 - slat * 0.42;
      const picket = cylinder(`bamboo-fence-slat-${side}-${slat}`, 0.024, 0.04, 1.18, [side * 1.62, 0.59, z], bamboo, gate, 6, true);
      picket.rotation.x = ((slat % 3) - 1) * 0.03;
    }
  }
  box('gate-crossbar-lantern-hanger', [3.55, 0.09, 0.09], [0, 3.33, -1.35], bambooDry, gate);
  const gateThatchHood = box('gate-thatch-hood', [3.75, 0.16, 0.72], [0, 3.54, -1.35], thatchDark, gate);
  gateThatchHood.rotation.x = 0.08;
  const gateLamp = buildOilLantern('gate-warm-lantern', [0, 2.91, -1.35], gate);
  const gateGlow = new THREE.PointLight(0xffa447, 4.0, 5.8, 2);
  gateGlow.name = 'gate-lantern-glow';
  gateLamp.add(gateGlow);
  lanternLights.push({ light: gateGlow, base: 9.5, phase: 0.4 });
  for (let tassel = 0; tassel < 7; tassel++) {
    const tx = -1.55 + tassel * 0.52;
    const strand = cylinder(
      `gate-straw-tassel-${tassel}`,
      0.012,
      0.02,
      0.26 + (tassel % 3) * 0.05,
      [tx, 3.09, -1.33],
      thatchDry,
      gate,
      5,
    );
    strand.rotation.z = ((tassel % 3) - 1) * 0.06;
  }
  const talisman = mesh('gate-paper-talisman-strip', own(new THREE.PlaneGeometry(0.16, 0.42)), parchment, gate);
  talisman.position.set(0.62, 2.73, -1.31);
  talisman.rotation.y = 0.1;
  for (let mark = 0; mark < 2; mark++) {
    box(`gate-paper-talisman-mark-${mark}`, [0.09, 0.05, 0.006], [0.62, 2.89 - mark * 0.18, -1.304], ink, gate);
  }

  const gateDoors = new THREE.Group();
  gateDoors.name = 'village-gate-hinged-panels';
  gateDoors.position.set(0, 0, -1.35);
  scene.add(gateDoors);
  const gateLeafWidth = Math.fround(1.42);
  const gateLeaves = [
    createDoor({
      parent: gateDoors,
      id: 'village-gate-left',
      position: [-gateLeafWidth / 2, 0, 0],
      width: gateLeafWidth,
      height: 2.44,
      thickness: 0.07,
      swingDirection: 1,
      hinge: 'left',
      material: wattleMat,
      handleMaterial: rustedIron,
      colliders,
      occluders,
    }),
    createDoor({
      parent: gateDoors,
      id: 'village-gate-right',
      position: [gateLeafWidth / 2, 0, 0],
      width: gateLeafWidth,
      height: 2.44,
      thickness: 0.07,
      swingDirection: -1,
      hinge: 'right',
      material: wattleMat,
      handleMaterial: rustedIron,
      colliders,
      occluders,
    }),
  ];
  doorRuntimes['village-gate'] = {
    group: gateDoors,
    leaf: gateLeaves[0]!.leaf,
    collider: gateLeaves[0]!.collider,
    rightLeaf: gateLeaves[1]!.leaf,
    rightCollider: gateLeaves[1]!.collider,
    update(open, peeking, dt) {
      for (const leaf of gateLeaves) leaf.update(open, peeking, dt);
    },
    dispose() {
      for (const leaf of gateLeaves) leaf.dispose();
    },
  };
  const addDoorTarget = (id: DoorId, label: string, object: THREE.Object3D, position: THREE.Vector3, reach: number) => {
    const target: InteractionTarget = { id, label, actions: ['open'], object, position, reach };
    targets.push(target);
    doorTargets[id] = target;
    return target;
  };
  addDoorTarget('village-gate', 'Cổng phên tre đầu xóm', gateDoors, new THREE.Vector3(0, 1, -1.35), 2.45);

  const cart = new THREE.Group();
  cart.name = 'broken-wooden-cart';
  cart.position.set(-1.5, 0, 0.94);
  cart.rotation.set(0.05, -0.16, -0.07);
  scene.add(cart);
  box('cart-bed-frame', [0.84, 0.09, 1.34], [0, 0.52, 0.08], wood, cart);
  for (let plank = 0; plank < 4; plank++) {
    box(
      `cart-bed-plank-${plank}`,
      [0.18, 0.035, 1.28],
      [-0.285 + plank * 0.19, 0.575, 0.08],
      plank % 2 ? woodLight : wood,
      cart,
    );
  }
  for (const side of [-1, 1]) {
    box(`cart-side-rail-${side}`, [0.055, 0.24, 1.26], [side * 0.41, 0.69, 0.08], wattleMat, cart);
    clampSegment(
      new THREE.Vector3(side * 0.36, 0.51, -0.52),
      new THREE.Vector3(side * 0.29, 0.16, -1.28),
      0.032,
      0.04,
      bambooDry,
      `cart-pull-shaft-${side}`,
      cart,
      own,
      true,
      occluders,
    );
  }
  box('cart-pull-crossbar', [0.66, 0.05, 0.05], [0, 0.17, -1.26], woodLight, cart);

  const wheelRimGeo = own(new THREE.TorusGeometry(0.36, 0.042, 6, 14));
  const leftWheel = new THREE.Group();
  leftWheel.name = 'cart-wooden-wheel-left';
  leftWheel.position.set(-0.48, 0.38, 0.12);
  cart.add(leftWheel);
  const leftRim = mesh('cart-wheel-rim-left', wheelRimGeo, wood, leftWheel);
  leftRim.rotation.y = H / 2;
  const leftHub = cylinder('cart-wheel-hub-left', 0.075, 0.075, 0.14, [0, 0, 0], rustedIron, leftWheel, 8);
  leftHub.rotation.z = H / 2;
  for (let spoke = 0; spoke < 6; spoke++) {
    const sp = box(`cart-wheel-spoke-left-${spoke}`, [0.03, 0.68, 0.035], [0, 0, 0], woodLight, leftWheel);
    sp.rotation.x = (spoke / 6) * H;
  }

  const fallenWheel = new THREE.Group();
  fallenWheel.name = 'cart-broken-wheel-right';
  fallenWheel.position.set(0.62, 0.08, 0.22);
  fallenWheel.rotation.set(0.12, 0.3, 1.38);
  cart.add(fallenWheel);
  const rightRim = mesh('cart-wheel-rim-right', wheelRimGeo, wood, fallenWheel);
  rightRim.rotation.y = H / 2;
  for (let spoke = 0; spoke < 4; spoke++) {
    const sp = box(`cart-wheel-spoke-right-${spoke}`, [0.03, 0.64, 0.035], [0, 0, 0], woodLight, fallenWheel);
    sp.rotation.x = (spoke / 4) * H;
  }

  const cartGroundY = 0.055;
  cart.updateWorldMatrix(true, true);
  cart.position.y += cartGroundY - new THREE.Box3().setFromObject(leftWheel, true).min.y;
  cart.updateWorldMatrix(true, true);
  const fallenWheelPosition = fallenWheel.getWorldPosition(new THREE.Vector3());
  fallenWheelPosition.y += cartGroundY - new THREE.Box3().setFromObject(fallenWheel, true).min.y;
  fallenWheel.position.copy(cart.worldToLocal(fallenWheelPosition));
  clampSegment(
    new THREE.Vector3(-0.51, 0.38, 0.12),
    new THREE.Vector3(0.34, 0.38, 0.12),
    0.04,
    0.04,
    wood,
    'cart-broken-axle',
    cart,
    own,
    true,
    occluders,
  );
  box('cart-axle-bearing', [0.13, 0.14, 0.12], [-0.36, 0.43, 0.12], wood, cart);
  const supportTop = cart.localToWorld(new THREE.Vector3(0.34, 0.48, 0.12));
  const supportHeight = supportTop.y - cartGroundY;
  const support = box('cart-broken-frame-rest', [0.1, supportHeight, 0.12], [0, 0, 0], woodLight, cart);
  support.position.copy(cart.worldToLocal(new THREE.Vector3(supportTop.x, cartGroundY + supportHeight / 2, supportTop.z)));
  support.quaternion.copy(cart.quaternion).invert();

  const basket = cylinder('cart-woven-bamboo-basket', 0.26, 0.19, 0.32, [0.14, 0.74, 0.38], wattleMat, cart, 9);
  basket.rotation.z = -0.14;
  const strawBundle = cylinder('cart-straw-sheaf', 0.16, 0.19, 0.56, [-0.16, 0.72, 0.34], thatchDry, cart, 7);
  strawBundle.rotation.x = H / 2 - 0.2;
  strawBundle.rotation.z = 0.28;

  const note = mesh('map-note', own(new THREE.BoxGeometry(0.33, 0.24, 0.014)), parchment, cart);
  note.position.set(-0.08, 0.61, -0.26);
  note.rotation.set(-H / 2 + 0.06, 0.12, -0.09);
  const cartDeckVertex = new THREE.Vector3();
  for (const object of [basket, strawBundle, note]) {
    object.updateMatrix();
    const vertices = object.geometry.getAttribute('position');
    let lowestPoint = Infinity;
    for (let vertex = 0; vertex < vertices.count; vertex++) {
      lowestPoint = Math.min(lowestPoint, cartDeckVertex.fromBufferAttribute(vertices, vertex).applyMatrix4(object.matrix).y);
    }
    object.position.y += 0.5925 - lowestPoint;
  }
  for (let mark = 0; mark < 3; mark++) {
    box(`map-note-handwriting-${mark}`, [0.2 - mark * 0.03, 0.008, 0.002], [0, 0.06 - mark * 0.055, 0.008], ink, note);
  }
  const mapPosition = new THREE.Vector3();
  cart.updateWorldMatrix(true, true);
  note.getWorldPosition(mapPosition);
  targets.push({
    id: 'map-note',
    label: 'Tờ họa đồ giấy dó ố vàng',
    actions: ['inspect'],
    object: note,
    position: mapPosition,
    reach: 2.2,
  });
  cart.updateWorldMatrix(true, true);
  colliders.push(new THREE.Box3().setFromObject(cart));

  const house = new THREE.Group();
  house.name = 'village-house';
  house.position.set(3.8, 0, -7.7);
  house.rotation.set(0.012, 0, -0.026);
  scene.add(house);
  const wallHeight = 3.05;
  const wallWidth = 7.4;
  const houseDepth = 6.6;
  const houseFrontZ = 2.4;
  const houseBackZ = houseFrontZ - houseDepth;
  const houseCenterZ = (houseFrontZ + houseBackZ) / 2;
  const floorTop = 0.2;
  const porchTop = 0.16;
  const wallThickness = 0.22;
  const roofOverhang = 0.55;
  const roofEaveY = 3.08;
  const roofPeakY = 4.55;
  const roofHalfRun = wallWidth / 2 + roofOverhang;
  const roofRise = roofPeakY - roofEaveY;
  const gableSlopeAngle = Math.atan2(roofRise, roofHalfRun);
  const roofSlopeLength = Math.hypot(roofHalfRun, roofRise);
  const roofLengthZ = houseDepth + wallThickness + roofOverhang * 2;
  const roofFrontZ = houseCenterZ + roofLengthZ / 2;
  const roofBackZ = houseCenterZ - roofLengthZ / 2;
  const porchBeamY = roofEaveY + 0.04;
  const doorWidth = 1.08;
  const doorHeight = 2.42;
  const leftWidth = (wallWidth - doorWidth) / 2;
  const porchColumnOuterX = wallWidth * 0.4696;
  const porchColumnInnerX = wallWidth * 0.1811;

  box('house-earthen-mound-plinth', [wallWidth + 0.46, 0.5, houseDepth + 0.46], [0, floorTop - 0.25, houseCenterZ], concreteDark, house);
  box('house-back-wall', [wallWidth, wallHeight, 0.22], [0, wallHeight / 2 + 0.12, houseBackZ], concreteWall, house, true);
  for (const side of [-1, 1]) {
    box(`house-side-wall-${side}`, [wallThickness, wallHeight, houseDepth], [side * (wallWidth / 2 - wallThickness / 2), wallHeight / 2 + 0.12, houseCenterZ], concreteWall, house, true);
  }
  const frontWallOuterX = wallWidth / 2 - 0.27;
  const frontWallInnerX = doorWidth / 2 + 0.13;
  const frontWallSpan = frontWallOuterX - frontWallInnerX;
  const frontWallCenterX = (frontWallOuterX + frontWallInnerX) / 2;
  box('house-front-wall-left', [frontWallSpan, wallHeight, 0.22], [-frontWallCenterX, wallHeight / 2 + 0.12, houseFrontZ], concreteWall, house, true);
  box('house-front-wall-right', [frontWallSpan, wallHeight, 0.22], [frontWallCenterX, wallHeight / 2 + 0.12, houseFrontZ], concreteWall, house, true);
  box('house-exposed-wattle-left', [0.78, 0.68, 0.03], [-1.72, 1.12, houseBackZ + 0.12], concreteMold, house);
  box('house-exposed-wattle-right', [0.72, 0.62, 0.03], [1.56, 0.96, houseBackZ + 0.12], concreteMold, house);

  box('house-fire-scorch-scar-back', [1.9, 2.1, 0.015], [-0.4, 1.3, houseBackZ + 0.135], charScar, house, false);
  box('house-fire-scorch-scar-side', [0.015, 1.5, 2.2], [wallWidth / 2 - 0.1, 0.95, -0.4], charScar, house, false);
  for (let strand = 0; strand < 6; strand++) {
    const vx = -wallWidth / 2 + 0.3 + strand * 0.42;
    const vine = clampSegment(
      new THREE.Vector3(vx, 0.12, houseBackZ + 0.14),
      new THREE.Vector3(vx + (strand % 2 ? 0.22 : -0.18), 2.4 - (strand % 3) * 0.3, houseBackZ + 0.13),
      0.012,
      0.022,
      deadVine,
      `house-dead-vine-${strand}`,
      house,
      own,
      false,
    );
    vine.castShadow = false;
  }
  for (const [cx, cz, rot] of [
    [-wallWidth / 2 + 0.22, houseBackZ + 0.16, 0.2],
    [wallWidth / 2 - 0.22, houseFrontZ + 0.08, -0.35],
  ] as const) {
    const web = mesh(`house-cobweb-${cx}`, own(new THREE.CircleGeometry(0.34, 7)), cobweb, house, false);
    web.position.set(cx, wallHeight + 0.02, cz);
    web.rotation.set(-H / 2, 0, rot);
    web.castShadow = false;
  }

  const porch = new THREE.Group();
  porch.name = 'house-front-porch';
  porch.position.set(0, 0, houseFrontZ + 0.52);
  house.add(porch);
  box('house-porch-rammed-earth-step', [wallWidth + 0.46, 0.42, 1.15], [0, porchTop - 0.21, 0], concreteDark, porch);
  const porchPostBottom = porchTop + 0.02;
  const porchCapitalY = porchBeamY - 0.08;
  const porchPostTop = porchCapitalY + 0.02;
  for (const colX of [-porchColumnOuterX, -porchColumnInnerX, porchColumnInnerX, porchColumnOuterX]) {
    box(`house-porch-post-${colX}`, [0.22, porchPostTop - porchPostBottom, 0.22], [colX, (porchPostBottom + porchPostTop) / 2, 0.06], concretePillar, porch, true);
    cylinder(`house-porch-foot-stone-${colX}`, 0.14, 0.23, 0.26, [colX, porchTop + 0.11, 0.06], concreteWall, porch, 8);
    box(`house-porch-capital-${colX}`, [0.3, 0.12, 0.3], [colX, porchCapitalY, 0.06], concreteDark, porch);
  }
  box('house-porch-bamboo-purlin', [wallWidth + 0.2, 0.18, 0.22], [0, porchBeamY, 0.06], concreteDark, porch);
  box('house-eave-fascia-front', [wallWidth + 0.5, 0.14, 0.16], [0, porchBeamY, roofFrontZ + 0.08 - porch.position.z], concreteMold, porch);

  const altar = new THREE.Group();
  altar.name = 'house-ancestral-altar-shelf';
  altar.position.set(0, floorTop, houseBackZ + 0.52);
  house.add(altar);
  const shelfTopY = 0.95;
  const shelfThickness = 0.06;
  const altarLegHeight = shelfTopY - shelfThickness;
  const altarVertex = new THREE.Vector3();
  function restOnAltar(object: THREE.Mesh, surfaceY: number) {
    object.updateMatrix();
    const vertices = object.geometry.getAttribute('position');
    let lowestPoint = Infinity;
    for (let vertex = 0; vertex < vertices.count; vertex++) {
      lowestPoint = Math.min(lowestPoint, altarVertex.fromBufferAttribute(vertices, vertex).applyMatrix4(object.matrix).y);
    }
    object.position.y += surfaceY - lowestPoint;
  }
  box('house-altar-shelf-top', [1.42, shelfThickness, 0.6], [0, shelfTopY - shelfThickness / 2, 0], woodLight, altar, true);
  for (const lx of [-0.6, 0.6]) {
    for (const lz of [-0.22, 0.22]) {
      box(`house-altar-leg-${lx}-${lz}`, [0.06, altarLegHeight, 0.06], [lx, altarLegHeight / 2, lz], wood, altar);
    }
  }
  const altarCloth = mesh('house-altar-shelf-cloth', own(new THREE.PlaneGeometry(1.3, 0.3)), shroudCloth, altar);
  altarCloth.rotation.x = -0.32;
  altarCloth.position.set(0, shelfTopY - 0.15 * Math.cos(0.32), 0.3 + 0.15 * Math.sin(0.32));
  const mirrorFrame = box('house-altar-mirror-frame', [0.46, 0.6, 0.06], [-0.3, 1.26, -0.17], wood, altar);
  mirrorFrame.rotation.z = 0.05;
  restOnAltar(mirrorFrame, shelfTopY);
  const mirrorArchShape = new THREE.Shape();
  mirrorArchShape.moveTo(-0.23, 0);
  mirrorArchShape.absarc(0, 0, 0.23, H, 0, true);
  mirrorArchShape.closePath();
  const mirrorArchGeometry = own(new THREE.ExtrudeGeometry(mirrorArchShape, { depth: 0.06, bevelEnabled: false, curveSegments: 10 }));
  mirrorArchGeometry.translate(0, 0, -0.03);
  const mirrorArch = mesh('house-altar-mirror-arch', mirrorArchGeometry, wood, mirrorFrame);
  mirrorArch.position.y = 0.3;
  const tabletBaseHeight = 0.045;
  box('house-altar-tablet-base', [0.38, tabletBaseHeight, 0.16], [0.32, shelfTopY + tabletBaseHeight / 2, -0.18], wood, altar);
  const ancestorTablet = mesh('house-altar-ancestor-tablet', own(new THREE.PlaneGeometry(0.3, 0.46)), parchment, altar);
  ancestorTablet.position.set(0.32, 1.22, -0.18);
  ancestorTablet.rotation.set(0, 0, -0.07);
  restOnAltar(ancestorTablet, shelfTopY + tabletBaseHeight - 0.005);
  for (let line = 0; line < 4; line++) {
    box(`house-altar-ancestor-tablet-glyph-${line}`, [0.02, 0.2, 0.004], [(line - 1.5) * 0.055, 0, 0.002], ink, ancestorTablet);
  }
  const trayHeight = 0.035;
  box('house-altar-offering-tray', [0.3, trayHeight, 0.18], [0, shelfTopY + trayHeight / 2, 0.2], woodLight, altar);
  for (const fruit of [-0.09, 0, 0.09]) {
    const fruitMesh = mesh(`house-altar-offering-fruit-${fruit}`, own(new THREE.SphereGeometry(0.045, 7, 6)), clayJar, altar, false);
    fruitMesh.position.set(fruit, 1.045, 0.17 + (fruit === 0 ? 0.05 : 0));
    restOnAltar(fruitMesh, shelfTopY + trayHeight);
  }
  cylinder('house-altar-incense-bowl', 0.09, 0.1, 0.08, [0, shelfTopY + 0.04, 0.0], sootStone, altar, 10);
  for (let stick = 0; stick < 5; stick++) {
    const angle = (stick / 5) * H * 2;
    const incenseStick = cylinder(
      `house-altar-incense-stick-${stick}`,
      0.004,
      0.004,
      0.26,
      [Math.cos(angle) * 0.03, 1.12, Math.sin(angle) * 0.03],
      bambooDry,
      altar,
      4,
      false,
    );
    incenseStick.rotation.z = Math.sin(angle) * 0.1;
    incenseStick.rotation.x = Math.cos(angle) * 0.1;
    restOnAltar(incenseStick, shelfTopY + 0.025);
  }
  const candleHolderHeight = 0.22;
  const candleHeight = 0.14;
  const candleFlameHeight = 0.09;
  const candleFlameBaseY = shelfTopY + candleHolderHeight + candleHeight;
  for (const chanDenX of [-0.5, 0.5]) {
    cylinder(`house-altar-candle-holder-${chanDenX}`, 0.03, 0.04, candleHolderHeight, [chanDenX, shelfTopY + candleHolderHeight / 2, -0.04], tarnishedBrass, altar, 8);
  }
  for (const candleX of [-0.5, 0.5]) {
    const candle = mesh(`house-altar-candle-${candleX}`, own(new THREE.CylinderGeometry(0.018, 0.022, 0.14, 6)), parchment, altar);
    candle.position.set(candleX, shelfTopY + candleHolderHeight + candleHeight / 2, -0.04);
    const candleFlame = mesh(`house-altar-candle-flame-${candleX}`, own(new THREE.ConeGeometry(0.034, candleFlameHeight, 5)), altarFlameMat, altar, false);
    candleFlame.position.set(candleX, candleFlameBaseY + candleFlameHeight / 2, -0.04);
    candleFlame.castShadow = false;
    candleFlame.userData.outlineParameters = { visible: false };
  }
  const altarGlow = new THREE.PointLight(0xffa44c, 8.5, 2.8, 2);
  altarGlow.name = 'house-altar-candle-glow';
  altarGlow.position.set(0, 1.38, 0.12);
  altar.add(altarGlow);
  lanternLights.push({ light: altarGlow, base: 8.5, phase: 2.6 });

  box('house-altar-ash-pile', [0.26, 0.015, 0.16], [-0.3, shelfTopY + 0.015 / 2, 0.1], ashPile, altar);
  const tippedUrn = cylinder('house-altar-fallen-urn', 0.055, 0.07, 0.1, [0.32, 0.965, 0.14], clayJar, altar, 8);
  tippedUrn.rotation.z = 1.25;
  restOnAltar(tippedUrn, shelfTopY);
  const shroudShape = new THREE.Shape();
  shroudShape.moveTo(-0.32, 0);
  shroudShape.lineTo(0.32, 0);
  shroudShape.lineTo(0.27, -0.58);
  shroudShape.lineTo(0.14, -0.46);
  shroudShape.lineTo(0.03, -0.64);
  shroudShape.lineTo(-0.11, -0.44);
  shroudShape.lineTo(-0.24, -0.6);
  shroudShape.closePath();
  const altarShroud = mesh('house-altar-torn-shroud', own(new THREE.ShapeGeometry(shroudShape, 4)), shroudCloth, altar);
  altarShroud.position.set(0.02, 1.7, -0.29);
  box('house-altar-shroud-rail', [0.68, 0.016, 0.025], [0.02, 1.7, -0.29], wood, altar);
  for (const hookX of [-0.25, 0.25]) {
    box(`house-altar-shroud-hook-${hookX}`, [0.018, 0.018, 0.14], [hookX, 1.7, -0.35], rustedIron, altar);
  }

  const interiorGlow = new THREE.PointLight(0xffb46b, 7.5, 8.5, 2);
  interiorGlow.name = 'house-interior-ambient-glow';
  interiorGlow.position.set(0, 2.35, 0.2);
  house.add(interiorGlow);
  lanternLights.push({ light: interiorGlow, base: 7.5, phase: 1.1 });

  const hauntedAlcove = new THREE.Group();
  hauntedAlcove.name = 'house-haunted-alcove';
  hauntedAlcove.position.set(2.6, 1.3, houseBackZ + 0.3);
  house.add(hauntedAlcove);
  box('house-haunted-alcove-recess', [0.68, 1.0, 0.3], [0, 0, 0], charScar, hauntedAlcove, false);
  for (const gx of [-0.065, 0.065]) {
    const glint = mesh(`house-watching-glint-${gx}`, own(new THREE.SphereGeometry(0.018, 6, 5)), haunterGlint, hauntedAlcove, false);
    glint.position.set(gx, 0.08, 0.1);
    glint.castShadow = false;
    glint.userData.outlineParameters = { visible: false };
  }
  const watchingGlow = new THREE.PointLight(0x3fffa0, 0.55, 1.4, 2);
  watchingGlow.name = 'house-watching-eyes-glow';
  watchingGlow.position.set(0, 0.08, 0.12);
  hauntedAlcove.add(watchingGlow);
  lanternLights.push({ light: watchingGlow, base: 0.45, phase: 5.8, flicker: 'erratic' });

  for (const side of [-1, 1]) {
    box(`house-front-structural-post-${side}`, [0.22, wallHeight + 0.08, 0.22], [side * (wallWidth / 2 - 0.16), wallHeight / 2 + 0.12, houseFrontZ + 0.06], concretePillar, house);
    box(`house-door-post-${side}`, [0.16, wallHeight, 0.18], [side * (doorWidth / 2 + 0.05), wallHeight / 2 + 0.12, houseFrontZ + 0.06], concretePillar, house);
  }
  box('house-front-structural-beam', [wallWidth - 0.08, 0.18, 0.2], [0, wallHeight + 0.14, houseFrontZ + 0.05], concreteDark, house);
  box('house-front-door-frame-left', [0.09, doorHeight, 0.18], [-doorWidth / 2 - 0.045, doorHeight / 2 + 0.12, houseFrontZ + 0.06], wood, house);
  box('house-front-door-frame-right', [0.09, doorHeight, 0.18], [doorWidth / 2 + 0.045, doorHeight / 2 + 0.12, houseFrontZ + 0.06], wood, house);
  box('house-front-door-frame-header', [doorWidth + 0.22, 0.11, 0.2], [0, doorHeight + 0.17, houseFrontZ + 0.06], wood, house);
  box('house-front-door-threshold', [doorWidth + 0.14, 0.12, 0.22], [0, 0.18, houseFrontZ + 0.06], wood, house);

  const boardedWindow = new THREE.Group();
  boardedWindow.name = 'house-boarded-window';
  boardedWindow.position.set(-2.6, 1.65, houseBackZ + 0.13);
  house.add(boardedWindow);
  box('house-boarded-window-void', [0.6, 0.62, 0.05], [0, 0, -0.02], charScar, boardedWindow);
  for (let plank = 0; plank < 4; plank++) {
    const windowPlank = box(
      `house-boarded-window-plank-${plank}`,
      [0.72, 0.13, 0.04],
      [0, -0.3 + plank * 0.2, 0.01],
      boardedPlankMat,
      boardedWindow,
    );
    windowPlank.rotation.z = (plank % 2 ? 1 : -1) * 0.03;
    for (const nx of [-0.28, 0.28]) {
      cylinder(`house-boarded-window-nail-${plank}-${nx}`, 0.01, 0.012, 0.03, [nx, -0.3 + plank * 0.2, 0.035], rustedIron, boardedWindow, 6);
    }
  }
  const crossPlank = box('house-boarded-window-crossbar', [0.14, 0.9, 0.045], [0.18, 0, 0.012], boardedPlankMat, boardedWindow);
  crossPlank.rotation.z = -0.5;
  const frontDoor = createDoor({
    parent: house,
    id: 'house-front',
    position: [0, 0.18, houseFrontZ + 0.09],
    width: doorWidth - 0.1,
    height: doorHeight - 0.12,
    thickness: 0.08,
    swingDirection: -1,
    hinge: 'left',
    material: woodLight,
    handleMaterial: rustedIron,
    colliders,
    occluders,
  });
  doorRuntimes['house-front'] = frontDoor;
  const doorShroudShape = new THREE.Shape();
  doorShroudShape.moveTo(-0.26, 0);
  doorShroudShape.lineTo(0.26, 0);
  doorShroudShape.lineTo(0.2, -0.82);
  doorShroudShape.lineTo(0.08, -0.6);
  doorShroudShape.lineTo(-0.05, -0.9);
  doorShroudShape.lineTo(-0.18, -0.58);
  doorShroudShape.closePath();
  const doorShroud = mesh('house-door-hanging-shroud', own(new THREE.ShapeGeometry(doorShroudShape, 4)), shroudCloth, house, false);
  doorShroud.position.set(doorWidth / 2 + 0.35, doorHeight + 0.1, houseFrontZ + 0.07);
  doorShroud.rotation.y = 0.18;
  house.updateWorldMatrix(true, false);
  addDoorTarget(
    'house-front',
    'Cửa gỗ trước nhà',
    frontDoor.group,
    house.localToWorld(new THREE.Vector3(0, 1.04, houseFrontZ + 0.02)),
    2.25,
  );

  const roofGroup = new THREE.Group();
  roofGroup.name = 'house-thatch-roof';
  house.add(roofGroup);
  const ridgeOverlap = 0.04;
  const roofThickness = 0.14;
  const rafterThickness = 0.11;
  const rafterInset = (roofThickness + rafterThickness) / 2 - 0.02;
  const roofCenterY = (roofPeakY + roofEaveY) / 2;
  for (const side of [-1, 1]) {
    const slope = box(`house-thatch-base-${side}`, [roofSlopeLength + ridgeOverlap, roofThickness, roofLengthZ], [side * roofHalfRun / 2, roofCenterY, houseCenterZ], concreteMold, roofGroup);
    slope.rotation.z = -side * gableSlopeAngle;
    for (let rafter = -2; rafter <= 2; rafter++) {
      const rMesh = box(
        `house-roof-rafter-${side}-${rafter}`,
        [roofSlopeLength + ridgeOverlap, rafterThickness, 0.1],
        [side * (roofHalfRun / 2 - Math.sin(gableSlopeAngle) * rafterInset), roofCenterY - Math.cos(gableSlopeAngle) * rafterInset, houseCenterZ + rafter * (roofLengthZ - 0.24) / 4],
        wood,
        roofGroup,
      );
      rMesh.rotation.z = -side * gableSlopeAngle;
    }
  }
  box('house-thatch-ridge-bundle', [0.24, 0.22, roofLengthZ + 0.12], [0, roofPeakY, houseCenterZ], concreteDark, roofGroup);
  clampSegment(
    new THREE.Vector3(2.7, roofPeakY - roofRise * 2.7 / roofHalfRun - 0.14, houseCenterZ + (roofLengthZ - 0.24) / 4),
    new THREE.Vector3(3.35, roofPeakY - roofRise * 3.35 / roofHalfRun - 0.38, houseCenterZ + (roofLengthZ - 0.24) / 4 + 0.06),
    0.035,
    0.045,
    wood,
    'house-roof-sag-splinter',
    roofGroup,
    own,
  );
  const collapseHole = mesh('house-roof-collapse-hole', own(new THREE.CircleGeometry(0.42, 7)), charScar, roofGroup, false);
  const roofNormal = new THREE.Vector3(Math.sin(gableSlopeAngle), Math.cos(gableSlopeAngle), 0);
  collapseHole.position.set(1.4, roofPeakY - roofRise * 1.4 / roofHalfRun, houseCenterZ + 0.8).addScaledVector(roofNormal, roofThickness / 2 + 0.002);
  collapseHole.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), roofNormal);
  collapseHole.castShadow = false;
  box('house-eave-fascia-timber-front', [wallWidth + 0.3, 0.11, 0.12], [0, porchBeamY, roofFrontZ - 0.02], bamboo, house);
  box('house-eave-fascia-back', [wallWidth + 0.3, 0.11, 0.12], [0, porchBeamY, roofBackZ - 0.02], bamboo, house);

  const porchLamp = buildOilLantern('house-porch-oil-lantern', [0.62, 2.31, houseFrontZ + 0.34], house);
  const porchLight = new THREE.PointLight(0xff9c3f, 5.2, 6.4, 2);
  porchLight.name = 'house-porch-oil-lantern-glow';
  porchLamp.add(porchLight);
  lanternLights.push({ light: porchLight, base: 12.5, phase: 1.9 });

  const jarProfile = [
    new THREE.Vector2(0.13, 0.01),
    new THREE.Vector2(0.22, 0.05),
    new THREE.Vector2(0.28, 0.16),
    new THREE.Vector2(0.3, 0.31),
    new THREE.Vector2(0.26, 0.46),
    new THREE.Vector2(0.19, 0.57),
    new THREE.Vector2(0.15, 0.63),
    new THREE.Vector2(0.175, 0.67),
    new THREE.Vector2(0.14, 0.68),
  ];
  const jar = mesh('house-clay-water-jar', own(new THREE.LatheGeometry(jarProfile, 12)), clayJar, house);
  jar.position.set(-2.85, 0.16, houseFrontZ + 0.72);
  const jarWater = mesh('house-water-jar-water', own(new THREE.CircleGeometry(0.13, 10)), waterMaterial, house, false);
  jarWater.rotation.x = -H / 2;
  jarWater.position.set(-2.85, 0.76, houseFrontZ + 0.72);
  const ladleCup = mesh('house-coconut-ladle', own(new THREE.SphereGeometry(0.075, 8, 6, 0, H * 2, 0, H * 0.6)), wood, house);
  ladleCup.position.set(-2.75, 0.84, houseFrontZ + 0.72);
  ladleCup.rotation.z = 0.4;
  clampSegment(
    new THREE.Vector3(-2.75, 0.85, houseFrontZ + 0.72),
    new THREE.Vector3(-2.45, 0.96, houseFrontZ + 0.82),
    0.01,
    0.012,
    bambooDry,
    'house-coconut-ladle-handle',
    house,
    own,
    false,
  );

  const cot = new THREE.Group();
  cot.name = 'house-bamboo-cot';
  cot.position.set(2.4, 0.16, houseFrontZ + 0.64);
  cot.rotation.y = -0.04;
  house.add(cot);
  for (let slat = 0; slat < 6; slat++) {
    box(`house-cot-slat-${slat}`, [1.14, 0.032, 0.075], [0, 0.34, -0.2 + slat * 0.082], bambooDry, cot);
  }
  for (const lx of [-0.48, 0.48]) {
    for (const lz of [-0.2, 0.2]) {
      cylinder(`house-cot-leg-${lx}-${lz}`, 0.035, 0.04, 0.34, [lx, 0.17, lz], bamboo, cot, 6);
    }
  }

  const firewood = new THREE.Group();
  firewood.name = 'house-firewood-stack';
  firewood.position.set(-2.2, 0.16, 2.68);
  house.add(firewood);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4 - row; col++) {
      const log = cylinder(
        `house-firewood-log-${row}-${col}`,
        0.045,
        0.052,
        0.58,
        [-0.18 + col * 0.11 + row * 0.055, 0.05 + row * 0.085, 0],
        (row + col) % 2 ? wood : woodLight,
        firewood,
        6,
      );
      log.rotation.z = H / 2;
      log.rotation.y = 0.08 * ((col % 2) - 0.5);
    }
  }

  const marker = new THREE.Group();
  marker.name = 'route-marker-well';
  marker.position.set(0.25, 0, -10.0);
  scene.add(marker);
  const markerPost = cylinder('route-marker-well-post', 0.055, 0.085, 1.65, [0, 0.83, 0], bambooDry, marker, 7, true);
  markerPost.rotation.z = 0.04;
  box('route-marker-well-crossbar', [0.84, 0.065, 0.065], [0, 1.48, 0.02], bamboo, marker);
  const clothShape = new THREE.Shape();
  clothShape.moveTo(-0.075, 0.24);
  clothShape.lineTo(0.075, 0.24);
  clothShape.lineTo(0.068, -0.17);
  clothShape.lineTo(0.015, -0.27);
  clothShape.lineTo(-0.028, -0.18);
  clothShape.lineTo(-0.075, -0.24);
  clothShape.closePath();
  const clothGeometry = own(new THREE.ShapeGeometry(clothShape));
  for (const [side, material, name] of [
    [-1, fadedRedCloth, 'red'],
    [1, fadedIndigoCloth, 'indigo'],
  ] as const) {
    const strip = mesh(`route-marker-cloth-strip-${name}`, clothGeometry, material, marker);
    strip.position.set(side * 0.2, 1.23, 0.09);
    strip.rotation.z = side * 0.055;
    const knot = mesh(`route-marker-cloth-knot-${name}`, own(new THREE.SphereGeometry(0.045, 6, 5)), material, marker);
    knot.position.set(side * 0.2, 1.46, 0.11);
  }
  const markerLantern = new THREE.Group();
  markerLantern.name = 'route-marker-oil-lantern';
  markerLantern.position.set(0, 0.96, 0.17);
  marker.add(markerLantern);
  const oilLantern = buildOilLantern('route-marker-oil-lantern', [0, 0, 0], markerLantern);
  const markerGlow = new THREE.PointLight(0xff9b3d, 3.6, 5.4, 2);
  markerGlow.name = 'route-marker-oil-lantern-glow';
  oilLantern.add(markerGlow);
  lanternLights.push({ light: markerGlow, base: 8.5, phase: 3.1 });
  for (const side of [-1, 1]) {
    cylinder(`route-marker-well-stone-${side}`, 0.22, 0.27, 0.18, [side * 0.64, 0.09, 0.18], mossyBase, marker, 7);
  }

  const pond = new THREE.Group();
  pond.name = 'pond-side-verge';
  pond.position.set(-7.4, 0, -10.2);
  scene.add(pond);
  const bank = box('pond-earth-bank', [5.7, 0.2, 5.0], [0, -0.02, 0], packedEarth, pond);
  bank.rotation.y = -0.12;
  const water = mesh('pond-water', own(new THREE.PlaneGeometry(3.65, 2.9)), waterMaterial, pond, false);
  water.rotation.x = -H / 2;
  water.rotation.z = 0.08;
  water.position.set(0.15, 0.09, -0.1);
  for (let reed = 0; reed < 14; reed++) {
    const a = (reed / 14) * H * 2;
    const x = Math.cos(a) * (2.02 + (reed % 3) * 0.11);
    const z = Math.sin(a) * (1.65 + (reed % 2) * 0.18);
    const stem = cylinder(`pond-reed-${reed}`, 0.022, 0.04, 0.62 + (reed % 4) * 0.1, [x, 0.31, z], reedMaterial, pond, 5);
    stem.rotation.z = Math.sin(a) * -0.19;
  }
  for (let lily = 0; lily < 4; lily++) {
    const pad = mesh(`pond-lily-pad-${lily}`, own(new THREE.CircleGeometry(0.25 + lily * 0.018, 7)), foliageLight, pond, false);
    pad.rotation.x = -H / 2;
    pad.position.set(-0.75 + lily * 0.48, 0.095, -0.48 + (lily % 2) * 0.62);
  }

  function haystack(name: string, x: number, z: number) {
    const group = new THREE.Group();
    group.name = name;
    group.position.set(x, -0.065, z);
    scene.add(group);
    cylinder(`${name}-pole`, 0.055, 0.07, 2.45, [0, 1.22, 0], bambooDry, group, 6, true);
    cylinder(`${name}-lower`, 0.92, 0.78, 0.95, [0, 0.48, 0], thatchDark, group, 10, true);
    cylinder(`${name}-middle`, 0.72, 0.95, 0.88, [0, 1.22, 0], thatchMain, group, 10);
    const cap = mesh(`${name}-cap`, own(new THREE.ConeGeometry(0.76, 0.78, 10)), thatchDry, group);
    cap.position.set(0, 1.92, 0);
    return group;
  }
  haystack('yard-old-haystack', 9.4, -5.4);

  function tree(name: string, x: number, z: number, height: number, broad = false) {
    const group = new THREE.Group();
    group.name = name;
    group.position.set(x, -0.065, z);
    scene.add(group);
    cylinder(`${name}-trunk`, 0.16, 0.29, height * 0.58, [0, height * 0.29, 0], wood, group, 7, true);
    const crown = new THREE.Group();
    crown.name = `${name}-leaf-crown`;
    crown.position.y = height * 0.55;
    group.add(crown);
    const crownGeo = own(new THREE.IcosahedronGeometry(broad ? 1.15 : 0.91, 1));
    for (let puff = 0; puff < 5; puff++) {
      const angle = (puff / 5) * H * 2;
      const leaf = mesh(`${name}-canopy-${puff}`, crownGeo, puff % 2 ? foliageLight : foliage, crown);
      leaf.position.set(Math.cos(angle) * 0.47, (puff % 2) * 0.25, Math.sin(angle) * 0.42);
      leaf.scale.set(broad ? 1.0 : 0.84, 0.7, broad ? 0.82 : 0.76);
    }
    return group;
  }

  const bananaLeafShape = new THREE.Shape();
  bananaLeafShape.moveTo(0, 0);
  bananaLeafShape.bezierCurveTo(0.34, 0.2, 1.0, 0.14, 1.48, 0);
  bananaLeafShape.bezierCurveTo(1.0, -0.14, 0.34, -0.2, 0, 0);
  const bananaLeafGeometry = own(new THREE.ShapeGeometry(bananaLeafShape, 6));
  function bananaPlant(name: string, x: number, z: number, height: number) {
    const plant = new THREE.Group();
    plant.name = name;
    plant.position.set(x, -0.065, z);
    scene.add(plant);
    cylinder(`${name}-trunk`, 0.14, 0.22, height * 0.72, [0, height * 0.36, 0], foliageLight, plant, 8);
    for (let leaf = 0; leaf < 8; leaf++) {
      const blade = mesh(`${name}-blade-${leaf}`, bananaLeafGeometry, leaf % 2 ? foliageLight : bananaLeaf, plant, false);
      blade.position.set(0, height * 0.68 + (leaf % 3) * 0.045, 0);
      blade.rotation.y = (leaf / 8) * H * 2;
      blade.rotation.z = -0.12 - (leaf % 3) * 0.1;
      blade.scale.setScalar(0.82 + (leaf % 3) * 0.1);
    }
    return plant;
  }

  for (let stone = 0; stone < 5; stone++) {
    const step = cylinder(
      `house-yard-stepping-stone-${stone}`,
      0.22,
      0.28,
      0.08,
      [2.32 + stone * 0.27, 0.035, -2.7 - stone * 0.68],
      mossyBase,
      scene,
      7,
    );
    step.rotation.y = stone * 0.18;
  }

  tree('pond-banyan-silhouette', -10.5, -12.7, 5.2, true);
  tree('lane-left-fruit-tree', -4.4, -6.4, 4.2, true);
  tree('lane-right-fruit-tree', 10.5, -12.3, 4.5, true);
  tree('distant-bamboo-shadow', -5.5, -18.3, 5.6);
  bananaPlant('banana-by-house', 10.3, -9.5, 3.1);
  bananaPlant('banana-by-pond', -5.5, -9.4, 2.7);

  const distantFootGeometry = own(new THREE.CylinderGeometry(0.15, 0.23, 0.26, 4));
  const distantWallWidth = 3.4;
  const distantWallDepth = 2.4;
  const distantWallHeight = 2.85;
  const distantPostX = distantWallWidth / 2 - 0.1;
  const distantPostZ = distantWallDepth / 2 + 0.08;
  const distantRoofRun = distantWallWidth / 2 + 0.45;
  const distantRoofLengthZ = distantWallDepth + 0.9;
  const distantEaveY = 2.98;
  const distantRidgeY = 3.85;
  const distantRoofRise = distantRidgeY - distantEaveY;
  const distantRoofAngle = Math.atan2(distantRoofRise, distantRoofRun);
  const distantSlopeLength = Math.hypot(distantRoofRun, distantRoofRise) + 0.04;
  const distantRoofCenterY = (distantRidgeY + distantEaveY) / 2;
  for (let distant = 0; distant < 3; distant++) {
    const x = distant === 1 ? -9.8 : 9.8 + distant * 0.8;
    const z = -18.8 - distant * 2.3;
    const hut = new THREE.Group();
    hut.name = `distant-village-hut-${distant}`;
    hut.position.set(x, -0.065, z);
    hut.rotation.y = (distant - 1) * 0.22;
    scene.add(hut);
    box(`distant-village-hut-foundation-${distant}`, [distantWallWidth + 0.4, 0.22, distantWallDepth + 0.64], [0, -0.11, 0], concreteDark, hut);
    const wall = box(`distant-village-hut-wall-${distant}`, [distantWallWidth, distantWallHeight, distantWallDepth], [0, distantWallHeight / 2, 0], concreteWall, hut);
    const solids: THREE.Object3D[] = [wall];
    for (const sideX of [-1, 1]) {
      for (const sideZ of [-1, 1]) {
        const foot = mesh(`distant-village-hut-foot-${distant}-${sideX}-${sideZ}`, distantFootGeometry, concreteDark, hut);
        foot.position.set(sideX * distantPostX, 0.13, sideZ * distantPostZ);
        foot.rotation.y = H / 4;
        const post = box(`distant-village-hut-post-${distant}-${sideX}-${sideZ}`, [0.16, 2.8, 0.16], [sideX * distantPostX, 1.54, sideZ * distantPostZ], concretePillar, hut);
        solids.push(foot, post);
      }
    }
    for (const side of [-1, 1]) {
      box(`distant-village-hut-header-${distant}-${side}`, [distantWallWidth + 0.08, 0.22, 0.18], [0, 2.99, side * distantPostZ], wood, hut);
      const slope = box(`distant-village-hut-roof-${distant}-${side}`, [distantSlopeLength, 0.12, distantRoofLengthZ], [side * distantRoofRun / 2, distantRoofCenterY, 0], concreteMold, hut);
      slope.rotation.z = -side * distantRoofAngle;
      for (const end of [-1, 1]) {
        const rafter = box(`distant-village-hut-rafter-${distant}-${side}-${end}`, [distantSlopeLength, 0.1, 0.1], [side * (distantRoofRun / 2 - Math.sin(distantRoofAngle) * 0.09), distantRoofCenterY - Math.cos(distantRoofAngle) * 0.09, end * distantPostZ], wood, hut);
        rafter.rotation.z = -side * distantRoofAngle;
      }
    }
    box(`distant-village-hut-ridge-${distant}`, [0.2, 0.18, distantRoofLengthZ + 0.08], [0, distantRidgeY, 0], concreteDark, hut);
    const closedDoor = box(`distant-village-hut-closed-door-${distant}`, [0.8, 2.1, 0.055], [0.4, 1.05, distantWallDepth / 2 + 0.0275], wood, hut);
    solids.push(closedDoor);
    box(`distant-village-hut-boarded-window-${distant}`, [0.65, 0.68, 0.045], [-0.8, 1.5, distantWallDepth / 2 + 0.03], charScar, hut);
    for (const board of [-1, 1]) {
      const plank = box(`distant-village-hut-window-board-${distant}-${board}`, [0.72, 0.1, 0.04], [-0.8, 1.5 + board * 0.23, distantWallDepth / 2 + 0.065], woodLight, hut);
      plank.rotation.z = board * 0.07;
    }
    hut.updateWorldMatrix(true, true);
    for (const solid of solids) colliders.push(new THREE.Box3().setFromObject(solid));
  }

  function update(_dt: number, context?: WorldContext) {
    if (disposed) return;
    const t = context?.time ?? 0;
    for (const id of ['village-gate', 'house-front'] as const) {
      const runtime = doorRuntimes[id];
      if (!runtime) continue;
      runtime.update(Boolean(context?.state?.doors?.[id]?.open), context?.peekingDoorId === id, _dt);
      const target = doorTargets[id];
      if (target) target.actions = context?.state?.doors?.[id]?.open ? ['close'] : ['open'];
    }
    for (const item of lanternLights) {
      if (item.flicker === 'erratic') {
        const pulse = Math.sin(t * 2.1 + item.phase) * Math.sin(t * 9.3 + item.phase * 2.3);
        const surge = pulse > 0.72 ? 1 : 0;
        item.light.intensity = item.base * surge * (0.6 + Math.sin(t * 31.0 + item.phase) * 0.4);
      } else {
        item.light.intensity = item.base + Math.sin(t * 6.3 + item.phase) * 0.45 + Math.sin(t * 13.7 + item.phase * 1.7) * 0.22;
      }
    }
    scene.updateMatrixWorld(true);
  }

  return {
    scene,
    spawn,
    targets,
    colliders,
    occluders,
    update,
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const door of Object.values(doorRuntimes)) door?.dispose();
      scene.clear();
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      for (const texture of textures) texture.dispose();
      geometries.clear();
      materials.clear();
      textures.clear();
      boxGeometries.clear();
      colliders.length = 0;
      occluders.length = 0;
      targets.length = 0;
    },
  };
}

```


BASELINE SOURCE src/ma-giau-lac/world/doors.test.ts
```ts
import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { createDoor } from './doors';
import { createWorld } from './index';

function makeDoor() {
  const parent = new THREE.Group();
  const colliders: THREE.Box3[] = [];
  const occluders: THREE.Object3D[] = [];
  const door = createDoor({
    parent,
    id: 'house-front',
    position: [0, 0, 0],
    width: 1.6,
    height: 2,
    thickness: 0.12,
    swingDirection: 1,
    hinge: 'left',
    material: new THREE.MeshStandardMaterial({ color: 0x4b2818 }),
    handleMaterial: new THREE.MeshStandardMaterial({ color: 0x9a7844 }),
    colliders,
    occluders,
  });

  return { parent, colliders, occluders, door };
}

function settle(door: ReturnType<typeof createDoor>, open: boolean, peeking: boolean) {
  for (let i = 0; i < 600; i++) door.update(open, peeking, 1 / 60);
}

describe('reusable physical door', () => {

  it.each([2, 4, 10, 30, 60, 144])('reaches exact 0/18/90 endpoints for both gate leaves and the house at %i FPS', fps => {
    const world = createWorld();
    try {
      const specs = [
        { name: 'village-gate-left', target: 'village-gate', sign: 1 },
        { name: 'village-gate-right', target: 'village-gate', sign: -1 },
        { name: 'house-front', target: 'house-front', sign: -1 },
      ];
      const panels = specs.map(spec => world.scene.getObjectByName(spec.name === 'house-front' ? 'house-front-door-leaf' : `${spec.name}-door-leaf`)!);
      const pivots = specs.map(spec => world.scene.getObjectByName(`door-${spec.name}`)!);
      const colliders = panels.map(panel => world.colliders.find(collider => collider.equals(new THREE.Box3().setFromObject(panel)))!);
      const colliderRefs = [...world.colliders];
      const occluderRefs = [...world.occluders];
      const ray = new THREE.Raycaster(new THREE.Vector3(0, 1.6, 0.44), new THREE.Vector3(0, 0, -1), 0, 2.5);
      for (const id of ['village-gate', 'house-front'] as const) {
        for (const degrees of [0, 18, 90, 0, 18, 0]) {
          const state = { phase: 'playing', doors: {
            'village-gate': { open: id === 'village-gate' && degrees === 90 },
            'house-front': { open: id === 'house-front' && degrees === 90 },
          } } as never;
          let remaining = 1.25;
          while (remaining > Number.EPSILON) {
            const dt = Math.min(1 / fps, remaining);
            world.update(dt, { state, peekingDoorId: degrees === 18 ? id : null, time: 0 });
            remaining -= dt;
          }
          specs.forEach((spec, index) => {
            const target = THREE.MathUtils.degToRad((spec.target === id ? degrees : 0) * spec.sign);
            expect(pivots[index].rotation.y === target).toBe(true);
            expect(colliders[index].equals(new THREE.Box3().setFromObject(panels[index], true))).toBe(true);
            expect(world.occluders.filter(object => object === panels[index])).toHaveLength(1);
          });
          expect(world.colliders).toHaveLength(colliderRefs.length);
          expect(world.occluders).toHaveLength(occluderRefs.length);
          colliderRefs.forEach((collider, index) => expect(world.colliders[index]).toBe(collider));
          occluderRefs.forEach((occluder, index) => expect(world.occluders[index]).toBe(occluder));
          if (id === 'village-gate') {
            const hits = ray.intersectObjects(panels.slice(0, 2));
            if (degrees === 0) {
              expect(new Set(hits.map(hit => hit.object))).toEqual(new Set(panels.slice(0, 2)));
              expect(colliders[0].max.x === 0).toBe(true);
              expect(colliders[1].min.x === 0).toBe(true);
            } else expect(hits).toHaveLength(0);
          }
        }
      }
    } finally { world.dispose(); }
  });

  it.each([0, -0, -0.05, NaN, Infinity, -Infinity])('preserves every pose bit when elapsed time cannot advance: %s', dt => {
    const { door } = makeDoor();
    try {
      for (const angle of [-0, 0.5e-6, THREE.MathUtils.degToRad(18) - 0.5e-6, Math.PI / 2 - 0.5e-6]) {
        door.group.rotation.y = angle;
        door.group.updateWorldMatrix(true, true);
        door.collider.setFromObject(door.leaf);
        const beforeAngle = door.group.rotation.y;
        const quaternion = door.group.quaternion.toArray();
        const matrix = [...door.leaf.matrixWorld.elements];
        const bounds = [...door.collider.min.toArray(), ...door.collider.max.toArray()];
        for (const [open, peeking] of [[false, false], [false, true], [true, false], [true, true]]) {
          door.update(open, peeking, dt);
          expect(Object.is(door.group.rotation.y, beforeAngle)).toBe(true);
          door.group.quaternion.toArray().forEach((value, index) => expect(Object.is(value, quaternion[index])).toBe(true));
          door.leaf.matrixWorld.elements.forEach((value, index) => expect(Object.is(value, matrix[index])).toBe(true));
          [...door.collider.min.toArray(), ...door.collider.max.toArray()].forEach((value, index) => expect(Object.is(value, bounds[index])).toBe(true));
        }
      }
    } finally { door.dispose(); }
  });

  it('snaps only inside the inclusive angular endpoint tolerance after a positive step', () => {
    const { door } = makeDoor();
    try {
      for (const sign of [-1, 1]) {
        for (const residual of [0.99e-6, 1e-6, 1.01e-6]) {
          door.group.rotation.y = sign * residual;
          door.update(false, false, Number.MIN_VALUE);
          if (residual <= 1e-6) expect(door.group.rotation.y === 0).toBe(true);
          else expect(door.group.rotation.y).toBe(sign * residual);
        }
      }
    } finally { door.dispose(); }
  });

  it.each([1 / 144, 1 / 60, 0.05, 0.1, 0.25, 0.5, 2.5])('keeps original damping and open-over-peek before endpoint completion at dt=%s', dt => {
    const { door } = makeDoor();
    try {
      const target = Math.PI / 2;
      const expected = THREE.MathUtils.damp(0, target, 14, dt);
      door.update(true, true, dt);
      expect(door.group.rotation.y).toBe(Math.abs(expected - target) <= 1e-6 ? target : expected);
    } finally { door.dispose(); }
  });

  it('eases to closed, 18-degree peek, and 90-degree open targets', () => {
    const { door } = makeDoor();
    try {
      settle(door, false, false);
      expect(door.group.rotation.y).toBeCloseTo(0, 3);

      settle(door, false, true);
      expect(door.group.rotation.y).toBeCloseTo(THREE.MathUtils.degToRad(18), 3);

      settle(door, true, false);
      expect(door.group.rotation.y).toBeCloseTo(THREE.MathUtils.degToRad(90), 3);
    } finally {
      door.dispose();
    }
  });

  it('updates the live collision bounds so an open door clears the doorway center', () => {
    const { door, colliders } = makeDoor();
    const doorwayCenter = new THREE.Box3(
      new THREE.Vector3(-0.24, 0.1, -0.12),
      new THREE.Vector3(0.24, 1.9, 0.12),
    );
    try {
      expect(colliders).toContain(door.collider);
      settle(door, false, false);
      expect(door.collider.intersectsBox(doorwayCenter)).toBe(true);

      settle(door, true, false);
      expect(door.collider.intersectsBox(doorwayCenter)).toBe(false);
      expect(colliders).toContain(door.collider);
    } finally {
      door.dispose();
    }
  });

  it('keeps the same physical leaf in flashlight occluders through door movement', () => {
    const { door, occluders } = makeDoor();
    try {
      expect(occluders).toContain(door.leaf);
      settle(door, false, true);
      expect(occluders).toContain(door.leaf);
      settle(door, true, false);
      expect(occluders).toContain(door.leaf);
      settle(door, false, false);
      expect(occluders.filter(object => object === door.leaf)).toHaveLength(1);
    } finally {
      door.dispose();
    }
  });

  it('removes itself and disposes each owned geometry exactly once', () => {
    const { parent, colliders, occluders, door } = makeDoor();
    const ownedGeometry = new Set<THREE.BufferGeometry>();
    door.group.traverse(object => {
      if (object instanceof THREE.Mesh) ownedGeometry.add(object.geometry);
    });
    expect(ownedGeometry.size).toBeGreaterThan(0);
    const disposals = [...ownedGeometry].map(geometry => vi.spyOn(geometry, 'dispose'));

    door.dispose();
    door.dispose();

    expect(parent.children).not.toContain(door.group);
    expect(colliders).not.toContain(door.collider);
    expect(occluders).not.toContain(door.leaf);
    expect(disposals.every(dispose => dispose.mock.calls.length === 1)).toBe(true);
  });
});

```
