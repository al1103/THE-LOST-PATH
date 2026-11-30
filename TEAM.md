# MA GIẤU — LẠC · TEAM, QUYỀN HẠN & LEASES (`0.1.0`)

Sản phẩm hiện hành: **MA GIẤU — LẠC** (`vn.magiau.lac`), phiên bản `0.1.0`, chạy ngoại tuyến trên Windows x64.
Tài liệu chuẩn: [docs/README.md](docs/README.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/QUALITY-GATES.md](docs/QUALITY-GATES.md).

## 1. Bảng phân quyền ghi tệp độc quyền

| Mã | Tên vai trò | Quyền ghi duy nhất (`Write Scope`) | Quyền kiểm định / Phủ quyết |
| --- | --- | --- | --- |
| `00` | Chief Coordinator | `AGENTS.md`, `TEAM.md`, `ORCHESTRATION.md`, `agents.json`, `docs/*.md`, `docs/coordination/**`, `docs/agents/**` | Quản lý DAG, cấp/thu hồi lease, phát lệnh Source Freeze, chốt phát hành |
| `01` | Narrative / Level Lead | `src/ma-giau-lac/content/**`, `docs/superpowers/**` | Phủ quyết chi tiết lệch niên đại 1980–1990 hoặc văn bản tiếng Việt sai giọng điệu |
| `02` | Gameplay & Ghost AI Lead | `src/ma-giau-lac/contracts.ts`, `src/ma-giau-lac/main.ts`, `src/ma-giau-lac/core/**` | Chủ sở hữu hợp đồng kiểu dữ liệu `contracts.ts` và bất biến logic ma/save |
| `03` | Environment & Doors Lead | `src/ma-giau-lac/world/**` | Chủ sở hữu cảnh 3D, cửa bản lề vật lý, `colliders[]` và `occluders[]` |
| `04` | Viewmodel & UI Lead | `src/ma-giau-lac/flashlight/**`, `src/ma-giau-lac/ui/**` | Chủ sở hữu tay–đèn pin 3D và giao diện tiếng Việt trợ năng |
| `05` | QA & Release Lead | `tests/e2e/ma-giau-lac/**`, `docs/qa/ma-giau-lac/**` | Chặn cổng nếu hành trình phím/chuột thật hoặc gói offline lỗi |
| `06` | Offline Audio Specialist | `src/ma-giau-lac/audio/**`, `public/ma-giau-lac/audio/**` | Đảm bảo âm thanh không gian làng quê offline `file://`, không méo tiếng |
| `07` | Spatial & Fairness Auditor | `docs/reviews/ma-giau-lac/spatial-audit-*.md` *(chỉ đọc mã)* | Chặn Gate 2–3 nếu hẹp lối đi (`<0.90 m`), vật bay lơ lửng, lệch collider cửa hoặc bẫy đồ thị ma |
| `08` | Milestone Gate Reviewer | `docs/reviews/ma-giau-lac/milestone-*-review.md` *(chỉ đọc mã)* | Chặn mọi Gate `1`–`4` nếu còn lỗi `P0`/`P1`, rò rỉ GPU/listener hoặc vi phạm offline |
| `09` | Narrative Critic | `docs/reviews/ma-giau-lac/narrative-debate-*.md` *(chỉ đọc mã)* | Phản biện chéo với `01` về logic manh mối, nhịp kinh dị & văn phong trước khi gửi Claude duyệt |
| `Root` | Platform & Packaging | `package.json`, `package-lock.json`, `index.html`, `*.config.ts`, `tsconfig*.json`, `electron/**`, `scripts/**`, `build/**`, `dist/**`, `release/ma-giau-lac/**`, `.claude/agents/**` | Chỉ Root được chạy đóng gói `pack:win` / `dist:win` sau khi Gate 4 mở |

## 2. Luật phối hợp không khoan nhượng

1. **Hợp đồng đi trước, triển khai song song đi sau:** Khi cần thêm trường vào `contracts.ts`, `02` cập nhật và kiểm tra `npm run typecheck` xanh trước, sau đó `00` mới mở luồng song song cho `01`, `03`, `04`, `06`.
2. **Tách biệt người viết và người chấm:** `05`, `07`, `08` không bao giờ tự sửa mã trong `src/ma-giau-lac/**`; người viết mã không bao giờ tự ký duyệt cổng mốc của chính mình.
3. **Quyền mở thêm Worker phụ trợ:** Lead được đề xuất thêm worker tạm thời cho tác vụ con độc lập, nhưng bắt buộc đăng ký UUID, parent, input/output và lease không giao nhau với `00` trước dòng code đầu tiên.
