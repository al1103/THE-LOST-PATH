Đã đọc kỹ đề xuất, main hiện hành, và source EffectComposer/RenderPass/ShaderPass/WebGLTextures được dán. Dưới đây là review độc lập, không dùng tool/sửa file.

## Đối chiếu kỹ thuật đã xác minh đúng (không phải lỗi)

- **Swap-buffer timing cho `tDepth`**: `RenderPass.needsSwap=false` nên nó ghi vào `readBuffer` param (không phải `writeBuffer`); `ShaderPass` có `needsSwap=true` mặc định dù `renderToScreen=true`, nên `composer.swapBuffers()` vẫn chạy mỗi frame. Vì vậy `composer.readBuffer` tại thời điểm *trước* `composer.render()` chính xác là buffer RenderPass sắp ghi vào frame này — đọc `tDepth = composer.readBuffer.depthTexture` ngay trước `composer.render()` là đúng, và yêu cầu "không cache across swap" (§5.4, test §9.A.6) là cần thiết thật, không phải thận trọng thừa.
- **Dispose ownership**: `EffectComposer.dispose()` chỉ dispose `renderTarget1`, `renderTarget2`, `copyPass` — không dispose `passes[]`. Yêu cầu factory tự dispose `inkSepiaPass` (ShaderPass) riêng (§7) là chính xác và cần thiết. `RenderPass` không có tài nguyên sở hữu riêng (không có `dispose()`), nên việc đề xuất không đề cập dispose nó là đúng, không phải thiếu sót.
- **`setRenderTarget(null)` trước `composer.render()`**: Vô hại nhưng về mặt kỹ thuật không có tác dụng chức năng — `EffectComposer.render()` tự capture `currentRenderTarget` ở đầu và restore ở cuối, còn từng pass luôn tự set target riêng của nó. Giải thích "để entry target là defaultcanvas" (§5.4) hơi sai lý do (không phải composer dùng entry target làm input), nhưng hành vi cuối cùng khớp baseline nên không phải lỗi chức năng — chỉ là lý giải không hoàn toàn chuẩn, nên sửa câu chữ khi viết code comment/doc thực tế, không chặn triển khai.
- **Camera routing**: Vì `RenderPass.camera` chỉ là property được đọc trực tiếp mỗi `render()`, yêu cầu "mỗi frame gán lại `beautyRenderPass.camera = camera`" (§5.1) là bắt buộc nếu caller có thể đổi camera instance giữa các lần gọi — đề xuất xử lý đúng.

## Khoảng trống/ambiguity thật cần làm rõ trước khi code (không đến mức BLOCKED nhưng nên chốt)

1. **`GameFrameSize.pixelRatio` chưa định nghĩa rõ giá trị trả về.** §4 tính biến `PixelRatio = min(inputDPR, 1.5)` dùng để set renderer, nhưng câu "GameFrameSize dùng dimensions thực" chỉ nói rõ `drawingWidth/Height`, không nói rõ field `pixelRatio` trả về là **giá trị capped** hay **raw input DPR**. Suy luận hợp lý là capped value, nhưng vì đây là contract public có test assertion, nên ghi rõ một câu trước khi implement để tránh hai người hiểu khác nhau.
2. **Readback failure poisons toàn bộ pipeline kể cả khi ảnh đã lên màn hình thành công.** Theo §5/§6, nếu `readPixels`/binding-check throw sau khi `composer.render()` đã chạy xong và đã hiển thị đúng lên canvas, toàn instance bị đánh `faulted` và mọi `render()`/`resize()` sau đó throw — tức một lỗi chỉ ở bước *chẩn đoán readback* (vd. do component test cố tình gây context lỗi) sẽ làm hỏng cả luồng render chính, bắt buộc dispose+tạo lại pipeline. Đây là lựa chọn thiết kế nhất quán với triết lý "không partial success" được nêu nhiều lần, chấp nhận được, nhưng nên ghi rõ thành một dòng tiêu chí tường minh (không phải suy luận ngầm) để người triển khai và QA ở bước B không ngạc nhiên khi thấy "khung hình đã hiển thị đúng" nhưng pipeline vẫn bị coi là hỏng.

Cả hai điểm trên là thiếu rõ ràng về *đặc tả*, không phải lỗi resource/state/API, và có thể chốt bằng một câu bổ sung mà không đổi phạm vi ba tệp.

## Không phát hiện

- Không có lỗi sở hữu render-target/depth-texture mới so với baseline (cả object ownership cho `beautyTarget`, `beautyDepth` ×2, `normalTarget`, `normalMaterial`, timer đều được map đúng theo nguồn đã dán).
- Không có lỗi cleanup/finally mới: thứ tự try/finally ở §5 khớp đúng ngữ nghĩa `scene.overrideMaterial`/visibility toggle của main hiện hành và được bọc chặt hơn (baseline hiện không có try/finally quanh normal-pass — đây là cải thiện an toàn, không phải thay đổi hành vi thành công).
- Không có vi phạm phạm vi: proposal không đụng `world/**`, không có opening/camera-choreography/shader content change, chỉ đúng 3 tệp đã khai.
- Không có lỗi API Three.js sai (mọi tham chiếu `RenderPass.camera`, `ShaderPass.uniforms[textureID]`, `composer.setPixelRatio`, `renderTarget.clone()` depth ownership… đều khớp source đã dán).

## Kết luận

**OVERALL PASS** cho đúng 3 tệp `src/ma-giau-lac/core/render-pipeline.ts`, `render-pipeline.test.ts`, `src/ma-giau-lac/main.ts` ở phạm vi và phiên bản đề xuất này — với điều kiện bổ sung 2 câu làm rõ ở mục "Khoảng trống" (định nghĩa chính xác `GameFrameSize.pixelRatio`, và câu tiêu chí tường minh về readback-failure poisoning toàn instance) trước khi implement, không cần gửi lại Claude review vì đây là làm rõ câu chữ, không đổi phạm vi/API/cách làm đã duyệt.
