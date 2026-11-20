# Interaction quality — design diagram

**Date:** 2026-11-20
**Type:** design diagram, not a production screen. Throwaway like the other mocks — delete the folder to undo.
**Files:** `diagram.html` (self-contained, no dependencies) · `shot.png` (Playwright full page, Chrome channel, 1440×2359)

## What it answers

How the workbench proves interaction quality before any production code: the loop, the invariants, the surface split, the interaction states, the libraries, and the three proof gates — on the constrained-todo design system.

## Tokens taken from constrained-todo

- Source: `constrained-todo/packages/design/src/tokens.ts`, `theme.ts`, `interaction.ts`
- Spacing: `SPACING_STEPS = 0,2,4,8,12,16,24,32,48,64,96`
- Type: micro 11 · caption 12 · label 13 · body 15 · title 17 · heading 22 · statement 26 · numeral 56
- Radii: 0/2/4/8/12/20/full — used flat, no cards
- Motion: 120/200/320/520ms, standard easing
- Neutral ramp: light `#fcfcfc … #1c1c1c`; roles `canvas`, `surface`, `text`, `textMuted`, `textSubtle`, `border`, `borderStrong`
- One accent `#b23c14`, used only on the verdict station, the unstable state and the return arrow
- Identity kept: ink on paper, hierarchy from scale and hairlines, no gradients, no shadows, Helvetica lineage

## Content structure

1. The loop — six stations: Reach → Drag → Answer → Verdict → Keep → Share, each with a gate
2. Usability invariants U1–U7 — measured, not felt
3. The surface — 60 stage / 30 controls / 10 state, plus the state strip
4. Interaction states — default, hover, pressed, focus, disabled from `interaction.ts`
5. Open-source help — renderer, physics, schema, state, accessibility, tests
6. Proof — commit gate, slice gate, surface gate

## Verdict

- Verified from the real surface: full-page capture at 1440 px, Chrome channel, zero missing glyphs; gates bottom-aligned after a flex fix; all six stations and seven invariants render; table and footer intact
- Honest limits: the 10% state segment is deliberately tight and wraps to four lines; on narrow screens the 60/30/10 bar stacks instead of holding the ratio — the ratio is a desktop reading, not a promise at every width
- Not verified: hover, focus and disabled states are specified but not captured; this is a static diagram, not an interactive prototype

## Open question

Does the loop plus U1–U7 capture what "interaction quality" means for this product, or is something missing before the first interactive wireframe?
