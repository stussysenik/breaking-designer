# ROADMAP.md — Breaking Designer: Pitch & Long-Term Roadmap

Status: product direction, Teacher mode. Owns the pitch and the phase sequence. Invariants live in `CAPABILITY-MAP.md`, interaction and layout in `DESIGN.md`, the decision record in `JOURNAL.md`. This file does not restate those facts.

## Context

A 3D workbench for designing dance moves on a jointed, articulated body. The corrected plan is settled: authored keyframes drive the render, physics validates, and the seven invariants carry predicates, tolerances and failure actions. The build is staged; each horizon ends at a gate that can fail, and a failed gate stops the next one. Durations below are sequencing, not commitments.

```mermaid
gantt
    title Breaking Designer — long-term roadmap
    dateFormat YYYY-MM-DD
    axisFormat %Y-%m
    section Gate
    H0 Verify plan + interaction mock :h0, 2026-11-20, 7d
    section One figure
    H1 Skeleton + posing + authorship :h1, after h0, 21d
    section Honest physics
    H2 Static stability + contacts :h2, after h1, 28d
    H3 Momentum moves :h3, after h2, 35d
    section Routine
    H4 Timeline + move library :h4, after h3, 28d
    section Many dancers
    H5 Multi-dancer choreography :h5, after h4, 42d
```

## Elevator pitch

**Tagline:** A precision instrument for dance — pose a body, feel the physics, keep the move.

Breaking Designer is a 3D workbench where you drag a hand or a vertebra and the body answers with anatomy, gravity and friction. A beginner on a phone and a studio planning a routine use the same core loop: pose a figure, test whether the move holds, keep the keyframe. It is built for breaking's hardest cases — handstands, freezes, windmills, flares — where the body goes upside down and momentum decides the outcome. The arc runs from one repeatable move to a full multi-dancer routine, with physics that names a fall before anyone tries it.

## The roadmap

### H0 — Verify the plan and prove the interaction (gate, not build)

Owner confirms the corrected invariants and the keyframe-versus-physics reconciliation. A throwaway mock on the project's real tokens shows the first edit, honest empty/loading/error states, and the stability verdict. Captured from the real surface with before/after proof, kept at `docs/mocks/2026-11-20-dance-workbench/`.

- **Accept:** first meaningful edit needs no instruction; verdict states a named cause; mock reviewed against screenshots
- **Exit:** owner yes against the captured mock; no production code before it

### H1 — One figure, one valid pose (vertical slice)

Skeleton, constrained IK, direct manipulation, coupled spine limits, per-dancer mass table, and authorship immutability. V1, V2, V6.

- **Accept:** drag a joint or vertebra → valid pose → keyframe; impossible poses flagged `infeasible` with the joint and constraint named; keyboard parity with drag
- **Verify:** length and limit assertions pass; authored keyframes byte-identical before and after a solve; runs on the low-end baseline device

### H2 — Physics that tells the truth (static moves)

Physics simulator and validator. ZMP with angular-momentum term, per-contact friction, CCD on handstrikes, self-contact, same-build determinism. V3 static, V4, V5, V7.

- **Accept:** handstand and freeze load as editable poses; "Test" returns `holds` / `slips` / `falls` with a named cause; penetration within tolerance
- **Verify:** recorded-run comparison identical on one build; contact report shows cone membership and penetration; no silent acceptance path

### H3 — Momentum moves

Dynamic stability criterion, contact state machine (`feet` / `hands` / `mixed` / `flight`), continuous sliding contact, authored momentum and friction inputs. V3 dynamic.

- **Accept:** windmill, flare, top rock and footwork load with contact anchors; validator confirms the authored path stays within tolerance and contact order matches schedule
- **Verify:** the signature moves are classified stable without suppressing their momentum

### H4 — A routine, not a single move

Timeline, interpolation, named move library, counts and music sync, export, playhead scrub and physics preview.

- **Accept:** a full routine of hundreds of keyframes plays repeatably on the low-end baseline; every state reversible, including to factory
- **Verify:** replay from authored data identical on one build; export round-trips

### H5 — Full choreography

One to eight dancers on a shared stage, dancer rail, group and individual playback, inter-dancer contacts. V8 composition.

- **Accept:** partner contact and group timing hold under V1–V8; a dancer's support base can be another dancer
- **Verify:** per-dancer invariants hold independently and inter-dancer contact passes its own invariant

## Standing tracks (every horizon, not a phase)

- **Access floor:** bright-room contrast, keyboard and screen-reader parity, low-end degrade mode, touch targets. A horizon that breaks this track does not exit
- **Verification gate:** each phase ends with a numbered verdict — PASS/FAIL, what, evidence. Fail stops the next phase
- **Journal:** every shipped change appends a dated entry the verdict cites

## Explicitly out of scope

- A physics sandbox or ragdoll toy — emergent motion cannot plan a routine
- Motion capture, skeletal tracking, or importing real dancer scans
- Universal "precise" biomechanics for arbitrary bodies — precision is for the configured dancer
- Mathematical proof of contact-rich hybrid dynamics — a checkable spec and executable assertions instead
- Cross-device bit-exact physics — authored playback is exact; physics is device-scoped

## Long-horizon direction

The workbench becomes a shared language for movement: a move format that can be authored once and reused across teaching, rehearsal and research, with a library that grows from the community that needs it most. The direction is carried by the file format and the invariant set, not by any single feature.

## Next gate

Owner confirmation of this pitch and phase sequence. On confirmation, H0 begins with the mock; the task ledger opens only then.
