# CHÚ BẢY — MƯỜI HAI ĐÊM · 0.3.0

Game kinh dị góc nhìn thứ nhất trong một căn nhà quê Việt Nam, dành cho **Windows x64, chơi offline**. Lúc 02:00, Tú nghe chú Bảy gọi mở cửa dù biết chú đã mất nhiều năm. Bản tiền sản xuất có nội dung 12 đêm, tương tác trong nhà và đèn pin 3D cầm tay; **hành trình 12 đêm chưa được QA nghiệm thu đầy đủ**.

Đây là sản phẩm hiện tại. Thông tin **THE TWELVE FINAL DOORS / Elias 0.1.0–0.2.0** được giữ riêng ở mục lịch sử cuối README, không phải hướng dẫn hoặc bằng chứng cho Chú Bảy.

## Cài đặt và bắt đầu trên Windows

1. Mở [Chu-Bay-12-Dem-Setup-0.3.0.exe](release/uncle-bay/0.3.0/Chu-Bay-12-Dem-Setup-0.3.0.exe) và làm theo trình cài đặt.
2. Mở **Chú Bảy - Mười Hai Đêm** từ shortcut Desktop hoặc Start Menu.
3. Chọn **Bắt đầu** để chơi từ đêm đầu, hoặc **Tiếp tục** khi đã có checkpoint lưu trên máy. **Điều khiển** và **Thiết lập** nằm ngay ở màn hình đầu.

Người chơi không cần mở trình duyệt, cài Node/npm, Python hoặc tải model giọng nói. Âm thanh/giọng thoại được đóng gói cục bộ. Bộ cài hiện **chưa ký số**; việc tạo NSIS thành công và mở app đóng gói offline **không đồng nghĩa đã kiểm cài mới trên Windows sạch**.

Thông tin bộ cài lấy từ [verification.json](release/uncle-bay/0.3.0/verification.json), ngày 2026-11-29:

| Thuộc tính | Giá trị |
| --- | --- |
| Phiên bản / nền tảng | 0.3.0 / Windows x64 |
| Tệp | `release/uncle-bay/0.3.0/Chu-Bay-12-Dem-Setup-0.3.0.exe` |
| Kích thước chính xác | **130497681 byte** |
| SHA256 | `b550c61cdde85ce4b46a5db85f7e62fe6da92fb8a9ca366d01be4f961ebadd73` |

## Điều khiển Chú Bảy 0.3.0

| Thao tác | Phím / cách dùng |
| --- | --- |
| Đi bộ | W A S D hoặc các phím mũi tên |
| Nhìn ngang / dọc | Nhấp vào cảnh để dùng chuột; nếu không khóa được con trỏ, giữ và kéo chuột trong cảnh |
| Chạy | Shift trái |
| Cúi người | C hoặc Ctrl trái |
| Tương tác | E khi ở gần và nhìn vào vật; dùng các nút ngữ cảnh để chọn hành động khác |
| Bật / tắt đèn pin | F; pin cạn thì không bật được |
| Thay pin | R, dùng một viên pin đã nhặt khi đèn đã hao |
| Mở nhật ký | J — **Sổ ghi chép** |
| Tạm dừng / tiếp tục | Esc; cũng dùng để đóng trang xem vật hoặc sổ đang mở |

Các nút ngữ cảnh gồm **Xem kỹ**, **Nhặt lấy**, **Mở cửa**, **Đóng cửa**, **Khóa cửa**, **Mở khóa**, **Lục tìm**, **Lắng nghe**, **Nhìn qua khe**, **Kính lễ**, **Nhấc máy**, **Dò đài** và **Sử dụng**, tùy vật và trạng thái. Khi xem vật chọn **Cất lại**; trong nhật ký chọn **Đóng sổ**.

Đèn pin và đèn trong nhà hoạt động độc lập. Đọc lời nhắc trước khi mở cửa ngoài. Sau khi hoàn thành các việc của một đêm mới có **Sang đêm tiếp theo**; khi thất bại dùng **Thử lại đêm này**. **Thiết lập** có âm lượng, tắt tiếng, độ nhạy chuột, giảm chuyển động và phụ đề.

## Lưu tiến độ và âm thanh

Tiến độ được lưu theo mốc đã đạt trong dữ liệu cục bộ của app/profile Windows đang dùng, không có cloud save. Chọn **Tiếp tục** để dùng checkpoint; thử lại giữ những đêm đã vượt qua. **Bắt đầu lại từ đêm đầu** thay tiến độ Chú Bảy đã lưu sau màn xác nhận, còn thiết lập vẫn giữ. Sổ chỉ liệt kê bằng chứng đã tìm thấy.

Giọng tiếng Việt là **giọng tổng hợp** tạo cục bộ bằng Meta MMS (`facebook/mms-tts-vie`), không phải diễn xuất của người thật hoặc bản sao giọng một cá nhân. Credits/license đi kèm bản đóng gói; nguồn ghi tại [VOICE-CREDITS.txt](public/uncle-bay/audio/VOICE-CREDITS.txt). Tệp credits ghi license model **CC-BY-NC 4.0** và lưu ý kiểm điều kiện trước sử dụng/phân phối thương mại. Model weights và Python không được yêu cầu trên máy người chơi. Phụ đề và tùy chọn tắt tiếng có sẵn.

## Bằng chứng đã có và giới hạn hiện tại

| Phạm vi | Kết quả đã ghi nhận | Giới hạn |
| --- | --- | --- |
| Unit/component | Root ghi **55 test / 8 tệp đạt** | Không chứng nhận đã chơi trọn 12 đêm |
| Build/package | Typecheck, Vite và NSIS x64 đạt; manifest ghi đầu vào không đổi trong lượt đóng gói | Không phải kiểm cài NSIS trên máy sạch |
| App Windows đóng gói, forced-offline | **PASS đêm đầu:** fresh profile vào menu Việt/nhà, canvas 3D, F bật–tắt, W di chuyển, reload local và giải mã/phát knock/giọng mở đầu/click | Chỉ packaged first-night smoke, chưa chơi trọn 12 đêm trên app đóng gói |
| Hành trình nguồn/native input | **5/12 đêm đã hoàn thành**; snapshot được dẫn dưới đây dừng ở N6 stage5 | Đêm 6 chưa hoàn tất; chưa nhận hoàn tất đêm 7–12 hoặc ending bằng input thật |

Snapshot run [2026-11-29T11-38-28.050Z](docs/qa/uncle-bay/runs/2026-11-29T11-38-28.050Z.json) ghi native input tới **N6 stage5** sau khi mở cửa trước, mở/kiểm tra/đóng cổng bên; `completedNights=[1,2,3,4,5]`, cells=1, errors/HMR đều rỗng. Đây là **5/12** đêm đã hoàn thành. Nghỉ ngơi của đêm 6 vẫn pending; snapshot này không ghi N6 hoàn tất.

Bằng chứng chi tiết:

- [Manifest phát hành 0.3.0](release/uncle-bay/0.3.0/verification.json): artifact/bytes/SHA256, build, unit, offline smoke và limits.
- [Report app Windows forced-offline](test-results/windows-app/uncle-bay/0.3.0/report.json): tách biệt với hành trình source dev.
- [Tiến độ QA Chú Bảy](docs/qa/uncle-bay/PROGRESS.md) và [report hành trình mới nhất](docs/qa/uncle-bay/latest-journey.json): đọc kết quả/per-run, không dùng các dòng kế hoạch hoặc trạng thái cũ làm bằng chứng mới.
- [Log unit cuối](test-results/uncle-bay/final-unit.log), [log build](test-results/uncle-bay/release-build.log), [log package](test-results/uncle-bay/release-package.log).

Chưa có full packaged twelve-night playthrough, clean-machine NSIS install, code signing hoặc xác nhận chất lượng diễn xuất người thật. Lượt native đang tiếp tục; không suy kiểm pin/R/Retry hoặc toàn bộ tương tác cuối game từ unit/component. Đèn pin chiếu sát có thể làm vùng mặt nhân vật quá sáng, như manifest đã ghi. Hình học/nhân vật và nhiều hiệu ứng vẫn thuộc bản tiền sản xuất low-poly, không nhận photoreal, mocap hay mức hoàn thiện thương mại.

Phát triển hiện tại dùng [UNCLE-BAY-SPEC](docs/UNCLE-BAY-SPEC.md), [UNCLE-BAY-PLAN](docs/UNCLE-BAY-PLAN.md) và entry `src/uncle-bay/main.ts`. Trong cửa sổ source freeze, chỉ root chạy build/đóng gói theo điều phối; README này không yêu cầu chạy lại các lượt đã đạt.

---

## Lịch sử Elias — không phải sản phẩm hiện tại

Các thông tin, điều khiển, lệnh và kết quả bên dưới thuộc mốc Elias cũ. Chúng không áp dụng cho Chú Bảy 0.3.0 và không chứng minh coverage của game hiện tại. Chỉ dùng các lệnh lịch sử trong đúng bản source đã lưu trữ, không chạy theo chúng trong workspace Chú Bảy hiện hành.

### 0.2.0 — đã tạm dừng

Người dùng đã chuyển mục tiêu sang Chú Bảy; Elias 0.2.0 đang làm dở được bảo toàn, **không đánh dấu hoàn tất**. Canon/plan cũ ở [CHAPTER_SPEC_V2](docs/CHAPTER_SPEC_V2.md), [IMPLEMENTATION-V2](docs/IMPLEMENTATION-V2.md), và bằng chứng V2 ở `docs/qa/v2/`. Không dùng bộ cài 0.1.0 làm bằng chứng nghiệm thu 0.2.0 hoặc 0.3.0.

### 0.1.0 — bản Elias đã bàn giao, chỉ thông tin lịch sử

Game phiêu lưu bí ẩn, kinh dị tâm lý 3D dành cho Windows x64. Bản 0.1.0 hướng tới hành trình tiền sản xuất gồm 12 chương cô đọng; nội dung trong game bằng tiếng Anh. Đặc tả đầy đủ nằm tại [MASTER_SPEC](docs/MASTER_SPEC.md).

QA đã đi qua 12 chương trên source dev tới ending bằng điều khiển thật, có Continue từ checkpoint đã kiếm được, và kiểm tra chết → Retry. App đóng gói cuối đã qua smoke offline tới hub; chưa chơi lại trọn hành trình trên bản cài đặt. Xem [báo cáo và giới hạn QA](docs/qa/BUILD-05.md).

#### Chơi trên Windows — chỉ Elias 0.1.0

1. Mở bộ cài đã tạo: `release/Twelve-Final-Doors-Setup-0.1.0.exe` và làm theo trình cài đặt.
2. Mở **The Twelve Final Doors** từ Desktop hoặc Start Menu.
3. Chọn **Begin story** để bắt đầu hoặc **Continue** để tiếp tục checkpoint đã lưu trên máy.

App chạy offline, không cần người chơi mở trình duyệt hay cài Node/npm. Bộ cài 0.1.0 đã tạo ngày 2026-11-29, kích thước **123.388.924 byte**, chưa ký số. App đóng gói đã được mở và kiểm tra offline tới hub; **chưa kiểm tra quy trình cài mới trên máy Windows sạch**. Bằng chứng root: `test-results/windows-app/report.json`; chi tiết QA tại [BUILD-05](docs/qa/BUILD-05.md).

SHA256 của bộ cài:

```text
C33D33E41CB7B0A6A1A1CC0518F47D074F569B65F176C3E0D7AFFADA66A77CCB
```

#### Điều khiển Elias 0.1.0 — lịch sử

| Thao tác | Phím |
| --- | --- |
| Đi bộ | WASD hoặc các phím mũi tên |
| Nhìn | Chuột; kéo chuột khi không khóa con trỏ |
| Chạy / cúi | Shift / Ctrl hoặc C |
| Tương tác | E, ở gần và nhìn vào vật |
| Memory lens / đèn | Q / F |
| Journal / mục tiêu | J / Tab |
| Tạm dừng | Esc |

Menu tạm dừng cho phép chỉnh âm lượng, độ sáng, độ nhạy chuột và giảm chuyển động. Journal chỉ chứa tài liệu đã thu. Dữ liệu lưu cục bộ thuộc app và tài khoản Windows hiện tại; không có cloud save. Dùng Continue sau khi thoát; Retry quay lại checkpoint chương khi thất bại.

#### Kiểm thử và phát triển ở mốc Elias 0.1.0

Phần này dành cho người phát triển; người chơi bản cài đặt không cần thực hiện.

```powershell
npm ci
npm test
npm run build
npm run app
```

Chạy renderer nội bộ: `npm run dev`. Tạo app dạng thư mục: `npm run pack:win`. Tạo bộ cài: `npm run dist:win`.

```powershell
npx playwright test --project=state-api
npx playwright test --project=electron
npx playwright test --project=renderer
npx playwright test --project=journey
npx playwright test --project=performance
npx playwright test --project=retry
```

Electron smoke và renderer E2E yêu cầu `npm run build` thành công trước. Renderer dùng Google Chrome đã cài trên máy qua `channel: 'chrome'`, không cần tải Chromium của Playwright. Config tự mở bản build bằng Vite preview tại `127.0.0.1:5173`; phải dành cổng này cho đúng dự án. Các lệnh kiểm thử bắt đầu Begin story trong profile kiểm thử riêng, không dùng dữ liệu người chơi. Artifact/trace nằm trong `docs/qa/artifacts/`, báo cáo HTML trong `docs/qa/playwright-report/`.

Journey dùng geometry của source để lập đường rồi gửi WASD/E/lựa chọn thật, vì vậy source phải trùng bản renderer. Khi đội đang giữ quyền build hoặc kiểm thử source dev, dùng `$env:TFD_QA_URL='http://127.0.0.1:5174'` trước lệnh test để nối vào server đã chạy; không HMR/thay nguồn giữa lượt. Xóa biến này khi trở lại preview. Coverage từng chặng lưu trong `docs/qa/journey-coverage.json`, ảnh/bằng chứng giữ riêng trong `docs/qa/evidence/`. Performance chỉ đo nhịp RAF của hub headless trong môi trường test, không thay cho benchmark FPS của app trên máy người chơi.

#### Phạm vi và giới hạn Elias 0.1.0

Đây là bản playable tiền sản xuất với hình học/vật liệu và âm thanh thủ tục, thoại bằng phụ đề. Không mô tả là sản phẩm cinematic thương mại nhiều giờ, texture photoreal, nhân vật mocap hoặc lồng tiếng diễn viên. Xem [lộ trình QA 12 chương — có spoiler](docs/qa/WALKTHROUGH.md) để tái hiện; tránh đọc nếu muốn tự khám phá truyện.

Quyết định engine, kiến trúc và backlog sản xuất được ghi tại [IMPLEMENTATION](docs/IMPLEMENTATION.md). Báo lỗi nên kèm phiên bản, cấu hình máy, chương, các bước tái hiện, kết quả mong đợi/thực tế và ảnh hoặc log.

Để tiếp tục một lượt QA đã lưu nguyên trạng, đặt `$env:TFD_QA_RESUME='1'` cùng đúng `TFD_QA_URL` rồi chạy project journey; test bấm Continue, không chỉnh save. Bỏ biến resume để kiểm tra Begin story. Project retry cần checkpoint chương 6 đã kiếm được và cùng origin; nếu chưa có, test ghi rõ skip thay vì tự mở chương bằng save giả.
