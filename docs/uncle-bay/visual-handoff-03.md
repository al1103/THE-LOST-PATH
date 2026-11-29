# UB-01 → UB-03 — Bản đồ state và thay đổi nhìn thấy

Đối chiếu trực tiếp src/uncle-bay/content.ts và contract S1. Chỉ là bàn giao cho 03; chưa nhận đã render hoặc chụp ảnh. Không sửa canon, bước rest đêm 12, voice ID/text, core hay audio. Các offset dưới đây là gợi ý đặt prop theo mặt đỡ thực; không đổi TARGET_ANCHORS hoặc luật tương tác âm thầm.

## 1. Figure và ghế — dùng authority hiện có

| State / nơi phát | Prop / transform / animation phải thấy |
| --- | --- |
| figure.visible=false hoặc place=hidden | Ẩn cả figure, không để đầu/tay/bóng độc lập còn sót. Không đổi đèn nền hoặc exposure để giả biến mất. |
| Đêm 1 start: figure={place:gap, visible:true, pose:standing} | Chú đứng ngoài cánh cửa trước, nhìn được qua khe khi có ánh đèn thật. Body ở phía hiên z>7, không nằm trong panel/collider; vị trí chân gợi ý x≈0.4,z≈7.6, mặt hướng vào nhà. Không đặt nhân vật chặn điểm ngắm door-gap [0.43,1.35,6.92]. |
| ub-n01-off → figure hidden | Sau khi đã soi thấy người và F tắt đúng tại khe, hình ngoài hiên biến mất. Không tự chuyển chỉ vì time/night hoặc đọc phụ đề. |
| ub-n01-on → figure={place:chair, visible:true, pose:sitting} | Khi F bật lại và player vẫn nhìn khe, hiên trống; figure đã ở chiếc ghế trong nhà. Khi quay lại phải thấy thân ngồi thật. Ghế anchor [2,0.8,3]; đặt pelvis theo mặt ghế thực, chân chạm gạch, không dùng y=0.8 làm độ cao bàn chân. Không diễn đi xuyên cửa hoặc quay camera hộ player. |
| Đêm 2 ub-n02-away: figure chair/sitting + flags[ub-chair-shifted]=true | Ghế đổi từ hướng bàn trà sang hướng cửa trước (+Z), khoảng một phần tư vòng, trong lúc player nhìn ra cửa/away chair. Figure ngồi khớp ghế. Ghế và collider cùng đổi, không chỉ model chú xoay lưng trên ghế cũ. |
| Đêm 11 start: figure chair/sitting | Chú ngồi đối diện chỗ nghe, tư thế mệt và thân thuộc; không lunge/chase. |
| Đêm 12 start: figure altar/standing | Chú đứng cạnh bàn thờ, không đứng đè lên mặt bàn hoặc chắn altar/use. Chừa hướng tiếp cận để đặt nước/ảnh. |
| Các bước ub-nNN-rest; ub-n12-sleep | Hầu hết rest ẩn figure. Đêm 12 còn đặt ub-dawn và ending; không tự chạy lại figure gap sau Continue. |

## 2. Tách, ảnh và chén nước — thứ tự ưu tiên tránh hai bản sao

| State key / effect | Prop / transform / animation phải thấy |
| --- | --- |
| Chưa có ub-cup-found/ub-cup-placed | Một tách sứt có hình miệng sứt rõ nằm trong tủ cabinet; các tách lành vẫn trên bàn. Không làm mọi tách thành prompt. |
| inventory chứa chipped-cup; ub-cup-found=true (ub-n02-cup) | Tách sứt rời chỗ trong tủ sau search. Có thể diễn lấy ngắn rồi ẩn bản world; không cộng thêm cell/item hay dựng thêm rig chiếm tay phải cầm đèn. |
| flags[ub-cup-placed]=true; chipped-cup đã remove (ub-n02-place) | Tách sứt ở vòng nước trên tea-table [0,0.65,3], gần mép bên ghế. Gợi ý offset x≈+0.18,z≈+0.12; đáy nằm trên mặt gỗ thực, không lơ lửng. Ưu tiên placed > held > in-cabinet để không có hai tách. |
| Đêm 5 start: ub-photo-returned=false | Khung ảnh tại chỗ ban đầu family-photo [-3,1.1,-4], hơi nghiêng như lời mở đêm. Flag này chỉ reset trong start fresh đêm 5. |
| ub-photo-inspected=true; evidence có ub-ev-photo-front | Mặt trước có người/nhà/mép cháy, không thay bằng một khối trắng hoặc chỉ nhãn. Inspect có khung ảnh thật và chữ đọc được. |
| evidence có ub-ev-photo-back + inventory family-photo (ub-n05-back) | Ảnh được lấy/lật: cho thấy mặt sau có dòng chữ/vải, hoặc phối hợp inspection với04. Không ẩn ngay cả hai mặt rồi chỉ hiện toast. Trong trạng thái held, chỗ world cũ không còn một bản ảnh khác. |
| ub-photo-returned=true + không còn inventory family-photo (ub-n05-return) | Khung ảnh được dựng ở cạnh bàn thờ. Gợi ý altar anchor [-4.5,1.15,5.8] + offset [-0.24,+0.12,-0.12], điều chỉnh theo mặt bàn/khung thực và quay mặt về phòng. Target family-photo phải đi theo object mới để đêm 12 vẫn use được ở vị trí đã trả. |
| ub-n12-photo đặt ub-photo-returned=true lần nữa | Chỉnh thẳng khung ảnh tại bàn thờ, không tạo bản mới hoặc nhảy nó về phòng ngủ. Nếu đã đúng pose, giữ đúng pose và phản hồi inspection nhỏ; không phát lại cả cảnh nhặt ảnh đêm 5. |
| water-bowl chưa held, ub-water-offered=false | Chén có mặt nước ở bếp, anchor [3.5,0.9,-10], đặt trên mặt đỡ. |
| inventory chứa water-bowl | Chén rời vị trí bếp; không vẫn còn một chén nước đầy ở đó. |
| flags[ub-water-offered]=true; water-bowl đã remove (ub-n12-offer) | Chén nước hiện ở bàn thờ, khác vị trí ảnh. Gợi ý offset từ altar [+0.28,+0.03,-0.08]; đáy theo mặt bàn thực. Mặt nước/cạnh gốm đọc được bằng ánh sáng, không hiệu ứng phép thuật. Ưu tiên offered > held > kitchen. |

Ảnh và chén đặt cách nhau đủ để ngắm hai target riêng (gợi ý khoảng 0.5m theo mặt bàn), không chồng cùng hotspot altar. Main dùng object.getWorldPosition: chuyển mesh thì chuyển đúng object target, cập nhật matrix/occluder/collider cùng frame. Nếu cần dời target/anchor cố định, báo02/00 trước.

## 3. Tủ, cửa, ánh sáng, radio và vật nhặt

| State key | Phản hồi world / điều kiện cần giữ |
| --- | --- |
| drawers.drawer / drawers.cabinet | True mở panel/drawer, false đóng. Ngăn kéo trượt theo hướng tủ; cửa tủ quay quanh bản lề. Mặt ngăn, tay nắm, target động, collider và occluder nhất quán. Không lấy storage-key xuyên mặt ngăn đóng. |
| doors[id].open / locked | Chỉ animate open/close theo state. Locked có chốt/tay nắm phản hồi; không tự đổi state hoặc tiêu chìa. Doorway phải thật sự thông khi panel mở. |
| inventory có storage-key/front-key | Key đã nhặt không nằm thêm trong world. Khóa/mở khóa dùng lại chìa, không làm key xuất hiện lại khi unlock. front-key và old-letter đang cùng anchor tham chiếu: đặt hotspot/mesh tách để ngắm lấy được cả hai, báo02 nếu phải đổi anchor. |
| flags[picked:N:battery-ID] | Cell của đêm N đã lấy thì ẩn ở nguồn đó dù R đã tiêu cell. Không dùng torch.cells=0 để làm cell world mọc lại. Qua đêm khác core mới cho supply;03 không tự thưởng pin. |
| lights[living/bedroom/storage/kitchen/porch-light] | Bóng/tube/emissive và đèn phòng phản hồi đúng light riêng; F không thay chúng, ambient hoặc exposure. Beam/SpotLight tay do04, không tạo torch thứ hai trong world. |
| flags[ub-radio-on] | Núm/đèn chỉ báo radio đổi thật: đêm4 tune=true/use=false; đêm6 recording=true.03 chỉ hình học/đèn chỉ báo; root xử lý radio/voice audio, không đổi cue signature. |
| Các evidence ID | Bề mặt giấy/ảnh/chốt/dép có nội dung và dấu cụ thể, không trắng-trơn+label. Detail được earned theo data, không dùng night>=N tự tạo evidence. |

## 4. Kết đêm 12 và phục hồi state

ub-n12-sleep chỉ chạy sau bảy bước trước đó và đủ evidence/nước/ảnh/front-door closed+locked/light-off. **Giữ nguyên rest và canon.** Khi flags[ub-dawn]=true và ending=ngu-yen: figure hidden; ánh qua mái/hiên chuyển dần sang sáng sớm, căn nhà còn nguyên dấu thân quen. Đó là phản hồi ending, không nút F làm đổi exposure. Audio sáng sớm thuộc root;03 không tự phát lại goodnight hoặc voice đã bake.

World đọc state, không tăng stage, không đổi inventory/flags, không phát voice và không làm AI authority riêng. Dùng state-edge để animate ngắn, còn load/Continue/retry phải dựng ngay pose đích từ snapshot, không replay cả cảnh. Pause dừng thời gian animation; Reduced Motion giảm hoặc snap chuyển động nhưng giữ prop đã đổi. Không biến data đúng thành claim đã render:03 báo phần nào đã nối/chưa nối; root/05 kiểm ảnh và input ở giai đoạn của họ, không cần chờ ảnh để nhận bàn giao này.
