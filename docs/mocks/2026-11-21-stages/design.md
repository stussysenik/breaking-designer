# Three stages — live Expo surface

**Date:** 2026-11-21
**Type:** capture of the live Expo app, not an HTML mock. The app is `apps/workbench`, exported to web and screenshotted from real Chrome.
**Run:** `npm run web` from the repo root, or `npx expo export --platform web` then serve `apps/workbench/dist`.

The single-screen workbench was replaced with three named stages, always visible in a top nav: `01 EDITOR`, `02 SETTINGS`, `03 GALLERY`. One shared `MoveStore` holds editor state, so settings and gallery read and mutate the same pose, keyframes and preferences. This answers the owner's objection that the one-screen workbench was worse than the diagram and had no stages.

## What it proves

1. **Stages are real routes, not tabs on one screen** — `expo-router` routes `/`, `/settings`, `/gallery`; the nav marks the active stage with a 2px accent underline and a selected tab state.
2. **EDITOR** — the 60/30/10 layout from the earlier run is unchanged: figure, controls, eight-count timeline. It now reads move name and nudge step from the store.
3. **SETTINGS** — move name, nudge step (5°/10°/15°), zone labels on/off, and light/dark all mutate the shared store on press. Changes are immediate and live for the session.
4. **GALLERY** — keyframes kept in the editor are listed with a count, a plain-language pose description (`rest pose`, or up to three moved joints), and its verdict. Pressing a row loads that pose back into the editor and navigates to `/`.
5. **Empty state is honest** — with no kept poses the gallery says `No kept poses yet`, explains how to make one, and offers `Open editor`. No fabricated rows.

## Verified from the real surface

Playwright, Chrome channel, `http://localhost:8081`, 1440×900. Every assertion printed once and passed; zero page errors.

| check | result |
|---|---|
| `getByRole('tab').count()` | 3 |
| editor header `Stage 01 / 03` | 1 |
| `−5°` button after setting nudge step to 5° | 1 |
| painted canvas background in dark theme | `rgb(0, 0, 0)` |
| gallery empty text `No kept poses yet` | 1 |
| gallery header `Stage 03 / 03` | 1 |
| `01 keys` after Test → Keep | 1 |
| `rest pose` row in populated gallery | 1 |
| `Stage 01 / 03` after pressing a gallery row | 1 (load-back navigates) |
| editor caption after load-back | 1 |
| page errors | 0 |

- `shot-editor.png` — rest pose, no keys, light theme, 60/30/10
- `shot-settings.png` — the three settings sections with 10° and Light active
- `shot-editor-dark.png` — dark theme, `−5°/+5°` after the settings change
- `shot-gallery-empty.png` — honest empty state with `Open editor`
- `shot-gallery.png` — one kept `rest pose` row, `limits ok`, `LOAD`

## What is real vs stubbed

Real: three routes with shared state, move name, nudge step, zone toggle, light/dark theme, keyframe list, pose description, per-key verdict, load-back-into-editor, empty state, focus rings, 44pt targets.

Stubbed, and labelled so in the UI:

- **Session only.** No file, no export, no persistence. Reload returns to rest pose and default settings. The gallery and settings both say `Session only`.
- **No file round-trip.** `Share` from the six-station diagram is still unbuilt; the gallery is an in-memory list, not a loaded `.move.json`.
- **The 2D wireframe limits remain** from the earlier run: no IK, no physics, no pointer drag, partial keyboard parity. The stage itself did not change in this slice.
- **Pose description is a label, not a thumbnail.** A row names the moved joints in words; it does not draw the pose. A visual thumbnail is the next slice.

## Honest limits of the capture

- Only desktop (1440×900) was captured for this slice. The editor's stacked mobile layout was verified in the earlier run but not re-captured after the stage shell was added; the nav and settings/gallery need a mobile pass.
- The first gallery capture came out as nav-only at a 300ms wait — the route chunk had not painted. Re-captured at 900ms; all gallery assertions then passed. This is a capture timing issue, not a UI defect.
- The gallery shows session keyframes only; it does not prove a cross-session or cross-device library.

## Re-capture

```sh
cd apps/workbench && npx expo export --platform web
# serve apps/workbench/dist on 8081 (an earlier server may already hold the port)
NODE_PATH=/opt/homebrew/lib/node_modules node <playwright script, chromium channel chrome>
```

Wait ~900ms after `networkidle`; 300ms produced a blank gallery capture on first route load.
