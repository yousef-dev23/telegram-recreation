import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { weight } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { isolateNumberGroups } from '@/utils/rtl';

/**
 * Centered pill on the wallpaper: a date separator ("اليوم", "25 نوفمبر")
 * or a service message ("أنشأت … المجموعة"). Centered text, so no alignment rule applies; number
 * groups are isolated for RTL text.
 */
export const DatePill = memo(function DatePill({ text, variant = 'date' }: { text: string; variant?: 'date' | 'service' }) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap} accessibilityRole={variant === 'date' ? 'header' : 'text'}>
      <View style={[styles.pill, { backgroundColor: colors.datePill }]}>
        <Text
          style={[styles.text, variant === 'date' ? styles.date : null, { color: colors.datePillText }]}
          maxFontSizeMultiplier={1.3}
        >
          {isolateNumberGroups(text)}
        </Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 8, paddingHorizontal: 40 },
  pill: { borderRadius: 14, paddingHorizontal: 12, paddingVertical: 4 },
  text: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
  date: { fontWeight: weight.bold },
});
