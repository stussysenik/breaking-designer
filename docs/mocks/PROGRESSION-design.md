# Design verdict — progression gallery (2026-11-20)

**Ask served** — the owner asked to *"create another html... so eventually in the mocks folder we
can see how it progress and grows in general the idea."* This page is that living gallery.

**What this is** — `PROGRESSION.html` in `docs/mocks/`, a self-contained, owner-facing timeline of
the idea's steps. Each card is one dated, throwaway HTML already kept in this folder:

- **01 · Static workbench** — the three chrome directions and system overlay; fixed the vocabulary
- **02 · Live rig workbench** — operable posing, IK, six fixtures; question answered YES
- **R · Research pass** — three cited notes grounding motion sources, animation craft, biomechanics
- **03 · Motion review** — latest; six moves × four bodies × three ranges with timing + music

Every thumbnail is a real browser capture from that mock, loaded by relative path so the page works
from `file://` with no build step. Every card links to the live mock and its `design.md`.

**Verdict — YES.** The growth of the idea is legible at a glance, step order is dated, and each
claim of "verified" points to a capture. The page makes the honest split visible: what was
browser-proven versus what is still gated on owner yes.

## Evidence

Headless Chrome, SwiftShader, 1440×1000, full-page capture `PROGRESSION-shot.png`:

- **11 of 11 images loaded**, zero broken (`naturalWidth > 0` on every `<img>`)
- **19 of 19 links** carry an `href` (mocks, design.md, research notes)
- **4 timeline nodes** render in order: `01`, `02`, `R`, `03`
- **Zero console errors**, zero failed network loads
- No external imports — entirely relative paths, so it opens offline from disk

## Honest limits

- The gallery is a **view, not a source of truth** — the facts live in each mock's `design.md`;
  if a mock is edited, the card copy must be updated with it.
- All surfaces are labelled procedural / not mocap / not production, including in the page chrome.
- Captures are dated 2026-11-20; adding a later step means adding a dated folder and a card.

**Still gated** — production code and the task ledger open only on owner yes against these shots.
