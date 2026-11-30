# MA GIẤU — LẠC: nội dung truyện, vật chứng và lời hiển thị

- **Task:** `MGL-NAR-01` · Ngày: 2026-11-30 · Chủ trì: Lead `01`.
- **Trạng thái:** Bản thiết kế để review; chưa được đưa vào game, chưa ký duyệt Gate nào.
- **Đầu vào:** Dàn ý riêng của task đã được Claude review `PASS`, ghi trong `docs/coordination/TASK-LEDGER.md` trước khi viết.
- **Phạm vi:** Truyện, câu chữ và điều kiện tiết lộ; không thay runtime, hợp đồng, save, cảnh hay âm thanh.

## 1. Ý tưởng và thứ tự tài liệu

An bước qua cổng tre để tìm đường ra khỏi xóm. Trong những căn nhà tối, một đứa trẻ vẫn đếm cho cuộc trốn tìm không ai quay lại kết thúc. Muốn mở lối ra, An phải tìm đúng đứa đang trốn, ghép tên thật của nó từ ba vật chứng và gọi tên ấy tại miếu.

Nỗi sợ đi từ cảm giác có người cùng đường đến nhận ra tiếng đếm đang chờ chính mình. Điểm kết là một lời đáp muộn, kiệm lời, không có bài giảng về sự tích.

Đây là câu chuyện hư cấu của game. Tên người, xóm và luật hồn ma không đại diện cho một tín ngưỡng hay nghi thức phổ quát của người Việt.

`AGENTS.md` hiện hành và `docs/ARCHITECTURE.md` có ưu tiên khi khác với bản thiết kế/kế hoạch 29/11. Bản bổ sung này dùng **nhà cột cao bê tông cũ mốc nứt trên đế đá loe, mái dốc xà lộ tối màu xiêu vẹo**, cổng tre mục, xe kéo gỗ gãy, giấy dó và đèn dầu.

Lớp hình ảnh: 3D toon / graphic-novel kinh dị; viền mực đen toàn cảnh, sáng tối thành mảng, đèn pin chủ đạo, sepia ở vùng sáng rồi gần đen ngoài chùm đèn. Những mô tả này là yêu cầu cho triển khai sau, chưa phải bằng chứng hình ảnh đã đạt.

Danh sách phải rà để loại khỏi chỉ dẫn dựng cảnh và chữ mới: nhà tranh, mái rơm làm kiến trúc chủ đạo, vách bùn trát rơm, xe máy/xe cơ giới, chrome bóng, nhựa, biển điện, đèn LED, PBR mềm. Việc liệt kê tại đây là checklist cấm, không phải đạo cụ yêu cầu.

## 2. Sự thật dành riêng cho người thiết kế

**Không đưa nguyên mục này vào HUD, nhật ký hoặc lời mở đầu.**

Đứa trẻ là **Trần Văn Lâm**, tên ở nhà **Cò**, em út của Văn Lộc. Chiều tối hôm ấy trời chuyển bão, người lớn phải ra giữ đê và sang đình trước, để lại mảnh giấy trên phản dặn anh cả Văn Lộc trông em Văn Lâm nếu nước dâng. Đến đêm nước tràn về bất ngờ; giữa lúc hỗn loạn, người lớn tưởng hai anh em đã theo dòng người ra đình cùng nhau. Nhưng hai đứa vẫn mải chơi trốn tìm ngoài giếng: Cò nhét mảnh giấy ghi kèo chơi dưới gờ đá miệng giếng để đánh dấu lượt mình trốn trước, rồi chạy về căn nhà bên ao, chui dưới phản gian trong trong lúc anh còn đếm ngoài sân. Cò vẫn chờ anh tìm; khi nước vào nhà, không ai quay lại kịp. Người sống từng biết tên thật của nó và đã lập bài vị. Rồi xóm tản mác; nước và thời gian xóa mất nét tên trên gỗ, không còn ai ở lại gọi đứa đang trốn. Tên đã mất nét ở hiện tại, không phải người trong xóm chưa từng biết tên.

Thực thể lặp cả hai vai: nó đếm như người anh rồi lại chờ như đứa em đang trốn, kéo người lạc đường vào vai người đi tìm. Nó vừa mong được gọi đúng tên, vừa không cho ai bỏ đi trước lúc tìm thấy mình. Chọn sai khiến nó cảm thấy mình lại bị quên; chọn đúng chấm dứt cuộc chơi, mở cổng ra đường lớn.

Không dựng cái chết của trẻ trên màn hình. Dấu nước cũ, phản gỗ và những câu chữ đứt quãng gợi sự việc; không có cảnh bạo lực hay xác trẻ để thay cho kể chuyện.

Ba vật chứng là ba lần kiểm tra/đọc ở dấu mốc, không thêm kho đồ, chìa khóa, vật phẩm hiến tế hoặc nhiệm vụ phụ. Họa đồ ở mở đầu chỉ chỉ đường, không phải vật chứng ghép tên thứ tư.

## 3. Nhịp tuyến và cách đặt cảnh

Mốc 20–30 phút là **mục tiêu thiết kế chưa đo bằng playtest**. Khoảng thời gian dưới đây dành cho tìm đường, quan sát và tránh ma, không phải yêu cầu khóa người chơi chờ hết giờ hoặc kéo dài câu thoại.

| Khu / nhịp dự kiến | Hành động và hình ảnh chủ đạo | Điều được tiết lộ | Âm thanh/phụ đề dự kiến |
| --- | --- | --- | --- |
| `gate` · 2–3 phút | Đọc họa đồ trên xe kéo gỗ gãy; qua cổng tre theo dải vải | Có giếng làng; chưa biết tên hay tai nạn | Tiếng đếm nhỏ; phụ đề `[Tiếng trẻ đếm ở cuối ngõ]` |
| `well` · 4–5 phút | Rọi dưới gờ giếng, đọc mảnh giấy, quan sát bóng trẻ trong lần hướng dẫn | Đứa đang chơi là Cò, con út; chưa biết họ/tên thật | Câu trẻ `Cò trốn kỹ lắm.` cùng phụ đề và mảnh giấy có chữ Cò |
| `communal-yard` · 4–6 phút | Đọc tờ điểm danh chạy lũ ở mái hiên đình; có vòng tránh quanh sân | Cò thuộc nhà họ Trần, bên ao; có người từng tìm nó | Ván hiên kêu; nhịp săn có tín hiệu chữ và âm thanh |
| `pond` / nhà · 5–8 phút | Qua hiên cột mốc; mở cửa, đọc giấy trên phản gian trong | Tên hai anh em và thứ bậc; dấu nước gợi chuyện đã xảy ra | Một giọt nước lặp lại, rồi ngừng khi đọc xong; không thay cảnh báo săn |
| `shrine` · 3–5 phút | Xem ba vật chứng đã có, chọn tên ở bài vị | Ghép đủ danh tính, đối diện chuyện bị bỏ quên | Đúng: tiếng đếm dừng; sai: dùng cảnh báo săn chuẩn |
| `exit` · 2–3 phút | Rời miếu theo đèn dầu, đi qua cổng đã mở | Cuộc chơi kết thúc khi An thật sự ra khỏi xóm | Gió và tiếng bước chân; câu đáp cuối chỉ hiện sau khi qua cổng |

Tổng nhịp dự kiến là 20–30 phút. Lượt chọn sai, chết hoặc đọc lại có thể làm dài hơn; không cam kết thời lượng cho từng người chơi.

Mỗi đoạn chỉ có một hướng tiến chính, được dẫn bằng đèn dầu thấp và dải vải bạc màu. Đường vòng dùng cho quan sát/rút lui phải nối trở lại tuyến; không giấu manh mối bắt buộc trong nhánh không có dấu hiệu.

Nhà bên ao có hai phòng chơi được: gian ngoài với bàn thờ leo lét, gian trong có phản và giấy ghi hai anh em. Chữ trên giấy phải đọc được ở lớp đọc văn bản; không buộc giải nét mực nhỏ trên texture trong bóng tối.

**Ranh giới hiện trạng `src/ma-giau-lac/world/index.ts` và phần `03` cần dựng thêm ở Mốc 3:**
- **Đã có trong `world/index.ts`:** cổng tre 2 cánh (`weathered-bamboo-village-gate`, `village-gate-left`/`right`), xe kéo gỗ gãy + `map-note`, **1 gian nhà đơn** (`village-house`) dùng cột bê tông cũ mốc (`concretePillar`, `concreteWall`, `concreteMold`) trên đế đá loe (`house-porch-foot-stone-*`), bàn thờ (`house-ancestral-altar-shelf`), chõng tre (`house-bamboo-cot`), đèn dầu, ao (`pond-side-verge`) và cọc chỉ đường (`route-marker-well`).
- **Hạng mục `03` phải dựng bổ sung & dọn dẹp ở Mốc 3:** mở rộng/chia `village-house` thành 2 gian có vách ngăn và phản gỗ gian trong; dựng mới khu **giếng đá** (`well`), **sân đình** (`communal-yard`) và **miếu** (`shrine`); đồng thời dọn tàn dư bối cảnh cũ (`scene.name = 'ma-giau-lac-1900s-thatched-hamlet'`, 3 nhà tranh xa `distant-village-hut-0..2`, đống rơm `yard-old-haystack` và các tên mesh cũ mang chữ `rammed-earth`/`wattle`/`earthen-mound`).

Vệt nước trên cột và chân phản là nền kể chuyện, không được tự tính thành clue mới. Không cần nhìn đúng một góc camera hoặc nghe một tiếng rất nhỏ để ghi nhận dấu mốc.

Mọi tiếng, phụ đề, cảnh và tương tác mới trong bảng là **đề xuất chưa sản xuất**. Nội dung người chơi thấy được quy định tiếp ở mục 4–7.

## 4. Ba vật chứng và suy luận tên

Các ID dưới đây là **ID đề xuất thiết kế**, chưa thêm vào `contracts.ts` hay `RunState`. Lead `02` phải chốt tương thích trước khi Lead `01` tạo dữ liệu runtime.

| Dấu mốc | ID đề xuất | Vật mang tin / điều kiện được đọc và nhận | Thông tin riêng |
| --- | --- | --- | --- |
| `well` | `clue-well-youngest` | Mảnh giấy ghi kèo chơi gấp nhét dưới gờ đá giếng; đọc khi giếng là mốc kế tiếp | Cò là người em út trong cuộc chơi |
| `communal-yard` | `clue-yard-household` | Tờ điểm danh chạy lũ dưới hiên đình; phải hoàn tất giếng | Cò thuộc họ Trần, nhà bên ao |
| `pond` | `clue-pond-brothers` | Giấy ghi hai anh em trên phản gian trong; phải hoàn tất sân đình | Văn Lộc là anh, Văn Lâm là em |

### 4.1. Chữ trên vật chứng

Mỗi khối trích dẫn là toàn bộ chữ đọc được của đúng vật chứng, chỉ hiện ở lớp đọc chủ động hoặc nhật ký sau khi đủ điều kiện. Không đổ cả khối lên toast/HUD lúc người chơi di chuyển. Toast nhận giấy chỉ dùng câu `Đã ghi lại lời trên giấy.` Chỗ rách và vết ẩm không che chữ bắt buộc để suy luận.

**Giếng — mảnh giấy kèo trốn tìm của hai anh em:**

> Giao kèo trốn tìm:
> Cò là út, được trốn trước.
> Anh đếm đủ rồi phải tìm em.

Đây là mảnh giấy hai anh em viết kèo chơi từ chiều, Cò nhét dưới gờ đá miệng giếng để đánh dấu lượt mình đi trốn. Lúc đọc lần đầu, bóng trẻ ở xa nói `Cò trốn kỹ lắm.` Phụ đề phải hiện cả khi tắt tiếng; câu này nói theo thói quen tự xưng tên ở nhà trong trò chơi, giúp người chơi nối tiếng nói với chính đứa trẻ đang trốn (`Cò`), không chứa thông tin ghép tên ngoài vật chứng giếng.

**Sân đình — tờ điểm danh chạy lũ:**

> Sổ chạy lũ xóm dưới — đêm rằm:
> Nhà họ Lê (Lê Văn Lâm...): đã sang đình đủ.
> Nhà họ Trần (bên ao): còn thiếu thằng út Cò.

Tờ điểm danh của tuần đinh nằm dưới mái hiên đình, nét mực còn rõ. Việc ghi hộ nhà họ Lê đã sang đình đủ (có tên `Lê Văn Lâm`) là chi tiết tự nhiên trong sổ di tản, đồng thời lý giải vì sao lựa chọn nhiễu `Lê Văn Lâm` xuất hiện ở miếu và bị loại trừ ngay bằng vật chứng này.

**Nhà bên ao — giấy ghi hai anh em:**

> Văn Lộc, nhớ trông em Văn Lâm.
> Nước lên thì dắt em đi cùng, đừng để em ở lại.

Giấy không có họ; nguồn nhà họ Trần là vật chứng sân đình và việc lần đúng đường tới căn nhà bên ao. Không thêm bảng tên đầy đủ ngoài cửa hoặc chữ đáp án trên bàn thờ.

### 4.2. Nhật ký sau khi nhận từng vật chứng

| Đã nhận | Một mục nhật ký được thêm | Điều chưa được nói |
| --- | --- | --- |
| Chỉ giếng | `Cò là em út. Nó vẫn đợi người đi tìm.` | Họ Trần, Văn Lâm, nhà bên ao và chuyện nước dâng |
| Giếng + sân đình | `Cò thuộc nhà họ Trần, ở bên ao. Sổ chạy lũ ở đình vẫn ghi thiếu nó.` | Tên thật, tên người anh và lời giải cuối |
| Đủ ba | `Văn Lộc là anh, Văn Lâm là em. Cò là em út nhà họ Trần.` | Không tự chọn đáp án thay người chơi |

Các mục cũ vẫn xem lại được; không thay chữ của vật chứng bằng tóm tắt chưa đủ nghĩa. Bảng này là quy tắc hiển thị cho triển khai sau, không xác nhận đã có màn nhật ký trong game.

### 4.3. Ba lựa chọn và bảng loại trừ dành cho tác giả/QA

Tên và ID đề xuất tại miếu: `name-tran-van-lam` → **Trần Văn Lâm**; `name-tran-van-loc` → **Trần Văn Lộc**; `name-le-van-lam` → **Lê Văn Lâm**.

| Lựa chọn | Giếng: cần người em út | Sân đình: cần nhà họ Trần | Nhà ao: tên người em là Văn Lâm | Kết luận |
| --- | --- | --- | --- | --- |
| Trần Văn Lâm | Khớp khi nối với giấy hai anh em | Khớp | Khớp | Đáp án duy nhất |
| Trần Văn Lộc | Không khớp: Văn Lộc là anh | Khớp | Không phải tên người em | Loại bằng liên kết giếng + nhà ao |
| Lê Văn Lâm | Có thể cùng tên gọi | Sai họ; sổ chạy lũ ghi nhà họ Lê đã đủ người | Chỉ trùng phần tên, không chứng minh đúng nhà | Loại bằng vật chứng sân đình |

Chuỗi suy luận: **Cò = em út** → **Cò thuộc nhà họ Trần bên ao** → **người em trong nhà ấy = Văn Lâm** → **Trần Văn Lâm**.

Không vật chứng riêng nào cho cả họ tên đứa trẻ. Giếng + sân đình chưa cho tên thật; giếng + nhà ao chưa cho họ; sân đình + nhà ao chưa xác định Cò là người anh hay em. Khi chưa đủ ba, hệ thống cũng chưa cho chốt tên.

Hai tên sai có căn cứ trong chữ đã đọc: người anh cùng họ và người cùng phần tên nhưng khác nhà. Không đưa thêm truyền thuyết hoặc đáp án bí mật ngoài ba vật chứng để phân xử.

## 5. Mục tiêu, phản hồi và ranh giới tiết lộ

Các dòng trong cột **Chữ hiển thị** là câu chữ đề xuất nguyên văn. Mỗi mục tiêu HUD có một câu, dưới 22 từ; điều kiện bên trái chỉ dành cho người triển khai. Mỗi toast, lời thoại/phụ đề hoặc nhắc ngắn có tối đa 1–2 câu và không quá 140 ký tự; toàn văn vật chứng ở lớp đọc riêng theo mục 4.1.

| Điều kiện | Chữ hiển thị trên HUD |
| --- | --- |
| Mới bắt đầu, chưa xem họa đồ | `Xem tờ họa đồ trên chiếc xe kéo cạnh cổng.` |
| Đã xem họa đồ | `Theo dải vải tới giếng đá cuối ngõ.` |
| Đã tới giếng, chưa đọc giấy | `Quan sát quanh giếng đá xem có gì sót lại.` |
| Hoàn tất giếng | `Lần theo ánh đèn dầu tới sân đình.` |
| Hoàn tất sân đình | `Tìm đường tới căn nhà bên ao.` |
| Hoàn tất bờ ao | `Theo dải vải tới miếu, gọi đúng tên đứa trẻ.` |
| Chọn sai, đang bị săn | `Rời miếu, giữ khoảng cách và quan sát những lối nó có thể tới.` |
| Đã thoát lượt săn do chọn sai | `Trở lại miếu, đọc lại ba vật chứng trước khi gọi tên.` |
| Chọn đúng, chưa ra khỏi xóm | `Theo ngọn đèn dầu tới cổng, ra khỏi xóm.` |

Họa đồ mở đầu chỉ có câu: `Qua cổng tre, men lối có vải buộc mà tới giếng đá.` Không liệt kê miếu, tên trẻ, nước dâng hoặc lời giải trên họa đồ/HUD đầu game.

| Tình huống tương tác | Phản hồi ngắn |
| --- | --- |
| Đọc lại giấy đã nhận | `Đã ghi lại rồi. Có thể xem lại lời trên giấy.` |
| Tới sân đình trước khi xong giếng | `Chưa xong việc ở giếng. Phải quay lại kiểm tra.` |
| Tới nhà ao trước khi xong sân đình (cửa gian trong còn cài) | `Cửa gian trong còn cài chặt. Cần ra sân đình xem trước.` |
| Đã nhận đủ ba, quay lại vật chứng | `Ba mảnh đã đủ. Cần gọi tên ở miếu.` |

Phản hồi sai thứ tự là lời tự nhắc của An, không được mở khối chữ vật chứng, cấp clue hoặc ghi checkpoint tương lai. Để tránh việc An đứng ngay trước tờ giấy mà từ chối đọc một cách vô lý, `02/03` phải giữ cửa gian trong nhà bên ao cài chặt/chưa mở tương tác cho tới khi hoàn tất mốc sân đình. Độ rõ/texture của giấy giữ nguyên qua checkpoint; không diễn tả giấy tự hết nhòe sau khi tới giếng. Không dùng cảnh báo sai thứ tự để tiết lộ tên.

Mỗi dấu mốc được ghi đúng một lần khi tương tác hợp lệ hoàn tất. Checkpoint đi tuần tự `gate` → `well` → `communal-yard` → `pond`; Retry giữ manh mối đã kiếm tại checkpoint, không cấp trước chữ của khu sau.

Khóa lưu vẫn là `ma-giau-lac-save-v1`. Danh sách clue/ID và cách ghi trạng thái sẽ do `02` kiểm tra với save parser hiện hành; tài liệu này không tự mở rộng định dạng lưu.

## 6. Nhịp ma và câu hướng dẫn công bằng

Giếng có một lần gặp hướng dẫn không gây chết, kể cả người chơi chưa hiểu. Câu hướng dẫn hiện lúc thực thể được giới thiệu:

> Nhìn thẳng vào nó để chặn bước tiến. Nhìn lâu, nó sẽ tìm đường lùi.

Đây là hướng dẫn thao tác, không phải lời của đứa trẻ. Không dạy quay lưng để ma tự biến mất, không hứa nhìn một lần là an toàn mãi.

Sau checkpoint giếng mới cho săn gây chết. Sân đình có hai tuyến tiếp cận hợp lệ, nhà ao mở nhịp săn nhiều hướng; mức căng tăng bằng bố cục và khoảng nghỉ, không rút các ngưỡng công bằng.

| Trạng thái / tín hiệu đề xuất | Chữ người chơi thấy |
| --- | --- |
| Cảnh báo săn bắt đầu | `[Tiếng chân dừng ngoài khoảng tối]` và `Nó đang tới. Tìm khoảng trống để lùi.` |
| Bị nhìn liên tục, thực thể lùi | `[Tiếng chân lùi xa]` nếu có tiếng tương ứng; không báo giả khi nó chưa lùi |
| Săn kết thúc do cơ chế xác nhận | `Tiếng chân đã xa. Có thể trở lại lối cũ.` |

Âm thanh không là kênh duy nhất: chữ cảnh báo và hình ảnh thực thể giúp người tắt tiếng vẫn hiểu. Chỉ ghi hướng âm trong phụ đề nếu hệ thống thật sự xác định đúng hướng; không dùng phụ đề như radar xuyên tường.

Luật giữ nguyên: bốn điểm mẫu đầu/thân/hai vai; đổi chỗ chỉ khi che kín toàn bộ và ngoài frustum +12°; nhìn thấy bất cứ điểm nào thì ngừng tiến. Bị nhìn, nó đứng tối đa 2 giây rồi lùi bộ tối đa 0.8 m/s theo đường hợp lệ; không có đường thì chờ, không tấn công lúc bị nhìn.

Mỗi lượt săn báo từ khoảng cách ít nhất 5 m, không bắt trong tối thiểu 3 giây sau cảnh báo, chỉ bắt khi cách tối đa 1.1 m và khuất tầm nhìn. Không để lời thoại/cảnh dựng bỏ qua các điều kiện này.

Cửa đóng 0°, hé 18° khi giữ Q, mở 90° bằng E; E hủy Q và mở thẳng 90°. Q bị bỏ qua khi cửa mở; muốn hé lại phải đóng, nhả rồi giữ Q. Mesh/collider/occluder cùng tư thế; người và ma không qua cửa đóng/hé, tia qua khe thật; ma không tự thao tác cửa.

Không có câu khẳng định một căn phòng/cánh cửa là nơi trú tuyệt đối. Đóng cửa chỉ chặn cạnh đường đi đó; không tự kết thúc săn hoặc mở lại lựa chọn ở miếu.

## 7. Miếu, chọn tên, chết và kết thúc

Đây là nội dung dự kiến cho Mốc 3; **chưa được triển khai trước khi Gate 2 được ký lại**. Bài vị có vùng tên đã mất nét bởi nước/thời gian như sự thật tác giả ở mục 2; không còn chữ đủ để đọc ra đáp án, không thêm tương tác phục hồi chữ. Ba tên chỉ hiện trong giao diện chọn sau khi đủ vật chứng; không khắc sẵn đáp án đúng lên mesh.

| Điều kiện | Chữ hiển thị / hành vi yêu cầu |
| --- | --- |
| Chưa đủ ba vật chứng | `Chưa đủ manh mối để gọi đúng tên.` · Chưa có nút chốt tên |
| Đủ vật chứng, không săn | `Đứa đang trốn tên là gì?` · Hiện ba tên đúng như mục 4.3 và lựa chọn `Để sau` |
| Chưa sẵn sàng nhận lựa chọn, áp dụng cả ba tên | `Chưa thể gọi tên lúc này. Hãy lùi ra lối thoáng rồi trở lại.` · Không đánh giá, tiêu thụ hoặc lưu đáp án |
| Chọn sai | `Không phải tên em.` · Đóng lựa chọn và yêu cầu một lượt săn có cảnh báo |
| Tương tác miếu khi lượt săn chưa kết thúc | `Nó còn ở gần. Chưa thể gọi tên lần nữa.` · Không được gửi đáp án khác |
| Chọn đúng | An: `Trần Văn Lâm. Hết lượt rồi.` · Mở cổng thoát, chưa chuyển màn kết |
| Đọc lại bài vị sau chọn đúng | `Tiếng đếm đã dứt. Cổng ra khỏi xóm đã mở.` |
| Bị bắt | `Tiếng đếm vừa dứt ngay sau lưng.` · Hiện `Thử lại` và `Về màn đầu` |
| Retry | `Trở lại dấu mốc vừa qua. Những gì đã tìm thấy vẫn còn.` |
| Đi qua cổng sau chọn đúng | Trẻ: `Lần này... có người tìm em.` · Sau đó hiện kết thúc |
| Màn kết | `MA GIẤU — LẠC` / `An đã ra khỏi xóm. Tiếng đếm không theo sang bên kia cổng.` |

Trước khi đánh giá đúng/sai, hệ thống kiểm tra cùng một điều kiện sẵn sàng nhận lựa chọn cho cả ba tên: hậu quả săn chuẩn phải có thể thực hiện hợp lệ tại vị trí/cấu hình hiện tại. Kiểm tra này không dùng tên vừa bấm hoặc kết quả so đáp án, nên không làm phép thử miễn phí để tìm tên đúng. Cách cụ thể do `02` chốt tại phần gameplay được review riêng, không tự thêm luật AI hay timeout trong tài liệu truyện.

Nếu chưa sẵn sàng, phản hồi giống nhau cho ba tên, không ghi đáp án, không phát câu đúng/sai, không bắt đầu khóa chờ săn. Người chơi vẫn có thể đóng lớp chọn, điều khiển, rút lui và trở lại thử; không thể mắc trạng thái khóa vĩnh viễn vì một lượt săn chưa bắt đầu.

Chỉ sau khi qua kiểm tra sẵn sàng mới nhận lựa chọn. Sai tên tái dùng **cơ chế săn chuẩn tại mục 6**, không có nhánh bắt tức thời hoặc biến ma tới sát người; không rút cự ly/thời gian để ép cảnh diễn ra. `02/03` phải bảo đảm có hệ quả hợp lệ và đường rút lui cho các cấu hình tương tác được hỗ trợ; nếu chưa chứng minh được thì phần chọn tên chưa đủ điều kiện nghiệm thu.

Nút chọn chỉ mở lại khi `02` xác nhận lượt săn đã kết thúc bằng trạng thái hệ thống. Mất tiếng chân, đóng cửa, nhìn thẳng một lần hoặc chỉ đứng ngoài miếu không tự là điều kiện thoát. Nếu chết thì đi qua Retry, không cho thử tên ngay trên màn chết.

Chọn đúng kết thúc lượt tìm tên, không bắt người chơi trả lời thêm hoặc trả vật phẩm chưa từng được giới thiệu. Chỉ sau khi An qua vùng cổng thoát hợp lệ mới chuyển phase kết thúc; nút chọn đúng không tự dịch chuyển An.

Hai câu thoại cuối dùng phụ đề dù không có giọng thu âm. Không dùng thời gian đọc phụ đề để khóa điều khiển nguy hiểm; trạng thái đúng/sai phải có phản hồi chữ khi âm thanh bị tắt.

## 8. Bàn giao triển khai và tiêu chí nghiệm thu

Thứ tự dưới đây là điểm đồng bộ, không phải giấy phép làm vượt Gate:

1. `01` bàn giao bản chữ và bảng suy luận; `00` lưu kết quả review riêng của phần này. Mọi đổi phạm vi/cơ chế phải review lại trước làm.
2. `02` sau khi được mở phần tương ứng chốt ID/kiểu dữ liệu, thứ tự tiến trình, save/Retry, lựa chọn và tín hiệu săn; liệt kê toàn bộ nơi dùng trong `src/ma-giau-lac/**` và `tests/**` trước thay hợp đồng.
3. `01` mới chuyển bản chữ sang dữ liệu thuần `content/**` theo hợp đồng đã chốt; `03` sau đó đặt vật chứng/target/đường đi, không giấu chữ hoặc tạo va chạm mới ngoài kiểm định.
4. `04` nối HUD, đọc giấy, nhật ký và lựa chọn theo trạng thái; `06` nối âm thanh/phụ đề tương ứng. Không giả định các chức năng này đã có sẵn.
5. `07` kiểm không gian/đường ma, `05` chơi hành trình phím chuột thật và nhánh sai/chết/Retry; `08` review độc lập ở đúng Gate, không dùng bản spec này thay chữ ký.

Riêng chống kẹt ở miếu: `02` đặc tả điều kiện sẵn sàng đồng nhất trước so đáp án và các trạng thái nhận/từ chối; `03` cung cấp điểm xuất phát, đường săn/rút lui và cấu hình cửa hỗ trợ; `07` kiểm tính hợp lệ hình học/graph. `05` phải thử các vị trí tương tác và cấu hình cửa được hỗ trợ: chưa sẵn sàng thì cả ba tên cùng bị từ chối, không lộ đúng/sai và còn điều khiển/rút lui/thử lại; đã nhận tên sai thì săn bắt đầu có cảnh báo chuẩn và mở lại lựa chọn sau khi thực sự thoát hoặc Retry. Đây là bằng chứng bắt buộc trước nghiệm thu runtime, không phải kết quả đã có.

Checklist review nội dung:

- [ ] Ba vật chứng duy nhất, thứ tự cố định, mỗi mảnh thêm một mối nối riêng; tên và ID thống nhất toàn văn.
- [ ] Chứng minh Trần Văn Lâm đúng, Trần Văn Lộc/Lê Văn Lâm sai bằng bảng 4.3; không cần đoán ngoài văn bản.
- [ ] Không có vật chứng riêng lẻ chứa đầy đủ họ tên; không nhắc tên thật, nước dâng hoặc nơi cuối trong lời mở đầu.
- [ ] HUD mỗi câu dưới 22 từ; toast/nhắc/thoại ngắn tối đa 1–2 câu, ≤140 ký tự; giấy đầy đủ chỉ ở lớp đọc/nhật ký. Dấu tiếng Việt và cách gọi anh/em/Cò nhất quán.
- [ ] Người tắt tiếng vẫn giải được và nhận cảnh báo; người đọc lại không bị cấp trùng hoặc lộ clue tương lai.
- [ ] Kiến trúc/đạo cụ theo AGENTS mới; các chi tiết cấm tại mục 1 chỉ xuất hiện trong checklist loại trừ.
- [ ] Tutorial không chết, hướng dẫn nhìn đúng cơ chế; sai tên không phá cảnh báo/cự ly/thời gian săn.
- [ ] Miếu kiểm sẵn sàng giống nhau trước đánh giá cả ba tên, từ chối không tiết lộ đáp án/khóa vĩnh viễn; `02/03/05/07` chứng minh không kẹt khi nhận tên sai.
- [ ] Đúng tên chỉ mở cổng; qua cổng mới ending; Retry giữ đúng phần đã kiếm.

Trước báo cáo tích hợp runtime, phải chạy `npm run typecheck`, `npm test`, `node src/ma-giau-lac/ui/check-ui.mjs` và E2E phù hợp, kèm Exit thực. Ảnh gameplay phải được đối chiếu theo phong cách mới; grep/typecheck không chứng minh chất lượng hình ảnh.

Đối với **bản tài liệu này**, typecheck/unit/UI checker chỉ xác nhận nền mã không hỏng. Chưa có E2E truyện, ảnh cảnh mới, âm thanh hoàn chỉnh hoặc số đo thời lượng. Gate 2 vẫn chờ hoàn thiện và tái kiểm theo ledger; không ghi Mốc 3 hay phát hành là hoàn tất.
