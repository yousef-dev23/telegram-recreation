import type { ReactNode } from 'react';
import { PixelRatio, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { radii, weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';
import { cardItemSpacing, type CardPosition } from './card-position';

export { cardPosition, type CardPosition } from './card-position';

/** Inset of cards from the screen edges. */
export const CARD_INSET = 12;

/** Static rounded card on the grouped background. */
export function GroupedCard({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return <View style={[styles.card, { backgroundColor: colors.surface }, style]}>{children}</View>;
}

/**
 * Card styling for one item of a virtualized list, so a long contact list can be one visual card
 * while staying a `FlatList` (only the first/last item carries the rounded corners).
 */
export function useCardItemStyle(position: CardPosition): ViewStyle {
  const { colors } = useTheme();
  const top = position === 'first' || position === 'only';
  const bottom = position === 'last' || position === 'only';
  return {
    backgroundColor: colors.surface,
    marginHorizontal: CARD_INSET,
    borderTopLeftRadius: top ? radii.card : 0,
    borderTopRightRadius: top ? radii.card : 0,
    borderBottomLeftRadius: bottom ? radii.card : 0,
    borderBottomRightRadius: bottom ? radii.card : 0,
    ...cardItemSpacing(position, 1 / PixelRatio.get()),
    overflow: 'hidden',
  };
}

/** Accent section header inside a card ("مرتبة حسب تاريخ آخر ظهور"). RTL section, right-aligned. */
export function SectionHeader({ title, tone = 'accent' }: { title: string; tone?: 'accent' | 'muted' }) {
  const { colors } = useTheme();
  return (
    <View style={styles.header}>
      <Text
        style={[arText(15, weight.bold), { color: tone === 'accent' ? colors.accent : colors.textSecondary }]}
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
        accessibilityRole="header"
      >
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: CARD_INSET, borderRadius: radii.card, paddingVertical: 6, overflow: 'hidden' },
  header: { direction: 'rtl', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 },
});
