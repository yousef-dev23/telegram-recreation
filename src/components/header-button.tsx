import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { sizes } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Props = {
  icon: LucideIcon;
  onPress: () => void;
  accessibilityLabel: string;
  /** Floating circle (v13 header) vs. plain icon (classic toolbar / bare). */
  variant?: 'floating' | 'plain';
  iconColor?: string;
  style?: StyleProp<ViewStyle>;
};

/** 48dp circular header button. */
export function HeaderButton({ icon: Icon, onPress, accessibilityLabel, variant = 'floating', iconColor, style }: Props) {
  const { colors, isDark } = useTheme();
  const floating = variant === 'floating';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      android_ripple={{ color: colors.ripple, borderless: true, radius: sizes.headerButton / 2 }}
      style={[
        styles.button,
        floating && {
          backgroundColor: colors.surfaceElevated,
          boxShadow: isDark ? undefined : '0px 2px 8px rgba(0,0,0,0.08)',
          borderWidth: isDark ? 1 : 0,
          borderColor: 'rgba(255,255,255,0.04)',
        },
        style,
      ]}
    >
      <Icon size={22} color={iconColor ?? colors.textPrimary} strokeWidth={2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: sizes.headerButton,
    height: sizes.headerButton,
    borderRadius: sizes.headerButton / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
