# Design — 2026-11-20 dance workbench mock

Throwaway interaction prototype. Question answered: **what should the workbench look like, and how big is the system?** Three structurally different variants on `?variant=A|B|C`, switchable from the floating bottom bar. `?variant=C&sys=1` opens the system-scope overlay. Delete this folder to undo.

No production files created. Nothing here is imported by the build.

## Variants

- **A — Instrument** (`shot-A.png`): light chrome, inset dark stage, inspector right, timeline bottom. Reads as a precision tool. 60/30/10 split: stage / inspector + timeline / state. Recommended base.
- **B — Studio wall** (`shot-B.png`): full-bleed dark surface, move palette as a left rail, inspector floating right, timeline as a bottom strip. Reads as a studio instrument a dancer can use standing at a wall. Body-first density; chrome recedes.
- **C — Blueprint** (`shot-C.png`): light paper, system map pinned left (modules, invariants, sizes), inspector right, light stage. The "how big is this" view as the default frame. Best for owner review of scope, not for daily posing.

Variants disagree on structure, not colour: different grid, different primary affordance, different information hierarchy. Shared logic is the figure renderer and state object only.

## Verdict

Keep **A as the layout base**, steal **B's full-bleed dark stage for the posing surface** (the figure reads better with no surrounding chrome), and keep **C's system-map panel as a toggle** rather than a default column. Why: the daily job is precise posing; scope is a reference view, not a workspace.

Not yet owner-confirmed. Production code stays gated on owner review of these screenshots.

## What the mock proves

- Joints and vertebrae are directly draggable; angles clamp to declared per-joint limits with a visible reason.
- Arrow keys step 1°, shift-arrow 5°, space toggles playhead.
- Move palette switches authored keyframe presets (Stand, Handstand, Freeze, Windmill, Flare, Top rock, Footwork).
- Support state switches feet → hands → mixed; COM/ZMP readout and holds/slips verdict update live.
- Dancer count 1 / 2 / 4 / 8 renders multiple figures — the choreography scale is visible, not asserted.
- Timeline shows keyframes, moves, contact anchors, playhead.
- System scope: 7 modules, 8 invariants, 6 horizons, 0 production files.

The figure is a **flat projection** of the 3D rig in this mock. Production is Three.js WebGL with a segmented spine; the projection is a deliberate cost cut for the throwaway, not a design decision about dimensionality.

## Captures

`shot-A.png`, `shot-B.png`, `shot-C.png`, `shot-system.png` — all from real Google Chrome headless at 1440×900, same viewport and same initial state (Handstand, Pose, hands support, 42% playhead). Interaction test via Chrome DevTools Protocol: 8 scenarios (initial render, move click, dancer count, variant switch ×2, system overlay, joint drag, keyboard step) — all pass, zero console errors.
