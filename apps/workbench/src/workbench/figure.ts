export type JointId =
  | 'head'
  | 'chest'
  | 'pelvis'
  | 'shoulderL'
  | 'elbowL'
  | 'wristL'
  | 'shoulderR'
  | 'elbowR'
  | 'wristR'
  | 'hipL'
  | 'kneeL'
  | 'ankleL'
  | 'hipR'
  | 'kneeR'
  | 'ankleR';

export type Pose = Readonly<Record<JointId, number>>;

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface JointLimit {
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly massKg: number;
  readonly editable: boolean;
}

/**
 * Wireframe limits only. The real per-dancer table arrives with the core;
 * these values are the 2D mock's stand-in and are labelled as such in the UI.
 */
export const LIMITS: Readonly<Record<JointId, JointLimit>> = {
  head: { label: 'Head', min: -45, max: 45, massKg: 5.0, editable: false },
  chest: { label: 'Chest', min: -30, max: 30, massKg: 0, editable: false },
  pelvis: { label: 'Pelvis', min: -20, max: 20, massKg: 0, editable: false },
  shoulderL: { label: 'Shoulder L', min: -170, max: 170, massKg: 2.0, editable: true },
  elbowL: { label: 'Elbow L', min: 0, max: 150, massKg: 1.6, editable: true },
  wristL: { label: 'Wrist L', min: -70, max: 70, massKg: 0.6, editable: false },
  shoulderR: { label: 'Shoulder R', min: -170, max: 170, massKg: 2.0, editable: true },
  elbowR: { label: 'Elbow R', min: 0, max: 150, massKg: 1.6, editable: true },
  wristR: { label: 'Wrist R', min: -70, max: 70, massKg: 0.6, editable: false },
  hipL: { label: 'Hip L', min: -110, max: 110, massKg: 8.0, editable: true },
  kneeL: { label: 'Knee L', min: 0, max: 150, massKg: 4.0, editable: true },
  ankleL: { label: 'Ankle L', min: -40, max: 40, massKg: 1.2, editable: false },
  hipR: { label: 'Hip R', min: -110, max: 110, massKg: 8.0, editable: true },
  kneeR: { label: 'Knee R', min: 0, max: 150, massKg: 4.0, editable: true },
  ankleR: { label: 'Ankle R', min: -40, max: 40, massKg: 1.2, editable: false },
};

export const JOINTS: readonly JointId[] = [
  'head', 'chest', 'pelvis',
  'shoulderL', 'elbowL', 'wristL',
  'shoulderR', 'elbowR', 'wristR',
  'hipL', 'kneeL', 'ankleL',
  'hipR', 'kneeR', 'ankleR',
];

export const EDITABLE_JOINTS: readonly JointId[] = [
  'shoulderL', 'elbowL', 'shoulderR', 'elbowR',
  'hipL', 'kneeL', 'hipR', 'kneeR',
];

export const REST: Pose = {
  head: 0,
  chest: 0,
  pelvis: 0,
  shoulderL: -18,
  elbowL: 0,
  wristL: 0,
  shoulderR: 18,
  elbowR: 0,
  wristR: 0,
  hipL: -6,
  kneeL: 0,
  ankleL: 0,
  hipR: 6,
  kneeR: 0,
  ankleR: 0,
};

export function nudge(pose: Pose, id: JointId, delta: number): Pose {
  if (!LIMITS[id].editable) return pose;
  return { ...pose, [id]: pose[id] + delta };
}

export function clampPose(pose: Pose): Pose {
  const out: Record<JointId, number> = { ...pose };
  for (const id of EDITABLE_JOINTS) {
    const limit = LIMITS[id];
    out[id] = Math.min(limit.max, Math.max(limit.min, pose[id]));
  }
  return out;
}

export interface Violation {
  readonly id: JointId;
  /** Signed degrees past the limit: negative below min, positive above max. */
  readonly over: number;
}

export function violations(pose: Pose): readonly Violation[] {
  const out: Violation[] = [];
  for (const id of EDITABLE_JOINTS) {
    const limit = LIMITS[id];
    const value = pose[id];
    if (value > limit.max) out.push({ id, over: value - limit.max });
    else if (value < limit.min) out.push({ id, over: value - limit.min });
  }
  return out;
}

export type VerdictStatus = 'limits ok' | 'infeasible' | 'no support';

export interface Verdict {
  readonly status: VerdictStatus;
  readonly cause: string;
}

/** The floor is the one world constant the wireframe shares with the rig. */
export const FLOOR_Y = 469;
const CONTACT_EPS = 4;

/** A foot is a contact only when it is on the floor; no IK, no guessing. */
export function contacts(points: Readonly<Record<JointId, Point>>): readonly ('L' | 'R')[] {
  const grounded: ('L' | 'R')[] = [];
  if (Math.abs(points.ankleL.y - FLOOR_Y) <= CONTACT_EPS) grounded.push('L');
  if (Math.abs(points.ankleR.y - FLOOR_Y) <= CONTACT_EPS) grounded.push('R');
  return grounded;
}

/**
 * The wireframe's whole verdict vocabulary. It checks joint limits and ground
 * contact, and says so; anything about holds, slips or falls needs physics.
 */
export function check(pose: Pose): Verdict {
  const found = violations(pose);
  if (found.length > 0) {
    const first = found[0]!;
    const limit = LIMITS[first.id];
    return { status: 'infeasible', cause: `${limit.label} ${Math.abs(first.over)}° past limit` };
  }

  const grounded = contacts(jointPoints(pose));
  if (grounded.length === 0) {
    return { status: 'no support', cause: 'both ankles above the floor' };
  }
  const which = grounded.length === 2 ? 'both feet' : grounded[0] === 'L' ? 'left foot' : 'right foot';
  return {
    status: 'limits ok',
    cause: `support ${which} · ${grounded.length} contact${grounded.length === 1 ? '' : 's'} · physics not tested`,
  };
}

/** Byte equality of authored values: a test only proves the pose it saw. */
export function poseEquals(a: Pose, b: Pose): boolean {
  return JOINTS.every((id) => a[id] === b[id]);
}

/** Bones are presentation, not data: the rig owns joints, the stage draws links. */
export const BONES: readonly (readonly [JointId, JointId])[] = [
  ['head', 'chest'],
  ['chest', 'pelvis'],
  ['shoulderL', 'shoulderR'],
  ['hipL', 'hipR'],
  ['shoulderL', 'hipL'],
  ['shoulderR', 'hipR'],
  ['shoulderL', 'elbowL'],
  ['elbowL', 'wristL'],
  ['shoulderR', 'elbowR'],
  ['elbowR', 'wristR'],
  ['hipL', 'kneeL'],
  ['kneeL', 'ankleL'],
  ['hipR', 'kneeR'],
  ['kneeR', 'ankleR'],
];

/**
 * Mass-weighted centroid of the joint positions. A real rig has segment
 * masses; the wireframe uses per-joint mass so the marker moves honestly.
 */
export function centerOfMass(points: Readonly<Record<JointId, Point>>): Point {
  let mx = 0;
  let my = 0;
  let total = 0;
  for (const id of JOINTS) {
    const mass = LIMITS[id].massKg;
    if (mass <= 0) continue;
    mx += points[id].x * mass;
    my += points[id].y * mass;
    total += mass;
  }
  return total === 0 ? points.pelvis : { x: mx / total, y: my / total };
}

const SHOULDER_Y = 205;
const HIP_Y = 330;
const UPPER_ARM = 52;
const FOREARM = 48;
const THIGH = 70;
const SHIN = 70;

function end(point: Point, angleDeg: number, length: number): Point {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: point.x + Math.sin(rad) * length, y: point.y + Math.cos(rad) * length };
}

/**
 * 2D stand-in for the 3D rig: same joint names, same limit vocabulary, no
 * physics. The 3D slice replaces this file's projection, not its state.
 */
export function jointPoints(pose: Pose): Readonly<Record<JointId, Point>> {
  const p = clampPose(pose);
  const shoulderL = { x: 170, y: SHOULDER_Y };
  const shoulderR = { x: 230, y: SHOULDER_Y };
  const hipL = { x: 186, y: HIP_Y };
  const hipR = { x: 214, y: HIP_Y };

  const elbowL = end(shoulderL, p.shoulderL, UPPER_ARM);
  const elbowR = end(shoulderR, p.shoulderR, UPPER_ARM);
  const kneeL = end(hipL, p.hipL, THIGH);
  const kneeR = end(hipR, p.hipR, THIGH);

  return {
    head: { x: 200, y: 166 },
    chest: { x: 200, y: SHOULDER_Y },
    pelvis: { x: 200, y: HIP_Y },
    shoulderL,
    elbowL,
    wristL: end(elbowL, p.shoulderL + p.elbowL, FOREARM),
    shoulderR,
    elbowR,
    wristR: end(elbowR, p.shoulderR + p.elbowR, FOREARM),
    hipL,
    kneeL,
    ankleL: end(kneeL, p.hipL + p.kneeL, SHIN),
    hipR,
    kneeR,
    ankleR: end(kneeR, p.hipR + p.kneeR, SHIN),
  };
}
