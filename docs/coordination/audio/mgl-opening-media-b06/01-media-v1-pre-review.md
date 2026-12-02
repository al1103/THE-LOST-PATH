Reviewing as requested — no tools/edits, text-only analysis against the pasted actual source.

## A02 — Shared types delta

The additive block (`opening?: OpeningMedia` + five result/data types) is clean: no import of `core` into `contracts.ts`, no `GamePhase` touched, existing `GameAudio`/`AudioCueId` untouched, so it won't break current consumers (`audio/index.ts`, `main.ts`, mocks). Minor non-blocking note: `OpeningMediaTimeline.cues` re-declares the three cue-id literals instead of referencing `CutsceneTextCueId`, so the two definitions can silently drift if the cue-id set ever changes elsewhere. Not a correctness risk by itself.

**A02: PASS** (with the type-duplication note as a non-blocking follow-up).

## B06 — Mechanism design

The overall shape (single shared `AudioContext`, generation/token invalidation after every `await`, bounded one-unresolved-pipeline, default-null bundle, logical-not-real cancellation of `decodeAudioData`/`SubtleCrypto`) is sound and correctly respects the facts that Web Audio gives no real abort API and that `decodeAudioData` auto-resamples to the context's rate. However I found concrete problems that need fixing before this is implementable as written:

1. **Factual cap mismatch (will produce wrong tests).** §8 states legacy max is "16+3=19" and the intro text says "cap16cue groups." The actual `audio/index.ts` defines `const REGULAR_VOICES = 14`, and ambience is capped at exactly 3 loops. Real legacy max is **14+3 = 17**, not 19, and opening max stays 4+3=7 (total app max 21, not the implied number). If this isn't corrected, the acceptance tests in §10 will assert the wrong invariant against real code.

2. **Clock terms are conflated.** "`now`" is used both for the 5s *deadline/age* check in `prepare()` (wall-clock, must be `performance.now()` to match the `requestedAtMs` gesture timestamp) and for the playback *epoch/elapsed* math in `arm()`/`sample()` (`AudioContext.currentTime`, a context-relative clock unrelated to wall time). The proposal never states explicitly that these are two distinct, non-interchangeable clocks with their own APIs. Needs an explicit line: deadline/age → `performance.now()`; epoch/elapsed → `context.currentTime`; never mix.

3. **`setPaused(true)` cancel-on-active-media ordering is unresolved against the real guard.** Actual `setPaused`: `if (paused === value) return;` exits before anything else runs. §7 requires that calling `setPaused(true)` while media is armed/playing must cancel media "even if the paused boolean is already true due to caller error" — but the existing early-return guard would silently swallow that call and never reach a cancel step if internal `paused` already equals `true` (e.g., it's `true` by default before the first `setPaused(false)`). This is a genuine race/bug surface (audio could keep playing while caller believes it already paused/cancelled) unless the spec explicitly says the media-cancel check must run *before* the `paused === value` early return. Needs to be a stated code-level acceptance criterion, not narrative prose, plus a dedicated test case (`setPaused(true)` called with internal paused already `true` while media armed).

4. **One-unresolved-pipeline slot has no specified recovery contract.** §5.5: a new `prepare()` call gets `unavailable` if the prior (even logically-cancelled) attempt's promise hasn't settled yet. Since `decodeAudioData`/digest can't be hard-cancelled, a quick cancel→immediate-retry (e.g., Skip then instant Replay, or a fast double Start click) can transiently return `unavailable` for an unspecified, unbounded duration. The proposal says "main has pause/resume recovery, doesn't hold input waiting on that promise" but never specifies the retry/backoff contract main must use, or a bound on how long this window can realistically last. This is a missing acceptance criterion that should at minimum be flagged explicitly as an open item for the C02 integration review, since otherwise 02 could implement either a silent permanent failure or an unbounded retry loop.

None of these are fundamental architecture problems — they're concrete, fixable spec gaps/errors — but as written they would let an implementer build against incorrect numbers or ambiguous ordering and still claim conformance.

**B06: BLOCKED** — fix the cap arithmetic (14/17, not 16/19), make the two clock sources explicit and non-interchangeable, specify `setPaused(true)` must check/cancel active opening media before the `paused === value` early return (with a test), and state the recovery contract (or explicit "unspecified, deferred to C02" acknowledgment with a bound) for the one-pipeline-slot `unavailable` race.

## OVERALL: BLOCKED

A02 alone would pass, but since B06 is the implementation this A02 exists to support, and it carries a factual numeric error plus two correctness-affecting ambiguities, the pair should not proceed to code yet. Resubmit B06 with the four items above resolved; A02 can go forward unchanged.
