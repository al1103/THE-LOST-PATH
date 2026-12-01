# CS6 state-aware — Outline01 v1, ROUND1

Nguồn: final handoff của01 /root/cs6_state_outline01. Dànýsemantic để09 phảnbiện, chưa lời dẫn sản xuất/specchi tiết/quyền triểnkhai. Rootlưu theo lease điều phối. Audit/manifest đã01 kiểmhashkhớp; chưaREADY_FOR_CLAUDE.

## 1. Khung giữ nguyên

- Ba cue A/B/C, mỗi cue5giây/tổng15giây nhưpresenter; khôngthêmcue/đổitriggerđểbuộchạcầutrướcphim.
- CS6 mởtheonhiệmvụbến: đủbagiấy,hếtsăn,ranhgiớihợplệ; cinematic khôngE/hạcầu/mởcửa/cấpprogress/buộcngườichơitiếpnhậndưâm.
- KhôngđổicameraC/mởlạinhánhC35; C35NONEkhôngvisualPASS.
Nguồn: docs/superpowers/specs/2026-11-30-ma-giau-lac-cutscenes.md:104–111; campaign.md:129–133; world/cutscenes.ts:233–246.

## 2. Cue A — Hai nhánh semantic theo manual E thật

- A-L chưa nhảchốt: nhậnbiếtchốtvẫngiữnhịpcầu; khôngmệnhđềđãgỡ/lốiđãmở/đãsangbờ.
- A-R đãnhảchốt: nhậnbiếtkếtquảEđãthựchiện; khôngkểcinematicđanglàmthao tác/khôngđồngnhất nhảchốt vớihoàntấtmàn6.
- Authorityđềxuấtmanualreleasepersistent,02chốtPREriêng; khôngsuytừseenCutscenes/completedLandmarks/checkpoint/vịtrí/quyềnphátCS6.
- Khôngkhẳngđịnhđãthônghànhchỉvìreceipttrue nếucơchếcònanimation/chuyểntiếp; mệnhđềkhảnăngđiphảikhớpgeometry/collisionactual,02/03chốtranhgiớicommit.
- Mesh/cơcấukhôngkhớpauthoritylàlỗiphảisửa,khôngchọnlờikhácđểhợpthứchóa.
Nguồn: campaign:125–132; cutscenes:23,33,106;37audit:16–24,36–42.

## 3. Cue B — Không branch lời theo tư thế cửa

- Giữhạtnhân: dấu nước/ngôi nhà→cănnhàbịbỏsótkhingườilớnvộiđưangườirađình.
- Bỏkhẳngđịnhtưthếkhéphờ,khôngthaybằngđóng/mởcốđịnh; semanticđúngkhiactualfrontdoorđóng/mở,hìnhảnhvẫnđúngleafthật.
- Bvềcửagianngoàinhàao,khônglegacyhouse-front/cửagiantrong/cửahậuthaythế.
- Qpeekkhôngnhánhkểthứba/khôngpersistent;clearQkhôngchứngminhmesh0°ngayvìdoors.update dùngdamp,clearQ+world.update(dt0)cóthểgiữgóctrunggian.
- Nếu09yêucầugọitêntưthếcửa,đólàphươngánnhiềunhánhvàcần02/03địnhnghĩaactualpresentationstate.01đềnghịBtrungtínhđểtránhhợpđồngthừa.
Nguồn: content/narrative.ts:126–128;world/doors.ts:115–121;main.ts:310–318,369–376,622;37audit:26–34,53–69.

## 4. Cue C — Giữ cảm xúc và giới hạn tiết lộ

- Giữđèndầucuốibến/méplốisangmiếu,câuhỏivềđứatrẻcòntrốn/cònchờngườitìm.
- NhịpB→Cgiữsựthậtnền:ngườilớnlođưangườirađình,tưởnghaianhemđãđicùng;khôngbiếnsựbỏsótthànhácý.
- Khôngthêmtrẻ/mahiệnra,thuyềnsơtán,thủphạm,folklore/nghithức/tênđầyđủ/đápán/vậtchứngthứtư/lờiđápsaucổng.
- Khôngnóirằngplayerđãquacầu/tớimiếu/giảixongtên;Ckhôngbranchtheocầu/cửa.
Nguồn: cutscenes:107–111;campaign:17–19,127–131;content/narrative.ts:128.

## 5. Thời điểm lấy state/replay/load

- Lấymộtcontexttrìnhbàynhấtquántạilúcplaybackthựcsựbắtđầusauhand-offinput,khônglấysớmkhi tạo candidate/chờqueue; nhánhA/geometrycùngmộtrevisionstate.
- Replayđềxuấtdùngstatevậtlýhiệntạiđãdựng/khôiphục,chọnlạiA-L/A-R;Btrungtính,Cnộidungchươngđãmở. Khôngxoaycầu/cửadựnglạilịchsử/khôngtăngspoilerfutureprogress.
- Replay/finish/skipkhôngghimanualrelease/mởcửa/đổimissionreceipt;pausereplayvềpause.
- Continue/Retrykhôiphụcauthority/worldcùnghợpđồng02. ĐãxemCS6nhưngchưanhảchốtlàhợplệ,khôngtựnângreleased. ReleasedcũngkhôngcấpsớmquyềnxemCS6.
- Savecũthiếuauthority/Retrygiữđườngđãkiếmlà02chốtPRE,01khôngđặtfield/default/migrationthuậttoánởđây.
Nguồn: cutscenes:41–55;campaign:43–58;37audit:44–51,71–85,100.

## 6. Điểm cần khóa trước bản chi tiết

- CS6đượcphátkhi cầu latched. Câucampaignviệchạcầutạocơhộinhìnlạilàquanhệtrảinghiệm,khôngđiềukiệnhạcầutrướcCS6;khôngsửatriggerchỉđểgiữcâucũ.
- Chốtreplaycurrentphysicalstatevìspeccấmmutationnhưngchưađịnhnghĩahiệntạihaylịchsử.
-02/03/07chốtmanualreleaselifecycle,mappingfront/inner,rearrequirementvàgraphthật;khôngđổimeaningpond-house-room→rear.
- Prosesau reviewphảiđọcđượctrongmỗi5giây;nếukhôngđủthìrútvàreviewlại,khôngtựtăngduration/bỏhạtnhântruyện.

## 7. Acceptance tương lai, sửa lời chưa đủ

- HoànthiệnE→authority→bridge/collision/occluder;đủdoor/targetE-Q/graphđúngtrướcnghiệmthuchứcnăngCS6.
- Bốntổhợplatched/released×frontclosed/open,thêmQ→clear/chuyểntiếp;auto/skip/replay/Continue/Retry/oldsaveđúngPRE.
- Gameplayactualđốichiếulời/state/hình,giữpose/torch/input/spoilerguards;khôngdùngA2pawl/testcũthayprooffunctiongaps.
Nguồn:37audit:87–104;QUALITY-GATES.md:8–17,26–35.

Roottrìnhbàylạibốtục/tómgiữnguyêncácquytắcsemantic từbànbàngiao01,khôngproductionprose.09reviewchínhfilev1này;mọichỉnhsemanticv2phảiquay01/09tốiđa2vòng. ChưagửiClaude,chưaimplement.
