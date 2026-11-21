import type { ReactNode } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Hairline, Text, useTheme } from '@move/design';
import { StageHeader } from '../src/shell/StageHeader';
import { useMove } from '../src/state/MoveStore';

function Section({
  index,
  title,
  children,
}: {
  readonly index: string;
  readonly title: string;
  readonly children: ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={{ marginBottom: theme.space[6] }}>
      <View style={{ flexDirection: 'row', gap: theme.space[3], paddingBottom: theme.space[2] }}>
        <Text variant="micro" tone="textSubtle" uppercase>
          {index}
        </Text>
        <Text variant="micro" tone="textMuted" uppercase>
          {title}
        </Text>
      </View>
      <Hairline />
      {children}
    </View>
  );
}

function Row({
  label,
  hint,
  children,
}: {
  readonly label: string;
  readonly hint: string;
  readonly children: ReactNode;
}) {
  const theme = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: theme.space[4],
        paddingVertical: theme.space[3],
      }}
    >
      <View style={{ flexShrink: 1, maxWidth: theme.type.body.fontSize * 22 }}>
        <Text variant="label">{label}</Text>
        <Text variant="caption" tone="textMuted" style={{ marginTop: theme.space[1] }}>
          {hint}
        </Text>
      </View>
      {children}
    </View>
  );
}

function Choice({
  label,
  active,
  onPress,
}: {
  readonly label: string;
  readonly active: boolean;
  readonly onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: active }}
      style={{
        minWidth: theme.layout.controlHeight,
        height: theme.layout.controlHeight,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: theme.space[3],
        borderBottomWidth: active ? 2 : 0,
        borderColor: theme.colors.accent,
      }}
    >
      <Text variant="label" tone={active ? 'text' : 'textSubtle'}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function SettingsStage() {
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
        index="02"
        total="03"
        title="Settings"
        subtitle="Adjust the editor. Changes last for this session only"
      />

      <View style={{ paddingTop: theme.space[5] }}>
        <Section index="01" title="Move">
          <Row label="Name" hint="Shown in the editor and the gallery">
            <TextInput
              value={move.moveName}
              onChangeText={move.setMoveName}
              accessibilityLabel="Move name"
              placeholder="Untitled move"
              placeholderTextColor={theme.colors.textSubtle}
              style={{
                width: Math.min(220, 200),
                height: theme.layout.controlHeight,
                borderBottomWidth: theme.layout.hairline,
                borderColor: theme.colors.borderStrong,
                color: theme.colors.text,
                fontSize: theme.type.body.fontSize,
                fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
                paddingHorizontal: theme.space[1],
              }}
            />
          </Row>
        </Section>

        <Section index="02" title="Body">
          <Row label="Preset" hint="Length, girth and mass drive the centre of mass">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {move.bodyNames.map((name) => (
                <Choice
                  key={name}
                  label={name}
                  active={move.body === name}
                  onPress={() => move.setBody(name)}
                />
              ))}
            </View>
          </Row>
          <Hairline />
          <Row label="Height" hint="Body scale in metres">
            <View style={{ flexDirection: 'row' }}>
              {[0.9, 1, 1.1].map((value) => (
                <Choice
                  key={value}
                  label={value.toFixed(2)}
                  active={Math.abs(move.height - value) < 0.01}
                  onPress={() => move.setHeight(value)}
                />
              ))}
            </View>
          </Row>
        </Section>

        <Section index="03" title="Pose">
          <Row label="Named move" hint="Loads a fixture pose into the editor">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {move.moveNames.map((name) => (
                <Choice
                  key={name}
                  label={name}
                  active={move.moveName === name}
                  onPress={() => move.loadMove(name)}
                />
              ))}
            </View>
          </Row>
          <Hairline />
          <Row label="Source" hint="World clip plays the fixture track">
            <View style={{ flexDirection: 'row' }}>
              {(['author', 'video'] as const).map((value) => (
                <Choice
                  key={value}
                  label={value === 'author' ? 'Authored' : 'World clip'}
                  active={move.source === value}
                  onPress={() => move.setSource(value)}
                />
              ))}
            </View>
          </Row>
        </Section>

        <Section index="04" title="Controls">
          <Row label="Nudge step" hint="Centimetres per press in the editor">
            <View style={{ flexDirection: 'row' }}>
              {[2, 4, 8].map((cm) => (
                <Choice
                  key={cm}
                  label={`${cm}cm`}
                  active={Math.round(move.nudgeStep * 100) === cm}
                  onPress={() => move.setNudgeStep(cm / 100)}
                />
              ))}
            </View>
          </Row>
          <Hairline />
          <Row label="Zone labels" hint="Region roles and invariants on the stage">
            <View style={{ flexDirection: 'row' }}>
              {([true, false] as const).map((value) => (
                <Choice
                  key={String(value)}
                  label={value ? 'On' : 'Off'}
                  active={move.showZones === value}
                  onPress={() => move.setShowZones(value)}
                />
              ))}
            </View>
          </Row>
        </Section>

        <Section index="05" title="Appearance">
          <Row label="Theme" hint="Light is the base; dark is a variant">
            <View style={{ flexDirection: 'row' }}>
              {(['light', 'dark'] as const).map((value) => (
                <Choice
                  key={value}
                  label={value === 'light' ? 'Light' : 'Dark'}
                  active={move.appearance === value}
                  onPress={() => move.setAppearance(value)}
                />
              ))}
            </View>
          </Row>
        </Section>

        <Text variant="micro" tone="textSubtle" uppercase>
          Session only · no persistence
        </Text>
      </View>
    </ScrollView>
  );
}
