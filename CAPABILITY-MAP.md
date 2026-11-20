# Capability Map: 3D Dance Workbench

| Module id | Responsibility | Depends on |
|---|---|---|
| skeleton | 3D rig — rigid segments, joint graph, segmented spine, per-dancer mass table, coupled anatomical limits | — |
| posing | Constrained 3D IK and direct manipulation of joints and vertebrae; infeasibility detection | skeleton |
| physics | Validation simulator — gravity, friction, contacts, self-contact, joint motors; reads authored motion, never writes it | skeleton |
| validator | Invariant checks V1–V7 with tolerances; emits `holds` / `slips` / `falls` / `infeasible` + named cause | skeleton, physics, timeline |
| timeline | Authored keyframes, interpolation, contact anchors, control inputs, named moves, counts | posing, validator |
| stage | 3D viewport, camera, handles, contact-state visualization, multi-dancer scene, rendering | skeleton, timeline |
| choreography | Multi-dancer arrangement, counts/music sync, group playback, export | stage, timeline |

Build order: skeleton → posing + physics → validator → timeline → stage → choreography

## Model decisions

- **Authored motion is the rendered truth.** Keyframe interpolation drives the stage. Physics simulates a *preview* and validates; it never writes keyframes. This resolves the keyframe-vs-momentum conflict: momentum and contact anchors are authored control inputs the validator replays, not a competing source of motion.
- **Support is a state machine, not a boolean.** Contact states: `feet`, `hands`, `mixed` (transfer), `flight`. A polygon is built from the active contact set; friction is per-contact.
- **Continuous contacts (flares, windmills)** are simulated as continuous sliding contact; the "schedule" marks coarse anchors only, not every contact sample.
- **Self-contact** lives in the physics module for fold moves (freezes, windmills).
- **Rendering stack:** Three.js with a WebGL baseline and optional WebGPU backend (cheap-device support first). Rapier3D runs validation physics only.
- **Mass/CoM:** per-segment anthropometric table with a per-dancer scale factor. "Precise" means *for the configured dancer*, not a universal human.

## Verification Contract

"Verify the plan" means: every invariant below has a state model, a predicate, a tolerance, a check method, and a failure action. This is a checkable spec, **not** a mathematical proof of contact dynamics — formal verification of hybrid systems with impacts and friction is an open research problem and is out of scope. Behavioral correctness is checked by executable assertions once code exists; internal consistency of this spec is checked by review (adversarial pass, 2026-11-20, 17 findings).

Provisional tolerances (calibrated in `skeleton`): ε_len 0.5% segment length · ε_ang 2° per joint · ε_pen 2 mm · ε_self 2 mm · ε_traj 5° joint-angle deviation · ε_det 1e-4 same build.

| id | Invariant | Predicate | Check | On failure |
|---|---|---|---|---|
| V1 | Segment length | each rigid segment length drift ≤ ε_len after solve | per-frame length assertion | reject solve, re-project |
| V2 | Joint range, coupled spine | per-joint within range; cumulative flexion/extension/twist within the dancer's arc; overshoot ≤ ε_ang | limit projection + cumulative arc check | flag `infeasible`, name joint/constraint |
| V3 | Stability (replaces CoM polygon) | static: ZMP incl. angular-momentum derivative inside support polygon + margin m; dynamic: simulated path within ε_traj of authored path and contact order matches schedule | validator verdict | flag `slips`/`falls` + cause; keyframe kept, flagged |
| V4 | Contacts | impulse inside approximated friction cone within solver tolerance; penetration ≤ ε_pen; CCD on handstrikes | contact report | flag `slips`, name contact |
| V5 | Replay determinism | same authored data + fixed dt + seed on same build → identical keyframe playback; physics preview within ε_det | recorded-run comparison | flag build/seed drift |
| V6 | Authorship | validator/physics never mutate authored keyframes | immutability check | fail loudly |
| V7 | Self-contact | no inter-segment penetration > ε_self in fold moves | self-contact report | flag `infeasible` |

Composition: V1–V7 hold per dancer. Inter-dancer contact adds a V8 contact invariant when partner work enters scope (choreography stage).

Cross-device bit-exact physics replay needs a fixed-point core — out of scope. Authored keyframe playback is exact because it is interpolation, not simulation.

Data flow diagram: `DESIGN.md` → Context.
