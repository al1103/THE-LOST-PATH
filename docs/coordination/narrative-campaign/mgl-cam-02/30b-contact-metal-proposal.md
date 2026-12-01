# CAM02-CS6-CONTACT-METAL — PRE30b v2

Phần sắp làm: đóng P1 QA27-A-01 tại A2 bằng vật liệu cục bộ trên hai chi tiết tiếp xúc. Root và QA đã mở bốn ảnh27; không gửi ảnh Claude. Run27 Exit0 nhưng pawl chìm nền. Phép đo readonly PRE29b đã duyệt: pawl silhouette 11.0048px (1280x720) /12.2276px (1280x800); grip33.4562/37.1736px. Cả10rays firstSelf, không foreignopaque/transparent/miss. Pawl face-normal dot hướng đèn .95037–.96790, distance3.02–3.08m. Chỉ proxy hình học, không proof GPUlighting. Hai mesh hiện MeshToonMaterial0x43352c/emissiveblack/ramp[85,165,240]; post có celthreshold .009/.075/.27 và viền2.6px. Không đủ cơ sở nói viền phủ hết. Vì vậy thử sửa albedo, chưa đổi geometry/camera hay tăng đèn nữa.

Nguồn freeze6:28-freeze6-before-manifest.json SHA0043f0dbd1dd5222b52b9a570459790a6749b86c2dffe1d4cf940f4d680c95cb,71refs/49source.06 SHAab96906bc504053887613a6d62649478a924980a2c85c986a18ab48ac535d218; worldtest477e6bdc759f78fecde8e8e8cbec1901997c50828bc4cbaf41494d13ee209809; SELFtestd0a12c51a0e27c246d44526e8f83e81bbbbea7d4ac596cef7e18991d535c9bce. Camera/torch/main giữ byte. PRE25b C đang đo chỉ đọc; root phải đợi07 kết thúc và guardSTOPWRITE trước mở writewindow nguồn.

## Exact scope03

Chỉ world/levels/06-ben-ao.ts: tạo đúng một local material bằng ctx.matte(0xb39b79), dùng nó thay ctx.palette.rustedIron tại đúng hai callsites: level06-bridge-lever-grip và level06-bridge-lever-pawl. Cùng material cho cả hai. Màu mô tả kim loại mòn do tiếp xúc tay/ratchet. Vẫn MeshToonMaterial với ramp hiện có, opaque/opacity1/emissiveblack; không map mới/emissive/unlit. ctx.matte hiện đăng ký material vào dispose ownership. Không clone/mutate palette shared; ratchet/collar/straps và mọi vật khác giữ0x43352c. Không đổi geometry/position/rotation/scale/parent/name/collider/occluder/targets, light/flicker, camera/post/render/ambient/torch, main/state/save/AI/door/bridge/content/UI/audio/contracts. Material dùng thường trực trong gameplay/movie/replay, không cinematic override. Chỉ thử đúng hex này, không tự chỉnh thêm nếu ảnh chưa đạt.

03 TDD chỉ thêm một test world/world.test.ts trên actualworld: grip/pawl/ratchet unique/nonempty; hai target dùng chung MeshToonMaterial mới khác ratchet; color0xb39b79, emissive0, transparentfalse, opacity1, gradientMap cùng ratchet; traverse usage material identity chỉ đúng hai target names. Ratchet/collar/bridge iron strap giữ0x43352c. RED trên oldsource phải fail isolation/color; GREEN sau minimal change. Test chỉ invariant albedo/ownership, không gọi visualproof. Existing disposal test đã kiểm mọi material dispose đúng1lần dù dispose2lần, không viết test mirror mới. Sau sửa chạy full npm run typecheck, npm test, node src/ma-giau-lac/ui/check-ui.mjs, npm run build, git diff --check; báo actual commands/exits/counts/stdout. Không rerun các stage cũ322/48/36 trước thay đổi chỉ để lấylog; fullchecks trên source mới là fresh. Root exactdiff chỉ1material declaration/2uses+1test; geometry/camera/lights byte unchanged. Đọc file/LEASES ngay trước write, rg mọi consumer tên mesh/material. Guard49/71 chỉ cho phép2worldpaths; drift bất ngờ thì dừng không revert. Xong STOPWRITE.

## Exact scope05 và nghiệm thu

Chỉ cs6-route.spec.ts đổi prefix27→30, REFERENCE31-freeze7-before-manifest.json. Giữ byte logic toàn bộ route/Resume2s/profilelight+torch/atomicmovie/endasserts/actualFoffreplay/pauseSkip/savepose/input. Không đụng callback/seek/forced torch/player scene edit. Giữ mọi19/21/23/27 artifact, đếm/hash trước sửa; TSsyntaxcheck. Không browser trước03+05STOPWRITE và rootfreeze7,07CSTOPWRITE.

Root freeze7 71refs49source/SELF hiện tại. Đúng một actual test Chrome5197/1worker/retries0/480000ms, kiếm CS6 bằng chơi thật, chụp ABC F-on và A-off qua pausedreplay đã kiếm như27. Reload mới/hash trước-sau; rawexit/log/trace/captures/result/ảnh/hash/report. Cap1: fail giữ artifacts và dừng, không blindrerun. Observer/route failure ngoài prefixscope cần PRE riêng, không tự sửa product.

Root+QA mở đủ bốn ảnh thật và tự review: grip và pawl tách hình khỏi nền, đọc được cùng cơ cấu cầu ở A2 F-on và F-off; không trắng phát quang/giống marker vàng, không phá mảng tối; giữ ink/cel/chiaroscuro/sepia→đen. Không chỉnh ảnh che lỗi. Nếu vẫn fail ghi NEEDS_VISUAL_FIX, diagnose/PRE tiếp chứ không nâng hex/light hoặc hạ tiêu chí. Bpartial/Cpost/fallback/state/replayculling/weakbeam/wholeCS6/Gate vẫn mở. Independent code review scoped world+prefixdiff; không chạy lại stage chỉ để ký. Không commit/merge/mainwrite/release. Claude chỉ review proposal, không visualPASS. Root ghiPASS trước dispatch đúngowner, tự làm tiếp không hỏi confirm chung.


## Bổ sung v2 — bằng chứng và các bước khóa nguồn tuần tự

Đây là PRE review kế hoạch trước khi sửa, KHÔNG báo cáo đã sửa. Freeze7 chứa bytes sau thay đổi được duyệt nên chưa thể có hash trước khi viết. Hash đầu vào đã biết là freeze6; không được bịa một hash freeze7 tương lai. Quy trình chống drift bắt buộc:

G0: Root chỉ được giao03/05 sau khi nhận07C STOPWRITE, report/Exit/guard71/49 sạch và ghi thời gian+hash report vào ledger. Lúc soạn PRE07C còn readonly; PASS kế hoạch này KHÔNG bỏ G0. Root giữ mọi source/tests/config STOPWRITE và không dispatch writer khi G0 chưa có bằng chứng. Nếu07 phát hiện drift hoặc chưa xong thì không thực hiện write. Kết quả kết thúc07 sẽ là evidence của precondition đã khóa, không thay scope/method.

G1: Ngay trước writewindow root đọc/hash lại71paths từ freeze6, sourcepathset49 phải khớp. Nếu khác ngoài kiểm soát dừng, không ghi đè. G2: Sau G0/G1 và ledgerPASS,03 chỉ ghi06/worldtest;05 chỉSELF. Mỗi owner đọc file/hash ngay trước ghi, kiểm diff/mtime sau và STOPWRITE. G3: Root so exactdiff/guard71 chỉ ba allowedpaths thay; mọi path khác và tập49 giữ. Sau cảhaiSTOPWRITE mới tạo exclusive31-freeze7-before-manifest.json với actualcurrent71path/hash/bytes/mtime, expectedchanges/rootHEAD/sourcecount49. Đọc lại manifest và rehash71paths lập tức, ghi exactSHA vàoledger. G4: Chỉ sau G3 mới cho05 actual browser1run dùngchínhmanifestSHA. Khôngsourcewrite xuyênrun; guardbefore/after phải matchingmanifest. Browser không cần hash biết trước approval; nó bắtbuộc có baseline hash thật được đọc lại ngay trước chạy. Nếu anyguardfail thì khôngrun hoặc kết quảFAIL, không ký.

Root đã xác minh helper và consumers bằng lệnh thực Exit0, không phải giao sau approval mới tìm lần đầu. Primary facts bên dưới. 03 sẽ đọc lại helper/test ngay trước sửa để chống drift. Disposal hiện có traversemọiMesh→Setmaterial→spy.dispose, khôngfixedlist; materialmới ctx.matte đượcSet.add vàloopdispose. Existingfulltest sẽtrênsource mới chứamaterialmới, thêmreusegradientkhôngtạoTexture.

Nếu ảnh albedo vẫn fail: giữP1 mở, không đổihex/light/geometry trong scope này. Bước điều tra ưu tiên tiếp theo là coverage của ink/cel tại đúng pawl so với màu beauty trướcpost bằng read-only GPU probe trên gameplay thật; phải PRE riêng trướclàm, không tự thaypost đểcứuảnh. Không nhảy sang tăngđèn vìreach vàface-normalđãđủ trênmẫu. Hướng này làđịnhhướng chẩnđoán, khôngauthorization thêmcode/probe vào30b.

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
