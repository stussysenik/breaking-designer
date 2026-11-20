import { Pressable, View } from 'react-native';
import { Text, useTheme } from '@move/design';

export interface TimelineProps {
  readonly count: number;
  readonly keys: readonly number[];
  readonly horizontal?: boolean;
  readonly onSelect: (count: number) => void;
}

const COUNTS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

/**
 * Eight counts, one playhead, one mark per kept keyframe. The state column is
 * the only place time exists, so it stays narrow and unambiguous.
 */
export function Timeline({ count, keys, horizontal = false, onSelect }: TimelineProps) {
  const theme = useTheme();

  return (
    <View style={{ flexDirection: horizontal ? 'row' : 'column', gap: theme.space[1], flex: horizontal ? undefined : 1 }}>
      {COUNTS.map((item) => {
        const active = item === count;
        const kept = keys.includes(item);
        return (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityLabel={`Count ${item}${kept ? ', keyframe' : ''}${active ? ', playhead' : ''}`}
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(item)}
            style={({ pressed }) => ({
              flex: horizontal ? 1 : undefined,
              minHeight: 40,
              flexDirection: horizontal ? 'column' : 'row',
              alignItems: 'center',
              justifyContent: horizontal ? 'center' : 'flex-start',
              gap: theme.space[2],
              paddingLeft: horizontal ? 0 : theme.space[2],
              opacity: pressed ? 0.55 : 1,
              borderLeftWidth: horizontal ? 0 : theme.layout.focusRingWidth,
              borderBottomWidth: horizontal ? theme.layout.focusRingWidth : 0,
              borderColor: active ? theme.colors.accent : 'transparent',
            })}
          >
            <Text variant="label" tabular tone={active ? 'accent' : kept ? 'text' : 'textMuted'}>
              {String(item).padStart(2, '0')}
            </Text>
            <View
              style={{
                width: kept ? 7 : 5,
                height: kept ? 7 : 5,
                backgroundColor: kept ? (active ? theme.colors.accent : theme.colors.text) : 'transparent',
                borderWidth: theme.layout.hairline,
                borderColor: kept ? 'transparent' : theme.colors.borderStrong,
              }}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
