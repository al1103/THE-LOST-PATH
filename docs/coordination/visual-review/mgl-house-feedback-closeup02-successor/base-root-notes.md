# CLOSEUP02 — Chốt sau PRE, không đổi scope

00 · 2026-12-03T04:47:37.020529+00:00

Actual Claude CLI0,91,043s,2026-12-03T04:43:18.681164→04:44:49.724146UTC; PASS đúng proposal40af9738ab17ddaade789a6d75fbe5b2e440b7aacd107f5c4ee140d967f06a96.00 đọc fullresponse. Result6607a24886faf0e787510dcfe42741f3e7b93b1c5f48e531f699429d979d8253/reviewe7baa7e4a660ea70151e47d0d7ca3aac3714dcceb60ba89fff4bc9f1ca8bdc64. Chỉ phương pháp, chưa ảnh/regression/Gate PASS.

## Ba điểm cần chốt trước harness

1. Tất cả native key hold ở proposal dùng **milliseconds** và keyup ngay sau pulse. Các tham số phải là entries riêng có tên `durationMs`, không parse chuỗi nén: common W2200ms → E mở cổng → wait400ms → W2600ms; O D4100ms rồi S1200ms; O2 D600ms; mỗi vantage tối đa **MỘT adjustment/một ảnh nữa**, chọn không bodystep hoặc đúng một S/D≤300ms. Reviewer nhắc “2 lần điều chỉnh” là đọc sai số lượng, không quyền thêm lượt. I D2100ms; alignment lần lượt A100,D200,A100,W150,S300,W150ms/checkprompt sau từng pulse/dừng ngay khi đạt, tối đa6; E mở cửa/wait400ms rồi W1500ms,D400ms. Native aim20CSSpx/step/2RAF, bounds nguyên proposal; không đổi duration để cứu framing. Đây là intendedinput, không XYZ/pitch đo được.
2. Deadline là tuyệt đối và ưu tiên ngắn nhất:90s nativeaction/journey,300s wall/journey,600s wall cảhai ngoàiNative10; WAIT_REVIEW≤60s nhưng phải lấy min với remaining journey/batch. Dùng watchdog hữu hạn, khi hếtbudget phải keyup/mouseup/close trongfinally rồi giữ TIMEOUT_UNVERIFIED/NOT-RUN tương ứng. Không cộng thêm60s nếu gần hết300s; không tự tăng timeout/retry/diagrouting. Timeout review/framing không là runtime defect; runtime/network/GL/sourcefault vẫn STOPtoànbộ ngay. Khôngeval/stdinJS, chỉschema whitelist/bounds/phase counters; invalidcommand→STOP cólog.
3. Cùngjunction/floor chỉ được nhận khi05 **và**00 tự mở ảnh và cùng xác nhận đúng vùng. Mỗi người ghi PNG/hash/subject cụ thể/điểm chưa đủ; bất đồng→OPEN/UNVERIFIED và chỉ đề xuất góc/bước sửa nhỏ để PRE riêng, không lấyquyềnleader để épPASS. Không bắt user duyệt routine. Một khehay không đóngbananatree; một đoạnfloor gần không đóngunderaltar/right. Fpair vẫn không photometry cô lập.

## GO có điều kiện

Freeze13 54metadata/inventory41, chỉ2audiofiles đổi so12, toànprotected byte+mtime+size nguyên;08 đã CLOSED B06-R08-01 đúng component, productionbundle null/main FPSdirect. AllproductionSTOP.

05 được viết harness/evidence đúnglease và chạy đúng MỘT Native10 trênFreeze13; nếu10/10actualPASS+allguardsnguyên mới haijourneys O/I. Không reuseNative12 thànhcurrentPASS; không xemunit730 lànative. Capture tốiđa8planned+2diag, giữtấtcảattempts/min4useful là mục tiêu, không épđạt; mởgốc trongWAIT_REVIEW cóallkeysup;Root mởđộc lập sauhandoff. Không studio/renderoverride/privatepose/sourcefix/newprobe. Nếu cófault hoặcsourcechanged, STOP khôngchạylại mù.

Roothealth5HTTP200/mainfactorymarker/configsha đãkiểm lúcbinding;05 lặp health read-only ngay trước browser nếu authorharness kéo dài, lỗiSTOPvàbáoRootkhôngrestartserver. Freeze13 không cho phép camera component chạy song song. Sau formalSTOP mới cameraPROOF01V2 execution hoặc phầnsource kế tiếp cóPRE+lease.
