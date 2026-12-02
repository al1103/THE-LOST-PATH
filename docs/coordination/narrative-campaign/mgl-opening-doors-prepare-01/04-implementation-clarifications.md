# D03 — Làm rõ hai ghi chú không chặn sau PRE v2 PASS

1. canPrepareRunPose yêu cầu geometry position attribute có count dương, cached geometry.boundingBox không null, finite và không rỗng; với panel BoxGeometry thật yêu cầu min<max ở cả ba trục. Query không computeBoundingBox hoặc sửa world để cứu dữ liệu hỏng. Cached empty/nonfinite/degenerate bounds => false trước owned mutation; direct prepare misuse throw trước mutation. Không thay constructor/update hoặc bùdt.
2. Các case capture real runtimes qua module spy phải được chạy và xác minh thật trước coi test phủ left/right disposal. Nếu spy namespace không hoạt động thì dùng Vitest module mock/wrapper gọi factory thật trong chính world.test.ts, không production debug export, không sửa core test hoặc nới required methods. Giữ riêng wrapper-dispose/left-dispose/right-dispose/false-atomic và full-project typecheck bao gồm core tests.

Hai internal methods vẫn required; một optional GameWorld method do02 trước03. V2 Rootclarification/gateDisposed flag/false-before-commit versus thrown nativepartial-error giữ nguyên. Source code chưa được phép ghi từ note này; chờ DOMQA05STOP và02A02handoff theo dispatch.
