I'll review this as a reviewer only — no tools, no file edits.

## Review: MGL-OPENING-VOICE-B1

**Scope check:** This is a bounded, scratch-only audio prototyping proposal — 4 new inference calls on an already-pinned local model, one exact SDK-helper composition call, 4 constant-gain preview copies. No game-source writes claimed, no asset promotion claimed. Judging the technical method only.

### Strengths
- Correctly distinguishes `join_audio_chunks`'s two silence paths (`silence_ps` vs `silence_p`/`crossfade_p`) and states the v3 `infer()` path always uses `gaps_to_silence(gaps)`, not a manual `silence_p` override — accurate per the quoted source (line 648–650). The claim "it does not route `silence_p=0.55` into the v3 pipeline" is correctly used to justify calling the *helper* directly instead of trying to force `infer()` to produce a 0.55s gap.
- `pause_pad_samples`/`join_audio_chunks` semantics ("add zeros only for the missing remainder, no trim/fade") are quoted and used correctly — the proposal's claim that target 0.55s is a *minimum*, not guaranteed-max-0.7, follows directly from this code.
- Explicit STOP conditions (NaN/empty/full-scale/unknown lookup/deadline) and no-retry policy are concretely testable.
- Correctly flags that 1–2 syllable/word chunks are hallucination-risk per `SINGLE_WORD_MAX_FRAMES` cap, and does not try to disable that cap.
- Distinguishes measurement conventions honestly (`edge_silence` default threshold vs. the B0-specific −60dBFS/20ms/5ms window) rather than conflating them.

### Real ambiguities / gaps

1. **`edge_silence` threshold not pinned.** `edge_silence(wav, sr, thresh_db=EDGE_THRESH_DB, win_s=0.01)` — the proposal says it will "measure gaps using the helper's own default `edge_silence`" but never states the actual default `EDGE_THRESH_DB` value. Without pinning this constant in the manifest, the 0.4–0.7s acceptance number is not independently reproducible/falsifiable from the proposal text alone — it needs to be logged as a literal dB value, not just "the default."

2. **Seed determinism caveat undermines the stated nhịp (cadence) goal.** The proposal admits seeds are "best-effort, not bit-exact cross-machine" — fine for scratch, but then §7's acceptance target of 0.4–0.7s gap is stated as if it's a property of the composition logic alone. It *is* actually independent of seed (since the gap is inserted post-hoc by `join_audio_chunks`/`pause_pad_samples`, not by the model) — this is correctly reasoned, but the proposal should say explicitly that gap-timing acceptance does not depend on seed reproducibility, only the per-word audio content does. Minor missing sentence, not a blocker.

3. **"≤120s per call, ≤600s total" has no fallback behavior specified.** If call 2 succeeds but call 3 times out at 118s leaving only 2s budget, what happens to the overall 600s ceiling — is it hard-stopped or does it still attempt call 4? The STOP-on-deadline rule is stated generally but not disambiguated for this partial-budget edge case. Low severity (scratch context), but worth one explicit sentence for the manifest logger to implement correctly.

4. **AnA-alt vs AnA-B0 comparison criteria are listed but not thresholded.** Section 5 says "compare trailing energy, last 20/50ms, last sample, peak/RMS, duration" but sets no numeric decision rule beyond "mark as needs-listen if active at last sample" — this is appropriate for a scratch/pre-audition stage (explicitly deferring to human audition), so this is a reasonable non-gap, not a flaw, given the proposal's own stated epistemic limits (no ASR, no auto-naturalness judgment).

5. **Composition integrity verification method under-specified.** "Verify each raw array is the exact corresponding span of the composition, added spans are zero only" — correct goal, but doesn't say *how* (byte-for-byte slice comparison at computed offsets vs. hash-of-slice vs. visual/energy check). Should specify: slice composition at logged start/end sample indices per source, compare via exact float equality (or bit-identical hash) against the raw source array. This is a one-line addition, not a structural problem.

6. **Scope-creep guard is good but one instruction is slightly underspecified:** "do not call ba vùng năng lượng evidence of exactly three words" — correct caution, but doesn't state what *would* count as adequate evidence that 3 distinct words (not 3 silence-separated garbage chunks) were produced. This is properly deferred to human audition per §7, so acceptable, not a blocker.

### Risk assessment
- No destructive, network, or production-asset actions proposed.
- Sandbox/guard rules (deny-network, deny-write outside scratch, no monkeypatching, localhost-EPERM-probe) are concrete and testable.
- Correctly refuses to let numeric/metric checks stand in for auditory QA — this is the single most important integrity property of the proposal and it is honored throughout, including the final STOP state (`CANDIDATE_NUMERIC_CHECKED_UNAUDITIONED`).
- Correctly treats the Vietnamese literal as unchanged and flags segmentation-into-3-calls as a *method change* requiring separate sign-off rather than silently rolling it under the already-approved full-sentence approval — this is the right call, not an ambiguity.
- Successor-manifest clarification (not assuming historical 47-files/inventory34 still current) is a reasonable, correctly-scoped caveat given the concurrent `core/opening.ts` delta visible in git status; it doesn't claim any write into that area.

### Missing but minor — recommend adding before GO
- Pin the literal `EDGE_THRESH_DB` value into the manifest requirement text (ambiguity #1).
- One sentence clarifying partial-budget behavior at the 600s ceiling (ambiguity #3).
- One sentence specifying the exact composition-integrity comparison method (ambiguity #5).

None of these are structural flaws — they're logging/manifest completeness items that a careful implementer would naturally fill in, but per the stated review bar ("missing testable acceptance criteria") they should be explicit rather than implied.

## OVERALL PASS

The proposal is technically sound, correctly reasoned against the actual pinned SDK source, properly bounded (scratch-only, no promotion claims, honest about audition being unperformed), and its guardrails are concrete and testable. The three gaps noted above are minor manifest-completeness items, not blockers — recommend folding them into the B1 manifest schema before execution, but they don't require another review round.
