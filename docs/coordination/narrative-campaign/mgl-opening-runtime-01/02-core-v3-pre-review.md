## Review: Pure Opening Controller Design (v2 + v3 clarification)

**Scope confirmed:** `core/opening.ts`/`core/opening.test.ts` only, four exports, no cross-boundary imports, no activation claims. Reviewing as a technical reviewer only — no file/tool/test execution claims.

### Resolution of prior BLOCKED issues

**1. Precedence exhaustiveness (previously missing).** The R0–R12 routing table now covers every `(state, event.type)` pair without gaps:
- `request` in any non-idle state → R1 (busy), including returning — correctly closes a gap v2 left open (what happens to a `request` while `returning`?).
- Non-request events are fully partitioned by token validity (R5), idle-vs-stale (R6), token mismatch (R7), and the returning-specific ACK/duplicate-end cases (R8/R9).
- R11 (`restored` sent before `return` was emitted) closes a real hole: without it, a buggy caller could forge early restoration and the controller would have no defined response.
- I traced several multi-condition cases (bad body + busy, bad metadata + bad plan, mismatched-token tick with NaN, duplicate end with corrupt payload) through the table and each terminates at exactly one row — no case falls through un-routed or hits two rows simultaneously.

**2. `lastNowMs` initialization (previously missing).** §4 now pins it unambiguously: `lastNowMs = request.nowMs` at R4, not `requestedAtMs`, with a worked example (`requestedAtMs=0, nowMs=4000 → lastNowMs=4000`) and an explicit statement of the wrong alternative (seeding from `0`) and why it's wrong (spurious frame-gap). This is testable as written.

**3. C-table (C0–C11) resolves the issue-domain ambiguity from v2's blanket "invalid branches ⇒ empty effects" line.** v3 explicitly splits `invalid-event` into two distinct outcomes — no-op (R0/R5/R11/C0) vs. a safety `return` with `clock-error` (C2) — and states this plainly rather than leaving it inferable. That was the right fix since v2's blanket statement textually contradicted the clock-error transition.

### Residual items (non-blocking, worth tightening before/while writing tests)

1. **Asymmetric boundary operator at the 5000ms prepare-timeout gate.** C6 uses `tick: age >= 5000` but `media-ready: age > 5000`, so a `tick` and a `media-ready` arriving at the identical age (5000) resolve oppositely (timeout vs. accepted). This is stated consistently in both the C-table and the boundary-test table, so it's not a contradiction — but it's an easy off-by-one to get wrong in implementation. Recommend the test file assert both operators explicitly at `5000` and `5000.001` for *both* event types (the current boundary table only gives one example each), rather than relying on prose.
2. **C5 vs. C6 ordering is sound but implicit.** Any event age `>30000` necessarily also satisfies C6's `>=5000`, so table order alone (C5 before C6) is what makes `start-budget-exceeded` win over `prepare-timeout` in that overlap — correct, but worth one explicit boundary test (age exactly 30000 vs 30000.001 while also preparing-timed-out) since no existing row in the boundary table exercises that specific overlap.
3. **R2 vs. C6 zero-margin edge.** A request accepted at exactly the R2 boundary (`now - requested = 5000`) can be timed out by the very next `tick` carrying the same `nowMs`, since C6 is inclusive. This is intentional per the design and is called out in prose, but it means "accepted" and "already expired" can coincide at a single timestamp — flag this explicitly in a test name (not just as a side effect of another boundary test) so it reads as intended behavior rather than a bug when someone reviews the suite later.

### Conclusion

No unresolved exhaustiveness gaps, no re-introduced contradictions, and both defects that caused the prior BLOCKED verdict (missing precedence closure for `returning`+`request`/`restored`-before-return, and unspecified `lastNowMs` seed) are now concretely fixed with worked examples. Remaining points above are implementation-risk notes to encode as explicit test cases, not specification defects.

**OVERALL PASS** for this exact pure scope (declarations/semantics only — no code or tests exist yet).
