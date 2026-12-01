## Review — PRE07 (cutscene pointer ownership & synchronous replay focus)

**Scope check:** Changes stay inside `main.ts` (02) and `ui/index.ts` (04) only; no schema/AI/trigger/geometry/render/audio/content/CSS touched. Consistent with STOPWRITE and lease boundaries.

**Root cause verification against attached source (confirmed, not assumed):**
- `begin()` in `main.ts` calls `tryTriggerCutscene(null)` and then unconditionally `canvas.requestPointerLock()` with no guard on `activeCutscene` — matches the claimed bug exactly.
- `beginCutscene()` only does `player.clear(); qHeld=false; clearPeek();` with no `exitPointerLock()` — matches the claimed gap exactly, and `releaseInput()` (already defined) is the correct existing helper to reuse.
- Test 4/5/6 failures all stall on the same `skip-cutscene` button being intercepted by `<canvas>` — consistent with a held pointer lock stealing input.

**P2 focus bug (UI):** Confirmed plausible. `beginCutscene`'s synchronous `try { world.cutscenes.begin(...) } catch { endCutscene(); }` means if `presenter` is absent/throws, `activeCutscene` goes true→false before any `ui.update()` observes it — so UI's `cutscene !== activeCutscene` transition detector never fires, and the existing "focus Resume on cutscene→null while paused" branch is skipped. The `pendingReplayFocus` flag correctly decouples detection from "did I just click replay" rather than "did the UI ever observe an active cutscene," which is the only way to catch same-turn cancellation.

**Risks / ambiguities worth flagging (none block the design, but owners should resolve during implementation, not re-submit for this reason alone):**

1. **Insertion order unspecified** for the new `pendingReplayFocus` check relative to the existing `cutscene !== activeCutscene` transition block inside `update()`. Both orderings converge to the same observable result in all traced cases (double `.focus()` calls on the same element are harmless), but the spec doesn't pin an order — worth QA covering both success-path and synchronous-failure-path replay in the new component test (already planned) rather than leaving it to incidental ordering.
2. **Scope of the added pointerlockchange handler** duplicates responsibility with `player.ts`'s own `document.addEventListener('pointerlockchange', lockChanged)`. Functionally non-conflicting (verified: `lockChanged` no-ops in the exit case triggered by the new handler), but worth an explicit regression assertion that gameplay mouse-look still re-acquires lock normally after a cutscene ends (the plan mentions this as acceptance text but doesn't name the exact test/location — leaves it implicit that QA05's existing regression suite covers it).
3. **"Bổ sung check ... gameplay click canvas dùng lại input bình thường, keyboard Skip vẫn regression"** is stated as acceptance prose without naming which spec file/case carries it. Minor process gap — not a design flaw, but 00/QA05 should make explicit which existing or new test encodes this before marking Gate evidence complete.
4. **`pendingReplayFocus` is set only "before a valid onReplayCutscene call"** (i.e., inside the `id && Object.hasOwn(...)` guard) — correctly excludes malformed buttons, but worth confirming in code review that the flag is set *before* the callback invocation line, not after, since ordering here is exactly what fixes the synchronous-callback race.

None of these require scope changes, new acceptance criteria, or touching files outside the stated leases — they're implementation-detail watch-items for 02/04/QA05 to nail down while coding, consistent with the self-verification rule already in `AGENTS.md`.

**Conclusion: PASS** for PRE07 as written. Proceed to `00` ledger entry → QA RED component test on frozen source → 02/04 implementation per lease order → full checks → freeze2 → QA/root re-verification, per the stated sequence.