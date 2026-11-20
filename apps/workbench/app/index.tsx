import { useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Box, Hairline, Stat, Text, useTheme } from '@move/design';
import {
  REST,
  check,
  nudge,
  poseEquals,
  type JointId,
  type Pose,
} from '../src/workbench/figure';
import { Inspector, type TestStatus } from '../src/workbench/Inspector';
import { Stage } from '../src/workbench/Stage';
import { Timeline } from '../src/workbench/Timeline';
import { ZoneTag } from '../src/workbench/ZoneTag';
import { ZONES, type ZoneId } from '../src/workbench/zones';

interface Keyframe {
  readonly count: number;
  readonly pose: Pose;
}

const pad = (value: number) => String(value).padStart(2, '0');

export default function Workbench() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= 1024;

  const [pose, setPose] = useState<Pose>(REST);
  const [tested, setTested] = useState<Pose | null>(null);
  const [keys, setKeys] = useState<readonly Keyframe[]>([]);
  const [selected, setSelected] = useState<JointId | null>('shoulderL');
  const [count, setCount] = useState(1);
  const [zone, setZone] = useState<ZoneId | null>('stage');
  const [history, setHistory] = useState<readonly Pose[]>([]);

  const live = check(pose);
  const proven = tested !== null && poseEquals(pose, tested);
  const status: TestStatus =
    tested === null ? 'untested' : proven ? (live.status === 'infeasible' ? 'failed' : 'passed') : 'stale';

  const commitPose = (next: Pose) => {
    setHistory((stack) => [...stack, pose].slice(-60));
    setPose(next);
  };

  const handleNudge = (delta: number) => {
    if (!selected) return;
    commitPose(nudge(pose, selected, delta));
  };

  const handleUndo = () => {
    const previous = history[history.length - 1];
    if (!previous) return;
    setHistory((stack) => stack.slice(0, -1));
    setPose(previous);
  };

  const handleReset = () => {
    if (poseEquals(pose, REST)) return;
    commitPose(REST);
    setTested(null);
  };

  const handleSelectCount = (next: number) => {
    setCount(next);
    const key = keys.find((item) => item.count === next);
    if (!key) return;
    if (!poseEquals(pose, key.pose)) commitPose(key.pose);
    setTested(key.pose);
  };

  const handleKeep = () => {
    if (status !== 'passed') return;
    setKeys((current) => [...current.filter((item) => item.count !== count), { count, pose }].sort((a, b) => a.count - b.count));
    setCount((current) => Math.min(8, current + 1));
  };

  const header = (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: theme.space[4] }}>
        <Text variant="micro" tone="textMuted" uppercase>
          Move · workbench
        </Text>
        <Text variant="micro" tone="textSubtle" uppercase>
          Wireframe · 2D · not physics
        </Text>
      </View>

      <View
        style={{
          flexDirection: wide ? 'row' : 'column',
          alignItems: wide ? 'flex-end' : 'flex-start',
          justifyContent: 'space-between',
          gap: theme.space[4],
          paddingTop: theme.space[4],
          paddingBottom: theme.space[3],
          borderBottomWidth: theme.layout.hairline,
          borderColor: theme.colors.border,
        }}
      >
        <View>
          <Text variant="title">Untitled move</Text>
          <Text variant="caption" tone="textMuted" style={{ marginTop: theme.space[1] }}>
            freeze entry · 8 counts · unsaved
          </Text>
        </View>

        <View style={{ flexDirection: 'row', gap: theme.space[4] }}>
          <Stat value={pad(8)} label="counts" />
          <Stat value={pad(keys.length)} label="keys" />
        </View>
      </View>

      {zone ? (
        <View
          style={{
            flexDirection: wide ? 'row' : 'column',
            justifyContent: 'space-between',
            gap: theme.space[1],
            paddingVertical: theme.space[2],
            borderBottomWidth: theme.layout.hairline,
            borderColor: theme.colors.border,
          }}
        >
          <Text variant="micro" tone="accent" uppercase>
            {ZONES[zone].index} {ZONES[zone].role} · {ZONES[zone].contents}
          </Text>
          <Text variant="micro" tone="textMuted" uppercase>
            Must hold {ZONES[zone].invariant}
          </Text>
        </View>
      ) : null}
    </View>
  );

  const stageContent = (
    <View style={{ flex: 1, minHeight: 0 }}>
      <ZoneTag id="stage" active={zone === 'stage'} onPress={() => setZone(zone === 'stage' ? null : 'stage')} />
      <Stage pose={pose} selected={selected} onSelect={setSelected} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: theme.space[1] }}>
        <Text variant="micro" tone="textSubtle" uppercase>
          COM · mass centroid
        </Text>
        <Text variant="micro" tone="textSubtle" uppercase>
          Support · 2 contacts
        </Text>
      </View>
    </View>
  );

  const controlsContent = (
    <View style={{ paddingLeft: wide ? theme.space[4] : 0 }}>
      <ZoneTag id="controls" active={zone === 'controls'} onPress={() => setZone(zone === 'controls' ? null : 'controls')} />
      <Inspector
        pose={pose}
        selected={selected}
        status={status}
        verdict={live}
        count={count}
        onNudge={handleNudge}
        onReset={handleReset}
        onUndo={handleUndo}
        undoDepth={history.length}
        onTest={() => setTested(pose)}
        onKeep={handleKeep}
      />
    </View>
  );

  const stateContent = (
    <View style={{ flex: wide ? 1 : undefined, minHeight: 0, paddingLeft: wide ? theme.space[4] : 0 }}>
      <ZoneTag id="state" active={zone === 'state'} onPress={() => setZone(zone === 'state' ? null : 'state')} />
      <Timeline count={count} keys={keys.map((item) => item.count)} horizontal={!wide} onSelect={handleSelectCount} />
      <Text variant="micro" tone="textSubtle" uppercase style={{ paddingTop: theme.space[2] }}>
        Playhead {pad(count)} · 8
      </Text>
    </View>
  );

  const pageStyle = {
    backgroundColor: theme.colors.canvas,
    paddingTop: Math.max(insets.top, theme.space[5]),
    paddingBottom: Math.max(insets.bottom, theme.space[5]),
    paddingHorizontal: wide ? theme.space[6] : theme.space[4],
  };

  if (wide) {
    return (
      <View style={[{ flex: 1 }, pageStyle]}>
        {header}
        <View style={{ flex: 1, minHeight: 0, flexDirection: 'row', gap: theme.space[4], paddingTop: theme.space[3] }}>
          <View style={{ flex: 6, minHeight: 0 }}>{stageContent}</View>
          <Hairline vertical />
          <View style={{ flex: 3, minWidth: 0 }}>
            <ScrollView showsVerticalScrollIndicator={false}>{controlsContent}</ScrollView>
          </View>
          <Hairline vertical />
          <View style={{ flex: 1, minWidth: 0 }}>{stateContent}</View>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={[{ flexGrow: 1 }, pageStyle]}>
      {header}
      <Box gap={4} style={{ paddingTop: theme.space[3] }}>
        <View>
          <Hairline />
          <View style={{ height: 420 }}>{stageContent}</View>
        </View>
        <View>
          <Hairline />
          {controlsContent}
        </View>
        <View>
          <Hairline />
          {stateContent}
        </View>
      </Box>
    </ScrollView>
  );
}
