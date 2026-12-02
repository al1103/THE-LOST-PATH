# MGL-HOUSE-NATIVE-ROUTE01 — Đề xuất native route và ảnh nhà

**PROPOSAL ONLY / READY_FOR_CLAUDE_PRE.** QA05,02/12/2026. Chỉ đọc source và ghi/tmp này; chưa browser, test, capture, runtimeprobe hoặc productionwrite. Mục tiêu là kiểm trực tiếp phản hồi cây/vật phụ trông xuyên nhà và nền/nội thất tối.

## 1. Bind nguồn và Native10 theo đúng phiên bản

Trước GO, Root phải nhận mọi writerSTOP và cấp actual frozen manifest/hash/counts/authorityhash, không chạy trong lúc02/06 sửa contracts/audio. Main/world/renderer/player/UI/rig và6E2Einputs phải bytekhớp Freeze11 SHA d78474cd6bbc195dba036e54e20592f2ed9373e66c6db8e582cddd1b475754c3 để dùng đúng route này. Chỉ chấp nhận chính xác delta contracts/audio do Root liệt kê từ B06handoff; ngoài danh sách→STOP/PRE lại. Không tự wildcard cho mọi audiofile. Counts mới dự kiến54/inventory41, nhưng phải lấy actualRootmanifest, không dùng guard51/38 để bỏ file mới.

- Nếu toàn source/config vẫn đúng Freeze11: reuse actual Native10 đã10/10PASS tại renderer-native-regression-capture01/report.md SHA24409351a2955c1eeb9d06492b4d08c93a98cbfd6a6e486433ea29d86dee3cbd; **không rerun stage đãxong**.
- Nếu approvedaudio/types đã đổi nguồn: chạy đúng **một suite Native10 trên newfreeze** trước hai housejourneys. Đây regression phiên bản mới, không gắn PASS cũ sang hash mới. Giữ4specs/2helpers/assertions; `/tmp/mgl-isolated-qa.config.ts` SHA9328ef77c72c79ee4323e72125560790bf072dcabb271d3c1366183905f670b9,45s/expect10s,Chrome/1worker/retries0/5174. Lệnh như đợt vừaPASS, `MGL_SKIP_SCREENSHOTS=1`, `--max-failures=1`, output mới `/tmp/mgl-house-native-route01/native10`. Chỉ10/10PASS+guard nguyên mới capture; lỗi→STOP, không sửa/assertionrerun.

Không kích hoạt bundle/media/VO/intro hoặc renderer-readbackcomponent trong part nhà.05 chỉ ghi/tmp và `docs/qa/ma-giau-lac/mgl-house-native-route01/**`; không source/test/config/dependency/light/shader edits.

## 2. Đã đọc collider trước khi chọn đường — chưa đo pose

Player đi bộ1.8m/s, radius0.23m, substep<=0.06; chỉ bỏ collider cómaxY<=0.12 hoặcminY>=eyeheight. Gate bản lề có collider thật; rightfencerail tại x1.62 kéo tới z≈-3.6, nên strafeD quá sớm có thể bịrào chặn.

House origin(3.8,0,-7.7), xoaynhẹ(.012,0,-.026); mặt trước localz2.4. Walls/frontposts/porchposts/doorleaf vàaltarshelf cócollider. Porchstep/plinth/threshold không đăng kýcollider (box defaultfalse), không vìvậy hứa đãwalkthrough. Door visualwidth1.08, leaf0.98, hingeleft/swing-1; cánh mở có thể chắn đường gầnjamb. Altar ởbackwall, không được đi xuyên shelf. Jar/cot ởtrước nhà; haystack(9.4,-5.4) cólowercollider; banana(10.3,-9.5), tree(10.5,-12.3). Không chọn đường qua haystack/trunk/sidewall.

Vìfencerail, commonroute dùng **postgateW2600ms** thay ước2400. Ước lý tưởng tới z≈-4.24 trướcstrafe, không là poseđo thật hoặc đảm bảo điđược. Mọi khoảng/tọađộ ởđây chỉ giải thích lựa chọn input; không đọc/inject runtimepose đểhợp thức hóa đường.

## 3. Vận hành chung và giới hạn

Một installedChrome/headless/1280×800, mộtworker,retries0; **hai journey tuần tự**, mỗi journey dùng freshbrowsercontext/page và tựStart/mainworld thật. Đóng contexttrước khi sangjourney sau; không fake localStorage/settings/save. Mỗijourney tốiđa90s, condition/action10s, publicdoorprompt5s; tốiđa180s capture, ngoài optionalNative10. Khởi tạo/healthkhông cộng thời gianagent mởảnh saubrowserclose.

NativeStartclickcenter ghi publicmouseorigin vàrequire canvasfocus/HUDplaying/realpointerlock. Mouseaim đi từng20CSSpx,2RAF giữa bước, tấtcảwaypoints nằm trong viewport; kếtthúc aim bằng reverse recordednativewaypoints, không resetcamera. Ghiinputledger; không suy yaw/pose chínhxác từ lượnginput. Nếu origin không đủbiên chooffsetđãchốt→STOP, khôngclamp/đổiangle âmthầm. GiữHUD/runtime lights/fog/pipeline vàPNGviewportgốc, không tăngexposure/crop/retouch hoặcchạy previewworld.

Commonroute cho mỗijourney: nativeStart→Fonce(on)→W2200/up→publicgateOpenprompt→E→read-only gamesave gateopen=true→wait400ms→W2600/up. Không Qtest lại chỉ để lặpNative10. Chờ2RAF+200ms trướcmỗiPNG. Runtime/network/context/graphics error hay source/healthdrift→STOP/closebrowser/keyup ownedinputs; không sửa/whitelist/restart/retry.

## 4. Journey B chạy trước — ngoại thất parallax và chân vật

Đi commonroute, khôngstrafequa rào trướcW2600. Chụp bốnview sau, Fgiữon. Giữnguyênhướng khiWASD; chỉ aim đểchụp rồi reversepath trướcbướcdi chuyển.

| PNG | Nativeinput sau commonroute | Subject bắtbuộc |
| --- | --- | --- |
|B1-parallax-lane.png|Từlàn: aimdx+400,dy-60 rồireverse.|Mép/mái nhà cùng junction/chekhuất cây/banana/hay thấyđủ để so viewB2.|
|B2-parallax-yard.png|Hướngđãrestore: D4100/up, S700/up; aimdx+200,dy-60 rồireverse.|Cùng vùng nhà–banana/hay/tree từvantagebodykhác. Parallax chỉđượcnhận sau mởảnh, không từduration.|
|H4L-base-jar.png|TừB2restore: A2000/up; aimdx-200,dy+200 rồireverse.|Châncột–nền vàchum/gáo/vậtphụ bêntrái, đủchân/tiếpxúc.|
|H4R-base-cot.png|Cùngbodylocation: aimdx+200,dy+200 rồireverse.|Châncột–nền vàchõng bênphải, đủchân/tiếpxúc.|

Đây proposedframing chưađo. Tách H4L/H4R vìmộtgócgiữa khóđủ cảchumvàchõng. Không đi tiếp vòngsauhouse/haystack đểđuổitheoảnhđẹp. Subjectthiếu/tối/crop→toànviewUNVERIFIED, không tựđổi route/chụpbổsung. BằngchứngP1 nhìnthấy vẫnghi riêng. SauB đóngcontext.

## 5. Journey A — mở cửa thật và cặp nội thất

Freshcontext, commonroute→**D2100/up**, headingđãrestoredefault. Chờ public `Cửa gỗ trước nhà: Mở cửa` trong5s. Nếu khôngthấy, chỉcho mộtboundedalignmentsearch, giữheading vàtestprompt sau mỗi pulse: **A100,D200,A100,W150,S300,W150 ms**, từngphímupđủ, chờ<=1s kiểmpublicprompt saupulse; dừng ngay khi thấy. Tốiđa6pulses/1s tổnghold; không hứa inverseinput khôiphụcpose vì collider cóthể chặn.

Nếu sau đóvẫnkhôngprompt: chụp tốiđa1diagnosticPNG/recordDOM rồiSTOP cảtask với ROUTE_UNVERIFIED, không teleport hoặc sửa collider. Khônglookscan/đổi keysequence ngoài danh sách.

Cóprompt→nativeE→read-only earnedgamesave house-front.open=true→wait400ms. Chụp **E0-door-open-before-entry.png** làm mốcngoài cửa đã mở. Sau đó **W1500/up rồiD400/up** để candidateposition nằmtrongphòng và lệchkhỏi trụcdoorway; khôngđi sâu tớialtarshelf. Lateralstep giúp tránh việc mộtảnhnhìn xuyên ôcửa từngoài bịgắn nhãn đãvào trong. Không cópublicXY/doorcrossingevent nên **entry chỉ được xácnhận khi05+Root xemảnh thấyroom từvịtrí trong/lệchdooraxis**, không suy từsaveopen hoặc elapsedW. Nếu chỉthấyvách trước/cropkhungcửa thìENTRY_UNVERIFIED, không claim đãquađượcdoorway.

Aimdy+60 mộtlần trước cặp để thấyfloor/tường/altar; từđó khôngWASD/mouse/crouch/resize giữa haiảnh:

1. NativeFonce(off), settle500ms+2RAF, **I0-interior-f-off.png**.
2. NativeFonce(on), cùngnativebody/headingkhônginputdi chuyển, settle500ms+2RAF, **I1-interior-f-on.png**.

Cảhaibắtbuộc thấyfloor/wall/altar đủđểđánhgiáreadability. Không snapshot/restorecamera; ghi đây làsame commandedlocation/heading, không exact6DoFđo thật. Idle/flicker tựnhiên vẫnchạy, nênkhông coi pair là isolatedphotometricFmeasurement. Nếu khungtối hoặcsubjectkhôngthấy thìUNVERIFIED/ghiP1nếuphùhợp, khôngbật đènngoài/tăngexposure. Đóngcontext/browserfinally; khôngretry/journeythứ3.

## 6. Khống chế frame, đánh giá và bằng chứng

**7PNGplanned** (B1,B2,H4L,H4R,E0,I0,I1), cộngtốiđa **1PNG khi lỗi đầu**, trần8; khôngvideo/trace. Hai journeys cần route mới nhưng không rerunNative10 đãPASS chỉ đểlấy lại kếtquả. Firstoperationalfailure→giữảnhđãcó/STOP; visualframing đượcđánhgiásau bằngPNGgốc, không tựsửa source.

05 mởtừngảnhgốc, Root mởđộc lập; không gửiảnhClaude. Review nhắm đúnguserfeedback: quan hệkín/chekhuất nhà với cây/banana/hay ởhaivantage; châncột/chum/chõng cónổi/chìm/xuyên; cặpinteriorFoff/Fon cóđọcđượcfloor/wall/altar trongbeam, ink/cel/sepia/torch vàviewmodel. Nếu mộtmandatorysubject chưa rõ thìcảviewUNVERIFIED. Nếu cảhaiảnhparallax chưađủphânxử penetration thì HOUSE_JUNCTION_UNVERIFIED, không dùngAABB/grep hoặcgócspawn đểđóng.

Severity theo QUALITY-GATES SHA509a3f7b0e39e0af76a7b7a4b7dcd59c426758f98f19b6b1956ac828d37c3949. P0/P1 dùexisting/new đều giữOPEN/giaođúngowner03world,04rig/UI,02renderer/state;05 khôngfixsource. Không cóprioractualevidence cùngissue thìREGRESSION_UNDETERMINED. Không tuyên bố interiorPASStừảnhngoài hoặc từlogicalhouseopen. KhôngGpu/listenerdisposal100%,opening/media/campaign/Gate/Windowsfileclaim.

HealthHTTP200+mainmarker trước browser; faults giữpatterns Native10/test-support hiện có, không whitelist mới. Source/config/E2E/hash/size/mtime_ns lossless+fullinventory trước/sau optionalNative10, trước/sauhaijourneys/cuốicopy; thêmscript/image SHA,actualcommands/exits/UTC/wall/nativeinputledger/publicDOM/headers/requests/console/PNGpaths+05/Rootselfreview. Bindmanifestvàexactauthorizedaudio/type delta từRoot sauSTOP; driftngoàiđó→STOP, khôngsilentrebase. BrowserCPUkhôngcompiler/inference. Cuốiraw/report/copyreadback/index+formalSTOP dùmáyExit0; khôngsourcewrite hoặc tiếpchụpkhi chưađượcgiao.

PROPOSAL ONLY: chưa codeharness/browser/test/capture/probe. Root gửi đúngbản này PRE, ghi ledger vàGO sauPASS theoAGENTS; khônghỏi userxácnhậnchungchung.
