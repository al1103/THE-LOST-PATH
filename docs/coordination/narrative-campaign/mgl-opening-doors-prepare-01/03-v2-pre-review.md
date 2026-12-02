Reviewed revised D03 against the pasted core test, tsconfig, and installed Box3 source.

## Evidence checks (confirmed, not assumed)

- **Core test**: `core/door-input.test.ts` fixture (line 16) and the far-leaf case (line 121) both call `createDoor(...)`; there is no manual `DoorRuntime` object literal anywhere in the file. The prior blocker's premise (a hand-built fixture that would break if the interface gained required methods) does not exist. Adding `canPrepareRunPose`/`prepareRunPose` as **required** members of the factory return type cannot break this test, since every call site gets them for free.
- **tsconfig**: `include: ["src/ma-giau-lac/**/*.ts"]`, no `exclude`, so `core/door-input.test.ts` is genuinely inside the typecheck surface the proposal commits to re-running.
- **Box3**: pasted `expandByObject` confirms default `precise=false` takes the `object.boundingBox ?? geometry.boundingBox` branch (computing once if null, then `applyMatrix4`+`union`), and only `precise=true` walks `position` vertices. `doors.ts`'s `refreshCollider` calls `collider.setFromObject(panel)` with no second arg, i.e. `precise=false`, so the constructor's first call already forces `geometry.computeBoundingBox()` once and caches it on that door's own (non-shared) geometry. The readiness query's "geometry/boundingBox already primed, no lazy compute mid-commit" claim is therefore accurate for this code path, not speculative.

## Remaining gaps (non-blocking, worth tightening before implementation)

1. **Null vs. empty boundingBox not distinguished.** The real `computeBoundingBox()` path (not shown here, but standard Three behavior) typically leaves `geometry.boundingBox` **non-null but empty** when a geometry has no position attribute, rather than `null`. The readiness query as specified ("geometry/boundingBox đã có") reads as a `!== null` check, which would pass even on an empty/degenerate geometry. This isn't a D03 regression — door-input.ts's own empty/non-finite-bounds handling is a separate, already-existing concern outside this scope — but the spec should say explicitly whether readiness is only a presence check (`!== null`) or also requires non-empty, so the eventual test author doesn't have to guess.
2. **Module-spy mechanism unverified.** Point 5's plan to `vi.spyOn` `createDoor` from within `world.test.ts` to capture per-leaf runtime instances for the separate-dispose cases depends on Vitest's ESM-to-spy-able-namespace transform working for a named export consumed internally by `world/index.ts`. This is a common and generally workable pattern in Vitest, but it's an implementation-time risk, not a design flaw — flag it so the implementer confirms it works before relying on it structurally.

Neither of these invalidates the design or reopens the original blocker; both are refinements to note in the handoff, not conditions for PASS.

## Verdict

- A02 (optional `GameWorld.prepareRunDoors`) — already PASS (unchanged, separately recorded).
- D03 (required internal `canPrepareRunPose`/`prepareRunPose`, four-file scope, signed-zero table, two-phase validate/commit, false-vs-throw policy, dedicated dispose/readiness test cases) — the concrete consumer evidence and Box3 source resolve the prior blocking concern, and no new concrete defect was found in this pass.

**OVERALL PASS** for the revised D03 proposal as written, with the two clarification notes above to be resolved during actual test authoring (not blocking implementation start).
