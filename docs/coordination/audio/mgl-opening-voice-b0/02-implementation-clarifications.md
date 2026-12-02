# B0 — Chốt ba điều kiện trước setup/synthesis

ActualClaude01-v1-pre OVERALL PASS CLIExit0 yêu cầu làm rõ trước thực thi; scope vẫn4candidate/tmp, khôngsource/assetpromotion.

1. Loader thay thuộc tính huggingface_hub.hf_hub_download trên chính module object TRƯỚC khi construct engine, vì SDK local-import tại từng call. Wrapper chỉ trả đường dẫn artifact local đã verify từ mapping repo/subfolder/filename immutable, không delegate network/download ở inference. Log tất cả intercepted calls.
2. denoiser.onnx là optional lookup đã biết trong constructor, không thuộc13downloadallowlist, không tải. Wrapper ghi known-optional-denied rồi raise FileNotFoundError; SDK có thể catch thànhNone. Assert denoiser is None và preset path không gọi denoise/clone. Nếu log không có call thì ghi đúng not-observed thay vì invent log. Audit log sau init: bất kỳ unresolved/denied lookup khác optionaldenoiser phải STOP trước infer, dù SDK catch/swallow. Deny-network sandbox là lớp riêng, không gọi việc không có syscall là bằng chứng mọi optional file lookup đã quan sát.
3. Stage7 TTS files FLAT dưới scratch/models/tts/,6codecfiles FLAT dưới scratch/models/codec/; onnx_dir/backbone_repo trỏ đúnglocal root. Ghi original repo-relativepath và stagedpath vào manifest, giữ size/checksums; không truyền root có nestedonnx_update khiến loader tìm sai. Codec loader returns verifiedfiles từflatcodecdirectory; không sửa vendor/model/DSP.

Giữ mọi pin/budget/fourcalls/no retry/natural voice chưaverified/explicitTTSgenerated/no pitch/no time-stretch. CPUthreads2; audio42ca/testf420 bất biến. Runtimepromotion vẫnSTOP nếuchưa auditoryQA.
