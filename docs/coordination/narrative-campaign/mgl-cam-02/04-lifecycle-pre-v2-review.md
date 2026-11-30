# Claude PRE — MGL-CAM-02 / 02 Lifecycle v2

- Proposal SHA256: `4142841347909d5d3aa3c47adcc137a13f3ef40a5f4033ea968eb5a0e929d1bd`
- Prompt SHA256: `c16d4c59c284557d79ab64e14e0202d659dfce3b26c8ad279e7e0b8d48da37f5`
- Response SHA256: `cc26b2e021ea9b873c93228bd52b30561564379bd1c8142d802873ee895eb6b4`
- CLI: Claude Code 2.1.332, model `claude-sonnet-5`, API key source `none`, exit 1.
- Request used the CLI login route; inherited `ANTHROPIC_API_KEY` was removed in the child process.

## Kết luận

**BLOCKED do kết nối, chưa có đánh giá nội dung.** CLI init thành công nhưng 10 lần gọi API đều kết thúc với `API Error: Connection refused (ECONNREFUSED)`. Không thể coi đây là PASS hay đánh giá BLOCKED của proposal. Response nguyên bản và stderr đã lưu riêng.

## Phạm vi

Proposal/prompt chỉ lưu trong `docs/coordination/narrative-campaign/mgl-cam-02/`. Không sửa source; các mục v2 về safe window và legacy migration cần Claude review trước khi có triển khai.
