# UB-05-SAVE-PREFIX-AUDIT — independent test-only audit

User requested a meaningful independent QA task during03 B. Inspection found existing content tests cover data/reference/ending validation, while state tests cover one generic save and an uninterrupted75-step preflight. They do not exercise save serialization/restore across every settled authored step.

Owner05, parent UB-05-QA. Inputs UB-01-CONTENT and UB-02-CONTRACT are published/frozen. Only write tests/uncle-bay-save-prefix.test.ts plus docs/qa/uncle-bay/save-prefix-audit.log and save-prefix-audit.json. Existing UB-05 effective writer lease applies; no runtime lease change. No world/rig/UI/main/content source writes or native/profile mutation.

## Invariant and acceptance

-Start from createState and run actual Rules/public state actions through current NIGHTS/EVIDENCE, with explicit mocked perception as a COMPONENT fixture. Reuse existing preflight action/dwell pattern; do not create a new framework or rerun that existing test just for this audit.
-At each settled authored prefix, serialize makeSave→JSON→parseSave; it must accept and exactly preserve checkpoint night/stage/completed/inventory/evidence/flags/doors/lights/drawers/torch/figure. Include night boundaries and final ending. Report actual checkpoint counts/IDs, not an invented pass count.
-Continue the parsed checkpoint using a new Rules instance WITHOUT replaying night.start, proving the remaining authored chain can still progress. Transient phase is excluded from save by design: component reconstruction may retain/infer phase explicitly, but do not claim this proves main/UI Continue. Public actions only; no seeding truth/key/evidence/completed/stage to bypass story.
-No localStorage/storeSave/browser/earned-profile writes. Do not import createWorld or depend on03 B. The audit is different from06 subjective story review, the existing reference tests, and actual native12-night acceptance.
-Read back the file, run only the new targeted Vitest test and needed scoped typecheck. Preserve log and concise JSON summary including exact commands/exits/scope/remaining limits. If a real schema/rules failure occurs, report to00/02; do not fix owner source or alter canonical content to make it pass.
-Native N3 remains HOLD pending03 B. If source GO arrives before audit finishes, report current safe boundary; do not leave a syntactically broken test or delay critical native journey for extra polish. No broad old-stage reruns/build/new agents.
