# B06 implementation preparation

Scratch only until Root sends A02 typed handoff plus limited-thaw06. No compiler/tests/browser/inference run during preparation. Approved V1e3bf8cdc+V216cd7b41 and actual03-media-v2-pre-review PASS read;04-order read. Production bundle remains null. Do not copy B0/B1/media into game.

Files after GO: audio/index.ts (private bridge + lifecycle hooks), audio/audio.test.ts (legacy assertions plus pause-before-equality fault-double test), new opening.ts/opening.test.ts/opening-bundle.ts. No other production paths.

Test batches: default null/no resource regression; metadata/WAV/hash/decode bounds; dual-clock/5s timer, same-token dedup; cancelled native-promise slot/recovery; atomic-local arm fault cleanup, caps/legacy exclusivity; exact offsets and child half-open boundaries even muted; stale callbacks/cache/graph invalidation/dispose. Only after GO run focused tests -> full typecheck/tests/UI/diff, preserve failures, inspect actual source inventory/hash before and after.

Post-first-green source inspection: preserve timeout/clock-error discriminants if wall/audio validity fails during arm; do not collapse them to media-error after local node rollback. Add explicit corruption/decode/late-dispose boundary fixtures before final full checks. No design/API/scope changes.
