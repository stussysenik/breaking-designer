/**
 * Fixture content for the 3D workbench: named breaking poses, body presets and a
 * world-coordinate clip. Pure data + pure functions; no renderer, no React.
 * Ported from docs/mocks/2026-11-21-rig3d/mock.html (owner-approved 2026-11-21).
 */
import {
  REST,
  JOINTS3,
  solve,
  rotatePose,
  groundPose,
  lerpPose,
  vec,
  vadd,
  vsub,
  type JointId3,
  type Pose3,
  type Vec3,
  type RigScale,
} from './rig3d';

const set = (p: Pose3, name: JointId3, pos: Vec3): Pose3 =>
  ({ ...p, [name]: pos }) as Record<JointId3, Vec3>;
const from = (p: Pose3, name: JointId3, d: Vec3): Pose3 => set(p, name, vadd(p[name], d));

function armOverhead(p: Pose3, side: 'L' | 'R'): Pose3 {
  const s = side === 'L' ? 1 : -1;
  let q = set(p, `elbow${side}`, vadd(p[`shoulder${side}`], vec(s * 0.035, 0.28, 0)));
  q = set(q, `wrist${side}`, vadd(q[`elbow${side}`], vec(s * 0.02, 0.26, 0)));
  return set(q, `hand${side}`, vadd(q[`wrist${side}`], vec(0, 0.09, 0)));
}

function legStraight(p: Pose3, side: 'L' | 'R'): Pose3 {
  const s = side === 'L' ? 1 : -1;
  let q = set(p, `knee${side}`, vadd(p[`hip${side}`], vec(s * 0.02, -0.42, 0)));
  q = set(q, `ankle${side}`, vadd(q[`knee${side}`], vec(0, -0.4, 0)));
  return set(q, `toe${side}`, vadd(q[`ankle${side}`], vec(0, -0.06, 0.13)));
}

/** Lower the hands (or any contact set) to the floor — the mock's inversion landing. */
function groundBy(p: Pose3, contacts: readonly JointId3[]): Pose3 {
  let min = Infinity;
  for (const n of contacts) min = Math.min(min, p[n].y);
  let q = p;
  for (const n of JOINTS3) q = set(q, n, vadd(q[n], vec(0, 0.02 - min, 0)));
  return q;
}

type PoseFactory = () => Pose3;

const FACTORIES: Readonly<Record<string, PoseFactory>> = {
  Stand: () => REST,

  'Top rock': () => {
    let p = REST;
    p = set(p, 'kneeL', vadd(p.hipL, vec(0.04, -0.3, 0.26)));
    p = set(p, 'ankleL', vadd(p.kneeL, vec(0, -0.3, 0.18)));
    p = set(p, 'toeL', vadd(p.ankleL, vec(0, -0.05, 0.12)));
    p = set(p, 'elbowL', vadd(p.shoulderL, vec(0.18, 0.02, 0.14)));
    p = set(p, 'wristL', vadd(p.elbowL, vec(0.1, -0.2, 0.1)));
    return solve(p);
  },

  Footwork: () => {
    let p = set(REST, 'pelvis', vadd(REST.pelvis, vec(0, -0.23, 0)));
    p = set(p, 'handR', vadd(p.shoulderR, vec(-0.2, -0.5, 0.16)));
    p = set(p, 'elbowR', vadd(p.shoulderR, vec(-0.14, -0.26, 0.06)));
    p = set(p, 'wristR', vadd(p.elbowR, vec(-0.1, -0.24, 0.1)));
    return solve(p);
  },

  Handstand: () => {
    let p = armOverhead(REST, 'L');
    p = armOverhead(p, 'R');
    p = legStraight(p, 'L');
    p = legStraight(p, 'R');
    p = solve(p);
    p = rotatePose(p, vec(1, 0, 0), Math.PI, p.pelvis);
    return groundBy(solve(p), ['handL', 'handR']);
  },

  Freeze: () => {
    let p = armOverhead(REST, 'R');
    p = legStraight(p, 'L');
    p = set(p, 'elbowL', vadd(p.shoulderL, vec(-0.2, 0.18, 0.08)));
    p = set(p, 'wristL', vadd(p.elbowL, vec(-0.22, -0.1, 0.05)));
    p = solve(p);
    p = rotatePose(p, vec(0, 0, 1), -0.42, p.pelvis);
    return groundBy(solve(p), ['handL', 'handR']);
  },

  Windmill: () => {
    let p = FACTORIES.Handstand!();
    p = set(p, 'ankleL', vadd(p.hipL, vec(-0.3, 0.18, 0.28)));
    p = set(p, 'ankleR', vadd(p.hipR, vec(0.3, 0.18, -0.28)));
    p = set(p, 'toeL', vadd(p.ankleL, vec(-0.05, -0.02, 0.13)));
    p = set(p, 'toeR', vadd(p.ankleR, vec(0.05, -0.02, -0.13)));
    p = rotatePose(p, vec(0, 1, 0), 0.5, p.pelvis);
    return solve(p);
  },

  Flare: () => {
    let p = FACTORIES.Handstand!();
    p = set(p, 'ankleL', vadd(p.hipL, vec(-0.42, 0.1, 0.1)));
    p = set(p, 'ankleR', vadd(p.hipR, vec(0.42, 0.1, -0.1)));
    p = set(p, 'toeL', vadd(p.ankleL, vec(-0.06, -0.03, 0.12)));
    p = set(p, 'toeR', vadd(p.ankleR, vec(0.06, -0.03, -0.13)));
    return solve(p);
  },
};

export const MOVE_NAMES = Object.keys(FACTORIES) as readonly string[];
export const makePose = (name: string): Pose3 => FACTORIES[name]?.() ?? REST;

/** Body presets change length, girth and mass — mass drives the CoM verdict. */
export const BODY_PRESETS = [
  { name: 'Slim', limb: 0.9, torso: 0.8, mass: 0.82 },
  { name: 'Athletic', limb: 1.0, torso: 1.0, mass: 1.0 },
  { name: 'Stocky', limb: 0.93, torso: 1.26, mass: 1.26 },
] as const;

export type BodyName = (typeof BODY_PRESETS)[number]['name'];

export function rigScaleFor(body: BodyName, height: number): RigScale {
  const preset = BODY_PRESETS.find((b) => b.name === body) ?? BODY_PRESETS[1];
  return { limb: preset.limb * height, torso: preset.torso, mass: preset.mass, height };
}

/** Re-project the pose at the new segment lengths, then set it back on the floor. */
export function applyBody(pose: Pose3, body: BodyName, height: number): Pose3 {
  return groundPose(solve(pose, rigScaleFor(body, height)), 0.02);
}

/** World-coordinate clip: a fixture sequence standing in for a pose estimator. */
const CLIP_NAMES = ['Stand', 'Top rock', 'Handstand', 'Freeze', 'Windmill'] as const;
export const CLIP: readonly Pose3[] = CLIP_NAMES.map((name) => FACTORIES[name]!());

const SAMPLES = 60;
export const WORLD_SAMPLES: readonly Pose3[] = Array.from({ length: SAMPLES }, (_, i) => {
  const t = (i / (SAMPLES - 1)) * (CLIP.length - 1);
  const a = Math.min(CLIP.length - 2, Math.floor(t));
  const f = t - a;
  return solve(lerpPose(CLIP[a]!, CLIP[a + 1]!, f));
});

/** Sample the fixture track at normalised time. Used by play/scrub and the world readout. */
export function sampleWorld(u: number): Pose3 {
  const n = Number.isFinite(u) ? u : 0;
  const t = Math.max(0, Math.min(1, n)) * (WORLD_SAMPLES.length - 1);
  const a = Math.min(WORLD_SAMPLES.length - 2, Math.floor(t));
  const f = t - a;
  return solve(lerpPose(WORLD_SAMPLES[a]!, WORLD_SAMPLES[a + 1]!, f));
}

export const WORLD_TRACK: readonly Vec3[] = WORLD_SAMPLES.map((p) => p.pelvis);

export const worldDifference = (a: Vec3, b: Vec3): number => {
  const d = vsub(a, b);
  return Math.hypot(d.x, d.y, d.z);
};
