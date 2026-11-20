# Animation craft, rigging & practitioner knowledge — literature review

**Date** 2026-11-20
**Target** the throwaway Three.js breakdance designer in this repo — a browser mock with **no physics engine**, no mocap, no GPU training. Every "Transfers" note is written for that rig.
**Method** 12 web searches across the five areas below; the load-bearing pages were then fetched directly to confirm numbers.

## Verification legend

- **FETCHED** — page opened directly this session; quoted numbers/claims confirmed in the returned text.
- **SNIPPET** — URL and claim come from a search-result snippet only; page not opened. Treat numbers as indicative, re-check before relying on them.
- **BLOCKED** — URL is real and came from the search index, but the site refused automated fetch (403) or served a JS shell. Thread title/topic from snippet; content not independently confirmed.

No paper or thread below was invented. Where I could not confirm a detail, the entry says so.

---

## 1. Rigging — IK vs FK, two-bone IK, spline IK, control rigs

### Blender manual — Inverse Kinematics introduction
URL: https://docs.blender.org/manual/en/latest/animation/armatures/posing/bone_constraints/inverse_kinematics/introduction.html
Status: SNIPPET
- Defines IK (move the end effector, solver poses the chain) against FK (rotate each bone), and contrasts the Standard (CCD-like) and iTaSC solvers.
- Documents the Bone IK panel: IK Stretch, Lock, Stiffness, per-axis limits; uses a two-bone arm as the worked example.
- **Transfers:** the two-bone arm is exactly our planted-hand case. Default to IK for contact limbs (hand/foot on floor), FK for free limbs mid-air — never one mode for the whole figure.

### Blender manual — IK Constraint
URL: https://docs.blender.org/manual/en/latest/animation/constraints/tracking/ik_solver.html
Status: SNIPPET
- Constraint fields: Target, Pole Target, Iterations, Chain Length. Notes IK runs **after** all other constraints on the bone.
- **Transfers:** expose Target + Pole Target + Chain Length as the three public controls of each arm/leg. Chain Length 2 on the forearm means "hand pinned, elbow solved" — the core of a freeze or hand-plant.

### Blender manual — Spline IK
URL: https://docs.blender.org/manual/en/latest/animation/armatures/posing/bone_constraints/inverse_kinematics/spline_ik.html
Status: FETCHED (page resolves as Blender 5.3 Manual; guidance text from search snippet)
- Spline IK fits a chain to a curve; explicitly recommended for **spines/tails/tentacles**. Standard IK takes priority if both are present. Guidance: roughly one hook/control per 3–5 bones and bones of roughly equal length.
- Companion constraint page: https://docs.blender.org/manual/en/latest/animation/constraints/tracking/spline_ik.html (Chain Length, Even Divisions, Chain Offset, Y Scale Mode, XZ Scale Mode / Volume Preservation) — SNIPPET.
- **Transfers:** drive the torso with a 3–4 control curve (pelvis / mid / chest / head) instead of rotating six vertebrae by hand. Volume Preservation stops the waist collapsing when the dancer folds into a freeze — worth faking in Three.js by scaling the sampled curve frame.

### Rigify `limbs.spline_tentacle`
URL: https://docs.blender.org/manual/en/4.5/addons/rigging/rigify/rig_types/limbs.html
Status: SNIPPET
- Rigify's spline limb rig: start / middle / end controls plus FK controls, with **IK–FK snapping**.
- **Transfers:** the snapping idea is the important part — when a hand leaves the floor, bake the IK pose to FK so the hand keeps its world position while the limb swings free. Without a snap, contact-to-air transitions jump.

### Unity — Inverse Kinematics (Mecanim)
URL: https://docs.unity.com/en-us/engine/6000.3/manual/animation-section/animation-mecanim/avatar-creationand-setup/inverse-kinematics
Status: SNIPPET
- Runtime IK via `SetIKPosition`/`SetIKPositionWeight` called from `OnAnimatorIK`, with an "IK Pass" enabled on the layer.
- **Transfers:** animate the **weight**, not just the target. A planted-hand freeze is weight 1 for the contact frames, easing to 0 as the hand releases; a binary switch is what makes rigs pop.

### Unity blog — Mecanim Humanoids
URL: https://unity.com/blog/engine-platform/mecanim-humanoids
Status: SNIPPET
- Humanoid muscle space is normalized to [-1, 1]; IK squash/stretch is capped at about **5% of limb length** by default.
- **Transfers:** clamp any stretch on our limbs to ~5% when a hand is pinned and the body travels — more than that reads as rubber and kills the illusion of body weight.

### Unreal — Control Rig Full Body IK
URL: https://dev.epicgames.com/documentation/unreal-engine/control-rig-full-body-ik-in-unreal-engine?lang=en-US
Status: SNIPPET
- FBIK is position-based: per-bone settings, preferred bend angles, Free/Limited/Locked degrees of freedom, optional squash/stretch.
- **Transfers:** the "preferred angle" concept is a cheap anti-knee-pop trick — bias the solver toward the dancer's natural elbow/knee bend direction instead of letting it flip.

### Unreal — `FRigUnit_TwoBoneIKSimpleVectors`
URL: https://dev.epicgames.com/documentation/unreal-engine/API/Plugins/ControlRig/FRigUnit_TwoBoneIKSimpleVectors?application_version=5.8
Status: SNIPPET
- World-space two-bone IK node: pole vector, `StretchStartRatio` / `StretchMaximumRatio`. Companion transform variant: https://dev.epicgames.com/documentation/unreal-engine/API/Plugins/ControlRig/FRigUnit_TwoBoneIKSimpleTransfor-?lang=en-US (primary/secondary axis, `SecondaryAxisWeight`).
- **Transfers:** a pole vector plus a capped stretch ratio is the minimal solver spec for an arm that supports the body's weight.

### Unreal — Control Rig editor (4.27)
URL: https://docs.unrealengine.com/4.27/en-US/control-rig-editor-in-unreal-engine
Status: SNIPPET
- Documents TwoBoneIK / FK nodes, "Apply FK", and a pole-target control.
- **Transfers:** corroborates the Blender/Unity picture across three engines — the portable pattern is *2-bone IK + pole + weight + FK bake*, not any vendor's implementation.

---

## 2. Principles of believable motion (including quantitative cues)

### Adobe — 12 principles of animation
URL: https://www.adobe.com/creativecloud/animation/discover/principles-of-animation.html
Status: SNIPPET
- Anticipation, follow-through/overlap, ease in/out (**more frames at the start and end** of a move), arcs.
- **Transfers:** our keyframe easing should cluster samples at the start/end of each power move; linear interpolation is the single biggest "AI-looking" tell.

### NFB blog — 12 principles
URL: https://blog.nfb.ca/blog/2015/03/20/12-principles-animation
Status: SNIPPET
- Weight cue: a **fast stop reads heavy**, a gradual stop reads light. Arcs **flatten as momentum increases**.
- **Transfers:** for a heavy landing, snap the pelvis to ground in few frames and hold; for a floaty freeze, ease in over many frames. Speed up the arc as a spin accelerates.

### Pluralsight — understanding the 12 principles
URL: https://www.pluralsight.com/resources/blog/software-development/understanding-12-principles-animation
Status: SNIPPET
- Overlap: motion propagates shoulder → arm → elbow → hand with a **few-frame lag**; also defines the "moving hold".
- **Transfers:** add 2–4 frame offsets down each limb chain. A body part that arrives on the same frame as the torso looks robotic; the moving hold (tiny residual drift during a freeze) is what makes a freeze read as balanced rather than paused.

### Toon Boom help centre — 12 principles
URL: https://helpcentre.toonboom.com/hc/en-ca/articles/57087608774931-About-the-12-Principles-of-Animation
Status: SNIPPET
- Distinguishes drag from overlap; notes drawings are **clustered where motion is slower**.
- **Transfers:** same as Adobe's ease note — allocate keyframes by velocity, not uniformly across the timeline.

### eCampus Ontario — Principles of animation
URL: https://ecampusontario.pressbooks.pub/multimediacomm/chapter/principles-animation
Status: SNIPPET
- Follow-through oscillation should **damp** (decreasing amplitude each cycle); arcs flatten with speed.
- **Transfers:** when a limb settles after a stop, use a decaying sine (each swing smaller) rather than a constant wobble.

---

## 3. Physics-based & data-driven animation

### 3.1 Physics-based RL / imitation (the "make it truly physical" branch)

#### DeepMimic — Peng, Abbeel, Levine, van de Panne (SIGGRAPH 2018 / TOG)
URL: https://arxiv.org/abs/1804.02717
URL (full text, numbers verified here): https://arxiv.org/html/1804.02717
Project page: https://xbpeng.github.io/projects/DeepMimic/
DOI: 10.1145/3197517.3201311
Status: **FETCHED** (abstract + full HTML)
- RL policy imitates reference clips inside a physics sim, with a task reward on top. Verified from the HTML: the imitation reward is `rᵢ = 0.65·pose + 0.10·velocity + 0.15·end-effector + 0.10·center-of-mass`, policy queried at **30 Hz** driving PD targets, phase variable φ ∈ [0,1], and two critical training tricks — **reference state initialization (RSI)** and **early termination** on torso/head ground contact.
- Verified skill table (humanoid, seconds / millions of samples): Headspin 1.92 s / 112 M, Spin 4.42 s / 191 M, Cartwheel 2.72 s / 51 M, Backflip 1.75 s / 72 M, Sideflip 2.44 s / 64 M, Vault 1-Handed 1.53 s / 41 M. This is the strongest evidence that **inverted, hand-supported, rotational moves are the hardest thing to learn** — the headspin and spin need 2–4× the samples of a walk.
- **Transfers:** none of the training is reproducible here, but two ideas are: (a) *end-effector error matters ~1.5× center-of-mass error* — so pinning the planted hand is worth more than perfecting the body arc; (b) early termination is a design principle for our mock — if a pose's COM leaves the support polygon, show it as a fall state rather than silently floating.

#### DeepMimic digest (secondary, for interpretation only)
URL: https://peasant98.github.io/digest/1804.02717
Status: SNIPPET
- Claims ~0.7 imitation / 0.3 task weighting at the outer reward, ~60 M samples ≈ 2 days on 8-core CPU, and a linearly advancing phase (timing not user-adjustable). Non-authoritative — use only as a reading aid.

### 3.2 Motion VAEs and diffusion (the "generate motion from data" branch)

#### MDM — Human Motion Diffusion Model (Tevet et al., ICLR 2023)
URL: https://arxiv.org/abs/2209.14916 (abstract **FETCHED**: confirms transformer, predicts the **sample rather than the noise**, enabling geometric losses such as **foot contact**; text-to-motion and action-to-motion SOTA on "lightweight resources")
URL: https://guytevet.github.io/mdm-page (official project page with code/demo) — SNIPPET
Full-text details (SNIPPET, not fetched): T=1000 cosine-noise steps; ~3 days on a single RTX 2080 Ti; supports text/action-to-motion, in-betweening, body-part editing.
- **Transfers:** the transferable idea is **in-betweening with body-part constraints** — give the mock two key poses and solve only the torso, leaving a pinned hand fixed. The model/training itself is out of reach.

#### PhysDiff — NVIDIA, physics projection into diffusion
URL: https://arxiv.org/html/2212.02500v3
Status: SNIPPET
- Projects diffusion outputs into a physics simulator; reported **>78% physics-error reduction**; reuses the MDM denoiser.
- **Transfers:** conceptual only — "post-process a kinematic pose so contacts/COM obey physics" is the idea. We can't simulate, so we fake it with contact constraints.

#### Motion VAE lineage
URLs: https://arxiv.org/abs/2204.01565 (HiT-DVAE) · https://arxiv.org/abs/1808.04545 (MT-VAE) · https://arxiv.org/html/2104.05670v2 (ACTOR Transformer VAE)
Status: SNIPPET
- Hierarchical / transformer VAEs that learn a latent space of motions for generation and editing; Character Controllers using Motion VAEs (Ling et al., TOG 2020) is the production-adjacent reference, cited in EDGE's bibliography (fetched).
- **Transfers:** latent motion editing is the research ancestor of "pick a move, adjust a parameter." Too heavy for the mock; note it so we don't mistake a VAE for a quick win.

### 3.3 RL locomotion and environment design

#### "Learning Locomotion Skills Using DeepRL: Does the Choice of Action Space Matter?" — Peng & van de Panne, SCA 2017
URL: https://arxiv.org/abs/1611.01055
Status: SNIPPET
- Compares torques, muscle activations, target joint angles and velocities as action spaces; best student paper at SCA 2017 (per search snippet).
- **Transfers:** action-space choice decides motion character. If we ever expose "physics-lite" controls, target **joint angles** (kinematic, stable) rather than torques.

#### "Learning to Locomote: Understanding How Environment Design Matters for Deep RL" — Reda, Tao, van de Panne, MIG 2020
URL: https://dl.acm.org/doi/10.1145/3424636.3426907
Status: SNIPPET — **verify the title before citing**: this ACL DOI is a *different paper* from the action-space paper above; the two are easily confused.
- Studies how environment/curriculum design affects learned locomotion.
- **Transfers:** curriculum thinking — build the mock so a move is learned/rehearsed from an easy pose first, then advanced. No direct code transfer.

#### DeepLoco — Peng et al., SIGGRAPH 2017
URL: https://dl.acm.org/doi/10.1145/3072959.3073602
Status: SNIPPET
- Hierarchical deep RL for locomotion with an imitation term; cited as a limited precursor by DeepMimic (confirmed in the fetched DeepMimic related-work section).
- **Transfers:** historical context only.

### 3.4 Retargeting

- DeepMimic full text (fetched) has a dedicated **Retargeting** section with three variants: character retargeting, environment retargeting, **physics retargeting**, and demonstrates keyframed (non-mocap) characters (T-Rex, dragon). Its multi-clip "composite policy" (value-function-weighted mixture of per-skill policies) is a concrete way to sequence a library of moves.
- **Transfers:** the mock is a **kinematic retargeting problem** — one stylized humanoid, hand-authored key poses. The portable lessons are: keep a library of discrete skills, select by a quality/feasibility score, and keep clip lengths explicit (DeepMimic reports cycle times per skill — useful as sanity values for how long a freeze or spin should last).

### 3.5 Verdict — research vs browser production

**Research-grade, not feasible in this mock:** DeepMimic-style RL (needs a rigid-body simulator and tens of millions of samples), MDM/PhysDiff/diffusion (GPU training, datasets, or a physics projection), Motion VAEs (trained latent space), and large-scale dance generation (Jukebox features, 4× A100). None belong in a throwaway Three.js file.

**Feasible here:** FK/2-bone IK with pole targets, animated IK weights, FK-bake on contact release, spline-IK-like spine from a 3–4 point curve, copy-rotation end effectors, hand-authored arcs with easing, anticipation/overlap via per-chain frame offsets, contact-consistency checks (no sliding while weight is on a hand), and a pose library with explicit durations. These are the techniques that actually decide whether an upside-down move reads as real.

---

## 4. Procedural dance generation

### EDGE — Editable Dance Generation From Music (Tseng, Castellon, Liu; Stanford)
URL: https://arxiv.org/html/2211.10658 (abstract URL: https://arxiv.org/abs/2211.10658)
Status: **FETCHED** (full HTML)
- Verified specifics: pose is **151 dimensions** = 24-joint SMPL 6-DOF rotations (147) + 4 binary foot-contact labels; single transformer decoder + frozen **Jukebox** music features; classifier-free guidance; trained on **AIST++ (1,408 dances), 5-second clips @ 30 FPS, 49 M params, 4× A100 for 16 h**. New **PFC** (Physical Foot Contact) metric needs no physics sim; **Contact Consistency Loss** wins **61.8%** of plausibility matchups vs. the ablated model.
- Critically, the paper's own limitations section says PFC assumes **only feet** touch the ground and "cannot be applied without modification to motions such as gymnastics routines, where a variable number of non-foot (e.g. hand) contacts are integral" — i.e. it explicitly does not handle breaking/floorwork.
- **Transfers:** two usable ideas — (a) **joint-wise + temporal masking for in-betweening** ("hold this hand fixed, solve the rest"), which is a clean spec for our keyframe interpolation; (b) a contact-consistency check punishing a "planted" hand that slides. Do not try to reproduce the model.

### Bailando — actor-critic GPT with choreographic memory
URL: https://arxiv.org/abs/2203.13055
Status: SNIPPET
- Music-conditioned dance via actor-critic GPT; EDGE's fetched comparison reports Bailando's bone lengths change up to **±20%** over a sequence — a useful warning.
- **Transfers:** keep bone lengths **rigid** in our rig. Stretching limbs is an instant realism failure.

### Lodge — coarse-to-fine diffusion with dance primitives
URL: https://arxiv.org/html/2403.10518v2
Status: SNIPPET
- Two-stage diffusion, "dance primitives", Foot Refine Block, three choreographic rules.
- **Transfers:** the **primitive + refine** decomposition maps well to a mock: pick a primitive (freeze / spin / hand-plant), then refine contact and timing locally.

### GCDance (for the inference-cost comparison table)
URL: https://arxiv.org/html/2502.18309v3
Status: SNIPPET
- Reports per-clip inference time (from the snippet): EDGE 0.13 s, Bailando 0.94 s, FACT 33.20 s, GCDance 0.22 s. Numbers are from the snippet and should be re-checked before quoting.
- **Transfers:** confirms modern dance models can be fast at inference — but each still needs offline training and large data, so this doesn't change the browser verdict.

### Atomic Movements / AtomicDance
URL: https://arxiv.org/html/2607.13978v1 · code: https://github.com/oceanflowlab/AtomicDance
Status: SNIPPET — arxiv ID/date not independently confirmed; verify before citing.
- Decomposes dance into atomic movement units.
- **Transfers:** the "atom" idea supports a **pose library of short moves** stitched by in-betweening — the most realistic browser-scope approach to procedural dance.

---

## 5. Consolidated quantitative guidance

These are the numbers worth pinning to the rig. Source and verification are inline.

| Value | Meaning | Source / status |
|---|---|---|
| 2 bones | IK chain for a planted hand/foot; animate target weight, not a binary switch | Blender/Unity/Unreal docs (SNIPPET) |
| ~5% limb length | cap on IK squash/stretch | Unity Mecanim blog (SNIPPET) |
| 1 control per 3–5 bones; equal-length bones | spline-IK spine setup | Blender spline IK manual (page FETCHED, text SNIPPET) |
| 2–4 frames lag | overlap between shoulder → arm → elbow → hand | Pluralsight (SNIPPET) |
| more keys at start/end | easing by clustering keys where motion is slow | Adobe / Toon Boom (SNIPPET) |
| decreasing amplitude | damped follow-through oscillation | eCampus Ontario (SNIPPET) |
| fast stop = heavy | weight cue for landings | NFB (SNIPPET) |
| 0.65 / 0.10 / 0.15 / 0.10 | DeepMimic pose / velocity / end-effector / COM reward weights | DeepMimic HTML (FETCHED) |
| 30 Hz | DeepMimic policy rate (PD targets) | DeepMimic HTML (FETCHED) |
| 112 M / 191 M samples | headspin / spin training cost vs ~50–60 M for a walk | DeepMimic HTML (FETCHED) |
| 151 dims | EDGE pose: 147 joint + 4 contact bits | EDGE HTML (FETCHED) |
| 5 s @ 30 FPS | EDGE training clip length | EDGE HTML (FETCHED) |
| ±20% | bone-length drift in Bailando (avoid) | EDGE HTML (FETCHED, reporting on Bailando) |
| 61.8% | contact-consistency-loss plausibility win rate | EDGE HTML (FETCHED) |
| >78% | PhysDiff physics-error reduction (SNIPPET — re-check) | PhysDiff HTML (SNIPPET) |

---

## 6. Forum / community threads (real URLs, practitioner detail)

Status note: StackExchange returned **HTTP 403** and Reddit served a **JS shell** to automated fetch, so thread bodies below come from search snippets, not independent reads. URLs are real; claims are attributed to the thread, not verified as fact.

### Hand-supported / weight-bearing rigs (most relevant to breaking)

- **Prevent movement of hands on push-up animation** — https://blender.stackexchange.com/questions/103291/prevent-movement-of-hands-on-push-up-animation (BLOCKED 403)
  Snippet advice: put the upper/lower arm and hand in one connected chain, apply **IK chain length 2 on the lower arm targeting the hand**, and Copy Rotation onto the target; animate the body and the arm follows. Direct analogue of a freeze or hand-plant.

- **IK setup that allows hands to stay planted** — https://blender.stackexchange.com/questions/303030/whats-an-ik-setup-that-allows-hands-to-stay-planted (BLOCKED 403)
  Snippet advice: while weight shifts, put IK on the **lower arm, chain length 2, targeting the hand** — not on the hand with chain length 3. Same lesson as above, different wording.

- **IK can you prioritise position over rotation** — https://blender.stackexchange.com/questions/41020/ik-can-you-prioritise-position-targeting-over-rotation (BLOCKED 403)
  Snippet advice: keep IK bones coplanar, use a **pole target**, and set hand orientation with **Copy Rotation** rather than raising the IK rotation weight. Prevents the wrist twisting when the hand bears weight.

### Solver failure modes

- **Why are my IK legs shaking/jittering** — https://blender.stackexchange.com/questions/322769/why-are-my-ik-rigged-legs-shaking-jiterring (BLOCKED 403)
  Snippet advice: inspect motion paths, tighten key spacing near the apex, add hip pitch/yaw/roll; many production rigs are fully hand-keyed; FK trades easy ground contact for other problems. The knee-pop warning to design around.

- **SetIKHintPosition / weight has no impact** — https://gamedev.stackexchange.com/questions/174704/setikhintposition-and-setikhintpositionweight-seems-to-have-no-impact (BLOCKED 403)
  Snippet advice: IK hints only control **redundant degrees of freedom** (which way the elbow points) and their effect vanishes at full extension; use an additive layer for lean. Explains why a pole target "stops working" on a straight arm.

- **Remove IK target after a certain point** — https://blender.stackexchange.com/questions/197452/how-to-remove-ik-target-after-a-certain-point-without-breaking-the-animation (BLOCKED 403)
  Snippet advice: bake the action with visual keying / clear constraints, or run **two IK constraints with animated weights**. This is the release-from-contact transition.

- **Advanced hand rig** — https://blenderartists.org/t/advanced-hand-rig/459645 (SNIPPET)
  "Targetless IK" described as an old hack; alternative hand rigs shown. Useful as a "don't over-engineer" counterpoint.

### Breaking / upside-down / weight specifically

- **Breakdance animation** — https://www.reddit.com/r/animation/comments/1ds0fep/breakdance_animation (BLOCKED — JS shell)
  Snippet: a "weightless" one-hand bouncing breakdance clip; commenters ask whether it's mocap and criticise it for not following physics. Exactly the failure mode our mock must avoid.

- **My first breakdance animation attempt — flare / power move** — https://www.reddit.com/r/blender/comments/9ne7xj/my_first_breakdance_animation_attempt_flare_power (BLOCKED — JS shell)
  Snippet: author notes "still a lot to do to make the animation look realistic." Practitioner-scale honesty about how hard floorwork is.

- **Tips for creating weight in a run cycle** — https://www.reddit.com/r/animation/comments/sh66a9/tips_for_creating_weight_in_a_run_cycle/ (BLOCKED — JS shell)
  Snippet advice: tilt forward, land heavier by lowering the body, reduce foot height, involve torso/arms/head. Weight cues that transfer to any grounded move.

- **"Feels like" / mirrored descent** — https://www.reddit.com/r/animation/comments/qzdpnu/hi_ill_appreciate_any_feedback_on_this_feel_like (BLOCKED — JS shell)
  Snippet criticism: a mirrored descent implies an unnatural arc and momentum that would cause a fall. Reminder to check arc and momentum, not just pose.

- **Upright in Blender, upside-down in game engines** — https://blenderartists.org/t/model-animation-appears-upright-in-blender-but-appears-upside-down-in-game-engines/1102415 (SNIPPET)
  Export/axis issue; relevant if any pose data crosses tools.

**Best three threads for this project:** the two hand-plant threads (`103291`, `303030`) and the IK-release thread (`197452`) — they are the complete contact lifecycle: plant → hold under weight → release.

---

## 7. Bottom line for the Three.js mock

1. Build the rig around **2-bone IK + pole + animated weight** for arms and legs; keep free limbs FK.
2. Spine from a **3–4 control curve**, with volume preservation faked by scaling the curve frame.
3. Store moves as a **library of key poses with explicit durations**; interpolate with clustered keys, arcs, 2–4 frame overlap, and damped follow-through.
4. Add a **contact-consistency check** — a hand/foot marked planted must not slide — and a **fall state** when the COM leaves the support region. That is our stand-in for DeepMimic's physics.
5. Keep bone lengths rigid; cap stretch ~5%.
6. Do **not** attempt RL, diffusion, VAEs or dance-generation models here. They are research-grade, need simulators/GPU/data, and would make a throwaway mock slower and less truthful, not more.
