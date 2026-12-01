# CAM02-LIGHT-01 — Giữ đèn pin thật khi chỉ ẩn hình học FPS trong cutscene

## Phần xin PRE và chủ sở hữu

Sửa hẹp độc lập trước CS6 camera:04 chỉ `src/ma-giau-lac/flashlight/index.ts` và `flashlight.test.ts`;05 chỉ test browser mới `tests/e2e/ma-giau-lac/cutscene-light.spec.ts` và QA artifacts;00 config/docs theolease. Không đổi main/contracts/world/AI/door/save/trigger/UI. Chỉ worktree b306; maincheckoutSTOPWRITE, không commit/merge/release. PRE12 audit07 đãSTOPWRITE, nguồn49src/67freeze2 khôngđổi.

## Bug và ràng buộc đã có

Spec CAM02 yêu cầu chỉ ẩn tay/vỏđèn FPS, không ẩn nguồn sáng/beam thật hoặc bậtđèn/đổi pin/đổi aim. Source current flashlight:update đặt group.visible=false khi presentingCutscene; spotlight, target, dustbeam đều ở dưới group/lens; enabled còn phụ thuộc group.visible. Audit07 probe hàm on/full vàweak đều thấy light=false/intensity0/beamfalse. Đây là lỗi cần sửa, không dùng để hợp thức hóa CS6 framing/ánh sáng chưa đạt.

## Cách sửa tối thiểu sau RED

- Giữ cấu trúc scenegraph, lens/spotlight/target/beam thuộc đúngcameraFPS như cũ. Không reparent hoặc aim theo camera phim, không nguồn sáng giả, không clone/thêm material/texture/light, không tăng intensity/ambient hoặc sửa clipBeam/contactPose.
- group.visible theo phaseallowed đang có (khácmenu/ending/dead), bỏ riêng điều kiện presentingCutscene. enabled vẫn theo group phaseallowed + torch.on + charge thực. Phim/replay không mutate torch hoặc charge/cells/toggledAt/replacedAt, giữ công thức intensity420*charge^.65.
- Chỉ ẩn owned materials dùng cho hình học tay/vỏ/lensglass bằng material.visible=false, loại trừ beamMaterial độc lập. Mọi geometry vẫn ở transform/collider/hull cũ. Lens Object3D, spotlight vàbeam giữ ancestor visibility bình thường. Postgame đang dùng depth từ beauty, không override-material pass nào được thêm; đây là cách ẩn rendering geometry không cắt subtree light.
- Lúc bắtđầu trìnhbày snapshot đúng visible banđầu của cácowned materialtrừbeam mộtlần, giữ qua mọi frame; khi presentingfalse restore từnggiá trị chínhxác vàclearsnapshot, không bật mặcđịnh material từngđược ẩn. Không sửa mesh.visible nên cờ mesh prehidden giữ nguyên. Lặp true/true/false và hai chu kỳ không ghiđè snapshot. Menu/dead/ending vẫn giấu group/light theo phép tính phase nên restorematerials không làm sáng phasecấm. Dispose khi đangpresenting vẫn removegroup/lighttắt/resourcesdispose đúngmộtlần.
- Không mởrộng API hoặc điều chỉnh thuật toánpose/time; mọi beam/lenspose/clipping/photometry bằng trạng thái thật ở context và pipeline đang có.

## Thứ tự và kiểm tra

1. QA05 viết testbrowser earnedflow: Begin→skipCS1→clickcanvas→F bậtđèn→Escape→replayCS1. URL profile1 cósẵn chỉ để ĐỌC scene/camera/light/material/beam; không monkeypatch/nội bộ/seedstate/save. Probe phải xácminh objectnamesduynhất; game vẫn thật renderer/composer/camerafilm/flashlight. Chụp actualgameon/off; không tắt animation/hideworld/đổi rig state từscript. Trướcfix assert light vẫn sáng trongreplay phải RED, giữ log, không đổi helper/assertion đểxanh.
2.04 thêmunitRED rồifixhai tệp. Unit bao phủ playing+paused, on/full/weak/off/zerocharge, ancestor visibility/light/beam vàgetLensPose trước/trong/sau; snapshotrestorematerialfalse vàmeshfalse, lặpnhiềuframe/2chu kỳ; forbiddenphasesnoresurrection; beamclippingoccluder vàdisposal đangactive. Đảm bảovậtliệuworldkhôngđổi vàkhôngnewresource/scenegraphmutation. Không ép weakcharge tronggameplay để gọi bằngchứng visual; weak/unit tách rõ.
3.04 chạy unit targetedGREEN vàfulltypecheck/npmtest/UIchecker/build/diffcheck, readback/hashguard, STOPWRITE. Rootchạy independentfullchecks/reviewdelta;05source/testsSTOPWRITE→freeze3.
4.05 browserGREEN cùngearnedflow/actualF, lightpose/quaternion/intensity trước vàtrongphim bằngnhau khi paused, torchonkhôngbịphim tắt; mesh-materialhìnhhọcẩn/restoređúng, beamthậtgiữnguyênclip. Skip/replaypaused, focus/pose/canvas vàsavekhôngđổi. Lặp torchFoff thật thìmovie khôngtựbật. Profile read khôngphải fixturestate. Chụp phimontorch/offtorch vàrestoredgameplay, ghihash/pose/state/ảnh; root/05phảimởxem, khônggửiảnhClaude. Thiếuvisualproofweak/CS6tối/raycast ghiunknown, khôngkếtluận toàn8shotđạt.
5. Rerun7lifecycle+3UIcomponent và targetedlight tests trênsamefreeze; existing2closepromptfailđãbaseline giữclassification. KhôngphảiGate/release. Nếunguồnđổi trongtest,cầnfreeze+lượtkiểmtra phùhợpmới; khôngrevertwriterkhác.

## Tiêu chí nghiệm thu phầnLIGHT01

- RED thực tế→GREEN cho lỗi tắtlight khi presenting, unit vàactualbrowseron/off; khôngchỉtestpropertylight.visible nếuancestorgroupvẫnbịẩn.
- Geometryrenderẩntrongphim vàrestoređúngflags, spotlight/beamthật giữpose/hướng/charge/cườngđộ/clipping nhưtrướcphim, khônghồi/tụt pin khi paused. Khôngresurrectnguồnsáng trongmenu/dead/ending hoặcdispose.
- Fullchecks source ổnđịnh, reviewđộc lập scoped, actualcaptures đãmởxem. Phầnnày khôngkýCS6A/B/C, fallback, ánhsángmọistate, diễnbiếntruyện hoặcGate.

## Không nằm trong phần

Khôngsửa A/B/Ccamera, fallback, bridge/door state, missionreceipt/CS8/legacy/safe-window, outline/narrative/audio/CSS. Nếuđềxuấtnàykhôngđủhoặcmởscopekhác, cầnPREmới trướcwrite.
