import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Hairline, Stat, Text, useTheme } from '@move/design';
import { StageHeader } from '../src/shell/StageHeader';
import { useMove } from '../src/state/MoveStore';
import {
  JOINTS3,
  REST,
  type Pose3,
  type RigScale,
  type Vec3,
} from '../src/workbench/rig3d';
import { rigScaleFor } from '../src/workbench/rigFixtures';

const pad = (value: number) => String(value).padStart(2, '0');

const distance = (a: Vec3, b: Vec3): number => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

/** Names the joints that actually moved, so a row reads as a pose, not bytes. */
function describePose(pose: Pose3, scale: RigScale): string {
  const changed = JOINTS3
    .map((id) => ({ id, amount: distance(pose[id], REST[id]) * scale.limb * scale.height }))
    .filter((joint) => joint.amount > 0.02)
    .sort((a, b) => b.amount - a.amount);
  if (changed.length === 0) return 'rest pose';
  const names = changed
    .slice(0, 3)
    .map((joint) => `${joint.id} ${joint.amount.toFixed(2)}m`)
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
            const description = describePose(key.pose, rigScaleFor(key.body, key.height));
            return (
              <Pressable
                key={key.count}
                onPress={() => {
                  move.loadKeyframe(key.count);
                  router.push('/');
                }}
                accessibilityRole="button"
                accessibilityLabel={`Load count ${key.count}: ${description}`}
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
                  <Text variant="label">{description}</Text>
                  <Text variant="caption" tone={key.verdict.status === 'limits ok' ? 'textMuted' : 'accent'}>
                    {key.verdict.status}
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
