# Motion-data sources for a 3D breaking designer

Date: 2026-11-20
Purpose: find **real** motion data that can drive a 3D biomechanics breaking/breakdance
designer, and decide whether a throwaway `file://` Three.js mock can play a real
breakdance clip with no build step.

## Scope and verification rule

"Verified? = Yes" below means the primary page was fetched and the specific claim
was read directly in this research session (2026-11-20). A source whose exact
permalink could not be captured is marked No and called out explicitly. Nothing
here is inferred from a secondary write-up unless labelled as such.

## Source table

| Source | What it offers | License / cost | Format | Concrete URL | Verified? |
|---|---|---|---|---|---|
| CMU mocap | 2,500+ sessions. Literal breakdance: subject 90 trial 28 is named "breakdance"; same subject has moonwalk, Russian dance, cartwheels, flips, ball walks, wide-leg rolls | Free for all uses incl. commercial; no resale of raw data; citation requested | ASF/AMC ASCII (Euler angles), bulk ZIPs; scale 0.056444 → metres | http://mocap.cs.cmu.edu/subjects/90/90_28.amc | Yes |
| ACCAD Open Motion (Ohio State) | "Break Dancer 1" plus handspring, swagger, martial-arts sets; Male/Female BVH libraries (81 / 149 files) | **CC BY 3.0** — attribution, commercial OK | BVH, AMC, C3D, TVD, TXT, MOV | https://accad.osu.edu/research/motion-lab/mocap-system-and-data | Yes |
| Three.js BVHLoader | Official addon: `.parse(text)` and `loadAsync(url)` return a skeleton + `AnimationClip` | MIT (three.js) | BVH text | https://threejs.org/docs/pages/BVHLoader.html | Yes |
| Mixamo | Large keyframed library incl. breakdance-style moves; auto-rig to your skeleton | Free with Adobe ID; royalty-free personal/commercial; raw FBX/BVH may not be redistributed; login required to download | FBX Binary, Collada `.dae` (BVH only via Blender) | https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html | Yes (license); see login caveat |
| AMASS | 15 datasets unified, 40+ hours, 11,265 motions, 344 subjects; includes CMU + DanceDB (3.5 h dance); SMPL/H body params | Non-commercial research/education/artistic; registration; commercial via ps-license@tue.mpg.de | SMPL/H (NPZ) | https://amass.is.tue.mpg.de/ | Yes |
| SMPL-X | Parametric body with hands and face; body meshes and animated FBX | Body assets CC-style; full model/software non-commercial, registration, patents noted | OBJ, animated FBX | https://smpl-x.is.tue.mpg.de/bodylicense.html | Yes |
| Rokoko Motion Library | Thousands of assets; a 6-piece free dance pack (Mixamo skeleton, 30 fps) | Many free, commercial use OK; BVH/CSV export only on paid plans | FBX (free); BVH/CSV (paid) | https://www.rokoko.com/resources/rokoko-mocap-6-free-dance-animations | Yes |
| DeepMotion | AI video → 3D mocap | Free tier 60 s/month, personal non-commercial; commercial needs paid plan; no standalone redistribution | FBX, BVH, MP4, GLB | https://www.deepmotion.com/faq | Yes |
| Plask | Browser-based AI mocap | Free 15 s/day, 1 GB; commercial terms only a vague "Commercial subscription plan" | FBX, GLB, BVH | https://plask.ai/en-US/pricing | Yes |
| Move AI | AI video → mocap | 30 one-time free credits, 30 s video; Output license transferable but bars competing products and AI training | FBX, BVH, GLB, USDZ, BLEND, C3D, JSON | https://docs.move.ai/knowledge/move-one-pricing | Yes |
| Motorica Dance Dataset | ~6 h BVH across 8 street/jazz styles | Non-commercial, no redistribution | BVH | https://github.com/simonalexanderson/MotoricaDanceDataset | Yes |
| BRACE | Breakdancing sequences as body keypoints | S-Lab non-commercial licence | Keypoint JSON | https://github.com/dmoltisanti/brace | Yes |

Leads seen only in third-party indexes and **not** verified at a primary source:
Bandai-Namco motion dataset (cited as CC BY-NC 4.0), `mocapflow` (cited as CC0),
and `orangeduck/motorica-retarget`. Treat their licence claims as unconfirmed until
the owning page is fetched.

## Strongest real breakdance finding

CMU subject 90 is the clearest hit. The subject page labels trial 28 "breakdance"
and the raw AMC was fetched directly (23,103 lines) at
http://mocap.cs.cmu.edu/subjects/90/90_28.amc — not a demo, an actual recorded
breakdance session. Licence and scale are documented at
http://mocap.cs.cmu.edu/faqs.php and http://mocap.cs.cmu.edu/info.php. CMU publishes
the whole corpus as bulk ZIPs (`allasfamc.zip`, `allc3d_*.zip`, `allavi.zip`);
do not crawl individual trial files ([faqs.php](http://mocap.cs.cmu.edu/faqs.php)).

The catch: CMU ships **ASF/AMC**, not BVH. Three.js plays BVH. AMC must be converted
offline (Blender or the cgspeed conversion) before a BVHLoader can read it.

ACCAD is the most permissive verified source: the entire Open Motion Project is
CC BY 3.0 (licence badge on
https://accad.osu.edu/research/motion-lab/mocap-system-and-data). Its literal
"Break Dancer 1" sample is offered as MOV/C3D/TVD/TXT, while "Figure Handspring 1"
and "Figure Swagger 1" are offered as BVH on the same page — breakdance-adjacent
motion already in the format Three.js wants.

## Recommendation for a `file://` browser mock (no build step)

The existing mock (`docs/mocks/2026-11-20-dance-workbench-live/mock.html`) already
proves the delivery pattern: an importmap pulls `three@0.160.0` from unpkg and a
module script drives a hand-coded skeleton, all from `file://`. Extend that pattern:

1. Add the addons path to the existing importmap:
   `"three/addons/": "https://unpkg.com/three@0.160.0/examples/jsm/"`.
2. Import `BVHLoader` from `three/addons/loaders/BVHLoader.js`.
3. **Embed** the BVH as a JavaScript template literal in the page and call
   `new BVHLoader().parse(bvhText)` → `{ skeleton, clip }`; play the clip with an
   `AnimationMixer`. This works from `file://` because no network file read occurs.
4. Source the embedded text from ACCAD's handspring/swagger BVH (already BVH) or
   convert CMU `90_28.amc` to BVH offline once, then paste it in.

Do **not** call `fetch()` for the motion file. From a `file://` page, browsers block
`fetch()` of another local file, and cross-origin `fetch()` of a remote `.bvh`
fails CORS. The three.js demo at
https://github.com/mrdoob/three.js/blob/dev/examples/webgl_loader_bvh.html uses
`loadAsync('models/bvh/pirouette.bvh')`, which assumes an HTTP server — it will not
work from `file://` without one.

## Honest verdict on the file:// question

**No — a `file://` Three.js page can play a real breakdance clip only if the motion
data is embedded in the page as text (or served locally); browsers block `fetch()`
of a remote or sibling motion file from `file://`, so "fetch a real breakdance clip
from a URL and play it with no build step" is not possible.** Embedding preserves
"no build step" but is a manual one-time paste, not a live fetch.

## Top 5 usable sources

1. CMU subject 90 trial 28 — real breakdance, free commercial use, AMC needs conversion — http://mocap.cs.cmu.edu/subjects/90/90_28.amc
2. ACCAD Open Motion — CC BY 3.0, breakdance/handspring BVH — https://accad.osu.edu/research/motion-lab/mocap-system-and-data
3. Three.js BVHLoader — official parser, the playback key — https://threejs.org/docs/pages/BVHLoader.html
4. Mixamo — broadest library, free with login, not redistributable — https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html
5. Motorica Dance Dataset — 6 h of street/jazz BVH, non-commercial — https://github.com/simonalexanderson/MotoricaDanceDataset
