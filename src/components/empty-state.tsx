import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';

type Props = {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * Centered empty / no-results state.
 * Telegram shows an animated sticker there; stickers are Telegram assets and are not copied,
 * so an outline icon in a soft accent circle stands in for it.
 */
export function EmptyState({ icon: Icon, title, subtitle, style }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.wrap, style]} accessibilityRole="summary">
      <View style={[styles.circle, { backgroundColor: colors.accentSoft }]}>
        <Icon size={44} color={colors.accent} strokeWidth={1.6} />
      </View>
      <Text style={[arText(20, weight.bold), styles.center, { color: colors.textPrimary }]} maxFontSizeMultiplier={1.3}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={[arText(15), styles.center, { color: colors.textSecondary }]} maxFontSizeMultiplier={1.3}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 40, paddingVertical: 48 },
  circle: { width: 104, height: 104, borderRadius: 52, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  center: { textAlign: 'center' },
});
