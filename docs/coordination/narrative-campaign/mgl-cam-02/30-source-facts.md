# PRE30 — primary source facts, read-only

Actual rg Exit0 toàn src/ma-giau-lac +tests:
```text
src/ma-giau-lac\world\world.test.ts:870:    'level06-bridge-lever-grip',
src/ma-giau-lac\world\world.test.ts:871:    'level06-bridge-lever-pawl',
src/ma-giau-lac\world\index.ts:323:  const rustedIron = matte(0x43352c);
src/ma-giau-lac\world\cutscenes.test.ts:112:  A: ['level06-bridge-lever-grip', 'level06-bridge-lever-pawl', 'level06-fold-bridge-leaf'],
src/ma-giau-lac\world\levels\06-ben-ao.ts:259:    'level06-bridge-lever-grip',
src/ma-giau-lac\world\levels\06-ben-ao.ts:269:  const pawl = ctx.cylinder('level06-bridge-lever-pawl', 0.02, 0.02, 0.26, [-0.06, 1.14, 0.12], ctx.palette.rustedIron, lever, 6);
src/ma-giau-lac\world\cutscenes.ts:223:  const bridgeCenter = unionCenter(['level06-bridge-lever-grip', 'level06-bridge-lever-pawl', 'level06-fold-bridge-leaf']);
```

Các tên và shared palette không thay. Chỉ06 definition2uses sẽ đổi material identity; consumers unionBox3/framing/reach chỉ tra geometry/name, không tra albedo. Không consumer ở lease02/04/05/06 cho submesh/hex này.

Helper và disposal actual world/index.ts:
```typescript
85:   function matte(color: number, options: THREE.MeshStandardMaterialParameters = {}) {
86:     const { roughness: _r, metalness: _m, ...toonOptions } = options;
87:     const material = new THREE.MeshToonMaterial({ color, gradientMap: toonRamp, ...toonOptions });
88:     materials.add(material);
89:     return material;
90:   }
1592:     dispose() {
1593:       if (disposed) return;
1594:       disposed = true;
1595:       cutscenePresenter.skip();
1596:       for (const door of Object.values(doorRuntimes)) door?.dispose();
1597:       moon.dispose();
1598:       hemiLight.dispose();
1599:       for (const item of lanternLights) item.light.dispose();
1600:       lanternLights.length = 0;
1601:       candleFlames.length = 0;
1602:       incenseEmbers.length = 0;
1603:       incenseSmoke.length = 0;
1604:       scene.clear();
1605:       for (const geometry of geometries) geometry.dispose();
1606:       for (const material of materials) material.dispose();
1607:       for (const texture of textures) texture.dispose();
1608:       geometries.clear();
1609:       materials.clear();
1610:       textures.clear();
1611:       boxGeometries.clear();
1612:       colliders.length = 0;
1613:       occluders.length = 0;
1614:       targets.length = 0;
1615:     },
```

Existing resource test actual (traverse, không fixed list):
```typescript
        expect.soft(light.intensity).toBeGreaterThanOrEqual(8.33 - 1e-6);
        expect.soft(light.intensity).toBeLessThanOrEqual(9.67 + 1e-6);
        expect(light.uuid).toBe(uuid);
        expect(light.parent).toBe(parent);
        expect(light.position.toArray()).toEqual([0, -0.01, 0]);
        expect(light.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(-13.42, 1.715, -16.3))).toBeLessThanOrEqual(1e-6);
        expect(light.color.getHex()).toBe(0xffa24e);
        expect(light.decay).toBe(2);
        expect(light.castShadow).toBe(false);
        expect(inventory()).toEqual(before);
      }
    } finally {
      world.dispose();
    }
  });

  it('keeps world geometry stable on update and disposes all owned mesh resources', () => {
    const world = createWorld();
    const geometry = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    world.scene.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return;
      geometry.add(object.geometry);
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material);
    });
    expect(geometry.size).toBeGreaterThan(10);
    expect(materials.size).toBeGreaterThan(5);

    const before = world.colliders.map(collider => collider.clone());
    world.update(2, { state: { phase: 'playing' } as never, time: 2 });
    expect(world.colliders).toHaveLength(before.length);
    expect(world.colliders.map(collider => [collider.min.toArray(), collider.max.toArray()])).toEqual(
      before.map(collider => [collider.min.toArray(), collider.max.toArray()]),
    );

    const disposedGeometry = [...geometry].map(item => vi.spyOn(item, 'dispose'));
    const disposedMaterials = [...materials].map(item => vi.spyOn(item, 'dispose'));
    world.dispose();
    world.dispose();
    expect(disposedGeometry.every(spy => spy.mock.calls.length === 1)).toBe(true);
    expect(disposedMaterials.every(spy => spy.mock.calls.length === 1)).toBe(true);
  });
});
```
