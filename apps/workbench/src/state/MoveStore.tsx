import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  REST,
  centerOfMass,
  dragJoint,
  judge,
  posesEqual,
  staticBalance,
  vadd,
  type JointId3,
  type Pose3,
  type RigScale,
  type TestStatus,
  type Vec3,
  type Verdict3,
} from '../workbench/rig3d';
import {
  BODY_PRESETS,
  MOVE_NAMES,
  applyBody,
  makePose,
  rigScaleFor,
  sampleWorld,
  type BodyName,
} from '../workbench/rigFixtures';
import { WORLD_TRACK } from '../workbench/rigFixtures';
import type { ZoneId } from '../workbench/zones';

export type Source = 'author' | 'video';

export interface Keyframe {
  readonly count: number;
  readonly pose: Pose3;
  readonly body: BodyName;
  readonly height: number;
  readonly verdict: Verdict3;
}

export interface MoveStore {
  readonly moveName: string;
  readonly pose: Pose3;
  readonly scale: RigScale;
  readonly body: BodyName;
  readonly height: number;
  readonly source: Source;
  readonly playhead: number;
  readonly playing: boolean;
  readonly showSpine: boolean;
  readonly showTrail: boolean;
  readonly showGhosts: boolean;
  readonly tested: Pose3 | null;
  readonly keys: readonly Keyframe[];
  readonly selected: JointId3 | null;
  readonly count: number;
  readonly zone: ZoneId | null;
  readonly history: readonly Pose3[];
  readonly nudgeStep: number;
  readonly showZones: boolean;
  readonly appearance: 'light' | 'dark';
  readonly limited: boolean;
  readonly verdict: Verdict3;
  readonly status: TestStatus;
  readonly com: Vec3;
  readonly support: string;
  readonly holds: boolean;
  readonly track: readonly Vec3[];
  readonly moveNames: readonly string[];
  readonly bodyNames: readonly BodyName[];
  setMoveName(name: string): void;
  selectJoint(id: JointId3 | null): void;
  dragTo(joint: JointId3, target: Vec3): void;
  applyDrag(next: Pose3, limited: boolean): void;
  nudgeJoint(delta: Vec3): void;
  setBody(body: BodyName): void;
  setHeight(height: number): void;
  setSource(source: Source): void;
  setPlayhead(u: number): void;
  setPlaying(playing: boolean): void;
  setShowSpine(show: boolean): void;
  setShowTrail(show: boolean): void;
  setShowGhosts(show: boolean): void;
  loadMove(name: string): void;
  test(): void;
  keep(): void;
  undo(): void;
  reset(): void;
  selectCount(next: number): void;
  loadKeyframe(count: number): void;
  setZone(zone: ZoneId | null): void;
  setNudgeStep(step: number): void;
  setShowZones(show: boolean): void;
  setAppearance(appearance: 'light' | 'dark'): void;
}

const MoveContext = createContext<MoveStore | null>(null);
const BODY_NAMES = BODY_PRESETS.map((preset) => preset.name) as readonly BodyName[];
const initialPose = (): Pose3 => applyBody(makePose('Handstand'), 'Athletic', 1);

/** One 3D store for all three stages: gallery and settings read editor state. */
export function MoveStoreProvider({ children }: { readonly children: ReactNode }) {
  const [moveName, setMoveName] = useState('Handstand');
  const poseRef = useRef<Pose3>(initialPose());
  const [pose, setPose] = useState<Pose3>(poseRef.current);
  const [body, setBodyState] = useState<BodyName>('Athletic');
  const [height, setHeightState] = useState(1);
  const [source, setSourceState] = useState<Source>('author');
  const [playhead, setPlayhead] = useState(0.42);
  const [playing, setPlaying] = useState(false);
  const [showSpine, setShowSpine] = useState(true);
  const [showTrail, setShowTrail] = useState(true);
  const [showGhosts, setShowGhosts] = useState(false);
  const [limited, setLimited] = useState(false);
  const [tested, setTested] = useState<Pose3 | null>(null);
  const [keys, setKeys] = useState<readonly Keyframe[]>([]);
  const [selected, setSelected] = useState<JointId3 | null>(null);
  const [count, setCount] = useState(1);
  const [zone, setZone] = useState<ZoneId | null>('stage');
  const [history, setHistory] = useState<readonly Pose3[]>([]);
  const [nudgeStep, setNudgeStep] = useState(0.04);
  const [showZones, setShowZones] = useState(true);
  const [appearance, setAppearance] = useState<'light' | 'dark'>('light');

  const scale = useMemo(() => rigScaleFor(body, height), [body, height]);
  const balance = useMemo(() => staticBalance(pose, scale), [pose, scale]);
  const com = useMemo(() => centerOfMass(pose, scale), [pose, scale]);
  const verdict = useMemo(() => judge(pose, scale, limited), [pose, scale, limited]);
  const proven = tested !== null && posesEqual(pose, tested);
  const status: TestStatus =
    tested === null
      ? 'untested'
      : proven
        ? verdict.status === 'limits ok' ? 'passed' : 'failed'
        : 'stale';

  /** Every pose change funnels here; the ref keeps rapid pointer moves in order. */
  const putPose = useCallback((next: Pose3, hitLimit: boolean, remember: boolean) => {
    if (remember) setHistory((stack) => [...stack, poseRef.current].slice(-60));
    poseRef.current = next;
    setPose(next);
    setLimited(hitLimit);
  }, []);

  const dragTo = useCallback(
    (joint: JointId3, target: Vec3) => {
      const result = dragJoint(poseRef.current, joint, target, scale);
      putPose(result.pose, result.limited, true);
    },
    [scale, putPose],
  );

  /** The viewport solves the drag; the store only records the result. */
  const applyDrag = useCallback(
    (next: Pose3, limited: boolean) => putPose(next, limited, true),
    [putPose],
  );

  const nudgeJoint = useCallback(
    (delta: Vec3) => {
      if (!selected) return;
      const current = poseRef.current;
      const result = dragJoint(current, selected, vadd(current[selected], delta), scale);
      putPose(result.pose, result.limited, true);
    },
    [selected, scale, putPose],
  );

  const setBody = useCallback(
    (next: BodyName) => {
      putPose(applyBody(poseRef.current, next, height), false, false);
      setBodyState(next);
      setTested(null);
    },
    [height, putPose],
  );

  const setHeight = useCallback(
    (next: number) => {
      const clamped = Math.max(0.85, Math.min(1.15, next));
      putPose(applyBody(poseRef.current, body, clamped), false, false);
      setHeightState(clamped);
      setTested(null);
    },
    [body, putPose],
  );

  const setSource = useCallback((next: Source) => {
    setSourceState(next);
    if (next === 'video') {
      setPlayhead(0);
      setPlaying(true);
      setTested(null);
    } else {
      setPlaying(false);
      setLimited(false);
    }
  }, []);

  const loadMove = useCallback(
    (name: string) => {
      putPose(applyBody(makePose(name), body, height), false, false);
      setMoveName(name);
      setSelected(null);
      setTested(null);
      setSource('author');
      setPlaying(false);
    },
    [body, height, putPose],
  );

  const loadKey = useCallback(
    (target: number) => {
      const key = keys.find((item) => item.count === target);
      if (!key) return;
      setCount(target);
      setBodyState(key.body);
      setHeightState(key.height);
      putPose(key.pose, key.verdict.status === 'infeasible', false);
      setTested(key.pose);
      setSource('author');
      setPlaying(false);
    },
    [keys, putPose],
  );

  const undo = useCallback(() => {
    const previous = history[history.length - 1];
    if (!previous) return;
    setHistory((stack) => stack.slice(0, -1));
    poseRef.current = previous;
    setPose(previous);
    setLimited(false);
  }, [history]);

  const reset = useCallback(() => {
    putPose(applyBody(REST, body, height), false, true);
    setTested(null);
  }, [body, height, putPose]);

  // Playback advances the playhead; the video source re-samples the world clip.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      // The first rAF timestamp can precede performance.now(); never step backwards.
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      setPlayhead((p) => (p + dt / 4) % 1);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => {
    if (source !== 'video') return;
    putPose(sampleWorld(playhead), false, false);
  }, [source, playhead, putPose]);

  const value = useMemo<MoveStore>(
    () => ({
      moveName,
      pose,
      scale,
      body,
      height,
      source,
      playhead,
      playing,
      showSpine,
      showTrail,
      showGhosts,
      tested,
      keys,
      selected,
      count,
      zone,
      history,
      nudgeStep,
      showZones,
      appearance,
      limited,
      verdict,
      status,
      com,
      support: balance.support,
      holds: balance.holds,
      track: WORLD_TRACK,
      moveNames: MOVE_NAMES,
      bodyNames: BODY_NAMES,
      setMoveName,
      selectJoint: setSelected,
      dragTo,
      applyDrag,
      nudgeJoint,
      setBody,
      setHeight,
      setSource,
      setPlayhead: (u) => {
        setPlaying(false);
        setPlayhead(Number.isFinite(u) ? Math.max(0, Math.min(1, u)) : 0);
      },
      setPlaying,
      setShowSpine,
      setShowTrail,
      setShowGhosts,
      loadMove,
      test: () => setTested(poseRef.current),
      keep: () => {
        if (status !== 'passed') return;
        setKeys((current) => [
          ...current.filter((item) => item.count !== count),
          { count, pose: poseRef.current, body, height, verdict },
        ].sort((a, b) => a.count - b.count));
        setCount((current) => Math.min(8, current + 1));
      },
      undo,
      reset,
      selectCount: loadKey,
      loadKeyframe: loadKey,
      setZone,
      setNudgeStep,
      setShowZones,
      setAppearance,
    }),
    [moveName, pose, scale, body, height, source, playhead, playing, showSpine, showTrail,
      showGhosts, tested, keys, selected, count, zone, history, nudgeStep, showZones,
      appearance, limited, verdict, status, com, balance, dragTo, applyDrag, nudgeJoint, setBody,
      setHeight, setSource, loadMove, loadKey, undo, reset],
  );

  return <MoveContext.Provider value={value}>{children}</MoveContext.Provider>;
}

export function useMove(): MoveStore {
  const store = useContext(MoveContext);
  if (!store) throw new Error('useMove must be used inside MoveStoreProvider');
  return store;
}
