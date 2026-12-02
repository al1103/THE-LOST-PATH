# Danh mục Tài liệu — MA GIẤU — LẠC (`0.1.0`)

Thư mục `docs/` chỉ chứa tài liệu chính thức của sản phẩm **MA GIẤU — LẠC** (`vn.magiau.lac`). Mọi agent bắt buộc đọc đúng tài liệu nguồn trước khi thiết kế, viết mã hoặc nghiệm thu.

## 1. Thứ tự đọc bắt buộc cho Agent

1. [AGENTS.md](../AGENTS.md) — Quy ước nhóm, danh sách Agent, quyền hạn và ngôn ngữ.
2. [TEAM.md](../TEAM.md) & [LEASES.json](coordination/LEASES.json) — Quyền ghi tệp độc quyền (single-writer lease) cho từng vai trò.
3. [ARCHITECTURE.md](ARCHITECTURE.md) — Ranh giới module, bất biến vật lý/cửa/AI ma, vòng đời bộ nhớ và luật offline.
4. [QUALITY-GATES.md](QUALITY-GATES.md) — Tiêu chuẩn chặn lỗi (P0/P1), 4 cổng nghiệm thu và quy trình review độc lập.
5. Đặc tả & Kế hoạch triển khai:
   - [2026-11-29-ma-giau-lac-design.md](superpowers/specs/2026-11-29-ma-giau-lac-design.md)
   - [2026-11-29-ma-giau-lac.md](superpowers/plans/2026-11-29-ma-giau-lac.md)
   - [Nội dung truyện, ba vật chứng và câu đố tên (2026-11-30)](superpowers/specs/2026-11-30-ma-giau-lac-narrative.md) — bản khôi phục đã qua `01 ↔ 09` và Claude `PASS`; [bằng chứng](coordination/MGL-NAR-01-CLAUDE-REVIEW.md). Chưa tích hợp runtime hoặc ký Gate.
   - [Chiến dịch tám màn liên thông (2026-11-30)](superpowers/specs/2026-11-30-ma-giau-lac-campaign.md) — mở rộng cấu trúc nhiệm vụ từ dàn ý đã qua `01 ↔ 09` và [Claude PRE từng phần](coordination/narrative-campaign/mgl-cam-01/01-outline-v2-pre-review.md); giữ truyện nền, chưa triển khai chiến dịch runtime hoặc ký Gate.
   - [Cutscene mở đầu cả tám màn (2026-11-30)](superpowers/specs/2026-11-30-ma-giau-lac-cutscenes.md) — bổ sung thiết kế đã qua `01 ↔ 09` và [Claude PRE v2](coordination/narrative-campaign/mgl-cam-02/02-cutscene-outline-v2-pre-review.md); CS6 dùng ba cận cảnh cục bộ thay góc liên thông cũ. Chưa có cutscene runtime hoặc nghiệm thu shot/ánh sáng.
6. Hướng dẫn chuyên môn riêng của từng Agent trong `docs/agents/`.

## 2. Cấu trúc thư mục `docs/`

```text
docs/
├── README.md                     # Chỉ mục tài liệu chuẩn (tệp này)
├── ARCHITECTURE.md               # Kiến trúc kỹ thuật & các hằng số bất biến
├── QUALITY-GATES.md              # Tiêu chí nghiệm thu 4 mốc & luật chặn P0/P1
├── agents/                       # Hồ sơ nhiệm vụ & checklist cho từng Agent (00–08)
│   ├── 00-coordinator.md
│   ├── 01-game-designer.md
│   ├── 02-gameplay-developer.md
│   ├── 03-3d-artist.md
│   ├── 04-ui-developer.md
│   ├── 05-qa-tester.md
│   ├── 06-audio-specialist.md
│   ├── 07-spatial-fairness-auditor.md
│   └── 08-gate-reviewer.md
├── coordination/                 # Bảng điều phối sống (status, ledger, leases, handoffs)
│   ├── STATUS.md
│   ├── TASK-LEDGER.md
│   ├── LEASES.json
│   └── HANDOFF-TEMPLATE.md
├── superpowers/                  # Đặc tả thiết kế gốc & kế hoạch từng bước
│   ├── specs/2026-11-29-ma-giau-lac-design.md
│   └── plans/2026-11-29-ma-giau-lac.md
├── reviews/ma-giau-lac/          # Biên bản review độc lập qua từng mốc (Agent 08)
└── qa/ma-giau-lac/               # Ảnh chụp thực tế, log kiểm thử E2E & báo cáo đóng gói
```

## 3. Nguyên tắc vàng về tài liệu

- **Không để lệch tài liệu – mã nguồn:** Mọi thay đổi lên `src/ma-giau-lac/contracts.ts` phải cập nhật đồng bộ với `ARCHITECTURE.md`.
- **Chỉ ghi nhận bằng chứng thật:** `coordination/STATUS.md` và `qa/ma-giau-lac/` chỉ ghi kết quả lệnh đã chạy thực tế kèm mã thoát (`exit code`), số lượng test và đường dẫn artifact.
- **Một người ghi mỗi tệp:** Kiểm tra `coordination/LEASES.json` trước khi chạm vào bất kỳ tệp nào.
