# Design — 2026-11-20 live workbench mock

Throwaway, operable prototype. **Question:** can a segmented 3D figure be posed
by dragging joints and vertebrae inside the instrument chrome, and do breaking's
upside-down positions read at a glance?

Two chrome variants on `?variant=A|B`, switchable from the floating bottom bar
and `←`/`→`. Both share the same rig and drag behavior.

- **A — Workbench**: light chrome, inset dark stage, inspector right, timeline bottom.
- **B — Studio wall**: full-bleed dark stage, move rail left, inspector floating right.

The rig is a **world-position skeleton with length constraints**, not a physics
solver — a deliberate mock shortcut. Poses are fixtures; stability is a coarse
preview, labelled `fixture · preview` in the chrome. Nothing here is imported
by a build. Delete this folder to undo.

## Build slices

1. Stage, camera, light, rig, stand pose — captured (`shot.png`)
2. Joint dragging, 2-bone IK, coupled spine bend, orbit — captured (`shot-drag.png`)
3. Move fixtures, support state, stability preview, timeline, both chrome variants — captured (`shot-A.png`, `shot-B.png`)
4. Interaction run in real Chrome, verdict recorded — done

## Verdict — question answered: YES

Driven in headless Chrome with software WebGL at 1440×900. Evidence:

- **Rig poses by dragging.** Dragging `handR` shifts the arm and tilts the torso;
  CoM readout moves `0.00 → 0.02`; stability flips `holds → slips`. Real feedback, not a static picture.
- **Upside-down positions read at a glance.** Handstand, Windmill, Flare all load
  with hands on the floor (blue contact rings), head low, legs up. Distinct silhouettes.
- **Support state + stability respond.** Six fixtures load without error:
  hand-supported (Handstand/Windmill/Flare) vs feet-supported (Freeze/Top rock/Footwork);
  `support` and `holds/slips` update in the HUD and inspector.
- **Both variants switch** via bottom bar and `←`/`→`; B is dark with the floated inspector.
- **Zero console errors** across all interactions; WebGL renderer confirmed live.

## Honest limits (kept visible in chrome)

- Free dragging moves a joint **within its reach** — a hand cannot reach the floor
  from a standing shoulder (~0.63 m arm vs ~1.44 m shoulder). The guided hint was
  corrected to "Drag the right hand" so it does not promise a floor plant.
  Support switching is demonstrated by the move fixtures, not free drag.
- Figure is a schematic skeleton, not skinned anatomy. Stability is a coarse
  distance check (CoM vs contact centroid), not Rapier physics. Both are deliberate
  throwaway shortcuts; the production spec for these lives in `CAPABILITY-MAP.md`.

Status: complete. Awaiting owner review against the screenshots.
