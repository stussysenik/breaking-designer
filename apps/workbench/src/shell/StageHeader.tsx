import { View } from 'react-native';
import { Hairline, Text, useTheme } from '@move/design';

/** The editorial masthead each stage opens with: number, name, one sentence. */
export function StageHeader({
  index,
  total,
  title,
  subtitle,
  meta,
}: {
  readonly index: string;
  readonly total: string;
  readonly title: string;
  readonly subtitle: string;
  readonly meta?: string;
}) {
  const theme = useTheme();

  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text variant="micro" tone="textSubtle" uppercase>
          Stage {index} / {total}
        </Text>
        {meta ? (
          <Text variant="micro" tone="textSubtle" uppercase>
            {meta}
          </Text>
        ) : null}
      </View>

      <View style={{ marginVertical: theme.space[3] }}>
        <Hairline />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: theme.space[5] }}>
        <Text variant="numeral" tone="textSubtle">
          {index}
        </Text>
        <View style={{ flex: 1, paddingTop: theme.space[1] }}>
          <Text variant="heading">{title}</Text>
          <Text variant="caption" tone="textMuted" style={{ marginTop: theme.space[1] }}>
            {subtitle}
          </Text>
        </View>
      </View>

      <View style={{ marginTop: theme.space[4] }}>
        <Hairline />
      </View>
    </View>
  );
}
