# Workbench wireframe — live Expo surface

**Date:** 2026-11-20
**Type:** capture of the live Expo app, not an HTML mock. The app is `apps/workbench`, exported to web and screenshotted from real Chrome.
**Run:** `npm run web` from the repo root, or `npx expo export --platform web` then serve `apps/workbench/dist`.

## What it proves

The six-station loop is operable end to end on one screen:

1. **Reach** — the stage opens with a figure and eight 44pt joint targets; one is selected, so a value is already in hand.
2. **Drag** — a joint is chosen by pointer or Tab; `−10° / +10°` moves it. The stage redraws at once.
3. **Answer** — the value label rides the joint, the range bar shows where the value sits, and a joint past its limit clamps on the stage while the marker and the verdict turn accent.
4. **Verdict** — the live check names what it checked: `limits ok`, `infeasible` with the joint and degrees, or `no support`. It never claims a hold, a slip or a fall.
5. **Keep** — `Keep` is disabled until `Test` runs on the current bytes; `Test` then `Keep` writes a keyframe at the playhead count and advances it.
6. **Share** — not built. No file, no export, no round-trip.

## Verified from the real surface

Playwright, Chrome channel, `http://localhost:8081`:

- `shot-desktop.png` — 1440×900, initial state, `limits ok · support both feet · 2 contacts · physics not tested`
- `shot-tested.png` — after `Test`, status becomes `TESTED · LIMITS PASS`, `Keep` enables
- `shot-kept.png` — after `Keep`, header reads `01 keys`, count 01 shows a filled keyframe mark, playhead moves to 02
- `shot-infeasible.png` — `Hip L` nudged to −126° (limit −110): stage clamps, marker goes accent, verdict `infeasible · Hip L 16° past limit`, footer changes to `SUPPORT · RIGHT FOOT`, `Keep` disables
- `shot-recall.png` — pressing count 01 restores the kept pose and its tested state
- `shot-mobile.png` — 430×1900, stacked stage → controls → state; 8 count cells become a horizontal row

Zero page errors in every run. Tab order starts at the zone label and continues through the eight joint targets, each labelled with joint, value, range and mass.

## What is real vs stubbed

Real: pose state, per-joint limits, clamps, violations, ground-contact test, mass-weighted COM, keyframe store and recall, undo stack, enabled/disabled gate on `Keep`, focus rings, 44pt targets.

Stubbed, and labelled so in the UI:

- **2D forward kinematics**, not the 3D rig. No IK, so a rotated hip lifts the foot and the body does not compensate.
- **No physics.** Support is a floor test on the two ankles, not a stability solve.
- **`Test`** runs limits plus contact only; the caption under it says `Wireframe check · limits only, not physics`.
- **Move name** is `Untitled move` and nothing persists; reload returns to the rest pose.
- **Drag is press-to-select plus ±10°**, not pointer dragging. The joint math is the same; the pointer gesture is the next slice.
- **Keyboard parity is partial**: focus order exists and Enter/Space activate, but arrow-key nudging is not implemented.

## Honest limits of the capture

- The 10% state column holds eight counts at 1440px; below 1024px the layout stacks and the ratio becomes a reading, not a constraint.
- The stage's right half is empty at 16:10 because the figure is a portrait 2D projection; there is no camera or 3D floor to occupy it yet.
- Mobile was captured at 430×1900 because the RN `ScrollView` scrolls internally and a full-page screenshot cannot reach below the fold. A device-sized capture shows the top two thirds only.

## Open questions

- Does `limits ok` read as a verdict to a dancer, or does it need a plainer word?
- Should the first slice after this be pointer drag on the stage, or the headless `.move.json` core from `docs/superpowers/plans/2026-11-20-move-format-core.md`?

## Re-capture

```sh
cd apps/workbench && npx expo export --platform web
cd dist && python3 -m http.server 8081
NODE_PATH=/opt/homebrew/lib/node_modules node <script using playwright chromium channel chrome>
```

Wait ~900ms after `networkidle`; an immediate screenshot came out blank.
