# Renderer factory — Làm rõ trước implementation

00 đã đọc toàn bộ phản hồi01-factory-v1-pre: OVERALL PASS, CLI Exit0, cho đúng ba tệp. Hai điểm dưới đây giữ nguyên API/cách làm đã duyệt.

1. GameFrameSize.pixelRatio trả về giá trị đã cap `Math.min(input.devicePixelRatio,1.5)` thực sự được set vào renderer; không trả raw DPR. drawingWidth/drawingHeight lấy từ renderer thật, không suy bằng phép nhân này.
2. Nếu diagnostic readback lỗi sau khi composer đã vẽ canvas, instance vẫn chuyển faulted; không tăng frameSerial hoặc trả thành công. Mọi render/resize sau đó throw cho đến dispose và tạo instance mới. Hình từng lên màn hình không làm lỗi readback thành partial success. Main không bật readback trong flow bình thường.
3. setRenderTarget(null) trước composer bảo đảm snapshot entry/restore về default target cho readback; không mô tả nó là input buffer của composer. tDepth vẫn lấy current readBuffer.depthTexture trước mỗi render đúng source.

Hiện Freeze10 đang chạy UI component QA02: mọi source writer giữ STOP. 02 chỉ được chuẩn bị candidate/tmp sau khi đọc note, chưa compiler/sourcewrite. 00 phải nhận QA05 formalSTOP và guard49/36 rồi mở đúng3path thaw trước apply. Sau ownerchecks vẫn cần actualrenderer/native QA/capture+selfreview, không coi mocks là GPU hoặc VIS PASS.
