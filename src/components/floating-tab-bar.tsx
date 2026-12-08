import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';

export const TAB_BAR_HEIGHT = 60;
const SIDE_MARGIN = 28;
const BOTTOM_MARGIN = 8;

/** Total space the floating bar covers at the bottom (lists pad by this). */
export function tabBarSpace(bottomInset: number) {
  return TAB_BAR_HEIGHT + BOTTOM_MARGIN + bottomInset;
}

/**
 * Telegram v13 floating pill tab bar. Always LTR order: Chats leftmost.
 * Labels never wrap: one line, shrink to 80% before truncating.
 */
export function FloatingTabBar({ state, descriptors, navigateToTab, insets }: BottomTabBarProps) {
  const { colors, isDark } = useTheme();

  return (
    <View
      style={[
        styles.bar,
        {
          bottom: BOTTOM_MARGIN + insets.bottom,
          backgroundColor: colors.tabBar,
          boxShadow: isDark ? undefined : '0px 2px 12px rgba(0,0,0,0.10)',
          borderWidth: isDark ? 1 : 0,
          borderColor: 'rgba(255,255,255,0.05)',
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const { options } = descriptors[route.key];
        const label = typeof options.title === 'string' ? options.title : route.name;
        const color = focused ? colors.accent : colors.textPrimary;
        return (
          <Pressable
            key={route.key}
            onPress={() => navigateToTab(route.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            style={[styles.item, focused && { backgroundColor: colors.accentSoft }]}
          >
            {options.tabBarIcon?.({ focused, color, size: 26 })}
            <Text
              style={[styles.label, { color }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              maxFontSizeMultiplier={1.3}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    direction: 'ltr',
    position: 'absolute',
    left: SIDE_MARGIN,
    right: SIDE_MARGIN,
    height: TAB_BAR_HEIGHT,
    borderRadius: TAB_BAR_HEIGHT / 2,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  item: {
    flex: 1,
    height: TAB_BAR_HEIGHT - 10,
    borderRadius: (TAB_BAR_HEIGHT - 10) / 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    gap: 1,
  },
  label: { fontSize: 12, textAlign: 'center', alignSelf: 'stretch' },
});
