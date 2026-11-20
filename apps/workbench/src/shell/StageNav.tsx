import { router, usePathname } from 'expo-router';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text, useTheme } from '@move/design';

const STAGES = [
  { index: '01', label: 'EDITOR', path: '/' },
  { index: '02', label: 'SETTINGS', path: '/settings' },
  { index: '03', label: 'GALLERY', path: '/gallery' },
] as const;

/** Three named stages, always visible, never hidden behind a menu. */
export function StageNav() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const showWordmark = width >= 720;

  return (
    <View
      style={{
        backgroundColor: theme.colors.canvas,
        paddingTop: insets.top,
        borderBottomWidth: theme.layout.hairline,
        borderColor: theme.colors.border,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: theme.space[4],
          height: theme.layout.headerHeight,
          paddingHorizontal: width >= 1024 ? theme.space[6] : theme.space[4],
        }}
      >
        {showWordmark ? (
          <Text variant="micro" tone="textMuted" uppercase>
            Dance workbench
          </Text>
        ) : null}

        <View style={{ flexDirection: 'row', gap: theme.space[4] }}>
          {STAGES.map((stage) => {
            const active = pathname === stage.path;
            return (
              <Pressable
                key={stage.path}
                onPress={() => router.push(stage.path)}
                accessibilityRole="tab"
                accessibilityLabel={`Stage ${stage.index} ${stage.label}`}
                accessibilityState={{ selected: active }}
                style={{
                  height: theme.layout.headerHeight,
                  justifyContent: 'center',
                  borderBottomWidth: active ? 2 : 0,
                  borderColor: theme.colors.accent,
                }}
              >
                <Text variant="micro" tone={active ? 'text' : 'textSubtle'} uppercase>
                  {stage.index} {stage.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}
