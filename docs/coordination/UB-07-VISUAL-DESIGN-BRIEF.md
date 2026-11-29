# UB-07-VISUAL-DESIGN — worker brief

- **Owner:** worker07, Spatial Layout & 3D Visual Design Specialist
- **Parent / reviewer:** Lead03, Environment
- **Status:** Done
- **Write lease:** `docs/coordination/UB-07-VISUAL-ARRANGEMENT-REVIEW.md` only
- **Dependencies:** Existing 0.3.0 scene, interface, screenshots and published QA evidence; no runtime dependency or source-window change
- **Task:** Diagnose the current “circles and squares assembled together” look and propose a coherent, more convincing 3D environment, object arrangement and visual hierarchy for the Vietnamese rural house at 02:00. Review the current HUD separately because it belongs to Lead04.

## Read-only inputs

- `src/uncle-bay/world/index.ts`, `src/uncle-bay/art/uncle-bay-model.ts`
- `src/uncle-bay/flashlight/index.ts`, `src/uncle-bay/flashlight/geometry.ts`
- `src/uncle-bay/ui/index.ts`, `src/uncle-bay/ui/style.css`
- `src/uncle-bay/contracts.ts`, `docs/coordination/UNCLE-BAY-CONTRACT.md`, `docs/UNCLE-BAY-SPEC.md`, `docs/UNCLE-BAY-PLAN.md`
- Representative existing first-person and UI images in `docs/qa/uncle-bay/`, `src/uncle-bay/ui/images/`, `src/uncle-bay/flashlight/images/`, and `test-results/windows-app/uncle-bay/0.3.0/`
- Existing 3D guidance at `C:/Users/phamt/.codex/skills/3dviz-pro-max/`, particularly object reasoning/craft, design synthesis, and visual inspection. Adapt it to this project rather than imposing a fixed style.

Do not launch or reload a running game or browser; this review must not disturb active QA or alter the frozen scene. Review saved evidence and source only.

## Acceptance criteria

1. Separate observed evidence from interpretation. Rank the main visual causes (for example silhouette and proportions, repetitive primitive construction, missing structural joins/thickness, placement/support, material response, dark exposure/light hierarchy, camera/framing, and flat HUD treatment) only where the actual code or screenshots support them.
2. Propose one cohesive visual direction suited to a Vietnamese rural family home at 02:00 and the current Three.js/offline constraints. Avoid generic “add realism” or “add more detail”; explain the form/material/light choices and why they fit.
3. Give a zone-by-zone placement/layout proposal for the living room/altar, bedroom, kitchen, storage, and porch/courtyard. Identify player route, focal points, functional groupings, sensible spacing, contact/support, interaction visibility and clearance risks. Do not alter gameplay anchors in the proposal without explicitly flagging contract/QA impact.
4. Give a short prioritized implementation queue. Separate environment/props (03), actor factory (02 under03 only if genuinely needed), hand/flashlight (04), and HUD/UI (04); identify exact files/owners and what evidence should validate each proposed change. Keep it bounded and do not propose broad rewrites as a default.
5. Include a compact visual target description for an overview and one representative close view, plus a checklist for consistent geometry/material/lighting/UI review. No mock screenshot is required.

## Deliverable and limits

Write the review only to `docs/coordination/UB-07-VISUAL-ARRANGEMENT-REVIEW.md`. No source, UI, tests, QA artifacts, screenshots, assets, other docs, browser/game state, build/package output, dependency or network changes. Do not claim that a proposed design is implemented or validated in a fresh render. Report incomplete input or uncertain observations plainly, then hand off to Lead03 for review and coordination with Lead04.
