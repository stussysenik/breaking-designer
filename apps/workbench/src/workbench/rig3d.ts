/**
 * Pure 3D rig math. No renderer, no React: the viewport maps a Pose3 into meshes.
 * Ported from docs/mocks/2026-11-21-rig3d/mock.html (owner-approved 2026-11-21).
 */

export type JointId3 =
  | 'pelvis'
  | 'spineL' | 'spineT' | 'spineU' | 'neck' | 'head'
  | 'shoulderL' | 'elbowL' | 'wristL' | 'handL'
  | 'shoulderR' | 'elbowR' | 'wristR' | 'handR'
  | 'hipL' | 'kneeL' | 'ankleL' | 'toeL'
  | 'hipR' | 'kneeR' | 'ankleR' | 'toeR';

export type Side = 'L' | 'R';
export type JointGroup = 'core' | 'spine' | 'head' | 'arm' | 'hand' | 'leg' | 'foot';

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export type Pose3 = Readonly<Record<JointId3, Vec3>>;

export interface BoneDef {
  readonly name: JointId3;
  readonly parent: JointId3 | null;
  /** Rest length in metres. */
  readonly length: number;
  /** Rest mass in kg — placeholder pending owner confirmation. */
  readonly mass: number;
  /** Rest radius in metres. */
  readonly radius: number;
  readonly group: JointGroup;
}

/** name, parent, rest length, rest mass, radius, group */
type Row = readonly [JointId3, JointId3 | null, number, number, number, JointGroup];

const ROWS: readonly Row[] = [
  ['pelvis', null, 0, 8, 0.07, 'core'],
  ['spineL', 'pelvis', 0.13, 7, 0.055, 'spine'],
  ['spineT', 'spineL', 0.17, 9, 0.06, 'spine'],
  ['spineU', 'spineT', 0.17, 9, 0.06, 'spine'],
  ['neck', 'spineU', 0.12, 2, 0.036, 'spine'],
  ['head', 'neck', 0.15, 5, 0.08, 'head'],
  ['shoulderL', 'spineU', 0.19, 2, 0.04, 'arm'],
  ['elbowL', 'shoulderL', 0.28, 1.5, 0.033, 'arm'],
  ['wristL', 'elbowL', 0.26, 1, 0.027, 'arm'],
  ['handL', 'wristL', 0.09, 0.6, 0.035, 'hand'],
  ['shoulderR', 'spineU', 0.19, 2, 0.04, 'arm'],
  ['elbowR', 'shoulderR', 0.28, 1.5, 0.033, 'arm'],
  ['wristR', 'elbowR', 0.26, 1, 0.027, 'arm'],
  ['handR', 'wristR', 0.09, 0.6, 0.035, 'hand'],
  ['hipL', 'pelvis', 0.1, 2, 0.038, 'leg'],
  ['kneeL', 'hipL', 0.42, 3, 0.036, 'leg'],
  ['ankleL', 'kneeL', 0.4, 1.5, 0.03, 'leg'],
  ['toeL', 'ankleL', 0.14, 0.5, 0.033, 'foot'],
  ['hipR', 'pelvis', 0.1, 2, 0.038, 'leg'],
  ['kneeR', 'hipR', 0.42, 3, 0.036, 'leg'],
  ['ankleR', 'kneeR', 0.4, 1.5, 0.03, 'leg'],
  ['toeR', 'ankleR', 0.14, 0.5, 0.033, 'foot'],
];

export const RIG: readonly BoneDef[] = ROWS.map(
  ([name, parent, length, mass, radius, group]) => ({ name, parent, length, mass, radius, group }),
);
export const JOINTS3: readonly JointId3[] = ROWS.map((row) => row[0]);

export const BONE: Readonly<Record<JointId3, BoneDef>> = Object.fromEntries(
  RIG.map((bone) => [bone.name, bone]),
) as Record<JointId3, BoneDef>;

/** Body multipliers. Slim/Stocky mass numbers are placeholders, not biomechanics. */
export interface RigScale {
  readonly limb: number;
  readonly torso: number;
  readonly mass: number;
  readonly height: number;
}

export const NEUTRAL: RigScale = { limb: 1, torso: 1, mass: 1, height: 1 };

export const limbLength = (b: BoneDef, s: RigScale): number => b.length * s.limb * s.height;
export const bodyMass = (b: BoneDef, s: RigScale): number => b.mass * s.mass;
export const boneRadius = (b: BoneDef, s: RigScale): number => {
  const wide = b.group === 'spine' || b.group === 'core' || b.group === 'head'
    ? s.torso
    : 0.85 + s.torso * 0.15;
  return b.radius * wide;
};

interface MVec { x: number; y: number; z: number }
type Work = Record<JointId3, MVec>;

const v = (x: number, y: number, z: number): MVec => ({ x, y, z });
const copy = (p: Vec3): MVec => v(p.x, p.y, p.z);
const add = (a: MVec, b: MVec): MVec => v(a.x + b.x, a.y + b.y, a.z + b.z);
const sub = (a: MVec, b: MVec): MVec => v(a.x - b.x, a.y - b.y, a.z - b.z);
const mul = (a: MVec, k: number): MVec => v(a.x * k, a.y * k, a.z * k);
const dot = (a: MVec, b: MVec): number => a.x * b.x + a.y * b.y + a.z * b.z;
const len2 = (a: MVec): number => dot(a, a);
const len = (a: MVec): number => Math.sqrt(len2(a));
const norm = (a: MVec): MVec => (len2(a) < 1e-8 ? v(0, 0, 0) : mul(a, 1 / len(a)));
const setLen = (a: MVec, l: number): MVec => mul(norm(a), l);

function workFrom(pose: Pose3): Work {
  const work = {} as Work;
  for (const n of JOINTS3) work[n] = copy(pose[n]);
  return work;
}

function toPose(work: Work): Pose3 {
  const pose = {} as Record<JointId3, Vec3>;
  for (const n of JOINTS3) pose[n] = { ...work[n] };
  return pose;
}

/** Forward-kinematic projection: each joint sits at its bone length from its parent. */
function solveInPlace(work: Work, scale: RigScale): void {
  for (const name of JOINTS3) {
    const bone = BONE[name];
    if (!bone.parent) continue;
    let d = sub(work[name], work[bone.parent]);
    if (len2(d) < 1e-8) d = v(0, -1, 0);
    work[name] = add(work[bone.parent], setLen(d, limbLength(bone, scale)));
  }
}

export function solve(pose: Pose3, scale: RigScale = NEUTRAL): Pose3 {
  const work = workFrom(pose);
  solveInPlace(work, scale);
  return toPose(work);
}

/** Analytic two-bone IK for one arm; returns a new pose and preserves bone lengths. */
export function twoBone(
  pose: Pose3,
  side: Side,
  target: Vec3,
  scale: RigScale = NEUTRAL,
): Pose3 {
  const work = workFrom(pose);
  const shoulder = work[`shoulder${side}` as JointId3];
  const upper = BONE[`elbow${side}` as JointId3];
  const lower = BONE[`wrist${side}` as JointId3];
  const l1 = limbLength(upper, scale);
  const l2 = limbLength(lower, scale);

  const t = copy(target);
  const d = Math.max(Math.abs(l1 - l2) + 0.001, Math.min(l1 + l2 - 0.001, len(sub(t, shoulder))));
  const u = norm(sub(t, shoulder));

  let pole = sub(work[`elbow${side}` as JointId3], shoulder);
  pole = sub(pole, mul(u, dot(pole, u)));
  if (len2(pole) < 1e-6) pole = v(0, 0, 1);
  pole = norm(pole);

  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  work[`elbow${side}` as JointId3] = add(add(shoulder, mul(u, a)), mul(pole, h));
  work[`wrist${side}` as JointId3] = add(shoulder, mul(u, d));

  solveInPlace(work, scale);
  return toPose(work);
}

const RAW_REST: Pose3 = {
  pelvis: v(0, 0.95, 0),
  spineL: v(0, 1.08, 0),
  spineT: v(0, 1.25, 0),
  spineU: v(0, 1.42, 0),
  neck: v(0, 1.54, 0),
  head: v(0, 1.69, 0),
  shoulderL: v(0.21, 1.44, 0),
  elbowL: v(0.25, 1.16, 0.02),
  wristL: v(0.26, 0.9, 0.05),
  handL: v(0.26, 0.81, 0.06),
  shoulderR: v(-0.21, 1.44, 0),
  elbowR: v(-0.25, 1.16, 0.02),
  wristR: v(-0.26, 0.9, 0.05),
  handR: v(-0.26, 0.81, 0.06),
  hipL: v(0.1, 0.91, 0),
  kneeL: v(0.11, 0.49, 0.03),
  ankleL: v(0.11, 0.09, 0),
  toeL: v(0.11, 0.03, 0.13),
  hipR: v(-0.1, 0.91, 0),
  kneeR: v(-0.11, 0.49, 0.03),
  ankleR: v(-0.11, 0.09, 0),
  toeR: v(-0.11, 0.03, 0.13),
};

/** Standing reference pose, projected once so every bone is at rest length. */
export const REST: Pose3 = solve(RAW_REST);

export function centerOfMass(pose: Pose3, scale: RigScale = NEUTRAL): Vec3 {
  let x = 0;
  let y = 0;
  let z = 0;
  let total = 0;
  for (const name of JOINTS3) {
    const mass = bodyMass(BONE[name], scale);
    if (mass <= 0) continue;
    const p = pose[name];
    x += p.x * mass;
    y += p.y * mass;
    z += p.z * mass;
    total += mass;
  }
  return total === 0
    ? pose.pelvis
    : { x: x / total, y: y / total, z: z / total };
}

export type Support = 'mixed' | 'hands' | 'feet' | 'flight';

export function supportOf(pose: Pose3): Support {
  const hands = pose.handL.y < 0.1 || pose.handR.y < 0.1;
  const feet = pose.toeL.y < 0.1 || pose.toeR.y < 0.1;
  if (hands && feet) return 'mixed';
  if (hands) return 'hands';
  if (feet) return 'feet';
  return 'flight';
}

export interface Balance {
  readonly support: Support;
  readonly contacts: number;
  readonly distance: number;
  readonly holds: boolean;
}

const CONTACTS = ['handL', 'handR', 'toeL', 'toeR'] as const;

/** Static CoM-to-support test. No physics: does not claim a real hold or fall. */
export function staticBalance(pose: Pose3, scale: RigScale = NEUTRAL): Balance {
  const com = centerOfMass(pose, scale);
  const grounded = CONTACTS.filter((name) => pose[name].y < 0.1);
  let cx = 0;
  let cz = 0;
  for (const name of grounded) {
    cx += pose[name].x;
    cz += pose[name].z;
  }
  if (grounded.length > 0) {
    cx /= grounded.length;
    cz /= grounded.length;
  }
  const distance = grounded.length > 0
    ? Math.hypot(com.x - cx, com.z - cz)
    : 9;
  return {
    support: supportOf(pose),
    contacts: grounded.length,
    distance,
    holds: grounded.length > 0 && distance < 0.22,
  };
}
