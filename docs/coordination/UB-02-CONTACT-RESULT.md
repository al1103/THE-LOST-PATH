# UB-02-CONTACT-PROPOSAL — read-only numeric handoff

00 recorded the actual02 final reply. Source baseline04322562/60,511B, modified2026-11-29T09:32:20Z; older root component artifacts09:28:53Z are not proof that already-added lower legs remain missing. This is a proposed world-only patch, not a new capture, accepted fix, or execution-lease transfer.03 remains sole writer until explicit conditional handoff.

Đã gửi tóm tắt cho 00. Đề xuất dưới đây dùng **snapshot `04322562…`, source 16:32:20**; report/ảnh root là **16:28:53**. Các tọa độ sửa là đề xuất tính từ source, chưa phải kết quả capture mới.

1. **Quay quanh tâm mặt ghế và dịch khỏi vách**

   Tại `world-index.ts.txt:457–461, 821–824`, `chair:seat` lệch origin `target:chair` **0,38 m theo X**. Hiện:
   `seatCentre = [2,.8,3] + Ry(θ)[.38,-.22,0]`.
   Vì vậy mặt ghế chạy vòng vào `living-partition:east:1`, bounds **x[1.91,2.09], z[1.88,2.92]**.

   Đề xuất pivot cố định **P=[2.70,.80,3.45]**, giữa khoảng mở **z[2.92,3.98]**. Rebase các child ghế `q0=q−[.38,0,0]`: seat X=0, chân X=±.22, back/slats X=.32. Mặt ghế luôn có tâm **[2.70,.58,3.45]**, top **S=.65**:

   | Góc | Seat bounds X | Seat bounds Z |
   |---|---|---|
   | 0° | 2.41…2.99 | 3.17…3.73 |
   | 90° | 2.42…2.98 | 3.16…3.74 |

   Envelope bán kính ghế <.48 m không chạm vách. Với envelope người ngồi ngang ≤.76 m, tại mặt phẳng bảo thủ x=2.11, độ lệch Z tối đa là `sqrt(.76²−.59²)=.479`, nhỏ hơn nửa cửa mở .53 m, còn khoảng **5 cm**.

2. **Khớp ngồi, ống chân và tiếp đất**

   Source mới đã có `figure:lower-leg:*`; theo transform hiện tại, shin khoảng **Y=.06… .60**, giày **Y=0… .08**. Không nên sửa lại dựa riêng khoảng hở trong ảnh cũ. Lỗi còn thấy từ source là pelvis/đùi đặt thấp vào seat.

   Giữ `uncle-bay-figure` là sibling trong scene, origin tại **seatTop S=.65**, yaw=`chairAngle−π/2`. Với `s=±1`, đề xuất các joint trong local figure:

   - Hông **H=(s·.12,.11,−.03)**.
   - Gối **K=(s·.12,.11,.47)**.
   - Cổ chân **A=(s·.12,−.57,.47)**.

   Reuse `figure:leg:*` và `figure:lower-leg:*`: midpoint=`(a+b)/2`, quaternion đưa trục Y tới `(b−a)`, scale dọc=`distance/nativeLength`. Đùi dài **.50/.62**, shin **.68/.54**; giày tâm **(s·.12,−.61,.525)** cho đáy Y=0, đỉnh .08 khớp shin. Dùng bán kính Y thực sau quay để chốt tiếp xúc đùi–seat; `.11` là giá trị bảo thủ.

   `figure:trousers` cao .38: centre localY **.19** cho đáy vừa chạm S. Reset limb scale/quaternion khi trở lại standing.

   Mặt sàn hiện là **Y=0** (`floor()`, L140–141). Trong **basis P**, chân ghế đổi height **.54**, centreY **−.53** → worldY **0… .54**, giữ đầu trên cũ. `altar:leg:*` đổi height **.90**, localY **−.70** → worldY **0… .90**, vẫn ăn vào underside bàn .84.

3. **Tách đồ bàn thờ, giữ tabletop**

   `altar:top` có mặt đỡ **Y=.98**, bounds **x[−5.31,−3.69], z[5.49,6.11]**. Một bố trí dùng lại toàn bộ prop hiện có:

   | Object | World position đề xuất |
   |---|---|
   | `target:water-bowl` khi offered | **[−3.98,1.16,5.80]** |
   | `target:family-photo` khi returned, yaw π | **[−4.965,1.155,5.95]** |
   | `target:incense`, uniform scale .8 | **[−4.44,1.16,5.90]** |
   | Hai `altar:fruit:*` hiện có | **[−5.15,1.09,5.62]**, **[−4.90,1.09,5.62]** |

   Các đáy foot/stand đều về **.98**. Khoảng X bảo thủ: nước–lư hương **.012 m**, lư hương–base ảnh **.032 m**; hai quả chuyển khỏi vùng nước/ảnh. Có thể hạ đồng thời `altar:ancestor-tablet` và inlay **.08 m** để tablet bottom về .98.

4. **Target/LOS: gắn vào gỗ thật, giữ actor độc lập**

   Đừng đặt readpoint đơn giản tại **P.y=.8**: sau sửa pelvis, điểm ấy nằm trong người ngồi. Phương án world-only để 03 cân nhắc là điểm trên phần gỗ lưng ghế hiện có:
   **D=[.32,.57,.24]** trong basis P.

   Giữ cùng ID/object `target:chair`, đặt:
   `T=P+Ry(θ)D`, `rotation=θ`, và trừ thêm **D khỏi mọi child ghế** đã rebase ở mục 1. Hình học vẫn quay quanh P; target đi cùng phần gỗ lưng trên, không phải điểm nổi ngoài prop.

   Tại 0°/90°, T lần lượt là **[3.02,1.37,3.69] / [2.94,1.37,3.13]**. Từ điểm đứng **Q=[1.3,1.6,3.45]**, khoảng cách khoảng **1.75/1.69 m < reach 2.2 m**, tia qua khoảng mở vách. Đây là dự đoán hình học; 05 vẫn cần xác nhận native occupied-chair sau stable.

   **Giữ figure là sibling**: parent figure dưới `target:chair` sẽ khiến `canSee(ignore=chair)` bỏ qua actor theo subtree, vô tình thay đổi LOS.

03 nên kiểm tra tiếp xúc và clearance tại 0°/giữa/90°; 05 kiểm targeted LOS/reach bằng earned profile. **Không có file/source write, test, capture, build hoặc thay đổi core/API/radius/filter trong lượt này.**
