# RESEARCH — literature review, entry point

Date: 2026-11-20
Role: **view and verdict**, not a second home for the citations. The full tables, exact URLs and
per-claim verification flags live in the three dated notes under `docs/research/`. This file gives
the answer and the map.

## The answer

**Real motion data exists and is obtainable, but a `file://` mock cannot fetch a clip from a URL —
it can only play motion embedded as text.** Three findings decide the design:

1. **Data.** CMU has literal breakdance (subject 90 trial 28, AMC, free for commercial use) and
   ACCAD's Open Motion Project is CC BY 3.0 with break-dancer clips already in BVH. The blocker is
   delivery, not availability: browsers block `fetch()` of remote (CORS) and sibling (`file://`)
   motion files, so a real clip needs a one-time paste and `BVHLoader.parse(text)` in-page.
   → `docs/research/2026-11-20-motion-data-sources.md`

2. **Craft.** What makes motion read as weight is technique, not a solver: pin the end effector on
   contact, 2-bone IK with pole + animated weight, spline spine from a few controls, anticipation
   and eased arcs, 2–4 frame overlap. This is all feasible in a no-physics Three.js rig. DeepMimic /
   diffusion-class RL is not — it needs tens of millions of samples and a physics sim.
   → `docs/research/2026-11-20-animation-craft.md`

3. **Body and beat.** Shoulder flexion ~180° normative, 184–186° in trained acrobats; hypermobility
   is common in dancers; chair freezes load wrists ~1.5× a handstand; power moves carry most
   injuries. Breaking sits at 110–130 BPM. WebAudio can drive a deterministic 8-count clock with a
   synthesized click; detecting *external* music is circular without a file or mic signal.
   → `docs/research/2026-11-20-biomech-styles-music.md`

## The map

| Note | Scope | Verified | Open gaps |
|---|---|---|---|
| `docs/research/2026-11-20-motion-data-sources.md` | 12 real motion sources: offering, licence, format, URL | CMU breakdance AMC, ACCAD CC BY 3.0, file:// parse path | AMC→BVH offline conversion; unverified leads flagged |
| `docs/research/2026-11-20-animation-craft.md` | 44 sources: IK contacts, arcs, overlap, RL/diffusion limits | DeepMimic, MDM, EDGE, Blender spline-IK manual | EDGE excludes hand contacts from its plausibility metric |
| `docs/research/2026-11-20-biomech-styles-music.md` | ROM, taxonomy, load/injury, styles, notation, timing | ROM numbers, injury %, BPM, WebAudio verdict | Olympics page timed out; no primary krump/waack source; no open per-move joint angles |

## What it means for the workbench

- Author keyframes are the source of truth; physics validates — never the reverse. This follows
  from finding 2 (repeatable pins) and finding 1 (no streamed mocap in a throwaway mock).
- Support state (`feet` / `hands` / `mixed` / `flight`) is the organizing axis — from finding 3
  (wrist/shoulder load in inverted moves).
- One BPM + editable 8-count grid is the timing source of truth; music is synthesized, not detected.

## Honest verdict

**Grounded, not copied.** The motion-review mock applies the feasible techniques (IK contact
lifecycle, clamps, arcs, synthesized clock) and labels itself procedural / not mocap. No paper here
is a shortcut: EDGE explicitly does not cover hand contacts, and RL methods are out of reach for a
throwaway file:// surface. A real clip remains a future step with a licensed source and an embedded
BVH.

Research deliverable only — no production code opened by this review.
