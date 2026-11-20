# DESIGN.md — 3D Dance Workbench

Design brief for the 3D biomechanics dance designer. Status: direction corrected to 3D by owner; feasibility reviewed 2026-11-20; awaiting owner confirmation. The plan is the deliverable before code.

## Context

One jointed 3D figure with an articulated backbone, posed by moving individual points, with honest physics and friction. Upside-down breaking moves included. The same workbench scales to full multi-dancer choreography. Biomechanics is a hard constraint: joint limits, mass distribution, center of mass, a support base that moves from feet to hands mid-move, and a spine that bends and twists within coupled anatomical limits.

Authored keyframes drive the rendered stage. Physics simulates a preview and validates against the invariant set; it never authors or mutates keyframes. Dynamic moves (windmills, flares) are authored as a trajectory plus coarse contact anchors and control inputs (momentum, friction); the validator replays them to confirm the path is dynamically plausible. Rejected: pure physics ragdoll — emergent, playful, but not repeatable enough to plan a routine. Rejected: injecting momentum as the source of rendered motion — that makes simulation the source of truth and breaks determinism.

Build is staged, not simultaneous. Correctness of the plan is the first milestone: invariants are stated with tolerances and checkable before any layer is implemented. "Formal verification" means a precise checkable spec plus executable assertions — not a mathematical proof of contact dynamics, which is out of scope.

```mermaid
flowchart TD
    A[Skeleton: rigid segments, joint graph, segmented spine, per-dancer masses, coupled limits] --> B[Pose at time t]
    B --> C[Move: keyframes + contact anchors + control inputs]
    C --> D[Choreography: timeline, one or many dancers]
    B --> E[FK + constrained 3D IK]
    H[Workbench UI: 3D stage, inspector, timeline] -->|drag intent| E
    E --> B
    C -->|interpolation drives render| F[3D stage viewport]
    D --> F
    C -->|authored data| G[Physics preview simulation]
    G --> V[Validator V1–V7 with tolerances]
    V -->|holds / slips / falls / infeasible| F
    V -.->|never writes| C
```

## 1. Feature Summary

A precision workbench for designing dance moves on a biomechanically constrained 3D figure with a real backbone. A learner drags a hand and sees a valid pose; a studio authors a repeatable routine with physics validation and multi-dancer playback. The figure and its motion carry the expression; the interface stays quiet.

## 2. Primary User Action

Move a joint or a vertebra, see the figure obey anatomy and physics, then keep that pose as a keyframe. Everything else extends this one loop.

## 3. Design Direction

Light neutral workspace, paper-like, inset darker 3D stage. Instrument, not game. Chrome is monochrome and dense; the figure, contact points, and stability state are the only colored things. References: a drafting table, a motion-capture lab readout, a piano-roll timeline. Anti-references: game UI, toy sliders, dark neon dashboards. Theme chosen for bright-room legibility and low GPU cost.

## 4. Layout Strategy

60/30/10.

- **60 — Stage.** 3D viewport with figure, ground plane, contact points, center-of-mass marker, support polygon. Largest, quietest surface.
- **30 — Controls.** Inspector for the selected joint or vertebra (angle, limit, mass), move palette, physics values (friction, gravity, motor stiffness).
- **10 — State.** Timeline across the bottom: keyframes, playhead, named-move blocks, stability verdict, playback state.

Top chrome is a thin row: figure name, mode (Pose / Simulate / Play / Scrub), undo/redo. Progressive disclosure: learner sees one figure and a handful of named moves; studio expands timeline detail, physics values, and the dancer rail.

## 5. Key States

- **First run** — figure already standing in a neutral pose; one visible affordance: drag a hand or foot. No blank canvas, no tutorial.
- **Posing** — joint and spine handles visible; selected element shows its angle and limit; previous pose as a ghost.
- **Simulating** — motors active; figure settles or falls; COM and support polygon live.
- **Unstable** — named cause, not just red: "COM outside support — handstand will fall", "knee 12° past extension", "infeasible — reach + planted foot + spine range conflict".
- **Playing / Scrubbing** — keyframes interpolate; physics preview runs; playhead drives the stage.
- **Momentum move** — contact anchors and control inputs (momentum, friction) shown on the timeline; validator reports whether the authored path holds.
- **Multi-dancer** — N figures on a shared stage; dancer rail selects; group and individual playback.
- **Empty / error** — no saved moves yet: "Drag a hand or foot to pose". Solver non-convergence: name the joint and the constraint.

## 6. Interaction Model

- Drag end-effectors (hands, feet, head) → constrained 3D IK with joint-limit projection.
- Drag interior joints (knee, elbow, pelvis) and spine vertebrae → soft constraints respecting bone lengths and coupled flexion limits.
- Drag changes the value live; the handle shows the value it holds.
- Ground friction is a visible per-contact value; contact state shows `feet` / `hands` / `mixed` / `flight` as support transfers feet → hands mid-move.
- Named breaking moves (handstand, freeze, windmill, flare, top rock, footwork) load an editable starting pose plus contact anchors.
- "Test" runs physics validation on any pose and returns a named verdict; impossible poses are flagged `infeasible`, never silently accepted.
- Every state reversible, including back to factory.

## 7. Content Requirements

Noun-based, ≤2-word commands. No second person, no apology.

- Chrome: `Pose`, `Simulate`, `Play`, `Scrub`, `Friction`, `COM`, `Support: hands`, `Stability`
- Verdicts: `holds`, `slips`, `falls`, `infeasible`, `knee 12° past extension`
- Empty: `Drag a hand or foot to pose`
- Move names: `Handstand`, `Freeze`, `Windmill`, `Flare`, `Top rock`, `Footwork`
- Dynamic ranges: 1 figure to ~8 dancers; 1 move to a full routine of hundreds of keyframes; partner contact deferred to the choreography stage

## 8. Recommended References

- `spatial-design.md` — stage / inspector / timeline layout, gutters, density
- `interaction-design.md` — drag, keyboard stepping, focus, feedback
- `motion-design.md` — playback and stability transitions
- `color-and-contrast.md` — OKLCH state colors, light workspace contrast
- `typography.md` — fixed-rem scale for product UI

## 9. Decisions & Open Questions

Decisions:
- Render stack: Three.js, WebGL baseline with optional WebGPU backend — cheap-device support first
- Physics: Rapier3D, validation-only; authored keyframes remain the rendered source of truth
- Support base: contact state machine (`feet` / `hands` / `mixed` / `flight`), not a binary flag
- "Formal verification": precise checkable spec V1–V7 in `CAPABILITY-MAP.md` + executable assertions; proof of contact dynamics out of scope

Open:
- Export target: joint-angle JSON, choreography file, or video?
- How much of the move library ships at v1?
- Touch-handle size and stage scaling on phones?
- Per-dancer mass table source and per-dancer scaling UI?

## Next Gate

Owner review of this brief, the corrected invariant set in `CAPABILITY-MAP.md`, and the reconciliation of keyframes vs momentum. Then a throwaway mock at `docs/mocks/2026-11-20-dance-workbench/`. Production code waits for the yes against the proof of the plan.
