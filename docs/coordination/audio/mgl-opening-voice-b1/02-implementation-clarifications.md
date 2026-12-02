# B1 — Làm rõ trước thực thi scratch

00 đã đọc toàn bộ actual review01-method-v1-pre: OVERALL PASS, CLI Exit0. Không thay sampling, sốcall, pins, lời, composition hoặc giới hạn promotion.

1. Actual pinned core_utils.py SHA87e991f12ebfc13ba4fab97fb60e0d748eb4e3db0bdee1053ee32ae50decec56 có EDGE_THRESH_DB=-45.0 ởline81. Manifest phải ghi literal−45dBFS theo mean-absolute windows10ms của helper, và đo riêng RMS20ms/hop5ms−60dBFS; không gộp hai định nghĩa. Timing composition dựa rawedge thực và pads, không dựa seed lặp bit-exact.
2. Mỗicall hard deadline min(120s, remaining whole-stage budget). Whole-stage cap600s gồminit và bốncall; hếtbudget hoặc deadline bấtkỳ→terminate ownedprocess/STOP ngay, khôngcallcòn lại, khôngretry. Giữpartial/log. Không cộngthêm120s vào600s hoặc giữdaemon.
3. Composition integrity dùng start/end sample offsets đãlog: so raw float32 source bytes với exact corresponding composition slice bytes/hash; từngrange thêm phải toàn+0/0, không overlap/cắt/fade. Previewreadback phải bit-exact float32(source*0.5). Khôngenergycheckthay literal/phonetic review.
4. Current source authority đang D03solewriter4worldfiles. B1 khôngđượcghi game hoặc B0. Guard49existing trên A02manifest:45unrelatedmetadata giữ, bốnworldpaths được03thaytheoauthority nên khôngđánhdriftđóthànhquyền06; logsghi currenthash/baseline/authorizedexclusions rõràng. Nếu authority chuyểnSourceFreeze trongjob, hoàn thành/STOP scratch vàkhôngruntiếpCPUtrongQAwindow;00 phối hợp actualstage trước browserQA.

Kết thúc vẫn CANDIDATE_NUMERIC_CHECKED_UNAUDITIONED; không asset/readiness/natural/childPASS. Không gửi media hoặc xin user nghe thay reviewer. Đây là bước chỉnhcandidate có giới hạn, không vôhạn retake theo số.
