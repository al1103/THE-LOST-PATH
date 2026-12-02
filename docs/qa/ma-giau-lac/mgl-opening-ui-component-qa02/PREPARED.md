# QA02 — Harness đã chuẩn bị, chưa chạy

**STOPRUN / STOPWRITE** cho đến khi Root cấp một lượt browser riêng với successor source freeze. Chưa có component PASS hoặc kết quả mới. Không browser/HTTP probe đã chạy.

- Actual public UI/CSS và toàn bộ58case bodies/options/R13 giữ nguyên byte-block. Xem preparation-final.json và preparation-final-diff.patch.
- Fixture574bytes được decode từ đúng HTML literal nguyên gốc bằng AST Constant giới hạn, expectedhash tính trước ghi và so actualhash.
- Bỏ route.fulfill document; URL HTTP thật nằm dưới QA05 docs root, Vite5174 hiện có. Navigation kiểm200/address loopback/fromServiceWorker false/3markers để chặn SPA fallback. HMR/fault assertions giữ, thêm socketerror FAIL.
- Harness bắt buộc Root run-binding JSON đúng schema run-binding.example.json, successor manifest/hash/counts và source-authority frozen/hash. Không hardcode47/34 hoặc chấp nhận oldmanifest thiếu core/opening files. Root phải tạo binding thật; file example cố tình không hợp lệ để không vô ý chạy.

Lệnh được chuẩn bị (chưa thực thi):

```sh
node /tmp/mgl-opening-ui-component-qa02.mjs /absolute/path/to/root-run-binding.json
```

Trong binding thật, sourceManifestRelativePath là path tương đối canonical root; sourceAuthoritySHA256 là hash SOURCE-AUTHORITY-ISOLATED.json sau Root freeze mọi writer và không đổi trong run. Authority phải có freezeManifest/freezeManifestSHA256 khớp. expectedFileCount/expectedRuntimeInventoryCount phải bằng toàn bộ successor inventory (hiện dự kiến49/36), không được bỏ module mới.

Kiểm tra đã chạy chỉ là builder/hash/diff/readback và node --check (Exit0 cuối). Preparation-build-attempt01 lỗi delimiter nội bộ trước file writes và secondary syntaxcheck vắng file được giữ, không phải browser/test run. Final refinement chỉ sửa evidence command để ghi đủ argv + binding path. First browser failure sau này phải stop, giữraw/closebrowser, không hạassertion/whitelist/retrymù. QA01 evidence nguyên vẹn.
