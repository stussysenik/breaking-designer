import { Button, Hairline, Text, useTheme } from '@move/design';
import { View } from 'react-native';
import {
  BONE,
  bodyMass,
  vec,
  type JointId3,
  type Pose3,
  type RigScale,
  type TestStatus,
  type Vec3,
  type Verdict3,
} from './rig3d';
import type { BodyName } from './rigFixtures';

export interface InspectorProps {
  readonly pose: Pose3;
  readonly scale: RigScale;
  readonly selected: JointId3 | null;
  readonly status: TestStatus;
  readonly verdict: Verdict3;
  readonly count: number;
  readonly nudgeStep: number;
  readonly body: BodyName;
  readonly height: number;
  readonly source: 'author' | 'video';
  readonly onNudge: (delta: Vec3) => void;
  readonly onReset: () => void;
  readonly onUndo: () => void;
  readonly undoDepth: number;
  readonly onTest: () => void;
  readonly onKeep: () => void;
}

const f2 = (n: number): string => `${n < 0 ? '−' : '+'}${Math.abs(n).toFixed(2)}`;
const cm = (step: number): string => `${Math.round(step * 100)}cm`;

const STATUS_COPY: Readonly<Record<TestStatus, string>> = {
  untested: 'Untested · press Test',
  stale: 'Pose changed · re-test',
  passed: 'Tested · static balance ok',
  failed: 'Tested · static balance fails',
};

/** Controls own one joint at a time; the value shown is the world value in the pose. */
export function Inspector({
  pose,
  scale,
  selected,
  status,
  verdict,
  count,
  nudgeStep,
  body,
  height,
  source,
  onNudge,
  onReset,
  onUndo,
  undoDepth,
  onTest,
  onKeep,
}: InspectorProps) {
  const theme = useTheme();
  const bone = selected ? BONE[selected] : null;
  const current = selected ? pose[selected] : null;
  const blocked = verdict.status !== 'limits ok';
  const step = cm(nudgeStep);

  return (
    <View style={{ flex: 1, gap: theme.space[4] }}>
      {bone && current && selected ? (
        <>
          <View>
            <Text variant="micro" tone="textMuted" uppercase>
              Joint
            </Text>
            <Text variant="title" style={{ marginTop: theme.space[1] }}>
              {bone.name}
            </Text>
            <Text variant="caption" tone="textMuted" tabular>
              {bone.group} · {bodyMass(bone, scale).toFixed(1)} kg · length {(bone.length * scale.limb * scale.height).toFixed(2)} m
            </Text>
          </View>

          <View style={{ gap: theme.space[1] }}>
            <Text variant="micro" tone="textMuted" uppercase>
              World position · metres
            </Text>
            <View style={{ flexDirection: 'row', gap: theme.space[3] }}>
              <Text variant="heading" tabular>X {f2(current.x)}</Text>
              <Text variant="heading" tabular>Y {f2(current.y)}</Text>
              <Text variant="heading" tabular>Z {f2(current.z)}</Text>
            </View>
          </View>

          <View style={{ gap: theme.space[1] }}>
            {(['x', 'y', 'z'] as const).map((axis) => (
              <View key={axis} style={{ flexDirection: 'row', gap: theme.space[2] }}>
                <Button
                  label={`${axis.toUpperCase()} −${step}`}
                  variant="outline"
                  style={{ flex: 1 }}
                  onPress={() => onNudge(vec(axis === 'x' ? -nudgeStep : 0, axis === 'y' ? -nudgeStep : 0, axis === 'z' ? -nudgeStep : 0))}
                />
                <Button
                  label={`${axis.toUpperCase()} +${step}`}
                  variant="outline"
                  style={{ flex: 1 }}
                  onPress={() => onNudge(vec(axis === 'x' ? nudgeStep : 0, axis === 'y' ? nudgeStep : 0, axis === 'z' ? nudgeStep : 0))}
                />
              </View>
            ))}
          </View>
        </>
      ) : (
        <View>
          <Text variant="micro" tone="textMuted" uppercase>
            Joint
          </Text>
          <Text variant="title" style={{ marginTop: theme.space[1] }}>
            Nothing selected
          </Text>
          <Text variant="caption" tone="textMuted" style={{ marginTop: theme.space[2] }}>
            Drag a handle in the stage. Every handle shows the world value it holds.
          </Text>
        </View>
      )}

      <Hairline />

      <View style={{ gap: theme.space[1] }}>
        <Text variant="micro" tone="textMuted" uppercase>
          Body · source
        </Text>
        <Text variant="label" tabular>
          {body} · {height.toFixed(2)} · {source}
        </Text>
      </View>

      <Hairline />

      <View style={{ gap: theme.space[1] }}>
        <Text variant="micro" tone="textMuted" uppercase>
          Verdict · live
        </Text>
        <Text variant="label" tone={blocked ? 'accent' : 'text'}>
          {verdict.status}
        </Text>
        <Text variant="caption" tone="textMuted">
          {verdict.cause}
        </Text>
        <Text variant="micro" tone={blocked || status === 'failed' ? 'accent' : 'textSubtle'} uppercase>
          {status === 'untested' && blocked ? 'Untested · this pose fails' : STATUS_COPY[status]}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', gap: theme.space[2] }}>
        <Button label="Test" variant="outline" style={{ flex: 1 }} onPress={onTest} />
        <Button label="Undo" variant="quiet" style={{ flex: 1 }} onPress={onUndo} disabled={undoDepth === 0} />
        <Button label="Reset" variant="quiet" style={{ flex: 1 }} onPress={onReset} />
      </View>

      <Button
        label={`Keep · count ${String(count).padStart(2, '0')}`}
        variant={status === 'passed' ? 'solid' : 'outline'}
        onPress={onKeep}
        disabled={status !== 'passed'}
      />

      <Text variant="micro" tone="textSubtle" uppercase>
        Static balance · no physics
      </Text>
    </View>
  );
}
