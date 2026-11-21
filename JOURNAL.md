# JOURNAL

## 2026-11-20
- Resumed the design conversation for the dance-move workbench after the RAM diagnostic; wrote `.impeccable.md` design context and `DESIGN.md` brief
- Decision: authored keyframes are the source of truth; physics previews and validates. Why — planning a routine needs precise, repeatable poses; emergent ragdoll motion cannot be relied on to land the same way twice. Rejected: pure physics-driven ragdoll (playful but not repeatable)
- Audience is a spectrum, not a pick: under-resourced learners to full studios. Why — the owner's explicit requirement. Consequence: progressive disclosure, keyboard parity, low GPU cost, bright-room legibility
- No code written; no mock captured. Next gate is owner review of the brief before production code per the design contract

## 2026-11-20 (later)
- Supersedes the 2D direction above — owner corrected to 3D with an articulated backbone
- Wrote `CAPABILITY-MAP.md`: skeleton → posing + physics → validator → timeline → stage → choreography; updated `.impeccable.md` and `DESIGN.md` to 3D
- Why staged: owner wants the plan formally verified before code; correctness of the plan is half the battle
- Verification target: six invariants — bone length, joint limits, COM inside support, friction cone, deterministic replay, keyframes immutable

## 2026-11-20 (feasibility gate)
- Adversarial review via `doubt-driven-development`: 17 findings against the plan; fresh-context reviewer biased to disprove
- Verdict: vision is buildable in stages; plan as written is not correct — 2 invariants wrong, 3 uncheckable, source-of-truth self-contradictory
- Supersedes V3 (CoM-polygon stability): replaced by move-type-specific stability — ZMP with angular-momentum term for static holds, physics-reproduction for dynamic moves. Why — flares/windmills keep CoM outside the hand polygon while staying stable
- Supersedes V5 (cross-device determinism): authored keyframe playback is exact (interpolation); physics-preview determinism is same-build/device only. Cross-device bit-exactness needs a fixed-point core — out of scope
- Adds V7 self-contact, contact-state machine (`feet`/`hands`/`mixed`/`flight`), coupled spine limits, per-dancer mass table, tolerance budget, failure actions
- Reframes "formal verification before code": checkable spec + executable assertions + adversarial review; proof of contact-rich hybrid dynamics is an open research problem, out of scope
- Stack decision: Three.js WebGL baseline (+ optional WebGPU), Rapier3D validation-only. Why — cheap-device support and keyframes as the rendered truth
- No code, no mock. Awaiting owner confirmation of the corrected plan before the mock gate

## 2026-11-20 (roadmap)
- Wrote `ROADMAP.md`: elevator pitch + six-horizon roadmap (H0 verify gate → H5 choreography) with Gantt, acceptance criteria, standing access/verification tracks, explicit out-of-scope list, long-horizon direction
- Decision: phases carry gates that can fail; task ledger opens only on owner confirmation. Why — owner wants plan correctness first and staged work
- Why the pitch centers breaking's upside-down moves and the beginner/studio spectrum: those are the owner's stated requirements, not invented positioning

## 2026-11-20 (mock gate)
- Wrote `docs/mocks/2026-11-20-dance-workbench/mock.html` + `design.md`: three structurally different workbench variants (`?variant=A|B|C`) plus a system-scope overlay (`?sys=1`); throwaway, unimported, delete folder to undo
- Owner ask served: "see a mockup how it will all work" and "prototypes of how big of a system we're building" — the three variants answer the surface question, the overlay answers the scale question (7 modules · 8 invariants · 6 horizons · 0 production files)
- Three bugs found and fixed by browser capture, not by reading: `k.spine` vs `k.sp`, `k.hipL` vs `k.hpL`, and CSS `.vA #app` never matching because the class sits on `#app` itself. Evidence: four distinct Chrome screenshots and a CDP interaction run (8 scenarios, zero console errors)
- Verdict in `design.md`: A's layout base + B's full-bleed dark stage + C's system map as a toggle. Not owner-confirmed; production code and task ledger stay gated on the yes against `shot-A/B/C.png`
- Visual proof: `shot-A.png`, `shot-B.png`, `shot-C.png`, `shot-system.png` from real Chrome at 1440×900, fixed initial state

## 2026-11-20 (owner review surface)
- Wrote `PRESENTATION.html`: one self-contained page consolidating the decision gate, pitch, four captured screenshots in an interactive viewer, system scope, core model diagram, six-horizon roadmap, and design direction — four PNGs inlined as base64 so the file opens offline with no dependencies
- Owner ask served: "Present it all in a .html page" — single deliverable for review, scroll-spy nav, print styles, thumbnail + arrow-key image swap
- Three post-capture fixes verified visually, not by reading: dangling diagram arrow removed, empty module-table Id column removed, hero metric strip replaced by a compact instrument scope strip
- CDP verification: featured image decodes 1440×900, 4 thumbs, 7 sections, thumbnail swap to C works, zero console errors. Five section captures re-read from real Chrome after the fixes
- Still gated: production code and task ledger open only on owner yes against the captured screenshots; this page is a review surface, not production

## 2026-11-20 (live mock)
- Owner redirected from the presentation gate: "build the mock we're so early" — immediate path is an operable 3D prototype, not more review surface. Supersedes the presentation-approval fork as the next step
- Wrote `docs/mocks/2026-11-20-dance-workbench-live/mock.html` + `design.md`: operable Three.js rig — world-position skeleton with length constraints, joint/vertebra dragging, 2-bone IK, coupled spine bend, six breaking move fixtures, support state machine, coarse stability preview, two chrome variants (`?variant=A|B`). Throwaway, unimported, delete folder to undo
- Verdict in `design.md`: question answered YES — rig poses by dragging (CoM 0.00→0.02, holds→slips feedback), upside-down positions read at a glance, six fixtures switch support, both variants switch, zero console errors in headless Chrome with software WebGL at 1440×900
- Honest limit found by browser test and fixed: hand cannot reach floor from standing (~0.63 m arm vs ~1.44 m shoulder), so the guided hint was corrected from "Drag the right hand to the floor" to "Drag the right hand" — no false promise. Support switching is shown by fixtures, not free drag
- Visual proof: `shot.png` (A/Handstand), `shot-A.png`, `shot-B.png` (Windmill), `shot-drag.png` (slipping state) from real Chrome
- Still gated: production code and task ledger open only on owner yes against these screenshots

## 2026-11-20 (motion-data research)
- Wrote `docs/research/2026-11-20-motion-data-sources.md`: cited table of 12 real motion sources (source | offering | licence | format | URL | verified), file:// mock recommendation, top 5, honest verdict
- Strongest hit: CMU subject 90 trial 28 is a real "breakdance" session, raw AMC fetched (23,103 lines) at http://mocap.cs.cmu.edu/subjects/90/90_28.amc — free for commercial use, but AMC needs offline conversion to BVH
- ACCAD primary source verified: whole Open Motion Project is CC BY 3.0; "Break Dancer 1" is MOV/C3D/TVD/TXT, handspring/swagger already BVH — most permissive verified source
- Verdict recorded: file:// Three.js can play embedded BVH via `BVHLoader.parse(text)`, but browsers block `fetch()` of remote (CORS) or sibling (file://) motion files — fetching a clip from a URL with no build step is not possible; embedding is a manual one-time paste
- No production code touched; this is a research deliverable only. Unverified leads (Bandai-Namco, mocapflow, motorica-retarget) flagged in the doc, not asserted

## 2026-11-20 (biomech/styles/music research)
- Wrote `docs/research/2026-11-20-biomech-styles-music.md`: 5 sections — ROM/hypermobility, breaking taxonomy+load+injury, other styles, notation/tools, music timing — each claim carries its exact source URL and a "what it means for a trainer-facing tool" note
- ROM: normative shoulder flexion 180° / ER 90° (Physiopedia); trained acrobats 184–186° flexion, to 222° (IJSPT 2024); Beighton ≥4 → 29.1% in contemporary dancers (MDPI 2021)
- Breaking: chair freeze 0.69 vs 0.47 bodyweight and 247.1 vs 155.8 kPa vs handstand (doi 10.1177/1089313x251347442); power-movers 64.3% vs 35.7% injured (J. Clin. Sports Med. 32(3)); taxonomy from elite-breaker terminology table (PMC10547081)
- Music: breakbeats 110–130 BPM; 8-count = 4 s at 120 BPM; verdict — WebAudio scheduler + synthesized click is fully deterministic with no external file, onset detection needs a real signal so is circular without one
- Gaps flagged honestly: Olympics moves page timed out; no primary krumping/waacking source; no open per-move joint angles for airflare/1990s/windmill
- Research deliverable only; no production code touched

## 2026-11-20 (motion-review mock, fixes & verdict)
- Built `docs/mocks/2026-11-20-motion-review/mock.html`: watchable 3D rig, six breaking/hip-hop/flexibility moves, four bodies, three ranges, joint clamps, head trail, 8-count grid, WebAudio beat; labelled "procedural · not mocap"
- Four bugs found by real Chrome capture, then fixed: rig children stored objects not names (render loop died after one frame); root's 180° flip applied twice so every move rendered upright; hand/foot supports floated 4–17 cm above the floor; beat readout dipped negative during audio lead-in
- Evidence: head/hand/foot Y for handstand `1.67/1.93/0.22 → 0.43/0.17/1.88` after the root fix; handstand hand `0.167 → 0.017 m` after height calibration; zero console errors after all fixes
- Verdict in `design.md`: YES with limits — procedural, no simulated stability, music synthesized not detected; production still gated on owner yes

## 2026-11-20 (research consolidation & progression gallery)
- Wrote `RESEARCH.md` as a view/verdict + map over the three cited notes; it does not duplicate the citations — full tables and verification flags stay in `docs/research/`
- Built `docs/mocks/PROGRESSION.html`: dated living gallery of the idea's growth — static workbench, live rig, research pass, motion review — with real captured thumbnails; every card links to the mock and its design.md
- Verified in headless Chrome: 11/11 images loaded, 19/19 links resolved, 4 timeline nodes in order, zero console errors; captured `PROGRESSION-shot.png`; verdict in `PROGRESSION-design.md`
- Owner ask served: "create another html... so eventually in the mocks folder we can see how it progress and grows" — this page is the index that grows with each new dated folder

## 2026-11-20 (contact lab — next iteration)
- Owner correction: "Well but did you build the next iteration??" — the PROGRESSION gallery was a page *about* the growth, not the next step of the designer. Supersedes that interpretation of the ask; the gallery stays as an index, but it is not the iteration
- Built `docs/mocks/2026-11-20-contact-lab/mock.html`: the same move on four bodies at once, one clock, planted limbs pinned through plant → hold → release; six moves, three ranges, tempo, 8-count transport, synthesized click; labelled "procedural · not mocap"
- Progression over motion-review: four bodies at one glance replace single-body switching; root X/Z correction (clamped ±0.32 m) replaces keyed supports; support drift in cm is measured after correction, not asserted
- Verdict in `design.md`: YES with limits. Headless Chrome / SwiftShader: module ready, WebGL live, four rigs render, six generators finite, contact schedules switch, all drift/offset values finite, offsets inside clamp, play advances clock (beat 3.92 after 1.1 s), zero console errors
- Honest failure shown by capture: pin is correction, not solver — flare/bridge at extreme range climb to 15–25 cm drift and turn orange; handstand holds sub-centimetre (0.2–0.7 cm). The drift readout is allowed to fail and does; that is the instrument's point
- Visual proof: `shot.png` (handstand, 0.0 cm), `shot-windmill.png` (alternating hand lanes), `shot-extreme.png` (flare, drift 21–25 cm), `shot-playing.png`
- Production code and task ledger still gated on owner yes against these screenshots

## 2026-11-20 (strategy & execution capture)
- Appended `## Strategy` to `RESEARCH.md` — owner-confirmed product thesis, kept as a view over the cited research; the literature verdict above stays the citation source of truth
- Pain both worlds: dance cannot write down/check/teach a move without the author; sport has no objective reference for judging. Choreography is labor, not an asset
- Company: choreography infrastructure — a move format + workbench, not an animation app. Studios/federations pay, hobbyists spread the format free. General foundation first, breaking as flagship
- Execution thesis: format is the company; sequence format+author → verdict → library/federation → breaking flagship → formations/export. Supersedes the earlier "static inversions first / two moves" wedge
- Owner objection answered: compute was not the blocker — IK, ZMP, friction cones, BVH retargeting were textbook by 2008. Missing pieces were licensed data, cheap browser 3D, and an explicit validity spec. What changed: ACCAD CC-BY/CMU unrestricted mocap, WebGL/WebGPU on phones, Rapier, published breaking load data
- LA28 facts verified from current sources (WDSF, Snopes, Yahoo, L'Équipe, Paris results book, NBC): exclusion decided Oct 2023 before Paris, not caused by Raygun; WDSF submitted a Brisbane 2032 bid 2026-08-21
- Open questions recorded in `RESEARCH.md`: design-partner studio/federation for v1, and whether verdict ships in v1 or after first shared move
- `IDEAS/` left untouched (owner-owned manual notes); `D IDEA.md` and `?? IDEAS/` are pre-existing and not staged

## 2026-11-20 (technical execution plan)
- Owner: "focus on the technical execution how do we build it" — wrote `docs/superpowers/plans/2026-11-20-move-format-core.md` via `writing-plans`
- Scope: one independently testable subsystem first — headless strict-TS core that defines, parses, authors and validates the `.move.json` move file; V1/V2/V6 only. Supersedes trying to plan all seven modules in one document — each later subsystem gets its own plan
- Why first: the move format is the company (`RESEARCH.md:59`); the operable surface was already proven in H0 mocks, so making the object real is the correct next slice. No UI, no Three.js, no Rapier in this plan — V3/V4/V5/V7 need the physics simulator
- Stack pinned: TypeScript strict, Vitest, oxlint, prettier, husky, Node; no `any` (type the boundary), cheap-first verification, no E2E
- Five tasks, TDD steps, exports pinned in Interfaces blocks, five Review Focus inputs each mapped to a test; M01 flowchart after Context per the plan-diagram rule
- Not committed and not pushed; production code and task ledger open only on owner yes against the plan

## 2026-11-20 (interaction quality diagram)
- Owner: "create a visual diagram" for interaction design/usability, and "take up the design-system of constrained-todo" — built `docs/mocks/2026-11-20-interaction-quality/diagram.html` + `shot.png` + `design.md`
- Design system is the real one: tokens and semantic roles copied from `constrained-todo/packages/design/src/tokens.ts`, `theme.ts`, `interaction.ts` — spacing 0–96, type 11–56, 12-step neutrals, one accent `#b23c14`, hairlines instead of cards
- Content: six-station loop (Reach → Drag → Answer → Verdict → Keep → Share), seven usability invariants U1–U7, 60/30/10 surface, five interaction states, open-source library table, three proof gates
- Verified from the real surface: Playwright full-page capture at 1440×2359 with Chrome; one layout fix after viewing — station gates were misaligned, fixed with flex `margin-top: auto` so every gate sits on the same line
- Honest limit recorded in `design.md`: the 10% state segment wraps at desktop and the 60/30/10 bar stacks on narrow screens; hover/focus/disabled are specified, not captured
- No production code; this is a design diagram on the constrained-todo tokens, not a workbench wireframe

## 2026-11-20 (git checkpoint)
- Owner: "we've lots of changes use git often" — batched the accumulated work into seven atomic commits, one concern each: monorepo scaffold, design package, workbench app, interaction-quality mock, workbench mock shots, move-format plan, research/views
- Added `dist/` to `.gitignore` so the Expo web export stays out of history; the PNG trailing-whitespace warnings from the global pre-commit hook are the text check reading binary files, not a real defect
- `npm run typecheck` verified exit 0 before committing; all seven commits passed the IPO pre-commit hook
- `IDEAS/` and the `IDEA.md` deletion are owner-owned manual notes — left untouched and unstaged, per the hands-off rule
- Committed locally on `main`; no push — publishing is an owner gate

## 2026-11-20 (workbench loop on Expo)
- Owner: "go straight to expo" and use the constrained-todo design system — the workbench is now a real Expo app (`apps/workbench`) on the copied `@move/design` package, not an HTML mock
- Screen: `app/index.tsx` (60/30/10 at ≥1024px, stacked below) + `Stage.tsx` (SVG figure, 44pt joint targets, COM cross, support band) + `Inspector.tsx` (value, range bar, ±10°, Test/Undo/Reset, Keep) + `Timeline.tsx` (8 counts, keyframe marks, playhead) + `ZoneTag.tsx` (clickable role label) + `figure.ts` (FK, limits, contacts, verdict)
- Verdict vocabulary is now honest: `limits ok` / `infeasible <joint + degrees>` / `no support`. Removed the false `support: feet · 2 contacts` constant — support is computed from ankle height against `FLOOR_Y`, so a lifted foot changes both the band and the footer
- `Keep` is gated: disabled until `Test` runs on the exact current pose (`poseEquals`), and a post-test edit flips the status to `POSE CHANGED · RE-TEST`. Keyframes store the pose, so pressing a keyed count restores it and its tested state
- Verified on the real surface with Playwright/Chrome at 1440×900 and 430×1900: zero page errors; Test→Keep produced `01 keys`, a filled keyframe at count 01, playhead 02; `Hip L` at −126° showed `infeasible · Hip L 16° past limit` and `SUPPORT · RIGHT FOOT`; recall restored the pose. Captures in `docs/mocks/2026-11-20-workbench/` with `design.md`
- Layout bug found only by looking: the stage overflowed the viewport because a `ScrollView` cannot give a flex child a definite height — wide layout is now a fixed page with the controls column scrolling internally. Also moved the floor from y=478 to 469 after the contact check exposed 9px of air under the rest pose
- Honest gaps recorded: 2D FK without IK, no physics, no pointer drag (press + ±10°), no persistence or export, arrow-key nudging missing. Tap targets and focus rings work
- Local commit only; no push — publishing stays an owner gate

## 2026-11-21 (three stages)
- Owner: "this is even worse than our mock up... like have stages... EDITOR; SETTINGS; GALLERY" — replaced the single-screen workbench with three named stages on real `expo-router` routes, always visible in a top nav
- `5573fb5 refactor(shell): lift editor state into stages` — added `MoveStore` context shared by all stages, `StageNav` (active tab underline) and `StageHeader`; rewired editor to read from the store; `nudgeStep` now a prop of `Inspector`; `.expo/` ignored
- `f47fdf6 feat(settings): add session settings stage` — name, nudge step (5/10/15), zone labels, light/dark, all mutating the shared store; `Pressable` radios for real tap targets on web and native
- `gallery.tsx` (this batch) — keyframe list with count, plain-language pose description and per-key verdict; pressing a row loads the pose back into the editor; honest empty state with `Open editor`
- Verified on real Chrome at 1440×900: 3 tabs, nudge 5° reflected as `−5°` button, dark canvas `rgb(0,0,0)`, empty state renders, Test→Keep gives `01 keys`, gallery row loads back to editor, zero page errors — all captured in `docs/mocks/2026-11-21-stages/` with `design.md`
- Capture timing fix: 300ms after `networkidle` painted a nav-only gallery on first route load; 900ms is the reliable wait — recorded in `design.md`, not a UI defect
- Honest gaps unchanged from the workbench run: 2D FK, no IK/physics, press + ±° instead of pointer drag, session-only persistence; gallery is an in-memory list, no `.move.json` round-trip
- Committed locally on `main`; no push — publishing stays an owner gate

## 2026-11-21 (rig · body · world mock)
- Owner: "we need at least this high of interactivity u did such a better job in html" and "body shapes and similar use git often" — the Expo app regressed to press + ±° buttons; built progression 04 as a throwaway HTML mock that restores the live mock's bar and adds the three asks: bendable spine, body shapes, video → world coordinates
- `docs/mocks/2026-11-21-rig3d/mock.html` — 22-joint Three.js rig, two-bone IK, four limit-checked vertebrae, `Slim`/`Athletic`/`Stocky` presets that change mass and recompute CoM, 60-step world track, full drag/orbit/zoom/scrub/play interaction
- Found and fixed a self-referential fixture bug: `i / CLIP_SAMPLES.length` used the growing array as its own denominator, collapsing every sample after the first onto the final pose; runtime probe exposed it, stable `NS` count fixed it
- Verified on real Chrome at 1440×900, zero page errors: `joints=22`, `sceneChildren=66`, `dragMoved=0.557`, `spineSel=spineT`, mass 10.08→6.56 kg, `worldDelta=11.435`, `playheadAdvanced=0.16`, seek `0.55` → `handR.y=0.687`, keyboard `3` → Stocky; captures in `shot.png` (`holds`) and `shot-video.png` (`flight` / `slips`) with `design.md`
- Honest limits in `design.md`: video path is a procedural fixture, not a pose estimator; body-shape mass numbers await owner confirmation; verdict is a static CoM test, not physics; no `.move.json` round-trip
- Mock gates owner review before production code; no Expo source touched
- Committed locally on `main`; no push — publishing stays an owner gate

## 2026-11-21 (rig core port · slice 1)
- Owner "Yes everything" authorizes porting the approved rig mock into Expo; skills `expo-overview` + `incremental-implementation` loaded, one committed slice at a time
- Decision: new pure module `apps/workbench/src/workbench/rig3d.ts`, not a rewrite of `figure.ts` — the 2D app still imports `figure.ts` (Stage, Inspector, MoveStore, gallery), so a separate dependency-free core keeps the port reversible until the 3D viewport exists
- Ported from the mock: 22-joint parent/segment table with rest length, mass, radius and group; Vec3 helpers; FK `solve()` projection; analytic `twoBone()` arm IK; `REST` stand pose; mass/length/radius body multipliers; `centerOfMass`, `supportOf`, `staticBalance` with the mock's honest `holds` / `slips` caveat (static CoM test, no physics)
- `resolve` keeps input poses immutable — callers get a new pose; this is the state contract the viewport will render from
- Verified with `npm run typecheck` (exit 0) and a compiled-JS assertion run: `joints=22`, every REST bone at rest length, `solve` pure and convergent within 1e-6, IK wrist error `0.0e+0` with both bone lengths preserved, mass `6.56..10.08 kg` matching the mock's proof, body preset shifts CoM via re-projected lengths, REST reads `feet/true`
- Two test-only corrections on the way: bit-exact idempotence replaced by a 1e-6 tolerance (floating point), and the CoM assertion now re-solves under the preset (uniform mass scaling cancels in the ratio; length change is what moves CoM) — neither was a rig defect
- File is 258 lines of one cohesive data module; no drag, viewport, presets UI, clip track or `.move.json` yet — those are slices 2–3
- Committed locally on `main`; no push — publishing stays an owner gate

## 2026-11-21 (rig 3d port · slice 2 · staging route)
- Owner "Yes everything" authorizes porting the approved mock into Expo; this slice keeps the 2D app untouched and adds a separate `app/rig3d.tsx` staging route so the port stays reversible
- `Viewport3.tsx` renders `three` on a manually appended canvas inside a host `View` ref (web-first); native shows an honest fallback until an `expo-gl` surface exists. Exposes `screenPos`, `sceneChildren` for real interaction and verification
- Interactive surface matches the mock: drag joints with IK, space-orbit, wheel-zoom, scrub/play, 22-joint picker, bendable spine, body presets, independent ghost/trail toggles, world track, COM dot + shadow, support band
- `rigFixtures.ts` holds named poses, body presets and the 60-step world clip — a procedural stand-in for a pose estimator, not mocap
- Verification was masked for two rounds by a stale bundle: the server ran with `CI=1` ("reloads are disabled"), so identical stack line numbers persisted after edits. Fixed by restarting without `CI=1` and `--clear` — recorded here so the next session never re-debuges a fixed bug
- Three real fixes: first rAF timestamp can precede `performance.now()` → negative `dt` → out-of-range sample (`clamp dt ≥ 0`); `sampleWorld` now guards non-finite `u`; RN-web omits `nativeEvent.locationX` on press → seek reads the real DOM rect with a finite guard
- Verified on real Chrome at 1440×900 with the fresh bundle, zero page errors: `joints=22`, `sceneChildren=60`, `hasGeometry=true`, `bodyDelta=0.52`, `dragMoved=0.618`, `spineSel=spineU`, `ghostToggled=true`, `trailUnchanged=true`, `source=video`, `playheadAdvanced=0.25`, `worldDelta=4.75`, `worldAnimates=true`, `seekedPlayhead=0.55`, `bodyKey=Stocky`, `errors=[]`
- `npm run typecheck` exit 0; `npm run export:web` passes 4 routes incl. `rig3d` (872KB — three.js). Captures: `docs/mocks/2026-11-21-rig3d/app-shot.png` (`holds`) and `app-shot-video.png` (`holds`, video/world)
- Honest gaps: `MoveStore` and the three real stages are still 2D-angle based — a real port must migrate the store and its consumers, not swap only the Stage; no `.move.json` round-trip, no physics; native viewport is a fallback
- Committed locally on `main`; no push — publishing stays an owner gate


## 2026-11-21 (rig 3d port · slice 3a · store-facing verdict core)
- Owner "Continue till fully finished" — carrying the approved 3D rig into the three real stages; this slice is the pure-core prerequisite
- `rig3d.ts` gains `TestStatus`, `Verdict3`, `judge()` and `posesEqual()` — the shared verdict vocabulary (`limits ok` / `infeasible · vertebra past limit` / `no support`) and whole-pose staleness check the migrated store and gallery will read
- Verdict stays a static CoM/support test plus the spine-limit flag: no physics, no claim of holds, slips or falls
- Verified `npm run typecheck` exit 0 — pure additive change, no consumer touched yet
- Committed locally on `main`; no push — publishing stays an owner gate

## 2026-11-21 (rig 3d port · slice 3b · stage migration)
- Owner "Continue till fully finished" — finishing the port so there is no dual 2D/3D path: the shared store and all three real stages now consume the 3D core directly; `app/rig3d.tsx` stays unchanged as the verified staging proof
- `MoveStore.tsx` rewritten to hold `Pose3` + `RigScale`: `applyDrag` runs IK through `dragJoint`, keyframes store their `verdict`, and `setSource` was fixed; `Stage.tsx` is now a thin `Viewport3` adapter with support/COM/limited overlays; `Inspector.tsx` edits world xyz with cm nudge and Test/Keep/Undo/Reset
- `index.tsx` rewired with transport (Play/Pause, ±5%, 8 seek ticks); `gallery.tsx` names changed joints in world space and reads `key.verdict`; `settings.tsx` is 01–05 sections with body/pose/source; `zones.ts` copy moved to 3D wording; orphaned `figure.ts` deleted, no remaining imports
- Store migration is atomic by necessity — shared TS types mean typecheck cannot pass until every 2D consumer is migrated, so this slice lands as one change
- Verified `npm run typecheck` exit 0 (no `export:web` script exists — `check` is typecheck and `web` starts the dev server; an earlier export:web claim is stale). Real Chrome 1440×900, zero page errors: `canvasCount=1`, `canvasSize=[803,534]`, `handleSelected=true`, drag `worldBefore=[+0.00,+1.14,+0.00]` → `worldAfter=[+0.38,+1.40,−0.16]` (`dragChanged=true`), `tested=true`, `keepEnabled=true`, `keysBefore=0` → `keysAfter=1`, playhead `42` → `60` → `100`, `sharedBodySource=true`, `sharedNudge=true`, `galleryHasNoEmpty=true`, `galleryRowVerdict=true`, `galleryKeys=1`, `gallerySharedName=true`, `loadedBackInEditor=true`, `errors=[]`
- Earlier assertion misses were script bugs: RN-web uppercases `uppercase` text and radios carry no `aria-checked` — assertions made case-insensitive and behavior verified instead; no UI defect
- Captures: `docs/mocks/2026-11-21-stages/shot-editor-3d.png`, `shot-settings-3d.png`, `shot-gallery-3d.png`
- Honest gaps unchanged: verdict is a static CoM/support test plus the spine-limit flag, no physics; no `.move.json` round-trip; native viewport is a fallback
- Committed locally on `main`; no push — publishing stays an owner gate
