import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  REST,
  check,
  nudge,
  poseEquals,
  type JointId,
  type Pose,
  type Verdict,
} from '../workbench/figure';
import type { TestStatus } from '../workbench/Inspector';
import type { ZoneId } from '../workbench/zones';

export interface Keyframe {
  readonly count: number;
  readonly pose: Pose;
}

export interface MoveStore {
  readonly moveName: string;
  readonly pose: Pose;
  readonly tested: Pose | null;
  readonly keys: readonly Keyframe[];
  readonly selected: JointId | null;
  readonly count: number;
  readonly zone: ZoneId | null;
  readonly history: readonly Pose[];
  readonly nudgeStep: number;
  readonly showZones: boolean;
  readonly appearance: 'light' | 'dark';
  readonly verdict: Verdict;
  readonly status: TestStatus;
  setMoveName(name: string): void;
  selectJoint(id: JointId | null): void;
  nudgeJoint(delta: number): void;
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

/** One store for all three stages: the gallery and settings read editor state. */
export function MoveStoreProvider({ children }: { readonly children: ReactNode }) {
  const [moveName, setMoveName] = useState('Untitled move');
  const [pose, setPose] = useState<Pose>(REST);
  const [tested, setTested] = useState<Pose | null>(null);
  const [keys, setKeys] = useState<readonly Keyframe[]>([]);
  const [selected, setSelected] = useState<JointId | null>('shoulderL');
  const [count, setCount] = useState(1);
  const [zone, setZone] = useState<ZoneId | null>('stage');
  const [history, setHistory] = useState<readonly Pose[]>([]);
  const [nudgeStep, setNudgeStep] = useState(10);
  const [showZones, setShowZones] = useState(true);
  const [appearance, setAppearance] = useState<'light' | 'dark'>('light');

  const commitPose = (next: Pose) => {
    setHistory((stack) => [...stack, pose].slice(-60));
    setPose(next);
  };

  const live = check(pose);
  const proven = tested !== null && poseEquals(pose, tested);
  const status: TestStatus =
    tested === null
      ? 'untested'
      : proven
        ? live.status === 'limits ok' ? 'passed' : 'failed'
        : 'stale';

  const value = useMemo<MoveStore>(
    () => ({
      moveName,
      pose,
      tested,
      keys,
      selected,
      count,
      zone,
      history,
      nudgeStep,
      showZones,
      appearance,
      verdict: live,
      status,
      setMoveName,
      selectJoint: setSelected,
      nudgeJoint: (delta) => {
        if (!selected) return;
        commitPose(nudge(pose, selected, delta));
      },
      test: () => setTested(pose),
      keep: () => {
        if (status !== 'passed') return;
        setKeys((current) => [
          ...current.filter((item) => item.count !== count),
          { count, pose },
        ].sort((a, b) => a.count - b.count));
        setCount((current) => Math.min(8, current + 1));
      },
      undo: () => {
        const previous = history[history.length - 1];
        if (!previous) return;
        setHistory((stack) => stack.slice(0, -1));
        setPose(previous);
      },
      reset: () => {
        if (poseEquals(pose, REST)) return;
        commitPose(REST);
        setTested(null);
      },
      selectCount: (next) => {
        setCount(next);
        const key = keys.find((item) => item.count === next);
        if (!key) return;
        if (!poseEquals(pose, key.pose)) commitPose(key.pose);
        setTested(key.pose);
      },
      loadKeyframe: (target) => {
        const key = keys.find((item) => item.count === target);
        if (!key) return;
        setCount(target);
        if (!poseEquals(pose, key.pose)) commitPose(key.pose);
        setTested(key.pose);
      },
      setZone,
      setNudgeStep,
      setShowZones,
      setAppearance,
    }),
    [moveName, pose, tested, keys, selected, count, zone, history, nudgeStep, showZones, appearance, status],
  );

  return <MoveContext.Provider value={value}>{children}</MoveContext.Provider>;
}

export function useMove(): MoveStore {
  const store = useContext(MoveContext);
  if (!store) throw new Error('useMove must be used inside MoveStoreProvider');
  return store;
}
