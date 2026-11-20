import { Pressable } from 'react-native';
import { Text, useTheme } from '@move/design';
import { ZONES, type ZoneId } from './zones';

/**
 * The clickable name of a region. 44pt tall so it is a real target, visually
 * only a word: the reverse of a card.
 */
export function ZoneTag({
  id,
  active,
  onPress,
}: {
  readonly id: ZoneId;
  readonly active: boolean;
  readonly onPress: () => void;
}) {
  const theme = useTheme();
  const zone = ZONES[id];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Zone ${zone.index} ${zone.role}: ${zone.contents}. Must hold ${zone.invariant}`}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => ({
        height: theme.layout.controlHeight,
        alignSelf: 'flex-start',
        justifyContent: 'center',
        opacity: pressed ? 0.55 : 1,
      })}
    >
      <Text variant="micro" tone={active ? 'accent' : 'textSubtle'} uppercase>
        {zone.index} {zone.role}
      </Text>
    </Pressable>
  );
}
