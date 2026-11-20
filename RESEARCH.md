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

---

## Strategy — the problem and the company (2026-11-20)

Owner-confirmed direction. The literature verdict above stays the source of truth for the technique citations. The sources in this section are current events, not literature, so they are linked inline rather than living in a dated note.

### The pain — dance world
- A move lives in a body and a shaky phone clip — it cannot be written down, checked, or taught without the author present
- Studios pay instructors to re-teach combos by hand; dancers rehearse with no 8-count structure, no correction, and no way to know a pose is wrong until a joint takes the load
- Notation systems (DASKEL, LabanEditor) require an expert and still cannot flag a nonsensical score
- Choreography is labor, not an asset — it does not accumulate value

### The pain — sports world
- LA28 excluded breaking in October 2023, **before Paris**. LA28 alone chose baseball/softball, cricket, flag football, lacrosse, squash, citing "American sports culture," media rights and pro-league partnerships — not Raygun ([WDSF statement](https://www.worlddancesport.org/News/Wdsf-statement-on-LA28-decision-not-to-include-Breaking-3367), [Snopes](https://www.snopes.com/fact-check/breakdancing-2028-olympics/), [Yahoo Sports](https://sports.yahoo.com/olympic-events-coming-la-2028-082845542.html))
- Breaking was born in the Bronx and rejected in its home country; the WDSF built a circuit, qualification path and judging system from near zero after 2019, with the first official worlds that year ([L'Équipe](https://www.lequipe.fr/Jo-2024-paris/Breaking/Article/Comment-le-breaking-a-perdu-son-ticket-pour-les-jeux-olympiques-de-los-angeles-en-2028/1429165))
- Judging is 9 judges × 5 criteria — technique, vocabulary, originality, execution, musicality — and the Raygun controversy exposed a sport with no shared objective reference for what a move is ([WDSF Paris 2024 results book](https://cdnb.worlddancesport.org/legacy-results/58802/OG2024_BKG_B99_BKG.pdf))
- Non-Olympic means money dries up: national programs shrink, France's INSEP pole uncertain — the community needs legitimacy infrastructure that survives host-city politics ([L'Équipe](https://www.lequipe.fr/Breaking/Actualites/Le-breaking-absent-des-jeux-olympiques-de-los-angeles-2028-les-danseurs-entre-deception-et-rebond/1428963))
- The WDSF submitted a Brisbane 2032 bid on 2026-08-21 — the same fight repeats every four years until the sport can speak in evidence ([NBC Sports](https://www.nbcsports.com/olympics/news/breaking-olympic-sport-2032-brisbane))

### The problem we solve
- Dance has no precise, shareable, checkable representation of a move — so it cannot be taught consistently, judged consistently, preserved, or argued about with evidence
- We make the move an object: authored on a body, valid against anatomy and physics, stored in a format anyone can load, teach, or evaluate
- Breaking is the proving ground — the hardest vocabulary, the most subjective judging, the most to gain from objective references

### The company
- Category: choreography infrastructure — a move format plus a workbench, not an animation app
- Beachhead: studios and federations pay to author, validate and ship moves; hobbyists use it free and spread the format
- Foundation first: general dance so the abstractions are right — any style, any body, 8-count, formations
- Flagship: breaking — inverted support, load thresholds, power-move verdicts, a library that becomes the objective reference the sport lacks
- Moment: post-Paris attention, LA-snub underfunding, an active Brisbane 2032 bid, cheap phone 3D, licensed mocap

### Execution thesis
- The move format is the company; the editor produces it, the library spreads it
- Sequence: (1) format + author — one figure, any style, pose → keyframe → 8-count → share link; success = an instructor teaches a combo without being in the room; (2) verdict — named causes; success = it catches what a human catches only by getting hurt; (3) library + federation — move assets and judging references; success = a federation uses it in curriculum or qualification; (4) breaking flagship — inverted support, load thresholds, power-move verdicts, the Brisbane 2032 story; (5) formations + export
- Compute was never the blocker: 2-bone IK with pole targets, joint-limit projection, spline spines, ZMP, friction cones and BVH retargeting were textbook by 2008 — the missing pieces were free licensed data, cheap browser 3D, and an explicit spec of "valid move"
- What changed since then: ACCAD CC-BY and CMU unrestricted mocap, WebGL/WebGPU on phones, commodity Rapier physics, published breaking load data (chair freeze 247.1 kPa vs handstand 155.8 kPa)
- The unsolved part is the spec, not the science: per-style, per-body validity with tolerances — already drafted as V1–V7 in `CAPABILITY-MAP.md`
- Risks: choreographers think in bodies and music, not 3D — the editor must be faster than demonstrating the move; a format nobody adopts is worthless — share and import ship first, not last; false verdicts erode trust — name the cause and allow override

### Open
- Which studio or federation is the design partner for the first format?
- Does v1 ship with the verdict, or after the first shared move?
