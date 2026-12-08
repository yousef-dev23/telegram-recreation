import type { LucideIcon } from 'lucide-react-native';
import { useEffect } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { sizes } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Props = {
  icon: LucideIcon;
  onPress: () => void;
  accessibilityLabel: string;
  /** Hidden FABs scale out, as Telegram does for a disabled FAB. */
  visible?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** 56dp accent floating action button. */
export function Fab({ icon: Icon, onPress, accessibilityLabel, visible = true, loading = false, style }: Props) {
  const { colors } = useTheme();
  const scale = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    scale.value = visible ? withSpring(1, { damping: 14, stiffness: 220 }) : withTiming(0, { duration: 150 });
  }, [visible, scale]);

  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }], opacity: scale.value }));

  return (
    <Animated.View style={[styles.wrap, animated, style]} pointerEvents={visible ? 'auto' : 'none'}>
      <Pressable
        onPress={onPress}
        disabled={loading}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        android_ripple={{ color: 'rgba(255,255,255,0.25)', borderless: true, radius: sizes.fab / 2 }}
        style={[styles.fab, { backgroundColor: colors.accent }]}
      >
        {loading ? <ActivityIndicator color={colors.textOnAccent} /> : <Icon size={26} color={colors.textOnAccent} strokeWidth={2.2} />}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: sizes.fab,
    height: sizes.fab,
    borderRadius: sizes.fab / 2,
    boxShadow: '0px 3px 8px rgba(0,0,0,0.18)',
  },
  fab: {
    flex: 1,
    borderRadius: sizes.fab / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
