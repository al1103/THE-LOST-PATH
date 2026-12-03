# MGL-FAVICON-NETWORK-DIAGNOSTIC01 — formal STOP

QA05 · 2026-12-03T05:19:07.758313+00:00 · canonical `/Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH`.

## Kết luận giới hạn và lỗi provenance phát hiện khi đọc lại

**Runtime fault NOT_REPRODUCED_IN_THIS_MINIMAL_RUN; observer có TIMING_OBJECT_MUTATION_PROVENANCE_GAP.** Actual NodeExit0/supervisorExit0, một browser/context/page, một Start native, 0 retry; 0 requestfailed/pageerror/console.error/graphics/externalHTTP faults nhận được. Không gọi diagnostic hoàn hảo/PASS toàn phần: khi offline readback phát hiện **108 event** có `request.timing()` object bị cập nhật sau callback trong mảng memory. `events.jsonl` serialize đồng bộ ngay lúc emit giữ snapshot đương thời; `events.json` serialize cuối giữ một số timing đã đổi. **Giữ cả hai nguyên bản, không sửa/rerun.** 209 event khớp tuyệt đối mọi field ngoài `timing`; sequence, Node receipt UTC/monotonic, IDs, URL/frame/resourceType/navigation, lifecycle/markers/status/faults khớp. Dùng JSONL cho phân tích callback snapshot; late-JSON timing không được dùng làm timing lúc callback.

Ví dụ request R1 #12: JSONL timing.startTime=0/requestStart=-1 lúc nhận request; lateJSON startTime=1796274905535.008/requestStart=1.377. `timing-snapshot-diff.json` liệt kê đầy đủ. Initial getter-gap array thực tế0; đây là **gap phát hiện sau run**, không sửa result thô để giả run đã tự bắt được. Không có browser mới sau phát hiện.

Cả R26 và R27 favicon đều observed HTTP200→requestfinished trong run mới. **Không FIXED/root cause/harmless claim.** Native13 cũ giữ **0 PASS /1 FAIL /9 NOT-RUN**, Closeup02 O/I chưa chạy. Root cause abort cũ **UNKNOWN**.

## Bind, guard và health

- Exact proposal SHA `d689053d5c3475be8603605ab9657c92f367272b66b3d059ec780796cbd134b6`; actual Claude PRE PASS do00 lưu, CLI0/108,330s,05:01:41→05:03:29UTC. Notes SHA `719877f7ff5c020de3327aef42ee53996db41c79684c1e9a0498979a71c2e478`, binding SHA `c62c0510368d26f97438c900dce7e39d8183cd6af4668f7bbd27125d11516421` đã đọc.
- Freeze13 SHA `90a651f0f7cde12b6d7e95440aee90ab7f7164574789c5b07789877d48253381`; authority SHA `7c599695a82b4c23c0e1d5b1fe8b9c75f6a0e5f31cfd055515983a232b4ad6ee`, status SOURCE_FREEZE_13_FAVICON_DIAGNOSTIC01/permittedWrites[]. **54/54 metadata SHA/size/mtime_ns +inventory41/41** khớp trước/immediately-before-browser/sau. Mọi production STOP; không source/test/config/asset/dependency edit.
- QA config SHA `9328ef77c72c79ee4323e72125560790bf072dcabb271d3c1366183905f670b9`; actual Vite config SHA `e0268c78c63b7599a441fd21d61ac526dd314af4268e3a85a8cbfe782a73980f` giữ nguyên.
- Icon **current-only supplement**, regular canonical non-symlink: public/ma-giau-lac-icon.svg, SHA `6122d56ae2cf75218c90ad8c497f559588262b602d4503a9a314ae803d9bc64d`,454bytes,mtime_ns1796032192807596631 khớp trước/sau. Không thuộc54metadata của cửa sổ failure cũ; provenance cũ UNKNOWN.
- Freshhealth 05:15:03.523758→05:15:03.575387UTC root/main/UI/CSS/@vite/client **5/5 HTTP200**, bodySHA khớp Rootbinding, main factorymarker createGameRenderPipeline. **Không GET icon trong health**; không restart server00.

## Thực thi đúng một lần

```text
python3 /tmp/mgl-favicon-network-diagnostic01-supervisor.py
  -> node /tmp/mgl-favicon-network-diagnostic01.mjs
cwd: /Users/tuanpa/.codex/worktrees/dea0/THE-LOST-PATH
```

UTC **2026-12-03T05:15:03.579021→05:15:16.615246**, wall **13.036220375s**, Node internal12.807392417s; active35/absolute45 không chạm hạn. Owned PID=PGID65324/start_new_session=true, không tín hiệu terminate, PID absent khi readback. Chrome158.0.8127.89/Playwright1.65.1/Nodev26.13.1, channelchrome/headless/1280×800. Native mouse move/down/up một lần, không keyboard/cleanup keyup. Start-return public phaseplaying/activeCANVAS. Page/context/browser close return và close/disconnected events quan sát đủ; không claim GPU/resource disposal.

Harness syntax `node --check` Exit0, supervisor Python compile Exit0 trước browser. HarnessSHA `9b3620deed9811d10272169745c0308816ed1dcce8283e21a4f0d712f0d894bc`; supervisorSHA `2a6fef4fda67c74a2ae4f6c6ced2b20038edf28a25548f5f5b8038b02e476bf2`. Không customflags/intercept/cacheoverride/responsebodyread/privateAPI/state/save/camera/source injection. Không npm/typecheck/unit/build/Native10/capture trong part này.

## Timeline theo Node receipt — không causality browser

209 events,27public Requestobjects; 54request/54response/54requestfinished vì giữ cả context+page emitter. Tất cả27 chain đủ ở cả2emitter; statuses200. WeakMap public Requestidentity giữ hai favicon cùngURL thành R26/R27 khác nhau; frameF1 publicmainframe. `network-chains.json` được dựng từ **JSONL đương thời**.

| Mốc | Sequence / elapsed ms | Quan sát |
| --- | --- | --- |
| main goto intent | #11 /1727.493 | R1document/mainframe, root200 |
| DOMContentLoaded/load | #165 /2036.092;#166 /2168.301 | root public URL |
| favicon R26 request/response/finished | #168 /2176.735;#170 /2177.205;#172 /2189.474 | context; pageduplicate169/171/173;200 image/svg+xml/fromServiceWorkerfalse |
| navigation return | #174 /2194.260 | complete/menu/canvas1 |
| Start start/return | #177 /2245.553;#185 /2468.974 | nativeoneclick; playing/canvasfocus |
| favicon R27 request/response/finished | #188 /2525.576;#190 /2529.574;#192 /2530.038 | context; pageduplicate189/191/193;200 image/svg+xml/fromServiceWorkerfalse |
| observation end | #195 /10487.076 | playing/CANVAS |
| pageclose intent/event/return | #196 /10487.833;#197 /10495.250;#198 /10495.610 | normalclose |
| contextclose intent/event/return | #201 /12498.072;#202 /12504.435;#203 /12504.688 | observed |
| browserclose intent/disconnected/return | #204 /12504.766;#205 /12512.875;#206 /12548.544 | observed |

R26 chain **được Node nhận** sau load và trước navigation-return/Start; R27 sau Start-return và trước close-intent. Không suy ra Start tạo R27, close gây abort cũ, hay request cũ harmless. Không đọc response faviconbody nên filesystemSHA không được gán cho responsebytes.

Passive requested8000ms/observed8002.720ms; post-pageclose requested2000/observed2002.221ms; finalNode timer requested250/observed252.113ms. Giữ scheduler overrun2.113ms, không claim actual≤250. Browserclose đã return trước final timer; tổngwall13.036s.

## UNKNOWN và STOP

Không có chain/timestamp/closemarkers của request Native13 cũ ngoài runtimeFaults string; không xác định abort cũ trước/sau action/close/mainload. GET200 sau failure và chains mới không sửa kết quả cũ. Server warm; không coldcache reproduction. Public page/context không chứng minh phủ mọi browser-internal request. Không getter gaps trongrun không đóng scopegap/mutabletiminggap. Không ảnh/video/trace/house/Native10 mới/VIS/Gate/intro/voice/Windows/offline/GPUdispose claim.

`evidence/` giữ nguyên raw+bothJSON+diff/analysis/chains/command/exits/versions/guards/health/git/input-snapshot; `method/` exactproposal/harness/supervisor. **90 bản sao** /tmp→QA khớp byte trong copy-readback.json. Không sửa raw để làm report đẹp. Artifactindex và finalguard kèm bàn giao.

**FORMAL STOP QA05**, đúng một diagnostic, khôngfix/whitelist/rerun/Native10/house tiếp. 00 đọc rawtimeline+provenancegap rồi chọn recovery/PRE riêng. Không hỏi userroutine.

## Bổ sung kiểm toán JSON paths sau run

**Posthoc PROVENANCE_GAP**, không đổi emitted `gaps[]` hoặc NodeExit0: 310 leaf JSON paths đổi trong 108 events. Mọi thay đổi đều nằm dưới `/<eventIndex>/timing/value/…`; không có leaf ngoài timing đổi. Exact RFC6901 pointers, before/after values, affected sequences và counts được lưu đầy đủ trong `timing-json-path-audit.json`.

| Relative leaf path | Số leaf đổi |
| --- | --- |
| `timing/value/connectEnd` | 10 |
| `timing/value/connectStart` | 10 |
| `timing/value/domainLookupEnd` | 10 |
| `timing/value/domainLookupStart` | 10 |
| `timing/value/requestStart` | 54 |
| `timing/value/responseEnd` | 108 |
| `timing/value/responseStart` | 54 |
| `timing/value/startTime` | 54 |

Đã đối chiếu toàn bộ209events: sequence/type/emitter/requestID/receiptMonotonicNS/elapsedMs/UTC/response(status)/actionnames/publicState/closemode/lifecycle giữ nguyên giữa hai định dạng. Action/close marker payloads không đổi. Raw JSONL giữ callback snapshot, JSON cuối có live timing objects. Không retrospective Exit0→1, không observer-perfect PASS. Final guard cuối54/54/inventory41/config/icon vẫn khớp;90copyreadbacks còn nguyên. **FORMAL STOP vẫn hiệu lực.**
