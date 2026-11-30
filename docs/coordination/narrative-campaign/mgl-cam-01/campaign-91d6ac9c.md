# MA GIẤU — LẠC: chiến dịch tám màn liên thông

- **Task:** `MGL-CAM-01`, triển khai tài liệu từ dàn ý `v2`; ngày 2026-11-30; tác giả Lead `01`.
- **Trạng thái:** Đặc tả thiết kế sau Claude PRE, chưa phải chiến dịch đã có trong game; chưa ký Gate.
- **Yêu cầu:** Nhiều nhiệm vụ mở tiếp những khu để khám phá, gây tò mò và tăng khó dần; màn đầu dễ tiếp cận.
- **Phạm vi lần viết:** Cấu trúc chiến dịch, hành động, tiết lộ, điều kiện chuyển màn và tiêu chí thiết kế. Không sửa runtime, hợp đồng, save, dữ liệu NAR-02B hoặc spec truyện nền.

## 1. Nguồn duyệt và thứ tự ưu tiên

1. `AGENTS.md`, `docs/ARCHITECTURE.md` và `docs/QUALITY-GATES.md` hiện hành giữ các bất biến kỹ thuật, công bằng, nghệ thuật và quy trình.
2. [Spec truyện nền](2026-11-30-ma-giau-lac-narrative.md), SHA256 `27c6934850631cb7f0e5d93583b54d293ce656deb97565e75cd2c2eaee82a8a6`, giữ sự thật tác giả, ba vật chứng, câu chữ đã duyệt, đáp án và kết thúc cốt lõi.
3. [Biên bản phản biện campaign](../../reviews/ma-giau-lac/narrative-debate-mgl-campaign-01.md): `01 ↔ 09` đúng hai vòng, `READY_FOR_CLAUDE` cho dàn ý `MGL-CAM-01 v2`.
4. [Claude PRE dàn ý](../../coordination/narrative-campaign/mgl-cam-01/01-outline-v2-pre-review.md): CLI Exit `0`, PASS riêng `CAM-01.0` và từng phần `.1`–`.8`; [ledger](../../coordination/TASK-LEDGER.md) đã ghi trước khi giao viết. Dàn ý đầu vào SHA256 `ca8d3e9d974b1fe5e5299477a0469a18d42704e6d12b804e68afb5010532f098`.

Spec này **thay cấu trúc tuyến ngắn và mục tiêu thời lượng 20–30 phút của bản cũ bằng chiến dịch tám màn, mục tiêu thăm dò 40–60 phút**. Thời lượng chưa được đo qua playtest; không cam kết và không dùng chờ đợi, kéo dài thoại hoặc đi lại vô nghĩa để đạt số phút.

Đây không phải thay toàn bộ truyện cũ: Cò là Trần Văn Lâm, em Văn Lộc; người lớn đưa người ra đình giữa đêm nước dâng, tưởng hai anh em đã đi cùng; đứa em vẫn trốn và chờ. Ba giấy, ba lựa chọn tên, cách chọn sai/đúng và câu đáp sau cổng vẫn theo bản nền. Không thêm thủ phạm, vật chứng tên thứ tư, kho đồ, chìa khóa, vật hiến tế hoặc nghi thức mới. Không dựng cái chết hoặc xác trẻ trên màn hình.

Phần thêm là ngõ sau đình, bến ao, cách mở đường và nhịp kể tại bến từ sự thật cũ. Dư âm bến chưa có văn bản/thoại sản xuất: phần câu chữ, cảnh và âm thanh ấy phải được tranh biện/review riêng trước khi làm. Không tự coi PRE dàn ý là PASS cho source, schema hoặc tài sản nghe nhìn.

## 2. CAM-01.0 — Cấu trúc tiến trình chung

### 2.1. Mở nhiệm vụ khác với đi vào địa hình

Tám màn là tám đơn vị nhiệm vụ có hành động và điều kiện hoàn tất riêng, cùng thuộc một xóm liên thông; không phải tám lượt chọn menu hoặc tám lần đi lấy khóa. Nhiệm vụ chính mở tuần tự theo mục 3–10. Thực thể, cửa, lối đi và đường quay lại là không gian thật.

Cửa/lối đã đi được có thể cho khám phá khu sau sớm. Vị trí đứng một mình không mở nhiệm vụ, cấp vật chứng hoặc nâng checkpoint. Người tới sớm vẫn biết nhiệm vụ hiện tại và có đường trở về; không được nhận toàn văn giấy tương lai, tiết lộ bến hoặc lựa chọn tên trước điều kiện tương ứng. Không làm giấy tự hết nhòe, đổi độ rõ chữ hay dựng rào vô hình theo tiến trình.

Hoàn tất tương đương qua đường tắt hợp lệ phải được công nhận. Khi các điều kiện đã đủ ngay tại ranh giới, ghi nhận ngay, không bắt ra ngoài rồi đi vào lại. Không bắt bấm một chốt, giữ Q hoặc hạ cầu nếu mục tiêu đi đường đã đạt bằng tuyến hợp lệ khác. Thiết kế kỹ thuật của việc phân biệt nhiệm vụ đang mở với khu đang đứng thuộc `02`, cần PRE riêng trước khi nơi tiêu thụ triển khai.

### 2.2. Ba vật chứng và ranh giới tiết lộ

| Màn có nhiệm vụ đọc | ID giữ nguyên | Thông tin riêng |
| --- | --- | --- |
| 2 — Giếng | `clue-well-youngest` | Cò là em út, vẫn đợi người tìm. |
| 3 — Sân đình | `clue-yard-household` | Cò thuộc nhà họ Trần bên ao; nhà họ Lê đã đủ người. |
| 5 — Nhà bên ao | `clue-pond-brothers` | Văn Lộc là anh, Văn Lâm là em; lời dặn trong đêm nước lên. |

Toàn văn giấy, journal và ba tên dùng nguyên bản nền mục 4–7 và `content/narrative.ts` của NAR-02B; tài liệu này không viết một biến thể mới. Không tự điền tên trên HUD hoặc chọn tên hộ người chơi khi đủ giấy. Họa đồ vẫn tùy chọn, chỉ dẫn tới giếng, không thành vật chứng ghép tên thứ tư hoặc điều kiện bắt buộc để qua cổng.

### 2.3. Checkpoint, Retry và dữ liệu

Các vị trí/mốc lưu dưới đây là **đề xuất thiết kế**, chưa phải ID, trường dữ liệu hoặc mã migration đã được chốt:

| Nhịp | Ý nghĩa phần đã kiếm/đã hoàn tất cần giữ |
| --- | --- |
| 1 | Đã qua cổng bằng một đường hợp lệ; họa đồ chỉ giữ nếu thực sự đã xem. |
| 2 | Giấy giếng đã nhận; cơ hội tutorial và ranh giới sang màn 3 phải được phân biệt với riêng `CPwell`. |
| 3 | Giấy đình đã nhận, hết lượt săn đang hoạt động và đã mở nhiệm vụ ngõ sau đình. |
| 4 | Đã tìm được đường tới hiên nhà ao; đường tắt chỉ giữ nếu thực sự đã mở. |
| 5 | Đủ ba giấy, hết lượt săn đang hoạt động và đã mở nhiệm vụ bến ao. |
| 6 | Đã sang bờ miếu bằng một tuyến hợp lệ; không yêu cầu nghe/xác nhận phát hiện bến. |
| 7 | Đã gọi đúng tên, cổng thoát được mở; Continue/Retry không bắt giải tên lại. |
| 8 | Đã vượt cổng thoát sau khi giải đúng; đây là trạng thái hoàn tất, không phải nhiệm vụ mới sau ending. |

Không nhồi tám nhịp vào ba `LandmarkId` hoặc coi `CheckpointId` hiện tại đã hỗ trợ chiến dịch. `02` phải PRE riêng schema, tương thích save cũ, Retry, vị trí spawn và điều kiện khôi phục; hợp đồng gốc đi trước nơi tiêu thụ. Khóa `ma-giau-lac-save-v1` giữ nguyên; tài liệu này không tự đổi discriminator/version, nhận save ngoại lai hoặc quyết định thuật toán migration.

Retry giữ đúng giấy và phần đã kiếm, không cấp chữ tương lai, không kéo theo săn chết chỉ vì có `CPwell`. Spawn/checkpoint phải có lối đi và rút hợp lệ; checkpoint không biến một căn phòng thành chỗ trú tuyệt đối. Trạng thái chưa hoàn tất phải tiếp tục được, không ghi nhầm nhịp tương lai khi chỉ đi lạc sang khu đó.

### 2.4. Trục tăng khó và bất biến

Hai màn đầu không gây chết. Màn 3 giới thiệu săn ở bố cục đơn giản; màn 4 tăng tìm đường/che khuất; màn 5 nối quan hệ tên trong nhà hai gian; màn 6 tăng lập tuyến và chuẩn bị đường rút; màn 7 đạt đỉnh suy luận; màn 8 giải tỏa. Không bắt mỗi màn nguy hiểm hơn màn trước bằng cách tăng tốc ma hoặc thêm săn sau khi đã gọi đúng tên.

Giữ bốn điểm mẫu, đổi chỗ chỉ khi tất cả bị che và ngoài frustum +12°; bị nhìn thì dừng tối đa 2 giây rồi lùi bộ không quá 0.8 m/s theo đường hợp lệ. Cảnh báo từ ít nhất 5 m, tối thiểu 3 giây trước bắt, chỉ bắt ở tối đa 1.1 m khi khuất nhìn. Không tấn công lúc đang bị nhìn. Lời thoại, tutorial và hồi ức không được cho phép bỏ qua các điều kiện này.

Cửa vẫn đóng 0°, hé 18° khi giữ Q, mở 90° bằng E; E hủy Q, Q bị bỏ qua khi mở. Mesh/collider/occluder đồng bộ, ma không tự mở cửa. Giữ lối đi thông thủy tối thiểu 0.90 m và các thông số người chơi/tầm với của kiến trúc. Cầu gập là phần geometry/va chạm mới cần PRE và kiểm toán riêng, không tự coi tương đương một cánh cửa đã được chứng nhận.

Đường đi, chữ và cảnh báo phải hiểu được khi tắt tiếng. Không bắt đọc chữ texture nhỏ trong tối hoặc nghe một âm rất nhỏ. Giữ kiến trúc cột bê tông mốc nứt, đế đá loe, mái dốc xà lộ; toon/viền mực toàn cảnh, mảng sáng tối phẳng, đèn pin chủ đạo, sepia → đen. Runtime phải offline dưới `file://`, bảo toàn save và dispose; bản chữ không chứng minh các mục đó đã đạt.

## 3. CAM-01.1 — Cổng tre: bước vào xóm

- **Mục tiêu:** Hiểu cách điều khiển cơ bản và tự tìm lối qua cổng vào xóm.
- **Thao tác/khám phá:** Nhịp đầu ở xe chỉ giới thiệu đi/nhìn; tới đoạn tối mới gợi bật đèn; khi đối diện họa đồ/cổng mới gợi E. Không dồn cả bốn hướng dẫn lên một khung đầu tiên. Người đã biết có thể đi nhanh; không kiểm tra đủ phím mới cho tiến.
- **Tiết lộ và câu hỏi tiếp:** Họa đồ chỉ đường tới giếng; tiếng đếm gây tò mò về người còn trong xóm. Chưa tên thật, nước dâng, miếu hoặc đáp án.
- **Kết thúc → mở tiếp:** Qua cổng thật bằng tuyến hợp lệ thì mở nhiệm vụ giếng. Không bắt đọc họa đồ hoặc bật F nếu đã tìm được lối.
- **Tới sớm/đường tắt/Retry:** Nhận tuyến đi hợp lệ tương đương; còn quay lại xe. Chỉ lưu đã xem họa đồ nếu thật sự tương tác, không coi nó là một trong ba giấy.
- **Độ khó và nghiệm thu:** Không săn gây chết; từng thời điểm chỉ một hướng dẫn phù hợp vị trí. QA phải thử người mới, người bỏ qua họa đồ và người đi nhanh: đều có thể vào màn 2, không nhảy tới giấy sau.

## 4. CAM-01.2 — Giếng: người đang trốn

- **Mục tiêu:** Tìm giấy giếng và có cơ hội hiểu phản ứng của thực thể khi bị nhìn.
- **Thao tác/khám phá:** Soi dưới gờ giếng, đọc giấy thứ nhất. Không buộc góc camera hẹp để nhận vật chứng. Mảnh giấy và phụ đề đầu giếng giữ nguyên bản nền; tutorial không là lời giảng về tai nạn.
- **Vị trí/cơ hội tutorial:** Khu cung cấp hướng dẫn nằm trên đoạn tiếp cận vòng ngoài giếng từ đầu ngõ, trước điểm đọc giấy. Lối từ vòng giếng sang sân đình phải còn một cơ hội cung cấp cùng hướng dẫn trước ranh giới màn 3 cho người đi nhanh hoặc tiếp cận từ hướng khác. Đây là vị trí thiết kế theo tuyến, chưa phải tọa độ/trigger source đã duyệt; `02/03/07` phải chốt và đo ở phần PRE dựng cảnh.
- **Cách cung cấp:** Tại cơ hội trên, chữ hướng dẫn đã có trong `NARRATIVE_COPY.tutorial.lookInstruction` được cung cấp khi người chơi còn điều khiển được; có tình huống hình ảnh để nhận biết thực thể dừng/lùi khi quan sát. Bố trí actor/đường tiếp cận hợp lệ từ cảnh, không teleport vào trước camera hoặc bắt khóa camera. Không yêu cầu người chơi nhìn đúng, giữ đủ giây, nghe hết hoặc bấm xác nhận mới được đi tiếp.
- **An toàn:** Toàn giai đoạn màn 2 nonlethal, kể cả đọc giấy trước, làm sai tutorial, đi nhanh hoặc đi sang địa hình sân đình quá sớm. `CPwell` lưu giấy không tự bật sát thương. Chỉ việc đứng ở sân đình cũng không đủ bật săn.
- **Tiết lộ và câu hỏi tiếp:** Cò là em út và vẫn chờ người tìm; chưa họ/tên thật, nhà ao hoặc nguyên nhân nước lên. Câu hỏi tiếp là vì sao cuộc chơi còn kéo dài.
- **Kết thúc → mở tiếp:** Đã nhận giấy giếng, đã được cung cấp cơ hội hướng dẫn bằng chữ/hình, rồi tới ranh giới sân đình thì hoàn tất màn 2 và mở nhiệm vụ màn 3. Không có điều kiện nghe/chờ/làm đúng. Nếu đã ở ranh giới khi các điều kiện vừa đủ, ghi nhận tại đó.
- **Tới sớm/đường tắt/Retry:** Tới sớm vẫn nonlethal, không nhận giấy đình và còn quay giếng được. Retry với giấy đã kiếm nhưng tutorial/chuyển màn chưa xong phải giữ nguyên khả năng hoàn thành an toàn; không bỏ qua hướng dẫn chỉ vì đã có giấy.
- **Độ khó và nghiệm thu:** Không gây chết ở mọi biến thể trên. QA phải thử đọc giấy trước tutorial, đi nhanh qua cơ hội đầu, vòng lại từ sân đình, tắt tiếng và Retry giữa tutorial; tất cả còn điều khiển/đường lui, không bị khóa chờ hoặc bật săn từ `CPwell` đơn lẻ.

## 5. CAM-01.3 — Sân đình: một nhà còn thiếu người

- **Mục tiêu:** Tìm tờ tìm trẻ dưới hiên và học cách đọc cảnh báo săn trong một bố cục dễ hiểu.
- **Thao tác/khám phá:** Khu nhỏ có hai vòng đường nối lại. Lượt săn đầu chỉ dùng một hướng tiếp cận dễ đọc, có vùng quan sát và lối lùi thật; không đột ngột vây từ nhiều góc. Việc phải chờ một lượt săn diễn ra không phải điều kiện thu giấy hoặc hoàn tất màn; chỉ không chuyển checkpoint khi còn săn đang hoạt động.
- **Điều kiện nguy hiểm:** Chỉ sau khi hoàn tất màn 2, được cung cấp cơ hội tutorial và bước vào nhiệm vụ màn 3 mới đủ điều kiện mở săn gây chết. Người chỉ có giấy giếng, chỉ có `CPwell` hoặc chỉ đứng trong địa hình đình sớm chưa đủ điều kiện.
- **Cue lượt săn đầu:** Cảnh cho phép nhìn và nhận biết thực thể trên hướng tiếp cận, không dùng âm thanh làm kênh duy nhất. Bắt đầu cảnh báo phải đồng thời có chữ/hình trạng thái cảnh báo; dùng các câu đã duyệt qua `NARRATIVE_COPY.hunt.warningSubtitle` và `warningHint`, không tự thêm lời mới. Không biến phụ đề thành radar xuyên tường hoặc ép quay camera. Cue hình và actor thật phải được kiểm từ tầm mắt người chơi tại các vị trí hỗ trợ.
- **Ngưỡng bắt buộc:** Cảnh báo bắt đầu khi thực thể cách ít nhất 5 m; bảo đảm ít nhất 3 giây cảnh báo trước khi có thể bắt. Chỉ bắt ở tối đa 1.1 m và đang khuất nhìn. Cue không được hiện muộn hơn thời điểm luật săn bắt đầu tính, hoặc chỉ phát tiếng mà thiếu chữ khi tắt tiếng.
- **Tiết lộ và câu hỏi tiếp:** Giấy thứ hai cho nhà họ Trần bên ao, loại họ Lê bằng đúng câu chữ nền. Chưa đưa Văn Lâm/Văn Lộc hoặc lời giải tên lên HUD.
- **Kết thúc → mở tiếp:** Giấy đình đã nhận, không còn lượt săn đang hoạt động và qua cửa/lối sau đình thật thì mở nhiệm vụ ngõ sau đình. Cửa mở bằng E bình thường, không mở phép thuật do đọc giấy.
- **Tới sớm/đường tắt/Retry:** Qua cửa sớm được khám phá nhưng chưa nhảy tiến trình, giấy ao hoặc checkpoint. Có đường về đình/giếng; tuyến hợp lệ tới cùng ranh giới được ghi tương đương. Retry giữ giấy đã kiếm, không tự cho rằng cứ đóng cửa hoặc mất tiếng chân là đã thoát săn.
- **Độ khó và nghiệm thu:** Đầu tiên học cảnh báo và một hướng tiếp cận; không tăng khó bằng giảm 5 m/3 giây. QA kiểm đo cue từ các vị trí hỗ trợ, tắt tiếng, quay nhìn thực thể, rút qua cả hai vòng và trở lại; không bắt bất ngờ hoặc xuyên cửa.

## 6. CAM-01.4 — Ngõ sau đình: đọc những lối bị che khuất

- **Mục tiêu:** Tìm tuyến tới hiên nhà ao qua hai sân/nhà bỏ hoang khi đường thẳng bị tường sập chặn thật.
- **Thao tác/khám phá:** Đối chiếu họa đồ nếu đã xem, hướng bờ ao và các khoảng mở; dùng Q-peek khi cần để chọn lối ngắn bị che hoặc lối vòng dễ quan sát. Họa đồ vẫn không là yêu cầu bắt buộc. Không có lượt lấy khóa hoặc giấy tên mới.
- **Tiết lộ và câu hỏi tiếp:** Dấu nước cao trên các cột gợi biến cố; chưa kể hết sự thật bằng chữ ở khu này. Nhà ao trở thành điểm đến có nghĩa sau thông tin nhà họ Trần.
- **Kết thúc → mở tiếp:** Sau màn 3, tới hiên nhà ao bằng bất kỳ tuyến hợp lệ nào thì hoàn tất màn 4 và mở nhiệm vụ nhà ao. Đường tắt mở từ phía tới chỉ giúp quay đình thuận tiện, không phải checkbox bắt buộc.
- **Tới sớm/đường tắt/Retry:** Tới hiên trước tiến trình được khám phá và quay lại nhưng không đọc giấy ao sớm. Người tìm ra tuyến hợp lệ không phải quay lại giữ Q, bấm chốt hoặc đi vòng lại. Checkpoint hiên là đề xuất, phải có đường rút đã được kiểm.
- **Độ khó và nghiệm thu:** Tăng lựa chọn hướng và đọc che khuất, giữ nguyên ma/cửa. `07` kiểm tường sập, khoảng thông thủy, đường vòng/shortcut và collider; `05` thử nhiều tuyến, cả bỏ qua họa đồ, không kẹt và không nhận trước phần tên ở nhà ao.

## 7. CAM-01.5 — Nhà bên ao: lời dặn người anh

- **Mục tiêu:** Tới gian trong, đọc giấy hai anh em và tự nối đủ dữ kiện tên.
- **Thao tác/khám phá:** Đi qua gian ngoài có bàn thờ rồi tới phản trong gian trong. Dùng cửa thật và góc nhìn để quan sát trước khi vào, có đường lui ở bố cục hai gian. Giấy thứ ba/lời dặn không đổi; không thêm họ tên trên cửa hoặc bàn thờ.
- **An toàn đọc bắt buộc:** Chữ đầy đủ nằm ở lớp đọc chủ động/nhật ký. Nếu lớp đọc giữ input hoặc khóa điều khiển FPS, nguy hiểm gameplay liên quan phải được tạm dừng đồng bộ: ma không tiếp tục áp sát/bắt, thời gian cảnh báo không âm thầm trôi trong khi người chơi không thể phản ứng. Khi đóng lớp đọc, trả điều khiển trước khi tiếp tục nguy hiểm từ trạng thái đã dừng. Không dùng việc người chơi đang đọc làm lý do bỏ điều kiện nhìn/cự ly/cảnh báo; không tự thêm săn hoặc làm ma nhảy tới sau lưng.
- **Giới hạn của an toàn đọc:** Đây là yêu cầu kết quả thiết kế, chưa chọn trường state, API hay cách pause. `02/04/06` phải PRE phần tích hợp riêng. Không coi vị trí đặt giấy hoặc toàn căn nhà là nơi trú tuyệt đối, và không dựa vào giả định vừa hết săn nên chắc chắn an toàn để bỏ kiểm tra UI khóa input.
- **Tiết lộ và câu hỏi tiếp:** Đủ ba quan hệ để tự suy ra tên; UI không chọn hộ. Giấy/dấu nước xác nhận đêm nước lên. Câu hỏi tiếp là người lớn đã tưởng hai anh em đi đâu trong lúc Cò vẫn trốn và chờ, không mở một tuyến săn thủ phạm mới.
- **Kết thúc → mở tiếp:** Đã nhận giấy ao, không còn lượt săn đang hoạt động và ra cửa hậu tới bến thì mở nhiệm vụ bến ao. Cửa hậu mở bằng E bình thường, không bị khóa vì chưa đọc giấy.
- **Tới sớm/đường tắt/Retry:** Tới bến sớm không kích dư âm tiết lộ hoặc checkpoint tương lai, có đường quay nhà. Nếu đã ở ranh giới khi điều kiện đủ, ghi ngay. Retry giữ đúng ba giấy đã kiếm, không tự gọi tên hoặc cho rằng đã có dữ liệu nghĩa là đã hoàn tất miếu.
- **Độ khó và nghiệm thu:** Tăng quan sát phòng và nối quan hệ, không tăng tốc ma. QA mở/đóng đọc khi gần nguy hiểm hoặc sát thời điểm cảnh báo; khi input bị giữ không có ma/thời gian nguy hiểm chạy ngầm, đóng đọc phục hồi điều khiển đúng. Tắt tiếng vẫn đọc đủ; không bị cấp hoặc mất giấy do mở lại, pause hoặc Retry.

## 8. CAM-01.6 — Bến ao: căn nhà bị bỏ lại sau lưng

- **Mục tiêu:** Đọc địa hình và mở tuyến sang miếu, đồng thời hiểu ý nghĩa của lần bỏ sót đứa trẻ.
- **Thao tác/khám phá:** Miếu nhìn thấy ở bờ bên kia, tuyến thẳng hỏng. Quan sát bờ cao, phần cầu đứng và đường rút; hạ một nhịp cầu gỗ gập bằng chốt sẵn tại bến. Không tìm phụ tùng, nhặt khóa, QTE hoặc nhảy vực. Có hai hướng rút hợp lệ trước thao tác; cầu/lối lui không đóng sau lưng.
- **Phát hiện riêng:** Góc nhìn ngược liên hệ nhà ao với hướng đình, cho thấy gian trong khuất phía sau. Một dư âm/hồi ức vô danh ngắn, có chữ khi tắt tiếng, chỉ xác nhận sự thật cũ: người lớn lo đưa người ra đình và tưởng hai anh em đã đi cùng. Không khẳng định thêm thuyền sơ tán, thủ phạm hoặc ý đồ ác của người anh. Việc hạ cầu tạo cơ hội nhìn lại căn nhà rồi mở đường sang miếu.
- **Ý nghĩa cảm xúc:** Người chơi hiểu một lần bỏ sót giữa cảnh chạy nước; Cò vẫn chờ trong vai đứa trốn. Đến miếu gọi tên là tìm thấy đứa trẻ, không chỉ nhập mật mã sau ba giấy. Không viết lời thoại/chữ sản xuất mới tại đây, không thêm giấy tên, tên đầy đủ, clue ID hoặc một cuộc giải đáp khác sau miếu.
- **Cung cấp trên tuyến, không gate tiếp nhận:** Phát hiện được cung cấp ở tuyến chơi màn 6, không giấu trong nhánh phụ cần dò trúng mới có truyện. Nội dung có thể xem lại. Người chơi không phải nghe hết, chờ, xác nhận đã đọc hoặc nhìn đúng góc/camera để hoàn tất màn. Không khóa camera nhằm chứng minh đã xem.
- **Nếu đi tắt hợp lệ:** Vẫn mở nhiệm vụ miếu và ghi tiến trình tương đương khi đủ điều kiện; phần phát hiện có bản xem lại được cung cấp mà không bắt quay về điểm dựng cảnh, hạ cầu thừa hoặc chấp nhận một điều kiện nghe/xem mới. Tới bến sớm trước màn 5 không được kích phần tiết lộ này.
- **Kết thúc → mở tiếp:** Sau màn 5, đi được tới bờ miếu bằng một tuyến hợp lệ thì hoàn tất màn 6 và mở nhiệm vụ miếu. Khả năng hoàn tất không phụ thuộc cờ đã nghe, đã xác nhận hoặc đã xoay camera xem hồi ức.
- **Retry và độ khó:** Checkpoint đề xuất ở đầu bờ miếu giữ phần đường đã kiếm theo hợp đồng được review sau. Độ khó ở lập tuyến và chuẩn bị rút lui; không thêm thời hạn hạ cầu, ép chờ một lượt săn hoặc giảm ngưỡng cảnh báo.
- **Nghiệm thu/phụ thuộc:** `03/07` phải kiểm khả thi hình học của góc nhà → đình/gian trong và cầu/đường ma, không dùng lời mô tả thay số đo/ảnh. `01/06` review riêng chữ/thoại/cue; `04` có cách xem lại không biến nó thành vật chứng tên. `05` thử tắt tiếng, không dừng bước, không nhìn lại, bỏ qua bản xem lại và đi tắt hợp lệ: đều sang miếu, không kẹt hoặc mất khả năng giải tên.

## 9. CAM-01.7 — Miếu: gọi tên đứa đang trốn

- **Mục tiêu:** Tự nối ba vật chứng và gọi tên, kết thúc cuộc trốn tìm.
- **Thao tác/khám phá:** Đọc lại đúng giấy đã kiếm và chọn trong ba tên cũ. Không có đáp án thứ tư, vật phẩm mới hoặc chữ đáp án trên mesh bài vị. Toàn bộ chữ/lựa chọn đã duyệt theo bản nền và NAR-02B.
- **Readiness và chọn sai:** Trước so tên, kiểm cùng một điều kiện sẵn sàng cho cả ba lựa chọn: hệ quả săn chuẩn có thể thực hiện hợp lệ. Chưa sẵn thì không tiêu thụ/lưu/đánh giá tên, không lộ đúng sai và còn đóng bảng/điều khiển/rút lui/thử lại. Sai chỉ được nhận khi có hệ quả hợp lệ; dùng săn chuẩn, không bắt tức thời hoặc đưa ma tới sát người.
- **Mở lại lựa chọn:** Chỉ khi hệ thống xác nhận đã thoát lượt săn, hoặc sau Retry. Đóng cửa, mất tiếng chân hoặc nhìn thẳng một lần không tự là điều kiện thoát; không cho thử tiếp trên màn chết.
- **Tiết lộ và kết thúc → mở tiếp:** Gọi đúng Trần Văn Lâm làm tiếng đếm dứt, mở cổng thoát thật và nhiệm vụ lối ra. Chưa ending, không dịch chuyển An. Giữ trạng thái đã giải đúng qua Continue/Retry, không bắt làm lại tên hoặc giao thêm nhiệm vụ trả vật phẩm.
- **Tới sớm/đường tắt/Retry:** Khám phá địa hình miếu sớm không mở ba tên/chốt tên khi thiếu giấy/tiến trình. Có đường rút qua sân và cầu; phần chống kẹt/readiness, checkpoint resolved và các cấu hình cửa phải được `02/03/07/05` chứng minh ở PRE/kiểm thử riêng.
- **Độ khó và nghiệm thu:** Đỉnh suy luận và đọc tình huống, giữ 5 m/3 giây/1.1 m cùng luật nhìn. QA thử mọi tên ở trạng thái chưa sẵn: cùng bị từ chối, không khóa vĩnh viễn; nhận tên sai thì săn hợp lệ và có thể thoát/Retry; đúng thì mở đường, không tự ending hoặc thu hồi kết quả đúng khi tải lại.

## 10. CAM-01.8 — Lối ra: đi nốt con đường đã mở

- **Mục tiêu:** Tự định hướng qua phần đường cuối và bước qua cổng thoát.
- **Thao tác/khám phá:** Dùng mốc đã học để tới cổng đã mở; đây là đoạn chơi giải tỏa sau đỉnh miếu, không phải câu đố tên/khóa mới. Không ép tìm vật phẩm, trả lời thêm hoặc đi vòng để kéo dài.
- **Tiết lộ:** Câu đáp cuối và màn kết giữ nguyên bản nền, chỉ sau khi thật sự qua cổng. Ma không săn trả đũa sau khi cuộc chơi đã kết thúc bằng tên đúng.
- **Điều kiện hoàn tất:** Đã giải đúng và vượt trigger cổng thật thì mới ending. Chỉ bấm tên đúng hoặc chỉ đi vào địa hình cổng sớm không đủ.
- **Đường lui/Retry:** Chưa qua cổng vẫn quay lại được; Continue/Retry dùng checkpoint đã giải ở màn 7, không mất tên đúng hoặc kích lại săn. Phần đã hoàn tất ở màn 8 không mở nhiệm vụ mới sau kết thúc.
- **Độ khó và nghiệm thu:** Hạ căng thẳng, kiểm khả năng nhớ mốc thay vì thêm nguy hiểm. QA thử gọi đúng nhưng chưa đi, đi tới cổng trước khi giải, quay lại rồi Continue và cuối cùng vượt trigger: ending xảy ra đúng một lần ở điều kiện hợp lệ; không săn trả đũa, tự dịch chuyển hoặc khóa mới.

## 11. Nghiệm thu thiết kế và bàn giao từng phần

### 11.1. Ma trận bắt buộc trước khi coi chiến dịch runtime hoàn tất

| Nhóm | Bằng chứng cần có ở phần triển khai tương ứng |
| --- | --- |
| Tiến trình | Tám mục tiêu có hành động/điều kiện riêng; chuyển màn khi đủ điều kiện ngay tại boundary; đứng ở khu sau không tự nhảy nhiệm vụ. |
| Mở đầu | Hướng dẫn lần lượt; bỏ họa đồ/F vẫn tiến được; mọi biến thể màn 2 nonlethal; riêng `CPwell` không bật săn. |
| Cảnh báo | Lượt săn đầu có cue hình/chữ khi tắt tiếng; số đo tối thiểu 5 m/3 giây, bắt chỉ tối đa 1.1 m khi khuất. |
| Vật chứng | Ba ID và nguyên văn đã duyệt; sai thứ tự/đến sớm không nhận/lộ chữ/checkpoint; đọc lại/Retry không trùng hoặc cấp trước. |
| Đọc và điều khiển | Lớp đọc khóa input thì nguy hiểm được dừng đồng bộ; đóng trả input trước tiếp tục; không chết do thời gian/ma chạy ngầm. |
| Tìm đường | Đường chính/đường tắt thật, lối rút hợp lệ, không rào ảo; không buộc thao tác Q/chốt/cầu thừa khi đã có tuyến hợp lệ. |
| Bến | Cung cấp phát hiện trên tuyến và xem lại; tắt tiếng/không chờ/không xác nhận/không nhìn đúng góc/đi tắt vẫn sang miếu; không thêm clue tên. |
| Miếu/kết | Readiness đồng nhất, sai có săn/thoát/Retry hợp lệ; đúng giữ resolved và mở cổng; chỉ qua trigger sau resolved mới ending, không săn trả đũa. |
| Save/Retry | PRE riêng schema/migration, bảo toàn phần đã kiếm và đúng trạng thái tutorial/resolved; không nhận save ngoại lai; kiểm save thật qua reload. |
| Hình ảnh/âm thanh | Gameplay mới đúng art, collider/occluder/đường ma được kiểm; âm thanh offline và phụ đề đúng sự kiện; không gửi ảnh cho Claude. |

Mục tiêu 40–60 phút phải đo bằng playtest sau khi có nhiệm vụ thật, gồm khả năng tiếp cận của người mới và mức tăng khó; trước đó chỉ là giả thuyết. Một lượt chơi hoặc test data không chứng minh cả chiến dịch/ảnh/audio đã đạt.

### 11.2. Thứ tự phụ thuộc và người sở hữu

| Thứ tự | Chủ sở hữu | Phần việc và điểm chặn |
| --- | --- | --- |
| 1 | `00` | Ghi bằng chứng PRE/ledger, chia phần nhỏ và giao lease; giữ source freeze khi QA/đóng gói. Không dùng spec này làm lệnh ghi mọi module. |
| 2 | `02`, `00` | PRE riêng hợp đồng chiến dịch, phân biệt mission/địa hình, checkpoint/save/migration/Retry và eligibility săn; `00` cập nhật kiến trúc. Grep hết consumers trước đổi shared contract, hợp đồng trước nơi tiêu thụ. |
| 3 | `01` | Sau API chốt mới đề xuất dữ liệu campaign. Bảo toàn ba giấy; nếu soạn chữ/thoại bến hoặc đổi truyện/manh mối thì đi đúng quy trình `01 ↔ 09` và Claude trước sản xuất, không tự bịa literal trong đợt này. |
| 4 | `03`, `07` | PRE từng phần tuyến/cửa/đường tắt/cầu/anchor/tutorial/cue; dựng và đo hình học, đường ma, tầm nhìn và góc bến. Kiểm gameplay thật theo từng phần, không dùng grep thay ảnh hoặc số đo. |
| 5 | `02`, `04`, `06` | Sau hợp đồng và từng dependency ổn định mới PRE/nối main, AI, nhiệm vụ, reader/journal, pause an toàn, phụ đề/cue và replay bến. Module giao tiếp qua contracts/main đúng kiến trúc; không hai writer cùng sửa một tệp. |
| 6 | `05`, `06`, `07` | Source ổn định/freeze, chạy hành trình thật cả early/shortcut/muted/đọc/nhánh sai/chết/Retry/Continue; âm thanh offline, đường đi/ma và các cấu hình cửa. |
| 7 | `08`, `00` | Review độc lập theo Gate hiện hành, chặn P0/P1; không coi PASS dàn ý, spec hoặc một phần visual là chữ ký cả chiến dịch/phát hành. |

Các phần độc lập chỉ được chạy song song sau khi `00` xác định không chồng lease và hợp đồng dùng chung đã ổn định. Mỗi thay đổi consumer phải kiểm toàn project và kiểm cơ bản mà người chơi thấy khi mở game; không chỉ báo xanh test của module riêng.

## 12. Ranh giới hoàn tất của tài liệu này

- Đã đặc tả tám màn theo đúng outline v2 và các điểm Claude yêu cầu làm rõ: mission/địa hình, cơ hội tutorial, cue săn đầu, an toàn đọc nhà ao, bến không gate nghe/chờ/xác nhận/camera.
- Chưa tạo contract/save/schema/migration, geometry/cầu/actor, UI/reader/copy mới, audio hoặc logic chiến dịch. Baseline truyện và NAR-02A/B không bị tài liệu này ghi đè.
- Chưa có lệnh kiểm thử runtime, E2E campaign, số đo thời lượng, ảnh nghiệm thu mới hoặc ký Gate nào cho chiến dịch tám màn. Các bài kiểm trong mục 3–11 là yêu cầu tương lai, không phải kết quả đã chạy.
- Mọi phần đổi ngoài outline được duyệt phải dừng phần đổi để PRE lại; mọi source/assets tiếp theo đều cần review đúng phạm vi và quyền ghi riêng trước triển khai.
