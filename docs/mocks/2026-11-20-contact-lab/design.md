# Design verdict — Contact Lab mock (2026-11-20)

**Ask served** — the owner's correction: *"Well but did you build the next iteration??"*
The progression gallery was a page **about** the growth, not the next step of it. This is the
next step of the designer itself, kept as another throwaway HTML in `docs/mocks/`.

**What this is** — the same move on **four bodies at once**, one clock, with planted limbs
pinned through `plant → hold → release`. A per-body readout reports support drift in **cm**,
measured after root correction, not asserted. Six moves, three ranges, tempo, an 8-count
transport, synthesized click clock. Procedural, explicitly labelled **"procedural · not mocap"**.

**Verdict — YES, with honest limits.** Watching four bodies against the same clock makes
leverage and proportion differences legible in one glance. Pinning is a correction, not a
solution — the drift number is allowed to fail and does.

## Progression over motion-review

- **Four bodies, one clock** replaces single-body switching — Learner / Compact / Long /
  Flexible render side by side, so the same move reads across bodies without a mode change.
- **Contact pinning** replaces keyed supports — a planted hand keeps its world target while
  the body moves; root X/Z is corrected toward the mean planted-limb error each frame.
- **Drift in cm** replaces a pass/fail claim — the residual after correction is shown, colour-
  coded green under 1.5 cm, amber under 4 cm, orange beyond.

## Grounding

Contact lifecycle and end-effector fidelity come from `docs/research/` (cited notes,
consolidated in `RESEARCH.md`): planted-hand contacts as the primary objective, `plant → hold
→ release` phases, soft pinned targets. The 8-count clock stays the source of truth; music is
locked to it.

## Verdict evidence

Headless Chrome, SwiftShader WebGL, 1440×1100: module ready, WebGL context live (1190×466),
four rigs render, six generators finite across the phrase, contact schedules switch correctly,
all drift and offset values finite, root offsets stay inside the ±0.32 m clamp, play advances
the clock (beat 3.92 after 1.1 s), **zero console errors**.

- `shot.png` — Handstand freeze, Natural, four bodies, both hands pinned, 0.0 cm drift
- `shot-windmill.png` — Windmill, alternating hand schedule (hdL early, hdR late) in the contact lanes
- `shot-extreme.png` — Flare, Extreme range — drift honestly climbs to 21–25 cm (orange), the pin cannot fully hold
- `shot-playing.png` — mid-phrase after play

## Honest limits — measured, not hidden

- **Pinning is root X/Z correction clamped to ±0.32 m** — not IK on the limb chain, not a
  physics solver. Y is not solved. When a generator swings the body far (flare / bridge at
  extreme) the drift readout rises to 15–25 cm and turns orange: the pin is visibly losing
  the fight. That failure is the point of the instrument — it is not painted over.
- Handstand holds both hands sub-centimetre (0.2–0.7 cm across the cycle) because its root
  stays near the target; windmill / footwork / toprock alternate or hold feet and read near
  zero where the root is stable.
- **Not mocap.** A real clip needs embedded BVH (`BVHLoader.parse()`); `file://` blocks
  `fetch()`. Music is a synthesized click, not detected audio.

**Still gated** — production code and the task ledger open only on owner yes against the
captured screenshots. This is a review surface, not production. Delete the folder to undo.
