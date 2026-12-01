# Independent review thực tế — PRE06/07

Reviewer fallback chỉ đọc diff/runtime/callers; lần model override trước không khởi chạy nên không có review và không được tính. Không cấp Gate/visual PASS.

- Không phát hiện P0/P1 mới normalflow trong bounded persistence + pause-session; durable claim, current-state pending/latch, bootstrap rearm và autos timing giữ đúng PRE06.
- P2 sync failure: presenter.begin throw/absent làm active true→false trước UI.update; focus vẫn ở replay thay vì Resume. Root chấp nhận finding và đưa vào PRE07 pendingReplayFocus, không đẩy thành lỗi đã sửa trước QA.
- Thiếu test hidden resume/retry/menu callbacks; guard đã có trong main nhưng PRE07 bổ sung fault injection qua DOM click hidden controls để chứng minh không phase/progress leak.
- Các vấn đề mission receipt, CS8 checkpoint, legacy, safe-window conflict, CS6 framing/fallback vẫn ngoài patch và chưa nghiệm thu.

Baseline cổng: QA attempt2 chạy đúng2cases trên MAIN sạch a77d7ff, 63mainfiles +5harnessfiles giữ hash; doors:22/ui:39 fail đúng close-prompt nhưdelta06. Kết luận tồn tại trước patch; không sửa/hạ assertion trong đợt này. Hồ sơ docs/qa/ma-giau-lac/cam02-lifecycle/baseline-regression-attempt2-*. Chưa khẳng định nguyên nhân hình học/input cụ thể.
