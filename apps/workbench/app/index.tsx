import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Box, Button, Hairline, Stat, Text, useTheme } from '@move/design';
import { useMove } from '../src/state/MoveStore';
import { Inspector } from '../src/workbench/Inspector';
import { Stage } from '../src/workbench/Stage';
import { Timeline } from '../src/workbench/Timeline';
import { ZoneTag } from '../src/workbench/ZoneTag';
import { ZONES } from '../src/workbench/zones';
import { StageHeader } from '../src/shell/StageHeader';

const pad = (value: number) => String(value).padStart(2, '0');

export default function EditorStage() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= 1024;
  const move = useMove();

  const header = (
    <View>
      <StageHeader
        index="01"
        total="03"
        title="Editor"
        subtitle="Pose a joint, test the limits, keep a keyframe"
        meta={`${move.moveName} · ${pad(move.keys.length)} keys`}
      />

      <View
        style={{
          flexDirection: wide ? 'row' : 'column',
          alignItems: wide ? 'flex-end' : 'flex-start',
          justifyContent: 'space-between',
          gap: theme.space[4],
          paddingTop: theme.space[3],
          paddingBottom: theme.space[3],
          borderBottomWidth: theme.layout.hairline,
          borderColor: theme.colors.border,
        }}
      >
        <View>
          <Text variant="title">{move.moveName}</Text>
          <Text variant="caption" tone="textMuted" style={{ marginTop: theme.space[1] }}>
            freeze entry · 8 counts · session only
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: theme.space[4] }}>
          <Stat value={pad(8)} label="counts" />
          <Stat value={pad(move.keys.length)} label="keys" />
        </View>
      </View>

      {move.zone && move.showZones ? (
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
            {ZONES[move.zone].contents}
          </Text>
          <Text variant="micro" tone="textMuted" uppercase>
            Must hold {ZONES[move.zone].invariant}
          </Text>
        </View>
      ) : null}
    </View>
  );

  const stageContent = (
    <View style={{ flex: 1, minHeight: 0 }}>
      {move.showZones ? (
        <ZoneTag
          id="stage"
          active={move.zone === 'stage'}
          onPress={() => move.setZone(move.zone === 'stage' ? null : 'stage')}
        />
      ) : null}
      <Stage
        pose={move.pose}
        scale={move.scale}
        selected={move.selected}
        source={move.source}
        track={move.track}
        showSpine={move.showSpine}
        showTrail={move.showTrail}
        showGhosts={move.showGhosts}
        com={move.com}
        support={move.support}
        holds={move.holds}
        limited={move.limited}
        onSelect={move.selectJoint}
        onPose={move.applyDrag}
      />
    </View>
  );

  const controlsContent = (
    <View style={{ paddingLeft: wide ? theme.space[4] : 0 }}>
      {move.showZones ? (
        <ZoneTag
          id="controls"
          active={move.zone === 'controls'}
          onPress={() => move.setZone(move.zone === 'controls' ? null : 'controls')}
        />
      ) : null}
      <Inspector
        pose={move.pose}
        scale={move.scale}
        selected={move.selected}
        status={move.status}
        verdict={move.verdict}
        count={move.count}
        nudgeStep={move.nudgeStep}
        body={move.body}
        height={move.height}
        source={move.source}
        onNudge={move.nudgeJoint}
        onReset={move.reset}
        onUndo={move.undo}
        undoDepth={move.history.length}
        onTest={move.test}
        onKeep={move.keep}
      />
    </View>
  );

  const stateContent = (
    <View style={{ flex: wide ? 1 : undefined, minHeight: 0, paddingLeft: wide ? theme.space[4] : 0 }}>
      {move.showZones ? (
        <ZoneTag
          id="state"
          active={move.zone === 'state'}
          onPress={() => move.setZone(move.zone === 'state' ? null : 'state')}
        />
      ) : null}
      <Timeline
        count={move.count}
        keys={move.keys.map((item) => item.count)}
        horizontal={!wide}
        onSelect={move.selectCount}
      />
      <View style={{ flexDirection: 'row', gap: theme.space[1], paddingTop: theme.space[2] }}>
        <Button
          label={move.playing ? 'Pause' : 'Play'}
          variant="outline"
          style={{ flex: 1 }}
          onPress={() => move.setPlaying(!move.playing)}
        />
        <Button label="−5%" variant="quiet" onPress={() => move.setPlayhead(move.playhead - 0.05)} />
        <Button label="+5%" variant="quiet" onPress={() => move.setPlayhead(move.playhead + 0.05)} />
      </View>
      <View style={{ flexDirection: 'row', gap: theme.space[1], paddingTop: theme.space[1] }}>
        {Array.from({ length: 8 }, (_, i) => {
          const u = i / 7;
          const active = Math.abs(move.playhead - u) < 0.07;
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={`Seek ${Math.round(u * 100)} percent`}
              onPress={() => move.setPlayhead(u)}
              style={{
                flex: 1,
                height: theme.layout.controlHeight,
                justifyContent: 'flex-end',
                borderBottomWidth: active ? 2 : theme.layout.hairline,
                borderColor: active ? theme.colors.accent : theme.colors.border,
                opacity: move.playhead >= u - 0.07 ? 1 : 0.5,
              }}
            >
              <Text variant="micro" tone={active ? 'accent' : 'textSubtle'} tabular>
                {i + 1}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text variant="micro" tone="textSubtle" uppercase style={{ paddingTop: theme.space[1] }}>
        Playhead {(move.playhead * 100).toFixed(0)}% · {move.source}
      </Text>
    </View>
  );

  const pageStyle = {
    backgroundColor: theme.colors.canvas,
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
