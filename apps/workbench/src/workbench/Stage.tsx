/**
 * Stage zone: a thin adapter over Viewport3. No pose math lives here — the
 * viewport owns camera and picking, the store owns the pose and the verdict.
 */
import { View } from 'react-native';
import { Text, useTheme } from '@move/design';
import { Viewport3 } from './Viewport3';
import { BONE, type JointId3, type Pose3, type RigScale, type Vec3 } from './rig3d';

export interface StageProps {
  readonly pose: Pose3;
  readonly scale: RigScale;
  readonly selected: JointId3 | null;
  readonly source: 'author' | 'video';
  readonly track: readonly Vec3[];
  readonly showSpine: boolean;
  readonly showTrail: boolean;
  readonly showGhosts: boolean;
  readonly com: Vec3;
  readonly support: string;
  readonly holds: boolean;
  readonly limited: boolean;
  readonly onSelect: (id: JointId3) => void;
  readonly onPose: (pose: Pose3, limited: boolean) => void;
}

const f2 = (n: number): string => `${n < 0 ? '−' : '+'}${Math.abs(n).toFixed(2)}`;
const metres = (p: Vec3): string => `${f2(p.x)} ${f2(p.y)} ${f2(p.z)} m`;

/** The value a handle holds is its world position, not an angle. */
export function Stage({
  pose,
  scale,
  selected,
  source,
  track,
  showSpine,
  showTrail,
  showGhosts,
  com,
  support,
  holds,
  limited,
  onSelect,
  onPose,
}: StageProps) {
  const theme = useTheme();
  const current = selected ? pose[selected] : null;

  return (
    <View style={{ flex: 1, minHeight: 0 }}>
      <View
        style={{
          flex: 1,
          minHeight: 0,
          borderWidth: theme.layout.hairline,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.xs,
          overflow: 'hidden',
        }}
      >
        <Viewport3
          pose={pose}
          scale={scale}
          selected={selected}
          track={track}
          showSpine={showSpine}
          showTrail={showTrail}
          showGhosts={showGhosts}
          onSelect={onSelect}
          onPose={onPose}
        />

        <View style={{ position: 'absolute', left: theme.space[3], top: theme.space[2] }} pointerEvents="none">
          <Text variant="micro" tone="textSubtle" uppercase>
            Support
          </Text>
          <Text variant="title" style={{ color: '#d8dbdd' }}>
            {support}
          </Text>
          <Text variant="caption" style={{ color: '#a8afb4' }} tabular>
            CoM {f2(com.x)} · {f2(com.z)} · {holds ? 'inside' : 'outside'}
          </Text>
        </View>

        {current && selected ? (
          <View style={{ position: 'absolute', right: theme.space[3], top: theme.space[2] }} pointerEvents="none">
            <Text variant="micro" tone="textSubtle" uppercase>
              {BONE[selected].group} · {BONE[selected].name}
            </Text>
            <Text variant="label" style={{ color: '#d8dbdd' }} tabular>
              {metres(current)}
            </Text>
          </View>
        ) : null}

        {limited ? (
          <View style={{ position: 'absolute', left: 0, right: 0, top: theme.space[2], alignItems: 'center' }} pointerEvents="none">
            <Text variant="micro" tone="accent" uppercase>
              vertebra past limit
            </Text>
          </View>
        ) : null}

        <View style={{ position: 'absolute', left: theme.space[3], bottom: theme.space[2] }} pointerEvents="none">
          <Text variant="micro" style={{ color: '#8d959b' }} uppercase>
            {source === 'video' ? 'fixture clip · not mocap' : 'procedural pose · not mocap'}
          </Text>
        </View>
        <View style={{ position: 'absolute', right: theme.space[3], bottom: theme.space[2] }} pointerEvents="none">
          <Text variant="micro" style={{ color: '#8d959b' }}>
            drag joint · space orbit · wheel zoom
          </Text>
        </View>
      </View>

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          gap: theme.space[2],
          paddingTop: theme.space[1],
        }}
      >
        <Text variant="micro" tone="textSubtle" uppercase>
          COM · mass centroid
        </Text>
        <Text variant="micro" tone="textSubtle" uppercase>
          Support · {support}
        </Text>
      </View>
    </View>
  );
}
