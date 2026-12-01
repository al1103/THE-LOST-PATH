# Root — tự xem baseline CS6 actual PRE19

Root đã mở và xem đủ ba PNG1280×800 từ actual earned gameplay run2 của05, không gửi ảnhClaude. A thấp sát chân trụ/vòngdây, không thấy rõ grip/pawl/cầu; B tường/cột/cửa bị cắt, có vật giống giấy ở méptrái dưới chưađịnhdanh; C đèn rõ nhưng trụ chắn bố cục lốimiếu. Chưa cận nào được root ký toànphần; A/B cần sửa framing, C/phầncầu/cửastate/fallback/Gate vẫnopen.

Tuyến thật đủ map→well→yard→pond, checkpointpond/ghosthidden/seenCS1–6; runtimefaults[]. Cả2runs Exit1: run1 assert trướczone; run2 TOCTOU endframe sauđủ3captures. Ruling: đây là lỗi harness đã có trace cụthể, không bằng chứng product triggerfail; KHÔNG chuyển Exit1 thànhPASS. PRE19 đã hết2runs, không chạy lại. Proposal21 xin quyền sửa đúng observer vàcamera trước một freshfreeze/run.

A2 qualified kỹthuật. B1/B2 vẫnOCCLUSION_NOT_CLEARED vớiwestjamb, số đo không thayvisual.03chưađượcgiao sourcewrite trướcClaudePRE21 rõPASS. Source49/reference70 vẫngiữ; mộtnewtest05 controlledadd. MainSTOPWRITE.

## Hash ảnh root đã mở

- `19-cs6-current-a.png`: `2760d94fed2439754873414dd3ac09c23d0d65f6ee3fc84a60d6a60c6c821c7c`
- `19-cs6-current-b.png`: `aa4904aa82c69d4b4892f4de00509ac0fbf7cdd5d28fde064ebecdf321645581`
- `19-cs6-current-c.png`: `5e45ef1ed24b743accb7a789d39f2eda3585860eafc83fec5fc425d1152cdcb0`

## Làm rõ chi tiết mép trái ảnhB (07)

Root chỉpixel(20,565),(15,555),(30,580) trongPNG;07 kiểmhẹp6ray tại haiactualcameraBefore/After, Exit0: tấtcảhitcụm level05-yard-banana-north-leaf-4 (mộtraygânleaf-rib-4), opaque3.309–3.422m, materialToonolive4f633e/gân293b2c. Chưa phảiGPUid tuyệtđối vìsnapshot khôngghi visibleparents/cullinglúccapture, nhưngkhôngcơsởgọimảngđólàcluegiấy. Cluepaperrayprojectởnửaphảivàbịtườngchặn. Giữảnhnguyên, đínhchínhquanngạibanđầuthayvìtựgánrevealFAIL. Khôngrerungrid/sourcewrite/ảnhClaude.

Westjambcenter ngoàiwall26.04mm nhưngđiểmmặttráidưới overlap9.21mm; candidateBxiêngócbịwallchekhôngđồngnghĩamọicamerađềukhôngthấyjamb. Đây làriskgeometryđượclưu, camera21khôngnhậnquyềndờiwall/jamb.
