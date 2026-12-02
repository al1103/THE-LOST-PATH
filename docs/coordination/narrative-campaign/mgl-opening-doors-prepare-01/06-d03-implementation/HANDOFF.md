# Bàn giao: D03 — Chuẩn bị cửa tại ranh giới lượt chơi

- **Agent:**03, 3D Environment & Physical Doors Lead; UUID `01a225c9-2efe-7e30-8275-94d4aced0fd5`.
- **Trạng thái:**READY_FOR_REVIEW / OWNER_CHECKS_PASS / STOPWRITE / STOPRUN.
- **Ngày:**02/12/2026. Worktree duy nhất `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`; không ghi thư mục Documents gốc.
- Đã đọc actual Claude D03v2 **OVERALL PASS**, bản làm rõ v2 và ghi chú triển khai04. Root đã ghi ledger/thaw trước khi giao. Baseline49 tệp/inventory36; hợp đồng02 SHA54b330a7… đã có optional method.

## 1. Tệp đã chỉnh sửa

Chỉ bốn tệp existing thuộc lease03; không tạo tệp runtime mới.

| Tệp | SHA256 cuối |
| --- | --- |
| `src/ma-giau-lac/world/doors.ts` | `3a1842ab79f1b12dfa23f17e8a79ee352b610d7f3e655ab87283eb9a58d90952` |
| `src/ma-giau-lac/world/doors.test.ts` | `fdd1a2a27d409ba8c913046b37807ccac303a3a8241ee65802e8bcb6abbaee35` |
| `src/ma-giau-lac/world/index.ts` | `a4709d668f2bb96313d8ecbcca61849a3ef7a2c636defe1fd730e4fd8960490d` |
| `src/ma-giau-lac/world/world.test.ts` | `b54357415bb8e14cb1263efd9507550763b4b4879291a7574c0184a9fceaea6a` |

`doors.ts` thêm hai method bắt buộc `canPrepareRunPose` và `prepareRunPose`. `index.ts` bổ sung gate wrapper đủ hai cánh, lifecycle flag của wrapper và world method hai pha. Hai tệp test thêm57 ca mở rộng; không xóa test cũ. Bản trước/sau và `exact-four-file.patch` được lưu trong thư mục bàn giao.

## 2. Ràng buộc và bất biến đã kiểm tra

- Endpoint đóng chính xác lần lượt +0/−0/−0 và mở +π/2/−π/2/−π/2. Cập nhật bằng chuỗi matrix/Box3 đang có; giữ identity của collider, min/max vectors và occluder.
- Readiness kiểm boolean, lifecycle, ancestor chain, membership/slot, transform hữu hạn, auto-update, geometry/position refs có count dương và cached bbox hữu hạn, không rỗng ở cả ba trục. Query không cập nhật matrix hoặc tính lại cache. Direct misuse ném lỗi trước mutation.
- World chỉ đọc own-data descriptors cho hai cờ; không gọi getter. Toàn bộ input, ba physical leaves và actions arrays được kiểm trước commit. `false` chỉ dùng trước mutation; lỗi native sau khi commit bắt đầu tiếp tục throw, không giả rollback.
- Lặp100 lần giữ numeric bits, object/resource census, collider/occluder/target arrays và actions array trong các prepare calls. Không cấp mới scene/GPU resource hoặc Box3; không nhận zero-total-JS-allocation.
- Ba update bodies — leaf, gate wrapper và world — **byte-exact** so với baseline, có hash trong `preserved-update-bodies.json`. Không đổi dt0/invalid, damp14, epsilon1e−6, hình học, vật liệu, ánh sáng, camera hoặc hinge.
- Vitest module spy thực tế capture đúng ba runtime từ factory thật. Có ca dispose riêng cánh trái, cánh phải và cửa nhà; ca wrapper-disposed vẫn bị chặn khi hai leaf dispose được thay bằng no-op. Wrapper được capture trong test qua Object.values, không thêm debug API.
- Guard cuối: **45/45 tệp ngoài scope giữ SHA256/mtime_ns/size**, inventory36/36. Không sửa contracts/main/core/UI/audio hoặc namespace legacy.

## 3. Lệnh kiểm chứng thực tế

Raw command, cwd, UTC, monotonic wall time, stdout/stderr và actual exit được giữ theo từng stage.

| Stage | Lệnh | Kết quả |
| --- | --- | --- |
|01 RED trước runtime|`npm test -- src/ma-giau-lac/world/doors.test.ts src/ma-giau-lac/world/world.test.ts`|**Exit1:57 ca mới FAIL,48 ca cũ PASS**, methods chưa tồn tại.|
|02 GREEN|Cùng lệnh focused|**Exit0:105/105 PASS**.|
|03 typecheck đầu|`npm run typecheck`|**Exit1**, TS2339/TS2740 ở test Object.values spy chưa narrow unknown wrapper.|
|07 typecheck cuối|`npm run typecheck`|**Exit0**.|
|08 full suite|`npm test`|**Exit0:602/602 tests,16/16 files**.|
|09 UI|`node src/ma-giau-lac/ui/check-ui.mjs`|**Exit0**.|
|10 diff|`git diff --check`|**Exit0**.|

Sau typecheck đầu, chỉ sửa một structural type predicate trong test để kiểm group/leaf/collider/methods của real wrapper. Không cast, không giảm assertion; production không đổi sau focused GREEN. Final checks chạy05:00:42.099–05:00:52.572UTC ngày02/12/2026. Đã báo Root để tránh chồng CPU với B1/QA; không còn process kiểm thử.

## 4. Artifacts

`/tmp/mgl-opening-door-prepare-d03-implementation/` chứa guards trước/cuối, bốn source trước/sau, exact patch, update-body hashes, toàn bộ raw RED/GREEN/failure/final logs, typecheck repair record, git status/diff stat và consumer inventory toàn src/tests trước/sau. `artifact-hashes.json` liệt kê SHA256/size của mọi artifact trừ chính index.

Không chạy browser, screenshot, video hoặc trace: method chưa được main sử dụng và không sửa phần hiển thị. Không nhận visual/Gate PASS từ unit tests.

## 5. Giới hạn và rủi ro còn lại

**Main chưa gọi method**, nên chưa đóng lỗi warm Menu→Start trong game thật. Chưa nghiệm thu cutscene/media/input/replay restore, shots/ánh sáng, VO/readiness, native Start/Continue/Retry, Windows file:// hoặc Gate2. P1 đèn pin/contact/visual vẫn mở.

Nếu có native exception sau khi commit bắt đầu, world có thể đã đổi một phần. CallerC02 phải ngừng activate/render/save world đó, không catch rồi tiếp tục chơi. Method không thay parser save. Full-array inventory guard cố ý phát hiện membership bị thêm/bớt/reorder; thay đổi registration hợp lệ trong tương lai cần review consumer riêng.

## 6. Đầu vào cho Agent tiếp theo

**00→02 C02 integration** sau PRE riêng: kiểm capability và kết quả, gọi đúng một lần mỗi Start/Continue/Retry sau clear input/peek và trước player reset, input, presentation hoặc save commit. Không gọi trong replay/frame/pause/skip; không fallback update0 hoặc dt dương giả. Sau caller mới đến QA05 native warm re-entry và review07/08 đúng scope.

**03 STOPWRITE / STOPRUN.** Không sửa main, authority, ledger hoặc ARCHITECTURE; không commit/push. Root xác minh hash/guard và chuyển freeze trước browser QA.
