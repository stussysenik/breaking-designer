# 04 — Rig · body · world (2026-11-21)

Throwaway HTML prototype. Delete `docs/mocks/2026-11-21-rig3d/` to undo.
No production code touched.

## Question

Can the live 3D workbench from `2026-11-20-dance-workbench-live` be deepened with a
bendable spine, body shapes, and a video → world-coordinate path, without losing
the drag / IK / orbit / scrub interactivity that made the HTML mock better than
the Expo app?

## Build

- 22-joint articulated rig with segment-length constraints and two-bone IK for
  arms and legs. Joints, vertebrae, torso volumes, contact rings, CoM dot and
  world trail are real Three.js meshes, not static boxes.
- Four spine vertebrae (`spineL`, `spineT`, `spineU`, `neck`) selectable and
  bendable, with a per-vertebra angular limit; over-limit drag raises
  `vertebra past limit` on the stage.
- Body presets `Slim` / `Athletic` / `Stocky` plus a height slider. Presets change
  segment lengths, radii and **mass** (not just appearance), so CoM and the
  support verdict recompute from the new body. Bound to `1` / `2` / `3`.
- Motion source `Author` / `Video → world`. The video path samples a 60-step
  world-coordinate track (root x/z + full pose) and drives the figure over time.
  Selected pose, timeline seek, play/pause and the world track all stay live.
- Interactivity preserved from the high-water mark: pointer-drag joints, empty
  space orbits, wheel zoom, arrow nudge, space play, timeline scrub, keyframe
  tween, light/dark, honest `holds` / `slips` verdict from CoM vs contact hull.

## Runtime proof (Chrome, real surface, 1440×900)

Captured with Playwright driving the actual page, zero page errors:

- `joints=22`, `sceneChildren=66` — real geometry in the scene graph
- `dragMoved=0.557` — pointer-dragging `handR` moved it in world space
- `spineSel=spineT` — vertebra selection via inspector sticks
- `bodyDelta=true` — `pelvis.mass` 10.08 kg (Stocky) → 6.56 kg (Slim)
- `source=video → world`, `playheadAdvanced=0.16`, `worldDelta=11.435` — the
  derived track animates every joint, not a frozen pose
- `seekedPlayhead=0.55`, `seekedHandY=0.687` — a timeline seek lands on a
  different, verifiable pose
- `bodyKey=Stocky` — keyboard preset binds through
- `shot.png` (baseline handstand, `holds`) and `shot-video.png` (seeded world
  pose, `flight` / `slips`, Slim, selected vertebra) are captured from Chrome

A self-referential bug in the fixture sampler (`i / CLIP_SAMPLES.length`) collapsed
every sample after the first onto the final pose; it was found by runtime probe and
fixed with a stable sample count. This is why the proof is a running assertion, not
a markup read.

## Honest limits

- Video → world uses a **procedural fixture sequence**, not a pose estimator.
  Loading a clip plays the clip and labels the track as a fixture; no joints are
  derived from pixels. Real estimator input is a later, separate decision.
- Body-shape semantics (mass numbers, which measures a studio would certify) are
  placeholders for owner confirmation. They are internally consistent, not
  validated against a biomechanics source.
- No physics. `holds` / `slips` is a CoM-to-support-polygon test on a static pose;
  it does not claim a real hold, slip or fall.
- No `.move.json` round-trip, no file persistence, no export in this mock.
- The torso volumes are simple ellipsoids; the figure reads as an instrument, not
  a textured character. That is a deliberate scope choice for this step.

## Gate

Production code moves only after the owner says yes against these screenshots.
