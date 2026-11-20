#

```
I'd like to build the full precise designer of dance moves for one full figurine and then scale it for dance choreography so you could plan your full choreography + upside-down like breaking and such moves... with full physics and friction
```

```
Well let's talk what's possible... it has to be precise and match like bio-mechanics and like yeah... a full workbench + physics so like individual points you could move it's not as easy as you think.... so let's talk first about the approach system design and everything
```

Physics:
```
Teacher mode — no code yet, this is the design conversation.
Your instinct is right: "precise + physics + draggable points" are three goals that pull against each other. Here's the architecture I'd propose and where it actually gets hard.
The core tension
- Constrained IK posing gives exact, repeatable joint angles, but a dragged pose can be anatomically impossible or physically unstable
- Physics gives honest gravity, friction and contact, but motion is emergent and hard to repeat for a planned routine
- Biomechanics adds hard constraints on top: joint limits, mass distribution, center of mass, and a support base that switches from feet to hands mid-move
Recommended shape — four layers
- Domain model (pure data): Skeleton (segments, lengths, masses, joint graph, limits) → Pose (joint angles at a time) → Move (keyframes + timing) → Choreography (timeline of moves, one or many dancers)
- Solvers (pure functions): forward kinematics, constrained IK for dragging, a physics stepper that drives joints with spring-damper motors, and a biomechanics validator that flags impossible/unstable poses
- State: atomic and immutable, with a finite state machine Posing → Simulating → Playing → Scrubbing
- Workbench UI (dumb): canvas figure with draggable joint handles, ground plane with visible friction, keyframe timeline, named-move palette, multi-dancer stage
Direct manipulation of "individual points"
- End-effectors (hands, feet, head) solve by IK with joint-limit projection
- Interior points (knee, elbow, pelvis) drag as soft constraints that pull connected segments while respecting bone lengths
Physics engine
- Planck.js (Box2D) or Rapier2D over Matter.js: real revolute joints, proper friction, stable contacts, deterministic replay
- Fixed timestep around 1/120s with substepping, because stiff muscle-like joints go unstable at large steps
Why this isn't easy
- A handstand is an inverted pendulum: it only holds if the center of mass sits over the hands and friction is high enough, otherwise it slips and falls
- The root can't be fixed to the feet — in a freeze or handstand support moves to the hands, so the solver must switch bases mid-move
- Windmills and flares are momentum-driven: you cannot pose them statically, you need timed contact schedules and injected angular momentum
- Stiff joint motors fight solver stability — tuning is a real part of the work
Three horizons
- Short-term: one figure, constrained IK posing, ground + gravity, save/load keyframes — a visible, operable workbench
- Build: physics playback with joint motors, friction, move library, timeline, stability flags
- Long-horizon: multi-dancer choreography, export, optional 3D upgrade
The fork that decides the source of truth
- My pick: authored keyframes are truth, physics is the preview and validator — precise and repeatable, physics catches impossible poses, dynamic moves get hand-authored contact schedules
- Alternative: pure physics-driven ragdoll — more emergent and playful, but not precise or repeatable enough to plan a routine
I'd capture this in a DESIGN.md once we settle the fork — IDEA.md looks hand-written and open in an editor, so I won't touch it without your yes.
Which source of truth do you want: authored keyframes with physics as validator, or the pure physics ragdoll?
```

- underrepresented people

- give me the elevator pitch and product roadmap

- start with one html.page

```
Well yeah pretty much but gather R&D phase like what's out there and everything what could help us and everything - like do the literature review and I want to see "some realistic animated motion" then understand flexibility and possible like things and extremes so all kinds of bodies and dance styles... give it that... go into animation forums or like get some data and like yeah... something precise... or like it doesn't matter any dance... but breakdance is upside down so yeah... whatever you can get... like choreographies and such... i'm just a human or trainer and watching it
```

+ timing + musicality

+ Create another html... so eventually in the mocks folder we can see how it progress and grows in general the idea okay
