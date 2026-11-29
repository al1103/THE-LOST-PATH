# TASK LEDGER — BUILD0.2.0 / ORCH-001

Status chỉ dùng Backlog / Ready / In Progress / Blocked / Review / Integration / Done. Progress note lưu mốc/module/evidence, không thay enum. Parent là accountability, không phải dependency. Một active parent mỗi Lead; child issue không là task độc lập chạy chồng.

Deps dùng task ID chính xác, thể hiện đầu vào để nghiệm thu/tích hợp. Phần chuẩn bị độc lập và interface đã published được làm song song trước khi toàn bộ parent dependency Done; root release chỉ qua khi stable gate đủ.

| ID | Parent | Owner | Files | Deps | AC | Deliverables | Status | Progress note |
|---|---|---|---|---|---|---|---|---|
|V2-00-COORD|—|00|TEAM.md; agents.json; docs/coordination/**|—|Dispatch/read/review five existing owners; maintain leases and milestones.|Briefs, reviews, status, accepted handoffs|In Progress|Chief coordinates current V2; no new sessions.|
|ORCH-001|V2-00-COORD|00|ORCHESTRATION.md; TEAM.md; agents.json; docs/agents/**; docs/coordination/TASK-LEDGER.md; docs/coordination/LEASES.json; docs/coordination/STATUS.md; docs/coordination/ORCH-001-validation.json|—|Same six UUIDs/leases; formal status/dependency DAG; Lead duties; JSON validation.|Governance docs and validation report|Done|Review amendments validated; see ORCH-001-validation.json.|
|V2-02-CONTRACT|V2-02-GAMEPLAY|02|src/contracts.ts; docs/coordination/V2-CONTRACT.md|—|Exact V2 types, IDs, surfaces, events, save/endings; consumer GO.|Published contract and exact delta ledger|Done|00 read and released consumers; additive changes stay leased to02.|
|V2-01-CANON|—|01|src/content/chapters.ts; docs/chapters/**; docs/game-design/**|V2-02-CONTRACT|Twelve new canon chapters/A–H and honest beat-to-action evidence mapping.|Content, dossiers, matrix, action-shot handoff|Done|Chief accepted data/docs;27content pass; exact scheduling fixed02; runtime beat evidence staysQA.|
|V2-02-GAMEPLAY|—|02|src/main.ts; src/core/**; src/player/**; tests/state.test.ts|V2-02-CONTRACT, V2-01-CANON|Physical/stealth causality, sequence, save2, manual wake, three endings/credits/postcredit/loop.|Runtime, regressions, stable source|In Progress|Core36 regressions/type0 reported; media module proof; world integration active, station/runtime bugs pending.|
|V2-03-WORLD|—|03|src/world/**; assets/**|V2-02-CONTRACT, V2-01-CANON|Readable twelve spaces, reachable props, real surfaces/void/water/mirrors, actors and cinematic actions.|Builders, world export, scene tests, captures, gaps|In Progress|V2 export/city render actual; collider002 fixed; station import,7TS errors and city visual states pending.|
|V2-04-PRESENTATION|—|04|src/ui/**|V2-02-CONTRACT|Snapshot/callbacks, accessible HUD/choices/credits/postcredit/loop, focus/settings/reduced motion.|UI/checker/INTEGRATION-V2 and screenshots|Done|Module accepted, owner idle; actual game journey belongs QA. Visual/audio direction/spec lead; source audio remains03.|
|V2-05-QA|—|05|tests/content.test.ts; tests/e2e/**; playwright.config.ts; docs/qa/** except root release reports; README.md|V2-01-CANON, V2-02-GAMEPLAY, V2-03-WORLD, V2-04-PRESENTATION|Actual new twelve-chapter input journey, earned profiles, three endings/postcredit/loop, retry/reload and causal regressions.|Tests, logs, coverage, README, QA handoff|In Progress|City wake actual passed; route journal-close under trace; new journey0/12; station runtime pending; same UUID.|
|V2-QA-001|V2-02-GAMEPLAY|02|src/main.ts; tests/state.test.ts; tests/e2e/v2/controls.spec.ts by05|—|Unfocused game keys stay paused; focused Resume retains native Space/Enter.|Audit correction and native keyboard evidence|Done|Closed-as-invalid fixture; corrected pause and native Resume checks passed. Unnecessary capture guard removed.|
|V2-QA-002|V2-03-WORLD|03|src/world/scene-kit.ts; tests/e2e/v2/world.spec.ts by05|—|Translated/rotated parent mesh matches Box3 world bounds.|Transform regression RED→GREEN and05 retest|Done|16.9257m offset fixed;05 targeted retest1/1 passed. No city-navigation claim.|
|V2-ROOT-RELEASE|—|root|package/config; electron/**; scripts/**; build/**; dist/**; release/0.2.0/**; root release reports|V2-01-CANON, V2-02-GAMEPLAY, V2-03-WORLD, V2-04-PRESENTATION, V2-05-QA|Root-only build, correct0.2 offline fresh start city1, installer/hash, untouched0.1.|Windows installer, manifest, binary/visual evidence|Blocked|Foundation ready; no production build until source-stable gate.|

|V2-QA-003|V2-03-WORLD|03|src/world/builders.ts;src/world/index.ts;05 owns world.spec.ts|—|All city mandatory/optional targets have physical body clearance and line of sight; readable real route.|Geometry/collider fix and05 actual-input/anchor retest|Ready|700+ samples: corridor/doc2 zero approaches; buried spire/highrise; city-anchors-first.log; runtime blocker.|

## Dispatch
Lead đề xuất subtasks gồm parent/owner/files/deps/AC/deliverables/checks/risk. Chief đọc idle và xác nhận lease trước task mới, ghi ID/brief rồi gửi đúng UUID hiện có. Các task trên là chuẩn hóa việc đã giao, không tái dispatch. ORCH-001 là child Done của V2-00-COORD; không thêm active parent.

## Mốc
M0/M1 đạt; M2 actual new world/city→station còn chờ; M3 stable và M4 journey/endings/packaged0.2 chưa đạt. Module Done không thay full game verified.

