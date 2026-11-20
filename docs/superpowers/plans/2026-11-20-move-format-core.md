# Move Format Core Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A headless, strict-TypeScript core that defines, parses, authors and validates the `.move.json` move file — the object the company is built on — with no UI dependency.

**Architecture:** Pure modules, no DOM imports: `types.ts` defines the file, `move-file.ts` parses and serializes it, `skeleton.ts` owns rig math and the per-dancer mass table, `posing.ts` does constrained IK, and `invariants/` runs the non-physics invariants V1/V2/V6 and emits a named `Verdict`. The rendered stage and the Rapier validator are separate later plans that import this core. Nothing here writes a keyframe it did not author.

**Tech Stack:** TypeScript strict, Node, Vitest, oxlint, prettier, husky. No browser APIs, no Three.js, no Rapier in this plan.

**Spec:** `CAPABILITY-MAP.md` (V1, V2, V6, tolerances, build order) · `DESIGN.md` (move = keyframes + contact anchors + control inputs) · `ROADMAP.md` H1 · `RESEARCH.md:59` (the format is the company).

## Context

The repo is docs and mocks only — no `package.json`, no production code. The operable surface was proven in the H0 mocks; this plan makes the object beneath it real and testable. It is the first subsystem, not the whole build: each later subsystem gets its own plan and produces working software on its own. The brief deliberately stops before physics — V3/V4/V5/V7 need Rapier and belong to the validator plan.

```mermaid
flowchart TD
    A[Spec: CAPABILITY-MAP V1 V2 V6 + DESIGN move shape] --> B[types.ts: MoveFile Pose Keyframe]
    B --> C[move-file.ts: parse serialize validate]
    C --> D[skeleton.ts + dancers.ts: rig FK mass table]
    D --> E[posing.ts: constrained IK + limit projection]
    E --> F[invariants: length limits authorship]
    B --> G[interpolation.ts: count-based slerp]
    G --> F
    F --> H[verdict: holds / infeasible + named cause]
    H --> I[cli.ts: check a .move.json]
    I -.->|next plan| J[Stage + Rapier validator: physical verdict]
```

## Global Constraints

- TypeScript `strict: true`; never silence the compiler with `any` — type the boundary
- oxlint is the linter, prettier the formatter, husky the pre-commit gate
- Vitest for unit tests; no E2E or browser run in this plan (cheap-first verification)
- Core modules import no DOM, Three.js or Rapier symbols — headless and node-testable
- Move file is JSON, extension `.move.json`, schema version `1`
- Tolerances copied verbatim from `CAPABILITY-MAP.md` §Verification Contract: ε_len 0.5% segment length · ε_ang 2° per joint; ε_traj / ε_pen / ε_self / ε_det belong to the validator plan
- Test helpers `replace`, `distance`, `lengthDrift`, `rotDistance`, `restPose` are local to the test files that use them
- Precision is for the configured dancer, from the per-dancer mass table — not a universal human
- Chrome copy is noun-based, ≤2-word commands (`DESIGN.md` §7)
- Commits are `type(scope): three lowercase words`, no body

## Review Focus

- Unknown `schema` version in a move file → reject with a named error, never parse silently
- A pose whose joints are each in range but whose cumulative spine arc exceeds the dancer's limit → `infeasible` with the constraint named (V2 is cumulative, not per-joint)
- A solve that mutates authored keyframe bytes → fail loudly (V6), never return a rewritten file
- A keyframe at a non-integer count (e.g. `2.5`) → interpolation must stay inside V1/V2, not only the endpoints
- An unusual dancer config → all lengths and limits come from that config, never from hardcoded human defaults

---

### Task 1: The move file type and parser

**Files:**
- Create: `package.json`, `tsconfig.json`, `vitest.config.ts`, `.husky/pre-commit`
- Create: `src/core/types.ts`
- Create: `src/core/move-file.ts`
- Create: `tests/core/move-file.test.ts`
- Create: `tests/fixtures/handstand.move.json`

**Interfaces:**
- Consumes: nothing
- Produces: `MoveFile`, `Pose`, `Keyframe`, `DancerConfig`, `ContactAnchor`, `ControlInput`, `Verdict`, `Violation` types; `parseMove(text: string): MoveFile`; `serializeMove(move: MoveFile): string`; `validateEnvelope(move: MoveFile): Violation[]`

- [ ] **Step 1: Write the failing test**

```ts
it('parses the canonical fixture and rejects bad envelopes', () => {
  expect(parseMove(handstandFixture).schema).toBe(1)
  expect(parseMove(handstandFixture).keyframes).toHaveLength(2)
  expect(() => parseMove(replace(handstandFixture, '"schema": 2'))).toThrow('Unsupported schema')
  expect(() => parseMove(replace(handstandFixture, '"keyframes": []'))).toThrow('No keyframes')
  expect(JSON.parse(serializeMove(parseMove(handstandFixture)))).toEqual(JSON.parse(handstandFixture))
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run tests/core/move-file.test.ts`
Expected: FAIL — module not found

- [ ] **Step 3: Implement `src/core/types.ts` and `src/core/move-file.ts`**

Types per `DESIGN.md`: `MoveFile` carries `schema`, `id`, `name`, `style`, `bpm`, `dancer`, `counts`, `keyframes`; a `Keyframe` carries `count`, `pose`, `contacts`, `controls`. Parser checks `schema === 1`, non-empty keyframes, and finite numeric fields. Add package scripts `test`, `lint`, `typecheck`, `format`; strict tsconfig; oxlint/prettier/husky config.

- [ ] **Step 4: Run test and typecheck to verify they pass**

Run: `npx vitest run tests/core/move-file.test.ts && npx tsc --noEmit`
Expected: PASS, PASS

- [ ] **Step 5: Commit**

```bash
git add package.json tsconfig.json vitest.config.ts .husky/pre-commit src/core/types.ts src/core/move-file.ts tests/core/move-file.test.ts tests/fixtures/handstand.move.json
git commit -m "feat(core): add move schema"
```

### Task 2: Skeleton forward kinematics and the dancer table

**Files:**
- Create: `src/core/skeleton.ts`
- Create: `src/data/dancers.ts`
- Create: `tests/core/skeleton.test.ts`

**Interfaces:**
- Consumes: `DancerConfig`, `JointId`, `Pose`, `Vec3`, `Quat` from Task 1
- Produces: `buildSkeleton(dancer: DancerConfig): Skeleton`; `forwardKinematics(skeleton: Skeleton, pose: Pose): ReadonlyMap<JointId, Vec3>`; `segmentLengths(skeleton: Skeleton): Readonly<Record<JointId, number>>`; `DANCER_TABLE: Readonly<Record<string, DancerConfig>>`

- [ ] **Step 1: Write the failing test**

```ts
it('scales every segment from the configured dancer', () => {
  const s = buildSkeleton(DANCER_TABLE['adult-175'])
  expect(segmentLengths(s).upperArm).toBeCloseTo(0.175 * 1.75, 6)
  const grown = buildSkeleton({ ...DANCER_TABLE['adult-175'], heightM: 2 })
  expect(segmentLengths(grown).upperArm).toBeCloseTo(0.175 * 2, 6)
  expect(forwardKinematics(s, restPose(s)).get('wristL')![1]).toBeGreaterThan(0)
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run tests/core/skeleton.test.ts`
Expected: FAIL — module not found

- [ ] **Step 3: Implement `src/core/skeleton.ts` and `src/data/dancers.ts`**

Joint graph and rest lengths derived from `heightM × proportion`. FK composes per-joint quaternions down the chain. `DANCER_TABLE` holds at least one adult config; a caller may supply any `DancerConfig`.

- [ ] **Step 4: Run test and typecheck to verify they pass**

Run: `npx vitest run tests/core/skeleton.test.ts && npx tsc --noEmit`
Expected: PASS, PASS

- [ ] **Step 5: Commit**

```bash
git add src/core/skeleton.ts src/data/dancers.ts tests/core/skeleton.test.ts
git commit -m "feat(core): add skeleton kinematics"
```

### Task 3: Constrained posing and the authored-data invariants

**Files:**
- Create: `src/core/posing.ts`
- Create: `src/core/invariants/length.ts`
- Create: `src/core/invariants/limits.ts`
- Create: `src/core/invariants/authorship.ts`
- Create: `src/core/tolerances.ts`
- Create: `tests/core/posing.test.ts`

**Interfaces:**
- Consumes: `Skeleton`, `Pose`, `JointId`, `Vec3`, `MoveFile`, `Violation` from Tasks 1–2
- Produces: `solveIK(skeleton: Skeleton, pose: Pose, target: { joint: JointId; world: Vec3 }): Pose`; `projectLimits(skeleton: Skeleton, pose: Pose): Pose`; `runAuthoredInvariants(skeleton: Skeleton, before: MoveFile, after: Pose): Violation[]`

- [ ] **Step 1: Write the failing tests**

```ts
it('reaches a reachable target and clamps an unreachable one', () => {
  const out = solveIK(s, restPose(s), { joint: 'wristL', world: reachable })
  expect(distance(forwardKinematics(s, out).get('wristL')!, reachable)).toBeLessThan(1e-3)
  const clamped = solveIK(s, restPose(s), { joint: 'wristL', world: farAway })
  expect(lengthDrift(s, clamped)).toBeLessThanOrEqual(0.005)
})
it('flags cumulative spine overshoot and never mutates the authored file', () => {
  expect(runAuthoredInvariants(s, move, cumulativelyTwistedPose)).toEqual([
    expect.objectContaining({ code: 'V2' })
  ])
  const before = serializeMove(move)
  solveIK(s, move.keyframes[0].pose, { joint: 'wristL', world: reachable })
  expect(serializeMove(move)).toBe(before)
})
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run tests/core/posing.test.ts`
Expected: FAIL — module not found

- [ ] **Step 3: Implement `posing.ts`, `tolerances.ts` and the three invariant modules**

2-bone IK with pole target; unreachable targets project to the limit rather than stretch. `tolerances.ts` is the single home for ε_len 0.5% and ε_ang 2°. V2 checks the cumulative flexion/extension/twist arc, not just per-joint range. V6 compares serialized authored bytes before and after a solve. `Violation` carries `code`, `name` and `cause`.

- [ ] **Step 4: Run tests and typecheck to verify they pass**

Run: `npx vitest run tests/core/posing.test.ts && npx tsc --noEmit`
Expected: PASS, PASS

- [ ] **Step 5: Commit**

```bash
git add src/core/posing.ts src/core/tolerances.ts src/core/invariants tests/core/posing.test.ts
git commit -m "feat(core): add constrained posing"
```

### Task 4: Count-based interpolation and verdict aggregation

**Files:**
- Create: `src/core/interpolation.ts`
- Create: `src/core/invariants/index.ts`
- Create: `tests/core/interpolation.test.ts`

**Interfaces:**
- Consumes: `Keyframe`, `Pose`, `Skeleton`, `Violation`, `Verdict` from Tasks 1–3
- Produces: `interpolatePose(skeleton: Skeleton, a: Keyframe, b: Keyframe, count: number): Pose`; `verdict(violations: readonly Violation[]): Verdict`

- [ ] **Step 1: Write the failing tests**

```ts
it('interpolates between counts and keeps invariants at fractional counts', () => {
  const mid = interpolatePose(s, k1, k2, 1.5)
  expect(rotDistance(mid.joints.chest!, k1.pose.joints.chest!)).toBeCloseTo(
    rotDistance(k2.pose.joints.chest!, k1.pose.joints.chest!) / 2, 3
  )
  expect(runAuthoredInvariants(s, move, mid)).toEqual([])
})
it('names the first cause and returns holds when clean', () => {
  expect(verdict([])).toEqual({ status: 'holds', violations: [] })
  expect(verdict([{ code: 'V2', name: 'spine', cause: 'cumulative twist over arc' }]).cause)
    .toBe('cumulative twist over arc')
})
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run tests/core/interpolation.test.ts`
Expected: FAIL — module not found

- [ ] **Step 3: Implement `interpolation.ts` and `invariants/index.ts`**

Slerp with eased count between neighbouring keyframes; clamp `count` to `[a.count, b.count]`. `verdict()` returns `holds` on an empty list and otherwise `infeasible` with the first `Violation.cause` surfaced.

- [ ] **Step 4: Run tests and typecheck to verify they pass**

Run: `npx vitest run tests/core/interpolation.test.ts && npx tsc --noEmit`
Expected: PASS, PASS

- [ ] **Step 5: Commit**

```bash
git add src/core/interpolation.ts src/core/invariants/index.ts tests/core/interpolation.test.ts
git commit -m "feat(core): add keyframe interpolation"
```

### Task 5: Runnable move check

**Files:**
- Create: `src/cli.ts`
- Create: `tests/cli.test.ts`
- Create: `tests/fixtures/broken.move.json`

**Interfaces:**
- Consumes: `parseMove`, `runAuthoredInvariants`, `verdict` from Tasks 1–4
- Produces: `node --experimental-strip-types src/cli.ts <path>` — prints the verdict, exits 0 on `holds`, 1 otherwise

- [ ] **Step 1: Write the failing test**

```ts
it('checks a move file from disk', () => {
  expect(runCli('tests/fixtures/handstand.move.json').stdout).toContain('holds')
  const bad = runCli('tests/fixtures/broken.move.json')
  expect(bad.exitCode).toBe(1)
  expect(bad.stdout).toContain('infeasible')
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run tests/cli.test.ts`
Expected: FAIL — module not found

- [ ] **Step 3: Implement `src/cli.ts`**

Read the file, `parseMove`, build the skeleton from its `dancer`, check V1/V2/V6 across keyframes, print `verdict`. Report the authored-data verdict only; the physical verdict (`holds`/`slips`/`falls` from Rapier) is the validator plan — do not fake it here.

- [ ] **Step 4: Run test and typecheck to verify they pass**

Run: `npx vitest run tests/cli.test.ts && npx tsc --noEmit`
Expected: PASS, PASS

- [ ] **Step 5: Commit**

```bash
git add src/cli.ts tests/cli.test.ts tests/fixtures/broken.move.json
git commit -m "feat(core): add move check cli"
```
