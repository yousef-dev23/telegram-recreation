import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';
import { arText } from '@/utils/rtl';

type Props = {
  /** Display value: LTR runs already isolated (contact-profile-model). */
  value: string;
  label: string;
  /** Right-side control (e.g. a Switch), drawn at the row's end (physical left in RTL). */
  trailing?: ReactNode;
  onPress?: () => void;
  /** Long values (bio, description) may wrap. */
  multiline?: boolean;
};

/**
 * Value-over-label row inside a profile card ("+1 202 555 0101 / جوال", "@username / اسم المستخدم").
 * RTL section: right-aligned without textAlign (arText).
 */
export function InfoRow({ value, label, trailing, onPress, multiline = false }: Props) {
  const { colors } = useTheme();
  const body = (
    <>
      <View style={styles.text}>
        <Text style={[arText(17, '400', 1.35), { color: colors.textPrimary }]} numberOfLines={multiline ? 6 : 1} maxFontSizeMultiplier={1.3} selectable={!onPress}>
          {value}
        </Text>
        <Text style={[arText(14, '400', 1.35), { color: colors.textSecondary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {label}
        </Text>
      </View>
      {trailing}
    </>
  );
  if (!onPress) {
    return (
      <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
        {body}
      </View>
    );
  }
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${label}: ${value}`} android_ripple={{ color: colors.ripple }} style={styles.row}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { direction: 'rtl', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 9, gap: 12, minHeight: 64 },
  text: { flex: 1, minWidth: 0, gap: 1 },
});
