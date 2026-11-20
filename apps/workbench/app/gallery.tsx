import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Hairline, Stat, Text, useTheme } from '@move/design';
import { StageHeader } from '../src/shell/StageHeader';
import { useMove } from '../src/state/MoveStore';
import {
  EDITABLE_JOINTS,
  LIMITS,
  REST,
  check,
  type Pose,
} from '../src/workbench/figure';

const pad = (value: number) => String(value).padStart(2, '0');

function angle(value: number): string {
  const rounded = Math.round(value);
  return `${rounded > 0 ? '+' : ''}${rounded}°`;
}

/** Names the joints that actually moved, so a row reads as a pose, not bytes. */
function describePose(pose: Pose): string {
  const changed = EDITABLE_JOINTS.filter((id) => pose[id] !== REST[id]);
  if (changed.length === 0) return 'rest pose';
  const names = changed
    .slice(0, 3)
    .map((id) => `${LIMITS[id].label} ${angle(pose[id])}`)
    .join(' · ');
  return changed.length > 3 ? `${names} · +${changed.length - 3} joints` : names;
}

export default function GalleryStage() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const move = useMove();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.canvas }}
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: theme.space[4],
        paddingBottom: Math.max(insets.bottom, theme.space[5]),
      }}
    >
      <StageHeader
        index="03"
        total="03"
        title="Gallery"
        subtitle="Keyframes kept in this session"
        meta={`${move.moveName} · ${pad(move.keys.length)} keys`}
      />

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          paddingVertical: theme.space[4],
        }}
      >
        <Text variant="numeral" tone="textSubtle">
          {pad(move.keys.length)}
        </Text>
        <View style={{ flexDirection: 'row', gap: theme.space[4] }}>
          <Stat value={pad(move.keys.length)} label="keys" />
          <Stat value={pad(8)} label="counts" />
        </View>
      </View>
      <Hairline />

      {move.keys.length === 0 ? (
        <View style={{ paddingVertical: theme.space[8], gap: theme.space[3] }}>
          <Text variant="statement">No kept poses yet</Text>
          <Text variant="caption" tone="textMuted">
            Test a pose in the editor, then Keep to write a keyframe at the playhead count.
          </Text>
          <View style={{ paddingTop: theme.space[2], alignSelf: 'flex-start' }}>
            <Button label="Open editor" onPress={() => router.push('/')} />
          </View>
        </View>
      ) : (
        <View>
          {move.keys.map((key) => {
            const verdict = check(key.pose);
            return (
              <Pressable
                key={key.count}
                onPress={() => {
                  move.loadKeyframe(key.count);
                  router.push('/');
                }}
                accessibilityRole="button"
                accessibilityLabel={`Load count ${key.count}: ${describePose(key.pose)}`}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.space[4],
                  paddingVertical: theme.space[3],
                  opacity: pressed ? 0.55 : 1,
                })}
              >
                <Text variant="heading" tone="textSubtle" tabular>
                  {pad(key.count)}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text variant="label">{describePose(key.pose)}</Text>
                  <Text variant="caption" tone={verdict.status === 'limits ok' ? 'textMuted' : 'accent'}>
                    {verdict.status}
                  </Text>
                </View>
                <Text variant="micro" tone="textSubtle" uppercase>
                  Load
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      <View style={{ marginTop: theme.space[8] }}>
        <Hairline />
        <Text variant="micro" tone="textSubtle" uppercase style={{ paddingTop: theme.space[3] }}>
          Session only · no file export
        </Text>
      </View>
    </ScrollView>
  );
}
