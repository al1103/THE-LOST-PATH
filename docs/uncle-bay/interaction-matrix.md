# UB-01 — Exact action route và world phản hồi

Mỗi dòng là authored step. Interact cần near/looking/raycast, observe dùng state/playing dwell/light/gaze.75bước qua Rules fixture không chứng minh75bước bằng input thật.

| Đêm / Step | Target / action | Điều kiện | Effects / thông tin | Voice |
| --- | --- | --- | --- | --- |
| 1 / ub-n01-clock | clock / inspect | core near + looking | evidence:ub-ev-clock | ub-n01-tu-remember |
| 1 / ub-n01-peek | door-gap / peek | core near + looking | flag:ub-gap-checked=True | — |
| 1 / ub-n01-shine | door-gap / shine observe | flag:ub-gap-checked; torch-on; looking:door-gap 0.5s; illuminated:door-gap 1s | flag:ub-saw-outside=True | ub-n01-bay-torch |
| 1 / ub-n01-off | door-gap / extinguish observe | flag:ub-saw-outside; torch-off; looking:door-gap 0.3s | figure:hidden/False; flag:ub-gap-dark=True | — |
| 1 / ub-n01-on | door-gap / relight observe | flag:ub-gap-dark; torch-on; looking:door-gap 0.5s; illuminated:door-gap 0.7s | figure:chair/True; flag:ub-empty-porch=True | — |
| 1 / ub-n01-turn | chair / turn observe | flag:ub-empty-porch; away:door-gap; looking:chair 0.8s | flag:ub-saw-inside=True | — |
| 1 / ub-n01-rest | bed / rest | flag:ub-saw-inside; door-open:front-door=false | figure:hidden/False | — |
| 2 / ub-n02-table | tea-table / inspect | core near + looking | evidence:ub-ev-tea | ub-n02-bay-cup |
| 2 / ub-n02-cup | cabinet / search | core near + looking | item:chipped-cup; flag:ub-cup-found=True | — |
| 2 / ub-n02-place | tea-table / use | item:chipped-cup | remove-item:chipped-cup; flag:ub-cup-placed=True | — |
| 2 / ub-n02-away | front-door / wait observe | looking:front-door 1s; away:chair | figure:chair/True; flag:ub-chair-shifted=True | — |
| 2 / ub-n02-chair | chair / inspect | flag:ub-chair-shifted | voice:ub-n02-bay-seat | ub-n02-tu-chair |
| 2 / ub-n02-rest | bed / rest | core near + looking | figure:hidden/False | — |
| 3 / ub-n03-room | bedroom-door / open | core near + looking | core action/inspection thật | — |
| 3 / ub-n03-drawer | drawer / open | core near + looking | flag:ub-drawer-open=True | ub-n03-bay-key |
| 3 / ub-n03-unlock | storage-door / unlock | flag:ub-drawer-open | core action/inspection thật | ub-n03-tu-key |
| 3 / ub-n03-storage | storage-door / open | core near + looking | core action/inspection thật | — |
| 3 / ub-n03-letter | old-letter / inspect | core near + looking | evidence:ub-ev-letter-cover | ub-n03-bay-cell |
| 3 / ub-n03-cell | battery-bedroom / take observe | flag:picked:3:battery-bedroom | flag:ub-cell-found=True | — |
| 3 / ub-n03-close | storage-door / close | core near + looking | core action/inspection thật | — |
| 3 / ub-n03-rest | bed / rest | core near + looking | figure:hidden/False | — |
| 4 / ub-n04-phone | telephone / answer | core near + looking | flag:ub-phone-heard=True | ub-n04-bay-phone |
| 4 / ub-n04-outside | door-gap / listen | flag:ub-phone-heard | flag:ub-porch-listened=True | — |
| 4 / ub-n04-kitchen | kitchen-door / open | core near + looking | core action/inspection thật | — |
| 4 / ub-n04-radio | radio / tune | core near + looking | flag:ub-radio-on=True; evidence:ub-ev-radio-label | ub-n04-bay-kitchen |
| 4 / ub-n04-stop | radio / use | core near + looking | flag:ub-radio-on=False; sound:radio | ub-n04-tu-two-voices |
| 4 / ub-n04-rest | bed / rest | core near + looking | figure:hidden/False | — |
| 5 / ub-n05-front | family-photo / inspect | core near + looking | evidence:ub-ev-photo-front; flag:ub-photo-inspected=True | ub-n05-bay-photo |
| 5 / ub-n05-back | family-photo / use | flag:ub-photo-inspected | evidence:ub-ev-photo-back; item:family-photo | ub-n05-tu-photo |
| 5 / ub-n05-return | altar / use | item:family-photo | remove-item:family-photo; flag:ub-photo-returned=True | ub-n05-bay-name |
| 5 / ub-n05-respect | altar / respect | core near + looking | evidence:ub-ev-altar-name | — |
| 5 / ub-n05-rest | bed / rest | core near + looking | figure:hidden/False | — |
| 6 / ub-n06-kitchen | kitchen-door / open | core near + looking | core action/inspection thật | — |
| 6 / ub-n06-recording | radio / tune | evidence:ub-ev-photo-back | evidence:ub-ev-radio-memory; flag:ub-radio-on=True; flag:exterior-safe=True | ub-n06-bay-side-route |
| 6 / ub-n06-side | side-gate / open | flag:exterior-safe | core action/inspection thật | ub-n06-bay-follow-wall |
| 6 / ub-n06-yard | courtyard / inspect | core near + looking | evidence:ub-ev-porch; flag:ub-side-route-known=True | ub-n06-tu-bag |
| 6 / ub-n06-close | side-gate / close | core near + looking | core action/inspection thật | — |
| 6 / ub-n06-rest | bed / rest | core near + looking | figure:hidden/False | — |
| 7 / ub-n07-living-on | living-switch / switch | core near + looking | flag:ub-house-light-tested=True | — |
| 7 / ub-n07-torch-off | living-switch / extinguish observe | torch-off; light-on:living-light; looking:living-switch 0.5s | flag:ub-independent-light-seen=True | ub-n07-tu-no-click |
| 7 / ub-n07-kitchen | kitchen-door / open | core near + looking | core action/inspection thật | — |
| 7 / ub-n07-switch | kitchen-switch / switch | core near + looking | flag:ub-kitchen-switch-tested=True | ub-n07-bay-hear |
| 7 / ub-n07-scorch | kitchen-switch / shine observe | torch-on; illuminated:kitchen-switch 1s; looking:kitchen-switch 0.5s | evidence:ub-ev-wire-marks | ub-n07-bay-power |
| 7 / ub-n07-rest | bed / rest | core near + looking | figure:hidden/False | — |
| 8 / ub-n08-storage | storage-door / open | core near + looking | core action/inspection thật | — |
| 8 / ub-n08-note | old-letter / inspect | core near + looking | evidence:ub-ev-latch-note | ub-n08-bay-latch |
| 8 / ub-n08-bowl | water-bowl / inspect | core near + looking | flag:ub-entered-kitchen=True | — |
| 8 / ub-n08-door | kitchen-door / close | flag:ub-entered-kitchen | core action/inspection thật | — |
| 8 / ub-n08-latch | kitchen-door / shine observe | torch-on; evidence:ub-ev-latch-note; looking:kitchen-door 0.5s; illuminated:kitchen-door 1s | evidence:ub-ev-latch-inner | ub-n08-tu-scratches |
| 8 / ub-n08-open | kitchen-door / open | core near + looking | core action/inspection thật | ub-n08-bay-not-your-hand |
| 8 / ub-n08-rest | bed / rest | core near + looking | figure:hidden/False | — |
| 9 / ub-n09-side | side-gate / open | flag:exterior-safe | core action/inspection thật | — |
| 9 / ub-n09-slippers | courtyard / inspect | core near + looking | evidence:ub-ev-child-position; flag:ub-outside-position=True | ub-n09-bay-slippers |
| 9 / ub-n09-listen | courtyard / listen | flag:ub-outside-position; flag:exterior-safe | sound:knock | ub-n09-tu-outside |
| 9 / ub-n09-return | side-gate / close | core near + looking | core action/inspection thật | ub-n09-bay-stay-there |
| 9 / ub-n09-rest | bed / rest | core near + looking | figure:hidden/False | — |
| 10 / ub-n10-photo | family-photo / inspect | evidence:ub-ev-child-position | flag:ub-photo-compared=True | — |
| 10 / ub-n10-kitchen | kitchen-door / open | core near + looking | core action/inspection thật | — |
| 10 / ub-n10-record | death-record / inspect | flag:ub-photo-compared; evidence:ub-ev-latch-inner; evidence:ub-ev-radio-memory | evidence:ub-ev-testimony | ub-n10-bay-return |
| 10 / ub-n10-wires | kitchen-switch / inspect | evidence:ub-ev-testimony | flag:ub-reason-compared=True | ub-n10-bay-cut-power |
| 10 / ub-n10-yard | courtyard / inspect | flag:ub-reason-compared | core action/inspection thật | ub-n10-tu-wait |
| 10 / ub-n10-rest | bed / rest | core near + looking | figure:hidden/False | — |
| 11 / ub-n11-latch | old-letter / inspect | evidence:ub-ev-latch-note; evidence:ub-ev-latch-inner | flag:ub-latch-compared=True | — |
| 11 / ub-n11-witness | death-record / inspect | evidence:ub-ev-testimony; evidence:ub-ev-child-position | flag:ub-witness-compared=True | — |
| 11 / ub-n11-truth | altar / respect | flag:ub-latch-compared; flag:ub-witness-compared; evidence:ub-ev-radio-memory | evidence:ub-ev-truth; flag:ub-truth-earned=True; sound:truth | ub-n11-tu-truth |
| 11 / ub-n11-chair | chair / listen | flag:ub-truth-earned | voice:ub-n11-bay-kept | ub-n11-bay-not-locked |
| 11 / ub-n11-rest | bed / rest | core near + looking | figure:hidden/False | — |
| 12 / ub-n12-respect | altar / respect | flag:ub-truth-earned; evidence:ub-ev-truth | core action/inspection thật | ub-n12-bay-water |
| 12 / ub-n12-water | water-bowl / take observe | item:water-bowl | core action/inspection thật | — |
| 12 / ub-n12-offer | altar / use | item:water-bowl | remove-item:water-bowl; flag:ub-water-offered=True | ub-n12-tu-sorry |
| 12 / ub-n12-photo | family-photo / use | flag:ub-water-offered | flag:ub-photo-returned=True | — |
| 12 / ub-n12-close | front-door / close | core near + looking | core action/inspection thật | — |
| 12 / ub-n12-lock | front-door / lock | door-open:front-door=false | flag:ub-door-secured=True | ub-n12-bay-dawn |
| 12 / ub-n12-light | living-switch / switch observe | flag:ub-door-secured; light-on:living-light=false; looking:living-switch 0.4s | flag:ub-last-light-touched=True | — |
| 12 / ub-n12-sleep | bed / rest | evidence:ub-ev-truth; flag:ub-water-offered; flag:ub-photo-returned; door-open:front-door=false; door-locked:front-door; flag:ub-last-light-touched; light-on:living-light=false | figure:hidden/False; flag:ub-dawn=True; ending:ngu-yen | ub-ending-bay-goodnight |

## Evidence phân lớp

Entry đầu theo target là cover/front, được generic inspect đọc. Detail cùng target chỉ vào journal qua earned effect khi lật/đối chiếu. Đóng inspection rồi J để xem detail mới. Không đặt fulltruth vào cover cho phép đọc hết đêm1.

| ID | Target | Nội dung |
| --- | --- | --- |
| ub-ev-clock | clock | Đồng hồ đứng lúc hai giờ |
| ub-ev-tea | tea-table | Dấu nước trên bàn trà |
| ub-ev-photo-front | family-photo | Mặt trước ảnh gia đình |
| ub-ev-letter-cover | old-letter | Sổ ghi việc sửa trong nhà |
| ub-ev-record-cover | death-record | Tập giấy ám khói |
| ub-ev-radio-label | radio | Nhãn đoạn ghi cũ |
| ub-ev-porch | courtyard | Vệt cũ trên nền hiên |
| ub-ev-wire-marks | kitchen-switch | Vết ám quanh công tắc bếp |
| ub-ev-altar-name | altar | Di ảnh và chén nước |
| ub-ev-photo-back | family-photo | Mặt sau tấm ảnh |
| ub-ev-radio-memory | radio | Lời chỉ lối hông |
| ub-ev-latch-note | old-letter | Dòng hẹn sửa chốt |
| ub-ev-latch-inner | kitchen-door | Vết kẹt mặt trong cửa |
| ub-ev-child-position | courtyard | Đôi dép và chỗ Tú đứng |
| ub-ev-testimony | death-record | Ghi lại lời người hàng xóm |
| ub-ev-truth | altar | Điều Tú nhớ lại được |

## State cần world03/UI04 phản hồi thật

| State | Hình/âm cần kiểm |
| --- | --- |
| figure.place/visible/pose | Gap→hidden→chair theo F/gaze thực, không chỉ subtitle |
| ub-cup-placed / ub-chair-shifted | Tách sứt vào vòng nước, ghế đổi hướng |
| inventory family-photo / ub-photo-returned | Inspect/lật/giữ/trả ảnh có hình và chữ |
| ub-radio-on | Núm/đèn radio đổi; cue qua root, không tự triển khai audio |
| ub-water-offered | Chén nước chuyển từ bếp tới bàn thờ |
| drawers.drawer/cabinet | Mesh/handle/collider/occluder cùng đổi, key lấy được từ ngăn thật |
| doors/lights | Chìa/cửa/khóa độc lập, roomlight không theo F/exposure |
| ub-dawn + ending ngu-yen | Figure rời và chuyển sáng sớm thực, không chỉ text |

## Kiểm renderer còn thiếu

- Đêm8: vị trí mặt trong cửa và vết kẹt cần geometry/gaze proof. Đêm9listen dùng courtyard interact để core bắt gần sân, không observer từ mọi chỗ.
- target.actions cần inspect/use cho ảnh, search/open cho tủ, tune/use cho radio, khóa/mở khóa cho cửa. UI phải cho chọn hoặc ưu tiên authored action tương ứng.
- Thử pickup sớm, cửa đã mở, light đổi trước, Continue giữaFoff/on, cell0/R, deathRetry và detailjournal bằng input.
- Fixture perception không chứng minh bàn tay/grip/lens/beamclip/shadow/target accessibility.
