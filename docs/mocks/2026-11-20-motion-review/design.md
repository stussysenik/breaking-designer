# Design verdict — motion review mock (2026-11-20)

**Ask served** — the owner asked to *watch "some realistic animated motion"* across bodies,
styles and extremes, *with timing + music*, and to keep it as another HTML in `docs/mocks/`
so the idea can be seen growing.

**What this is** — a self-contained watch surface: a 3D rig plays six breaking / hip-hop /
flexibility moves, four body types and three range settings, joint-limit clamping, a head
trail, orbit/zoom, an 8-count timeline with beat grid, and a WebAudio beat (kick/snare/hat/bass)
locked to one BPM clock. Procedural animation, **explicitly labelled "procedural · not mocap"**.

**Verdict — YES, with honest limits.** Motion reads as human enough to evaluate weight, arcs
and contact. It is not captured data and makes no such claim.

## Grounding

Techniques come from `docs/research/` (three cited notes; consolidated in `RESEARCH.md`):
end-effector fidelity as the primary objective (DeepMimic / EDGE), planted-hand contact
lifecycle, spline spine from a few controls, anticipation + eased arcs, 2–4 frame overlap.
Numbers shown in the Demand panel are from the biomechanics note: shoulder 170–186°,
wrist 90°, hip 130°, spine 60°. Tempos 80–108 BPM sit inside the 110–130 breaking range
at the slow/teaching end.

## Bugs found by browser capture, not by reading

- **Rig children stored objects, not names** — `walk()` indexed `RIG[object]` and the render
  loop died after one frame. Fixed: store names. Evidence: one `TypeError ... reading 'a'`
  in CDP, zero after.
- **Root rotation applied twice** — root's 180° flip was passed as the parent quaternion
  *and* applied as the local rotation, cancelling to identity; every move rendered upright.
  Fixed: pass identity for the root. Evidence: head/hand/foot Y before `1.67 / 1.93 / 0.22`,
  after `0.43 / 0.17 / 1.88` — a real handstand.
- **Support contacts floated** — handstand/windmill hands 12–17 cm above the floor, footwork
  and top rock 4–5 cm, so the stance indicator lied. Fixed: calibrated root heights per move.
  Evidence: handstand hand `0.167 → 0.017 m`, footwork foot `0.104 → 0.084 m`, stance now
  reads `hands` / `feet` correctly with contact rings.
- **Negative beat readout** during the 60 ms audio lead-in (`-0.08`). Fixed: clamp to 0.

## Verdict evidence

Headless Chrome, SwiftShader WebGL, 1440×900: module ready, WebGL context live, six
generators finite across the phrase, body/range switching clean, play advances the clock,
**zero console errors** after fixes.

- `shot.png` — Handstand freeze, Learner / Natural
- `shot-flexible.png` — Back bridge, Flexible / Extreme
- `shot-playing.png` — mid-phrase after play

## Honest limits

- **Not mocap.** No real clip plays here. `file://` blocks `fetch()` of remote (CORS) and
  sibling (file://) motion files; playing a real clip needs BVH embedded as text through
  `BVHLoader.parse()`. Source options and licence terms are in `docs/research/`.
- Procedural IK/FK, not a physics solver. Stability is not simulated; joint limits are
  clamps, not a validated dynamics check.
- Music is synthesized, not detected — there is no external file or mic signal to detect.
  The 8-count grid is the source of truth.

**Still gated** — production code and the task ledger open only on owner yes against the
captured screenshots. This is a review surface, not production.
