import { Hairline, Text, useTheme } from '@move/design';
import { Button } from '@move/design';
import { View } from 'react-native';
import { LIMITS, type JointId, type Pose, type Verdict } from './figure';

export type TestStatus = 'untested' | 'stale' | 'passed' | 'failed';

export interface InspectorProps {
  readonly pose: Pose;
  readonly selected: JointId | null;
  readonly status: TestStatus;
  readonly verdict: Verdict;
  readonly count: number;
  readonly nudgeStep: number;
  readonly onNudge: (delta: number) => void;
  readonly onReset: () => void;
  readonly onUndo: () => void;
  readonly undoDepth: number;
  readonly onTest: () => void;
  readonly onKeep: () => void;
}

function formatAngle(value: number): string {
  const rounded = Math.round(value);
  return `${rounded > 0 ? '+' : ''}${rounded}°`;
}

const STATUS_COPY: Readonly<Record<TestStatus, string>> = {
  untested: 'Untested · press Test',
  stale: 'Pose changed · re-test',
  passed: 'Tested · limits pass',
  failed: 'Tested · this pose fails',
};

/** Controls own one joint at a time; the value shown is the value in the file. */
export function Inspector({
  pose,
  selected,
  status,
  verdict,
  count,
  nudgeStep,
  onNudge,
  onReset,
  onUndo,
  undoDepth,
  onTest,
  onKeep,
}: InspectorProps) {
  const theme = useTheme();
  const limit = selected ? LIMITS[selected] : null;
  const value = selected ? pose[selected] : 0;
  const fraction = limit
    ? Math.min(1, Math.max(0, (value - limit.min) / (limit.max - limit.min)))
    : 0;
  const blocked = verdict.status !== 'limits ok';

  return (
    <View style={{ flex: 1, gap: theme.space[4] }}>
      {selected && limit ? (
        <>
          <View>
            <Text variant="micro" tone="textMuted" uppercase>
              Joint
            </Text>
            <Text variant="title" style={{ marginTop: theme.space[1] }}>
              {limit.label}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <Text variant="heading" tabular>
              {formatAngle(value)}
            </Text>
            <Text variant="caption" tone="textMuted" tabular>
              {limit.min} … {limit.max}°
            </Text>
          </View>

          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ height: 12, justifyContent: 'center' }}
          >
            <View style={{ height: theme.layout.hairline, backgroundColor: theme.colors.border }} />
            <View
              style={{
                position: 'absolute',
                left: `${fraction * 100}%`,
                width: theme.layout.focusRingWidth,
                height: 12,
                backgroundColor: blocked ? theme.colors.accent : theme.colors.text,
              }}
            />
            <View
              style={{
                position: 'absolute',
                left: 0,
                width: `${fraction * 100}%`,
                height: theme.layout.hairline,
                backgroundColor: blocked ? theme.colors.accent : theme.colors.borderStrong,
              }}
            />
          </View>

          <Text variant="caption" tone="textMuted" tabular>
            mass {limit.massKg.toFixed(1)} kg · {limit.editable ? 'editable' : 'fixed'}
          </Text>

          <View style={{ flexDirection: 'row', gap: theme.space[2] }}>
            <Button label={`−${nudgeStep}°`} variant="outline" style={{ flex: 1 }} onPress={() => onNudge(-nudgeStep)} disabled={!limit.editable} />
            <Button label={`+${nudgeStep}°`} variant="outline" style={{ flex: 1 }} onPress={() => onNudge(nudgeStep)} disabled={!limit.editable} />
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
            Pick a handle on the figure. Every handle shows the value it holds.
          </Text>
        </View>
      )}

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
        Wireframe check · limits only, not physics
      </Text>
    </View>
  );
}
